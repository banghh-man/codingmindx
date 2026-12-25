import "server-only";
import { graphql, openMindxBaseSession } from "./auth";
import { internalIds, tokenClaims, type LmsAccess } from "./session-access";
import { isSiClassCode, type SiClass } from "./class-types";

const endpoint =
  process.env.MINDX_LMS_API_ENDPOINT ??
  process.env.GRAPHQL_ENDPOINT ??
  "https://lms-api.mindx.edu.vn/";
type Entity = Record<string, unknown>;
type ClassRow = { id: string; name: string; status?: string; centre?: { name?: string } | null };
const teacherQuery = `query GetTeachers($payload: TeacherQuery) {
  teachers(payload: $payload) { data { id _id user } }
}`;
const roleQuery = `mutation FindInfoInRoleById($payload: FindInfoInRoleByIdCommand!) {
  users { findInfoInRoleById(payload: $payload) { info role } }
}`;
const sessionQuery = `mutation User_getSessionInfo {
  User_getSessionInfo { id _id userId user username fullName roles role }
}`;
const classesQuery = `query GetClasses($payload: ClassQuery) {
  classes(payload: $payload) {
    data { id name status centre { name } }
    pagination { total }
  }
}`;

function entityId(value: Entity | null | undefined) {
  const id = value?._id ?? value?.id;
  return typeof id === "string" ? id : undefined;
}

async function teacherId(access: LmsAccess) {
  const candidates = new Set(access.internalIds);
  try {
    const base = await openMindxBaseSession(access.idToken);
    for (const id of internalIds(tokenClaims(base.token))) candidates.add(id);
    const cookie = base.baseCookie.match(/(?:^|;\s*)session=([^;]+)/)?.[1];
    if (cookie)
      for (const id of internalIds(tokenClaims(decodeURIComponent(cookie))))
        candidates.add(id);
    try {
      const data = await graphql<{ User_getSessionInfo?: Entity }>(
        process.env.MINDX_BASE_API_ENDPOINT ?? "https://base-api.mindx.edu.vn/",
        "User_getSessionInfo",
        sessionQuery,
        {},
        access.idToken,
        base.baseCookie ? { Cookie: base.baseCookie } : {},
      );
      for (const id of internalIds(data.User_getSessionInfo))
        candidates.add(id);
    } catch {
      /* Some LMS deployments expose identity through the base cookie. */
    }
  } catch {
    /* Tokens can carry the internal ID without opening a base session. */
  }
  candidates.add(access.userId);
  for (const id of candidates) {
    try {
      const data = await graphql<{
        users?: { findInfoInRoleById?: { info?: Entity; role?: Entity }[] };
      }>(
        endpoint,
        "FindInfoInRoleById",
        roleQuery,
        { payload: { id } },
        access.idToken,
      );
      const teacher = data.users?.findInfoInRoleById?.find((item) => {
        const role = [
          item.role?.name,
          item.role?.shortName,
          item.role?.code,
          item.role?.key,
        ]
          .filter(Boolean)
          .join(" ");
        return (
          entityId(item.info) &&
          (!role ||
            /teacher|lecturer|lecture|\blec\b|\bgv\b|giáo viên|giao vien/i.test(
              role,
            ))
        );
      });
      if (teacher) return entityId(teacher.info)!;
    } catch {
      /* Try the teacher profile query supported by other LMS versions. */
    }
    for (const filter of ["user_equals", "user", "userId_equals"]) {
      try {
        const data = await graphql<{ teachers?: { data?: Entity[] } }>(
          endpoint,
          "GetTeachers",
          teacherQuery,
          { payload: { [filter]: id } },
          access.idToken,
        );
        const teacher = data.teachers?.data?.find(
          (item) => entityId(item) && item.user === id,
        );
        if (teacher) return entityId(teacher)!;
      } catch {
        /* LMS versions expose different TeacherQuery fields. */
      }
    }
  }
  throw new Error("Chưa tìm thấy hồ sơ giáo viên LMS của tài khoản này.");
}

export async function fetchSiClasses(access: LmsAccess): Promise<SiClass[]> {
  const teacher = await teacherId(access);
  const result = new Map<string, SiClass>();
  const seen = new Set<string>();
  const pageSize = 100;
  for (let pageIndex = 0; pageIndex < 200; pageIndex++) {
    const data = await graphql<{
      classes?: { data?: ClassRow[]; pagination?: { total?: number } };
    }>(
      endpoint,
      "GetClasses",
      classesQuery,
      {
        payload: {
          pageIndex,
          itemsPerPage: pageSize,
          orderBy: "createdAt_desc",
          teacher_equals: teacher,
        },
      },
      access.idToken,
    );
    if (!data.classes || !Array.isArray(data.classes.data))
      throw new Error("LMS chưa trả về danh sách lớp. Vui lòng thử lại.");
    const rows = data.classes.data;
    const before = seen.size;
    for (const row of rows) {
      if (typeof row.id !== "string" || typeof row.name !== "string") continue;
      seen.add(row.id);
      if (isSiClassCode(row.name))
        result.set(row.id, {
          id: row.id,
          name: row.name,
          centre: row.centre?.name,
          status: row.status,
        });
    }
    const total = data.classes.pagination?.total;
    if (
      !rows.length ||
      (typeof total === "number" ? seen.size >= total : rows.length < pageSize)
    )
      return [...result.values()].filter((item) => item.status?.toLowerCase() === "running").sort((a, b) =>
        a.name.localeCompare(b.name, "vi", { numeric: true }),
      );
    if (seen.size === before)
      throw new Error(
        "LMS đang trả về trang lớp trùng lặp. Vui lòng tải lại danh sách.",
      );
  }
  throw new Error("Danh sách lớp chưa tải đủ. Vui lòng thử lại.");
}
