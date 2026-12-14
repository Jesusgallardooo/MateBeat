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

function crearTarjetaPlaylist(playlist, generos, imagen) {
    const tarjeta = document.createElement('article');
    tarjeta.className = 'card card--playlist';

    const portadaUrl = imagen || playlist.imagen;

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

    const genero = document.createElement('span');
    genero.className = 'badge badge--compact';
    genero.textContent = obtenerGenero(generos, playlist.generoId);

    const titulo = document.createElement('h3');
    titulo.className = 'card__title card__title--compact';
    titulo.textContent = playlist.titulo;

    const detalle = document.createElement('p');
    detalle.className = 'card__meta card__meta--compact';
    const autor = document.createElement('strong');
    autor.textContent = playlist.creador;
    detalle.append('Por ', autor, ` · ${playlist.numCanciones} canciones`);

    info.append(genero, titulo, detalle);
    tarjeta.appendChild(info);
    return tarjeta;
}

export function pintarListaPlaylists(contenedor, playlists, generos, imagenes = null) {
    limpiar(contenedor);

    if (playlists.length === 0) {
        const mensajeInfo = document.createElement(contenedor.tagName === 'UL' || contenedor.tagName === 'OL' ? 'li' : 'strong');
        mensajeInfo.textContent = "No hay ninguna playlist que cumpla los requisitos de tu filtrado";
        contenedor.appendChild(mensajeInfo);
        return;
    }

    const portadas = imagenes instanceof Map ? Array.from(imagenes.values()) : [];
    let indice = 0;

    // El menú principal queda siempre en una cuadrícula simétrica de 3x3.
    for (const playlist of playlists.slice(0, 9)) {
        let portada = playlist.imagen || null;

        if (!portada && portadas.length > 0) {
            portada = portadas[indice % portadas.length];
        }

        const tarjeta = crearTarjetaPlaylist(playlist, generos, portada);
        const elemento = contenedor.tagName === 'UL' || contenedor.tagName === 'OL'
            ? document.createElement('li')
            : tarjeta;

        if (elemento !== tarjeta) {
            elemento.className = 'playlist-grid__item';
            elemento.appendChild(tarjeta);
        }

        contenedor.appendChild(elemento);
        indice += 1;
    }
}

