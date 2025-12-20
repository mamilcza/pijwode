const CACHE_NAME = 'h2o-survival-v3';
const assets = [
  './',
  './index.html',
  'https://cdn.tailwindcss.com'
];

// 1. Instalacja i cachowanie plików (tryb offline)
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(assets);
        })
    );
});

// 2. Aktywacja i czyszczenie starych wersji cache
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
            );
        })
    );
});

// 3. Obsługa żądań w trybie offline
self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request).then(response => {
            return response || fetch(event.request);
        })
    );
});

// 4. OBSŁUGA POWIADOMIEŃ PUSH I WIBRACJI
// To zdarzenie pozwala na pokazanie powiadomienia nawet gdy karta jest zamknięta
self.addEventListener('notificationclick', event => {
    event.notification.close(); // Zamknij powiadomienie po kliknięciu
    
    // Po kliknięciu w powiadomienie, otwórz lub skup się na oknie aplikacji
    event.waitUntil(
        clients.matchAll({ type: 'window' }).then(windowClients => {
            for (let client of windowClients) {
                if (client.url.includes('/') && 'focus' in client) {
                    return client.focus();
                }
            }
            if (clients.openWindow) {
                return clients.openWindow('./');
            }
        })
    );
});

// Specjalna obsługa wibracji i priorytetu powiadomienia
self.addEventListener('push', event => {
    const data = event.data ? event.data.json() : {};
    
    const title = data.title || 'H2O SURVIVAL ALARM';
    const options = {
        body: data.body || 'Krytyczny poziom wody! Napij się natychmiast.',
        icon: 'https://cdn-icons-png.flaticon.com/512/3105/3105807.png',
        badge: 'https://cdn-icons-png.flaticon.com/512/3105/3105807.png', // Ikona na pasku stanu
        vibrate: [500, 200, 500, 200, 500], // Wzór wibracji: SOS
        tag: 'h2o-critical', // Zapobiega dublowaniu powiadomień
        renotify: true,      // Wymuś wibrację przy każdym powtórzeniu
        silent: false,       // Powiadomienie ma być głośne
        requireInteraction: true // Powiadomienie nie zniknie samo, dopóki użytkownik go nie zamknie
    };

    event.waitUntil(
        self.registration.showNotification(title, options)
    );
});