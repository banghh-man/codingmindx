# MindX login

The provider adapter in src/lib/lms/auth.ts is reused from mindx-toolkit. The website calls signInMindxIdentity: email/password through Firebase, username/password through MindX Base API, then the same custom-token exchange. Account identity is checked through Firebase accounts:lookup on the server.

Only the verified public identity and a 55-minute expiry are stored in an iron-session encrypted HttpOnly cookie. Passwords and provider tokens are not persisted. Login and logout require a same-origin POST. Public learning pages remain public. No teacher authorization is inferred.

Set MICROLAB_SESSION_SECRET to a random secret of at least 32 characters on each deployment (stable across instances). Local setup has a generated ignored .env.local secret. Optional provider overrides: MINDX_BASE_API_ENDPOINT and MINDX_FIREBASE_API_KEY. Restart the server after changing environment variables.

Login is shown inside /formentor when visitors click Dành cho giáo viên. The legacy /login URL redirects there. There are no standalone login buttons on the public headers. Successful login returns to /formentor; logout shows the login form again. Session: GET /api/auth/session. Logout: POST /api/auth/logout. After expiry, log in again. Full live login verification requires a valid MindX account.
