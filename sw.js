// Keeps one complete copy of the game, so it also starts without a connection. The build fills in both values:
// file names stay the same between builds, so a new build must never share a cache with an older one.
const VERSION = "05c15a0b0836";
const FILES = ["./", "Build/WebGL-Tick-Store.data.unityweb", "Build/WebGL-Tick-Store.framework.js.unityweb", "Build/WebGL-Tick-Store.loader.js", "Build/WebGL-Tick-Store.wasm.unityweb", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "index.html", "manifest.webmanifest", "privacy.html"];
const PREFIX = "tick-";
const CACHE = PREFIX + VERSION;

self.addEventListener("install", (event) => {
  // "no-cache" asks the server whether the copy the page just downloaded is still right, instead of downloading it twice.
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: "no-cache" })))));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(caches.keys().then((names) =>
    Promise.all(names.filter((n) => n.startsWith(PREFIX) && n !== CACHE).map((n) => caches.delete(n)))));
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  // The leaderboard is on another origin and always goes to the network.
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(caches.open(CACHE)
    .then((cache) => cache.match(request, { ignoreSearch: true }))
    .then((copy) => copy || fetch(request)));
});