function crearDetallesPlaylist(modal, playlist, generos) {
    const contenedorDetalles = document.createElement('div');
    const genero = obtenerGenero(generos, playlist.generoId);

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

    if (playlist.imagen) {
        const portada = document.createElement('img');
        portada.className = 'detalle-portada';
        portada.src = playlist.imagen;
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

// Pinta el bloque de sesión en la cabecera y actualiza el saludo del menú principal
export function pintarCabeceraSesion(usuarioActivo, alCerrarSesion) {
    const cabecera = document.querySelector('body > header');

    if (cabecera) {
        let bloqueSesion = document.getElementById('bloque-sesion-header');

        if (bloqueSesion === null) {
            bloqueSesion = document.createElement('div');
            bloqueSesion.id = 'bloque-sesion-header';
            bloqueSesion.className = 'bloque-sesion-header';
            cabecera.appendChild(bloqueSesion);
        } else {
            limpiar(bloqueSesion);
        }

        if (usuarioActivo) {
            const nombre = document.createElement('span');
            nombre.className = 'nombre-usuario-sesion';
            nombre.textContent = `Sesión: ${usuarioActivo.usuario}`;

            const btnCerrar = document.createElement('button');
            btnCerrar.type = 'button';
            btnCerrar.className = 'btn-cerrar-sesion';
            btnCerrar.textContent = 'Cerrar sesión';
            btnCerrar.addEventListener('click', () => {
                if (alCerrarSesion) {
                    alCerrarSesion();
                }
            });

            bloqueSesion.append(nombre, btnCerrar);
        } else {
            const enlace = document.createElement('a');
            enlace.href = 'inicioSesion.html';
            enlace.textContent = 'Iniciar sesión';
            bloqueSesion.appendChild(enlace);
        }
    }

    if (document.getElementById('listado-musica')) {
        const titulo = document.querySelector('body:has(> header) > main > h1');

        if (titulo) {
            if (usuarioActivo) {
                titulo.textContent = `¡Hola, ${usuarioActivo.usuario}!`;
            } else {
                titulo.textContent = '¡Hola, invitado!';
            }
        }
    }
}

// Rellena el formulario dentro de la edición de cada usuario
export function rellenarFormularioEditar(usuario) {
    document.getElementById("titulo-registro").textContent = "Editar usuario";
    document.getElementById("btn-registro").textContent = "Guardar cambios";

    document.getElementById("registro-usuario").value = usuario.usuario;
    document.getElementById("registro-email").value = usuario.email;
    document.getElementById("registro-fecha").value = usuario.fechaNacimiento;
    document.getElementById("registro-condiciones").checked = Boolean(usuario.condiciones);
}

// Pinta los usuarios
export function pintarUsuarios(listaUsuarios, usuarios, haySesion = false) {
    if (!listaUsuarios) {
        return;
    }

    // Vaciamos la lista antes de volver a pintarla
    limpiar(listaUsuarios);

    if (usuarios.length === 0) {
        const liVacio = document.createElement("li");
        liVacio.textContent = "No hay usuarios registrados todavía.";
        listaUsuarios.appendChild(liVacio);
        return;
    }

    for (const usuario of usuarios) {
        const li = document.createElement("li");

        const nombre = document.createElement("h3");
        nombre.textContent = usuario.usuario;

        const correo = document.createElement("p");
        correo.textContent = usuario.email;

        const fecha = document.createElement("p");
        fecha.textContent = usuario.fechaNacimiento;

        li.append(nombre, correo, fecha);

        if (haySesion) {
            const cajaBotones = document.createElement("div");

            const btnEditar = document.createElement("button");
            btnEditar.type = "button";
            btnEditar.textContent = "Editar";
            btnEditar.dataset.accion = "editar";
            btnEditar.dataset.id = usuario.id;

            const btnBorrar = document.createElement("button");
            btnBorrar.type = "button";
            btnBorrar.textContent = "Borrar";
            btnBorrar.dataset.accion = "borrar";
            btnBorrar.dataset.id = usuario.id;

            cajaBotones.append(btnEditar, btnBorrar);
            li.appendChild(cajaBotones);
        }

        listaUsuarios.appendChild(li);
    }
}


// Contacto y mensajes

// Actualiza el contador de caracteres " 0/300"
export function actualizarContadorCaracteres(textarea, elementoContador) {
    const actual = textarea.value.length;
    const maximo = textarea.maxLength;
    elementoContador.textContent = actual + " / " + maximo;
}

// Pinta los mensajes enviados
export function pintarMensajes(listaMensajes, mensajes, haySesion = false) {
    if (!listaMensajes) {
        return;
    }

    limpiar(listaMensajes);

    if (mensajes.length === 0) {
        const liVacio = document.createElement("li");
        liVacio.textContent = "No has enviado ningún mensaje todavía.";
        listaMensajes.appendChild(liVacio);
        return;
    }

    for (const msg of mensajes) {
        const li = document.createElement("li");

        const titulo = document.createElement("h3");
        titulo.textContent = msg.motivoTexto;

        const nombre = document.createElement("p");
        const etiquetaNombre = document.createElement("strong");
        etiquetaNombre.textContent = "Nombre: ";
        nombre.append(etiquetaNombre, msg.nombre);

        const correo = document.createElement("p");
        const etiquetaCorreo = document.createElement("strong");
        etiquetaCorreo.textContent = "Correo: ";
        correo.append(etiquetaCorreo, msg.email);

        const textoMensaje = document.createElement("p");
        const etiquetaMensaje = document.createElement("strong");
        etiquetaMensaje.textContent = "Mensaje: ";
        textoMensaje.append(etiquetaMensaje, msg.mensaje);

        const fecha = document.createElement("small");
        fecha.textContent = "Enviado el " + msg.fecha;

        li.append(titulo, nombre, correo);

        if (msg.telefono) {
            const telefono = document.createElement("p");
            const etiquetaTel = document.createElement("strong");
            etiquetaTel.textContent = "Teléfono: ";
            telefono.append(etiquetaTel, msg.telefono);
            li.appendChild(telefono);
        }

        li.append(textoMensaje, fecha);

        if (haySesion) {
            const btnBorrar = document.createElement("button");
            btnBorrar.type = "button";
            btnBorrar.textContent = "Borrar";
            btnBorrar.dataset.accion = "borrar";
            btnBorrar.dataset.id = msg.id;
            li.appendChild(btnBorrar);
        }

        listaMensajes.appendChild(li);
    }
}

function crearFilaResumenGenero(genero, playlistsTotales, playlistEjemplo){
    const fila = document.createElement(`li`);

    if (playlistsTotales === 0) {
        fila.textContent = `${genero.nombre}: Sin playlists todavía`;
        return fila
    }
    
    const contadorPlaylists = playlistsTotales;


    if (playlistEjemplo) {
        fila.textContent = `${genero.nombre}: ${contadorPlaylists} playlists (ej. "${playlistEjemplo.titulo}")`;
    }else {
        fila.textContent = `${genero.nombre}: ${contadorPlaylists} playlists`;
    }

    return fila;
}

export function pintarResumenGeneros(contenedor, generos, playlists){

    limpiar(contenedor);

    for (const genero of generos){
        const playlistsTotales = playlists.filter(playlist => playlist.generoId == genero.id).length
        const playlistEjemplo = playlists.find(playlist => playlist.generoId == genero.id)
        const fila = crearFilaResumenGenero(genero, playlistsTotales, playlistEjemplo)
        contenedor.appendChild(fila)
    }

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