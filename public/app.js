// Pixel Store - carrito, ofertas y compra simulada

const PRODUCTOS = [
  { id: 1, nombre: "The Legend of Zelda: Tears of the Kingdom", precio: 1299, categoria: "juego", imagen: "images/zelda-totk.webp", oferta: null },
  { id: 2, nombre: "Figura Link 25 cm", precio: 899, categoria: "figura", imagen: "images/figura-link.jpg", oferta: "15% de descuento" },
  { id: 3, nombre: "Control Pro Switch", precio: 1499, categoria: "accesorio", imagen: "images/control-pro.jpg", oferta: null },
  { id: 4, nombre: "Funko Pop Zelda", precio: 349, categoria: "figura", imagen: "images/funko-zelda.webp", oferta: "2x1 en figuras" },
  { id: 5, nombre: "Mario Kart 8 Deluxe", precio: 1199, categoria: "juego", imagen: "images/mario-kart-8.jpg", oferta: null },
  { id: 6, nombre: "Audífonos Gamer", precio: 799, categoria: "accesorio", imagen: "images/audifonos-gamer.jpg", oferta: null },
  { id: 7, nombre: "Figura Mario 20 cm", precio: 599, categoria: "figura", imagen: "images/figura-mario.jpg", oferta: "2x1 en figuras" },
  { id: 8, nombre: "Tarjeta eShop $500", precio: 500, categoria: "juego", imagen: "images/tarjeta-eshop.jpg", oferta: null }
];

const UMBRAL_MINIMO = 1500;      // oferta C: 10% si el subtotal con A y B llega a esto
const PORCENTAJE_MINIMO = 0.10;  // oferta C
const PORCENTAJE_LINK = 0.15;    // oferta A: 15% en la Figura Link (id 2)

let carrito = {}; // id -> cantidad

const formato = (n) => "$" + n.toFixed(2) + " MXN";

// ---- Catálogo ----
function mostrarCatalogo() {
  const lista = document.getElementById("lista-productos");
  lista.innerHTML = "";
  PRODUCTOS.forEach((p) => {
    const tarjeta = document.createElement("article");
    tarjeta.className = "tarjeta";
    const etiqueta = p.oferta ? `<span class="etiqueta">${p.oferta}</span>` : "";
    const precio = p.id === 2
      ? `<p class="precio"><span class="precio-tachado">${formato(p.precio)}</span> ${formato(p.precio * (1 - PORCENTAJE_LINK))}</p>`
      : `<p class="precio">${formato(p.precio)}</p>`;
    tarjeta.innerHTML = `
      <img src="${p.imagen}" alt="${p.nombre}">
      <div class="tarjeta-cuerpo">
        <h3>${p.nombre}</h3>
        ${etiqueta}
        ${precio}
        <button class="rainbow-hover" data-label="Agregar al carrito" data-id="${p.id}"><span class="sp">Agregar al carrito</span></button>
      </div>`;
    lista.appendChild(tarjeta);
  });
  lista.querySelectorAll(".rainbow-hover").forEach((b) =>
    b.addEventListener("click", () => agregarAlCarrito(Number(b.dataset.id)))
  );
}

// ---- Carrito ----
function agregarAlCarrito(id) {
  carrito[id] = (carrito[id] || 0) + 1;
  mostrarCarrito();
}

function cambiarCantidad(id, delta) {
  carrito[id] = (carrito[id] || 0) + delta;
  if (carrito[id] <= 0) delete carrito[id];
  mostrarCarrito();
}

function quitarDelCarrito(id) {
  delete carrito[id];
  mostrarCarrito();
}

// Calcula subtotal, los 3 descuentos y el total final
function calcularTotales() {
  let subtotal = 0;
  let descuentoLink = 0;   // oferta A
  let descuento2x1 = 0;    // oferta B

  Object.entries(carrito).forEach(([id, cantidad]) => {
    const p = PRODUCTOS.find((x) => x.id === Number(id));
    subtotal += p.precio * cantidad;
    if (p.id === 2) descuentoLink += p.precio * PORCENTAJE_LINK * cantidad;
    if (p.categoria === "figura") descuento2x1 += p.precio * Math.floor(cantidad / 2);
  });

  const baseMinimo = subtotal - descuentoLink - descuento2x1;
  const descuentoMinimo = baseMinimo >= UMBRAL_MINIMO ? baseMinimo * PORCENTAJE_MINIMO : 0; // oferta C
  const total = subtotal - descuentoLink - descuento2x1 - descuentoMinimo;

  return { subtotal, descuentoLink, descuento2x1, descuentoMinimo, total };
}

