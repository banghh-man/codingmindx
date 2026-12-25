import "server-only";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { lock } from "proper-lockfile";
import {
  collections,
  formFields,
  type AdminData,
  type Change,
  type Entry,
  type Fields,
} from "./model";
import { initialData, withAdditionalPractice } from "./seed";
import {
  hashPassword,
  verifyPassword,
  type PasswordHash,
} from "../password-hash";

type StoredAdminData = AdminData & {
  localCredentials?: Record<string, PasswordHash>;
};

const directory =
  process.env.MICROLAB_DATA_DIR || path.join(process.cwd(), ".microlab-data");
const filename = path.join(directory, "system-v1.json");
export class AdminError extends Error {}
async function readStoredSystem(): Promise<StoredAdminData> {
  try {
    return withAdditionalPractice(
      JSON.parse(await readFile(filename, "utf8")) as StoredAdminData,
    ) as StoredAdminData;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT")
      return initialData();
    throw error;
  }
}
function publicData(data: StoredAdminData): AdminData {
  return {
    accounts: data.accounts,
    exercises: data.exercises,
    slides: data.slides,
    tracks: data.tracks,
    practiceRevision: data.practiceRevision,
  };
}
export async function readSystem(): Promise<AdminData> {
  return publicData(await readStoredSystem());
}
async function transact<T>(apply: (data: StoredAdminData) => T): Promise<T> {
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const release = await lock(directory, {
    retries: { retries: 12, minTimeout: 25, maxTimeout: 300 },
  });
  const temporary = filename + "." + randomUUID() + ".tmp";
  try {
    const data = await readStoredSystem();
    const result = apply(data);
    await writeFile(temporary, JSON.stringify(data), { mode: 0o600 });
    await rename(temporary, filename);
    return result;
  } finally {
    try {
      await rm(temporary, { force: true });
    } finally {
      await release();
    }
  }
}
type Identity = { id: string; name: string; email: string };
function bootstrapUid(id: string) {
  return (process.env.MICROLAB_ADMIN_UIDS ?? "")
    .split(",")
    .some((value) => value.trim() === id);
}
export async function resolveAccount(user: Identity, login = false) {
  const existing = (await readSystem()).accounts.find((a) => a.id === user.id);
  if (existing?.fields.provider === "local")
    throw new AdminError(
      "Tài khoản này sử dụng phương thức đăng nhập cá nhân.",
    );
  if (
    existing &&
    !login &&
    (!bootstrapUid(user.id) ||
      (existing.fields.role === "admin" && existing.fields.status === "active"))
  )
    return existing;
  return transact((data) => {
    let account = data.accounts.find((a) => a.id === user.id);
    if (account?.fields.provider === "local")
      throw new AdminError(
        "Tài khoản này sử dụng phương thức đăng nhập cá nhân.",
      );
    if (!account) {
      const bootstrap = bootstrapUid(user.id);
      account = {
        id: user.id,
        version: 1,
        fields: {
          uid: user.id,
          title: user.name,
          email: user.email,
          provider: "lms",
          role: bootstrap ? "admin" : "mentor",
          status: "active",
        },
      };
      data.accounts.push(account);
    }
    if (bootstrapUid(user.id)) {
      account.fields.role = "admin";
      account.fields.status = "active";
    }
    if (login && account.fields.status === "active") {
      account.fields.email = user.email;
      account.fields.lastLogin = new Date().toISOString();
    }
    return account;
  });
}
export async function findLocalAccount(id: string) {
  return (await readSystem()).accounts.find(
    (account) => account.id === id && account.fields.provider === "local",
  );
}

export async function registerLocalAccount(
  name: string,
  email: string,
  password: string,
) {
  const credential = await hashPassword(password);
  return transact((data) => {
    if (
      data.accounts.some(
        (account) =>
          account.fields.provider === "local" && account.fields.email === email,
      )
    ) {
      throw new AdminError("Email này đã được đăng ký tài khoản cá nhân.");
    }
    const id = "local-" + randomUUID();
    const account: Entry = {
      id,
      version: 1,
      fields: {
        uid: id,
        title: name,
        email,
        provider: "local",
        role: "student",
        status: "active",
        lastLogin: new Date().toISOString(),
      },
    };
    (data.localCredentials ??= {})[id] = credential;
    data.accounts.push(account);
    return account;
  });
}

