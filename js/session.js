const CLAVE_SESION = 'usuarioActivo';
const CLAVE_RUTA_PENDIENTE = 'rutaPendiente';

export function obtenerUsuarioSesion() {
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

export function guardarUsuarioSesion(usuario) {
    sessionStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
}

export function cerrarSesion() {
    sessionStorage.removeItem(CLAVE_SESION);
    sessionStorage.removeItem(CLAVE_RUTA_PENDIENTE);
}

export function estaAutenticado() {
    return obtenerUsuarioSesion() !== null;
}

export function guardarRutaPendiente(ruta) {
    sessionStorage.setItem(CLAVE_RUTA_PENDIENTE, ruta);
}

export function consumirRutaPendiente() {
    const ruta = sessionStorage.getItem(CLAVE_RUTA_PENDIENTE);
    sessionStorage.removeItem(CLAVE_RUTA_PENDIENTE);
    return ruta;
}
