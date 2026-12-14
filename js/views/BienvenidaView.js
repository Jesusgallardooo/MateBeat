import { View } from './View.js';

export class BienvenidaView extends View {
    mount(container) {
        super.mount(container);

        container.innerHTML = `
            <section class="auth-card">
                <img class="auth-card__logo" src="assets/logo_m8beat.webp" alt="MateBeat, Música y amigos" width="200" height="200">
                <h1 class="auth-card__title">Descubre y comparte música con tus amigos</h1>

                <nav class="auth-card__actions" aria-label="Acceso a la app">
                    <ul class="auth-card__actions-list">
                        <li class="auth-card__actions-item">
                            <a class="button button--primary button--full" href="#/registro">Registrarse</a>
                        </li>
                        <li class="auth-card__actions-item">
                            <a class="button button--secondary button--full" href="#/login">Iniciar Sesión</a>
                        </li>
                    </ul>
                </nav>
            </section>
        `;
    }
}
