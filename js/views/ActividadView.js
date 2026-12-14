import { View } from './View.js';

export class ActividadView extends View {
    mount(container) {
        super.mount(container);

        container.className = 'app-layout__main activity';
        container.innerHTML = `
            <header class="activity__header">
                <p class="activity__eyebrow">Tu círculo</p>
                <h1 class="activity__title">Actividad reciente</h1>
                <p class="activity__text">Echa un vistazo a qué han estado escuchando tus amigos.</p>
            </header>

            <div class="today-bar">
                <img class="today-bar__avatar" src="assets/avatarDefault.svg" alt="Avatar de usuario" width="48" height="48">
                <p class="today-bar__text"><span class="today-bar__name">Tú hoy</span> · 18 min escuchados hoy · 4 temas · 1 playlist guardada</p>
            </div>

            <ol class="timeline" aria-label="Actividad reciente de tu círculo">
                <li class="timeline__item">
                    <img class="timeline__avatar" src="assets/avatarDefault.svg" alt="Avatar de Marta" width="48" height="48" loading="lazy">
                    <article class="timeline__card">
                        <div class="timeline__head">
                            <p class="timeline__author">Marta <span class="timeline__handle">@marta</span></p>
                            <p class="timeline__time">Hace 5 min</p>
                            <span class="badge badge--primary timeline__badge">Escuchando</span>
                        </div>
                        <div class="timeline__track">
                            <img class="timeline__cover" src="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&amp;fit=crop&amp;w=96&amp;h=96&amp;q=80" alt="Carátula de La Falda" width="48" height="48" loading="lazy">
                            <div class="timeline__track-info">
                                <p class="timeline__track-title">La Falda</p>
                                <p class="timeline__track-artist">Myke Towers</p>
                            </div>
                        </div>
                        <p class="timeline__note">Añadida a favoritos tras escucharla.</p>
                    </article>
                </li>

                <li class="timeline__item">
                    <img class="timeline__avatar" src="assets/avatarDefault.svg" alt="Avatar de Dani" width="48" height="48" loading="lazy">
                    <article class="timeline__card">
                        <div class="timeline__head">
                            <p class="timeline__author">Dani <span class="timeline__handle">@dani</span></p>
                            <p class="timeline__time">Hace 18 min</p>
                            <span class="badge badge--purple timeline__badge">Guardada</span>
                        </div>
                        <div class="timeline__track">
                            <img class="timeline__cover" src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&amp;fit=crop&amp;w=96&amp;h=96&amp;q=80" alt="Carátula de Playa Saturno" width="48" height="48" loading="lazy">
                            <div class="timeline__track-info">
                                <p class="timeline__track-title">Playa Saturno</p>
                                <p class="timeline__track-artist">Rauw Alejandro</p>
                            </div>
                        </div>
                        <p class="timeline__note">Guardada desde el álbum a su biblioteca.</p>
                    </article>
                </li>

                <li class="timeline__item">
                    <img class="timeline__avatar" src="assets/avatarDefault.svg" alt="Avatar de Sara" width="48" height="48" loading="lazy">
                    <article class="timeline__card">
                        <div class="timeline__head">
                            <p class="timeline__author">Sara <span class="timeline__handle">@sara</span></p>
                            <p class="timeline__time">Hace 42 min</p>
                            <span class="badge badge--mauve timeline__badge">Reseña</span>
                        </div>
                        <div class="timeline__track">
                            <div class="timeline__track-info">
                                <p class="timeline__track-title">Sunday Morning Rain</p>
                                <p class="timeline__track-artist">Lofi Fruits Music</p>
                            </div>
                        </div>
                        <p class="timeline__quote">Perfecta para un domingo de lluvia tranquila y café...</p>
                    </article>
                </li>

                <li class="timeline__item">
                    <img class="timeline__avatar" src="assets/avatarDefault.svg" alt="Avatar de Jesús" width="48" height="48" loading="lazy">
                    <article class="timeline__card">
                        <div class="timeline__head">
                            <p class="timeline__author">Jesús <span class="timeline__handle">@jesus</span></p>
                            <p class="timeline__time">Hace 1 hora</p>
                            <span class="badge badge--primary timeline__badge">Escuchando</span>
                        </div>
                        <div class="timeline__track">
                            <img class="timeline__cover" src="https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&amp;fit=crop&amp;w=96&amp;h=96&amp;q=80" alt="Carátula de Como Camarón" width="48" height="48" loading="lazy">
                            <div class="timeline__track-info">
                                <p class="timeline__track-title">Como Camarón</p>
                                <p class="timeline__track-artist">Estopa</p>
                            </div>
                        </div>
                        <p class="timeline__note">Escuchando en bucle esta tarde.</p>
                    </article>
                </li>
            </ol>
        `;
    }
}
