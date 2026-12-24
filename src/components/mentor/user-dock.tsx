"use client";
import { useId } from "react";
import { Bell, ChevronDown } from "lucide-react";
import { AuthAccount } from "../auth-account";
export function MentorUserDock({ name }: { name: string }) {
  const id = useId();
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part[0])
    .join("")
    .toLocaleUpperCase("vi");
  return (
    <div className="mentor-header-account">
      <button
        className="mentor-notification-trigger"
        type="button"
        popoverTarget={`${id}-notifications`}
        aria-label="Thông báo"
      >
        <Bell aria-hidden="true" size={24} />
      </button>
      <div
        id={`${id}-notifications`}
        popover="auto"
        className="mentor-notifications"
      >
        <strong>Thông báo</strong>
        <p>Chưa có thông báo được đăng.</p>
      </div>
      <button
        type="button"
        popoverTarget={id}
        aria-label="Tài khoản giáo viên"
        title="Tài khoản giáo viên"
        className="mentor-account-trigger"
      >
        <span className="mentor-avatar" aria-hidden="true">
          {initials}
        </span>
        <span className="mentor-account-name">{name}</span>
        <ChevronDown aria-hidden="true" size={18} />
      </button>
      <div id={id} popover="auto" className="mentor-user-popover">
        <p>Tài khoản giáo viên</p>
        <AuthAccount />
      </div>
    </div>
  );
}
