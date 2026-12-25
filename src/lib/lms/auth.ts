import "server-only";
// Reused MindX credential and token-exchange flow from mindx-toolkit.
const BASE_API_ENDPOINT =
  process.env.MINDX_BASE_API_ENDPOINT ?? "https://base-api.mindx.edu.vn/";

const FIREBASE_SIGN_IN_ENDPOINT =
  "https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword";

const FIREBASE_CUSTOM_TOKEN_ENDPOINT =
  "https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken";

const FIREBASE_API_KEY =
  process.env.MINDX_FIREBASE_API_KEY ??
  "AIzaSyAh2Au-mk5ci-hN83RUBqj1fsAmCMdvJx4";

export class LmsConnectionError extends Error {
  readonly retryable: boolean;

  constructor(cause: unknown) {
    const code =
      cause instanceof Error && "cause" in cause
        ? (cause.cause as { code?: unknown } | undefined)?.code
        : undefined;
    const dnsFailure = code === "EAI_AGAIN" || code === "ENOTFOUND";
    super(
      dnsFailure
        ? "Máy chủ MindX hiện không phân giải được tên miền (DNS). Đây là lỗi kết nối, không phải sai tài khoản hoặc mật khẩu. Vui lòng thử lại sau."
        : "Không kết nối được máy chủ MindX. Vui lòng kiểm tra kết nối mạng rồi thử lại sau.",
      { cause },
    );
    this.name = "LmsConnectionError";
    this.retryable =
      code === "EAI_AGAIN" ||
      code === "ECONNRESET" ||
      code === "ETIMEDOUT" ||
      code === "UND_ERR_CONNECT_TIMEOUT";
  }
}

export class MindxTokenExchangeError extends Error {
  constructor() {
    super(
      "MindX đã xác thực tài khoản nhưng chưa cấp được phiên đăng nhập micro Lab. Hãy thử lại.",
    );
  }
}

interface GraphQLBody<TData> {
  data?: TData;
  errors?: Array<{ message?: string }>;
}

interface GraphQLResult<TData> {
  data: TData;
  setCookies: string[];
}

interface LoginWithUsernameResponse {
  users?: {
    loginWithUsername?: {
      customToken?: string | null;
      idToken?: string | null;
      refreshToken?: string | null;
      displayName?: string | null;
    } | null;
  } | null;
}

interface FirebaseSignInResponse {
  idToken?: string;
  refreshToken?: string;
  displayName?: string;
  email?: string;
  localId?: string;
  expiresIn?: string;
  error?: {
    message?: string;
  };
}

interface LoginCredential {
  customToken: string;
  idToken: string;
  refreshToken: string;
  displayName: string | null;
  loginUsername: string;
}

interface LoginWithTokenResponse {
  loginWithToken?: string | null;
}

const LOGIN_WITH_USERNAME_MUTATION = `
	mutation loginWithUsername($username: String!, $password: String!) {
		users {
			loginWithUsername(loginWithUsernameInput: { username: $username, password: $password }) {
				customToken
				idToken
				refreshToken
				displayName
			}
		}
	}
`;

const LOGIN_WITH_TOKEN_MUTATION = `
	mutation loginWithToken($idToken: String!) {
		loginWithToken(idToken: $idToken)
	}
`;

const GET_CUSTOM_TOKEN_MUTATION = `
	mutation GetCustomToken {
		users { getCustomToken { customToken } }
	}
`;

export async function graphql<TData>(
  endpoint: string,
  operationName: string,
  query: string,
  variables: Record<string, unknown>,
  token?: string,
  extraHeaders: Record<string, string> = {},
): Promise<TData> {
  return (
    await graphqlDetailed<TData>(
      endpoint,
      operationName,
      query,
      variables,
      token,
      extraHeaders,
    )
  ).data;
}

