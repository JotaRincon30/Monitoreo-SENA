(function () {
  var MS = window.MS = window.MS || { sel: 'Valle', ev: 'todos', ac: 'todos', cu: 'todos', cr: 'todos', ct: 'todos', mt: 'todos', mr: 'todos', lr: 'todos' };
  var MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var NIV = { hoy: 'Alerta hoy', alto: 'Riesgo alto', seguimiento: 'En seguimiento', sin: 'Sin señal' };
  var COL = { hoy: '#71277A', alto: '#FDC300', seguimiento: '#9EE3EE', sin: '#E7ECEF' };
  var LVA = { alta: 'Alta', media: 'Media', vigilar: 'Vigilar' };
  var CA = { alta: '#71277A', media: '#FDC300', vigilar: '#50E5F9' };

  function el(t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }
  function ok(id) { var d = dash.data(id); return d.status === 'ok' && Array.isArray(d.data) ? d.data : null; }
  function st(id) { return dash.data(id).status; }
  function fail(box, id, what) {
    var s = st(id);
    box.replaceChildren();
    if (s === 'error') box.appendChild(el('p', 'ms-err', 'No se pudo cargar ' + what + '.'));
    else box.appendChild(el('p', 'ms-err', 'Cargando ' + what + '…'));
  }
  function ymd(s) { var p = String(s).slice(0, 10).split('-'); return { y: +p[0], m: +p[1] - 1, d: +p[2] }; }
  function fechaCorta(s) { var f = ymd(s); return f.d + ' ' + MES[f.m]; }
  function safeLink(a, url) { if (/^https?:\/\//.test(url || '')) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; return true; } return false; }

  dash.calc('totales', {
    inputs: ['regionales', 'cuentas'],
    title: 'Cifras de la portada',
    description: 'Suma de centros y conteo de regionales por estado, y número de cuentas en seguimiento.',
    fn: function (regionales, cuentas) {
      var c = function (n) { return regionales.filter(function (r) { return r.nivel === n; }).length; };
      return [{
        centros: d3.sum(regionales, function (r) { return +r.centros; }),
        regionales: regionales.length,
        hoy: c('hoy'), alto: c('alto'), seguimiento: c('seguimiento'),
        cuentas: cuentas.length
      }];
    }
  });

  dash.draw('kv', function (e) {
    var r = ok(e.dataset.source);
    e.textContent = r && r[0] && r[0][e.dataset.field] != null ? String(+r[0][e.dataset.field]) : '—';
  });
  function textoEstado(e, campo) {
    var r = ok('estado');
    e.textContent = r && r[0] ? r[0][campo] : '—';
  }
  dash.draw('titular', function (e) { textoEstado(e, 'titular'); });
  dash.draw('bajada', function (e) { textoEstado(e, 'bajada'); });
  dash.draw('hito', function (e) { textoEstado(e, 'proximo_hito_txt'); });
  dash.draw('corte', function (e) {
    var r = ok('estado');
    if (!r || !r[0]) { e.textContent = '—'; return; }
    var d = new Date(r[0].corte); var b = new Date(d.getTime() - 5 * 3600e3);
    var H = b.getUTCHours(), M = b.getUTCMinutes();
    e.textContent = 'Corte ' + b.getUTCDate() + ' ' + MES[b.getUTCMonth()] + ' · ' + (H % 12 || 12) + ':' + String(M).padStart(2, '0') + ' ' + (H < 12 ? 'a. m.' : 'p. m.');
  });

  dash.draw('cd', {
    mount: function (e) {
      var tick = function () {
        var r = ok('estado');
        e.replaceChildren();
        if (!r || !r[0]) { e.textContent = '—'; return; }
        var s = Math.max(0, Math.floor((Date.parse(r[0].proximo_hito) - Date.now()) / 1000));
        [[Math.floor(s / 86400), 'días'], [Math.floor(s % 86400 / 3600), 'horas'], [Math.floor(s % 3600 / 60), 'min']].forEach(function (u) {
          var b = el('div', 'ms-cdu'); b.appendChild(el('b', null, String(u[0]).padStart(2, '0'))); b.appendChild(el('span', null, u[1])); e.appendChild(b);
        });
      };
      tick();
      return { t: setInterval(tick, 30000), tick: tick };
    },
    update: function (e, m) { m.tick(); },
    unmount: function (e, m) { clearInterval(m.t); }
  });

  dash.draw('alertas', function (box) {
    var r = ok('alertas'); if (!r) return fail(box, 'alertas', 'las alertas');
    box.replaceChildren();
    r.slice().sort(function (a, b) { return a.orden - b.orden; }).forEach(function (a, i) {
      var c = el('article', 'ms-a' + (i === 0 ? ' main' : ''));
      c.style.setProperty('--c', CA[a.nivel] || '#50E5F9');
      var head = el('div');
      head.appendChild(el('span', 'lv lv-' + a.nivel, (LVA[a.nivel] || a.nivel) + ' · ' + a.etiqueta));
      var h = el('h3', null, a.titulo); h.style.marginTop = '8px'; head.appendChild(h);
      var p = el('p', null, a.texto); p.style.marginTop = '6px'; head.appendChild(p);
      var side = i === 0 ? el('div', 'ms-a-side') : head;
      var m = el('div', 'ms-a-m'); m.style.marginTop = '10px';
      if (a.cuando) m.appendChild(el('span', 'ms-chip', '🕙 ' + a.cuando));
      if (a.donde) m.appendChild(el('span', 'ms-chip', '📍 ' + a.donde));
      side.appendChild(m);
      var s = el('p', 'ms-src', 'Fuente: ' + a.fuente + ' '); s.style.marginTop = '8px';
      if (a.enlace) { var k = el('a', null, 'Ver'); if (safeLink(k, a.enlace)) s.appendChild(k); }
      side.appendChild(s);
      c.appendChild(head); if (i === 0) c.appendChild(side);
      box.appendChild(c);
    });
  });

  function fixWinding(fc) {
    fc.features.forEach(function (f) {
      if (d3.geoArea(f) > 2 * Math.PI) {
        if (f.geometry.type === 'Polygon') f.geometry.coordinates.forEach(function (r) { r.reverse(); });
        else f.geometry.coordinates.forEach(function (p) { p.forEach(function (r) { r.reverse(); }); });
      }
    });
    return fc;
  }
  function seleccionar(reg) { MS.sel = reg; dash.draw('panel'); dash.draw('mapa'); }

  dash.draw('mapa', {
    mount: function (e) {
      var svg = d3.select(e).append('svg').attr('role', 'img').attr('aria-label', 'Mapa de Colombia con las 33 regionales del SENA coloreadas por nivel de riesgo');
      var tip = el('div', 'ms-tip'); e.appendChild(tip);
      return { svg: svg, tip: tip, fixed: false };
    },
    update: function (e, m) {
      var md = dash.data('mapa'), rg = ok('regionales');
      if (md.status !== 'ok' || !md.data || !md.data.features || !rg) { m.svg.selectAll('*').remove(); return; }
      fixWinding(md.data);
      var by = {}; rg.forEach(function (r) { by[r.iso] = r; });
      var W = Math.max(280, e.clientWidth), H = Math.min(Math.round(W * 1.12), 600);
      var main = { type: 'FeatureCollection', features: md.data.features.filter(function (f) { return f.properties.iso !== 'CO-SAP'; }) };
      var proj = d3.geoMercator().fitExtent([[10, 10], [W - 10, H - 10]], main);
      var path = d3.geoPath(proj);
      var svg = m.svg.attr('viewBox', '0 0 ' + W + ' ' + H); svg.selectAll('*').remove();
      var feats = main.features.slice().sort(function (a, b) { return (a.properties.iso === 'CO-DC') - (b.properties.iso === 'CO-DC'); });
      var tip = m.tip;
      function show(ev, r) {
        tip.replaceChildren(); tip.appendChild(el('b', null, r.regional)); tip.appendChild(el('span', null, NIV[r.nivel] + ' · ' + r.centros + (r.centros === 1 ? ' centro' : ' centros')));
        var bb = e.getBoundingClientRect(); var x = ev.clientX - bb.left + 12, y = ev.clientY - bb.top + 12;
        tip.style.left = Math.max(0, Math.min(x, bb.width - 200)) + 'px'; tip.style.top = y + 'px'; tip.classList.add('on');
      }
      svg.append('g').selectAll('path').data(feats).join('path')
        .attr('class', function (f) { var r = by[f.properties.iso]; return 'dep' + (r && r.regional === MS.sel ? ' sel' : ''); })
        .attr('d', path)
        .style('fill', function (f) { var r = by[f.properties.iso]; return COL[r ? r.nivel : 'sin']; })
        .attr('tabindex', 0)
        .on('mousemove', function (ev, f) { var r = by[f.properties.iso]; if (r) show(ev, r); })
        .on('mouseleave', function () { tip.classList.remove('on'); })
        .on('click', function (ev, f) { var r = by[f.properties.iso]; if (r) seleccionar(r.regional); })
        .on('keydown', function (ev, f) { if (ev.key === 'Enter') { var r = by[f.properties.iso]; if (r) seleccionar(r.regional); } });
      svg.append('g').selectAll('text').data(feats.filter(function (f) { var r = by[f.properties.iso]; return r && r.nivel === 'alto' && f.properties.iso !== 'CO-DC'; })).join('text')
        .attr('class', 'lb').attr('text-anchor', 'middle')
        .attr('transform', function (f) { var c = path.centroid(f); if (f.properties.iso === 'CO-DC') c = [c[0] + 30, c[1] - 4]; return 'translate(' + c + ')'; })
        .text(function (f) { return by[f.properties.iso].regional; });
      var sa = by['CO-SAP'];
      if (sa) {
        var g = svg.append('g').attr('transform', 'translate(14,14)').style('cursor', 'pointer').on('click', function () { seleccionar(sa.regional); });
        g.append('rect').attr('width', 92).attr('height', 34).attr('rx', 8).style('fill', '#fff').style('stroke', sa.regional === MS.sel ? '#00304D' : '#cdd5dc');
        g.append('rect').attr('x', 8).attr('y', 11).attr('width', 12).attr('height', 12).attr('rx', 3).style('fill', COL[sa.nivel]).style('stroke', '#cdd5dc');
        g.append('text').attr('class', 'lb').attr('x', 26).attr('y', 21).text('San Andrés');
      }
      var hoy = [{ iso: 'CO-VAC', c: [-76.52, 3.44], t: 'Cali · hoy', x: -26, a: 'end' }, { iso: 'CO-MAG', c: [-74.20, 11.24], t: 'Santa Marta · hoy', x: 26, a: 'start' }, { iso: 'CO-ANT', c: [-75.57, 6.25], t: 'Antioquia · hoy', x: -26, a: 'end' }].filter(function (d) { var rr = by[d.iso]; return rr && rr.nivel === 'hoy'; });
      var p = svg.append('g').selectAll('g').data(hoy).join('g').attr('transform', function (d) { return 'translate(' + proj(d.c) + ')'; });
      p.append('circle').attr('class', 'ring').attr('r', 6);
      p.append('circle').attr('class', 'pulse').attr('r', 6).style('stroke', '#fff').style('stroke-width', 2);
      p.append('text').attr('class', 'lb').attr('x', function (d) { return d.x; }).attr('y', 4).attr('text-anchor', function (d) { return d.a; }).text(function (d) { return d.t; });
      // Bogotá es muy pequeña en el mapa: se marca con un punto
      var dc = by['CO-DC'], fdc = feats.find(function (f) { return f.properties.iso === 'CO-DC'; });
      if (dc && fdc && dc.nivel !== 'sin') {
        var b = svg.append('g').attr('transform', 'translate(' + path.centroid(fdc) + ')').style('cursor', 'pointer').on('click', function () { seleccionar(dc.regional); });
        if (dc.nivel === 'hoy') b.append('circle').attr('class', 'ring').attr('r', 7);
        b.append('circle').attr('r', dc.nivel === 'hoy' ? 7 : 5).style('fill', COL[dc.nivel]).style('stroke', '#fff').style('stroke-width', 2);
        b.append('text').attr('class', 'lb').attr('x', 28).attr('y', 4).text(dc.nivel === 'hoy' ? 'Bogotá · hoy' : 'Bogotá');
      }
      // Recuadro de Bogotá D. C. (arriba a la derecha), como el de San Andrés
      if (dc) {
        var gb = svg.append('g').attr('transform', 'translate(' + (W - 14 - 132) + ',14)').style('cursor', 'pointer').on('click', function () { seleccionar(dc.regional); });
        gb.append('rect').attr('width', 132).attr('height', 52).attr('rx', 8).style('fill', '#fff').style('stroke', dc.regional === MS.sel ? '#00304D' : '#cdd5dc').style('stroke-width', dc.regional === MS.sel ? 2 : 1);
        gb.append('rect').attr('x', 10).attr('y', 11).attr('width', 12).attr('height', 12).attr('rx', 3).style('fill', COL[dc.nivel]).style('stroke', '#cdd5dc');
        gb.append('text').attr('class', 'lb').attr('x', 28).attr('y', 21).text('Bogotá D. C.');
        gb.append('text').attr('class', 'lb2').attr('x', 10).attr('y', 40).text(NIV[dc.nivel] + ' · ' + dc.centros + ' centros');
      }
    }
  });

  dash.draw('panel', function (box) {
    var rg = ok('regionales'), ce = ok('centros');
    if (!rg) return fail(box, 'regionales', 'las regionales');
    var r = rg.find(function (x) { return x.regional === MS.sel; }) || rg[0];
    box.replaceChildren();
    box.appendChild(el('p', 'ms-p-k', 'Regional · zona ' + r.zona));
    box.appendChild(el('h3', 'ms-p-n', r.regional));
    var row = el('div', 'ms-p-row');
    row.appendChild(el('span', 'lv ' + r.nivel, NIV[r.nivel]));
    row.appendChild(el('span', 'ms-chip', r.centros + (r.centros === 1 ? ' centro de formación' : ' centros de formación')));
    if (r.fecha) row.appendChild(el('span', 'ms-chip', '🕙 ' + r.fecha));
    box.appendChild(row);
    box.appendChild(el('p', 'ms-p-s', r.senal));
    if (r.fuente) { var f = el('p', 'ms-src', 'Fuente: ' + r.fuente); f.style.marginTop = '8px'; box.appendChild(f); }
    box.appendChild(el('p', 'ms-p-h', 'Centros de formación'));
    var ul = el('ul', 'ms-p-l');
    (ce || []).filter(function (c) { return c.regional === r.regional; }).forEach(function (c) { ul.appendChild(el('li', null, c.centro)); });
    box.appendChild(ul);
    var cu = (ok('cuentas') || []).filter(function (c) { return c.regional === r.regional; });
    box.appendChild(el('p', 'ms-p-h', 'Cuentas a seguir (' + cu.length + ')'));
    if (!cu.length) box.appendChild(el('p', 'ms-src', 'Sin cuentas propias ubicadas en el barrido.'));
    var ulc = el('ul', 'ms-p-c');
    cu.forEach(function (c) {
      var li = el('li'); li.appendChild(el('span', 'ms-p-red', c.red)); li.appendChild(enlaceCuenta(c));
      li.appendChild(el('span', 'ms-p-q', c.quien)); ulc.appendChild(li);
    });
    box.appendChild(ulc);
    var ld = (ok('lideres') || []).filter(function (l) { return l.regional === r.regional; });
    if (ld.length) {
      box.appendChild(el('p', 'ms-p-h', 'Líderes sindicales (' + ld.length + ')'));
      var ull = el('ul', 'ms-p-c');
      ld.forEach(function (l) { var li = el('li'); li.appendChild(el('span', 'ms-p-red', l.vigencia)); li.appendChild(el('b', null, l.nombre)); li.appendChild(el('span', 'ms-p-q', l.rol)); ull.appendChild(li); });
      box.appendChild(ull);
    }
    var me = (ok('medios') || []).filter(function (m) { return m.regional === r.regional; });
    if (me.length) {
      box.appendChild(el('p', 'ms-p-h', 'Medios locales (' + me.length + ')'));
      var ulm = el('ul', 'ms-p-c');
      me.forEach(function (m) {
        var li = el('li'); li.appendChild(el('span', 'ms-p-red', m.tipo));
        var a = el('a', 'ms-cu-a', m.medio); li.appendChild(safeLink(a, m.web || m.xurl) ? a : el('span', null, m.medio));
        li.appendChild(el('span', 'ms-p-q', m.nota)); ulm.appendChild(li);
      });
      box.appendChild(ulm);
    }
  });

  dash.draw('tabla', function (tb) {
    var rg = ok('regionales'); tb.replaceChildren();
    if (!rg) { var tr0 = el('tr'); var td0 = el('td', null, st('regionales') === 'error' ? 'No se pudo cargar la tabla.' : 'Cargando…'); td0.colSpan = 5; tr0.appendChild(td0); tb.appendChild(tr0); return; }
    rg.forEach(function (r) {
      var tr = el('tr', 'clk');
      tr.appendChild(el('td', null, r.regional));
      tr.appendChild(el('td', null, r.zona));
      tr.appendChild(el('td', 'num', String(r.centros)));
      var t = el('td'); t.appendChild(el('span', 'lv ' + r.nivel, NIV[r.nivel])); tr.appendChild(t);
      tr.appendChild(el('td', null, r.senal));
      tr.addEventListener('click', function () { seleccionar(r.regional); var m = document.getElementById('mapa'); if (m) m.scrollIntoView({ behavior: 'smooth' }); });
      tb.appendChild(tr);
    });
  });

  dash.draw('agenda', function (box) {
    var r = ok('agenda'); if (!r) return fail(box, 'agenda', 'la agenda');
    box.replaceChildren();
    var hoy = new Date(Date.now() - 5 * 3600e3).toISOString().slice(0, 10);
    r.slice().sort(function (a, b) { return a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0; }).forEach(function (a) {
      var f = ymd(a.fecha);
      var it = el('div', 'ms-agi' + (a.fecha === hoy ? ' hoy' : ''));
      var d = el('div', 'ms-agd'); d.appendChild(el('b', null, String(f.d))); d.appendChild(el('span', null, MES[f.m])); it.appendChild(d);
      var b = el('div'); b.appendChild(el('p', 'ms-agt', a.titulo));
      var m = el('div', 'ms-agm');
      m.appendChild(el('span', 'ms-ty ' + a.tipo, a.tipo === 'movilizacion' ? 'Movilización' : a.tipo === 'legislativo' ? 'Congreso' : 'Institucional'));
      m.appendChild(el('span', 'ms-chip', a.quien)); m.appendChild(el('span', 'ms-chip', '📍 ' + a.donde)); m.appendChild(el('span', 'ms-chip', a.estado));
      b.appendChild(m); var s = el('p', 'ms-src', 'Fuente: ' + a.fuente); s.style.marginTop = '6px'; b.appendChild(s);
      it.appendChild(b); box.appendChild(it);
    });
  });

  function filtros(box, opciones, clave, redibujar) {
    box.replaceChildren();
    opciones.forEach(function (o) {
      var b = el('button', 'ms-f' + (MS[clave] === o[0] ? ' on' : ''), o[1]);
      b.type = 'button';
      b.addEventListener('click', function () { MS[clave] = o[0]; redibujar.forEach(function (n) { dash.draw(n); }); });
      box.appendChild(b);
    });
  }
  var TIP = { todos: 'Todo', cierre: 'Cierres', movilizacion: 'Movilizaciones', sindical: 'Sindical', gobierno: 'Gobierno', legislativo: 'Congreso', narrativa: 'Narrativa' };
  dash.draw('ev-filtros', function (box) { filtros(box, Object.keys(TIP).map(function (k) { return [k, TIP[k]]; }), 'ev', ['ev-filtros', 'eventos']); });
  dash.draw('eventos', function (box) {
    var r = ok('eventos'); if (!r) return fail(box, 'eventos', 'la cronología');
    box.replaceChildren();
    r.filter(function (e) { return MS.ev === 'todos' || e.tipo === MS.ev; })
      .sort(function (a, b) { return a.fecha < b.fecha ? 1 : -1; })
      .forEach(function (e) {
        var li = el('li', 'ms-tli ' + e.tipo);
        var t = el('div', 'ms-agm'); t.style.marginTop = '0'; t.appendChild(el('span', 'ms-tld', fechaCorta(e.fecha))); t.appendChild(el('span', 'ms-ty ' + e.tipo, TIP[e.tipo] || e.tipo));
        li.appendChild(t); li.appendChild(el('p', 'ms-tlt', e.texto)); li.appendChild(el('p', 'ms-src', 'Fuente: ' + e.fuente));
        box.appendChild(li);
      });
  });

  dash.draw('orgs', function (box) {
    var r = ok('organizaciones'); if (!r) return fail(box, 'organizaciones', 'las organizaciones');
    box.replaceChildren();
    r.forEach(function (o) {
      var big = o.sigla === 'SINDESENA' || o.sigla === 'COES';
      var c = el('article', 'ms-o' + (big ? ' big' : ''));
      c.style.setProperty('--c', o.peso === 'Alto' ? '#39A900' : o.peso === 'Medio' ? '#00304D' : '#cdd5dc');
      c.appendChild(el('span', 'ms-o-s', o.sigla));
      c.appendChild(el('span', 'ms-o-n', o.nombre + ' · ' + o.tipo));
      c.appendChild(el('p', null, o.rol));
      var p = el('p'); p.appendChild(el('span', 'k', 'Postura: ')); p.appendChild(document.createTextNode(o.postura)); c.appendChild(p);
      c.appendChild(el('p', 'ms-src', 'Dónde seguirla: ' + o.cuentas));
      box.appendChild(c);
    });
  });

  var CAM = { todos: 'Todos', Gobierno: 'Gobierno', Congreso: 'Congreso', Concejos: 'Concejos', Sindical: 'Sindical', 'Opinión': 'Opinión', Medios: 'Medios' };
  dash.draw('ac-filtros', function (box) { filtros(box, Object.keys(CAM).map(function (k) { return [k, CAM[k]]; }), 'ac', ['ac-filtros', 'actores']); });
  dash.draw('actores', function (box) {
    var r = ok('actores'); if (!r) return fail(box, 'actores', 'los actores');
    box.replaceChildren();
    r.filter(function (a) { return MS.ac === 'todos' || a.campo === MS.ac; }).forEach(function (a) {
      var c = el('article', 'ms-ac');
      c.appendChild(el('span', 'ms-ty', a.campo));
      c.appendChild(el('span', 'ms-ac-n', a.nombre));
      c.appendChild(el('span', 'ms-ac-r', a.rol));
      c.appendChild(el('p', null, a.postura));
      var m = el('div', 'ms-ac-m'); m.appendChild(el('span', null, 'Último: ' + a.ultima)); m.appendChild(el('span', null, a.red)); c.appendChild(m);
      box.appendChild(c);
    });
  });

  var RED = { todos: 'Todas', Instagram: 'Instagram', X: 'X', Facebook: 'Facebook', TikTok: 'TikTok' };
  var TCU = { todos: 'Todos los tipos', Sindical: 'Sindical', Aprendices: 'Aprendices', Institucional: 'Institucional', Congreso: 'Congreso', Medios: 'Medios', 'Opinión': 'Opinión' };
  function enlaceCuenta(c) {
    var a = el('a', 'ms-cu-a', c.cuenta);
    if (!safeLink(a, c.enlace)) return el('span', null, c.cuenta);
    return a;
  }
  dash.draw('cu-filtros', function (box) {
    var r = ok('cuentas');
    box.replaceChildren();
    var redes = el('div', 'ms-fl');
    filtros(redes, Object.keys(RED).map(function (k) { return [k, RED[k]]; }), 'cu', ['cu-filtros', 'cuentas', 'cu-n']);
    box.appendChild(redes);
    var fila = el('div', 'ms-cu-sel');
    var s1 = el('select'); s1.setAttribute('aria-label', 'Filtrar por regional');
    var regs = r ? Array.from(new Set(r.map(function (c) { return c.regional; }))).sort(function (a, b) { return a === 'Nacional' ? -1 : b === 'Nacional' ? 1 : a.localeCompare(b, 'es'); }) : [];
    [['todos', 'Todas las regionales']].concat(regs.map(function (g) { return [g, g]; })).forEach(function (o) { var op = el('option', null, o[1]); op.value = o[0]; if (MS.cr === o[0]) op.selected = true; s1.appendChild(op); });
    s1.addEventListener('change', function () { MS.cr = s1.value; dash.draw('cuentas'); dash.draw('cu-n'); dash.draw('cu-cobertura'); });
    var s2 = el('select'); s2.setAttribute('aria-label', 'Filtrar por tipo de cuenta');
    Object.keys(TCU).forEach(function (k) { var op = el('option', null, TCU[k]); op.value = k; if (MS.ct === k) op.selected = true; s2.appendChild(op); });
    s2.addEventListener('change', function () { MS.ct = s2.value; dash.draw('cuentas'); dash.draw('cu-n'); });
    fila.appendChild(s1); fila.appendChild(s2);
    box.appendChild(fila);
  });
  function cuentasFiltradas() {
    var r = ok('cuentas') || [];
    return r.filter(function (c) { return (MS.cu === 'todos' || c.red === MS.cu) && (MS.cr === 'todos' || c.regional === MS.cr) && (MS.ct === 'todos' || c.tipo === MS.ct); });
  }
  dash.draw('cu-n', function (e) {
    if (!ok('cuentas')) { e.textContent = '—'; return; }
    var n = cuentasFiltradas().length;
    e.textContent = n + (n === 1 ? ' cuenta' : ' cuentas');
  });
  dash.draw('cuentas', function (tb) {
    var r = ok('cuentas'); tb.replaceChildren();
    if (!r) { var tr0 = el('tr'); var td0 = el('td', null, st('cuentas') === 'error' ? 'No se pudieron cargar las cuentas.' : 'Cargando…'); td0.colSpan = 6; tr0.appendChild(td0); tb.appendChild(tr0); return; }
    cuentasFiltradas().forEach(function (c) {
      var tr = el('tr'); tr.dataset.key = encodeURIComponent(c.red) + ',' + encodeURIComponent(c.cuenta);
      tr.appendChild(el('td', null, c.red));
      var tdc = el('td'); tdc.appendChild(enlaceCuenta(c)); tr.appendChild(tdc);
      [c.quien, c.regional, c.tipo, c.ultimo].forEach(function (v) { tr.appendChild(el('td', null, v)); });
      tb.appendChild(tr);
    });
  });

  /* Totales y cobertura de cuentas */
  var REDES = ['Instagram', 'X', 'Facebook', 'TikTok'];
  function ordenRegs(list) { return list.slice().sort(function (a, b) { return a === 'Nacional' ? -1 : b === 'Nacional' ? 1 : a.localeCompare(b, 'es'); }); }
  dash.draw('cu-totales', function (box) {
    var r = ok('cuentas'); box.replaceChildren();
    if (!r) { box.appendChild(el('p', 'ms-src', st('cuentas') === 'error' ? 'No se pudieron cargar las cuentas.' : 'Cargando…')); return; }
    var t = el('div', 'ms-kpi k-tot'); t.appendChild(el('b', null, String(r.length))); t.appendChild(el('span', null, 'cuentas en seguimiento')); box.appendChild(t);
    REDES.forEach(function (n) {
      var k = el('div', 'ms-kpi'); k.appendChild(el('b', null, String(r.filter(function (c) { return c.red === n; }).length))); k.appendChild(el('span', null, n)); box.appendChild(k);
    });
  });
  dash.draw('cu-cobertura', function (tb) {
    var r = ok('cuentas'), rg = ok('regionales'); tb.replaceChildren();
    if (!r || !rg) { var tr0 = el('tr'); var td0 = el('td', null, (st('cuentas') === 'error' || st('regionales') === 'error') ? 'No se pudo cargar la cobertura.' : 'Cargando…'); td0.colSpan = 6; tr0.appendChild(td0); tb.appendChild(tr0); return; }
    ordenRegs(['Nacional'].concat(rg.map(function (x) { return x.regional; }))).forEach(function (g) {
      var cs = r.filter(function (c) { return c.regional === g; });
      var tr = el('tr', 'clk' + (MS.cr === g ? ' sel' : '')); tr.dataset.key = encodeURIComponent(g);
      tr.appendChild(el('td', null, g));
      REDES.forEach(function (n) { tr.appendChild(el('td', 'num', String(cs.filter(function (c) { return c.red === n; }).length))); });
      tr.appendChild(el('td', 'num tot', String(cs.length)));
      tr.addEventListener('click', function () {
        MS.cr = MS.cr === g ? 'todos' : g;
        ['cu-filtros', 'cuentas', 'cu-n', 'cu-cobertura'].forEach(function (d) { dash.draw(d); });
        var l = document.getElementById('lista-cuentas'); if (l && MS.cr !== 'todos') l.scrollIntoView({ behavior: 'smooth' });
      });
      tb.appendChild(tr);
    });
  });

  /* Líderes sindicales */
  dash.draw('ld-filtros', function (box) {
    var r = ok('lideres'); box.replaceChildren();
    var fila = el('div', 'ms-cu-sel');
    var s1 = el('select'); s1.setAttribute('aria-label', 'Filtrar líderes por regional');
    var regs = r ? ordenRegs(Array.from(new Set(r.map(function (l) { return l.regional; })))) : [];
    [['todos', 'Todas las regionales']].concat(regs.map(function (g) { return [g, g]; })).forEach(function (o) { var op = el('option', null, o[1]); op.value = o[0]; if (MS.lr === o[0]) op.selected = true; s1.appendChild(op); });
    s1.addEventListener('change', function () { MS.lr = s1.value; dash.draw('lideres'); });
    fila.appendChild(s1);
    if (r) fila.appendChild(el('span', 'ms-cu-n', r.length + ' líderes con cargo público'));
    box.appendChild(fila);
  });
  dash.draw('lideres', function (tb) {
    var r = ok('lideres'); tb.replaceChildren();
    if (!r) { var tr0 = el('tr'); var td0 = el('td', null, st('lideres') === 'error' ? 'No se pudieron cargar los líderes.' : 'Cargando…'); td0.colSpan = 5; tr0.appendChild(td0); tb.appendChild(tr0); return; }
    r.filter(function (l) { return MS.lr === 'todos' || l.regional === MS.lr; }).forEach(function (l) {
      var tr = el('tr'); tr.dataset.key = encodeURIComponent(l.nombre);
      tr.appendChild(el('td', 'b', l.nombre));
      [l.rol, l.regional].forEach(function (v) { tr.appendChild(el('td', null, v)); });
      var tv = el('td'); tv.appendChild(el('span', 'ms-vig' + (l.vigencia === '2024' ? ' old' : ''), l.vigencia)); tr.appendChild(tv);
      tr.appendChild(el('td', 'ms-fte', l.fuente));
      tb.appendChild(tr);
    });
  });

  /* Medios */
  var TMD = { todos: 'Todos', Nacional: 'Nacionales', Regional: 'Regionales', 'Público': 'Públicos', Alternativo: 'Alternativos' };
  function mediosFiltrados() {
    var r = ok('medios') || [];
    return r.filter(function (m) { return (MS.mt === 'todos' || m.tipo === MS.mt) && (MS.mr === 'todos' || m.regional === MS.mr); });
  }
  dash.draw('md-filtros', function (box) {
    var r = ok('medios');
    box.replaceChildren();
    var f = el('div', 'ms-fl');
    filtros(f, Object.keys(TMD).map(function (k) { return [k, TMD[k]]; }), 'mt', ['md-filtros', 'medios', 'md-n']);
    box.appendChild(f);
    var fila = el('div', 'ms-cu-sel');
    var s1 = el('select'); s1.setAttribute('aria-label', 'Filtrar medios por regional');
    var regs = r ? Array.from(new Set(r.map(function (m) { return m.regional; }))).sort(function (a, b) { return a === 'Nacional' ? -1 : b === 'Nacional' ? 1 : a.localeCompare(b, 'es'); }) : [];
    [['todos', 'Todas las regionales']].concat(regs.map(function (g) { return [g, g]; })).forEach(function (o) { var op = el('option', null, o[1]); op.value = o[0]; if (MS.mr === o[0]) op.selected = true; s1.appendChild(op); });
    s1.addEventListener('change', function () { MS.mr = s1.value; dash.draw('medios'); dash.draw('md-n'); });
    fila.appendChild(s1); box.appendChild(fila);
  });
  dash.draw('md-n', function (e) {
    if (!ok('medios')) { e.textContent = '—'; return; }
    var n = mediosFiltrados().length; e.textContent = n + (n === 1 ? ' medio' : ' medios');
  });
  dash.draw('medios', function (box) {
    var r = ok('medios'); if (!r) return fail(box, 'medios', 'los medios');
    box.replaceChildren();
    mediosFiltrados().forEach(function (m) {
      var c = el('article', 'ms-mdc');
      var top = el('div', 'ms-mdc-t'); top.appendChild(el('span', 'ms-ty', m.tipo)); top.appendChild(el('span', 'ms-mdc-r', m.regional)); c.appendChild(top);
      var a = el('a', 'ms-mdc-n', m.medio); c.appendChild(safeLink(a, m.web || m.xurl) ? a : el('span', 'ms-mdc-n', m.medio));
      if (m.nota && m.nota !== '—') c.appendChild(el('p', null, m.nota));
      if (m.x) { var x = el('a', 'ms-cu-a', 'X ' + m.x); if (safeLink(x, m.xurl)) c.appendChild(x); }
      box.appendChild(c);
    });
  });

  dash.draw('siglas', function (box) {
    var r = ok('siglas'); if (!r) return fail(box, 'siglas', 'las siglas');
    box.replaceChildren();
    r.forEach(function (s) { var p = el('p', 'ms-sg'); p.appendChild(el('b', null, s.sigla)); p.appendChild(document.createTextNode(s.significado)); box.appendChild(p); });
  });
})();
