// --- Auth Guard & User Info ---
(function () {
    const user = EcoDB.getCurrentUser();
    if (!user) {
        window.location.replace('auth.html');
        return;
    }
    const name = user.first_name || localStorage.getItem('userName') || 'User';
    document.getElementById('sidebar-username').textContent = name;
    document.getElementById('profile-initial').textContent = name.charAt(0).toUpperCase();
})();

// --- Material Icons & Colors ---
const ICONS = {
    Plastic:   '🧴',
    Metal:     '⚙️',
    Cardboard: '📦',
    Glass:     '🪟',
    Copper:    '🔩',
    Paper:     '📄',
    Rubber:    '⭕',
    default:   '♻️'
};

const COLORS = {
    Plastic:   '#4ade80',
    Metal:     '#fbbf24',
    Cardboard: '#60a5fa',
    Glass:     '#c084fc',
    Copper:    '#fb923c',
    Paper:     '#34d399',
    Rubber:    '#94a3b8',
    default:   '#4ade80'
};

const materials = [
    { id: 1, name: 'Plastic',   price: 12.00,  prev: 10.50,  trend: 'rising'  },
    { id: 2, name: 'Cardboard', price: 4.50,   prev: 4.20,   trend: 'rising'  },
    { id: 3, name: 'Metal',     price: 22.00,  prev: 20.00,  trend: 'rising'  },
    { id: 4, name: 'Glass',     price: 3.00,   prev: 3.10,   trend: 'falling' },
    { id: 5, name: 'Copper',    price: 180.00, prev: 175.00, trend: 'rising'  },
    { id: 6, name: 'Paper',     price: 2.50,   prev: 2.50,   trend: 'stable'  },
    { id: 7, name: 'Rubber',    price: 1.80,   prev: 2.00,   trend: 'falling' },
];

// --- Render ---
function fmt(n) {
    return '₱' + n.toFixed(2);
}

function renderCards(list = materials) {
    const grid = document.getElementById('price-grid');
    if (!list.length) {
        grid.innerHTML = '<p style="color:var(--muted);font-size:14px;grid-column:1/-1;padding:20px 0;">No materials found.</p>';
        return;
    }
    grid.innerHTML = list.map(m => {
        const diff       = m.price - m.prev;
        const diffStr    = (diff >= 0 ? '+' : '-') + fmt(Math.abs(diff));
        const diffClass  = diff > 0 ? 'pos' : diff < 0 ? 'neg' : '';
        const pct        = Math.min((m.price / 200) * 100, 100);
        const color      = COLORS[m.name] || COLORS.default;
        const icon       = ICONS[m.name]  || ICONS.default;
        const trendLabel = m.trend === 'rising' ? '↑ Rising' : m.trend === 'falling' ? '↓ Falling' : '— Stable';
        const dateStr    = new Date().toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });

        return `
        <div class="price-card">
            <div class="card-top">
                <div class="card-identity">
                    <div class="card-icon">${icon}</div>
                    <span class="card-name">${m.name}</span>
                </div>
                <span class="trend-badge ${m.trend}">${trendLabel}</span>
            </div>
            <div class="card-price" style="color:${color}">${fmt(m.price)}<span> /kg</span></div>
            <div class="card-prev">
                Previous: ${fmt(m.prev)} &nbsp;·&nbsp;
                <span class="diff ${diffClass}">${diff !== 0 ? diffStr : 'No change'}</span>
            </div>
            <div class="price-bar-wrap">
                <div class="price-bar" style="width:${pct}%;background:${color}"></div>
            </div>
            <div class="card-footer">
                <span class="updated-date">Updated: ${dateStr}</span>
            </div>
        </div>`;
    }).join('');

    updateStats();
}

function updateStats() {
    const prices = materials.map(m => m.price);
    document.getElementById('stat-total').textContent   = materials.length;
    document.getElementById('stat-highest').textContent = fmt(Math.max(...prices));
    document.getElementById('stat-lowest').textContent  = fmt(Math.min(...prices));
}

// --- Filter ---
function filterCards() {
    const q     = document.getElementById('search-input').value.toLowerCase();
    const trend = document.getElementById('trend-filter').value;
    const filtered = materials.filter(m =>
        m.name.toLowerCase().includes(q) &&
        (trend === 'all' || m.trend === trend)
    );
    renderCards(filtered);
}

function clearFilters() {
    document.getElementById('search-input').value = '';
    document.getElementById('trend-filter').value = 'all';
    renderCards();
}

// --- Sidebar ---
function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('show');
    document.getElementById('main-content').classList.toggle('sidebar-open');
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

// --- Profile & Logout ---
function editProfile(e) {
    e.preventDefault();
    document.getElementById('settings-dropdown').classList.remove('open');
    alert('Edit Profile coming soon!');
}

function handleLogout(e) {
    e.preventDefault();
    document.getElementById('settings-dropdown').classList.remove('open');
    const confirmed = confirm('Are you sure you want to log out?');
    if (confirmed) {
        EcoDB.logout();
        window.location.href = 'auth.html';
    }
}

// --- Init ---
renderCards();