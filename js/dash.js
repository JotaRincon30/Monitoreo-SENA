/* Motor mínimo del tablero: carga los datos de data/datos.js y dibuja cada bloque. */
(function () {
  var datos = {};
  var calcs = {};
  var dibujos = {};
  var montados = new WeakMap();
  var listo = false;

  function data(id) {
    if (!listo) return { status: 'loading', data: null };
    if (calcs[id]) {
      var c = calcs[id];
      var entradas = c.inputs.map(function (i) { return data(i); });
      if (entradas.some(function (e) { return e.status !== 'ok'; })) return { status: 'error', data: null };
      try { return { status: 'ok', data: c.fn.apply(null, entradas.map(function (e) { return e.data; })) }; }
      catch (err) { console.error(err); return { status: 'error', data: null }; }
    }
    if (id in datos) return { status: 'ok', data: datos[id] };
    return { status: 'error', data: null };
  }

  function dibujar(nombre) {
    var d = dibujos[nombre];
    if (!d) return;
    document.querySelectorAll('[data-draw="' + nombre + '"]').forEach(function (el) {
      try {
        if (typeof d === 'function') { d(el); return; }
        var m = montados.get(el);
        if (!m) { m = d.mount ? d.mount(el) || {} : {}; montados.set(el, m); }
        if (d.update) d.update(el, m);
      } catch (err) { console.error('No se pudo dibujar ' + nombre, err); }
    });
  }

  function dibujarTodo() { Object.keys(dibujos).forEach(dibujar); }

  window.dash = {
    data: data,
    calc: function (id, def) { calcs[id] = def; },
    draw: function (nombre, def) {
      if (def === undefined) { dibujar(nombre); return; }
      dibujos[nombre] = def;
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    datos = window.MS_DATOS || {};
    listo = true;
    dibujarTodo();
    var t;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { dibujar('mapa'); }, 150); });
  });
})();
