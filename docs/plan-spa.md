# Plan SPA · MateBeat

## Decisiones acordadas

- SPA vanilla con JavaScript puro y router por hash (`#/...`).
- `Router` implementado como clase.
- Todas las vistas heredan de una clase base `View` con únicamente `mount()` y `unmount()`.
- json-server se mantiene como API del proyecto.
- El MVP son 7 vistas: bienvenida, login, registro, menú, actividad, perfil y ayuda.
- Se reutilizan `almacen.js`, `ui.js`, `validacion.js` y el CSS actual sin reescribirlos.
- En este primer trozo no se añaden store global ni carpeta de componentes.

## Archivos del primer trozo

- `index.html`: shell único de la SPA. Sustituye la redirección actual y contiene el punto de montaje, el CSS y el JS principal.
- `js/app.js`: arranque de la aplicación. Define directamente la tabla de rutas y conecta el router, los layouts y las vistas.
- `js/router.js`: clase `Router`. Lee el hash, resuelve la ruta, elige layout y vista, reutiliza el layout cuando corresponde, desmonta la vista anterior y monta la nueva.
- `js/views/View.js`: clase base con solo `mount()` y `unmount()`.
- `js/views/BienvenidaView.js`: vista de bienvenida.
- `js/views/LoginView.js`: vista de inicio de sesión.
- `js/views/RegistroView.js`: vista de registro.
- `js/views/MenuView.js`: vista de menú principal básico.
- `js/views/ActividadView.js`: vista inicial de actividad.
- `js/views/PerfilView.js`: vista inicial de perfil.
- `js/views/AyudaView.js`: vista inicial de ayuda.
- `js/views/NotFoundView.js`: vista para rutas inexistentes.
- `js/layouts/PublicLayout.js`: layout público para bienvenida, login y registro.
- `js/layouts/AppLayout.js`: layout privado con sidebar para menú, actividad, perfil y ayuda.
- `DECISIONES.md`: se creará vacío durante la implementación; su contenido lo redacta el estudiante y no se modifica.

No se creará `js/routes.js`: la tabla de rutas vivirá en `js/app.js`.

## Rutas

| Ruta | Vista | Layout | `requiresAuth` |
| --- | --- | --- | --- |
| `#/` | `BienvenidaView` | `PublicLayout` | `false` |
| `#/login` | `LoginView` | `PublicLayout` | `false` |
| `#/registro` | `RegistroView` | `PublicLayout` | `false` |
| `#/menu` | `MenuView` | `AppLayout` | `true` |
| `#/actividad` | `ActividadView` | `AppLayout` | `true` |
| `#/perfil` | `PerfilView` | `AppLayout` | `true` |
| `#/ayuda` | `AyudaView` | `AppLayout` | `true` |

`requiresAuth` queda definido desde el principio, aunque la sesión y las guardas reales se implementan en el siguiente trozo.

## Cómo se conectan router, vistas y layouts

1. Se abre `index.html` y arranca `js/app.js`.
2. `app.js` crea el `Router` con el punto de montaje y la tabla de rutas.
3. El router lee el hash actual y resuelve la ruta.
4. Si la ruta no existe, muestra `NotFoundView`.
5. Si la ruta cambia de layout, el router renderiza el layout correspondiente y obtiene su contenedor interior.
6. Si la ruta mantiene el mismo layout, no lo repinta: conserva su estructura, actualiza el enlace activo y cambia solo la vista interior.
7. El router desmonta la vista anterior llamando a `unmount()`.
8. Crea la nueva vista y llama a `mount()` sobre el contenedor del layout.
9. Cada vista concreta pinta su contenido, engancha sus eventos y limpia lo necesario dentro de `mount()` y `unmount()`.
10. Al cambiar el hash, el router repite el proceso.
11. Los enlaces internos usan `#/...`, por lo que no hace falta interceptar clics ni configurar el servidor para rutas profundas.

## Qué queda fuera de este primer trozo

- Lógica real de inicio de sesión y registro.
- Gestión de sesión, cierre de sesión y guardas de rutas.
- Menú principal completo con playlists, filtros y modal.
- Contenido definitivo de actividad, perfil y ayuda; en este trozo quedan como vistas iniciales accesibles.
- Store global de estado.
- Carpeta de componentes reutilizables.
- Cambios en json-server, en `almacen.js`, en `validacion.js` o en el CSS.

