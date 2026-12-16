"use client";

export function trackEvent(
  eventType: "form_submit" | "whatsapp_click",
  label = "",
  source = ""
): void {
  try {
    const payload = JSON.stringify({ eventType, label, source });
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([payload], { type: "application/json" });
      navigator.sendBeacon("/api/track", blob);
      return;
    }
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // ignore tracking failures
  }
}
