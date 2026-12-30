"use client";

import { useEffect } from "react";
import { syncClock } from "@/lib/time";

/** asks our own server for the time once per visit (pages can come from a cache, so the time can not travel inside them) */
export default function ServerClock() {
  useEffect(() => {
    void fetch("/favicon.ico", { method: "HEAD", cache: "no-store" })
      .then((r) => { const at = Date.parse(r.headers.get("date") ?? ""); if (at) syncClock(at); })
      .catch(() => undefined);
  }, []);
  return null;
}
