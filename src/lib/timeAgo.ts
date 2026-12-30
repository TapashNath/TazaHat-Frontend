import { nowMs, shopText } from "@/lib/time";
/** "Just now" / "5 min ago" / "3 h ago" / "12 Nov" */
export function timeAgo(iso: string): string {
  const seconds = Math.max(0, Math.round((nowMs() - new Date(iso).getTime()) / 1000));
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} h ago`;
  return shopText(iso, { day: "numeric", month: "short" });
}
