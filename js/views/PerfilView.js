import { View } from './View.js';
import { obtenerUsuarioSesion } from '../session.js';
import { obtenerTodos } from '../almacen.js';
import { mostrarEstadoCargando, mostrarEstadoError } from '../ui.js';

export class PerfilView extends View {
    mount(container) {
        super.mount(container);

        container.className = 'app-layout__main profile';
        container.innerHTML = `
            <section class="profile-header" aria-labelledby="nombre-perfil">
                <img class="profile-header__avatar" src="assets/avatarDefault.svg" alt="Avatar de usuario">

                <div class="profile-header__info">
                    <h1 class="profile-header__name" id="nombre-perfil">Cargando perfil...</h1>
                    <p class="profile-header__handle" id="handle-perfil"></p>
                </div>

                <dl class="profile-header__stats">
                    <div class="profile-header__stat">
                        <dt class="profile-header__stat-label">Seguidores</dt>
                        <dd class="profile-header__stat-value" id="stat-seguidores">—</dd>
                    </div>
                    <div class="profile-header__stat">
                        <dt class="profile-header__stat-label">Seguidos</dt>
                        <dd class="profile-header__stat-value" id="stat-seguidos">—</dd>
                    </div>
                    <div class="profile-header__stat">
                        <dt class="profile-header__stat-label">Playlists</dt>
                        <dd class="profile-header__stat-value" id="stat-playlists">—</dd>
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
                            <ul class="panel-card__list" id="perfil-playlists"></ul>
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
                <ul class="track-list" role="list" id="perfil-recientes"></ul>
            </section>
        `;

        const nombrePerfil = container.querySelector('#nombre-perfil');
        const handlePerfil = container.querySelector('#handle-perfil');
        const statSeguidores = container.querySelector('#stat-seguidores');
        const statSeguidos = container.querySelector('#stat-seguidos');
        const statPlaylists = container.querySelector('#stat-playlists');
        const listaPlaylists = container.querySelector('#perfil-playlists');
        const listaRecientes = container.querySelector('#perfil-recientes');
        const usuario = obtenerUsuarioSesion();

        if (usuario) {
            if (nombrePerfil) nombrePerfil.textContent = usuario.usuario;
            if (handlePerfil) handlePerfil.textContent = `@${usuario.usuario}`;
        }

        const iniciar = async () => {
            if (listaPlaylists) {
                mostrarEstadoCargando(listaPlaylists, 'Cargando playlists...');
            }

            if (listaRecientes) {
                mostrarEstadoCargando(listaRecientes, 'Cargando canciones...');
            }

            try {
                const [perfiles, playlists, canciones] = await Promise.all([
                    obtenerTodos('perfiles'),
                    obtenerTodos('playlists'),
                    obtenerTodos('canciones')
                ]);

                if (this.container === null || container.isConnected === false) {
                    return;
                }

                const handleSesion = usuario ? `@${usuario.usuario}`.toLowerCase() : '';
                const perfil = perfiles.find((elemento) => {
                    return String(elemento.usuario || '').toLowerCase() === handleSesion;
                });

                if (nombrePerfil) {
                    nombrePerfil.textContent = perfil && perfil.nombre ? perfil.nombre : usuario ? usuario.usuario : 'Invitado';
                }

                if (handlePerfil) {
                    handlePerfil.textContent = perfil && perfil.usuario ? perfil.usuario : handleSesion || '@invitado';
                }

                const playlistsUsuario = playlists.filter((playlist) => {
                    return String(playlist.creador || '').toLowerCase() === handleSesion;
                });

                if (statSeguidores) {
                    statSeguidores.textContent = perfil && perfil.seguidores !== undefined ? perfil.seguidores : '—';
                }

                if (statSeguidos) {
                    statSeguidos.textContent = perfil && Array.isArray(perfil.amigos) ? perfil.amigos.length : '—';
                }

                if (statPlaylists) {
                    statPlaylists.textContent = perfil && perfil.playlists !== undefined
                        ? perfil.playlists
                        : playlistsUsuario.length;
                }

                if (listaPlaylists) {
                    if (playlistsUsuario.length === 0) {
                        listaPlaylists.innerHTML = '<li class="panel-card__list-item"><span class="panel-card__item-name">Todavía no tienes playlists.</span></li>';
                    } else {
                        listaPlaylists.innerHTML = playlistsUsuario.map((playlist) => `
                            <li class="panel-card__list-item">
                                <span class="panel-card__item-name">${playlist.titulo}</span>
                                <span class="panel-card__item-meta">${playlist.numCanciones} canciones</span>
                            </li>
                        `).join('');
                    }
                }

                if (listaRecientes) {
                    if (canciones.length === 0) {
                        listaRecientes.innerHTML = '<li class="track-item"><p class="track-item__artist">No hay canciones recientes.</p></li>';
                    } else {
                        listaRecientes.innerHTML = canciones.map((cancion) => `
                            <li class="track-item">
                                <img class="track-item__cover" src="${cancion.portada}" alt="" width="56" height="56" loading="lazy">
                                <div class="track-item__info">
                                    <h3 class="track-item__title">${cancion.titulo}</h3>
                                    <p class="track-item__artist">${cancion.artista} · ${cancion.album}</p>
                                </div>
                                <p class="track-item__meta">${cancion.duracion} · ${cancion.escuchadaHace}</p>
                            </li>
                        `).join('');
                    }
                }
            } catch {
                if (this.container === null || container.isConnected === false) {
                    return;
                }

                if (listaPlaylists) {
                    mostrarEstadoError(listaPlaylists, 'No se pudieron cargar las playlists.');
                }

                if (listaRecientes) {
                    mostrarEstadoError(listaRecientes, 'No se pudieron cargar las canciones.');
                }
            }
        };

        iniciar();
    }
}
