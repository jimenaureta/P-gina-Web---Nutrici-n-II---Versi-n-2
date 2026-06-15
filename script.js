let carrito = [];
let interesados = JSON.parse(localStorage.getItem("interesadosNutria")) || [];

const tips = [
  "Una buena alimentación también debe ser práctica.",
  "La inulina aporta fibra y valor funcional al producto.",
  "Un snack bien formulado puede acompañar una rutina activa.",
  "La proteína ayuda a complementar la alimentación diaria.",
  "NUTRIA combina cereales, semillas, inulina y proteína en 25 g."
];

const regionesPorPais = {
  uy: {
    nombre: "Uruguay",
    regiones: [
      "Montevideo",
      "Canelones",
      "Maldonado",
      "Salto",
      "Paysandú",
      "Colonia",
      "Rivera",
      "Rocha",
      "Soriano",
      "Tacuarembó",
      "Artigas",
      "Cerro Largo",
      "Durazno",
      "Flores",
      "Florida",
      "Lavalleja",
      "Río Negro",
      "San José",
      "Treinta y Tres"
    ]
  },

  ar: {
    nombre: "Argentina",
    regiones: [
      "Buenos Aires",
      "Córdoba",
      "Santa Fe",
      "Mendoza",
      "Entre Ríos",
      "Tucumán",
      "Salta",
      "Neuquén",
      "Río Negro",
      "Misiones"
    ]
  },

  br: {
    nombre: "Brasil",
    regiones: [
      "São Paulo",
      "Rio de Janeiro",
      "Minas Gerais",
      "Paraná",
      "Rio Grande do Sul",
      "Santa Catarina",
      "Bahia",
      "Pernambuco"
    ]
  },

  cl: {
    nombre: "Chile",
    regiones: [
      "Región Metropolitana",
      "Valparaíso",
      "Biobío",
      "La Araucanía",
      "Coquimbo",
      "Antofagasta",
      "Los Lagos",
      "Maule"
    ]
  },

  py: {
    nombre: "Paraguay",
    regiones: [
      "Asunción",
      "Central",
      "Alto Paraná",
      "Itapúa",
      "Caaguazú",
      "San Pedro",
      "Cordillera",
      "Guairá"
    ]
  }
};

let tipActual = 0;

function agregarCarrito(nombre, precio) {
  const producto = carrito.find(item => item.nombre === nombre);

  if (producto) {
    producto.cantidad++;
  } else {
    carrito.push({
      nombre,
      precio,
      cantidad: 1
    });
  }

  actualizarCarrito();
  alerta("Producto agregado al carrito 🛒");
}

function eliminarProducto(nombre) {
  carrito = carrito.filter(item => item.nombre !== nombre);
  actualizarCarrito();
}

function actualizarCarrito() {
  const cartItems = document.getElementById("cartItems");
  const cartCount = document.getElementById("cartCount");
  const shipping = document.getElementById("shipping");
  const total = document.getElementById("total");

  let subtotal = 0;
  let cantidad = 0;

  cartItems.innerHTML = "";

  carrito.forEach(item => {
    subtotal += item.precio * item.cantidad;
    cantidad += item.cantidad;

    cartItems.innerHTML += `
      <div class="cart-row">
        <div>
          <strong>${item.nombre}</strong>
          <p>Cantidad: ${item.cantidad}</p>
        </div>

        <strong>$${item.precio * item.cantidad}</strong>

        <button onclick="eliminarProducto('${item.nombre}')">×</button>
      </div>
    `;
  });

  if (carrito.length === 0) {
    cartItems.innerHTML = "<p>Tu carrito está vacío.</p>";
  }

  const envio = subtotal > 0 ? 90 : 0;

  cartCount.textContent = cantidad;
  shipping.textContent = `$${envio}`;
  total.textContent = `$${subtotal + envio}`;
}

document.getElementById("checkoutForm").addEventListener("submit", function(e) {
  e.preventDefault();

  if (carrito.length === 0) {
    alerta("Primero agregá un producto al carrito");
    return;
  }

  const nombre = document.getElementById("nombre").value.trim();
  const paisValue = document.getElementById("paisCompra").value;
  const region = document.getElementById("regionCompra").value;

  const pais = regionesPorPais[paisValue]?.nombre || "Sin país";

  const subtotal = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
  const productoPrincipal = carrito[0].nombre;

  interesados.push({
    nombre,
    pais,
    region,
    producto: productoPrincipal,
    total: subtotal + 90
  });

  localStorage.setItem("interesadosNutria", JSON.stringify(interesados));

  carrito = [];
  actualizarCarrito();
  actualizarEstadisticas();

  document.getElementById("modal").classList.remove("hidden");

  this.reset();

  document.getElementById("regionCompra").innerHTML = `
    <option value="">Departamento / Provincia / Estado</option>
  `;
});

