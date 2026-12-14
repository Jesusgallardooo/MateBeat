import {
    pintarListaPlaylists,
    pintarSelectGeneros,
    pintarSelectOrden,
    mostrarDetallesPlaylist,
    mostrarError,
    rellenarFormularioEditar,
    pintarUsuarios,
    pintarMensajes,
    actualizarContadorCaracteres,
    mostrarEstadoCargando,
    mostrarEstadoError,
    pintarCabeceraSesion
} from './ui.js';
import {
    obtenerTodos,
    obtenerPorId,
    crear,
    actualizar,
    borrar,
    obtenerTexto
} from './almacen.js';
import { validarCampoRegistro, validarCampoContacto, validarCampoLogin } from './validacion.js';

// regex del archivo de validacion
const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


// Sesión simulada con sessionStorage
const CLAVE_SESION = 'usuarioActivo';

function obtenerUsuarioSesion() {
    const texto = sessionStorage.getItem(CLAVE_SESION);

    if (texto === null) {
        return null;
    }

    try {
        return JSON.parse(texto);
    } catch {
        return null;
    }
}

function guardarUsuarioSesion(usuario) {
    sessionStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
}

function cerrarSesion() {
    sessionStorage.removeItem(CLAVE_SESION);
    actualizarInterfazSesion();
}

const USUARIO_CONTACTO = `datosContacto`;

function obtenerDatosContacto(){
    const texto = localStorage.getItem(USUARIO_CONTACTO);

    if (texto === null){
        return null
    }

    try{
        const datos = JSON.parse(texto);
        return datos;
    }catch{
        return null
    }
}

function guardarDatosContacto(nombre, email){
    const datos =   {
        nombre: nombre,
        email: REGEX_EMAIL.test(email)
    };
    localStorage.setItem(USUARIO_CONTACTO, JSON.stringify(datos))
}

// Vista Principal: playlists y géneros desde data/playlist.json
const contenedor = document.querySelector('#listado-musica');
const contenedorFiltro = document.querySelector('#filtro-genero');
const buscadorGlobal = document.querySelector('#buscador-global');
let generoSeleccionadoActual = '';
let ordenSeleccionadoActual = '';
const popUpDetalle = document.querySelector('#modal-detalle');
const contenidoDetalle = document.querySelector('#contenido-detalle');

// Diseño estático de respaldo y portadas originales
const imagenesDiseno = new Map();
const playlistsDiseno = [];

if (contenedor) {
    for (const tarjeta of contenedor.querySelectorAll('.card--playlist')) {
        const imagen = tarjeta.querySelector('img');
        const titulo = tarjeta.querySelector('.card__title');
        const genero = tarjeta.querySelector('.badge');
        const meta = tarjeta.querySelector('.card__meta');

        if (!imagen || !titulo) {
            continue;
        }

        const src = imagen.getAttribute('src');
        const tituloTexto = titulo.textContent.trim();
        const generoTexto = genero ? genero.textContent.trim() : 'Género desconocido';
        const metaTexto = meta ? meta.textContent.trim() : '';
        const canciones = metaTexto.match(/(\d+)\s+canciones/i);
        const autor = metaTexto.match(/Por\s+([^\s·]+)/i);

        imagenesDiseno.set(tituloTexto, src);
        playlistsDiseno.push({
            titulo: tituloTexto,
            creador: autor ? autor[1] : '',
            numCanciones: canciones ? Number(canciones[1]) : 0,
            generoId: generoTexto,
            generoTexto,
            imagen: src,
            duracion: '—',
            likes: 0,
            descripcion: 'Playlist de la comunidad MateBeat.',
            cancionesIniciales: []
        });
    }
}

let generosCargados = [];
let playlistsActivas = playlistsDiseno.slice();

function obtenerNombreGenero(generoId) {
    const genero = generosCargados.find((elemento) => String(elemento.id) === String(generoId));
    return genero ? genero.nombre : 'Género desconocido';
}

function normalizarPlaylists(playlists) {
    const portadas = Array.from(imagenesDiseno.values());
    const usadas = new Set();

    return playlists.map((playlist, indice) => {
        let imagen = playlist.imagen && !usadas.has(playlist.imagen) ? playlist.imagen : null;

        if (!imagen) {
            imagen = portadas.find((portada) => !usadas.has(portada)) || portadas[indice % portadas.length] || '';
        }

        if (imagen) {
            usadas.add(imagen);
        }

        return {
            ...playlist,
            generoTexto: obtenerNombreGenero(playlist.generoId),
            imagen
        };
    });
}

