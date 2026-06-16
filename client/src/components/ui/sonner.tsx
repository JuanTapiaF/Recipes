import { Toaster as SonnerToaster } from "sonner";

/** Themed wrapper around sonner's <Toaster /> so toasts pick up our CSS variables. */
export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-center"
      toastOptions={{
        classNames: {
          toast: "bg-card text-card-foreground border border-border shadow-lg",
          description: "text-muted-foreground",
          actionButton: "bg-primary text-primary-foreground",
          cancelButton: "bg-secondary text-secondary-foreground",
        },
      }}
    />
  );
}
