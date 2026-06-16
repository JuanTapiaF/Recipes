import { useEffect } from "react";
import { toast } from "sonner";

/**
 * Mounted once near the root. Listens for connectivity changes and surfaces
 * a friendly toast so users understand why data might be stale/cached.
 */
export function OfflineToast() {
  useEffect(() => {
    const handleOffline = () => {
      toast.warning("You're offline. Showing cached recipes and favorites where available.", {
        id: "offline-status",
        duration: Infinity,
      });
    };

    const handleOnline = () => {
      toast.success("Back online.", { id: "offline-status", duration: 3000 });
    };

    if (!navigator.onLine) handleOffline();

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  return null;
}
