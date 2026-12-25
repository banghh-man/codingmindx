"use client";
import { usePathname } from "next/navigation";
import { PageLoading } from "@/components/loading-skeleton";

export default function Loading() {
  const path = usePathname();
  return (
    <PageLoading
      kind={/\/(?:homework|studio)$/.test(path) ? "workshop" : "learning"}
    />
  );
}
