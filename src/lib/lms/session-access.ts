import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { sealData, unsealData } from "iron-session";

export type LmsAccess = {
  userId: string;
  idToken: string;
  internalIds: string[];
  expiresAt: number;
};
const directory = path.join(
  process.env.MICROLAB_DATA_DIR || path.join(process.cwd(), ".microlab-data"),
  "lms-sessions",
);

export function tokenClaims(token: string): Record<string, unknown> {
  try {
    return JSON.parse(
      Buffer.from(token.split(".")[1], "base64url").toString("utf8"),
    );
  } catch {
    return {};
  }
}

export function internalIds(value: unknown): string[] {
  if (typeof value === "string")
    return /^[a-f\d]{24}$/i.test(value) ? [value] : [];
  if (value && typeof value === "object")
    return Object.values(value).flatMap(internalIds);
  return [];
}

function secret() {
  const value = process.env.MICROLAB_SESSION_SECRET;
  if (!value || value.length < 32)
    throw new Error("Authentication is not configured");
  return value;
}

export async function saveLmsAccess(
  userId: string,
  credentials: { idToken: string; customToken?: string },
) {
  const id = randomUUID();
  const access: LmsAccess = {
    userId,
    idToken: credentials.idToken,
    internalIds: [
      ...new Set([
        ...internalIds(tokenClaims(credentials.idToken)),
        ...internalIds(tokenClaims(credentials.customToken ?? "")),
      ]),
    ],
    expiresAt: Date.now() + 55 * 60 * 1000,
  };
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const temporary = path.join(directory, id + ".tmp");
  try {
    await writeFile(
      temporary,
      await sealData(access, { password: secret(), ttl: 55 * 60 }),
      { mode: 0o600 },
    );
    await rename(temporary, path.join(directory, id));
  } finally {
    await rm(temporary, { force: true });
  }
  return id;
}

export async function readLmsAccess(
  id: string | undefined,
  userId: string,
): Promise<LmsAccess | null> {
  if (!id || !/^[a-f\d-]{36}$/i.test(id)) return null;
  try {
    const access = await unsealData<LmsAccess>(
      await readFile(path.join(directory, id), "utf8"),
      { password: secret(), ttl: 55 * 60 },
    );
    if (
      access.userId !== userId ||
      !access.idToken ||
      access.expiresAt <= Date.now()
    )
      return null;
    return access;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function deleteLmsAccess(id: string | undefined) {
  if (id && /^[a-f\d-]{36}$/i.test(id))
    await rm(path.join(directory, id), { force: true });
}
