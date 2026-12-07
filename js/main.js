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
    pintarResumenGeneros,
    mostrarEstadoCargando,
    mostrarEstadoError
} from './ui.js';
import {
    obtenerTodos,
    obtenerPorId,
    crear,
    actualizar,
    borrar,
    obtenerTexto
} from './almacen.js';
import { validarCampoRegistro, validarCampoContacto } from './validacion.js';

// Vista Principal: playlists y géneros desde json-server
const contenedor = document.querySelector('#listado-musica');
const contenedorFiltro = document.querySelector('#filtro-genero');
const buscadorGlobal = document.querySelector('#buscador-global');
let generoSeleccionadoActual = '';
let ordenSeleccionadoActual = '';
const popUpDetalle = document.querySelector('#modal-detalle');
const contenidoDetalle = document.querySelector('#contenido-detalle');
const contenedorResumenGeneros = document.querySelector('#resumen-generos');


let generosCargados = [];

function abrirDetalle(playlistPulsada) {
    mostrarDetallesPlaylist(popUpDetalle, contenidoDetalle, playlistPulsada, generosCargados);
}

async function consultarPlaylistsServidor() {
    mostrarEstadoCargando(contenedor, 'Buscando playlists...');

    try {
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

        const filtradas = await obtenerTodos('playlists', parametros);
        pintarListaPlaylists(contenedor, filtradas, generosCargados, abrirDetalle);
    } catch {
        mostrarEstadoError(contenedor, 'Error al buscar o filtrar las playlists en el servidor.');
    }
}

async function iniciarMenuPrincipal() {
    mostrarEstadoCargando(contenedor, 'Cargando playlists...');

    try {
        const [generos, playlists] = await Promise.all([
            obtenerTodos('generosMusicales'),
            obtenerTodos('playlists')
        ]);

        generosCargados = generos;
        pintarListaPlaylists(contenedor, playlists, generosCargados, abrirDetalle);

        if (contenedorFiltro) {
            pintarSelectGeneros(contenedorFiltro, generosCargados, (generoSeleccionado) => {
                generoSeleccionadoActual = generoSeleccionado;
                consultarPlaylistsServidor();
            });

            pintarSelectOrden(contenedorFiltro, (ordenSeleccionado) => {
                ordenSeleccionadoActual = ordenSeleccionado;
                consultarPlaylistsServidor();
            });
        }

        if (buscadorGlobal) {
            if (buscadorGlobal.form) {
                buscadorGlobal.form.addEventListener('submit', (evento) => {
                    evento.preventDefault();
                });
            }
            buscadorGlobal.addEventListener('input', consultarPlaylistsServidor);
        }

        if (contenedorResumenGeneros) {
            pintarResumenGeneros(contenedorResumenGeneros, generosCargados, playlists);
        }
    } catch {
        mostrarEstadoError(contenedor, 'No se pudo conectar con el servidor. Comprueba que json-server está arrancado.');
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
                    estadoServidor.textContent = 'Error al cargar el usuario desde el servidor.';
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
            window.location.href = 'usuarios.html';
        } catch {
            if (estadoServidor) {
                estadoServidor.textContent = 'Error al guardar en el servidor. Tus datos siguen en el formulario.';
            }
        }
    });
}

// Vista Usuarios
const listaUsuarios = document.getElementById('lista-usuarios');

async function cargarUsuarios() {
    const estadoServidor = document.getElementById('estado-servidor');
    mostrarEstadoCargando(listaUsuarios, 'Cargando usuarios...');

    try {
        const usuarios = await obtenerTodos('usuarios');
        if (estadoServidor) estadoServidor.textContent = '';
        pintarUsuarios(listaUsuarios, usuarios);
    } catch {
        mostrarEstadoError(listaUsuarios, 'No se pudieron cargar los usuarios. El servidor no responde.');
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
                await cargarUsuarios();
            } catch {
                if (estadoServidor) {
                    estadoServidor.textContent = 'Error al borrar el usuario en el servidor.';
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
            window.location.href = 'mensajes.html';
        } catch {
            if (estadoServidor) {
                estadoServidor.textContent = 'Error al enviar el mensaje. Comprueba que el servidor está encendido.';
            }
        }
    });
}

// Vista de los mensajes enviados
const listaMensajes = document.getElementById('lista-mensajes');

async function cargarMensajes() {
    const estadoServidor = document.getElementById('estado-servidor');
    mostrarEstadoCargando(listaMensajes, 'Cargando mensajes...');

    try {
        const mensajes = await obtenerTodos('mensajes');
        if (estadoServidor) estadoServidor.textContent = '';
        pintarMensajes(listaMensajes, mensajes);
    } catch {
        mostrarEstadoError(listaMensajes, 'No se pudieron cargar los mensajes desde el servidor.');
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
                    estadoServidor.textContent = 'Error al borrar el mensaje en el servidor.';
                }
            }
        }
    });
}