export async function signInLocalAccount(email: string, password: string) {
  const data = await readStoredSystem();
  const account = data.accounts.find(
    (item) => item.fields.provider === "local" && item.fields.email === email,
  );
  const credential = account && data.localCredentials?.[account.id];
  const verified = await verifyPassword(password, credential);
  if (!account || !verified) return null;
  return transact((latest) => {
    const current = latest.accounts.find(
      (item) => item.id === account.id && item.fields.provider === "local",
    );
    if (
      !current ||
      latest.localCredentials?.[account.id]?.hash !== credential?.hash
    )
      return null;
    if (current.fields.status === "active") {
      current.fields.lastLogin = new Date().toISOString();
    }
    return current;
  });
}

export async function changeSystem(
  actorId: string,
  change: Change,
): Promise<AdminData> {
  return transact((data) => {
    const actor = data.accounts.find((a) => a.id === actorId);
    if (actor?.fields.role !== "admin" || actor.fields.status !== "active")
      throw new AdminError("Bạn chưa có quyền quản trị.");
    if (
      !change ||
      !collections.includes(change.collection) ||
      !["create", "edit", "delete"].includes(change.action)
    )
      throw new AdminError("Thao tác không hợp lệ.");
    const { collection, action } = change;
    const rows = data[collection];
    const current =
      action === "create"
        ? undefined
        : rows.find((row) => row.id === change.id);
    if (action !== "create" && (!current || current.version !== change.version))
      throw new AdminError(
        "Dữ liệu đã thay đổi. Tải lại trang để xem phiên bản mới nhất.",
      );
    if (action === "delete") {
      if (collection === "accounts")
        throw new AdminError("Hãy khóa tài khoản để thu hồi quyền truy cập.");
      rows.splice(rows.indexOf(current!), 1);
      return publicData(data);
    }
    const fields: Fields = {};
    for (const spec of formFields[collection]) {
      const value = change.fields?.[spec.key];
      if (
        typeof value !== "string" ||
        !value.trim() ||
        value.length >
          (spec.multiline ? 6000 : spec.key === "image" ? 2048 : 256) ||
        (spec.options && !spec.options.some(([v]) => v === value.trim()))
      )
        throw new AdminError("Kiểm tra trường “" + spec.label + "”.");
      fields[spec.key] = value.trim();
    }
    if (collection === "accounts") {
      if (
        fields.uid.length > 128 ||
        /\s/.test(fields.uid) ||
        (current && fields.uid !== current.id)
      )
        throw new AdminError("UID không hợp lệ.");
      if (!current && rows.some((a) => a.id === fields.uid))
        throw new AdminError("UID này đã có trong hệ thống.");
      if (
        (fields.uid === actorId || bootstrapUid(fields.uid)) &&
        (fields.role !== "admin" || fields.status !== "active")
      )
        throw new AdminError(
          "Tài khoản đang sử dụng và quản trị viên cấu hình trên máy chủ cần giữ quyền quản trị.",
        );
    }
    if (collection === "slides") {
      const local =
        /^\/(?!\/)[a-zA-Z0-9_./%-]+\.(png|jpe?g|webp|avif|gif)$/i.test(
          fields.image,
        ) && !fields.image.includes("..");
      if (
        !local &&
        !(
          URL.canParse(fields.image) &&
          new URL(fields.image).protocol === "https:"
        )
      )
        throw new AdminError("Nhập đường dẫn ảnh nội bộ hoặc URL HTTPS.");
      if (!/^\d{1,4}$/.test(fields.order))
        throw new AdminError("Thứ tự phải là số nguyên từ 0 đến 9999.");
    }
    if (
      collection === "tracks" &&
      (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fields.slug) ||
        rows.some((r) => r.id !== current?.id && r.fields.slug === fields.slug))
    )
      throw new AdminError(
        "Đường dẫn lộ trình chưa hợp lệ hoặc đã được sử dụng.",
      );
    if (action === "create") {
      const entry: Entry = {
        id: collection === "accounts" ? fields.uid : randomUUID(),
        version: 1,
        fields,
      };
      rows.push(entry);
    } else {
      current!.fields = { ...current!.fields, ...fields };
      current!.version++;
    }
    return publicData(data);
  });
}
