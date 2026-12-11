// This document has an opaque origin when embedded and receives no visitor-supplied data.
if (window.parent !== window && window.origin === "null" && !document.referrer) {
  void fetch("/_vercel/insights/view", {
    method: "POST",
    mode: "no-cors",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    keepalive: true,
    body: JSON.stringify({ o: new URL("/", window.location.href).href, dp: "/" }),
  }).catch(() => {});
}
