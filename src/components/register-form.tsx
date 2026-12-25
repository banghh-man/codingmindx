"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  UserRoundPlus,
} from "lucide-react";
import Brand from "./brand";

function PasswordField({
  name,
  label,
  placeholder,
  disabled,
}: {
  name: string;
  label: string;
  placeholder: string;
  disabled: boolean;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <label>
      <span className="login-label">
        <LockKeyhole aria-hidden="true" />
        {label}
      </span>
      <span className="login-password">
        <input
          name={name}
          type={visible ? "text" : "password"}
          placeholder={placeholder}
          autoComplete="new-password"
          minLength={8}
          maxLength={128}
          required
          disabled={disabled}
        />
        <button
          type="button"
          className="login-eye"
          aria-label={(visible ? "Ẩn " : "Hiện ") + label.toLowerCase()}
          aria-pressed={visible}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff /> : <Eye />}
        </button>
      </span>
    </label>
  );
}

export function RegisterForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  return (
    <main className="login-page register-page">
      <Link
        href="/"
        className="login-brand"
        aria-label="MindX Coding Space · Trang chủ"
      >
        <Brand variant="coding-space" priority />
      </Link>
      <section className="login-card register-card">
        <h1>Đăng ký tài khoản</h1>
        <p>
          Tạo tài khoản học viên để khám phá và luyện tập trên Coding Space.
        </p>
        <form
          method="post"
          onSubmit={async (event) => {
            event.preventDefault();
            setError("");
            const form = new FormData(event.currentTarget);
            if (form.get("password") !== form.get("confirmPassword")) {
              setError("Mật khẩu xác nhận chưa khớp.");
              return;
            }
            setPending(true);
            try {
              const response = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(Object.fromEntries(form)),
              });
              const result = await response.json();
              if (!response.ok) throw new Error(result.message);
              router.replace("/forstudent");
              router.refresh();
            } catch (error) {
              setError(
                error instanceof Error
                  ? error.message
                  : "Không kết nối được máy chủ.",
              );
            } finally {
              setPending(false);
            }
          }}
        >
          <label>
            <span className="login-label">
              <UserRound aria-hidden="true" /> Họ và tên
            </span>
            <input
              name="name"
              autoComplete="name"
              placeholder="Nhập họ và tên"
              minLength={2}
              maxLength={100}
              required
              disabled={pending}
            />
          </label>
          <label>
            <span className="login-label">
              <Mail aria-hidden="true" /> Email
            </span>
            <input
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Nhập địa chỉ email"
              maxLength={254}
              required
              disabled={pending}
            />
          </label>
          <PasswordField
            name="password"
            label="Mật khẩu"
            placeholder="Tối thiểu 8 ký tự"
            disabled={pending}
          />
          <PasswordField
            name="confirmPassword"
            label="Xác nhận mật khẩu"
            placeholder="Nhập lại mật khẩu"
            disabled={pending}
          />
          {error && <p role="alert">{error}</p>}
          <button type="submit" className="login-submit" disabled={pending}>
            <UserRoundPlus aria-hidden="true" />{" "}
            {pending ? "Đang tạo tài khoản…" : "Đăng ký"}
          </button>
        </form>
        <div className="login-alternate">
          <span>Đã có tài khoản?</span>
          <Link href="/login?mode=local">Đăng nhập</Link>
        </div>
        <Link href="/forstudent/scratch/microbit">
          Tiếp tục khám phá bài học <ArrowRight aria-hidden="true" />
        </Link>
      </section>
    </main>
  );
}
