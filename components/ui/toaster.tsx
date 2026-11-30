"use client"

import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast"

export function Toaster() {
  const { toasts } = useToast()

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, variant, ...props }) {
        return (
          <Toast key={id} variant={variant} {...props}>
            <span
              aria-hidden
              className={cn(
                "mt-1 size-2 shrink-0",
                variant === "destructive" ? "bg-stamp" : "bg-foreground"
              )}
            />
            <div className="min-w-0 flex-1">
              <p className="mono-label mb-1 text-[8px] text-muted-foreground">
                {variant === "destructive" ? "Error" : "Notice"}
              </p>
              {title && <ToastTitle>{title}</ToastTitle>}
              {description && (
                <ToastDescription>{description}</ToastDescription>
              )}
              {action ? <div className="mt-3">{action}</div> : null}
            </div>
            <ToastClose />
          </Toast>
        )
      })}
      <ToastViewport />
    </ToastProvider>
  )
}