function actualizarEstadisticas() {
  document.getElementById("totalInteresados").textContent = interesados.length;

  const tabla = document.getElementById("tabla");
  tabla.innerHTML = "";

  if (interesados.length === 0) {
    document.getElementById("productoTop").textContent = "Sin datos";
    document.getElementById("paisTop").textContent = "Sin datos";
    document.getElementById("regionTop").textContent = "Sin datos";

    tabla.innerHTML = `
      <tr>
        <td colspan="5">Todavía no hay registros.</td>
      </tr>
    `;
    return;
  }

  interesados.forEach(persona => {
    tabla.innerHTML += `
      <tr>
        <td>${persona.nombre}</td>
        <td>${persona.pais}</td>
        <td>${persona.region}</td>
        <td>${persona.producto}</td>
        <td>$${persona.total}</td>
      </tr>
    `;
  });

  document.getElementById("productoTop").textContent = obtenerTop("producto");
  document.getElementById("paisTop").textContent = obtenerTop("pais");
  document.getElementById("regionTop").textContent = obtenerTop("region");
}

function obtenerTop(campo) {
  const conteo = {};

  interesados.forEach(item => {
    conteo[item[campo]] = (conteo[item[campo]] || 0) + 1;
  });

  return Object.keys(conteo).reduce((a, b) => conteo[a] > conteo[b] ? a : b);
}

function actualizarRegiones() {
  const pais = document.getElementById("pais").value;
  const region = document.getElementById("region");

  cargarRegiones(pais, region);
}

function actualizarRegionesCompra() {
  const pais = document.getElementById("paisCompra").value;
  const region = document.getElementById("regionCompra");

  cargarRegiones(pais, region);
}

function cargarRegiones(pais, selectRegion) {
  selectRegion.innerHTML = "";

  if (!pais || !regionesPorPais[pais]) {
    selectRegion.innerHTML = `
      <option value="">Seleccione primero un país</option>
    `;
    return;
  }

  selectRegion.innerHTML = `
    <option value="">Seleccionar región</option>
  `;

  regionesPorPais[pais].regiones.forEach(nombre => {
    const option = document.createElement("option");
    option.value = nombre;
    option.textContent = nombre;
    selectRegion.appendChild(option);
  });
}

function buscarDisponibilidad() {
  const paisValue = document.getElementById("pais").value;
  const region = document.getElementById("region").value;

  if (!paisValue || !region) {
    alerta("Seleccioná país y región");
    return;
  }

  const pais = regionesPorPais[paisValue].nombre;

  alerta(`Disponibilidad registrada para ${region}, ${pais}`);
}

function cerrarModal() {
  document.getElementById("modal").classList.add("hidden");
}

function irCarrito() {
  document.getElementById("carrito").scrollIntoView({
    behavior: "smooth"
  });
}

function mostrarBeneficios() {
  document.getElementById("beneficios").scrollIntoView({
    behavior: "smooth"
  });
}

function nextTip() {
  tipActual++;

  if (tipActual >= tips.length) {
    tipActual = 0;
  }

  document.getElementById("tipText").textContent = tips[tipActual];
}

function prevTip() {
  tipActual--;

  if (tipActual < 0) {
    tipActual = tips.length - 1;
  }

  document.getElementById("tipText").textContent = tips[tipActual];
}

function guardarReceta(nombre) {
  alerta(`Idea guardada: ${nombre}`);
}

function verMasRecetas() {
  alerta("Próximamente más ideas de consumo con NUTRIA");
}

function playGif() {
  alerta("Contenido visual de NUTRIA próximamente");
}

function alerta(texto) {
  const mensaje = document.createElement("div");

  mensaje.textContent = texto;
  mensaje.style.position = "fixed";
  mensaje.style.bottom = "25px";
  mensaje.style.left = "50%";
  mensaje.style.transform = "translateX(-50%)";
  mensaje.style.background = "#d94f20";
  mensaje.style.color = "white";
  mensaje.style.padding = "15px 25px";
  mensaje.style.borderRadius = "40px";
  mensaje.style.fontWeight = "900";
  mensaje.style.zIndex = "200";
  mensaje.style.boxShadow = "0 0 25px rgba(217,79,32,.35)";

  document.body.appendChild(mensaje);

  setTimeout(() => {
    mensaje.remove();
  }, 2500);
}

actualizarCarrito();
actualizarEstadisticas();