import { View } from './View.js';

export class RegistroView extends View {
    mount(container) {
        super.mount(container);

        container.innerHTML = `
            <section class="auth-card">
                <img class="auth-card__logo" src="assets/logo_m8beat.webp" alt="MateBeat, Música y amigos" width="200" height="200">
                <h1 class="auth-card__title" id="titulo-registro">Crear cuenta</h1>
                <p class="auth-card__subtitle">Únete a MateBeat para compartir tu música</p>

                <form class="auth-card__form" id="form-registro" action="#/menu" method="get" novalidate>
                    <p class="auth-card__footer" id="estado-servidor" role="status"></p>

                    <div class="field">
                        <label class="field__label" for="registro-usuario">Nombre de usuario</label>
                        <input class="field__input" type="text" name="usuario" id="registro-usuario" placeholder="pacopepe" autocomplete="username" minlength="3" maxlength="20" aria-describedby="registro-usuario-error" required>
                        <p class="field__error" id="registro-usuario-error">El nombre de usuario es obligatorio.</p>
                    </div>

                    <div class="field">
                        <label class="field__label" for="registro-email">Correo electrónico</label>
                        <input class="field__input" type="email" name="email" id="registro-email" placeholder="tucorreo@gmail.com" autocomplete="email" aria-describedby="registro-email-error" required>
                        <p class="field__error" id="registro-email-error">Introduce un correo electrónico válido.</p>
                    </div>

                    <div class="field">
                        <label class="field__label" for="registro-password">Contraseña</label>
                        <input class="field__input" type="password" name="password" id="registro-password" placeholder="••••••••••" autocomplete="new-password" minlength="8" aria-describedby="registro-password-error" required>
                        <p class="field__error" id="registro-password-error">Crea una contraseña segura.</p>
                    </div>

                    <div class="field">
                        <label class="field__label" for="registro-repetir-password">Repetir contraseña</label>
                        <input class="field__input" type="password" name="repetirPassword" id="registro-repetir-password" placeholder="••••••••••" autocomplete="new-password" minlength="8" aria-describedby="registro-repetir-password-error" required>
                        <p class="field__error" id="registro-repetir-password-error">Repite tu contraseña.</p>
                    </div>

                    <div class="field">
                        <label class="field__label" for="registro-fecha">Fecha de nacimiento</label>
                        <input class="field__input" type="date" name="fechaNacimiento" id="registro-fecha" max="2012-12-14" aria-describedby="registro-fecha-error" required>
                        <p class="field__error" id="registro-fecha-error">Indica tu fecha de nacimiento.</p>
                    </div>

                    <div class="field">
                        <label class="field__label" for="registro-condiciones">
                            <input type="checkbox" name="condiciones" id="registro-condiciones" aria-describedby="registro-condiciones-error" required>
                            Acepto las condiciones de uso
                        </label>
                        <p class="field__error" id="registro-condiciones-error">Debes aceptar las condiciones de uso.</p>
                    </div>

                    <button class="button button--primary button--full" type="submit" id="btn-registro">¡Vamos!</button>
                </form>

                <p class="auth-card__footer">¿Ya tienes cuenta? <a class="auth-card__link" href="#/login">Inicia sesión</a></p>
            </section>
        `;

        const form = container.querySelector('#form-registro');

        if (form) {
            form.addEventListener('submit', (event) => event.preventDefault());
        }
    }
}
