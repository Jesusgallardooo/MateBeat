import { View } from './View.js';
import { crear, obtenerTexto } from '../almacen.js';
import { validarCampoContacto } from '../validacion.js';
import { mostrarError, actualizarContadorCaracteres } from '../ui.js';

const CLAVE_CONTACTO = 'datosContacto';

function leerDatosContacto() {
    try {
        const texto = localStorage.getItem(CLAVE_CONTACTO);

        if (texto === null) {
            return null;
        }

        const datos = JSON.parse(texto);
        return datos && typeof datos === 'object' ? datos : null;
    } catch {
        return null;
    }
}

function guardarDatosContacto(datos) {
    try {
        localStorage.setItem(CLAVE_CONTACTO, JSON.stringify(datos));
    } catch {
        // El formulario sigue funcionando aunque localStorage no esté disponible.
    }
}

function borrarDatosContacto() {
    try {
        localStorage.removeItem(CLAVE_CONTACTO);
    } catch {
        // Sin cambios si localStorage no está disponible.
    }
}

export class AyudaView extends View {
    mount(container) {
        super.mount(container);

        container.className = 'app-layout__main help';
        container.innerHTML = `
            <h1 class="help__title">Centro de ayuda y contacto</h1>

            <form class="search-bar" action="#/ayuda" method="get">
                <label class="visually-hidden" for="buscador-ayuda">Buscar en ayuda</label>
                <input class="search-bar__input" type="search" id="buscador-ayuda" placeholder="¿Qué duda tienes sobre nosotros?">
            </form>

            <div class="help__content">
                <section class="help-faq" aria-labelledby="titulo-preguntas-frecuentes">
                    <section aria-labelledby="titulo-normas-txt">
                        <h2 class="help-faq__title" id="titulo-normas-txt">Guía rápida y normas de la comunidad</h2>
                        <p class="faq__answer" id="contenido-ayuda-txt">GUÍA RÁPIDA Y NORMAS DE MATEBEAT

1. Comparte playlists reales con nombre de artista y canción bien escritos.
2. Respeta los gustos musicales del resto de usuarios de la comunidad.
3. Si encuentras algún fallo en una playlist o quieres proponer un tema nuevo, usa el formulario de contacto de esta misma página.</p>
                    </section>

                    <h2 class="help-faq__title" id="titulo-preguntas-frecuentes">Preguntas más frecuentes</h2>

                    <ul class="faq" id="lista-faq">
                        <li class="faq__item-wrap">
                            <details class="faq__item">
                                <summary class="faq__question">¿Qué es MateBeat?</summary>
                                <p class="faq__answer">MateBeat es una plataforma social para descubrir música, compartir playlists y conectar con amigos según tus gustos musicales.</p>
                            </details>
                        </li>
                        <li class="faq__item-wrap">
                            <details class="faq__item">
                                <summary class="faq__question">¿Cómo funcionan las recomendaciones y el feed principal?</summary>
                                <p class="faq__answer">El feed muestra canciones, álbumes y actividad reciente basada en tus escuchas semanales y en las interacciones de las personas a las que sigues.</p>
                            </details>
                        </li>
                        <li class="faq__item-wrap">
                            <details class="faq__item">
                                <summary class="faq__question">¿Qué hago si una canción o un artista no aparece en la app?</summary>
                                <p class="faq__answer">Puedes enviarnos el nombre del artista o tema a través del formulario de contacto de esta misma página para que nuestro equipo lo revise.</p>
                            </details>
                        </li>
                    </ul>
                </section>

                <section class="contact-card" aria-labelledby="titulo-contacto">
                    <h2 class="contact-card__title" id="titulo-contacto">Formulario de contacto</h2>

                    <p class="alert__text" id="estado-servidor" role="status"></p>

                    <form class="contact-card__form" id="form-contacto" action="#/ayuda" method="post" novalidate>
                        <div class="field">
                            <label class="field__label" for="contacto-nombre">Nombre</label>
                            <input class="field__input" type="text" name="nombre" id="contacto-nombre" placeholder="Pacopepe" autocomplete="name" minlength="3" maxlength="40" aria-describedby="contacto-nombre-error" required>
                            <p class="field__error" id="contacto-nombre-error">El nombre es obligatorio.</p>
                        </div>

                        <div class="field">
                            <label class="field__label" for="contacto-email">Correo electrónico</label>
                            <input class="field__input" type="email" name="email" id="contacto-email" placeholder="tucorreo@gmail.com" autocomplete="email" aria-describedby="contacto-email-error" required>
                            <p class="field__error" id="contacto-email-error">Introduce un correo electrónico válido.</p>
                        </div>

                        <div class="field">
                            <label class="field__label" for="contacto-telefono">Teléfono (opcional)</label>
                            <input class="field__input" type="tel" name="telefono" id="contacto-telefono" placeholder="ej: 676 676 676" autocomplete="tel" aria-describedby="contacto-telefono-error">
                            <p class="field__error" id="contacto-telefono-error">Introduce un teléfono válido de 9 dígitos.</p>
                        </div>

                        <div class="field">
                            <label class="field__label" for="contacto-llamar">
                                <input type="checkbox" name="llamar" id="contacto-llamar">
                                Prefiero que me llaméis
                            </label>
                        </div>

                        <div class="field">
                            <label class="field__label" for="contacto-motivo">Motivo</label>
                            <select class="field__input" name="motivo" id="contacto-motivo" aria-describedby="contacto-motivo-error" required>
                                <option value="">Selecciona un motivo</option>
                                <option value="cancion-faltante">Proponer canción o artista</option>
                                <option value="incidencia-playlist">Incidencia con una playlist</option>
                                <option value="problema-cuenta">Problema con mi cuenta</option>
                                <option value="sugerencia">Sugerencia para MateBeat</option>
                            </select>
                            <p class="field__error" id="contacto-motivo-error">Debes seleccionar un motivo.</p>
                        </div>

                        <div class="field">
                            <label class="field__label" for="contacto-mensaje">Mensaje</label>
                            <textarea class="field__input field__input--textarea" name="mensaje" id="contacto-mensaje" placeholder="Escribe aquí tu mensaje" minlength="15" maxlength="300" aria-describedby="contacto-mensaje-error" required></textarea>
                            <small class="field__label" id="contador-mensaje">0 / 300</small>
                            <p class="field__error" id="contacto-mensaje-error">Escribe un mensaje de al menos 15 caracteres.</p>
                        </div>

                        <button class="button button--primary" type="submit">Enviar mensaje</button>
                    </form>
                </section>
            </div>
        `;

        const searchForm = container.querySelector('.search-bar');
        const buscadorAyuda = container.querySelector('#buscador-ayuda');
        const faqItems = Array.from(container.querySelectorAll('#lista-faq .faq__item-wrap'));
        const contenidoAyuda = container.querySelector('#contenido-ayuda-txt');
        const contactForm = container.querySelector('#form-contacto');
        const inputNombre = container.querySelector('#contacto-nombre');
        const inputEmail = container.querySelector('#contacto-email');
        const inputTelefono = container.querySelector('#contacto-telefono');
        const llamarOno = container.querySelector('#contacto-llamar');
        const selectMotivo = container.querySelector('#contacto-motivo');
        const textareaMensaje = container.querySelector('#contacto-mensaje');
        const contadorMensaje = container.querySelector('#contador-mensaje');
        const estadoServidor = container.querySelector('#estado-servidor');

        if (searchForm) {
            searchForm.addEventListener('submit', (evento) => evento.preventDefault());
        }

        if (buscadorAyuda) {
            buscadorAyuda.addEventListener('input', () => {
                const texto = buscadorAyuda.value.trim().toLowerCase();

                for (const item of faqItems) {
                    const coincide = texto === '' || item.textContent.toLowerCase().includes(texto);
                    item.hidden = !coincide;
                }
            });
        }

        const cargarNormas = async () => {
            if (!contenidoAyuda) {
                return;
            }

            try {
                const texto = await obtenerTexto('assets/ayuda.txt');

                if (this.container !== null && container.isConnected !== false) {
                    contenidoAyuda.textContent = texto;
                }
            } catch {
                // Se mantiene el texto de respaldo del HTML.
            }
        };

        if (contactForm) {
            const campos = [inputNombre, inputEmail, inputTelefono, selectMotivo, textareaMensaje];
            const camposModificados = {};

            const actualizarContador = () => {
                if (textareaMensaje && contadorMensaje) {
                    actualizarContadorCaracteres(textareaMensaje, contadorMensaje);
                }
            };

            const leerFormulario = () => ({
                nombre: inputNombre ? inputNombre.value : '',
                email: inputEmail ? inputEmail.value : '',
                telefono: inputTelefono ? inputTelefono.value : '',
                prefiereLlamada: Boolean(llamarOno && llamarOno.checked),
                motivo: selectMotivo ? selectMotivo.value : '',
                mensaje: textareaMensaje ? textareaMensaje.value : ''
            });

            const guardarBorrador = () => {
                guardarDatosContacto(leerFormulario());
            };

            const datosGuardados = leerDatosContacto();

            if (datosGuardados) {
                if (inputNombre && typeof datosGuardados.nombre === 'string') {
                    inputNombre.value = datosGuardados.nombre;
                }

                if (inputEmail && typeof datosGuardados.email === 'string') {
                    inputEmail.value = datosGuardados.email;
                }

                if (inputTelefono && typeof datosGuardados.telefono === 'string') {
                    inputTelefono.value = datosGuardados.telefono;
                }

                if (llamarOno && typeof datosGuardados.prefiereLlamada === 'boolean') {
                    llamarOno.checked = datosGuardados.prefiereLlamada;
                }

                if (selectMotivo && typeof datosGuardados.motivo === 'string') {
                    const existeMotivo = Array.from(selectMotivo.options).some((opcion) => opcion.value === datosGuardados.motivo);

                    if (existeMotivo) {
                        selectMotivo.value = datosGuardados.motivo;
                    }
                }

                if (textareaMensaje && typeof datosGuardados.mensaje === 'string') {
                    textareaMensaje.value = datosGuardados.mensaje;
                }
            }

            actualizarContador();

            contactForm.addEventListener('input', () => {
                guardarBorrador();
                actualizarContador();
            });

            contactForm.addEventListener('change', guardarBorrador);

            if (llamarOno) {
                llamarOno.addEventListener('change', () => {
                    camposModificados[inputTelefono.id] = true;
                    mostrarError(inputTelefono, validarCampoContacto(inputTelefono, llamarOno.checked));
                });
            }

            for (const campo of campos) {
                campo.addEventListener('blur', () => {
                    camposModificados[campo.id] = true;
                    mostrarError(campo, validarCampoContacto(campo, Boolean(llamarOno && llamarOno.checked)));
                });

                campo.addEventListener('input', () => {
                    if (camposModificados[campo.id]) {
                        mostrarError(campo, validarCampoContacto(campo, Boolean(llamarOno && llamarOno.checked)));
                    }
                });
            }

            contactForm.addEventListener('submit', async (evento) => {
                evento.preventDefault();

                let primerError = null;

                for (const campo of campos) {
                    camposModificados[campo.id] = true;
                    const error = validarCampoContacto(campo, Boolean(llamarOno && llamarOno.checked));
                    mostrarError(campo, error);

                    if (error !== null && primerError === null) {
                        primerError = campo;
                    }
                }

                if (primerError !== null) {
                    primerError.focus();
                    return;
                }

                const datosMensaje = {
                    nombre: inputNombre.value.trim(),
                    email: inputEmail.value.trim(),
                    telefono: inputTelefono.value.trim(),
                    prefiereLlamada: Boolean(llamarOno && llamarOno.checked),
                    motivo: selectMotivo.value,
                    motivoTexto: selectMotivo.options[selectMotivo.selectedIndex].textContent,
                    mensaje: textareaMensaje.value.trim(),
                    fecha: new Date().toLocaleDateString('es-ES')
                };

                if (estadoServidor) {
                    estadoServidor.textContent = 'Enviando mensaje...';
                }

                try {
                    await crear('mensajes', datosMensaje);

                    if (this.container === null || container.isConnected === false) {
                        return;
                    }

                    contactForm.reset();
                    borrarDatosContacto();
                    actualizarContador();

                    if (estadoServidor) {
                        estadoServidor.textContent = 'Mensaje enviado correctamente.';
                    }
                } catch {
                    if (this.container !== null && container.isConnected !== false && estadoServidor) {
                        estadoServidor.textContent = 'Error al enviar el mensaje. Tus datos siguen en el formulario.';
                    }
                }
            });
        }

        cargarNormas();
    }
}