function getResponseSetCookies(headers: Headers): string[] {
  const getSetCookie = (headers as Headers & { getSetCookie?: () => string[] })
    .getSetCookie;
  if (getSetCookie) {
    return getSetCookie.call(headers);
  }

  const setCookie = headers.get("set-cookie");
  return setCookie ? splitSetCookieHeader(setCookie) : [];
}

function splitSetCookieHeader(value: string): string[] {
  return value
    .split(/,(?=\s*[^;,=]+=[^;,]+)/g)
    .map((cookie) => cookie.trim())
    .filter(Boolean);
}

function cookieHeaderFromSetCookies(setCookies: string[]): string {
  return setCookies
    .map((cookie) => cookie.split(";")[0]?.trim())
    .filter(Boolean)
    .join("; ");
}

async function graphqlDetailed<TData>(
  endpoint: string,
  operationName: string,
  query: string,
  variables: Record<string, unknown>,
  token?: string,
  extraHeaders: Record<string, string> = {},
): Promise<GraphQLResult<TData>> {
  const maxAttempts = 4;
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await graphqlDetailedOnce(
        endpoint,
        operationName,
        query,
        variables,
        token,
        extraHeaders,
      );
    } catch (error) {
      lastError =
        error instanceof Error ? error : new Error("LMS request failed");
      const connectionRetry =
        lastError instanceof LmsConnectionError && lastError.retryable;
      const rateLimitRetry =
        /(?:^|[^0-9])429(?:[^0-9]|$)/.test(lastError.message) ||
        /rate limit|too many requests/i.test(lastError.message);
      if (
        (!connectionRetry && !rateLimitRetry) ||
        attempt >= (connectionRetry ? 2 : maxAttempts)
      ) {
        throw lastError;
      }

      await sleep(connectionRetry ? 400 : 600 * attempt);
    }
  }

  throw lastError ?? new Error("LMS request failed");
}

async function graphqlDetailedOnce<TData>(
  endpoint: string,
  operationName: string,
  query: string,
  variables: Record<string, unknown>,
  token?: string,
  extraHeaders: Record<string, string> = {},
): Promise<GraphQLResult<TData>> {
  const isBaseApi = endpoint.includes("base-api.mindx.edu.vn");
  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      credentials: "include",
      headers: {
        Accept: "*/*",
        "Content-Type": "application/json",
        ...(isBaseApi
          ? {
              Origin: "https://base.mindx.edu.vn",
              Referer: "https://base.mindx.edu.vn/",
            }
          : {}),
        ...(token ? { Authorization: token } : {}),
        ...extraHeaders,
      },
      body: JSON.stringify({ operationName, query, variables }),
      cache: "no-store",
    });
  } catch (error) {
    throw new LmsConnectionError(error);
  }

  const body = (await response.json()) as GraphQLBody<TData>;
  if (!response.ok || body.errors?.length) {
    throw new Error(
      body.errors?.[0]?.message ?? `LMS request failed: ${response.status}`,
    );
  }

  if (!body.data) {
    throw new Error("LMS response is missing data");
  }

  return {
    data: body.data,
    setCookies: getResponseSetCookies(response.headers),
  };
}

function sleep(delayMs: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, delayMs);
  });
}

function isEmailLogin(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

function normalizeFirebaseError(message: string | undefined): string {
  switch (message) {
    case "EMAIL_NOT_FOUND":
    case "INVALID_LOGIN_CREDENTIALS":
    case "INVALID_PASSWORD":
      return "Email hoặc mật khẩu LMS không đúng.";
    case "USER_DISABLED":
      return "Tài khoản LMS đã bị vô hiệu hóa.";
    case "TOO_MANY_ATTEMPTS_TRY_LATER":
      return "Đăng nhập sai quá nhiều lần. Vui lòng thử lại sau.";
    default:
      return message || "Đăng nhập LMS bằng email thất bại.";
  }
}

async function firebaseSignIn(url: string, body: Record<string, unknown>) {
  const endpoint = `${url}?key=${encodeURIComponent(FIREBASE_API_KEY)}`;
  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, returnSecureToken: true }),
      cache: "no-store",
      signal: AbortSignal.timeout(12_000),
    });
  } catch (error) {
    throw new LmsConnectionError(error);
  }
  const data = (await response
    .json()
    .catch(() => ({}))) as FirebaseSignInResponse;
  return { ok: response.ok, data };
}

