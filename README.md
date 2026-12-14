# MateBeat-DWEC

## Backlog:

- [x] **Hito 1:** Maquetación base, listado dinámico de playlists desde datos en memoria y modal de detalle accesible (`<dialog>`).
- [x] **Hito 2:** Formularios de registro/edición y contacto con validación personalizada en tiempo real (`blur`, `input`, `submit`), gestión de errores accesibles (`aria-invalid`) y persistencia CRUD inicial.
- [x] **Hito 3:** Conexión con `json-server`, peticiones asíncronas con `fetch` y `async/await`, buscador y filtros desde servidor, inicio de sesión con `sessionStorage` y control de botones según sesión.
- [x] **Hito 4:** Conversión de MateBeat en una SPA vanilla con router por hash, vistas con POO, layouts reutilizables, rutas protegidas, registro y login reales, menú completo con filtros y modal, vistas de actividad/perfil/ayuda y persistencia del borrador de contacto en `localStorage`.

---

### Hito 1: 

#### Funcionalidades:

- **Listado de playlists:** En `js/ui.js` (`pintarListaPlaylists()`), recorremos el array de `playlists` de `datos.js` para ir creando cada tarjeta (`<article>`) desde cero, limpiando antes el contenedor para no duplicar elementos (aunque ahora mismo no sea necesario en esta función, a futuro cuando tenga que implementar el buscador, seguramente me servirá). Para mostrar el nombre del género en la etiqueta de cada tarjeta, uso la función `obtenerGenero()`, que lo encuentra a través del `generoId` de la playlist con el array de `generosMusicales`.

- **Mostrar detalles de cada playlist al clicar:** Al crear cada tarjeta en `pintarListaPlaylists()`, le asigno un `addEventListener('click')` que avisa a `main.js` con la playlist que ha sido pulsada. Desde ahí se llama a `mostrarDetallesPlaylist()`, que vacía el contenedor interior del `<dialog>`, monta toda su estructura HTML en memoria con `crearDetallesPlaylist()` (título, botón de cerrar, género, creador, duración, likes, descripción y la lista de canciones iniciales) y abre un "popup" con `modal.showModal()`.

#### Mapa de pantallas:

En el Hito 1 existían varias páginas HTML separadas. Durante el Hito 4 se unificaron en una SPA con un único `index.html`; las rutas actuales están en la tabla del Hito 4.

- Bienvenida
- Registro
- Inicio de sesión
- Menú principal
- Actividad
- Perfil
- Ayuda

---

### Hito 2:

#### Mapa de validaciones:

**1. Formulario de registro y edición (`registro.html`)**

| Campo | ¿Obligatorio? | Qué se comprueba | Cuándo se valida |
| :--- | :--- | :--- | :--- |
| **Usuario** (`registro-usuario`) | Sí | Que no esté vacío (quitando espacios), que tenga entre 3 y 20 caracteres, sin espacios y solo letras, números o guion bajo (`_`). También que no exista ya otro usuario con ese nombre en `localStorage` (salvo si se está editando ese mismo usuario). | Al salir del campo (`blur`), al escribir si ya se ha tocado (`input`) y al enviar (`submit`). |
| **Correo electrónico** (`registro-email`) | Sí | Que no esté vacío, que tenga formato válido (`usuario@dominio.com`) y que no esté ya registrado por otro usuario. | Al salir del campo (`blur`), al escribir si ya se ha tocado (`input`) y al enviar (`submit`). |
| **Contraseña** (`registro-password`) | Sí (al crear) / Opcional (al editar) | Al registrar un usuario nuevo es obligatoria. Al editar, si se deja en blanco se mantiene la contraseña anterior; si se escribe una nueva, tiene que tener mínimo 8 caracteres, al menos una mayúscula, una minúscula y un número. | Al salir del campo (`blur`), al escribir si ya se ha tocado (`input`) y al enviar (`submit`). |
| **Fecha de nacimiento** (`registro-fecha`) | Sí | Que no esté vacía, que no sea una fecha futura y que el usuario sea mayor de edad (mínimo 18 años). | Al salir del campo (`blur`), al cambiar la fecha (`input`) y al enviar (`submit`). |
| **Aceptar condiciones** (`registro-condiciones`) | Sí | Que la casilla esté marcada. | Al cambiar su estado (`change` / `input`) y al enviar (`submit`). |

**2. Formulario de contacto (`ayuda.html`)**

