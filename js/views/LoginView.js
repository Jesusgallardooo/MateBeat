import { View } from './View.js';
import { validarCampoLogin } from '../validacion.js';
import { mostrarError } from '../ui.js';
import { obtenerTodos } from '../almacen.js';
import { guardarUsuarioSesion, consumirRutaPendiente } from '../session.js';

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
        const inputUsuario = container.querySelector('#login-usuario');
        const inputEmail = container.querySelector('#login-email');
        const estadoLogin = container.querySelector('#estado-login');
        const campos = [inputUsuario, inputEmail];
        const camposModificados = {};

        if (!form) {
            return;
        }

        for (const campo of campos) {
            campo.addEventListener('blur', () => {
                camposModificados[campo.id] = true;
                mostrarError(campo, validarCampoLogin(campo));
            });

            campo.addEventListener('input', () => {
                if (camposModificados[campo.id]) {
                    mostrarError(campo, validarCampoLogin(campo));
                }
            });
        }

        form.addEventListener('submit', async (evento) => {
            evento.preventDefault();

            let primerError = null;

            for (const campo of campos) {
                camposModificados[campo.id] = true;
                const error = validarCampoLogin(campo);
                mostrarError(campo, error);

                if (error !== null && primerError === null) {
                    primerError = campo;
                }
            }

            if (primerError !== null) {
                primerError.focus();
                return;
            }

            if (estadoLogin) {
                estadoLogin.textContent = 'Comprobando usuario...';
            }

            try {
                const parametros = new URLSearchParams();
                parametros.set('usuario', inputUsuario.value.trim());
                parametros.set('email', inputEmail.value.trim());

                const resultados = await obtenerTodos('usuarios', parametros);

                if (this.container === null) {
                    return;
                }

                if (resultados.length === 0) {
                    if (estadoLogin) {
                        estadoLogin.textContent = 'Usuario o correo incorrectos.';
                    }
                    return;
                }

                guardarUsuarioSesion(resultados[0]);

                const rutaPendiente = consumirRutaPendiente();
                const destino = rutaPendiente && rutaPendiente.startsWith('/') && rutaPendiente !== '/login'
                    ? rutaPendiente
                    : '/menu';

                window.location.hash = `#${destino}`;
            } catch {
                if (this.container !== null && estadoLogin) {
                    estadoLogin.textContent = 'Error al comprobar el usuario. Inténtalo de nuevo.';
                }
            }
        });
    }
}
