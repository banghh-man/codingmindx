"use client";
import * as Primitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const Dialog = Primitive.Root;
export const DialogTrigger = Primitive.Trigger;
export const DialogTitle = Primitive.Title;
export const DialogDescription = Primitive.Description;
export const DialogClose = Primitive.Close;

export function DialogContent({
  className,
  children,
  unstyled = false,
  ...props
}: ComponentProps<typeof Primitive.Content> & { unstyled?: boolean }) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay className="fixed inset-0 z-50 bg-black/50" />
      <Primitive.Content
        className={cn(
          unstyled
            ? "fixed z-50 outline-none"
            : "fixed bottom-0 left-0 z-50 max-h-[92dvh] w-full overflow-y-auto rounded-t-lg bg-card p-6 shadow-[0_20px_60px_rgba(0,0,0,0.3)] outline-none md:top-1/2 md:bottom-auto md:left-1/2 md:max-h-[90dvh] md:max-w-[700px] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-lg md:p-8",
          className,
        )}
        {...props}
      >
        {children}
        <Primitive.Close
          aria-label="Đóng hộp thoại"
          className="absolute top-4 right-4 rounded-md p-2 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X size={20} />
        </Primitive.Close>
      </Primitive.Content>
    </Primitive.Portal>
  );
}
