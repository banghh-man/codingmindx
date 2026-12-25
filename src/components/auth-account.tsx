"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AccountLoading } from "./loading-skeleton";
export function AuthAccount({ hideGuest = false }: { hideGuest?: boolean }) {
  const router = useRouter();
  const [user, setUser] = useState<
    { name: string; role?: string } | null | undefined
  >(undefined);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/auth/session", { cache: "no-store", signal: controller.signal })
      .then((r) => r.json())
      .then((d) => setUser(d.user))
      .catch(() => {
        if (!controller.signal.aborted) setUser(null);
      });
    return () => controller.abort();
  }, []);
  if (user === undefined) return hideGuest ? null : <AccountLoading />;
  return user ? (
    <span className="auth-account">
      {user.role === "admin" && <Link href="/admin">Trang quản trị</Link>}
      <span title={user.name}>{user.name}</span>
      <button
        disabled={pending}
        onClick={async () => {
          setPending(true);
          setError("");
          try {
            const r = await fetch("/api/auth/logout", { method: "POST" });
            if (r.ok) {
              setUser(null);
              router.refresh();
            } else setError("Chưa đăng xuất được. Vui lòng thử lại.");
          } catch {
            setError("Không kết nối được máy chủ.");
          } finally {
            setPending(false);
          }
        }}
      >
        Đăng xuất
      </button>
      {error && <span role="alert">{error}</span>}
    </span>
  ) : hideGuest ? null : (
    <Link className="auth-login-link" href="/formentor">
      Đăng nhập
    </Link>
  );
}
