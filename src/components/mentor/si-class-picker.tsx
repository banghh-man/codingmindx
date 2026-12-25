"use client";
import { useEffect, useEffectEvent, useId, useState } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { Skeleton } from "../loading-skeleton";
import type { SiClass } from "@/lib/lms/class-types";

export function SiClassPicker({
  value,
  onChange,
}: {
  value: SiClass | null;
  onChange: (value: SiClass | null) => void;
}) {
  const id = useId();
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState<{
    revision: number;
    classes?: SiClass[];
    error?: string;
    needsLogin?: boolean;
  }>({ revision: -1 });
  const [manualName, setManualName] = useState("");
  const loading = state.revision !== revision;
  const reconcileSelection = useEffectEvent((classes: SiClass[]) => {
    if (value && !classes.some((item) => item.id === value.id)) onChange(null);
  });
  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/mentor/classes", {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (response) => {
        const result = await response.json();
        if (controller.signal.aborted) return;
        if (response.ok && Array.isArray(result.classes))
          reconcileSelection(result.classes);
        setState(
          response.ok && Array.isArray(result.classes)
            ? { revision, classes: result.classes }
            : {
                revision,
                error: result.message ?? "Chưa tải được danh sách lớp.",
                needsLogin: result.needsLogin || response.status === 401,
              },
        );
      })
      .catch(() => {
        if (!controller.signal.aborted)
          setState({
            revision,
            error: "Không kết nối được danh sách lớp. Vui lòng thử lại.",
          });
      });
    return () => controller.abort();
  }, [revision]);
  const classes = (state.classes ?? []).filter(
    (item) => item.status?.toLowerCase() === "running",
  );
  const manualValue = value?.id === "manual-si-class" ? value.name : manualName;
  return (
    <div className="zalo-class-field">
      <div className="zalo-class-heading">
        <label htmlFor={id}>Lớp SI</label>
        <button
          type="button"
          disabled={loading}
          aria-label="Tải lại danh sách lớp SI"
          title="Tải lại danh sách lớp SI"
          onClick={() => setRevision((current) => current + 1)}
        >
          <RefreshCw size={14} />
        </button>
      </div>
      {loading ? (
        <div
          className="sk-region zalo-class-loading"
          role="status"
          aria-busy="true"
        >
          <span className="sr-only">Đang tải lớp SI của tài khoản</span>
          <Skeleton height={41} />
        </div>
      ) : state.error ? (
        <div className="zalo-class-notice" role="status">
          <p>{state.error}</p>
          {state.needsLogin && (
            <Link href="/login?reauth=lms">Đăng nhập LMS</Link>
          )}
        </div>
      ) : !classes.length ? (
        <div className="zalo-class-manual">
          <input
            id={id}
            aria-label="Tự nhập tên lớp SI"
            placeholder="Nhập tên lớp SI"
            value={manualValue}
            onChange={(event) => {
              const name = event.target.value;
              setManualName(name);
              onChange(
                name.trim()
                  ? { id: "manual-si-class", name: name.trim() }
                  : null,
              );
            }}
          />
          <small>Chưa có lớp SI đang hoạt động. Bạn có thể tự nhập tên lớp.</small>
        </div>
      ) : (
        <select
          id={id}
          aria-label="Mã lớp SI"
          value={
            value && classes.some((item) => item.id === value.id)
              ? value.id
              : ""
          }
          onChange={(event) =>
            onChange(
              classes.find((item) => item.id === event.target.value) ?? null,
            )
          }
        >
          <option value="">Chọn lớp SI</option>
          {classes.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
              {item.centre ? ` · ${item.centre}` : ""}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
