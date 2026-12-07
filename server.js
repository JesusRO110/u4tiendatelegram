// Pixel Store - backend Node.js (sin dependencias externas)
// Sirve la tienda en el puerto de la variable PORT (3000 en local)
// y manda la notificación a Telegram al confirmar una compra.
// El token y el chat van en variables de entorno:
//   TELEGRAM_TOKEN y TELEGRAM_CHAT_ID (nunca en el código ni en el .env del repo)

const http = require("http");
const fs = require("fs");
const path = require("path");

// Render asigna el puerto con la variable PORT; en local se usa 3000.
const PUERTO = process.env.PORT || 3000;
const PUBLICO = path.join(__dirname, "public");

// Carga el archivo .env (si existe) sin dependencias externas.
// Las variables que ya estén en la terminal tienen prioridad y no se pisan.
try {
  const lineasEnv = fs.readFileSync(path.join(__dirname, ".env"), "utf8").split(/\r?\n/);
  for (const linea of lineasEnv) {
    const limpia = linea.trim();
    if (!limpia || limpia.startsWith("#")) continue;
    const igual = limpia.indexOf("=");
    if (igual === -1) continue;
    const clave = limpia.slice(0, igual).trim();
    let valor = limpia.slice(igual + 1).trim();
    if ((valor.startsWith('"') && valor.endsWith('"')) || (valor.startsWith("'") && valor.endsWith("'"))) {
      valor = valor.slice(1, -1);
    }
    if (clave && !process.env[clave]) process.env[clave] = valor;
  }
} catch (e) {
  // Sin .env: se siguen usando las variables de la terminal, como antes.
}

// Envía el mensaje de la venta al bot de Telegram
async function notificarVenta(venta) {
  const token = process.env.TELEGRAM_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    throw new Error("Faltan TELEGRAM_TOKEN o TELEGRAM_CHAT_ID en las variables de entorno");
  }

  const lineas = venta.items
    .map((i) => `- ${i.nombre} x${i.cantidad} ($${(i.precio * i.cantidad).toFixed(2)} MXN)`)
    .join("\n");

  const mensaje = `🛒 Nueva venta registrada\n${lineas}\nTotal: $${venta.total.toFixed(2)} MXN`;

  const respuesta = await fetch(
    `https://api.telegram.org/bot${token}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: mensaje })
    }
  );

  const resultado = await respuesta.json();

  if (!respuesta.ok || !resultado.ok) {
    throw new Error(resultado.description || "Error al enviar mensaje");
  }
}

const TIPOS = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "application/javascript",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".json": "application/json"
};

const servidor = http.createServer((req, res) => {
  // API: confirmar compra simulada
  if (req.method === "POST" && req.url === "/api/confirmar-compra") {
    let cuerpo = "";
    req.on("data", (parte) => (cuerpo += parte));
    req.on("end", async () => {
      try {
        const venta = JSON.parse(cuerpo);
        if (!venta.items || venta.items.length === 0) {
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ ok: false, error: "El carrito está vacío" }));
          return;
        }
        console.log("Venta registrada:", JSON.stringify(venta));

        try {
          await notificarVenta(venta);
          console.log("Notificación de Telegram enviada");
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ ok: true, telegram: true }));
        } catch (e) {
          console.log("Falló la notificación de Telegram:", e.message);
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ ok: true, telegram: false, error: e.message }));
        }
      } catch (e) {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ ok: false, error: "Datos de la compra inválidos" }));
      }
    });
    return;
  }

  // Archivos estáticos de la tienda
  let ruta = req.url === "/" ? "/index.html" : req.url.split("?")[0];
  const archivo = path.join(PUBLICO, ruta);
  if (!archivo.startsWith(PUBLICO)) {
    res.writeHead(403);
    res.end("No permitido");
    return;
  }
  fs.readFile(archivo, (err, datos) => {
    if (err) {
      res.writeHead(404);
      res.end("No encontrado");
      return;
    }
    res.writeHead(200, { "Content-Type": TIPOS[path.extname(archivo)] || "application/octet-stream" });
    res.end(datos);
  });
});

servidor.listen(PUERTO, () => {
  console.log(`Pixel Store corriendo en el puerto ${PUERTO}`);
});
