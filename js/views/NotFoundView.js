import { View } from './View.js';

export class NotFoundView extends View {
    mount(container) {
        super.mount(container);

        container.innerHTML = `
            <section class="auth-card">
                <img class="auth-card__logo" src="assets/logo_m8beat.webp" alt="MateBeat, Música y amigos" width="200" height="200">
                <h1 class="auth-card__title">Página no encontrada</h1>
                <p class="auth-card__subtitle">La ruta que buscas no existe en MateBeat.</p>
                <a class="button button--primary button--full" href="#/">Volver a la bienvenida</a>
            </section>
        `;
    }
}