function generosDesdePlaylists(playlists) {
    const vistos = new Set();
    const generos = [];

    for (const playlist of playlists) {
        if (!playlist.generoTexto || vistos.has(playlist.generoTexto)) {
            continue;
        }

        vistos.add(playlist.generoTexto);
        generos.push({ id: playlist.generoTexto, nombre: playlist.generoTexto });
    }

    return generos;
}

function abrirDetalle(playlistPulsada) {
    mostrarDetallesPlaylist(popUpDetalle, contenidoDetalle, playlistPulsada, generosCargados);
}

function construirParametrosPlaylists() {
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

async function consultarPlaylistsServidor() {
    if (!contenedor) {
        return;
    }

    try {
        const playlists = await obtenerTodos('playlists', construirParametrosPlaylists());
        playlistsActivas = normalizarPlaylists(playlists).slice(0, 9);
        pintarListaPlaylists(contenedor, playlistsActivas, generosCargados, imagenesDiseno);
    } catch {
        if (playlistsDiseno.length > 0) {
            playlistsActivas = playlistsDiseno.slice(0, 9);
            pintarListaPlaylists(contenedor, playlistsActivas, generosCargados, imagenesDiseno);
        } else {
            mostrarEstadoError(contenedor, 'No se pudieron cargar las playlists desde json-server.');
        }
    }
}

function inicializarFiltros() {
    if (!contenedorFiltro) {
        return;
    }

    const generosFiltro = generosCargados.length > 0
        ? generosCargados
        : generosDesdePlaylists(playlistsActivas);

    pintarSelectGeneros(contenedorFiltro, generosFiltro, (generoSeleccionado) => {
        generoSeleccionadoActual = generoSeleccionado;
        consultarPlaylistsServidor();
    });

    pintarSelectOrden(contenedorFiltro, (ordenSeleccionado) => {
        ordenSeleccionadoActual = ordenSeleccionado;
        consultarPlaylistsServidor();
    });
}

function buscarPlaylistPorTarjeta(tarjeta) {
    const titulo = tarjeta.querySelector('.card__title');

    if (!titulo) {
        return null;
    }

    const tituloTexto = titulo.textContent.trim();

    return playlistsActivas.find((playlist) => playlist.titulo === tituloTexto)
        || playlistsDiseno.find((playlist) => playlist.titulo === tituloTexto)
        || null;
}

if (contenedor) {
    contenedor.addEventListener('click', (evento) => {
        const tarjeta = evento.target.closest('.card--playlist');

        if (!tarjeta || !contenedor.contains(tarjeta)) {
            return;
        }

        const playlist = buscarPlaylistPorTarjeta(tarjeta);

        if (playlist) {
            abrirDetalle(playlist);
        }
    });

    if (popUpDetalle) {
        popUpDetalle.addEventListener('click', (evento) => {
            if (evento.target === popUpDetalle) {
                popUpDetalle.close();
            }
        });
    }
}

async function iniciarMenuPrincipal() {
    const tieneDisenoEstatico = contenedor.querySelector('.card--playlist') !== null;

    if (!tieneDisenoEstatico) {
        mostrarEstadoCargando(contenedor, 'Cargando playlists...');
    }

    try {
        generosCargados = await obtenerTodos('generosMusicales');
    } catch {
        generosCargados = generosDesdePlaylists(playlistsDiseno);
    }

    inicializarFiltros();
    await consultarPlaylistsServidor();

    if (buscadorGlobal) {
        if (buscadorGlobal.form) {
            buscadorGlobal.form.addEventListener('submit', (evento) => {
                evento.preventDefault();
            });
        }

        buscadorGlobal.addEventListener('input', consultarPlaylistsServidor);
    }
}

if (contenedor) {
    iniciarMenuPrincipal();
}

// Formulario de registro y edición
const formularioRegistro = document.getElementById('form-registro');

if (formularioRegistro) {
    const inputUsuario = document.getElementById('registro-usuario');
    const inputEmail = document.getElementById('registro-email');
    const inputPassword = document.getElementById('registro-password');
    const inputRepetir = document.getElementById('registro-repetir-password');
    const inputFecha = document.getElementById('registro-fecha');
    const inputCondiciones = document.getElementById('registro-condiciones');
    const estadoServidor = document.getElementById('estado-servidor');

    const campos = [
        inputUsuario,
        inputEmail,
        inputPassword,
        inputRepetir,
        inputFecha,
        inputCondiciones
    ];

    const camposModificadosReg = {};
    const parametros = new URLSearchParams(window.location.search);
    const idEditar = parametros.get('id');
    const editando = idEditar !== null;

    if (editando) {
        (async () => {
            try {
                if (estadoServidor) estadoServidor.textContent = 'Cargando datos del usuario...';
                const usuario = await obtenerPorId('usuarios', idEditar);
                if (estadoServidor) estadoServidor.textContent = '';

                if (usuario !== null) {
                    rellenarFormularioEditar(usuario);
                    inputPassword.required = false;
                    inputRepetir.required = false;
                } else if (estadoServidor) {
                    estadoServidor.textContent = 'No se encontró el usuario a editar.';
                }
            } catch {
                if (estadoServidor) {
                    estadoServidor.textContent = 'Error al cargar el usuario.';
                }
            }
        })();
    }

    for (const campo of campos) {
        campo.addEventListener('blur', () => {
            camposModificadosReg[campo.id] = true;
            mostrarError(campo, validarCampoRegistro(campo, inputPassword.value, editando));
        });

        campo.addEventListener('input', () => {
            if (camposModificadosReg[campo.id]) {
                mostrarError(campo, validarCampoRegistro(campo, inputPassword.value, editando));
            }
        });
    }

    formularioRegistro.addEventListener('submit', async (evento) => {
        evento.preventDefault();

        let primerError = null;
        for (const campo of campos) {
            camposModificadosReg[campo.id] = true;
            const error = validarCampoRegistro(campo, inputPassword.value, editando);
            mostrarError(campo, error);

            if (error !== null && primerError === null) {
                primerError = campo;
            }
        }

        if (primerError !== null) {
            primerError.focus();
            return;
        }

        const datosUsuario = {
            usuario: inputUsuario.value.trim(),
            email: inputEmail.value.trim(),
            fechaNacimiento: inputFecha.value,
            condiciones: Boolean(inputCondiciones.checked)
        };

        try {
            if (estadoServidor) estadoServidor.textContent = 'Guardando usuario...';

            if (editando) {
                await actualizar('usuarios', idEditar, datosUsuario);
            } else {
                await crear('usuarios', datosUsuario);
            }

            formularioRegistro.reset();
            window.location.href = 'menuPrincipal.html';
        } catch {
            if (estadoServidor) {
                estadoServidor.textContent = 'Error al guardar los datos. Tus datos siguen en el formulario.';
            }
        }
    });
}

// Formulario de inicio de sesión
const formularioLogin = document.getElementById('form-login');

if (formularioLogin) {
    const inputUsuario = document.getElementById('login-usuario');
    const inputEmail = document.getElementById('login-email');
    const estadoLogin = document.getElementById('estado-login');

    const campos = [inputUsuario, inputEmail];
    const camposModificadosLogin = {};

    for (const campo of campos) {
        campo.addEventListener('blur', () => {
            camposModificadosLogin[campo.id] = true;
            mostrarError(campo, validarCampoLogin(campo));
        });

        campo.addEventListener('input', () => {
            if (camposModificadosLogin[campo.id]) {
                mostrarError(campo, validarCampoLogin(campo));
            }
        });
    }

    formularioLogin.addEventListener('submit', async (evento) => {
        evento.preventDefault();

        let primerError = null;
        for (const campo of campos) {
            camposModificadosLogin[campo.id] = true;
            const error = validarCampoLogin(campo);
            mostrarError(campo, error);

            if (error !== null && primerError === null) {
                primerError = campo;
            }
        }

        if (primerError !== null) {
            primerError.focus();
            return;
        }

        if (estadoLogin) {
            estadoLogin.textContent = 'Comprobando usuario...';
        }

        try {
            const parametros = new URLSearchParams();
            parametros.set('usuario', inputUsuario.value.trim());
            parametros.set('email', inputEmail.value.trim());

            const resultados = await obtenerTodos('usuarios', parametros);

            if (resultados.length === 0) {
                if (estadoLogin) {
                    estadoLogin.textContent = 'Usuario o correo incorrectos.';
                }
                return;
            }

            guardarUsuarioSesion(resultados[0]);
            window.location.href = 'menuPrincipal.html';
        } catch {
            if (estadoLogin) {
                estadoLogin.textContent = 'Error al comprobar el usuario. Inténtalo de nuevo.';
            }
        }
    });
}

// Vista Usuarios
const listaUsuarios = document.getElementById('lista-usuarios');
let usuariosCargados = null;

async function cargarUsuarios() {
    const estadoServidor = document.getElementById('estado-servidor');
    mostrarEstadoCargando(listaUsuarios, 'Cargando usuarios...');

    try {
        const usuarios = await obtenerTodos('usuarios');
        usuariosCargados = usuarios;

        const haySesion = Boolean(obtenerUsuarioSesion());
        if (estadoServidor) {
            estadoServidor.textContent = haySesion ? '' : 'Inicia sesión para crear, editar o borrar usuarios.';
        }

        pintarUsuarios(listaUsuarios, usuarios, haySesion);
    } catch {
        mostrarEstadoError(listaUsuarios, 'No se pudieron cargar los usuarios.');
    }
}

if (listaUsuarios) {
    cargarUsuarios();

    listaUsuarios.addEventListener('click', async (evento) => {
        const elemento = evento.target;
        if (elemento.tagName !== 'BUTTON') {
            return;
        }

        const accion = elemento.getAttribute('data-accion');
        const id = elemento.getAttribute('data-id');

        if (accion === 'editar') {
            window.location.href = `registro.html?id=${id}`;
        }

        if (accion === 'borrar') {
            const seguro = confirm('¿Seguro que quieres borrar este usuario?');
            if (!seguro) return;

            const estadoServidor = document.getElementById('estado-servidor');
            try {
                if (estadoServidor) estadoServidor.textContent = 'Borrando usuario...';
                await borrar('usuarios', id);

                const usuarioActivo = obtenerUsuarioSesion();
                if (usuarioActivo && String(usuarioActivo.id) === String(id)) {
                    cerrarSesion();
                }

                await cargarUsuarios();
            } catch {
                if (estadoServidor) {
                    estadoServidor.textContent = 'Error al borrar el usuario.';
                }
            }
        }
    });
}

// Ayuda: lectura de archivo de texto con response.text()
const contenedorAyudaTxt = document.getElementById('contenido-ayuda-txt');

if (contenedorAyudaTxt) {
    (async () => {
        contenedorAyudaTxt.textContent = 'Cargando normas de la comunidad...';
        try {
            const texto = await obtenerTexto('../assets/ayuda.txt');
            contenedorAyudaTxt.textContent = texto;
        } catch {
            contenedorAyudaTxt.textContent = 'No se pudo cargar el archivo de ayuda.';
        }
    })();
}

// Formulario contacto
const formularioContacto = document.getElementById('form-contacto');

if (formularioContacto) {
    const inputNombre = document.getElementById('contacto-nombre');
    const inputEmail = document.getElementById('contacto-email');
    const inputTelefono = document.getElementById('contacto-telefono');
    const llamarOno = document.getElementById('contacto-llamar');
    const selectMotivo = document.getElementById('contacto-motivo');
    const textareaMensaje = document.getElementById('contacto-mensaje');
    const contadorMensaje = document.getElementById('contador-mensaje');
    const estadoServidor = document.getElementById('estado-servidor');
    const datosGuardados = obtenerDatosContacto();

    if(datosGuardados){
        inputNombre.value = datosGuardados.nombre;
        inputEmail.value = datosGuardados.email
    }

    const campos = [
        inputNombre,
        inputEmail,
        inputTelefono,
        selectMotivo,
        textareaMensaje
    ];

    const camposModificadosCont = {};

    actualizarContadorCaracteres(textareaMensaje, contadorMensaje);
    textareaMensaje.addEventListener('input', () => {
        actualizarContadorCaracteres(textareaMensaje, contadorMensaje);
    });

    llamarOno.addEventListener('change', () => {
        camposModificadosCont[inputTelefono.id] = true;
        mostrarError(inputTelefono, validarCampoContacto(inputTelefono, llamarOno.checked));
    });

    for (const campo of campos) {
        campo.addEventListener('blur', () => {
            camposModificadosCont[campo.id] = true;
            mostrarError(campo, validarCampoContacto(campo, llamarOno.checked));
        });

        campo.addEventListener('input', () => {
            if (camposModificadosCont[campo.id]) {
                mostrarError(campo, validarCampoContacto(campo, llamarOno.checked));
            }
        });
    }

    formularioContacto.addEventListener('submit', async (evento) => {
        evento.preventDefault();

        let primerError = null;
        for (const campo of campos) {
            camposModificadosCont[campo.id] = true;
            const error = validarCampoContacto(campo, llamarOno.checked);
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
            prefiereLlamada: Boolean(llamarOno.checked),
            motivo: selectMotivo.value,
            motivoTexto: selectMotivo.options[selectMotivo.selectedIndex].textContent,
            mensaje: textareaMensaje.value.trim(),
            fecha: new Date().toLocaleDateString('es-ES')
        };

        try {
            if (estadoServidor) estadoServidor.textContent = 'Enviando mensaje...';
            await crear('mensajes', datosMensaje);
            formularioContacto.reset();
            window.location.href = 'ayuda.html';
        } catch {
            if (estadoServidor) {
                estadoServidor.textContent = 'Error al enviar el mensaje.';
            }
        }
    });
}

// Vista de los mensajes enviados
const listaMensajes = document.getElementById('lista-mensajes');
let mensajesCargados = null;

async function cargarMensajes() {
    const estadoServidor = document.getElementById('estado-servidor');
    mostrarEstadoCargando(listaMensajes, 'Cargando mensajes...');

    try {
        const mensajes = await obtenerTodos('mensajes');
        mensajesCargados = mensajes;

        const haySesion = Boolean(obtenerUsuarioSesion());
        if (estadoServidor) {
            estadoServidor.textContent = haySesion ? '' : 'Inicia sesión para borrar mensajes.';
        }

        pintarMensajes(listaMensajes, mensajes, haySesion);
    } catch {
        mostrarEstadoError(listaMensajes, 'No se pudieron cargar los mensajes.');
    }
}

if (listaMensajes) {
    cargarMensajes();

    listaMensajes.addEventListener('click', async (evento) => {
        const elemento = evento.target;
        if (elemento.tagName !== 'BUTTON') {
            return;
        }

        const accion = elemento.getAttribute('data-accion');
        const id = elemento.getAttribute('data-id');

        if (accion === 'borrar') {
            const seguro = confirm('¿Seguro que quieres borrar este mensaje?');
            if (!seguro) return;

            const estadoServidor = document.getElementById('estado-servidor');
            try {
                if (estadoServidor) estadoServidor.textContent = 'Borrando mensaje...';
                await borrar('mensajes', id);
                await cargarMensajes();
            } catch {
                if (estadoServidor) {
                    estadoServidor.textContent = 'Error al borrar el mensaje.';
                }
            }
        }
    });
}

// Actualiza la cabecera y las vistas según la sesión guardada
function actualizarInterfazSesion() {
    const usuarioActivo = obtenerUsuarioSesion();
    const haySesion = usuarioActivo !== null;

    pintarCabeceraSesion(usuarioActivo, cerrarSesion);

    const enlaceNuevoUsuario = document.querySelector('section[aria-labelledby="titulo-usuarios"] > a');
    if (enlaceNuevoUsuario) {
        enlaceNuevoUsuario.hidden = !haySesion;
    }

    if (listaUsuarios && usuariosCargados !== null) {
        pintarUsuarios(listaUsuarios, usuariosCargados, haySesion);
    }

    if (listaMensajes && mensajesCargados !== null) {
        pintarMensajes(listaMensajes, mensajesCargados, haySesion);
    }

    const estadoServidor = document.getElementById('estado-servidor');

    if (estadoServidor && listaUsuarios) {
        estadoServidor.textContent = haySesion ? '' : 'Inicia sesión para crear, editar o borrar usuarios.';
    }

    if (estadoServidor && listaMensajes) {
        estadoServidor.textContent = haySesion ? '' : 'Inicia sesión para borrar mensajes.';
    }
}

actualizarInterfazSesion();