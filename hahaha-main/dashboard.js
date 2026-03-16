// --- EcoTrade Database & Map Logic ---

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

    // --- VIEW SWITCHER LOGIC ---
    const switchToGeolocationView = () => {
        document.querySelector('.pricing-card').classList.add('hidden');
        document.querySelector('.statistics-container').classList.add('hidden');
        document.querySelector('.right-column').classList.add('hidden');

        const userGrid = document.querySelector('.user-grid');
        userGrid.style.gridTemplateColumns = '1fr';

        const mapContainer = document.querySelector('.map-container');
        mapContainer.style.display = 'block';

        document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
        geoNavLink.classList.add('active');

        initializeGeolocation();

        setTimeout(() => {
            if (map) map.invalidateSize();
        }, 300);
    };

    // --- MAP CORE LOGIC ---
    const startMap = (lat, lon) => {
        if (mapBtn) mapBtn.innerText = "Show Nearest Shops";

        if (!map) {
            map = L.map('map').setView([lat, lon], 14);
            L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
                subdomains: 'abcd',
                maxZoom: 19,
                attribution: '&copy; OpenStreetMap'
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
        }).addTo(map).bindPopup("<b>You are here</b>").openPopup();

        fetchNearbyShops(lat, lon, map, markers, materialColors);
    };

    const initializeGeolocation = () => {
        const davaoCity = { lat: 7.0707, lon: 125.6087 };
        if (mapBtn) mapBtn.innerText = "Locating...";

        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => startMap(position.coords.latitude, position.coords.longitude),
                () => startMap(davaoCity.lat, davaoCity.lon),
                { timeout: 5000 }
            );
        } else {
            startMap(davaoCity.lat, davaoCity.lon);
        }
    };

    // --- EVENT LISTENERS ---
    if (geoNavLink) {
        geoNavLink.addEventListener('click', (e) => {
            e.preventDefault();
            switchToGeolocationView();
        });
    }

    if (mapBtn) {
        mapBtn.addEventListener('click', initializeGeolocation);
    }
});

async function fetchNearbyShops(lat, lon, map, markers, colors) {
    const query = `[out:json];(node["amenity"="recycling"](around:5000,${lat},${lon});node["shop"="second_hand"](around:5000,${lat},${lon}););out;`;
    const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        data.elements.forEach(shop => {
            let shopColor = colors.general;
            const tags = shop.tags;
            if (tags['recycling:plastic'] === 'yes') shopColor = colors.plastic;
            else if (tags['recycling:metal'] === 'yes') shopColor = colors.metal;
            else if (tags['recycling:paper'] === 'yes') shopColor = colors.cardboard;

            const m = L.circleMarker([shop.lat, shop.lon], {
                radius: 10,
                fillColor: shopColor,
                color: '#0b160f',
                weight: 2,
                fillOpacity: 0.9
            }).addTo(map).bindPopup(`
                <div style="font-family:'DM Sans',sans-serif; font-weight:bold; color:${shopColor};">
                    ${tags.name || "Local Junk Shop"}
                </div>
                <div style="font-size:11px; margin-top:4px; color:#6b9970;">
                    Accepts: ${tags.recycling_type || 'Recyclables'}
                </div>
            `);
            markers.push(m);
        });
    } catch (err) {
        console.error("Map Data Error:", err);
    }
}