Las rutas de actividad, perfil y ayuda deberán quedar terminadas antes del cierre del proyecto.

## Pruebas manuales

1. Arrancar la API con `npm run api`.
2. Servir la raíz del proyecto con un servidor estático.
3. Abrir la raíz y comprobar que se muestra bienvenida en `#/`.
4. Navegar por las 7 rutas: bienvenida, login, registro, menú, actividad, perfil y ayuda.
5. Comprobar en DevTools que no se recarga el documento al cambiar de ruta.
6. Refrescar directamente en una ruta interna y verificar que sigue funcionando.
7. Usar los botones atrás y adelante del navegador.
8. Probar una ruta inexistente y comprobar que aparece `NotFoundView`.
9. Verificar que el enlace activo del sidebar cambia correctamente.
10. Entrar y salir varias veces de las vistas y comprobar que no hay errores en consola ni eventos duplicados.
11. Revisar que el CSS, las imágenes y la estructura visual se mantienen.

## Segundo trozo: login, sesión, rutas protegidas y logout

### Decisión de sesión

El Hito 3 ya guarda la sesión en `sessionStorage` con la clave `usuarioActivo` y el objeto de usuario devuelto por la API, sin contraseña. Se mantiene exactamente ese mecanismo; no se cambia a `localStorage`.

### Archivos y cambios

- `js/session.js` (nuevo): centraliza `obtenerUsuarioSesion()`, `guardarUsuarioSesion()`, `cerrarSesion()` y `estaAutenticado()`, usando `sessionStorage` y la clave `usuarioActivo`.
- `js/router.js`: aplica `requiresAuth`. Si una ruta privada se intenta abrir sin sesión, guarda esa ruta como destino pendiente y redirige a `#/login`. Solo se acepta como destino una ruta existente en la tabla de rutas. Si ya hay sesión y se entra en `#/login`, redirige a `#/menu`.
- `js/views/LoginView.js`: login real reutilizando `validarCampoLogin()` de `validacion.js`, `mostrarError()` de `ui.js` y `obtenerTodos('usuarios', parametros)` de `almacen.js`. Si el login es correcto, guarda la sesión y navega a la ruta pendiente guardada o, si no existe, a `#/menu`.
- `js/layouts/AppLayout.js`: añade el bloque de sesión del sidebar con usuario activo y botón de cerrar sesión. Al cerrar sesión se borra `usuarioActivo` y se navega a `#/login`.
- `js/views/MenuView.js`: el saludo básico muestra el usuario de la sesión.

No se modifican `almacen.js`, `validacion.js`, `ui.js` ni el CSS.

### Fuera de este trozo

- El registro real de usuarios. Queda anotado como **trozo 3**, inmediatamente después de este, reutilizando lo que ya hacía el Hito 2.
- El menú completo con playlists, filtros y modal.
- El contenido definitivo de actividad, perfil y ayuda.

### Pruebas manuales del segundo trozo

1. Abrir `#/perfil` sin sesión: debe redirigir a `#/login` y recordar `#/perfil`.
2. Iniciar sesión con credenciales correctas: debe volver a `#/perfil`.
3. Si no había ruta pendiente, el login debe llevar a `#/menu`.
4. Estando autenticado, entrar en `#/login`: debe redirigir a `#/menu`.
5. Refrescar en una ruta privada con sesión activa: debe mantenerse.
6. Pulsar cerrar sesión: debe borrar la sesión y volver a `#/login`.
7. Intentar volver atrás a una ruta privada tras logout: debe redirigir de nuevo a `#/login`.
8. Probar credenciales incorrectas, campos vacíos y API apagada.
9. Intentar guardar como ruta pendiente una ruta inexistente: no debe usarse como destino tras el login.
10. Pasar `npm run lint`.

## Tercer trozo: registro real de usuarios

### Archivo y cambios

- `js/views/RegistroView.js`: conecta el formulario real de registro.
  - Reutiliza `validarCampoRegistro()` de `validacion.js` y `mostrarError()` de `ui.js`.
  - Valida en `blur`, `input` y `submit`.
  - Antes de crear el usuario, comprueba con `obtenerTodos('usuarios', ...)` si ya existe el mismo `usuario` o el mismo `email`.
  - Si existe un duplicado, muestra el error en su campo y no crea el usuario.
  - Si todo es válido, crea el usuario con `crear('usuarios', datosUsuario)` de `almacen.js`.
  - Solo envía `usuario`, `email`, `fechaNacimiento` y `condiciones`; las contraseñas se validan pero no se guardan.
  - Si la API falla, conserva los datos del formulario y muestra el error.
  - Tras crear la cuenta correctamente, navega a `#/login`.
