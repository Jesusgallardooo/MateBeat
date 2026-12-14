import { View } from './View.js';
import { validarCampoRegistro } from '../validacion.js';
import { mostrarError } from '../ui.js';
import { obtenerTodos, crear } from '../almacen.js';

export class RegistroView extends View {
    mount(container) {
        super.mount(container);

        container.innerHTML = `
            <section class="auth-card">
                <img class="auth-card__logo" src="assets/logo_m8beat.webp" alt="MateBeat, Música y amigos" width="200" height="200">
                <h1 class="auth-card__title" id="titulo-registro">Crear cuenta</h1>
                <p class="auth-card__subtitle">Únete a MateBeat para compartir tu música</p>

                <form class="auth-card__form" id="form-registro" action="#/login" method="get" novalidate>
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

        if (!form) {
            return;
        }

        const inputUsuario = container.querySelector('#registro-usuario');
        const inputEmail = container.querySelector('#registro-email');
        const inputPassword = container.querySelector('#registro-password');
        const inputRepetir = container.querySelector('#registro-repetir-password');
        const inputFecha = container.querySelector('#registro-fecha');
        const inputCondiciones = container.querySelector('#registro-condiciones');
        const estadoServidor = container.querySelector('#estado-servidor');

        const campos = [
            inputUsuario,
            inputEmail,
            inputPassword,
            inputRepetir,
            inputFecha,
            inputCondiciones
        ];
        const camposModificados = {};

        for (const campo of campos) {
            campo.addEventListener('blur', () => {
                camposModificados[campo.id] = true;
                mostrarError(campo, validarCampoRegistro(campo, inputPassword.value, false));
            });

            campo.addEventListener('input', () => {
                if (camposModificados[campo.id]) {
                    mostrarError(campo, validarCampoRegistro(campo, inputPassword.value, false));
                }
            });
        }

        form.addEventListener('submit', async (evento) => {
            evento.preventDefault();

            let primerError = null;

            for (const campo of campos) {
                camposModificados[campo.id] = true;
                const error = validarCampoRegistro(campo, inputPassword.value, false);
                mostrarError(campo, error);

                if (error !== null && primerError === null) {
                    primerError = campo;
                }
            }

            if (primerError !== null) {
                primerError.focus();
                return;
            }

            const usuario = inputUsuario.value.trim();
            const email = inputEmail.value.trim();

            if (estadoServidor) {
                estadoServidor.textContent = 'Comprobando disponibilidad...';
            }

            try {
                const parametrosUsuario = new URLSearchParams();
                parametrosUsuario.set('usuario', usuario);

                const parametrosEmail = new URLSearchParams();
                parametrosEmail.set('email', email);

                const [usuariosConMismoNombre, usuariosConMismoEmail] = await Promise.all([
                    obtenerTodos('usuarios', parametrosUsuario),
                    obtenerTodos('usuarios', parametrosEmail)
                ]);

                if (this.container === null) {
                    return;
                }

                if (usuariosConMismoNombre.length > 0) {
                    mostrarError(inputUsuario, 'Ese nombre de usuario ya está registrado.');
                    primerError = inputUsuario;
                }

                if (usuariosConMismoEmail.length > 0) {
                    mostrarError(inputEmail, 'Ese correo electrónico ya está registrado.');
                    if (primerError === null) {
                        primerError = inputEmail;
                    }
                }

                if (primerError !== null) {
                    if (estadoServidor) {
                        estadoServidor.textContent = '';
                    }
                    primerError.focus();
                    return;
                }

                if (estadoServidor) {
                    estadoServidor.textContent = 'Guardando usuario...';
                }

                const datosUsuario = {
                    usuario,
                    email,
                    fechaNacimiento: inputFecha.value,
                    condiciones: Boolean(inputCondiciones.checked)
                };

                await crear('usuarios', datosUsuario);

                if (this.container === null) {
                    return;
                }

                form.reset();
                window.location.hash = '#/login';
            } catch {
                if (this.container !== null && estadoServidor) {
                    estadoServidor.textContent = 'Error al guardar en el servidor. Tus datos siguen en el formulario.';
                }
            }
        });
    }
}
