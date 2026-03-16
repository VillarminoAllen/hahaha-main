// --- Auth Guard & User Info ---
(function () {
    const user = EcoDB.getCurrentUser();
    if (!user) {
        window.location.replace('auth.html');
        return;
    }
    const name = user.first_name || localStorage.getItem('userName') || 'User';
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

    document.getElementById('welcome-text').textContent = greeting + ', ' + name + ' 👋';
    document.getElementById('sidebar-username').textContent = name;
    document.getElementById('profile-initial').textContent = name.charAt(0).toUpperCase();
})();

// --- Sidebar Toggle ---
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const main = document.getElementById('main-content');
    sidebar.classList.toggle('show');
    main.classList.toggle('sidebar-open');
}

document.addEventListener('click', (e) => {
    const sidebar = document.getElementById('sidebar');
    const btn = document.getElementById('hamburger-btn');
    if (sidebar.classList.contains('show') &&
        !sidebar.contains(e.target) &&
        !btn.contains(e.target)) {
        toggleSidebar();
    }
});

// --- Settings Dropdown ---
function toggleSettingsDropdown(e) {
    e.preventDefault();
    e.stopPropagation();
    document.getElementById('settings-dropdown').classList.toggle('open');
}

document.addEventListener('click', (e) => {
    const dropdown = document.getElementById('settings-dropdown');
    if (dropdown && !dropdown.contains(e.target) && !e.target.closest('.settings-btn')) {
        dropdown.classList.remove('open');
    }
});

function editProfile(e) {
    e.preventDefault();
    document.getElementById('settings-dropdown').classList.remove('open');
    alert("Edit Profile coming soon!");
}

function handleLogout(e) {
    e.preventDefault();
    document.getElementById('settings-dropdown').classList.remove('open');
    const confirmed = confirm("Are you sure you want to log out?");
    if (confirmed) {
        EcoDB.logout();
        window.location.href = 'auth.html';
    }
}

// --- Chart Initialization ---
const ctx = document.getElementById('wasteChart').getContext('2d');
const mutedColor = '#6b9970';

const greenGrad = ctx.createLinearGradient(0, 0, 0, 300);
greenGrad.addColorStop(0, 'rgba(74, 222, 128, 0.3)');
greenGrad.addColorStop(1, 'rgba(74, 222, 128, 0)');

const blueGrad = ctx.createLinearGradient(0, 0, 0, 300);
blueGrad.addColorStop(0, 'rgba(96, 165, 250, 0.3)');
blueGrad.addColorStop(1, 'rgba(96, 165, 250, 0)');

const yellowGrad = ctx.createLinearGradient(0, 0, 0, 300);
yellowGrad.addColorStop(0, 'rgba(251, 191, 36, 0.3)');
yellowGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');

new Chart(ctx, {
    type: 'line',
    data: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        datasets: [
            {
                label: 'Plastic Bottles',
                data: [100, 130, 120, 150, 160, 145, 170, 180, 175, 190, 185, 200],
                borderColor: '#4ade80',
                backgroundColor: greenGrad,
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: '#4ade80',
                pointBorderColor: '#0b160f',
                pointBorderWidth: 2,
                pointHoverRadius: 7,
                fill: true,
                borderWidth: 2,
            },
            {
                label: 'Metal',
                data: [80, 95, 110, 90, 130, 120, 140, 155, 145, 160, 150, 165],
                borderColor: '#60a5fa',
                backgroundColor: blueGrad,
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: '#60a5fa',
                pointBorderColor: '#0b160f',
                pointBorderWidth: 2,
                pointHoverRadius: 7,
                fill: true,
                borderWidth: 2,
            },
            {
                label: 'Cardboard',
                data: [60, 70, 65, 80, 75, 90, 85, 95, 88, 100, 92, 110],
                borderColor: '#fbbf24',
                backgroundColor: yellowGrad,
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: '#fbbf24',
                pointBorderColor: '#0b160f',
                pointBorderWidth: 2,
                pointHoverRadius: 7,
                fill: true,
                borderWidth: 2,
            }
        ]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
            legend: {
                display: true,
                position: 'top',
                align: 'end',
                labels: {
                    color: mutedColor,
                    usePointStyle: true,
                    pointStyle: 'circle',
                    pointStyleWidth: 8,
                    padding: 20,
                    font: { size: 12 }
                }
            },
            tooltip: {
                backgroundColor: '#0b160f',
                borderColor: '#1a2e21',
                borderWidth: 1,
                titleColor: '#e8f5e9',
                bodyColor: '#6b9970',
                padding: 12,
                cornerRadius: 10,
            }
        },
        scales: {
            y: {
                beginAtZero: false,
                grid: { color: 'rgba(255, 255, 255, 0.04)', drawBorder: false },
                ticks: { color: mutedColor, font: { size: 11 } },
                border: { display: false }
            },
            x: {
                grid: { color: 'rgba(255, 255, 255, 0.04)', drawBorder: false },
                ticks: { color: mutedColor, font: { size: 11 } },
                border: { display: false }
            }
        }
    }
});