- No se modifican `almacen.js`, `validacion.js`, `ui.js`, el router, la sesión ni el CSS.

### Fuera de este trozo

- No hay auto-login: después del registro se pasa por `#/login`.
- El menú completo con playlists, filtros y modal.
- El contenido definitivo de actividad, perfil y ayuda.

### Pruebas manuales del tercer trozo

1. Enviar el registro vacío y comprobar los errores de cada campo.
2. Probar email inválido, contraseña débil, contraseñas distintas, fecha futura y condiciones sin marcar.
3. Intentar registrar un usuario que ya existe: debe mostrar el error en el campo usuario.
4. Intentar registrar un correo que ya existe: debe mostrar el error en el campo email.
5. Registrar un usuario temporal válido:
   - comprobar que se crea con `POST /usuarios`;
   - comprobar que aparece en `GET /usuarios`;
   - comprobar que se persiste en `data/usuarios.json`;
   - comprobar que no se guarda contraseña;
   - comprobar que redirige a `#/login`;
   - iniciar sesión con ese usuario para verificar que registro y login encajan.
6. Probar con json-server apagado y comprobar que se muestra el error sin perder el formulario.
7. Borrar el usuario temporal de prueba de `data/usuarios.json` y verificar que el archivo vuelve a contener solo los usuarios originales.
8. Pasar `npm run lint`.

## Cuarto trozo: menú principal completo

### Archivo y cambios

- `js/views/MenuView.js`: monta el menú completo dentro de la SPA reutilizando `almacen.js`, `ui.js` y el CSS actual.
  - Pinta el saludo con el usuario de la sesión.
  - Mantiene el buscador global y la columna de “Acceso rápido” como contenido estático sin enlaces ni acciones.
  - Añade `#filtro-genero` para los selectores de género y orden.
  - Añade `#listado-musica` como cuadrícula de playlists.
  - Añade `<dialog id="modal-detalle">` con `#contenido-detalle`.
  - Carga géneros con `obtenerTodos('generosMusicales')` y los pinta con `pintarSelectGeneros()` y `pintarSelectOrden()`.
  - Carga playlists con `obtenerTodos('playlists')`, normaliza `generoTexto` y muestra como máximo 9 con `pintarListaPlaylists()`, usando la portada propia de cada playlist.
  - Filtro por género, orden y búsqueda lanzan peticiones HTTP reales con `URLSearchParams`: `generoId`, `_sort`, `_order` y `q`.
  - Usa un contador de solicitudes para que una respuesta antigua no sobrescriba una más reciente.
  - Abre el modal mediante delegación de eventos en `#listado-musica` usando `mostrarDetallesPlaylist()`, y lo cierra con su botón o pulsando fuera.
  - Controla carga, lista vacía y error con `mostrarEstadoCargando()`, `pintarListaPlaylists()` y `mostrarEstadoError()` de `ui.js`.
  - Sin listeners globales; después de cada `await` comprueba que la vista sigue montada.
- No se modifican `almacen.js`, `validacion.js`, `ui.js`, el router, la sesión, los layouts ni el CSS.

### Fuera de este trozo

- Reproducir canciones o playlists.
- Guardar playlists.
- Enlaces, botones o acciones dentro de “Acceso rápido”.
- Las vistas de actividad, perfil y ayuda.
- El backend, los JSON, el store global, la carpeta de componentes y el borrado de los HTML antiguos.

### Pruebas manuales del cuarto trozo

1. Pasar `npm run lint`.
2. Iniciar sesión y entrar en `#/menu`.
3. Comprobar que se muestran 9 tarjetas, con sus imágenes y géneros, en cuadrícula 3×3.
4. Filtrar por género y comprobar la petición con `generoId`.
5. Ordenar por likes, canciones y título y comprobar `_sort` y `_order`.
6. Buscar texto y comprobar la petición con `q`.
7. Probar una búsqueda sin resultados.
8. Abrir el modal en varias tarjetas y comprobar foto y datos.
9. Cerrar el modal con su botón y pulsando fuera.
10. Refrescar en `#/menu` y comprobar que la sesión y el layout se mantienen.
11. Probar con json-server apagado y comprobar el estado de error.
12. Revisar que no hay errores en consola ni peticiones duplicadas al entrar y salir.

