import { renderPublicLayout } from './layouts/PublicLayout.js';
import { renderAppLayout } from './layouts/AppLayout.js';
import { estaAutenticado, guardarRutaPendiente } from './session.js';

const LAYOUTS = {
    public: renderPublicLayout,
    app: renderAppLayout
};

export class Router {
    constructor({ root, routes, notFound, defaultRoute = '/' }) {
        this.root = root;
        this.routes = routes;
        this.notFound = notFound;
        this.defaultRoute = defaultRoute;
        this.currentView = null;
        this.currentLayout = null;
        this.currentLayoutName = null;
        this.handleHashChange = this.handleRoute.bind(this);
    }

    start() {
        window.addEventListener('hashchange', this.handleHashChange);

        if (!window.location.hash || window.location.hash === '#') {
            window.history.replaceState(
                null,
                '',
                `${window.location.pathname}${window.location.search}#${this.defaultRoute}`
            );
            this.handleRoute();
            return;
        }

        this.handleRoute();
    }

    destroy() {
        window.removeEventListener('hashchange', this.handleHashChange);

        if (this.currentView) {
            this.currentView.unmount();
        }

        this.currentView = null;
        this.currentLayout = null;
        this.currentLayoutName = null;
    }

    getPath() {
        const raw = window.location.hash.replace(/^#/, '');

        if (!raw) {
            return '/';
        }

        return raw.startsWith('/') ? raw : `/${raw}`;
    }

    handleRoute() {
        const path = this.getPath();
        const route = this.routes.find((item) => item.path === path) || this.notFound;

        if (!route) {
            return;
        }

        if (route.requiresAuth && !estaAutenticado()) {
            guardarRutaPendiente(path);
            window.location.hash = '#/login';
            return;
        }

        if (path === '/login' && estaAutenticado()) {
            window.location.hash = '#/menu';
            return;
        }

        const layoutName = route.layout || 'public';
        const layoutRenderer = LAYOUTS[layoutName];

        if (!layoutRenderer) {
            return;
        }

        if (this.currentView) {
            this.currentView.unmount();
            this.currentView = null;
        }

        if (this.currentLayoutName !== layoutName) {
            this.currentLayout = layoutRenderer(this.root);
            this.currentLayoutName = layoutName;
        }

        if (this.currentLayout && typeof this.currentLayout.updateActive === 'function') {
            this.currentLayout.updateActive(path);
        }

        const ViewClass = route.view;
        const view = new ViewClass();
        this.currentView = view;
        view.mount(this.currentLayout.outlet);
    }
}
