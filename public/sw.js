// Minimal pass-through service worker so browsers recognize Wander as an installable PWA.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", () => {
  // Let all network requests pass through normally (keeps live map & API data fresh).
});