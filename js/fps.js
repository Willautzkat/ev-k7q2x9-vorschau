/* eq-valent · Bildraten-Anzeige zum Prüfen. Wird nur geladen, wenn die Adresse mit ?fps endet.
   Zeigt unten links die aktuelle Bildrate, den schlechtesten Wert der letzten zwei Sekunden und den Abschnitt in der Bildmitte.
   Ein Tipp auf die Anzeige listet, in welchen Abschnitten die Rate wie tief gefallen ist. */
(function () {
  'use strict';
  var box = document.createElement('div');
  box.setAttribute('style', 'position:fixed;left:8px;bottom:8px;z-index:99999;padding:8px 10px;border-radius:10px;background:rgba(0,0,0,.82);color:#fff;font:12px/1.35 ui-monospace,Menlo,monospace;white-space:pre;cursor:pointer;max-height:70vh;overflow:auto');
  document.body.appendChild(box);
  var secs = Array.prototype.slice.call(document.querySelectorAll('main>section,footer'));
  var times = [], last = 0, stats = {}, open = false, shown = 0;
  function where() {
    var m = window.innerHeight / 2, id = '–';
    for (var i = 0; i < secs.length; i++) { var r = secs[i].getBoundingClientRect(); if (r.top <= m && r.bottom > m) { id = secs[i].id || secs[i].className.split(' ')[0] || secs[i].tagName.toLowerCase(); break; } }
    return id;
  }
  box.addEventListener('click', function () { open = !open; });
  function tick(t) {
    if (last) {
      var d = t - last; times.push([t, d]);
      while (times.length && times[0][0] < t - 2000) times.shift();
      if (t - shown > 250) {
        shown = t;
        var worst = 0, sum = 0; times.forEach(function (x) { sum += x[1]; if (x[1] > worst) worst = x[1]; });
        if (sum <= 0 || worst <= 0) { last = t; requestAnimationFrame(tick); return; }
        var fps = Math.round(1000 * times.length / sum), low = Math.round(1000 / worst), id = where();
        var s = stats[id] || (stats[id] = { n: 0, sum: 0, low: 999 }); s.n++; s.sum += fps; if (low < s.low) s.low = low;
        var txt = fps + ' Bilder/s · tiefster ' + low + ' · ' + id;
        if (open) txt += '\n\nAbschnitt: Schnitt / tiefster\n' + Object.keys(stats).map(function (k) { return k + ': ' + Math.round(stats[k].sum / stats[k].n) + ' / ' + stats[k].low; }).join('\n');
        box.textContent = txt;
      }
    }
    last = t; requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
