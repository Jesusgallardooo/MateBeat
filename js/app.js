import { Router } from './router.js';
import { BienvenidaView } from './views/BienvenidaView.js';
import { LoginView } from './views/LoginView.js';
import { RegistroView } from './views/RegistroView.js';
import { MenuView } from './views/MenuView.js';
import { ActividadView } from './views/ActividadView.js';
import { PerfilView } from './views/PerfilView.js';
import { AyudaView } from './views/AyudaView.js';
import { NotFoundView } from './views/NotFoundView.js';

const routes = [
    { path: '/', view: BienvenidaView, layout: 'public', requiresAuth: false },
    { path: '/login', view: LoginView, layout: 'public', requiresAuth: false },
    { path: '/registro', view: RegistroView, layout: 'public', requiresAuth: false },
    { path: '/menu', view: MenuView, layout: 'app', requiresAuth: true },
    { path: '/actividad', view: ActividadView, layout: 'app', requiresAuth: true },
    { path: '/perfil', view: PerfilView, layout: 'app', requiresAuth: true },
    { path: '/ayuda', view: AyudaView, layout: 'app', requiresAuth: true }
];

const notFound = {
    view: NotFoundView,
    layout: 'public',
    requiresAuth: false
};

const root = document.getElementById('app');
const router = new Router({
    root,
    routes,
    notFound,
    defaultRoute: '/'
});

router.start();
