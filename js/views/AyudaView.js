import { View } from './View.js';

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

                    <ul class="faq">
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
        const contactForm = container.querySelector('#form-contacto');

        if (searchForm) {
            searchForm.addEventListener('submit', (event) => event.preventDefault());
        }

        if (contactForm) {
            contactForm.addEventListener('submit', (event) => event.preventDefault());
        }
    }
}
