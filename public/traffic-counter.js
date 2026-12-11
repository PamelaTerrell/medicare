// This worker has no page access or message handler and sends a fixed page-view payload.
try {
  await fetch("/_vercel/insights/view", {
    method: "POST",
    credentials: "omit",
    referrerPolicy: "no-referrer",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ o: new URL("/", self.location.href).href, dp: "/" }),
  });
} catch {
  // An unavailable counter must not affect the education site.
} finally {
  self.close();
}