| Campo | ¿Obligatorio? | Qué se comprueba | Cuándo se valida |
| :--- | :--- | :--- | :--- |
| **Nombre** (`contacto-nombre`) | Sí | Que no esté vacío (quitando espacios) y que tenga entre 3 y 40 caracteres. | Al salir del campo (`blur`), al escribir si ya se ha tocado (`input`) y al enviar (`submit`). |
| **Correo electrónico** (`contacto-email`) | Sí | Que no esté vacío y que tenga formato de correo válido (`usuario@dominio.com`). | Al salir del campo (`blur`), al escribir si ya se ha tocado (`input`) y al enviar (`submit`). |
| **Teléfono** (`contacto-telefono`) | Depende | Es opcional por defecto, pero pasa a ser obligatorio si está marcada la casilla de llamada. Si se escribe algo, tiene que tener 9 dígitos empezando por 6, 7, 8 o 9. | Al salir del campo (`blur`), al escribir (`input`), al marcar/desmarcar la casilla de llamada (`change`) y al enviar (`submit`). |
| **Prefiero que me llaméis** (`contacto-llamar`) | No | Casilla que activa o desactiva si el teléfono es obligatorio. | Al cambiar su estado (`change`), vuelve a comprobar el campo del teléfono al momento. |
| **Motivo** (`contacto-motivo`) | Sí | Que se haya elegido una opción válida de la lista desplegable. | Al salir del campo (`blur`), al cambiar opción (`input`) y al enviar (`submit`). |
| **Mensaje** (`contacto-mensaje`) | Sí | Que no esté vacío y que tenga entre 15 y 300 caracteres. También lleva un contador dinámico (`0 / 300`). | Al salir del campo (`blur`), al escribir (`input`, actualizando el contador) y al enviar (`submit`). |

#### Qué he hecho:

- **Páginas HTML (`registro.html`, `usuarios.html`, `ayuda.html` y `mensajes.html`):** He preparado los dos formularios desactivando los avisos por defecto del navegador para mostrar los míos propios debajo de cada campo, junto con el contador de caracteres en el mensaje. Además, he creado las páginas `usuarios.html` y `mensajes.html` para poder consultar todo lo que se va guardando.
- **Guardar datos (`almacen.js`):** He creado las funciones necesarias para guardar, buscar, modificar y borrar tanto usuarios como mensajes en el navegador (`localStorage`), de modo que los datos no se pierdan al recargar la página.
- **Comprobaciones (`validacion.js`):** He añadido todas las reglas para revisar los datos antes de guardarlos (que no se repitan usuarios o correos, que se cumpla la edad mínima y que el teléfono solo sea obligatorio si se marca la casilla de llamada), devolviendo el texto del aviso si algo está mal.
- **Cambios en pantalla (`ui.js`):** He creado las funciones que muestran y quitan los mensajes de error en rojo, rellenan los campos automáticamente cuando vas a editar un usuario, actualizan el contador de letras del mensaje y dibujan las tarjetas en las listas de usuarios y mensajes enviados.
- **Funcionamiento y botones (`main.js`):** He conectado los formularios para que revisen los campos mientras escribes o al salir de ellos, lleven el cursor al primer fallo si intentas enviar algo mal, guarden los datos, te lleven a la página de la lista y permitan editar o borrar cada elemento desde sus botones.
- **Diseño (`styles.css`):** He dado estilo a los avisos de error, a los bordes de los campos incorrectos y a las tarjetas de usuarios y mensajes para que encajen con el aspecto de MateBeat.

#### Qué falta:

- No he añadido las cookies para recordar datos en el formulario de contacto porque todavía no lo hemos visto en clase en profundidad y no me da tiempo a mirarlo por mi cuenta antes de la entrega.

---

### Hito 3:

#### 1. Cargar datos de forma asíncrona frente a tenerlos en el código
En los hitos anteriores los datos estaban en `datos.js` o en `localStorage`, así que cada navegador tenía sus propios datos sueltos. Al pasarlos a `json-server` (`db.json`), todos los datos están en un mismo sitio, no se pierden al limpiar el navegador y es el propio servidor el que filtra por género o busca texto sin tener que hacerlo todo a mano en JavaScript.

La parte mala es que los datos ya no están al instante y el servidor puede tardar o estar apagado. Por eso he tenido que cambiar varias cosas:

- Pasar las funciones de `almacen.js` y `main.js` a `async`/`await` con `try...catch` para esperar a que el servidor responda sin bloquear la pantalla.
- Poner textos de carga (`"Cargando playlists..."`) y mensajes de error en la propia página si `json-server` no está encendido, en lugar de usar `alert()`.

