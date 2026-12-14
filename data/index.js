const fs = require('fs');
const path = require('path');
const jsonServer = require('json-server');

function leerJson(nombre) {
    try {
        return JSON.parse(fs.readFileSync(path.join(__dirname, nombre), 'utf8'));
    } catch {
        return [];
    }
}

function extraerArray(datos, clave) {
    if (Array.isArray(datos)) {
        return datos;
    }

    if (datos && Array.isArray(datos[clave])) {
        return datos[clave];
    }

    if (datos && typeof datos === 'object') {
        const encontrado = Object.values(datos).find(Array.isArray);
        return encontrado || [];
    }

    return [];
}

const db = {
    playlists: extraerArray(leerJson('playlist.json'), 'playlists'),
    generosMusicales: extraerArray(leerJson('generos.json'), 'generosMusicales'),
    usuarios: extraerArray(leerJson('usuarios.json'), 'usuarios'),
    canciones: extraerArray(leerJson('canciones.json'), 'canciones'),
    perfiles: extraerArray(leerJson('perfiles.json'), 'perfiles'),
    mensajes: []
};

module.exports = db;

function obtenerUsuarios(router) {
    const base = router.db;

    if (base && typeof base.getState === 'function') {
        const estado = base.getState();

        if (estado && Array.isArray(estado.usuarios)) {
            return estado.usuarios;
        }
    }

    if (base && typeof base.get === 'function') {
        const usuarios = base.get('usuarios').value();

        if (Array.isArray(usuarios)) {
            return usuarios;
        }
    }

    return db.usuarios;
}

function guardarUsuarios(router) {
    const usuarios = obtenerUsuarios(router);
    fs.writeFileSync(
        path.join(__dirname, 'usuarios.json'),
        `${JSON.stringify(usuarios, null, 2)}\n`
    );
}

if (require.main === module) {
    const server = jsonServer.create();
    const router = jsonServer.router(db);

    server.use(jsonServer.defaults());
    server.use(jsonServer.bodyParser || require('express').json());

    server.use((req, res, next) => {
        const esUsuarios = req.path === '/usuarios' || req.path.startsWith('/usuarios/');
        const modifica = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method);

        if (esUsuarios && modifica) {
            res.on('finish', () => {
                if (res.statusCode < 400) {
                    guardarUsuarios(router);
                }
            });
        }

        next();
    });

    server.use(router);

    const puerto = Number(process.env.PORT) || 3000;
    server.listen(puerto, () => {
        console.log(`json-server escuchando en http://localhost:${puerto}`);
    });
}
