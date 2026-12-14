import { View } from './View.js';

export class PerfilView extends View {
    mount(container) {
        super.mount(container);

        container.className = 'app-layout__main profile';
        container.innerHTML = `
            <section class="profile-header" aria-labelledby="nombre-perfil">
                <img class="profile-header__avatar" src="assets/avatarDefault.svg" alt="Avatar de usuario">

                <div class="profile-header__info">
                    <h1 class="profile-header__name" id="nombre-perfil">[nombre de usuario]</h1>
                    <p class="profile-header__handle">@nombredeusuario</p>
                </div>

                <dl class="profile-header__stats">
                    <div class="profile-header__stat">
                        <dt class="profile-header__stat-label">Seguidores</dt>
                        <dd class="profile-header__stat-value">148</dd>
                    </div>
                    <div class="profile-header__stat">
                        <dt class="profile-header__stat-label">Seguidos</dt>
                        <dd class="profile-header__stat-value">94</dd>
                    </div>
                    <div class="profile-header__stat">
                        <dt class="profile-header__stat-label">Playlists</dt>
                        <dd class="profile-header__stat-value">8</dd>
                    </div>
                </dl>
            </section>

            <section class="profile-summary" aria-label="Resumen musical">
                <ul class="profile-summary__grid">
                    <li class="profile-summary__item">
                        <article class="panel-card" id="playlists">
                            <header class="panel-card__header">
                                <p class="panel-card__eyebrow">Tus listas</p>
                                <h2 class="panel-card__title">Playlists más escuchadas</h2>
                            </header>
                            <ul class="panel-card__list">
                                <li class="panel-card__list-item"><span class="panel-card__item-name">Pollo Largo</span><span class="panel-card__item-meta">139 canciones</span></li>
                                <li class="panel-card__list-item"><span class="panel-card__item-name">Código &amp; Lluvia Lo-Fi</span><span class="panel-card__item-meta">110 canciones</span></li>
                                <li class="panel-card__list-item"><span class="panel-card__item-name">solo es domingo</span><span class="panel-card__item-meta">75 canciones</span></li>
                                <li class="panel-card__list-item"><span class="panel-card__item-name">Esencia de El Barrio</span><span class="panel-card__item-meta">51 canciones</span></li>
                            </ul>
                        </article>
                    </li>
                    <li class="profile-summary__item">
                        <article class="panel-card" id="artistas">
                            <header class="panel-card__header">
                                <p class="panel-card__eyebrow">Este mes</p>
                                <h2 class="panel-card__title">Artistas favoritos</h2>
                            </header>
                            <ul class="panel-card__list">
                                <li class="panel-card__list-item"><span class="panel-card__item-name">Myke Towers</span><span class="badge">Top 1</span></li>
                                <li class="panel-card__list-item"><span class="panel-card__item-name">Rauw Alejandro</span><span class="badge">Top 2</span></li>
                                <li class="panel-card__list-item"><span class="panel-card__item-name">Arctic Monkeys</span><span class="badge">Top 3</span></li>
                                <li class="panel-card__list-item"><span class="panel-card__item-name">Judeline</span><span class="badge">Top 4</span></li>
                            </ul>
                        </article>
                    </li>
                    <li class="profile-summary__item">
                        <article class="panel-card" id="resumen">
                            <header class="panel-card__header">
                                <p class="panel-card__eyebrow">Semana 15</p>
                                <h2 class="panel-card__title">Último resumen semanal</h2>
                            </header>
                            <ul class="panel-card__list">
                                <li class="panel-card__list-item"><span class="panel-card__item-name">Minutos escuchados</span><span class="panel-card__item-meta">842 min</span></li>
                                <li class="panel-card__list-item"><span class="panel-card__item-name">Canción más repetida</span><span class="panel-card__item-meta">“La Falda”</span></li>
                                <li class="panel-card__list-item"><span class="panel-card__item-name">Género favorito</span><span class="panel-card__item-meta">Urbana / Reguetón</span></li>
                                <li class="panel-card__list-item"><span class="panel-card__item-name">Estado de ánimo</span><span class="panel-card__item-meta">Energía alta</span></li>
                            </ul>
                        </article>
                    </li>
                </ul>
            </section>

            <section class="showcase" aria-labelledby="titulo-escuchado-recientemente">
                <h2 class="showcase__title" id="titulo-escuchado-recientemente">Escuchado recientemente</h2>
                <ul class="track-list" role="list">
                    <li class="track-item">
                        <img class="track-item__cover" src="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&amp;fit=crop&amp;w=300&amp;q=80" alt="" width="56" height="56" loading="lazy">
                        <div class="track-item__info">
                            <h3 class="track-item__title">La Falda</h3>
                            <p class="track-item__artist">Myke Towers · LVEU: Vive La Tuya... No La Mía</p>
                        </div>
                        <p class="track-item__meta">2:54 · Hace 5 min</p>
                    </li>
                    <li class="track-item">
                        <img class="track-item__cover" src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&amp;fit=crop&amp;w=300&amp;q=80" alt="" width="56" height="56" loading="lazy">
                        <div class="track-item__info">
                            <h3 class="track-item__title">Diluvio</h3>
                            <p class="track-item__artist">Rauw Alejandro · Playa Saturno</p>
                        </div>
                        <p class="track-item__meta">3:12 · Hace 18 min</p>
                    </li>
                    <li class="track-item">
                        <img class="track-item__cover" src="https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&amp;fit=crop&amp;w=300&amp;q=80" alt="" width="56" height="56" loading="lazy">
                        <div class="track-item__info">
                            <h3 class="track-item__title">Sunday Morning Rain</h3>
                            <p class="track-item__artist">Lofi Fruits Music · Chill Sundays</p>
                        </div>
                        <p class="track-item__meta">2:18 · Hace 42 min</p>
                    </li>
                    <li class="track-item">
                        <img class="track-item__cover" src="https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&amp;fit=crop&amp;w=300&amp;q=80" alt="" width="56" height="56" loading="lazy">
                        <div class="track-item__info">
                            <h3 class="track-item__title">Café en la Ventana</h3>
                            <p class="track-item__artist">Kupla · Kingdom in Blue</p>
                        </div>
                        <p class="track-item__meta">2:41 · Hace 1 hora</p>
                    </li>
                </ul>
            </section>
        `;
    }
}
