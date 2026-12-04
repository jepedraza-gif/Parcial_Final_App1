const api = "http://127.0.0.1:";
const pedidosUrl = api + "8004/pedidos";
const mesasUrl = api + "8002/mesas";
const token = sessionStorage.getItem("token");
const porId = (id) => document.getElementById(id);
const moneda = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
});
const borrador = new Map();
let mesas = [];
let productos = [];
let pedidoSeleccionado = null;

async function solicitar(url, metodo = "GET", datos) {
  const headers = { Authorization: "Bearer " + token };
  if (datos) headers["Content-Type"] = "application/json";
  const respuesta = await fetch(url, {
    method: metodo,
    headers,
    body: JSON.stringify(datos),
  });
  if (respuesta.status === 401) {
    sessionStorage.clear();
    location.replace("index.html");
    throw new Error("La sesión terminó.");
  }
  if (!respuesta.ok) {
    const error = await respuesta.json().catch(() => ({}));
    throw new Error(
      error.error || "Error en la solicitud (" + respuesta.status + ").",
    );
  }
  return respuesta.json();
}

// Esperar la respuesta antes de permitir otro cambio sobre el mismo pedido.
async function ejecutar(accion) {
  const pagina = document.querySelector("main");
  if (pagina.inert) return;
  pagina.inert = true;
  porId("mensajePedidos").textContent = "";
  try {
    await accion();
  } catch (error) {
    porId("mensajePedidos").textContent = error.message;
  } finally {
    pagina.inert = false;
  }
}

function cantidadValida(valor) {
  const cantidad = Number(valor);
  if (!Number.isSafeInteger(cantidad) || cantidad < 1) {
    throw new Error("La cantidad debe ser un entero mayor o igual a uno.");
  }
  return cantidad;
}

function lineaProducto(selector, campoCantidad) {
  const producto = productos.find((p) => String(p.id) === selector.value);
  if (!producto) throw new Error("Selecciona un producto del menú.");
  return {
    producto_id: producto.id,
    nombre_producto: producto.nombre,
    precio_unitario: Number(producto.precio),
    cantidad: cantidadValida(campoCantidad.value),
  };
}

function mensajeTabla(cuerpo, columnas, texto) {
  const celda = cuerpo.insertRow().insertCell();
  celda.colSpan = columnas;
  celda.textContent = texto;
}

function boton(texto, accion) {
  const elemento = document.createElement("button");
  elemento.type = "button";
  elemento.textContent = texto;
  elemento.addEventListener("click", () => ejecutar(accion));
  return elemento;
}

function actualizarTotales() {
  let cantidad = 0;
  let centavos = 0;
  for (const linea of borrador.values()) {
    cantidad += linea.cantidad;
    centavos += Math.round(linea.precio_unitario * 100) * linea.cantidad;
  }
  porId("cantidadTotalNuevoPedido").value = cantidad;
  porId("subtotalNuevoPedido").value = moneda.format(centavos / 100);
  porId("totalNuevoPedido").value = moneda.format(centavos / 100);
  porId("crearPedidoBtn").disabled = !cantidad || !porId("mesaPedido").value;
}

function mostrarBorrador() {
  const cuerpo = porId("productosPedidoTabla").tBodies[0];
  cuerpo.replaceChildren();
  if (!borrador.size) mensajeTabla(cuerpo, 5, "Aún no has agregado productos.");
  for (const linea of borrador.values()) {
    const fila = porId("filaProductoPedido").content.cloneNode(true);
    fila.querySelector(".nombre-producto").textContent = linea.nombre_producto;
    fila.querySelector(".precio-unitario").textContent = moneda.format(
      linea.precio_unitario,
    );
    const subtotal = fila.querySelector(".subtotal-producto");
    subtotal.textContent = moneda.format(
      linea.cantidad * linea.precio_unitario,
    );
    const campo = fila.querySelector("input");
    campo.value = linea.cantidad;
    campo.addEventListener("input", () => {
      if (!campo.checkValidity()) return;
      linea.cantidad = Number(campo.value);
      subtotal.textContent = moneda.format(
        linea.cantidad * linea.precio_unitario,
      );
      actualizarTotales();
    });
    fila.querySelector("button").addEventListener("click", () => {
      borrador.delete(linea.producto_id);
      mostrarBorrador();
    });
    cuerpo.append(fila);
  }
  actualizarTotales();
}

