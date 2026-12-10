
(function () {
  const Q = new URLSearchParams(location.search);
  const COND = Q.get('cond') || 'none';
  const T = parseFloat(Q.get('t') || '13');

  const STYLE = `
  .pg{font:14px/1.4 -apple-system,Segoe UI,Roboto,sans-serif;color:#1d1d1f}
  .pg section{border:1px solid #ddd;border-radius:8px;padding:8px 12px;margin:8px 0;background:#fff}
  .pg h4{margin:0 0 6px;font-size:13px;color:#264653}
  .pg .row{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
  .pg .w{position:relative;display:inline-block}
  .pg .pg-ov{position:absolute;inset:-5px;background:rgba(200,0,0,.45);z-index:30;color:#fff;font-size:11px;display:flex;align-items:center;justify-content:center}
  .pg button{font:inherit;padding:6px 12px;border-radius:6px;border:1px solid #888;background:#eef;cursor:pointer}
  .pg button:disabled{opacity:.5}
  .pg input[type=text],.pg textarea,.pg select{font:inherit;padding:5px 7px;border:1px solid #999;border-radius:5px;width:200px}
  .pg .counters{display:flex;flex-wrap:wrap;gap:6px 12px;background:#111;color:#ddd;padding:6px 10px;border-radius:6px;font:12px ui-monospace,monospace}
  .pg .counters b{color:#0f0}
  .pg .it{display:inline-flex;flex-direction:column;align-items:flex-start;gap:3px;vertical-align:top}
  .pg .st{font:11px ui-monospace,monospace;color:#0a4d1c;background:#eafbe6;border:1px solid #b5e3a8;border-radius:4px;padding:1px 6px;white-space:pre}
  .pg .state{font:12px ui-monospace,monospace;background:#f3f3f3;padding:6px;border-radius:5px;white-space:pre-wrap}
  .pg .log{background:#111;color:#ccc;font:11px ui-monospace,monospace;height:90px;overflow:auto;white-space:pre-wrap;padding:6px;border-radius:5px}
  .pg .menu{display:inline-block;position:relative;padding:6px 12px;background:#dde;border-radius:6px;cursor:default}
  .pg .menu .sub{display:none;position:absolute;top:100%;left:0;background:#fff;border:1px solid #999;min-width:140px;z-index:10}
  .pg .menu:hover .sub{display:block}
  .pg .sub div{padding:5px 10px}.pg .sub div:hover{background:#eef}
  .pg .board{position:relative;width:520px;height:150px;background:#fafafa;border:1px solid #ccc;border-radius:8px}
  .pg .card{position:absolute;left:20px;top:45px;width:100px;height:56px;background:#e9c46a;border-radius:8px;display:flex;align-items:center;justify-content:center;cursor:grab;user-select:none;z-index:5}
  .pg .zone{position:absolute;right:20px;top:25px;width:180px;height:100px;border:3px dashed #2a9d8f;border-radius:10px;display:flex;align-items:center;justify-content:center}
  .pg .track{position:relative;width:400px;height:8px;background:#ccc;border-radius:4px;margin:16px 0}
  .pg .handle{position:absolute;left:150px;top:-10px;width:28px;height:28px;border-radius:50%;background:#264653;cursor:grab}
  .pg .fake{display:inline-block;width:14px;height:14px;border:2px solid #333;margin-right:5px;vertical-align:middle}
  .pg input:checked + label .fake{background:#2a9d8f}
  `;

  const HTML = `
  <div class="pg">
   <div class="counters">
     <span>click <b id="pg-count-click">0</b></span><span>dblclick <b id="pg-count-dblclick">0</b></span>
     <span>rightclick <b id="pg-count-rightclick">0</b></span><span>middleclick <b id="pg-count-middleclick">0</b></span>
     <span>hold <b id="pg-count-hold">0</b></span><span>submit <b id="pg-count-submit">0</b></span>
     <span>hover <b id="pg-count-hover">0</b></span><span>menu-item <b id="pg-count-menu-item">0</b></span>
     <span>drop <b id="pg-count-drop">0</b></span><span>slider <b id="pg-count-slider">0</b></span>
     <span>image-click <b id="pg-count-image-click">0</b></span><span>file-set <b id="pg-count-file-set">0</b></span>
     <span>upload-btn <b id="pg-count-upload-btn">0</b></span><span>far-visible <b id="pg-count-far-visible">0</b></span>
   </div>

   <section><h4>Click — click, double, right, middle, hold</h4><div class="row">
     <div class="w"><button id="pg-click">Click me</button></div>
     <div class="w"><button id="pg-hold">Hold me</button></div> held: <span id="pg-held">-</span> ms
   </div></section>

   <section><h4>Enter text — fill / type</h4><div class="row">
     <div class="w"><input type="text" id="pg-text" placeholder="text input"></div>
     <div class="w"><textarea id="pg-area" rows="2" placeholder="textarea"></textarea></div>
     <div class="w"><div id="pg-editable" contenteditable="true" style="border:1px solid #999;border-radius:5px;padding:5px;min-width:160px;min-height:24px"></div></div>
     <input type="text" id="pg-readonly" value="locked" readonly title="always read-only">
     <input type="text" id="pg-disabled-field" disabled placeholder="always disabled">
   </div></section>

   <section><h4>Select option</h4><div class="row">
     <div class="w"><select id="pg-select"><option value="b">Bronze</option><option value="s">Silver</option><option value="g">Gold</option><option value="p">Platinum Plus</option></select></div>
   </div></section>

   <section><h4>Press key — submit a form</h4>
     <form id="pg-form" class="row"><div class="w"><input type="text" id="pg-form-name" placeholder="name"></div><button type="submit" id="pg-form-go">Go</button></form>
   </section>

   <section><h4>Hover — menu with submenu</h4><div class="row">
     <div class="w"><div class="menu" id="pg-menu">Products ▾<div class="sub"><div id="pg-menu-item">Billing</div><div id="pg-menu-item2">Analytics</div></div></div></div>
   </div></section>

   <section><h4>Check / Uncheck / Select radio</h4><div class="row">
     <div class="w"><input type="checkbox" id="pg-cb"></div><label for="pg-cb">Newsletter</label>
     <div class="w" id="pg-radios">Size:
       <label><input type="radio" name="pg-size" value="s" id="pg-r-s"> S</label>
       <label><input type="radio" name="pg-size" value="m" id="pg-r-m" checked> M</label>
       <label><input type="radio" name="pg-size" value="l" id="pg-r-l"> L</label></div>
     <div class="w"><input type="checkbox" id="pg-cb-styled" style="display:none"><label for="pg-cb-styled" id="pg-cb-styled-label"><span class="fake"></span>Accept terms (styled, input hidden)</label></div>
   </div></section>

   <section><h4>Clear</h4><div class="row">
     <div class="w"><input type="text" id="pg-clear" value="some text"></div>
   </div></section>

   <section><h4>Drag and drop / drag by offset</h4>
     <div class="w"><div class="board" id="pg-board"><div class="card" id="pg-card">Card</div><div class="zone" id="pg-zone">Drop here</div></div></div>
     <div class="w"><div class="track" id="pg-track"><div class="handle" id="pg-handle"></div></div></div> handle left: <span id="pg-pos">150</span> px
   </section>

   <section><h4>Scroll into view (inside a scroll box)</h4>
     <div class="w"><div id="pg-scrollbox" style="height:90px;width:300px;overflow:auto;border:1px solid #ccc"><div style="height:900px;padding:4px">scroll down…</div><div id="pg-far" style="padding:6px;background:#264653;color:#fff">Far element</div></div></div>
   </section>

   <section><h4>Read by script — CSS colour</h4>
     <div class="w"><span id="pg-badge" style="color:rgb(220, 20, 60);font-weight:700">Crimson badge</span></div>
   </section>

   <section><h4>Find text or image</h4>
     <div class="w"><img id="pg-img" src="img/target.png" width="160" height="80" alt="target"></div>
   </section>

   <section><h4>Upload file</h4><div class="row">
     <div class="w"><input type="file" id="pg-file"></div>
     <div class="w"><button id="pg-upload-btn" type="button">Upload a document</button></div>
     <input type="file" id="pg-hidden-file" style="display:none">
   </div></section>

   <h4>Live state</h4><div class="state" id="pg-state"></div>
   <h4>Log</h4><div class="log" id="pg-log"></div>
  </div>`;

  window.pgBuild = function (mount, ctx) {
    const root = mount.getRootNode();
    const doc = mount.ownerDocument;
    const t0 = performance.now();
    if (COND === 'late' && isFinite(T) && T < 900) {
      mount.innerHTML = '<p style="font:13px sans-serif;color:#a00">Elements appear at ' + T + ' s (cond=late)</p>';
      setTimeout(() => build(), T * 1000);
    } else if (COND === 'late') {
      mount.innerHTML = '<p style="font:13px sans-serif;color:#a00">Elements never appear (cond=late, t=' + T + ')</p>';
    } else build();

    function build() {
      mount.innerHTML = '<style>' + STYLE + '</style>' + HTML;
      // a status line under every element: its last event and how often it happened (e.g. "click x1")
      mount.querySelectorAll('.w').forEach(w => {
        const t = w.id ? w : w.querySelector('[id^="pg-"]'); if (!t) return;
        const it = doc.createElement('span'); it.className = 'it'; w.parentNode.insertBefore(it, w); it.appendChild(w);
        const st = doc.createElement('span'); st.className = 'st'; st.id = t.id + '-status'; st.textContent = '-'; it.appendChild(st);
      });
      // unique ids per context: #pg-click -> #pg-<ctx>-click (main, shadow, iframe, nested, ifshadow, shadowif)
      const P = 'pg-' + ({ 'iframe-shadow': 'ifshadow', 'shadow-iframe': 'shadowif' }[ctx] || ctx) + '-';
      mount.querySelectorAll('[id^="pg-"]').forEach(e => e.id = P + e.id.slice(3));
      mount.querySelectorAll('label[for^="pg-"]').forEach(e => e.htmlFor = P + e.htmlFor.slice(3));
      mount.querySelectorAll('input[type=radio]').forEach(e => e.name = P + 'size');
      const q = s => mount.querySelector(s.replace(/#pg-/g, '#' + P));
      const counts = {}, ecounts = {};
      const ST = { click: 'click', dblclick: 'click', rightclick: 'click', middleclick: 'click', hold: 'hold', submit: 'form-name',
                   hover: 'menu', 'menu-item': 'menu', drop: 'board', slider: 'track', 'far-visible': 'scrollbox',
                   'image-click': 'img', 'upload-btn': 'upload-btn', 'file-set': 'file' };
      const status = (key, ev) => { const k = key + '|' + ev; ecounts[k] = (ecounts[k] || 0) + 1;
        const s = q('#pg-' + key + '-status'); if (s) s.textContent = ev + ' x' + ecounts[k]; };
      const log = m => { const l = q('#pg-log'); l.textContent += '[' + ((performance.now() - t0) / 1000).toFixed(1) + 's] ' + m + '\n'; l.scrollTop = l.scrollHeight; };
      const hit = (ev, extra) => {
        counts[ev] = (counts[ev] || 0) + 1; const c = q('#pg-count-' + ev); if (c) c.textContent = counts[ev];
        status(hit.key || ST[ev], ev); hit.key = null;
        log(ev + (extra !== undefined ? ' : ' + extra : ''));
        if (window.PG_SERVER) fetch('/api/event', { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true,
          body: JSON.stringify({ case: 'playground-' + ctx, ev: ev, extra: extra === undefined ? '' : String(extra) }) }).catch(() => {});
      };
      log('context ' + ctx + ' built; cond=' + COND + ' t=' + T);

      // Click
      const b = q('#pg-click');
      b.onclick = () => hit('click'); b.ondblclick = () => hit('dblclick');
      b.oncontextmenu = e => { e.preventDefault(); hit('rightclick'); };
      b.onauxclick = e => { if (e.button === 1) hit('middleclick'); };
      let hd = 0; q('#pg-hold').onmousedown = () => { hd = performance.now(); };
      q('#pg-hold').onmouseup = () => { const ms = Math.round(performance.now() - hd); q('#pg-held').textContent = ms; hit('hold', ms + ' ms'); };
      // Press key
      q('#pg-form').onsubmit = e => { e.preventDefault(); hit('submit', q('#pg-form-name').value); };
      // Hover
      q('#pg-menu').addEventListener('mouseenter', () => hit('hover'));
      q('#pg-menu-item').onclick = () => hit('menu-item', 'Billing');
      q('#pg-menu-item2').onclick = () => hit('menu-item', 'Analytics');
      // Drag and drop (mouse events)
      const card = q('#pg-card'), zone = q('#pg-zone'); let dg = null;
      card.addEventListener('mousedown', e => { dg = { x: e.clientX - card.offsetLeft, y: e.clientY - card.offsetTop }; });
      doc.addEventListener('mousemove', e => { if (!dg) return; card.style.left = (e.clientX - dg.x) + 'px'; card.style.top = (e.clientY - dg.y) + 'px'; });
      doc.addEventListener('mouseup', e => { if (!dg) return; dg = null; const z = zone.getBoundingClientRect();
        if (e.clientX >= z.left && e.clientX <= z.right && e.clientY >= z.top && e.clientY <= z.bottom) { zone.textContent = 'Dropped!'; hit('drop'); } else log('drag released outside the zone'); });
      // Slider
      const h = q('#pg-handle'); let sd = null;
      h.addEventListener('mousedown', e => { sd = { x: e.clientX, l: h.offsetLeft }; });
      doc.addEventListener('mousemove', e => { if (!sd) return; const l = Math.max(0, Math.min(372, sd.l + e.clientX - sd.x)); h.style.left = l + 'px'; q('#pg-pos').textContent = l; });
      doc.addEventListener('mouseup', () => { if (sd) { sd = null; hit('slider', q('#pg-pos').textContent + ' px'); } });
      // Scroll
      new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) hit('far-visible'); })).observe(q('#pg-far'));
      // Image
      q('#pg-img').onclick = () => hit('image-click');
      // Upload
      q('#pg-file').onchange = () => hit('file-set', [...q('#pg-file').files].map(f => f.name).join(', '));
      q('#pg-upload-btn').onclick = () => { hit('upload-btn'); q('#pg-hidden-file').click(); };
      q('#pg-hidden-file').onchange = () => (hit.key = 'upload-btn', hit('file-set', '(via button) ' + [...q('#pg-hidden-file').files].map(f => f.name).join(', ')));
      // Live state
      setInterval(() => {
        const r = [...mount.querySelectorAll('input[type=radio]')].find(i => i.checked);
        const sv = (k, v) => { const s = q('#pg-' + k + '-status'); if (s) s.textContent = v; };
        sv('text', 'value "' + q('#pg-text').value + '"'); sv('area', 'value "' + q('#pg-area').value.replace(/\n/g, '\\n') + '"');
        sv('editable', 'text "' + q('#pg-editable').textContent + '"'); sv('select', 'selected ' + q('#pg-select').options[q('#pg-select').selectedIndex].text);
        sv('cb', q('#pg-cb').checked ? 'checked' : 'unchecked'); sv('radios', 'selected ' + (r ? r.value.toUpperCase() : '-'));
        sv('cb-styled', q('#pg-cb-styled').checked ? 'checked' : 'unchecked'); sv('clear', 'value "' + q('#pg-clear').value + '"');
        sv('badge', 'color ' + getComputedStyle(q('#pg-badge')).color);
        q('#pg-state').textContent =
          'text="' + q('#pg-text').value + '"  area="' + q('#pg-area').value + '"  editable="' + q('#pg-editable').textContent + '"\n' +
          'select=' + q('#pg-select').options[q('#pg-select').selectedIndex].text + '  form-name="' + q('#pg-form-name').value + '"  clear="' + q('#pg-clear').value + '"\n' +
          'checkbox=' + q('#pg-cb').checked + '  radio=' + (r ? r.value : '-') + '  styled-checkbox=' + q('#pg-cb-styled').checked + '\n' +
          'file="' + [...q('#pg-file').files].map(f => f.name).join(', ') + '"  file-via-button="' + [...q('#pg-hidden-file').files].map(f => f.name).join(', ') + '"';
      }, 200);

      // Conditions
      const ws = [...mount.querySelectorAll('.w')];
      const after = (fn, what) => { if (isFinite(T) && T < 900) setTimeout(() => { fn(); log(what + ' at ' + T + 's'); }, T * 1000); };
      if (COND === 'overlay') {
        ws.forEach(w => { const o = doc.createElement('div'); o.className = 'pg-ov'; o.textContent = 'overlay'; w.appendChild(o); });
        after(() => mount.querySelectorAll('.pg-ov').forEach(o => o.remove()), 'overlays removed');
      } else if (COND === 'disabled') {
        const els = ws.flatMap(w => [...w.querySelectorAll('button,input,select,textarea')]);
        els.forEach(e => e.disabled = true); after(() => els.forEach(e => e.disabled = false), 'elements enabled');
      } else if (COND === 'hidden') {
        ws.forEach(w => w.style.visibility = 'hidden'); after(() => ws.forEach(w => w.style.visibility = ''), 'elements shown');
      }
    }
  };
})();
