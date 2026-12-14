import { View } from './View.js';
import { obtenerUsuarioSesion } from '../session.js';
import { obtenerTodos } from '../almacen.js';
import {
    pintarListaPlaylists,
    pintarSelectGeneros,
    pintarSelectOrden,
    mostrarDetallesPlaylist,
    mostrarEstadoCargando,
    mostrarEstadoError
} from '../ui.js';

function escaparHtml(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, (caracter) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[caracter]));
}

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

                        <div id="filtro-genero" class="cluster"></div>

                        <ul id="listado-musica" class="playlist-grid" role="list" aria-live="polite"></ul>
                    </div>
                </section>

                <section class="quick-access" aria-labelledby="titulo-acceso-rapido">
                    <h2 class="quick-access__title" id="titulo-acceso-rapido">Acceso rápido</h2>

                    <ul class="quick-access__grid" role="list">
                        <li class="quick-access__item">
                            <a class="card card--action card--list card--link" href="#/actividad">
                                <h3 class="card__title">Amigos</h3>
                                <ul class="card__list" id="acceso-amigos" role="list">
                                    <li class="card__list-item">
                                        <div class="card__list-row">
                                            <span class="card__list-body">
                                                <span class="card__list-name">Cargando...</span>
                                            </span>
                                        </div>
                                    </li>
                                </ul>
                            </a>
                        </li>
                        <li class="quick-access__item">
                            <a class="card card--action card--list card--link" href="#/perfil">
                                <h3 class="card__title">Reproducciones recientes</h3>
                                <ul class="card__list" id="acceso-recientes" role="list">
                                    <li class="card__list-item">
                                        <div class="card__list-row">
                                            <span class="card__list-body">
                                                <span class="card__list-name">Cargando...</span>
                                            </span>
                                        </div>
                                    </li>
                                </ul>
                            </a>
                        </li>
                        <li class="quick-access__item">
                            <a class="card card--action card--list card--link" href="#/perfil">
                                <h3 class="card__title">Playlists guardadas</h3>
                                <ul class="card__list" id="acceso-playlists" role="list">
                                    <li class="card__list-item">
                                        <div class="card__list-row">
                                            <span class="card__list-body">
                                                <span class="card__list-name">Cargando...</span>
                                            </span>
                                        </div>
                                    </li>
                                </ul>
                            </a>
                        </li>
                        <li class="quick-access__item">
                            <a class="card card--action card--list card--link" href="#/actividad">
                                <h3 class="card__title">Actividad</h3>
                                <ul class="card__list" id="acceso-actividad" role="list">
                                    <li class="card__list-item">
                                        <div class="card__list-row">
                                            <span class="card__list-body">
                                                <span class="card__list-name">Cargando...</span>
                                            </span>
                                        </div>
                                    </li>
                                </ul>
                            </a>
                        </li>
                    </ul>
                </section>
            </div>

            <dialog id="modal-detalle" class="modal-detalle">
                <div id="contenido-detalle"></div>
            </dialog>
        `;

        const saludo = container.querySelector('#saludo-menu');
        const buscadorGlobal = container.querySelector('#buscador-global');
        const formBusqueda = container.querySelector('.search-bar');
        const contenedorFiltro = container.querySelector('#filtro-genero');
        const listadoMusica = container.querySelector('#listado-musica');
        const listaAccesoAmigos = container.querySelector('#acceso-amigos');
        const listaAccesoRecientes = container.querySelector('#acceso-recientes');
        const listaAccesoPlaylists = container.querySelector('#acceso-playlists');
        const listaAccesoActividad = container.querySelector('#acceso-actividad');
        const popUpDetalle = container.querySelector('#modal-detalle');
        const contenidoDetalle = container.querySelector('#contenido-detalle');

        const usuario = obtenerUsuarioSesion();

        if (saludo) {
            saludo.textContent = `¡Hola, ${usuario ? usuario.usuario : 'invitado'}!`;
        }

        let generosCargados = [];
        let perfilesCargados = [];
        let cancionesCargadas = [];
        let playlistsActivas = [];
        let generoSeleccionadoActual = '';
        let ordenSeleccionadoActual = '';
        let solicitudActual = 0;

        function normalizarPlaylists(playlists) {
            return playlists.map((playlist) => {
                const genero = generosCargados.find((elemento) => String(elemento.id) === String(playlist.generoId));

                return {
                    ...playlist,
                    generoTexto: genero ? genero.nombre : 'Género desconocido'
                };
            });
        }

        function crearParametros() {
            const parametros = new URLSearchParams();
            const texto = buscadorGlobal ? buscadorGlobal.value.trim() : '';

            if (texto !== '') {
                parametros.set('q', texto);
            }

            if (generoSeleccionadoActual !== '') {
                parametros.set('generoId', generoSeleccionadoActual);
            }

            if (ordenSeleccionadoActual !== '') {
                const [campo, direccion] = ordenSeleccionadoActual.split('-');
                parametros.set('_sort', campo);
                parametros.set('_order', direccion);
            }

            return parametros;
        }

        const cargarPlaylists = async () => {
            const numeroSolicitud = ++solicitudActual;

            if (!listadoMusica) {
                return;
            }

            mostrarEstadoCargando(listadoMusica, 'Buscando playlists...');

            try {
                const playlists = await obtenerTodos('playlists', crearParametros());

                if (container.isConnected === false || this.container === null || numeroSolicitud !== solicitudActual) {
                    return;
                }

                playlistsActivas = normalizarPlaylists(playlists).slice(0, 9);
                pintarListaPlaylists(listadoMusica, playlistsActivas, generosCargados);
            } catch {
                if (container.isConnected === false || this.container === null || numeroSolicitud !== solicitudActual) {
                    return;
                }

                mostrarEstadoError(listadoMusica, 'No se pudieron cargar las playlists desde json-server.');
            }
        };

        if (formBusqueda) {
            formBusqueda.addEventListener('submit', (evento) => evento.preventDefault());
        }

        if (buscadorGlobal) {
            buscadorGlobal.addEventListener('input', () => {
                cargarPlaylists();
            });
        }

        if (listadoMusica) {
            listadoMusica.addEventListener('click', (evento) => {
                const tarjeta = evento.target.closest ? evento.target.closest('.card--playlist') : null;

                if (!tarjeta || !listadoMusica.contains(tarjeta)) {
                    return;
                }

                const titulo = tarjeta.querySelector('.card__title');

                if (!titulo) {
                    return;
                }

                const playlist = playlistsActivas.find((elemento) => elemento.titulo === titulo.textContent.trim());

                if (playlist) {
                    mostrarDetallesPlaylist(popUpDetalle, contenidoDetalle, playlist, generosCargados);
                }
            });
        }

        if (popUpDetalle) {
            popUpDetalle.addEventListener('click', (evento) => {
                if (evento.target === popUpDetalle) {
                    popUpDetalle.close();
                }
            });
        }

        const filaAcceso = (nombre, meta, badge) => `
            <li class="card__list-item">
                <div class="card__list-row">
                    <span class="card__list-body">
                        <span class="card__list-name">${escaparHtml(nombre)}</span>
                        ${meta ? `<span class="card__list-meta">${escaparHtml(meta)}</span>` : ''}
                    </span>
                    ${badge ? `<span class="badge badge--compact badge--list">${escaparHtml(badge)}</span>` : ''}
                </div>
            </li>
        `;

        const pintarListaAcceso = (elemento, filas, vacio) => {
            if (!elemento) {
                return;
            }

            elemento.innerHTML = filas.length > 0 ? filas.join('') : filaAcceso(vacio, '', '');
        };

        const pintarErrorAcceso = () => {
            for (const lista of [listaAccesoAmigos, listaAccesoRecientes, listaAccesoPlaylists, listaAccesoActividad]) {
                pintarListaAcceso(lista, [], 'No disponible');
            }
        };

        const obtenerEstadoPerfil = (perfil) => {
            const estado = typeof perfil.estado === 'string' && perfil.estado.trim() !== ''
                ? perfil.estado.trim()
                : 'Escuchando “La Falda”';

            if (estado.toLowerCase().startsWith('diario')) {
                const coincidencia = estado.match(/[“"«]([^”"»]+)[”"»]/);
                const titulo = coincidencia ? coincidencia[1] : 'una canción';
                return `Compartió una reseña de “${titulo}”`;
            }

            return estado;
        };

        const obtenerBadgePerfil = (perfil) => {
            const estado = typeof perfil.estado === 'string' && perfil.estado.trim() !== ''
                ? perfil.estado.trim().toLowerCase()
                : 'escuchando';

            if (estado.startsWith('escuchando')) {
                return 'Escuchando';
            }

            if (estado.startsWith('guardó') || estado.startsWith('guardo')) {
                return 'Guardada';
            }

            if (estado.startsWith('diario')) {
                return 'Reseña';
            }

            return 'Actividad';
        };

        const pintarAccesoRapido = () => {
            const handleSesion = usuario ? `@${usuario.usuario}`.toLowerCase() : '';
            const perfilActual = perfilesCargados.find((perfil) => {
                return String(perfil.usuario || '').toLowerCase() === handleSesion;
            });
            let amigos;

            if (perfilActual && Array.isArray(perfilActual.amigos)) {
                amigos = perfilActual.amigos
                    .map((id) => perfilesCargados.find((perfil) => String(perfil.id) === String(id)))
                    .filter(Boolean);
            } else {
                amigos = perfilesCargados.filter((perfil) => {
                    return String(perfil.usuario || '').toLowerCase() !== handleSesion;
                });
            }

            amigos = amigos.slice(0, 4);
            pintarListaAcceso(
                listaAccesoAmigos,
                amigos.map((perfil) => filaAcceso(
                    perfil.nombre || 'Usuario',
                    obtenerEstadoPerfil(perfil),
                    perfil.usuario || '@usuario'
                )),
                'Sin amigos disponibles'
            );

            const recientes = cancionesCargadas.slice(0, 4);
            pintarListaAcceso(
                listaAccesoRecientes,
                recientes.map((cancion) => filaAcceso(
                    cancion.titulo || 'Canción',
                    cancion.artista || '',
                    cancion.duracion || '—'
                )),
                'Sin reproducciones'
            );

            const propias = playlistsActivas.filter((playlist) => {
                return String(playlist.creador || '').toLowerCase() === handleSesion;
            });
            const resto = playlistsActivas.filter((playlist) => {
                return String(playlist.creador || '').toLowerCase() !== handleSesion;
            });
            const playlistsAcceso = [...propias, ...resto].slice(0, 4);

            pintarListaAcceso(
                listaAccesoPlaylists,
                playlistsAcceso.map((playlist) => filaAcceso(
                    playlist.titulo || 'Playlist',
                    `Por ${playlist.creador || '@usuario'} · ${playlist.numCanciones || 0} canciones`,
                    playlist.generoTexto || 'Playlist'
                )),
                'Sin playlists guardadas'
            );

            const actividad = amigos.length > 0 ? amigos : perfilesCargados.slice(0, 4);
            const filasActividad = actividad.map((perfil) => filaAcceso(
                perfil.nombre || 'Usuario',
                obtenerEstadoPerfil(perfil),
                obtenerBadgePerfil(perfil)
            ));

            pintarListaAcceso(listaAccesoActividad, filasActividad, 'Sin actividad reciente');
        };

        const iniciar = async () => {
            if (listadoMusica) {
                mostrarEstadoCargando(listadoMusica, 'Cargando playlists...');
            }

            try {
                const [generos, perfiles, canciones] = await Promise.all([
                    obtenerTodos('generosMusicales'),
                    obtenerTodos('perfiles'),
                    obtenerTodos('canciones')
                ]);

                if (container.isConnected === false || this.container === null) {
                    return;
                }

                generosCargados = generos;
                perfilesCargados = perfiles;
                cancionesCargadas = canciones;
            } catch {
                if (this.container !== null && listadoMusica) {
                    mostrarEstadoError(listadoMusica, 'No se pudieron cargar los datos del menú.');
                }
                pintarErrorAcceso();
                return;
            }

            if (contenedorFiltro) {
                pintarSelectGeneros(contenedorFiltro, generosCargados, (generoSeleccionado) => {
                    generoSeleccionadoActual = generoSeleccionado;
                    cargarPlaylists();
                });

                pintarSelectOrden(contenedorFiltro, (ordenSeleccionado) => {
                    ordenSeleccionadoActual = ordenSeleccionado;
                    cargarPlaylists();
                });
            }

            await cargarPlaylists();

            if (container.isConnected === false || this.container === null) {
                return;
            }

            pintarAccesoRapido();
        };

        iniciar();
    }
}
