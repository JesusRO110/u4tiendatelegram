# Pixel Store — Tienda web de videojuegos y coleccionables

Tienda ficticia para el Proyecto Integrador de Aplicaciones Web. Catálogo con
8 productos, carrito funcional, 3 ofertas que sí cambian los totales y compra
simulada con notificación a Telegram desde el backend Node.js.

## Qué trae

- `public/index.html` — estructura: encabezado, navegación, presentación,
  catálogo, ofertas, carrito y pie de página.
- `public/styles.css` — estilos propios, diseño adaptable a móvil y animación
  CSS (aparición de tarjetas y botones).
- `public/app.js` — carrito: agregar, cambiar cantidades, quitar, subtotales
  y total sin recargar. Aplica las 3 ofertas y muestra cada descuento.
- `server.js` — backend Node.js sin dependencias externas. Sirve la tienda
  en `http://localhost:3000` y al confirmar una compra manda el mensaje a
  Telegram con los productos, cantidades y total final.

## Las 3 ofertas

1. **15% en la Figura Link** — descuento directo en ese producto.
2. **2x1 en figuras coleccionables** — por cada 2 figuras iguales, la segunda
   va gratis (Link, Funko Zelda y Mario).
3. **10% en compras de $1,500 o más** — se calcula sobre el subtotal ya con
   las otras dos ofertas aplicadas.

El carrito muestra subtotal, cada descuento por separado y total final.

## Cómo se corre

No hay dependencias que instalar. Solo se necesita Node.js 18 o más.

```bash
node server.js
```

Y se abre `http://localhost:3000` en el navegador.

## Telegram (notificación de la compra)

1. Habla con @BotFather en Telegram, crea un bot y copia el token.
2. Abre una conversación con tu bot y mándale cualquier mensaje.
3. Copia `.env.example` como `.env` y pon tu token y tu chat ID:
   `TELEGRAM_TOKEN` y `TELEGRAM_CHAT_ID`. El servidor carga el `.env`
   solo al arrancar, así que ya no hay que poner las variables en la
   terminal.
4. Corre el servidor:
   ```bash
   node server.js
   ```
5. Haz una compra en la tienda y confirma: el mensaje llega al chat de
   Telegram con los productos, las cantidades y el total final.

Si el token o el chat no están puestos, o Telegram no responde, la compra
igual se confirma y la página avisa que la notificación falló y por qué.
El `.env` con las credenciales reales nunca se sube al repositorio.

## Capturas

Las capturas de la práctica están en la carpeta `capturas/`.
