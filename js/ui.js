function limpiar(contenedor) {
    while (contenedor.firstChild) {
        contenedor.removeChild(contenedor.firstChild);
    }
}

function obtenerGenero(generos, generoId) {
    for (const genero of generos) {
        if (String(genero.id) === String(generoId)) {
            return genero.nombre;
        }
    }
    return 'Género desconocido';
}


// Playlists y detalle

export function pintarSelectGeneros(contenedor, generos, alCambiar) {
    limpiar(contenedor);

    const select = document.createElement('select');
    select.className = 'select-genero';

    const opcionTodos = document.createElement('option');
    opcionTodos.value = '';
    opcionTodos.textContent = 'Todos los géneros';
    select.appendChild(opcionTodos);

    for (const genero of generos) {
        const opcion = document.createElement('option');
        opcion.value = genero.id;
        opcion.textContent = genero.nombre;
        select.appendChild(opcion);
    }

    select.addEventListener('change', () => {
        if (alCambiar) {
            alCambiar(select.value);
        }
    });

    contenedor.appendChild(select);
}

export function pintarSelectOrden(contenedor, alCambiar) {
    if (!contenedor) {
        return;
    }

    const label = document.createElement('label');
    label.setAttribute('for', 'ordenar-playlists');
    label.className = 'visually-hidden';
    label.textContent = 'Ordenar por';

    const select = document.createElement('select');
    select.id = 'ordenar-playlists';
    select.className = `select-genero`

    const opciones = [
        { valor: '', texto: 'Orden por defecto' },
        { valor: 'likes-desc', texto: 'Más likes primero' },
        { valor: 'likes-asc', texto: 'Menos likes primero' },
        { valor: 'numCanciones-desc', texto: 'Más canciones primero' },
        { valor: 'titulo-asc', texto: 'Título (A - Z)' }
    ];

    opciones.forEach((op) => {
        const option = document.createElement('option');
        option.value = op.valor;
        option.textContent = op.texto;
        select.appendChild(option);
    });

    select.addEventListener('change', () => {
        if (typeof alCambiar === 'function') {
            alCambiar(select.value);
        }
    });

    contenedor.appendChild(label);
    contenedor.appendChild(select);
}

function textoGenero(playlist, generos) {
    return playlist.generoTexto || obtenerGenero(generos, playlist.generoId);
}

function crearTarjetaPlaylist(playlist, generos) {
    const tarjeta = document.createElement('article');
    tarjeta.className = 'card card--playlist';

    const portadaUrl = playlist.imagen || playlist.portada;

    if (portadaUrl) {
        const portada = document.createElement('img');
        portada.className = 'card__media card__media--compact';
        portada.src = portadaUrl;
        portada.alt = '';
        portada.width = 400;
        portada.height = 56;
        portada.loading = 'lazy';
        tarjeta.appendChild(portada);
    }

    const info = document.createElement('div');
    info.className = 'card__content card__content--compact';

    const generoTexto = textoGenero(playlist, generos);

    const genero = document.createElement('span');
    genero.className = 'badge badge--compact';
    genero.textContent = generoTexto;

    const titulo = document.createElement('h3');
    titulo.className = 'card__title card__title--compact';
    titulo.textContent = playlist.titulo;

    const detalle = document.createElement('p');
    detalle.className = 'card__meta card__meta--compact';
    const autor = document.createElement('strong');
    autor.textContent = playlist.creador;
    detalle.append('Por ', autor, ` · ${playlist.numCanciones} canciones · ${generoTexto}`);

    info.append(genero, titulo, detalle);
    tarjeta.appendChild(info);
    return tarjeta;
}

export function pintarListaPlaylists(contenedor, playlists, generos) {
    limpiar(contenedor);

    if (playlists.length === 0) {
        const mensajeInfo = document.createElement(contenedor.tagName === 'UL' || contenedor.tagName === 'OL' ? 'li' : 'strong');
        mensajeInfo.textContent = "No hay ninguna playlist que cumpla los requisitos de tu filtrado";
        contenedor.appendChild(mensajeInfo);
        return;
    }

    // El menú principal queda siempre en una cuadrícula simétrica de 3x3.
    for (const playlist of playlists.slice(0, 9)) {
        const tarjeta = crearTarjetaPlaylist(playlist, generos);
        const elemento = contenedor.tagName === 'UL' || contenedor.tagName === 'OL'
            ? document.createElement('li')
            : tarjeta;

        if (elemento !== tarjeta) {
            elemento.className = 'playlist-grid__item';
            elemento.appendChild(tarjeta);
        }

        contenedor.appendChild(elemento);
    }
}