function mostrarCarrito() {
  const lista = document.getElementById("lista-carrito");
  const resumen = document.getElementById("resumen");
  const totalArticulos = Object.values(carrito).reduce((a, b) => a + b, 0);
  document.getElementById("contador-carrito").textContent = totalArticulos;

  if (totalArticulos === 0) {
    lista.innerHTML = "<p>Tu carrito está vacío. Agrega algo del catálogo.</p>";
    resumen.innerHTML = "";
    document.getElementById("boton-confirmar").disabled = true;
    return;
  }

  document.getElementById("boton-confirmar").disabled = false;
  lista.innerHTML = "";
  Object.entries(carrito).forEach(([id, cantidad]) => {
    const p = PRODUCTOS.find((x) => x.id === Number(id));
    const fila = document.createElement("div");
    fila.className = "item-carrito";
    fila.innerHTML = `
      <span class="nombre">${p.nombre}</span>
      <span class="controles-cantidad">
        <button data-accion="menos" data-id="${p.id}">-</button>
        <span>${cantidad}</span>
        <button data-accion="mas" data-id="${p.id}">+</button>
      </span>
      <span>${formato(p.precio * cantidad)}</span>
      <button class="boton-quitar" data-id="${p.id}">Quitar</button>`;
    lista.appendChild(fila);
  });
  lista.querySelectorAll("[data-accion]").forEach((b) =>
    b.addEventListener("click", () =>
      cambiarCantidad(Number(b.dataset.id), b.dataset.accion === "mas" ? 1 : -1))
  );
  lista.querySelectorAll(".boton-quitar").forEach((b) =>
    b.addEventListener("click", () => quitarDelCarrito(Number(b.dataset.id)))
  );

  const t = calcularTotales();
  let html = `<p><span>Subtotal</span><span>${formato(t.subtotal)}</span></p>`;
  if (t.descuentoLink > 0) html += `<p class="descuento"><span>15% Figura Link</span><span>-${formato(t.descuentoLink)}</span></p>`;
  if (t.descuento2x1 > 0) html += `<p class="descuento"><span>2x1 en figuras</span><span>-${formato(t.descuento2x1)}</span></p>`;
  if (t.descuentoMinimo > 0) html += `<p class="descuento"><span>10% por compra de $1,500 o más</span><span>-${formato(t.descuentoMinimo)}</span></p>`;
  html += `<p class="total-final"><span>Total final</span><span>${formato(t.total)}</span></p>`;
  resumen.innerHTML = html;
}

// ---- Compra simulada ----
async function confirmarCompra() {
  const mensaje = document.getElementById("mensaje-compra");
  const boton = document.getElementById("boton-confirmar");
  const t = calcularTotales();
  const items = Object.entries(carrito).map(([id, cantidad]) => {
    const p = PRODUCTOS.find((x) => x.id === Number(id));
    return { nombre: p.nombre, cantidad, precio: p.precio };
  });

  boton.disabled = true;
  mensaje.className = "mensaje-compra aviso";
  mensaje.textContent = "Confirmando tu compra...";

  try {
    const respuesta = await fetch("/api/confirmar-compra", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items, total: t.total })
    });
    const resultado = await respuesta.json();

    if (resultado.ok) {
      carrito = {};
      mostrarCarrito();
      if (resultado.telegram) {
        mensaje.className = "mensaje-compra exito";
        mensaje.textContent = "Compra confirmada. Te llegó la notificación a Telegram con tu pedido.";
      } else {
        mensaje.className = "mensaje-compra aviso";
        mensaje.textContent = "Compra confirmada, pero la notificación de Telegram falló: " + (resultado.error || "error desconocido") + ".";
      }
    } else {
      mensaje.className = "mensaje-compra error";
      mensaje.textContent = "No se pudo confirmar la compra: " + (resultado.error || "error desconocido") + ".";
      boton.disabled = false;
    }
  } catch (e) {
    mensaje.className = "mensaje-compra error";
    mensaje.textContent = "No se pudo conectar con el servidor. Revisa que esté corriendo.";
    boton.disabled = false;
  }
}

document.getElementById("boton-confirmar").addEventListener("click", confirmarCompra);

mostrarCatalogo();
mostrarCarrito();

// Efecto 3D del botón rainbow-hover (Uiverse.io by JkHuger):
// inclina el botón siguiendo el mouse con las variables --rx/--ry del CSS.
document.addEventListener("mousemove", (e) => {
  const b = e.target.closest ? e.target.closest(".rainbow-hover") : null;
  document.querySelectorAll(".rainbow-hover").forEach((x) => {
    if (x === b) {
      const r = x.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      x.style.setProperty("--rx", `${(-py * 10).toFixed(1)}deg`);
      x.style.setProperty("--ry", `${(px * 10).toFixed(1)}deg`);
    } else {
      x.style.setProperty("--rx", "0deg");
      x.style.setProperty("--ry", "0deg");
    }
  });
});
