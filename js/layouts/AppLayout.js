const NAV_ITEMS = [
    { path: '/menu', label: 'Inicio' },
    { path: '/actividad', label: 'Actividad' },
    { path: '/perfil', label: 'Perfil' },
    { path: '/ayuda', label: 'Ayuda' }
];

export function renderAppLayout(root) {
    root.className = 'app-layout';
    root.innerHTML = `
        <header class="sidebar">
            <a class="sidebar__brand" href="#/menu" aria-label="Ir al inicio">
                <img class="sidebar__logo" src="assets/logo_m8beat.webp" alt="MateBeat, Música y amigos" width="160" height="160">
            </a>

            <nav class="sidebar__nav" aria-label="navegación principal">
                <ul class="sidebar__list">
                    ${NAV_ITEMS.map((item) => `
                        <li class="sidebar__item">
                            <a class="sidebar__link" href="#${item.path}" data-route="${item.path}">${item.label}</a>
                        </li>
                    `).join('')}
                </ul>
            </nav>
        </header>

        <main class="app-layout__main" data-outlet></main>
    `;

    const outlet = root.querySelector('[data-outlet]');
    const enlaces = Array.from(root.querySelectorAll('[data-route]'));

    function updateActive(path) {
        for (const enlace of enlaces) {
            const route = enlace.dataset.route;
            const active = path === route || path.startsWith(`${route}/`);

            if (active) {
                enlace.setAttribute('aria-current', 'page');
            } else {
                enlace.removeAttribute('aria-current');
            }
        }
    }

    return {
        outlet,
        updateActive
    };
}
