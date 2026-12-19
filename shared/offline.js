// Registers the service worker that keeps the game playable without a connection.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register(new URL('../sw.js', import.meta.url)).catch(err => {
    // Some browsers forbid service workers (private windows, strict settings). The game works without one,
    // it just needs a connection, and there is nothing the player could do about it.
    if (err.name !== 'SecurityError') throw err;
  });
}