// --- Sidebar Map Initialization ---
const smapShops = [
    { name: "Green Recycle Hub",  lat: 7.0731, lng: 125.6128, dist: "0.8 km", status: "Open now",   color: "#4ade80" },
    { name: "Metro Scrap Center", lat: 7.0695, lng: 125.6180, dist: "1.5 km", status: "Closes 5PM", color: "#fbbf24" },
    { name: "Davao Eco-Waste",    lat: 7.0760, lng: 125.6200, dist: "2.3 km", status: "Open now",   color: "#4ade80" },
];

window.addEventListener('load', function () {
    const defaultLat = 7.0747, defaultLng = 125.6145;

    function initSmap(lat, lng) {
        const smapInstance = L.map('sidebar-map', { zoomControl: true, attributionControl: false })
            .setView([lat, lng], 14);

        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
            subdomains: 'abcd', maxZoom: 19
        }).addTo(smapInstance);

        setTimeout(() => smapInstance.invalidateSize(), 300);

        const userIcon = L.divIcon({
            html: `<div style="width:14px;height:14px;background:#4ade80;border-radius:50%;border:2px solid #0b160f;box-shadow:0 0 0 4px rgba(74,222,128,0.2);"></div>`,
            className: '', iconAnchor: [7, 7]
        });
        L.marker([lat, lng], { icon: userIcon })
            .addTo(smapInstance)
            .bindPopup("<b>You are here</b>");

        const smapMarkers = smapShops.map((s, i) => {
            const icon = L.divIcon({
                html: `<div style="width:28px;height:28px;background:${s.color};border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2px solid #0b160f;display:flex;align-items:center;justify-content:center;">
                         <span style="transform:rotate(45deg);font-size:12px;font-weight:700;color:#0b160f;">${i + 1}</span>
                       </div>`,
                className: '', iconAnchor: [14, 28]
            });
            const m = L.marker([s.lat, s.lng], { icon }).addTo(smapInstance);
            m.bindPopup(`<div style="font-family:'DM Sans',sans-serif;min-width:140px;">
                <b style="font-size:13px;">${s.name}</b><br>
                <span style="font-size:11px;color:#4a7a52;">${s.dist} · ${s.status}</span>
            </div>`);
            return m;
        });

        window.smapFocus = function(i) {
            smapInstance.setView([smapShops[i].lat, smapShops[i].lng], 16, { animate: true });
            smapMarkers[i].openPopup();
            for (let j = 0; j < smapShops.length; j++) {
                document.getElementById('smap-shop-' + j).style.background = j === i ? '#111f15' : 'transparent';
            }
        };
    }

    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(pos) {
                initSmap(pos.coords.latitude, pos.coords.longitude);
            },
            function() {
                initSmap(defaultLat, defaultLng);
            },
            { timeout: 5000 }
        );
    } else {
        initSmap(defaultLat, defaultLng);
    }
});