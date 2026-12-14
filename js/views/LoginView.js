import { View } from './View.js';

export class LoginView extends View {
    mount(container) {
        super.mount(container);

        container.innerHTML = `
            <section class="auth-card">
                <img class="auth-card__logo" src="assets/logo_m8beat.webp" alt="MateBeat, Música y amigos" width="200" height="200">
                <h1 class="auth-card__title">Inicia sesión</h1>
                <p class="auth-card__subtitle">¡Disfruta la música como nunca antes!</p>

                <form class="auth-card__form" id="form-login" action="#/menu" method="get" novalidate>
                    <div class="field">
                        <label class="field__label" for="login-usuario">Nombre de usuario</label>
                        <input class="field__input" type="text" name="usuario" id="login-usuario" placeholder="pacopepe" autocomplete="username" minlength="3" maxlength="20" aria-describedby="login-usuario-error" required>
                        <p class="field__error" id="login-usuario-error">Introduce tu nombre de usuario.</p>
                    </div>

                    <div class="field">
                        <label class="field__label" for="login-email">Correo electrónico</label>
                        <input class="field__input" type="email" name="email" id="login-email" placeholder="tucorreo@gmail.com" autocomplete="email" aria-describedby="login-email-error" required>
                        <p class="field__error" id="login-email-error">Introduce tu correo electrónico.</p>
                    </div>

                    <p class="auth-card__footer" id="estado-login" role="alert"></p>

                    <button class="button button--primary button--full" type="submit">¡Vamos!</button>
                </form>

                <p class="auth-card__footer">¿Aún no tienes cuenta? <a class="auth-card__link" href="#/registro">Regístrate</a></p>
            </section>
        `;

        const form = container.querySelector('#form-login');

        if (form) {
            form.addEventListener('submit', (event) => event.preventDefault());
        }
    }
}