function crearDetallesPlaylist(modal, playlist, generos) {
    const contenedorDetalles = document.createElement('div');
    const genero = textoGenero(playlist, generos);

    const cabecera = document.createElement('div');
    cabecera.className = 'detalle-cabecera';

    const titulo = document.createElement('h2');
    titulo.textContent = playlist.titulo;

    const btnCerrar = document.createElement('button');
    btnCerrar.type = 'button';
    btnCerrar.className = 'btn-cerrar-modal';
    btnCerrar.textContent = '✕';
    btnCerrar.addEventListener('click', () => modal.close());

    cabecera.append(titulo, btnCerrar);

    const etiquetaGenero = document.createElement('span');
    etiquetaGenero.className = 'badge-genero';
    etiquetaGenero.textContent = genero;

    const infoPlaylist = document.createElement('div');
    infoPlaylist.className = 'detalle-meta';

    const autor = document.createElement('strong');
    autor.textContent = playlist.creador;

    const canciones = document.createElement('span');
    canciones.textContent = `${playlist.numCanciones} canciones`;

    const duracion = document.createElement('span');
    duracion.textContent = playlist.duracion;

    const likes = document.createElement('p');
    likes.textContent = `${playlist.likes} me gusta <3`;

    infoPlaylist.append(autor, canciones, duracion, likes);

    const detalles = document.createElement('div');
    detalles.className = 'detalle-resena';

    const descripcion = document.createElement('strong');
    descripcion.textContent = playlist.descripcion;

    const listaCancionesIniciales = document.createElement('ul');
    for (const cancion of playlist.cancionesIniciales) {
        const elemento = document.createElement('li');
        elemento.textContent = cancion;
        listaCancionesIniciales.appendChild(elemento);
    }

    detalles.append(descripcion, listaCancionesIniciales);

    contenedorDetalles.appendChild(cabecera);

    const portadaUrl = playlist.imagen || playlist.portada;

    if (portadaUrl) {
        const portada = document.createElement('img');
        portada.className = 'detalle-portada';
        portada.src = portadaUrl;
        portada.alt = `Portada de ${playlist.titulo}`;
        portada.loading = 'lazy';
        contenedorDetalles.appendChild(portada);
    }

    contenedorDetalles.append(etiquetaGenero, infoPlaylist, detalles);
    return contenedorDetalles;
}

export function mostrarDetallesPlaylist(modal, contenedor, playlist, generos) {
    limpiar(contenedor);
    const detalleDOM = crearDetallesPlaylist(modal, playlist, generos);
    contenedor.appendChild(detalleDOM);

    if (!modal.open) {
        modal.showModal();
    }
}


// Formulario de registro

// Muestra cada error correspondiente
export function mostrarError(input, mensaje) {
    const idSpan = input.getAttribute("aria-describedby");
    const spanError = document.getElementById(idSpan);

    if (mensaje !== null) {
        input.setAttribute("aria-invalid", "true");
        spanError.textContent = mensaje;
    } else {
        input.removeAttribute("aria-invalid");
        spanError.textContent = "";
    }
}

// Contacto y mensajes

// Actualiza el contador de caracteres " 0/300"
export function actualizarContadorCaracteres(textarea, elementoContador) {
    const actual = textarea.value.length;
    const maximo = textarea.maxLength;
    elementoContador.textContent = actual + " / " + maximo;
}

export function mostrarEstadoCargando(contenedor, texto = 'Cargando datos...') {
    if (!contenedor) return;
    limpiar(contenedor);
    const esLista = contenedor.tagName === 'UL' || contenedor.tagName === 'OL';
    const p = document.createElement(esLista ? 'li' : 'p');
    p.textContent = texto;
    contenedor.appendChild(p);
}

export function mostrarEstadoError(contenedor, mensaje) {
    if (!contenedor) return;
    limpiar(contenedor);
    const esLista = contenedor.tagName === 'UL' || contenedor.tagName === 'OL';
    const p = document.createElement(esLista ? 'li' : 'p');
    p.setAttribute('role', 'alert');
    p.textContent = mensaje;
    contenedor.appendChild(p);
}