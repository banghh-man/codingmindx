import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Table({ className, ...props }: ComponentProps<"table">) {
  return <div className="overflow-x-auto rounded-lg border bg-card"><table className={cn("w-full border-collapse text-base", className)} {...props} /></div>;
}
export function TableHead({ className, ...props }: ComponentProps<"th">) {
  return <th className={cn("border-b-2 bg-gray-50 px-3.5 py-3 text-left text-sm font-bold whitespace-nowrap text-muted-foreground uppercase tracking-wide", className)} {...props} />;
}
export function TableCell({ className, ...props }: ComponentProps<"td">) {
  return <td className={cn("border-b px-3.5 py-3 last:border-r-0", className)} {...props} />;
}
