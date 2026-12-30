/**
 * The one place the website's time comes from: "now" is the server's clock (see components/share/ServerClock), and everything is shown in
 * the shop's time (India), whatever clock or time zone the visitor's device has. The server has the same rules in apps/api/src/lib/time.ts.
 */
export const SHOP_TZ = "Asia/Kolkata";
const DAY_MS = 86_400_000;

let skew = 0;
/** told once per visit what time it is at the server; a small difference is only the time the answer took to arrive */
export function syncClock(serverMs: number) {
  const d = serverMs - Date.now();
  skew = Math.abs(d) > 60_000 ? d : 0;
}
/** now, in ms, by the server's clock */
export const nowMs = () => Date.now() + skew;

type When = string | number | Date;
/** a moment written out in the shop's time */
export const shopText = (at: When, how: Intl.DateTimeFormatOptions, locale = "en-IN") => new Date(at).toLocaleString(locale, { ...how, timeZone: SHOP_TZ });
/** the shop's calendar day of a moment (default: today): "2026-12-30" */
export const shopDay = (at: When = nowMs()) => new Date(at).toLocaleDateString("en-CA", { timeZone: SHOP_TZ });
/** the shop's day `n` days from today */
export const dayFromToday = (n: number) => new Date(Date.parse(`${shopDay()}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
/** a calendar day ("2026-12-30", a delivery date) written out */
export const dayText = (day: string, how: Intl.DateTimeFormatOptions, locale = "en-IN") => new Date(`${day.slice(0, 10)}T00:00:00Z`).toLocaleDateString(locale, { ...how, timeZone: "UTC" });