#### 2. Por qué `fetch` con `async/await` y no `XMLHttpRequest` o `.then()`
No he usado `XMLHttpRequest` porque es mucho más antiguo, largo de escribir y va con eventos (`onload`, `onerror`) según hemos sido informados en clase muy tediosos. Y entre usar `fetch` con `.then()` o con `async/await`, me quedo con `async/await` porque se lee de arriba abajo como el código normal, es mucho más claro cuando hay que hacer una petición detrás de otra (como comprobar si un usuario existe antes de registrarlo) y los errores se controlan en un único `try...catch`.

Por ejemplo, en `almacen.js` pido los datos filtrados así:

```javascript
export async function obtenerTodos(recurso, parametros = new URLSearchParams()) {
    const query = parametros.toString();
    const url = query !== "" ? `${URL_BASE}/${recurso}?${query}` : `${URL_BASE}/${recurso}`;

    const respuesta = await fetch(url);
    if (!respuesta.ok) {
        throw new Error(`Error al obtener ${recurso}:${respuesta.status}`);
    }
    return await respuesta.json();
}
```

#### 3. Qué protege y qué no mi inicio de sesión simulado
El login de `inicioSesion.html` comprueba que el usuario y el correo existan en `json-server` y guarda ese usuario en `sessionStorage`. Con esto consigo personalizar la cabecera con el nombre del usuario, cerrar sesión sin recargar la página y ocultar los botones de crear, editar o borrar en `usuarios.html` y `mensajes.html` si nadie ha iniciado sesión.

Pero esto solo oculta botones en pantalla, no protege los datos de verdad. Si alguien abre la consola del navegador puede cambiar `sessionStorage` a mano o mandar una petición `DELETE` directa a `http://localhost:3000/usuarios/1` y `json-server` lo borrará igualmente. En una web real haría falta:
- Comprobar usuario y contraseña en el servidor (guardando la contraseña encriptada con hash, nunca en texto plano ni en el navegador).
- Que el servidor devuelva un token o una cookie segura al iniciar sesión.
- Que el servidor compruebe ese token antes de dejar crear, editar o borrar nada en la base de datos.

#### 4. Una petición real de mi app frente a un fichero de texto
Cuando inicio sesión o busco en `menuPrincipal.html`, mi código hace una petición HTTP real al servidor:

- **En la URL:** `GET http://localhost:3000/usuarios?usuario=emm4&email=emma%40matebeat.com`. Aquí van la dirección del servidor, la tabla (`/usuarios`) y los filtros de búsqueda detrás del `?`.
- **En el cuerpo (*body*):** Nada, porque en las peticiones `GET` no se envía cuerpo. Cuando hago un `POST` para registrar un usuario nuevo, en el cuerpo va el objeto convertido a JSON (`{"usuario": "emm4", "email": "emma@matebeat.com", ...}`)
- **En la respuesta:** El servidor devuelve un estado `200 OK` y un array en formato JSON (`[{"id": "1", "usuario": "emm4", ...}]`, o `[]` si no encuentra nada).

La diferencia frente a leer un fichero de texto es que con un fichero de texto te lo tienes que descargar entero y partir las líneas y las comas a mano con un `.split)()`, mientras que con la API en JSON le pides al servidor justo lo que necesitas por la URL y con `respuesta.json()` ya tienes directamente un array de objetos listo para recorrer.

---

### Hito 4:

#### Funcionalidades:

- **SPA vanilla con router por hash:** toda la aplicación se carga desde un único `index.html` y la navegación cambia la vista sin recargar el documento.
- **Router como clase:** `Router` encapsula la tabla de rutas, el layout activo, la vista actual y la comprobación de `requiresAuth`.
- **Vistas con herencia:** todas las vistas heredan de `View` y comparten el ciclo `mount()` / `unmount()`.
- **Layouts reutilizables:** `PublicLayout` para bienvenida, login y registro; `AppLayout` con sidebar para menú, actividad, perfil y ayuda. Si dos rutas comparten layout, el router no lo repinta.
- **Sesión y rutas protegidas:** login real contra json-server, sesión en `sessionStorage` con `usuarioActivo`, cierre de sesión, redirección a `#/login` y recuperación de la ruta privada pendiente tras iniciar sesión.
- **Registro real:** creación de usuarios con validación, comprobación previa de usuario y correo duplicados y persistencia en `data/usuarios.json`.
- **Menú completo:** 9 playlists en cuadrícula 3×3, imágenes propias, filtros por género, orden, búsqueda con `URLSearchParams`, control de peticiones obsoletas y modal de detalle.
- **Actividad, perfil y ayuda:** vistas conectadas a `perfiles`, `canciones` y `playlists`; perfil personalizado con la sesión; normas, buscador de FAQ y formulario de contacto con borrador persistente en `localStorage`.
- **Datos separados:** los JSON viven en `data/` y `data/index.js` los sirve con json-server programático, incluyendo la persistencia de usuarios.