function cargarSelector(selector, opciones, textoInicial) {
  const anterior = selector.value;
  selector.replaceChildren(new Option(textoInicial, ""));
  for (const [id, nombre] of opciones) selector.add(new Option(nombre, id));
  selector.value = anterior;
  if (selector.selectedIndex < 0) selector.selectedIndex = 0;
}

async function cargarMesas() {
  mesas = await solicitar(mesasUrl);
  const opciones = mesas
    .filter((mesa) => mesa.estado !== "disponible")
    .map((mesa) => [mesa.id, mesa.numero + " (" + mesa.estado + ")"]);
  cargarSelector(porId("mesaPedido"), opciones, "Selecciona una mesa");
  actualizarTotales();
}

async function listarPedidos() {
  const estado = porId("buscarEstado").value;
  const pedidos = await solicitar(
    estado ? pedidosUrl + "/estado/" + estado : pedidosUrl,
  );
  const cuerpo = porId("pedidosTabla").tBodies[0];
  cuerpo.replaceChildren();
  if (!pedidos.length) mensajeTabla(cuerpo, 6, "Sin pedidos para mostrar.");
  for (const pedido of pedidos) {
    const fila = cuerpo.insertRow();
    const mesa = mesas.find((m) => Number(m.id) === Number(pedido.mesa_id));
    for (const valor of [
      pedido.id,
      mesa?.numero ?? pedido.mesa_id,
      pedido.estado.replaceAll("_", " "),
      pedido.cantidad_total,
      moneda.format(pedido.total),
    ]) {
      fila.insertCell().textContent = valor;
    }
    fila.insertCell().append(
      boton("Ver detalle", async () => {
        await mostrarDetalle(pedido.id);
        porId("detallePedidoCard").scrollIntoView({ block: "start" });
      }),
    );
  }
}

async function mostrarDetalle(id) {
  const pedido = await solicitar(pedidosUrl + "/" + id + "/detalles");
  pedidoSeleccionado = pedido.id;
  porId("pedidoId").value = pedido.id;
  porId("estadoPedido").value = pedido.estado;
  porId("resumenDetalle").textContent =
    "Pedido " +
    pedido.id +
    " · " +
    pedido.cantidad_total +
    " unidades · Subtotal " +
    moneda.format(pedido.subtotal) +
    " · Total " +
    moneda.format(pedido.total);
  document.forms.agregarDetalleForm.hidden = false;
  const cuerpo = porId("detallesPedidoTabla").tBodies[0];
  cuerpo.replaceChildren();
  for (const detalle of pedido.detalles) {
    const fila = cuerpo.insertRow();
    fila.insertCell().textContent = detalle.nombre_producto;
    const cantidad = document.createElement("input");
    cantidad.type = "number";
    cantidad.min = "1";
    cantidad.step = "1";
    cantidad.value = detalle.cantidad;
    cantidad.setAttribute(
      "aria-label",
      "Cantidad de " + detalle.nombre_producto,
    );
    fila.insertCell().append(cantidad);
    fila.insertCell().textContent = moneda.format(detalle.precio_unitario);
    fila.insertCell().textContent = moneda.format(detalle.subtotal);
    const acciones = fila.insertCell();
    const ruta = pedidosUrl + "/" + id + "/detalles/" + detalle.id;
    acciones.append(
      boton("Guardar cantidad", () =>
        modificarDetalle(ruta, "PUT", {
          cantidad: cantidadValida(cantidad.value),
        }),
      ),
    );
    const quitar = boton("Quitar producto", () =>
      modificarDetalle(ruta, "DELETE"),
    );
    quitar.disabled = pedido.detalles.length === 1;
    acciones.append(quitar);
  }
}