async function signInWithFirebaseEmail(
  email: string,
  password: string,
): Promise<LoginCredential> {
  const { ok, data } = await firebaseSignIn(FIREBASE_SIGN_IN_ENDPOINT, {
    email,
    password,
    clientType: "CLIENT_TYPE_WEB",
  });
  if (!ok || !data.idToken) {
    throw new Error(normalizeFirebaseError(data.error?.message));
  }

  return {
    customToken: "",
    idToken: data.idToken,
    refreshToken: data.refreshToken ?? "",
    displayName: data.displayName ?? null,
    loginUsername: email,
  };
}

async function signInWithMindxUsername(
  username: string,
  password: string,
): Promise<LoginCredential> {
  const loginResult = await graphqlDetailed<LoginWithUsernameResponse>(
    BASE_API_ENDPOINT,
    "loginWithUsername",
    LOGIN_WITH_USERNAME_MUTATION,
    { username, password },
  );
  const loginData = loginResult.data.users?.loginWithUsername;
  const idToken = loginData?.idToken ?? "";
  const customToken = loginData?.customToken ?? "";
  if (!idToken && !customToken) {
    throw new Error("MindX login khong tra ve token");
  }

  return {
    customToken,
    idToken,
    refreshToken: loginData?.refreshToken ?? "",
    displayName: loginData?.displayName ?? null,
    loginUsername: username,
  };
}

function signInMindxCredentials(username: string, password: string) {
  return isEmailLogin(username)
    ? signInWithFirebaseEmail(username, password)
    : signInWithMindxUsername(username, password);
}

export async function openMindxBaseSession(idToken: string) {
  const result = await graphqlDetailed<LoginWithTokenResponse>(
    BASE_API_ENDPOINT,
    "loginWithToken",
    LOGIN_WITH_TOKEN_MUTATION,
    { idToken },
  );
  return {
    baseCookie: cookieHeaderFromSetCookies(result.setCookies),
    token: result.data.loginWithToken ?? "",
  };
}

async function signInWithFirebaseCustomToken(customToken: string) {
  const { ok, data } = await firebaseSignIn(FIREBASE_CUSTOM_TOKEN_ENDPOINT, {
    token: customToken,
  });
  if (!ok || !data.idToken) throw new MindxTokenExchangeError();
  return { idToken: data.idToken, refreshToken: data.refreshToken ?? "" };
}

export async function signInMindxIdentity(username: string, password: string) {
  const {
    idToken,
    refreshToken,
    customToken: issuedToken,
  } = await signInMindxCredentials(username, password);
  let customToken = issuedToken;
  if (!customToken && idToken) {
    try {
      const { baseCookie } = await openMindxBaseSession(idToken);
      if (baseCookie) {
        const data = await graphql<{
          users?: { getCustomToken?: { customToken?: string | null } | null };
        }>(
          BASE_API_ENDPOINT,
          "GetCustomToken",
          GET_CUSTOM_TOKEN_MUTATION,
          {},
          undefined,
          { Cookie: baseCookie },
        );
        customToken = data.users?.getCustomToken?.customToken ?? "";
      }
    } catch {
      // Some MindX deployments issue a Denise-compatible ID token directly.
    }
  }
  if (customToken) {
    try {
      const identity = await signInWithFirebaseCustomToken(customToken);
      return {
        ...identity,
        lmsIdToken: idToken || identity.idToken,
        lmsCustomToken: customToken,
      };
    } catch (error) {
      if (!idToken) throw error;
    }
  }
  return {
    idToken,
    refreshToken,
    lmsIdToken: idToken,
    lmsCustomToken: customToken,
  };
}
