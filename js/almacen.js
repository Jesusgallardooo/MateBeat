// archivo almacén

const URL_API = 'http://localhost:3000';

// GET /coleccion (con soporte opcional de URLSearchParams)
export async function obtenerTodos(coleccion, parametros = null) {
    let url = `${URL_API}/${coleccion}`;

    if (parametros && parametros.toString() !== '') {
        url += `?${parametros.toString()}`;
    }

    const respuesta = await fetch(url, {
        method: 'GET'
    });

    if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} al obtener ${coleccion}`);
    }

    return respuesta.json();
}

// GET /coleccion/id
export async function obtenerPorId(coleccion, id) {
    const respuesta = await fetch(`${URL_API}/${coleccion}/${id}`, {
        method: 'GET'
    });

    if (respuesta.status === 404) {
        return null;
    }

    if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} al obtener el registro ${id} de ${coleccion}`);
    }

    return respuesta.json();
}

export async function crear(coleccion, dato) {
    const respuesta = await fetch(`${URL_API}/${coleccion}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(dato)
    });

    if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} al crear en ${coleccion}`);
    }

    return respuesta.json();
}

// PUT /coleccion/id (sustituye el registro entero)
export async function actualizar(coleccion, id, dato) {
    const respuesta = await fetch(`${URL_API}/${coleccion}/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(dato)
    });

    if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} al actualizar en ${coleccion}`);
    }

    return respuesta.json();
}

// DELETE /coleccion/id
export async function borrar(coleccion, id) {
    const respuesta = await fetch(`${URL_API}/${coleccion}/${id}`, {
        method: 'DELETE'
    });

    if (!respuesta.ok) {
        throw new Error(`Error ${respuesta.status} al borrar en ${coleccion}`);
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