import { View } from './View.js';
import { obtenerUsuarioSesion } from '../session.js';
import { obtenerTodos } from '../almacen.js';
import { mostrarEstadoCargando, mostrarEstadoError } from '../ui.js';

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
                <p class="today-bar__text"><span class="today-bar__name" id="today-name">Tú hoy</span> · Actividad de tu círculo</p>
            </div>

            <ol class="timeline" id="timeline-actividad" aria-label="Actividad reciente de tu círculo"></ol>
        `;

        const nombreHoy = container.querySelector('#today-name');
        const timeline = container.querySelector('#timeline-actividad');
        const usuario = obtenerUsuarioSesion();

        if (nombreHoy) {
            nombreHoy.textContent = `Tú hoy — ${usuario ? usuario.usuario : 'invitado'}`;
        }

        const iniciar = async () => {
            if (!timeline) {
                return;
            }

            mostrarEstadoCargando(timeline, 'Cargando actividad...');

            try {
                const [perfiles, canciones, playlists] = await Promise.all([
                    obtenerTodos('perfiles'),
                    obtenerTodos('canciones'),
                    obtenerTodos('playlists')
                ]);

                if (this.container === null || container.isConnected === false) {
                    return;
                }

                const handleUsuario = usuario ? `@${usuario.usuario}`.toLowerCase() : '';
                const perfilesVisibles = perfiles.filter((perfil) => {
                    const handlePerfil = String(perfil.usuario || '').toLowerCase();
                    return handlePerfil !== handleUsuario;
                });

                if (perfilesVisibles.length === 0) {
                    timeline.innerHTML = `
                        <li class="timeline__item">
                            <article class="timeline__card">
                                <p class="timeline__note">No hay actividad disponible de tu círculo.</p>
                            </article>
                        </li>
                    `;
                    return;
                }

                timeline.innerHTML = perfilesVisibles.map((perfil) => {
                    const estado = typeof perfil.estado === 'string' && perfil.estado.trim() !== ''
                        ? perfil.estado.trim()
                        : 'Escuchando “La Falda”';
                    const estadoMinusculas = estado.toLowerCase();

                    let badgeClass = 'badge--soft';
                    let badgeTexto = 'Actividad';
                    let nota = 'Compartió actividad reciente.';

                    if (estadoMinusculas.startsWith('escuchando')) {
                        badgeClass = 'badge--primary';
                        badgeTexto = 'Escuchando';
                        nota = 'Escuchando ahora mismo.';
                    } else if (estadoMinusculas.startsWith('guardó') || estadoMinusculas.startsWith('guardo')) {
                        badgeClass = 'badge--purple';
                        badgeTexto = 'Guardada';
                        nota = 'Guardada en su biblioteca.';
                    } else if (estadoMinusculas.startsWith('diario')) {
                        badgeClass = 'badge--mauve';
                        badgeTexto = 'Reseña';
                        nota = 'Compartió una reseña.';
                    }

                    const coincidencia = estado.match(/[“"«]([^”"»]+)[”"»]/);
                    const tituloBuscado = coincidencia ? coincidencia[1].trim() : estado;
                    const cancion = canciones.find((elemento) => {
                        return String(elemento.titulo || '').toLowerCase() === tituloBuscado.toLowerCase();
                    });
                    const playlist = cancion
                        ? null
                        : playlists.find((elemento) => {
                            return String(elemento.titulo || '').toLowerCase() === tituloBuscado.toLowerCase();
                        });

                    const titulo = cancion ? cancion.titulo : playlist ? playlist.titulo : tituloBuscado;
                    const subtitulo = cancion
                        ? [cancion.artista, cancion.album].filter(Boolean).join(' · ')
                        : playlist
                            ? `Playlist · ${playlist.creador}`
                            : 'MateBeat';
                    const portada = cancion ? cancion.portada : playlist ? playlist.imagen : 'assets/logo_m8beat.webp';
                    const tiempo = cancion && cancion.escuchadaHace ? cancion.escuchadaHace : 'Hace un momento';
                    const nombre = perfil.nombre || 'Usuario';
                    const handle = perfil.usuario || '';

                    return `
                        <li class="timeline__item">
                            <img class="timeline__avatar" src="assets/avatarDefault.svg" alt="Avatar de ${nombre}" width="48" height="48" loading="lazy">
                            <article class="timeline__card">
                                <div class="timeline__head">
                                    <p class="timeline__author">${nombre} <span class="timeline__handle">${handle}</span></p>
                                    <p class="timeline__time">${tiempo}</p>
                                    <span class="badge ${badgeClass} timeline__badge">${badgeTexto}</span>
                                </div>
                                <div class="timeline__track">
                                    <img class="timeline__cover" src="${portada}" alt="Carátula de ${titulo}" width="48" height="48" loading="lazy">
                                    <div class="timeline__track-info">
                                        <p class="timeline__track-title">${titulo}</p>
                                        <p class="timeline__track-artist">${subtitulo}</p>
                                    </div>
                                </div>
                                <p class="timeline__note">${nota}</p>
                            </article>
                        </li>
                    `;
                }).join('');
            } catch {
                if (this.container !== null && container.isConnected !== false) {
                    mostrarEstadoError(timeline, 'No se pudo cargar la actividad desde json-server.');
                }
            }
        };

        iniciar();
    }
}
