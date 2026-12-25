"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Brand from "./brand";
import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  LogIn,
  ArrowRight,
} from "lucide-react";

export function LoginForm({
  initialProvider = "lms",
}: {
  initialProvider?: "lms" | "local";
}) {
  const router = useRouter();
  const [provider, setProvider] = useState(initialProvider);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [visible, setVisible] = useState(false);
  return (
    <main className="login-page">
      <Link
        href="/"
        className="login-brand"
        aria-label="MindX Coding Space · Trang chủ"
      >
        <Brand variant="coding-space" priority />
      </Link>
      <section className="login-card">
        <h1>
          {provider === "lms" ? "Đăng nhập giáo viên" : "Đăng nhập tài khoản"}
        </h1>
        <p>
          {provider === "lms"
            ? "Sử dụng email hoặc tên tài khoản LMS MindX của bạn."
            : "Sử dụng tài khoản cá nhân đã đăng ký trên Coding Space."}
        </p>
        <div
          className="login-provider"
          role="group"
          aria-label="Phương thức đăng nhập"
        >
          <button
            type="button"
            aria-pressed={provider === "lms"}
            disabled={pending}
            onClick={() => {
              setProvider("lms");
              setError("");
              setVisible(false);
            }}
          >
            LMS MindX
          </button>
          <button
            type="button"
            aria-pressed={provider === "local"}
            disabled={pending}
            onClick={() => {
              setProvider("local");
              setError("");
              setVisible(false);
            }}
          >
            Tài khoản cá nhân
          </button>
        </div>
        <form
          method="post"
          key={provider}
          onSubmit={async (e) => {
            e.preventDefault();
            setPending(true);
            setError("");
            const data = new FormData(e.currentTarget);
            try {
              const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  provider,
                  username: data.get("username"),
                  password: data.get("password"),
                }),
              });
              const result = await response.json();
              if (!response.ok) throw Error(result.message);
              router.replace(
                result.destination === "/admin"
                  ? "/admin"
                  : result.destination === "/forstudent"
                    ? "/forstudent"
                    : "/formentor",
              );
              router.refresh();
            } catch (err) {
              setError(
                err instanceof Error
                  ? err.message
                  : "Không kết nối được máy chủ.",
              );
            } finally {
              setPending(false);
            }
          }}
        >
          <label>
            <span className="login-label">
              <Mail aria-hidden="true" />
              {provider === "local" ? "Email" : "Email hoặc tên đăng nhập"}
            </span>
            <input
              name="username"
              type={provider === "local" ? "email" : "text"}
              placeholder={
                provider === "local"
                  ? "Nhập email đã đăng ký"
                  : "Nhập email hoặc tên tài khoản"
              }
              autoComplete="username"
              maxLength={254}
              required
              disabled={pending}
            />
          </label>
          <label>
            <span className="login-label">
              <LockKeyhole aria-hidden="true" />
              Mật khẩu
            </span>
            <span className="login-password">
              <input
                name="password"
                type={visible ? "text" : "password"}
                placeholder="Nhập mật khẩu"
                autoComplete="current-password"
                maxLength={provider === "local" ? 128 : 1024}
                required
                disabled={pending}
              />
              <button
                type="button"
                className="login-eye"
                aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                aria-pressed={visible}
                onClick={() => setVisible(!visible)}
              >
                {visible ? <EyeOff /> : <Eye />}
              </button>
            </span>
          </label>
          {error && <p role="alert">{error}</p>}
          <button className="login-submit" disabled={pending}>
            <LogIn aria-hidden="true" />
            {pending ? "Đang đăng nhập…" : "Đăng nhập"}
          </button>
        </form>
        <div className="login-alternate">
          <span>Chưa có tài khoản cá nhân?</span>
          <Link href="/register">Đăng ký ngay</Link>
        </div>
        <Link href="/forstudent/scratch/microbit">
          Tiếp tục khám phá bài học <ArrowRight aria-hidden="true" />
        </Link>
      </section>
    </main>
  );
}