async function modificarDetalle(ruta, metodo, datos) {
  await solicitar(ruta, metodo, datos);
  porId("mensajePedidos").textContent = "Detalle actualizado.";
  await mostrarDetalle(pedidoSeleccionado);
  await listarPedidos();
}

porId("agregarProductoBtn").addEventListener("click", () =>
  ejecutar(() => {
    const linea = lineaProducto(
      porId("productoPedido"),
      porId("cantidadPedido"),
    );
    const anterior = borrador.get(linea.producto_id);
    if (anterior)
      linea.cantidad = cantidadValida(anterior.cantidad + linea.cantidad);
    borrador.set(linea.producto_id, linea);
    porId("cantidadPedido").value = 1;
    mostrarBorrador();
  }),
);

document.forms.pedidoForm.addEventListener("submit", (evento) => {
  evento.preventDefault();
  ejecutar(async () => {
    if (!borrador.size) throw new Error("Agrega al menos un producto.");
    const mesaId = porId("mesaPedido").value;
    await cargarMesas();
    const mesa = mesas.find((m) => String(m.id) === mesaId);
    if (!mesa || mesa.estado === "disponible")
      throw new Error("Selecciona una mesa que no esté disponible.");
    const ahora = new Date();
    const dos = (numero) => String(numero).padStart(2, "0");
    const pedido = await solicitar(pedidosUrl, "POST", {
      mesa_id: mesa.id,
      mesa_estado: mesa.estado,
      fecha: [
        ahora.getFullYear(),
        dos(ahora.getMonth() + 1),
        dos(ahora.getDate()),
      ].join("-"),
      hora: [ahora.getHours(), ahora.getMinutes(), ahora.getSeconds()]
        .map(dos)
        .join(":"),
      detalles: Array.from(borrador.values()),
    });
    borrador.clear();
    document.forms.pedidoForm.reset();
    mostrarBorrador();
    porId("mensajeCrearPedido").textContent =
      "Pedido " + pedido.id + " registrado.";
    await mostrarDetalle(pedido.id);
    await listarPedidos();
  });
});

document.forms.agregarDetalleForm.addEventListener("submit", (evento) => {
  evento.preventDefault();
  ejecutar(() =>
    modificarDetalle(
      pedidosUrl + "/" + pedidoSeleccionado + "/detalles",
      "POST",
      lineaProducto(porId("productoDetalle"), porId("cantidadDetalle")),
    ),
  );
});

document.forms.estadoPedidoForm.addEventListener("submit", (evento) => {
  evento.preventDefault();
  ejecutar(async () => {
    const id = porId("pedidoId").value;
    await solicitar(pedidosUrl + "/" + id, "PUT", {
      estado: porId("estadoPedido").value,
    });
    porId("mensajeEstadoPedido").textContent =
      "Estado del pedido " + id + " actualizado.";
    await mostrarDetalle(id);
    await listarPedidos();
  });
});

porId("mesaPedido").addEventListener("change", actualizarTotales);
porId("buscarEstado").addEventListener("change", () => ejecutar(listarPedidos));

if (!token) {
  location.replace("index.html");
} else {
  ejecutar(async () => {
    await solicitar(api + "8001/validar-sesion");
    await cargarMesas();
    await listarPedidos();
    porId("actualizarEstadoBtn").disabled = false;
    productos = await solicitar(api + "8003/productos/disponibles");
    const opciones = productos.map((p) => [p.id, p.nombre]);
    for (const id of ["productoPedido", "productoDetalle"]) {
      cargarSelector(porId(id), opciones, "Selecciona un producto");
    }
    porId("agregarProductoBtn").disabled = !productos.length;
    mostrarBorrador();
  });
}
