(function () {
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Galeria: setas
  var tira = document.querySelector('[data-track]');
  document.querySelectorAll('[data-car]').forEach(function (b) {
    b.addEventListener('click', function () {
      tira.scrollBy({ left: Number(b.dataset.car) * tira.clientWidth * 0.7, behavior: calmo ? 'auto' : 'smooth' });
    });
  });

  // Barra fixa do celular: some enquanto um botão principal já está na tela
  var barra = document.querySelector('.barra'), visiveis = new Set();
  var obs = new IntersectionObserver(function (e) {
    e.forEach(function (i) { visiveis[i.isIntersecting ? 'add' : 'delete'](i.target); });
    barra.classList.toggle('oculta', visiveis.size > 0);
  });
  document.querySelectorAll('.hero .btn, .extensao .btn, .avaliacoes .btn-claro, .agendar .btn').forEach(function (b) { obs.observe(b); });

  // Olho em traço, inspirado no logo. a = abertura (0 fechado, 1 aberto), g = crescimento dos cílios
  function olho(a, g) {
    function mix(p, q) { return p + (q - p) * a; }
    function n(v) { return v.toFixed(1); }
    var A = [66, 122], B = [326, 112];
    var s1 = [mix(124, 122), mix(176, 64)], s2 = [mix(262, 244), mix(172, 40)]; // pálpebra de cima
    var i1 = [124, 176], i2 = [262, 172];                                       // pálpebra de baixo
    var cima = 'M' + A + 'C' + n(s1[0]) + ' ' + n(s1[1]) + ' ' + n(s2[0]) + ' ' + n(s2[1]) + ' ' + B;
    var baixo = 'M' + A + 'C' + i1 + ' ' + i2 + ' ' + B;
    var cilios = '', N = 10;
    for (var k = 0; k < N; k++) {
      var t = 0.16 + 0.82 * k / (N - 1), m = 1 - t;
      var x = m * m * m * A[0] + 3 * m * m * t * s1[0] + 3 * m * t * t * s2[0] + t * t * t * B[0];
      var y = m * m * m * A[1] + 3 * m * m * t * s1[1] + 3 * m * t * t * s2[1] + t * t * t * B[1];
      var cresce = Math.min(1, Math.max(0, g * 2 - k / (N - 1))); cresce = 1 - Math.pow(1 - cresce, 3);
      if (!cresce) continue;
      var L = mix(34 + 42 * Math.pow(t, 1.3), 34 + 54 * Math.pow(t, 1.4)) * cresce;
      var ac = -0.45 + 1.5 * t, aa = -0.5 + 1.72 * t; // ângulo de cada cílio, fechado e aberto
      var tx = x + mix(Math.sin(ac), Math.sin(aa)) * L, ty = y + mix(Math.cos(ac), -Math.cos(aa)) * L;
      var cx = x + mix(Math.sin(ac * 0.45), Math.sin(aa) * 0.95) * L * 0.62;
      var cy = y + mix(Math.cos(ac * 0.45), -Math.cos(aa) * 0.45) * L * 0.62;
      var dx = tx - x, dy = ty - y, d = Math.sqrt(dx * dx + dy * dy) || 1, wx = -dy / d * 1.9, wy = dx / d * 1.9;
      cilios += 'M' + n(x - wx) + ' ' + n(y - wy) + 'Q' + n(cx - wx * 0.8) + ' ' + n(cy - wy * 0.8) + ' ' + n(tx) + ' ' + n(ty) +
        'Q' + n(cx + wx * 0.8) + ' ' + n(cy + wy * 0.8) + ' ' + n(x + wx) + ' ' + n(y + wy) + 'Z';
    }
    return { cima: cima, baixo: baixo, dentro: cima + 'C' + i2 + ' ' + i1 + ' ' + A + 'Z', cilios: cilios,
      dobra: 'M' + n(mix(92, 84)) + ' ' + n(mix(112, 84)) + 'C' + n(mix(140, 126)) + ' ' + n(mix(122, 26)) + ' ' + n(mix(244, 246)) + ' ' + n(mix(116, 6)) + ' ' + n(mix(306, 322)) + ' ' + n(mix(94, 74)) };
  }

  document.querySelectorAll('[data-olho]').forEach(function (svg) {
    if (calmo) return; // o desenho pronto já está no HTML
    var partes = svg.querySelectorAll('[data-p]');
    var tracos = svg.querySelectorAll('.traco'), sobr = svg.querySelector('.sobrancelha');
    var dobra = svg.querySelector('.dobra'), ocupado = false;

    function suave(t) { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); }
    function por(a, g, traco) {
      var o = olho(a, g);
      dobra.style.opacity = 1 - a; // some com o olho aberto, para não cruzar os cílios
      partes.forEach(function (p) { p.setAttribute('d', o[p.dataset.p]); });
      tracos.forEach(function (p) {
        p.style.strokeDasharray = traco < 1 ? traco + ' 2' : '';
        p.style.visibility = traco > 0 ? '' : 'hidden';
      });
      sobr.style.clipPath = traco < 1 ? 'inset(0 ' + (1 - traco) * 100 + '% 0 0)' : '';
    }
    function animar(dur, passo, fim) {
      var t0 = null;
      ocupado = true;
      requestAnimationFrame(function q(agora) {
        if (t0 === null) t0 = agora;
        var t = Math.min(dur, agora - t0);
        passo(t);
        if (t < dur) requestAnimationFrame(q); else { ocupado = false; if (fim) fim(); }
      });
    }
    function piscar() {
      if (ocupado) return;
      animar(520, function (t) { por(1 - suave(t / 200) + suave((t - 240) / 280), 1, 1); });
    }

    por(0, 0, 0);
    new IntersectionObserver(function (e, o) {
      if (!e[0].isIntersecting) return;
      o.disconnect();
      animar(1700, function (t) { por(0, suave((t - 700) / 1000), suave(t / 900)); }, function () {
        animar(700, function (t) { por(suave(t / 700), 1, 1); });
      });
    }, { threshold: 0.4 }).observe(svg);
    svg.addEventListener('pointerenter', piscar);
  });

  // Técnicas: a escolha muda o texto do botão e a mensagem do WhatsApp
  document.querySelectorAll('[data-tecnicas]').forEach(function (el) {
    var botao = el.querySelector('[data-agendar]');
    function mostrar() {
      var i = el.querySelector('input:checked');
      botao.textContent = 'Agendar ' + i.parentNode.querySelector('.t-nome').textContent;
      botao.href = botao.href.split('?')[0] + '?text=' + encodeURIComponent(i.dataset.msg);
    }
    el.addEventListener('change', mostrar);
    mostrar(); // o navegador pode restaurar a escolha anterior ao recarregar
  });

  // Mapa: no site entra o Google Maps. Dentro do Claude, que bloqueia mapas de fora, fica o desenho
  if (window.self === window.top) document.querySelectorAll('[data-google]').forEach(function (el) {
    var f = document.createElement('iframe');
    f.title = 'Mapa do Google com a localização do Studio Jéssica Piancó';
    f.loading = 'lazy';
    f.src = el.dataset.google;
    el.prepend(f);
    el.classList.add('com-google');
  });
})();
