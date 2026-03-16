/**
 * EcoTrade - Integrated Database & Muted-Light Map Logic
 */

const EcoDB = (function () {
    const KEYS = {
        USERS: 'ecotrade_users',
        SESSION: 'ecotrade_session',
        NEXT_ID: 'ecotrade_next_id',
    };

    const SEED_USERS = [
        { id: 1, first_name: 'Juan', last_name: 'Dela Cruz', email: 'juan@example.com', password: 'password123', role: 'Seller', district: 'Poblacion', status: 'Active', joined: '2024-01-15' },
        { id: 2, first_name: 'Maria', last_name: 'Santos', email: 'maria@example.com', password: 'password123', role: 'Buyer', district: 'Buhangin', status: 'Active', joined: '2024-03-22' },
    ];

    function _init() {
        if (!localStorage.getItem(KEYS.USERS)) localStorage.setItem(KEYS.USERS, JSON.stringify(SEED_USERS));
        if (!localStorage.getItem(KEYS.NEXT_ID)) localStorage.setItem(KEYS.NEXT_ID, JSON.stringify({ user: SEED_USERS.length + 1 }));
    }

    function getUsers() { _init(); return JSON.parse(localStorage.getItem(KEYS.USERS)) || []; }
    function saveUsers(users) { localStorage.setItem(KEYS.USERS, JSON.stringify(users)); }

    function _getNextId() {
        _init();
        return JSON.parse(localStorage.getItem(KEYS.NEXT_ID));
    }

    function _saveNextId(ids) {
        localStorage.setItem(KEYS.NEXT_ID, JSON.stringify(ids));
    }

    function login(email, password) {
        const users = getUsers();
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
        if (user) localStorage.setItem(KEYS.SESSION, JSON.stringify({ id: user.id, email: user.email }));
        return user || null;
    }

    function logout() {
        localStorage.removeItem(KEYS.SESSION);
    }

    function getCurrentUser() {
        const session = localStorage.getItem(KEYS.SESSION);
        if (!session) return null;
        const { id } = JSON.parse(session);
        return getUsers().find(u => u.id === id) || null;
    }

    return {
        getUsers,
        saveUsers,
        login,
        logout,
        getCurrentUser,
        _getNextId,
        _saveNextId,
    };
})();

// --- Map & View Switcher Logic ---

document.addEventListener('DOMContentLoaded', () => {
    let map;
    let markers = [];

    const materialColors = {
        plastic: '#4ade80',
        metal: '#60a5fa',
        cardboard: '#fbbf24',
        general: '#6b9970'
    };

    const geoNavLink = document.getElementById('geo-nav-item');
    const mapBtn = document.getElementById('find-junkshops');

    // --- VIEW SWITCHER ---
    const switchToGeolocationView = () => {
        document.querySelector('.pricing-card')?.classList.add('hidden');
        document.querySelector('.statistics-container')?.classList.add('hidden');
        document.querySelector('.right-column')?.classList.add('hidden');

        const userGrid = document.querySelector('.user-grid');
        if (userGrid) userGrid.style.gridTemplateColumns = '1fr';

        const mapContainer = document.querySelector('.map-container');
        if (mapContainer) mapContainer.style.display = 'block';

        document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
        geoNavLink?.classList.add('active');

        initializeGeolocation();

        setTimeout(() => { if (map) map.invalidateSize(); }, 300);
    };

    // --- MAP CORE ---
    const startMap = (lat, lon) => {
        if (mapBtn) mapBtn.innerText = 'Show Nearest Shops';

        if (!map) {
            map = L.map('map').setView([lat, lon], 14);
            L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
                subdomains: 'abcd',
                maxZoom: 20
            }).addTo(map);
        } else {
            map.setView([lat, lon], 14);
        }

        markers.forEach(m => map.removeLayer(m));
        markers = [];

        L.circleMarker([lat, lon], {
            color: '#fff',
            fillColor: '#4ade80',
            fillOpacity: 1,
            radius: 7,
            weight: 2
        }).addTo(map).bindPopup('<b>You are here</b>').openPopup();

        fetchNearbyShops(lat, lon, map, markers, materialColors);
    };

    const initializeGeolocation = () => {
        const davaoCity = { lat: 7.0707, lon: 125.6087 };
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => startMap(pos.coords.latitude, pos.coords.longitude),
                () => startMap(davaoCity.lat, davaoCity.lon),
                { timeout: 5000 }
            );
        } else {
            startMap(davaoCity.lat, davaoCity.lon);
        }
    };

    if (geoNavLink) geoNavLink.addEventListener('click', (e) => { e.preventDefault(); switchToGeolocationView(); });
    if (mapBtn) mapBtn.addEventListener('click', initializeGeolocation);
});

async function fetchNearbyShops(lat, lon, map, markers, colors) {
    const query = `[out:json];(node["amenity"="recycling"](around:5000,${lat},${lon});node["shop"="second_hand"](around:5000,${lat},${lon}););out;`;
    const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        data.elements.forEach(shop => {
            let shopColor = colors.general;
            const tags = shop.tags || {};
            const name = (tags.name || '').toLowerCase();

            if (tags['recycling:plastic'] === 'yes' || name.includes('plastic')) shopColor = colors.plastic;
            else if (tags['recycling:metal'] === 'yes' || tags['shop'] === 'second_hand' || name.includes('scrap')) shopColor = colors.metal;
            else if (tags['recycling:paper'] === 'yes' || name.includes('cardboard')) shopColor = colors.cardboard;

            const m = L.circleMarker([shop.lat, shop.lon], {
                radius: 10,
                fillColor: shopColor,
                color: '#0b160f',
                weight: 2,
                fillOpacity: 0.9
            }).addTo(map)
                .bindPopup(`<b style="color:${shopColor}">${tags.name || 'Junk Shop'}</b><br><small>Accepts: ${tags.recycling_type || 'Recyclables'}</small>`);
            markers.push(m);
        });
    } catch (err) { console.error('Map Error:', err); }
}