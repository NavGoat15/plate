// Network first, so updates arrive; cache is for offline.
const FILES = ['./', 'app.css', 'app.js', 'foods.js', 'israel.json', 'he.js', 'he-foods.js', 'zxing.js', 'push.js', 'wheel.js', 'shop.js', 'img/credits.txt', 'img/pbtoast.jpg', 'img/chickpea.jpg', 'img/almonds.jpg', 'img/apple.jpg', 'img/banana.jpg', 'img/burger.jpg', 'img/carrots.jpg', 'img/chicken.jpg', 'img/chickensalad.jpg', 'img/chocolate.jpg', 'img/eggs.jpg', 'img/hummus.jpg', 'img/lentilsoup.jpg', 'img/mujadara.jpg', 'img/oatmeal.jpg', 'img/omelette.jpg', 'img/pasta.jpg', 'img/quinoa.jpg', 'img/salad.jpg', 'img/salmon.jpg', 'img/schnitzel.jpg', 'img/shakshuka.jpg', 'img/shawarma.jpg', 'img/stirfry.jpg', 'img/strawberries.jpg', 'img/sweetpotato.jpg', 'img/toast.jpg', 'img/tunasalad.jpg', 'img/watermelon.jpg', 'img/yogurt.jpg', 'manifest.json', 'icon-180.png'];
self.addEventListener('install', e => e.waitUntil(caches.open('plate').then(c => c.addAll(FILES))));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open('plate').then(c =>
    fetch(e.request, { cache: 'no-cache' })
      .then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })
      .catch(() => c.match(e.request, { ignoreSearch: true }))));
});

self.addEventListener('push', e => {
  const { title, body } = e.data.json();
  e.waitUntil(self.registration.showNotification(title, { body, icon: 'icon-180.png' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(open => open[0] ? open[0].focus() : clients.openWindow('./')));
});
