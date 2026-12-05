# Café Origen — Proyecto final

Sitio web para una cafetería de especialidad y repostería artesanal. Se tomó como referencia la organización y los recursos técnicos del proyecto Nebula Vinyl, adaptando el contenido y las funciones a Café Origen.

## Requisitos
- Node.js (versión LTS recomendada).
- Conexión a internet para cargar Vue 3 desde CDN y las fotografías externas.

## Cómo ejecutar en Visual Studio Code
1. Extrae el ZIP y abre la carpeta `CafeOrigen_ProyectoFinal` en Visual Studio Code.
2. Abre Terminal → Nueva terminal.
3. Ejecuta `npm install`.
4. Cuando termine, ejecuta `npm start` (en Windows PowerShell también puedes usar `npm.cmd start`).
5. Abre `http://localhost:3000`.

## Páginas
- `index.html`: inicio, presentación, características, audio opcional y sello Canvas.
- `menu.html`: catálogo Vue 3, búsqueda y filtros por categoría.
- `nosotros.html`: historia y valores de Café Origen.
- `contacto.html`: formulario validado y enviado a Express.

## Funciones principales
- Servidor Node.js con Express y archivos estáticos.
- API `GET /api/menu` para entregar los ocho productos del menú.
- Vue 3 para búsqueda y filtrado reactivo del catálogo.
- Carrito compartido entre páginas, guardado en `localStorage`, con controles de cantidad y opción de quitar productos.
- Confirmación de pedido mediante `POST /api/pedidos`. Es una compra de demostración: no solicita tarjeta ni cobra dinero real.
- Formulario de contacto con validación en el navegador y en el servidor mediante `POST /api/contacto`.
- Consultas de prueba `GET /api/pedidos` y `GET /api/mensajes` mientras el servidor permanezca encendido.
- Navegación adaptable a móviles y diseño responsive.

## Rutas para probar
- `http://localhost:3000/api/menu`
- `http://localhost:3000/api/pedidos`
- `http://localhost:3000/api/mensajes`

## Notas
- Los pedidos y mensajes se almacenan en memoria mientras el servidor está encendido; se reinician al apagarlo.
- El carrito del navegador sí permanece guardado mediante `localStorage`.
- No se incluye pasarela de pago ni cobro real.
- No subas `node_modules/` al repositorio.
