(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var viewer = $('#viewer'), done = $('#done'), current = null;

  function info(el) {
    var i = el.closest('[data-title]');
    return { title: i.dataset.title, station: i.dataset.station || '', source: i.dataset.source || '', desc: i.dataset.desc || '', src: i.dataset.src || '' };
  }
  function download(d) {
    var text = 'Title: ' + d.title + '\nStation: ' + d.station + '\nSource: ' + d.source + '\n\n' + d.desc + '\n\nSource: ' + d.src + '\n(Summary compiled from public sources.)\n';
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
    a.download = d.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    if (viewer && viewer.open) viewer.close();
    if (done) done.showModal();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    if (b.dataset.act === 'vdownload') { download(current); return; }
    var d = info(b);
    if (b.dataset.act === 'download') download(d);
    if (b.dataset.act === 'view') {
      current = d;
      $('#v-title').textContent = d.title;
      $('#v-meta').textContent = (d.station ? d.station + ' · ' : '') + d.source;
      $('#v-desc').textContent = d.desc;
      $('#v-src').href = d.src || '#'; $('#v-src').textContent = d.src ? d.src.replace(/^https?:\/\/(www\.)?/, '').split('/')[0] : 'n/a';
      viewer.showModal();
    }
  });

  var q = $('#q');
  if (q) {
    var stations = $$('.station'), none = $('#none');
    var run = function () {
      var terms = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean), total = 0;
      stations.forEach(function (s) {
        var n = 0;
        $$('.item', s).forEach(function (it) {
          var m = terms.every(function (t) { return it.dataset.text.indexOf(t) > -1; });
          it.hidden = !m; if (m) n++;
        });
        $$('.source', s).forEach(function (g) { g.hidden = !$$('.item:not([hidden])', g).length; });
        s.hidden = n === 0; s.open = terms.length > 0 && n > 0;
        $('.count', s).textContent = n + (n === 1 ? ' item' : ' items'); total += n;
      });
      none.hidden = total > 0;
    };
    q.addEventListener('input', run);
    var p = new URLSearchParams(location.search).get('q');
    if (p) q.value = p;
    run();
  }
})();
