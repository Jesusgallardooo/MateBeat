# Decisiones de diseño · MateBeat

## Cambios pedidos y decisiones tomadas durante la práctica

- **SPA vanilla con router por hash y json-server.** Pedí convertir el proyecto en una SPA sin usar frameworks. Elegí JavaScript puro con rutas `#/...` porque no necesita configuración extra en el servidor y mantiene json-server como API. Decidí limitar el MVP a 7 vistas: bienvenida, login, registro, menú, actividad, perfil y ayuda. Dejé fuera `usuarios`, `mensajes` y `componentes` porque eran páginas auxiliares y no formaban parte del MVP.

- **Router como clase y vistas con herencia.** En mi primera propuesta el router y las vistas eran más genéricos. Pedí que el router fuera una clase y que todas las vistas heredaran de una clase base `View`. Después ajusté el diseño para que `View` tuviera solo `mount()` y `unmount()`, sin métodos extra, porque así el ciclo de vida queda más claro y cada vista decide cómo pinta y cómo limpia.

- **Tabla de rutas en `app.js`.** Propuse separar las rutas en `routes.js`, pero decidí dejarlas directamente en `app.js` con una propiedad `requiresAuth` en cada ruta. Así el arranque de la SPA queda concentrado en un archivo y las guardas se pueden implementar después sin cambiar la estructura.

- **Reutilización de layouts.** Pedí que si dos rutas seguidas comparten layout, el router no lo vuelva a pintar. Por eso el sidebar se conserva al pasar de `#/menu` a `#/actividad`, `#/perfil` o `#/ayuda`; solo se desmonta la vista anterior, se monta la nueva y se actualiza el enlace activo. El layout solo se repinta al cambiar entre público y privado.

- **Menú con 9 playlists, imágenes propias y sin scroll.** En el diseño inicial el contenedor podía mostrar más playlists y tenía scrollbar. Pedí que quedara en una cuadrícula 3×3 con exactamente 9 tarjetas y sin scroll. También decidí guardar la URL de la imagen dentro de cada playlist en `data/playlist.json` para que cada tarjeta y el modal lean siempre `playlist.imagen` y la foto viaje con la playlist al filtrar u ordenar. Los géneros se cargan desde `data/generos.json`, no desde las playlists.

- **Sesión con `sessionStorage`.** Al principio pensé en guardar solo `id` y `usuario` en `localStorage` para mantener la sesión al cerrar el navegador. Al revisar el Hito 3 vi que ya usaba `sessionStorage` con la clave `usuarioActivo`, así que decidí mantener exactamente ese mecanismo para no romper la compatibilidad.

- **Ruta pendiente después del login.** Pedí que si se intenta entrar en una ruta privada sin sesión se guarde esa ruta y se recupere después de iniciar sesión. Solo se acepta como ruta pendiente una ruta que exista en la tabla de rutas. Si el usuario ya tiene sesión y entra en `#/login`, se redirige a `#/menu`.

- **Registro real con comprobación de duplicados.** Decidí implementar el registro real reutilizando `validarCampoRegistro()` y `mostrarError()`. Antes de crear el usuario se consulta con `obtenerTodos('usuarios', ...)` si ya existe el mismo usuario o el mismo correo; si existe, el error se muestra en el campo correspondiente y no se guarda nada. Las contraseñas se validan, pero no se guardan, igual que en el Hito 2.

- **Borrador del contacto en `localStorage`.** Pedí que el formulario de ayuda recordara los datos aunque se recargara la página o se reiniciara json-server. Decidí guardar el borrador en `localStorage` con la clave `datosContacto` en los eventos `input` y `change`, cargarlo al montar `AyudaView` y borrarlo solo cuando el envío con `crear('mensajes', ...)` termina correctamente. Si falla la validación o la red, el borrador se conserva.

- **Acceso rápido del menú.** Pedí que las tarjetas de acceso rápido llevaran a las vistas correspondientes de la SPA. Las conecté a `#/actividad` y `#/perfil` y dejé fuera las funcionalidades que no forman parte de este hito.

- **Datos en `data/` sin `db.json` en la raíz.** Decidí separar los datos en archivos JSON dentro de `data/` y usar `data/index.js` con json-server programático para servirlos todos y persistir los usuarios en `data/usuarios.json`, sin crear un `db.json` en la raíz.

## Uso de clases y POO en la SPA

### `Router` (`js/router.js`)

`Router` es una clase que encapsula todo el estado de la navegación: la tabla de rutas, el contenedor raíz, la vista actual, el layout actual y el nombre del layout activo. Sus métodos principales son `start()`, `destroy()`, `getPath()` y `handleRoute()`.

La clase se encarga de escuchar el evento `hashchange`, resolver la ruta, comprobar `requiresAuth`, guardar la ruta pendiente si no hay sesión, redirigir a `#/login` o `#/menu` cuando corresponde, decidir si debe repintar el layout o reutilizarlo y desmontar/montar la vista. Al estar encapsulado en una clase, `app.js` solo crea una instancia con la configuración y llama a `start()`, sin repartir la lógica de navegación por todo el código.

### `View` y las vistas (`js/views/`)

`View` es la clase base de todas las vistas y define únicamente dos métodos: `mount(container)` y `unmount()`. `mount()` guarda el contenedor y sirve para que cada subclase pinte su contenido y enganche sus eventos; `unmount()` limpia el contenido del contenedor y suelta la referencia.

Cada vista concreta (`BienvenidaView`, `LoginView`, `RegistroView`, `MenuView`, `ActividadView`, `PerfilView`, `AyudaView` y `NotFoundView`) hereda de `View` y sobrescribe `mount()`. El router no conoce los detalles de cada pantalla: recibe la clase de la ruta, crea una instancia y llama a `mount()` o `unmount()`. Eso es polimorfismo: todas las vistas responden al mismo contrato y el router puede tratarlas de forma uniforme.

Los layouts (`PublicLayout` y `AppLayout`) se mantuvieron como funciones que devuelven el contenedor interior y la función que actualiza el enlace activo. No necesitaban estado propio ni herencia, así que no los convertí en clases para no complicar el diseño.