#### Cómo funciona la SPA:

La aplicación arranca desde `index.html`, que solo contiene el contenedor `#app` y carga `js/app.js` como módulo. En `app.js` se define la tabla de rutas y se crea la instancia de `Router`.

El router lee el hash de la URL, por ejemplo `#/perfil`, busca la ruta correspondiente y comprueba si necesita sesión (`requiresAuth`). Si no hay sesión, guarda la ruta solicitada como pendiente y redirige a `#/login`. Si la ruta es válida, elige su layout, desmonta la vista anterior con `unmount()`, monta la nueva con `mount()` y actualiza el enlace activo del sidebar. Cuando dos rutas seguidas usan el mismo layout, el router conserva el sidebar y solo cambia el contenido interior.

Las vistas heredan de `js/views/View.js`. La clase base define `mount(container)` y `unmount()`; cada vista concreta pinta su HTML y engancha sus eventos dentro de `mount()`. Al salir, el router llama a `unmount()` y se limpia el contenido y los listeners asociados al DOM de la vista.

Los datos se piden a json-server mediante `js/almacen.js` (`obtenerTodos`, `obtenerPorId`, `crear`, `actualizar`, `borrar` y `obtenerTexto`). Los filtros del menú generan peticiones reales con `URLSearchParams` (`q`, `generoId`, `_sort`, `_order`). La sesión se gestiona en `js/session.js` usando `sessionStorage`, y el borrador del formulario de contacto se guarda en `localStorage` con la clave `datosContacto`.

#### Mapa de rutas:

| Ruta | Vista | Layout | Acceso | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `#/` | `BienvenidaView` | `PublicLayout` | Público | Pantalla de bienvenida con accesos a registro e inicio de sesión. |
| `#/login` | `LoginView` | `PublicLayout` | Público | Inicio de sesión con usuario y correo. Si ya hay sesión, redirige a `#/menu`. |
| `#/registro` | `RegistroView` | `PublicLayout` | Público | Registro de usuario con validación y comprobación de duplicados. |
| `#/menu` | `MenuView` | `AppLayout` | Privado | Menú principal con playlists, filtros, orden, búsqueda y modal de detalle. |
| `#/actividad` | `ActividadView` | `AppLayout` | Privado | Actividad reciente de los perfiles del círculo. |
| `#/perfil` | `PerfilView` | `AppLayout` | Privado | Perfil del usuario, playlists propias y canciones recientes. |
| `#/ayuda` | `AyudaView` | `AppLayout` | Privado | Normas, preguntas frecuentes y formulario de contacto. |
| Ruta inexistente | `NotFoundView` | `PublicLayout` | Público | Página no encontrada con enlace de vuelta a `#/`. |

#### Qué he hecho:

- **Shell y router:** sustituí las páginas HTML independientes por `index.html`, `js/app.js` y `js/router.js`, con navegación por hash, ruta 404 y reutilización de layouts.
- **Vistas y POO:** creé `js/views/View.js` como clase base y una vista por ruta; el router trabaja con ellas de forma polimórfica mediante `mount()` y `unmount()`.
- **Layouts:** separé `PublicLayout` y `AppLayout`; el sidebar y el bloque de sesión se mantienen al cambiar entre vistas privadas.
- **Sesión y seguridad básica:** añadí `js/session.js`, guardas `requiresAuth`, login real, logout, ruta pendiente tras login y redirección de `#/login` a `#/menu` si ya hay sesión.
- **Registro:** conecté `RegistroView` con `validarCampoRegistro()`, `mostrarError()`, `obtenerTodos()` y `crear()`, incluyendo la detección de usuario o correo duplicado.
- **Menú:** migré la lógica de playlists, filtros, búsqueda, orden y modal a `MenuView`, con contador de peticiones para evitar respuestas obsoletas y 9 tarjetas con imágenes propias.
- **Actividad, perfil y ayuda:** conecté las tres vistas a los datos de `data/`, personalicé el perfil con la sesión y añadí el borrador `datosContacto` en `localStorage`.
- **Limpieza:** eliminé los HTML antiguos de `html/`, retiré el `main.js` obsoleto y dejé en `js/ui.js` solo las funciones que usa la SPA.

#### Qué falta:

- Reproducir canciones o playlists y guardar playlists.
- Persistencia en archivo de los mensajes de contacto enviados; actualmente se crean en json-server y se pierden al reiniciar el servidor, aunque el borrador del formulario sí permanece en `localStorage`.
- Autenticación real con contraseña cifrada y token de sesión en servidor.