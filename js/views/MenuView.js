import { View } from './View.js';
import { obtenerUsuarioSesion } from '../session.js';

export class MenuView extends View {
    mount(container) {
        super.mount(container);

        container.className = 'app-layout__main home';
        container.innerHTML = `
            <h1 class="home__title" id="saludo-menu">¡Hola!</h1>

            <form class="search-bar" action="#/menu" method="get">
                <label class="visually-hidden" for="buscador-global">Buscar en MateBeat</label>
                <input class="search-bar__input" type="search" id="buscador-global" name="q" placeholder="Buscar canción, artista o amigo...">
            </form>

            <div class="home__content">
                <section class="home-panel" aria-labelledby="titulo-recomendaciones">
                    <div class="home-panel__content">
                        <p class="home-panel__eyebrow">Para ti</p>
                        <h2 class="home-panel__title" id="titulo-recomendaciones">Música e interacciones que podrían interesarte</h2>
                        <p class="card__text">El listado completo de playlists, los filtros y el detalle se integrarán en el siguiente bloque del menú.</p>
                    </div>
                </section>

                <section class="quick-access" aria-labelledby="titulo-acceso-rapido">
                    <h2 class="quick-access__title" id="titulo-acceso-rapido">Acceso rápido</h2>

                    <ul class="quick-access__grid" role="list">
                        <li class="quick-access__item">
                            <article class="card card--action">
                                <h3 class="card__title">Amigos</h3>
                                <p class="card__text">Descubre qué está escuchando tu círculo.</p>
                            </article>
                        </li>
                        <li class="quick-access__item">
                            <article class="card card--action">
                                <h3 class="card__title">Reproducciones recientes</h3>
                                <p class="card__text">Consulta los últimos temas que has escuchado.</p>
                            </article>
                        </li>
                        <li class="quick-access__item">
                            <article class="card card--action">
                                <h3 class="card__title">Playlists guardadas</h3>
                                <p class="card__text">Accede rápidamente a tus listas favoritas.</p>
                            </article>
                        </li>
                        <li class="quick-access__item">
                            <article class="card card--action">
                                <h3 class="card__title">Actividad</h3>
                                <p class="card__text">Mira lo que ha pasado recientemente en tu círculo.</p>
                            </article>
                        </li>
                    </ul>
                </section>
            </div>
        `;

        const saludo = container.querySelector('#saludo-menu');
        const usuario = obtenerUsuarioSesion();

        if (saludo) {
            saludo.textContent = `¡Hola, ${usuario ? usuario.usuario : 'invitado'}!`;
        }

        const searchForm = container.querySelector('.search-bar');

        if (searchForm) {
            searchForm.addEventListener('submit', (event) => event.preventDefault());
        }
    }
}
