class Entrada {
  constructor(tipo, precio, cantidad) { 
    this.tipo = tipo;           
    this.precio = precio;       
    this.cantidad = cantidad;   
  }
  calcularTotal() {
    return this.precio * this.cantidad;
  }
}
class Reserva extends Entrada { 
  constructor(partido, fecha, tipo, precio, cantidad) {
    super(tipo, precio, cantidad);
    this.partido = partido;     
    this.fecha = fecha;         
    this.id = Date.now();       
  }
}
let todasLasReservas = [];  
let partidoActual = "";   
let fechaActual = "";     
function empezar() {
  let botones = document.querySelectorAll('.btn-reservar'); 
  for (let i = 0; i < botones.length; i++) {
    botones[i].onclick = function() { 
      abrirModal(this); 
    };
  }
  let radios = document.querySelectorAll('input[name="tipoEntrada"]');
  for (let i = 0; i < radios.length; i++) {
    radios[i].onchange = function() {
      calcularPrecio();
    };
  }
  let inputCantidad = document.getElementById('cantidad');
  if (inputCantidad) {
    inputCantidad.oninput = function() {
      calcularPrecio();
    };
  }
  let btnConfirmar = document.getElementById('btnConfirmar');
  if (btnConfirmar) {
    btnConfirmar.onclick = function() {
      guardarReserva();
    };
  }
  let btnCancelarTodas = document.querySelector('.btn-cancelar-todas');
  if (btnCancelarTodas) {
    btnCancelarTodas.onclick = function() {
      borrarTodas();
    };
  }
  cargarReservasGuardadas();
  mostrarReservas();
}
function abrirModal(boton) {
  let tarjeta = boton.parentElement;
  let equipos = tarjeta.querySelectorAll('.nombre-de-equipo');
  let equipo1 = equipos[0].textContent; 
  let equipo2 = equipos[1].textContent;
  let fecha = tarjeta.querySelector('.fecha').textContent;
  partidoActual = equipo1 + " vs " + equipo2;
  fechaActual = fecha;
  document.getElementById('modalTitle').textContent = partidoActual;
  document.getElementById('modalFecha').textContent = fecha;
  document.getElementById('normal').checked = true;
  document.getElementById('cantidad').value = 1;
  calcularPrecio();
  let modal = new bootstrap.Modal(document.getElementById('modalReserva'));
  modal.show();
}
function calcularPrecio() {
  let tipoSeleccionado = document.querySelector('input[name="tipoEntrada"]:checked');
  let tipo = tipoSeleccionado.value;
  let precio = 0;
  if (tipo === "normal") {
    precio = 45;
  } else if (tipo === "premium") {
    precio = 85;
  } else if (tipo === "vip") {
    precio = 150;
  }
  let cantidad = document.getElementById('cantidad').value;
  cantidad = parseInt(cantidad);  
  if (cantidad < 1) {
    cantidad = 1;
    document.getElementById('cantidad').value = 1;
  }
  if (cantidad > 10) {
    cantidad = 10;
    document.getElementById('cantidad').value = 10;
  }
  let total = precio * cantidad;
  document.getElementById('totalPrecio').textContent = '€' + total;
}
function guardarReserva() {
  let tipo = document.querySelector('input[name="tipoEntrada"]:checked').value;
  let cantidad = parseInt(document.getElementById('cantidad').value);
  let precio = 0;
  if (tipo === "normal") {
    precio = 45;
  } else if (tipo === "premium") {
    precio = 85;
  } else if (tipo === "vip") {
    precio = 150;
  }
  let nuevaReserva = new Reserva(partidoActual, fechaActual, tipo, precio, cantidad);
  todasLasReservas.push(nuevaReserva);
  localStorage.setItem('reservas', JSON.stringify(todasLasReservas));
  alert('¡Reserva confirmada! \n\n' + partidoActual + '\n' + fechaActual + '\nTipo: ' + tipo + '\nCantidad: ' + cantidad + '\nTotal: €' + nuevaReserva.calcularTotal());
  let modal = bootstrap.Modal.getInstance(document.getElementById('modalReserva'));
  modal.hide();
}
function cargarReservasGuardadas() {
  let guardadas = localStorage.getItem('reservas');
  if (guardadas) {
    let datos = JSON.parse(guardadas);  
    for (let i = 0; i < datos.length; i++) {
      let d = datos[i];
      let reserva = new Reserva(d.partido, d.fecha, d.tipo, d.precio, d.cantidad);
      reserva.id = d.id;  
      todasLasReservas.push(reserva);
    }
  }
}
function mostrarReservas() {
  let tbody = document.querySelector('.tabla-reservas tbody');
  if (!tbody) {
    return;
  }
  tbody.innerHTML = '';
  if (todasLasReservas.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align: center;">No tienes reservas</td></tr>';
    actualizarResumen();
    return;
  }
  for (let i = 0; i < todasLasReservas.length; i++) {
    let reserva = todasLasReservas[i];
    let clase = '';
    if (reserva.tipo === 'normal') {
      clase = 'badge-normal';
    } else if (reserva.tipo === 'premium') {
      clase = 'badge-premium';
    } else if (reserva.tipo === 'vip') {
      clase = 'badge-vip';
    }
    let fila = document.createElement('tr');
    fila.innerHTML = `
      <td>${reserva.partido}</td>
      <td>${reserva.fecha}</td>
      <td><span class="badge ${clase}">${reserva.tipo.toUpperCase()}</span></td>
      <td>${reserva.cantidad}</td>
      <td><strong>€${reserva.calcularTotal()}</strong></td>
      <td>
        <button class="btn-cancelar" onclick="borrarReserva(${reserva.id})">
          Cancelar
        </button>
      </td>
    `;
    tbody.appendChild(fila);
  }
  actualizarResumen();
}
function actualizarResumen() {
  let numReservas = todasLasReservas.length;
  let totalEntradas = 0;
  for (let i = 0; i < todasLasReservas.length; i++) {
    totalEntradas = totalEntradas + todasLasReservas[i].cantidad;
  }
  let totalPagar = 0;
  for (let i = 0; i < todasLasReservas.length; i++) {
    totalPagar = totalPagar + todasLasReservas[i].calcularTotal();
  }
  let elemReservas = document.getElementById('totalReservas');
  let elemEntradas = document.getElementById('totalEntradas');
  let elemPagar = document.getElementById('totalPagar');
  if (elemReservas) elemReservas.textContent = numReservas;
  if (elemEntradas) elemEntradas.textContent = totalEntradas;
  if (elemPagar) elemPagar.textContent = '€' + totalPagar;
}
function borrarReserva(id) {
  let confirma = confirm('¿Seguro que quieres cancelar esta reserva?');
  if (confirma) {
    for (let i = 0; i < todasLasReservas.length; i++) {
      if (todasLasReservas[i].id === id) {
        todasLasReservas.splice(i, 1);
        break;
      }
    }
    localStorage.setItem('reservas', JSON.stringify(todasLasReservas));
    mostrarReservas();
    alert('Reserva cancelada ');
  }
}
function borrarTodas() {
  if (todasLasReservas.length === 0) {
    alert('No hay reservas para cancelar');
    return;
  }
  let confirma = confirm('¿Seguro que quieres cancelar TODAS las reservas?');
  if (confirma) {
    todasLasReservas = [];
    localStorage.setItem('reservas', JSON.stringify(todasLasReservas));
    mostrarReservas();
    alert('TODAS LAS RESERVAS FUERON CANCELADAS');
  }
}
window.onload = function() {
  empezar();
};
