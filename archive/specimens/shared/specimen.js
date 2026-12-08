/* Magik Design System — wspólne zachowanie stron specimen.
   1. Ustawia data-theme / data-palette na <html> (domyślnie: dark + baba), pamięta wybór w localStorage,
      więc przełączenie na jednym wariancie przenosi się na pozostałe.
   2. Wstrzykuje dolny pasek porównawczy: przejście między wariantami, motyw, paleta.
      Pasek korzysta ze zmiennych wariantu: --bg, --ink, --mute, --line, --font-mono.
   Ładować w <head> bez defer: <script src="shared/specimen.js"></script> */
(function () {
  var VARIANTS = [
    { id: 'a', file: 'a-almanach.html', name: 'Almanach' },
    { id: 'b', file: 'b-rama.html', name: 'Rama' },
    { id: 'c', file: 'c-terminal.html', name: 'Terminal' },
    { id: 'd', file: 'd-instrument.html', name: 'Instrument' },
    { id: 'e', file: 'e-synteza.html', name: 'Synteza' },
    { id: 'f', file: 'f-warsztat.html', name: 'Warsztat' },
    { id: 'g', file: 'g-pracownia.html', name: 'Pracownia' }
  ];
  var root = document.documentElement;
  /* przełącznik ciepłe/zimne pojawia się tylko na stronach, które deklarują <html data-temp="…"> */
  var hasTemp = root.hasAttribute('data-temp');

  function read(key, fallback, allowed) {
    try {
      var v = localStorage.getItem('magik.' + key);
      return allowed.indexOf(v) >= 0 ? v : fallback;
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem('magik.' + key, value); } catch (e) { /* file:// bez storage: działa bez pamięci */ }
  }

  var state = {
    theme: read('theme', 'dark', ['dark', 'light']),
    palette: read('palette', 'baba', ['baba', 'monokai']),
    temp: read('temp', 'warm', ['warm', 'cool'])
  };

  function apply() {
    root.setAttribute('data-theme', state.theme);
    root.setAttribute('data-palette', state.palette);
    if (hasTemp) root.setAttribute('data-temp', state.temp);
    root.style.colorScheme = state.theme;
    var buttons = document.querySelectorAll('[data-set-theme],[data-set-palette],[data-set-temp]');
    for (var i = 0; i < buttons.length; i++) {
      var b = buttons[i];
      var on = b.hasAttribute('data-set-theme')
        ? b.getAttribute('data-set-theme') === state.theme
        : b.hasAttribute('data-set-temp')
          ? b.getAttribute('data-set-temp') === state.temp
          : b.getAttribute('data-set-palette') === state.palette;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    document.dispatchEvent(new CustomEvent('magik:change', { detail: state }));
  }
  apply();

  function bar() {
    var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    var css = document.createElement('style');
    css.textContent =
      '.mgk-bar{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;display:flex;align-items:center;gap:14px;' +
      'height:38px;padding:0 12px;overflow-x:auto;white-space:nowrap;scrollbar-width:none;' +
      'background:var(--bg,#0a0a0a);color:var(--ink,#ededea);border-top:1px solid var(--ink,#ededea);' +
      'font:500 12px/1 var(--font-mono,ui-monospace,Consolas,monospace);letter-spacing:.02em}' +
      '.mgk-bar::-webkit-scrollbar{display:none}' +
      '.mgk-bar a,.mgk-bar button{font:inherit;color:inherit;text-decoration:none;background:none;border:1px solid transparent;' +
      'border-radius:0;padding:5px 7px;margin:0;cursor:pointer;line-height:1}' +
      '.mgk-bar a:hover,.mgk-bar button:hover{border-color:var(--mute,#8d8d89)}' +
      '.mgk-bar a:focus-visible,.mgk-bar button:focus-visible{outline:2px solid var(--accent,#ff0066);outline-offset:1px}' +
      '.mgk-bar [aria-current="page"],.mgk-bar [aria-pressed="true"]{background:var(--ink,#ededea);color:var(--bg,#0a0a0a)}' +
      '.mgk-bar .mgk-g{display:flex;align-items:center;gap:2px}' +
      '.mgk-bar .mgk-l{color:var(--mute,#8d8d89);margin-right:4px}' +
      '.mgk-bar .mgk-sp{flex:1 0 8px}' +
      '.mgk-bar .mgk-n{display:none}' +
      '@media (min-width:900px){.mgk-bar .mgk-n{display:inline}}' +
      'body{padding-bottom:38px}' +
      '@media print{.mgk-bar{display:none}body{padding-bottom:0}}';
    document.head.appendChild(css);

    var el = document.createElement('nav');
    el.className = 'mgk-bar';
    el.setAttribute('aria-label', 'Porównanie wariantów');
    var html = '<a href="index.html"' + (here === 'index.html' ? ' aria-current="page"' : '') + '>^ magik</a>' +
      '<span class="mgk-g"><span class="mgk-l">wariant</span>';
    for (var i = 0; i < VARIANTS.length; i++) {
      var v = VARIANTS[i];
      html += '<a href="' + v.file + '"' + (here === v.file ? ' aria-current="page"' : '') + ' title="' + v.name + '">' +
        v.id.toUpperCase() + '<span class="mgk-n">&nbsp;' + v.name + '</span></a>';
    }
    html += '</span><span class="mgk-sp"></span>' +
      '<span class="mgk-g"><span class="mgk-l">motyw</span>' +
      '<button type="button" data-set-theme="dark">ciemny</button>' +
      '<button type="button" data-set-theme="light">jasny</button></span>' +
      (hasTemp ? '<span class="mgk-g"><span class="mgk-l">szarości</span>' +
      '<button type="button" data-set-temp="warm">ciepłe</button>' +
      '<button type="button" data-set-temp="cool">zimne</button></span>' : '') +
      '<span class="mgk-g"><span class="mgk-l">paleta</span>' +
      '<button type="button" data-set-palette="baba">baba</button>' +
      '<button type="button" data-set-palette="monokai">monokai</button></span>';
    el.innerHTML = html;
    document.body.appendChild(el);
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-set-theme],[data-set-palette],[data-set-temp]') : null;
    if (!t) return;
    if (t.hasAttribute('data-set-theme')) { state.theme = t.getAttribute('data-set-theme'); write('theme', state.theme); }
    else if (t.hasAttribute('data-set-temp')) { state.temp = t.getAttribute('data-set-temp'); write('temp', state.temp); }
    else { state.palette = t.getAttribute('data-set-palette'); write('palette', state.palette); }
    apply();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { bar(); apply(); });
  } else { bar(); apply(); }
})();
