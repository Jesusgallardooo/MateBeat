// archivo almacén

const URL_API = 'http://localhost:3000';

function construirUrl(coleccion, id = null, parametros = null) {
    let url = `${URL_API}/${coleccion}`;

    if (id !== null && id !== undefined) {
        url += `/${encodeURIComponent(id)}`;
    }

    if (parametros && parametros.toString() !== '') {
        url += `?${parametros.toString()}`;
    }

    return url;
}

async function leerRespuesta(respuesta, mensaje) {
    if (!respuesta.ok) {
        throw new Error(`${mensaje} (${respuesta.status})`);
    }

    if (respuesta.status === 204) {
        return null;
    }

    return respuesta.json();
}

// GET /coleccion (con soporte opcional de URLSearchParams)
export async function obtenerTodos(coleccion, parametros = null) {
    const respuesta = await fetch(construirUrl(coleccion, null, parametros), {
        method: 'GET'
    });

    return leerRespuesta(respuesta, `Error al obtener ${coleccion}`);
}

// GET /coleccion/id
export async function obtenerPorId(coleccion, id) {
    const respuesta = await fetch(construirUrl(coleccion, id), {
        method: 'GET'
    });

    if (respuesta.status === 404) {
        return null;
    }

    return leerRespuesta(respuesta, `Error al obtener ${coleccion}/${id}`);
}

export async function crear(coleccion, dato) {
    const respuesta = await fetch(construirUrl(coleccion), {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(dato)
    });

    return leerRespuesta(respuesta, `Error al crear en ${coleccion}`);
}

// PUT /coleccion/id (sustituye el registro entero)
export async function actualizar(coleccion, id, dato) {
    const respuesta = await fetch(construirUrl(coleccion, id), {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(dato)
    });

    return leerRespuesta(respuesta, `Error al actualizar ${coleccion}/${id}`);
}

// DELETE /coleccion/id
export async function borrar(coleccion, id) {
    const respuesta = await fetch(construirUrl(coleccion, id), {
        method: 'DELETE'
    });

    if (!respuesta.ok) {
        throw new Error(`Error al borrar ${coleccion}/${id} (${respuesta.status})`);
    }

    return true;
}

// GET fichero de texto plano con response.text()
export async function obtenerTexto(ruta) {
    const respuesta = await fetch(ruta, {
        method: 'GET'
    });

    if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} al leer ${ruta}`);
    }

    return respuesta.text();
}