## Quinto trozo: actividad, perfil, ayuda y accesos rápidos

### Archivos y cambios

- `js/views/ActividadView.js`:
  - Carga en paralelo `perfiles`, `canciones` y `playlists` con `obtenerTodos`.
  - Usa el usuario de la sesión en la barra “Tú hoy”.
  - Construye la línea temporal a partir de los estados de `perfiles`, excluyendo el perfil del usuario logueado si coincide.
  - Busca el título citado en canciones o playlists y muestra su portada y datos.
  - Deriva la etiqueta visual del estado (escuchando, guardada o reseña).
  - Si un perfil no trae `estado`, usa un estado y contenido por defecto sin romper la vista.
  - Gestiona carga y error con `ui.js` y comprueba que la vista siga montada tras los `await`.
- `js/views/PerfilView.js`:
  - Carga `perfiles`, `playlists` y `canciones`.
  - Obtiene el usuario de la sesión y busca su perfil por `@usuario`, con respaldo en los datos de sesión.
  - Rellena cabecera y estadísticas.
  - Filtra playlists por `creador` y pinta el panel de playlists del usuario.
  - Pinta “Escuchado recientemente” con los datos de `canciones`.
  - Mantiene “Artistas favoritos” y “Último resumen semanal” como bloques visuales estáticos.
  - Usa estados de carga y error de `ui.js`.
- `js/views/AyudaView.js`:
  - Carga las normas desde `assets/ayuda.txt` con `obtenerTexto` y mantiene un texto de respaldo.
  - Filtra las preguntas frecuentes al escribir en el buscador.
  - Actualiza el contador de caracteres con `actualizarContadorCaracteres`.
  - Valida el formulario con `validarCampoContacto` y `mostrarError`.
  - Guarda el borrador del contacto en `localStorage` con la clave `datosContacto` (`nombre`, `email`, `telefono`, `prefiereLlamada`, `motivo`, `mensaje`) y lo carga al montar aunque json-server esté apagado.
  - Envía el mensaje con `crear('mensajes', ...)`.
  - Si el envío va bien, muestra confirmación, resetea el formulario y limpia el borrador; si falla, conserva datos y borrador.
- `js/views/MenuView.js`:
  - Convierte las tarjetas de “Acceso rápido” en enlaces con `card--link`:
    - Amigos → `#/actividad`
    - Reproducciones recientes → `#/perfil`
    - Playlists guardadas → `#/perfil`
    - Actividad → `#/actividad`

No se modifican `almacen.js`, `validacion.js`, `ui.js`, el router, la sesión, los layouts ni el CSS.

### Fuera de este trozo

- Reproducir canciones o playlists.
- Guardar playlists.
- Las tarjetas y funcionalidades excluidas del menú.
- Persistencia en archivo de los mensajes enviados: se crean con `crear('mensajes', ...)` en json-server y no sobreviven a un reinicio del servidor; el borrador sí sobrevive porque está en `localStorage`.

### Pruebas manuales del quinto trozo

1. `npm run lint`.
2. Menú: comprobar que las cuatro tarjetas de “Acceso rápido” navegan a las rutas indicadas.
3. Actividad: comprobar perfiles, canciones, portadas, etiquetas, usuario de sesión y ausencia de errores si falta `estado`.
4. Perfil: comprobar nombre, handle, estadísticas, playlists del usuario y canciones recientes.
5. Ayuda: comprobar normas, buscador de preguntas y contador de caracteres.
6. Ayuda: escribir datos, recargar y comprobar que el formulario se rellena desde `localStorage`.
7. Ayuda: apagar json-server, recargar y comprobar que el borrador sigue disponible.
8. Ayuda: enviar con errores de validación y comprobar que no se envía nada.
9. Ayuda: enviar un mensaje válido, comprobar `POST /mensajes`, confirmación y limpieza del borrador.
10. Probar las tres vistas con json-server apagado.
11. Revisar que no hay errores en consola ni listeners duplicados al entrar y salir.

## Cierre posterior del proyecto

Antes de dar el proyecto por terminado:

- Terminar las vistas de actividad, perfil y ayuda.
- Revisar enlaces y botones muertos.
- Pasar ESLint.
- Borrar los HTML antiguos sustituidos por el shell.
- Actualizar la documentación con arranque, rutas y estructura.
