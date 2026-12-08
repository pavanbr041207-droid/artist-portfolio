/* Admin screen. Plain JavaScript, no libraries, no build step. Text is always inserted as text (never as HTML). */
(function () {
  'use strict';

  var SITE_URL = '/';
  var app = document.getElementById('app');
  var state = { view: 'loading', content: null, savedJson: '', unused: [], revision: 0, status: null, totpRequired: false, tab: 'works', editing: -1, errors: [], notice: '', busy: false, loginError: '', fatal: '', launch: null, launchStamp: '' };
  var counter = 0;
  function pic(src) { return '/api/admin/image/' + String(src).replace('/uploads/', ''); }

  // ---------- small helpers ----------
  function append(el, kid) {
    if (kid === null || kid === undefined || kid === false) return;
    if (Array.isArray(kid)) { kid.forEach(function (k) { append(el, k); }); return; }
    el.appendChild(typeof kid === 'string' ? document.createTextNode(kid) : kid);
  }
  function h(tag, attrs) {
    var el = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === undefined || v === null || v === false) return;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.indexOf('on') === 0) el.addEventListener(k.slice(2), v);
      else if (k === 'value') el.value = v;
      else if (k === 'checked' || k === 'disabled') el[k] = !!v;
      else el.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function nextId() { counter += 1; return 'f' + counter; }
  function slugify(text) {
    var s = String(text).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60).replace(/-+$/g, '');
    return s || 'item';
  }
  function newId(prefix) { return prefix + '-' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); }
  function isDirty() { return state.content !== null && JSON.stringify(state.content) !== state.savedJson; }
  function move(list, i, d) { var j = i + d; if (j < 0 || j >= list.length) return; var t = list[i]; list[i] = list[j]; list[j] = t; }

  function api(method, path, body, rawType) {
    var headers = { 'X-Admin-Request': '1' };
    var payload;
    if (body !== undefined) {
      if (rawType) { headers['Content-Type'] = rawType; payload = body; }
      else { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
    }
    return fetch(path.replace(/^\/api\//, '/api/admin/'), { method: method, headers: headers, body: payload, credentials: 'same-origin' }).then(function (res) {
      return res.json().catch(function () { return null; }).then(function (data) { return { status: res.status, ok: res.ok, data: data }; });
    });
  }

  // ---------- status bar (updated without redrawing, so typing is never interrupted) ----------
  function updateStatus() {
    var s = document.getElementById('status'), b = document.getElementById('save');
    if (!s || !b) return;
    var dirty = isDirty();
    s.textContent = state.busy ? 'Saving...' : dirty ? 'Unsaved changes' : 'All changes saved';
    s.className = 'status ' + (dirty ? 'dirty' : 'clean');
    b.disabled = state.busy || !dirty;
    window.onbeforeunload = dirty ? function (e) { e.preventDefault(); e.returnValue = ''; return ''; } : null;
  }

  // ---------- form building blocks ----------
  function textField(label, obj, key, opts) {
    opts = opts || {};
    var id = nextId();
    var input = opts.multiline
      ? h('textarea', { id: id, rows: opts.rows || 5 })
      : h('input', { id: id, type: 'text' });
    input.value = obj[key] || '';
    input.addEventListener('input', function () {
      obj[key] = input.value;
      if (opts.onInput) opts.onInput(input.value);
      updateStatus();
    });
    return h('div', { class: opts.class || '' }, h('label', { for: id, text: label }), input, opts.help ? h('p', { class: 'help', text: opts.help }) : null);
  }
  function checkField(label, obj, key, help) {
    var id = nextId();
    var box = h('input', { id: id, type: 'checkbox' });
    box.checked = !!obj[key];
    box.addEventListener('change', function () { obj[key] = box.checked; updateStatus(); });
    return h('div', {}, h('div', { class: 'check' }, box, h('label', { for: id, text: label })), help ? h('p', { class: 'help', text: help }) : null);
  }
  function selectField(label, obj, key, options) {
    var id = nextId();
    var sel = h('select', { id: id });
    options.forEach(function (o) { var opt = h('option', { value: o.id, text: o.label }); if (obj[key] === o.id) opt.selected = true; sel.appendChild(opt); });
    sel.addEventListener('change', function () { obj[key] = sel.value; updateStatus(); });
    return h('div', {}, h('label', { for: id, text: label }), sel);
  }
  function button(text, onClick, cls, aria) {
    return h('button', { type: 'button', class: 'btn ' + (cls || ''), 'aria-label': aria || null, onclick: onClick, text: text });
  }

  // ---------- pictures: shrink in the browser, then upload ----------
  function loadBitmap(file) {
    if (window.createImageBitmap) return createImageBitmap(file);
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('This file is not a picture the browser can open.')); };
      img.src = url;
    });
  }
  function toBlob(canvas, type, q) { return new Promise(function (resolve) { canvas.toBlob(resolve, type, q); }); }
  async function shrink(file) {
    var bitmap = await loadBitmap(file);
    var w0 = bitmap.width, h0 = bitmap.height;
    var scale = Math.min(1, 1600 / Math.max(w0, h0));
    var canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w0 * scale));
    canvas.height = Math.max(1, Math.round(h0 * scale));
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    var qualities = [0.82, 0.7, 0.6, 0.5, 0.4];
    for (var i = 0; i < qualities.length; i++) {
      var blob = await toBlob(canvas, 'image/webp', qualities[i]);
      if (!blob || blob.type !== 'image/webp') blob = await toBlob(canvas, 'image/jpeg', qualities[i]);
      if (blob && blob.size <= 1.4 * 1024 * 1024) return blob;
    }
    throw new Error('This picture is too large even after shrinking. Try a smaller one.');
  }
  // holder[key] is {src, alt} or null
  function imageBlock(holder, key, title) {
    var current = holder[key];
    var note = h('p', { class: 'help', id: nextId(), 'aria-live': 'polite' });
    var fileInput = h('input', { type: 'file', accept: 'image/*', class: 'hidden-file', tabindex: '-1', 'aria-hidden': 'true' });
    fileInput.addEventListener('change', async function () {
      var file = fileInput.files && fileInput.files[0];
      if (!file) return;
      note.textContent = 'Shrinking and uploading...';
      try {
        var blob = await shrink(file);
        var r = await api('PUT', '/api/upload', blob, blob.type);
        if (!r.ok) throw new Error((r.data && r.data.error) || 'Upload failed.');
        holder[key] = { src: r.data.src, alt: (holder[key] && holder[key].alt) || '' };
        render();
      } catch (e) {
        note.textContent = 'Could not add the picture: ' + e.message;
      }
    });
    var preview = current
      ? h('img', { class: 'preview', src: pic(current.src), alt: current.alt || 'Preview' })
      : h('div', { class: 'preview thumb empty', text: 'No picture yet. The site shows a labelled placeholder.' });
    return h('div', { class: 'card' },
      h('h3', { text: title }),
      h('div', { class: 'row' }, preview,
        h('div', { class: 'grow' },
          h('div', { class: 'row' },
            button(current ? 'Replace picture' : 'Choose picture', function () { fileInput.click(); }, 'primary'),
            current ? button('Remove picture', function () { holder[key] = null; render(); }, 'danger') : null),
          fileInput, note,
          current ? textField('Describe the picture (alt text)', current, 'alt', { help: 'One short sentence for people who cannot see it. Required.' }) : null,
          h('p', { class: 'help', text: 'Pictures are shrunk to fit (up to 1600 pixels) so the site stays fast.' }))));
  }

  // ---------- tabs ----------
  function seriesName(id) { var s = state.content.series.filter(function (x) { return x.id === id; })[0]; return s ? s.label : id; }


  // ---------- add many pictures at once (each becomes a hidden draft work) ----------
  function titleFromFile(name, n) {
    var base = name.replace(/\.[^.]+$/, '').replace(/[_\-]+/g, ' ').trim();
    if (!base || /^(img|dsc|dscn|pxl|photo|image|screenshot|whatsapp image)?[\s\d]*$/i.test(base)) return 'Untitled work ' + n;
    return base.replace(/\b\w/g, function (ch) { return ch.toUpperCase(); }).slice(0, 120);
  }
  async function bulkAdd(files, note) {
    var c = state.content, added = 0, failed = [];
    if (c.series.length === 0) { state.errors = ['Add at least one series first (Series tab).']; render(); return; }
    for (var i = 0; i < files.length; i++) {
      note.textContent = 'Adding picture ' + (i + 1) + ' of ' + files.length + '...';
      try {
        var blob = await shrink(files[i]);
        var r = await api('PUT', '/api/upload', blob, blob.type);
        if (!r.ok) throw new Error((r.data && r.data.error) || 'Upload failed.');
        var title = titleFromFile(files[i].name, c.artworks.length + 1);
        c.artworks.push({ slug: slugify(title), title: title, series: c.series[0].id, year: '', medium: '', size: '', availability: '', description: '', image: { src: r.data.src, alt: title }, featured: false, published: false, _fresh: true });
        added++;
      } catch (e) { failed.push(files[i].name + ' (' + e.message + ')'); }
    }
    state.errors = [];
    state.notice = added + ' picture(s) added as hidden drafts. Open each one to set the title and describe the picture, then tick Published.' + (failed.length ? ' Could not add: ' + failed.join('; ') + '.' : '');
    render();
  }
  function bulkButton() {
    var note = h('p', { class: 'help', 'aria-live': 'polite', id: 'bulknote' });
    var input = h('input', { type: 'file', accept: 'image/*', multiple: true, class: 'hidden-file', tabindex: '-1', 'aria-hidden': 'true', id: 'bulkinput' });
    input.addEventListener('change', function () { var files = Array.prototype.slice.call(input.files || []); if (files.length) bulkAdd(files, note); });
    return h('div', {}, button('Add many pictures', function () { input.click(); }), input, note);
  }

  function worksTab() {
    var c = state.content;
    if (state.editing >= 0 && c.artworks[state.editing]) return workForm(c.artworks[state.editing], state.editing);
    return h('div', {},
      h('div', { class: 'row spread' }, h('p', { class: 'muted', text: c.artworks.length + ' work(s). Only published works appear on the site. The order here is the order on the site.' }),
        h('div', { class: 'row' }, bulkButton(),
        button('Add work', function () {
          if (c.series.length === 0) { state.errors = ['Add at least one series first (Series tab).']; render(); return; }
          c.artworks.push({ slug: 'new-work', title: 'New work', series: c.series[0].id, year: '', medium: '', size: '', availability: '', description: '', image: null, featured: false, published: false, _fresh: true });
          state.editing = c.artworks.length - 1; render();
        }, 'primary'))),
      c.artworks.map(function (w, i) {
        var thumb = w.image ? h('img', { class: 'thumb', src: pic(w.image.src), alt: '' }) : h('div', { class: 'thumb empty', text: 'No picture' });
        return h('div', { class: 'card row' }, thumb,
          h('div', { class: 'grow' }, h('h3', { text: w.title || '(no title)' }), h('p', { class: 'muted', text: seriesName(w.series) }),
            h('div', { class: 'row' }, h('span', { class: 'badge' + (w.published ? ' on' : ''), text: w.published ? 'Published' : 'Hidden' }), w.featured ? h('span', { class: 'badge on', text: 'Featured on home page' }) : null)),
          h('div', { class: 'row' },
            button('Edit', function () { state.editing = i; render(); }, '', 'Edit ' + w.title),
            button('\u2191', function () { move(c.artworks, i, -1); render(); }, 'small', 'Move ' + w.title + ' up'),
            button('\u2193', function () { move(c.artworks, i, 1); render(); }, 'small', 'Move ' + w.title + ' down'),
            button('Delete', function () { if (window.confirm('Delete "' + w.title + '"?')) { c.artworks.splice(i, 1); render(); } }, 'danger', 'Delete ' + w.title)));
      }));
  }

  function workForm(w, i) {
    var c = state.content;
    var addr = h('p', { class: 'help', text: 'Page address: /gallery/' + w.slug });
    return h('div', {},
      h('div', { class: 'row spread' }, h('h2', { text: 'Edit work' }), button('Back to all works', function () { state.editing = -1; render(); })),
      h('div', { class: 'card' },
        textField('Title', w, 'title', { onInput: function (v) { if (w._fresh) { w.slug = slugify(v); addr.textContent = 'Page address: /gallery/' + w.slug; } } }),
        addr,
        h('div', { class: 'grid2' },
          selectField('Series', w, 'series', c.series),
          textField('Year', w, 'year'), textField('Medium', w, 'medium'), textField('Size', w, 'size'), textField('Availability', w, 'availability')),
        textField('Description', w, 'description', { multiline: true, rows: 6, help: 'Leave a blank line between paragraphs.' }),
        checkField('Published (show this work on the site)', w, 'published', 'Hidden works are saved but nobody sees them.'),
        checkField('Featured (show on the home page)', w, 'featured', 'If no work is featured, the home page shows the first six published works.')),
      imageBlock(w, 'image', 'Picture'),
      h('div', { class: 'row' }, button('Done', function () { state.editing = -1; render(); }, 'primary'),
        button('Delete this work', function () { if (window.confirm('Delete "' + w.title + '"?')) { c.artworks.splice(i, 1); state.editing = -1; render(); } }, 'danger')));
  }

  function seriesTab() {
    var c = state.content;
    return h('div', {},
      h('div', { class: 'row spread' }, h('p', { class: 'muted', text: 'Series group your works. Visitors can filter the gallery by series.' }),
        button('Add series', function () { c.series.push({ id: newId('series'), label: 'New series' }); render(); }, 'primary')),
      c.series.map(function (s, i) {
        var used = c.artworks.filter(function (a) { return a.series === s.id; }).length;
        return h('div', { class: 'card row' }, textField('Series name', s, 'label', { class: 'grow' }),
          h('div', { class: 'row' },
            button('\u2191', function () { move(c.series, i, -1); render(); }, 'small', 'Move series up'),
            button('\u2193', function () { move(c.series, i, 1); render(); }, 'small', 'Move series down'),
            used > 0 ? h('span', { class: 'help', text: 'Used by ' + used + ' work(s)' }) : button('Delete', function () { c.series.splice(i, 1); render(); }, 'danger', 'Delete series ' + s.label)));
      }));
  }

  function siteTab() {
    var s = state.content.settings;
    return h('div', { class: 'card' },
      h('h2', { text: 'Home page and site' }),
      textField('Site name (shown in the header and the browser tab)', s, 'siteName'),
      textField('Home page title', s, 'heroTitle'),
      textField('Home page introduction', s, 'heroBody', { multiline: true, rows: 4 }),
      checkField('Show the "Placeholder" labels', s, 'showPlaceholderLabel', 'Turn this off when your real content is in.'),
      checkField('Let search engines (Google) find the site', s, 'allowSearchIndexing', 'Keep this off until the Launch tab says you are ready.'));
  }

  function aboutTab() {
    var a = state.content.about;
    return h('div', {},
      h('div', { class: 'card' }, h('h2', { text: 'About the artist' }),
        textField('Story', a, 'story', { multiline: true, rows: 10, help: 'Leave a blank line between paragraphs. The first two appear on the home page.' }),
        textField('Approach', a, 'approach', { multiline: true, rows: 6 })),
      imageBlock(a, 'portrait', 'Portrait'));
  }

  function listTab(title, intro, list, fields, makeNew, addLabel) {
    return h('div', {},
      h('div', { class: 'row spread' }, h('p', { class: 'muted', text: intro }), button(addLabel, function () { list.push(makeNew()); render(); }, 'primary')),
      list.length === 0 ? h('p', { class: 'muted', text: 'Nothing here yet.' }) : null,
      list.map(function (item, i) {
        return h('div', { class: 'card' },
          h('div', { class: 'grid2' }, fields.map(function (f) { return textField(f.label, item, f.key, { multiline: f.multiline, rows: 3, class: f.wide ? '' : '' }); })),
          h('div', { class: 'row' },
            button('\u2191', function () { move(list, i, -1); render(); }, 'small', 'Move up'),
            button('\u2193', function () { move(list, i, 1); render(); }, 'small', 'Move down'),
            button('Delete', function () { list.splice(i, 1); render(); }, 'danger', 'Delete ' + (item.title || 'item'))));
      }));
  }

  function achievementsTab() {
    var c = state.content;
    return h('div', {}, h('h2', { text: 'Achievements' }),
      listTab('Achievements', 'Awards, exhibitions, press. Add only what is true and that you are happy to share.', c.achievements,
        [{ label: 'Year', key: 'year' }, { label: 'Title', key: 'title' }, { label: 'Place', key: 'place' }, { label: 'Details (optional)', key: 'description', multiline: true }],
        function () { return { id: newId('achievement'), year: '', title: 'New achievement', place: '', description: '' }; }, 'Add achievement'));
  }

  function servicesTab() {
    var c = state.content;
    return h('div', {}, h('h2', { text: 'Services' }),
      listTab('Services', 'What you offer. Shown as cards on the Services page and the home page.', c.services,
        [{ label: 'Name', key: 'title' }, { label: 'Description', key: 'body', multiline: true }],
        function () { return { id: newId('service'), title: 'New service', body: '' }; }, 'Add service'),
      h('h2', { text: 'How a commission works (steps)' }),
      listTab('Steps', 'The steps a customer goes through, in order. Shown on the Services page.', c.steps,
        [{ label: 'Step name', key: 'title' }, { label: 'Description', key: 'body', multiline: true }],
        function () { return { id: newId('step'), title: 'New step', body: '' }; }, 'Add step'));
  }

  function contactTab() {
    var k = state.content.contact;
    return h('div', { class: 'card' }, h('h2', { text: 'Contact details' }),
      h('p', { class: 'help', text: 'Leave a field empty to show "Pending" on the Contact page.' }),
      h('div', { class: 'grid2' },
        textField('Email', k, 'email'), textField('WhatsApp number', k, 'whatsapp'), textField('Instagram', k, 'instagram'),
        textField('Location', k, 'location'), textField('Contact hours', k, 'hours')));
  }


  var TAB_OF = { 'Works': 'works', 'Home & site': 'site', 'About': 'about', 'Services': 'services', 'Contact': 'contact', 'Achievements': 'achievements' };
  function runLaunch() {
    api('POST', '/api/launch', state.content).then(function (r) {
      if (r.status === 401) { state.view = 'login'; render(); return; }
      if (!r.ok) { state.errors = (r.data && r.data.errors) || ['Could not check.']; state.launch = null; }
      else { state.errors = []; state.launch = r.data.report; state.launchStamp = JSON.stringify(state.content); }
      render();
    });
  }
  function launchTab() {
    var r = state.launch;
    var groups = [['blocker', 'Fix before launch', 'Do not show the site to the world until these are done.'], ['warning', 'Worth fixing', 'You can launch, but these look unfinished.'], ['info', 'Good to know', '']];
    return h('div', {},
      h('h2', { text: 'Ready to launch?' }),
      h('p', { class: 'muted', text: 'Checks your current changes (even unsaved ones) against a list of things to finish before you show the site to the world. Nothing is changed.' }),
      button('Check now', runLaunch, 'primary'),
      r ? h('div', {},
        state.launchStamp !== JSON.stringify(state.content) ? h('p', { class: 'help', id: 'stale', text: 'Out of date: you changed things since this check. Press "Check now" to update the list.' }) : null,
        h('div', { class: r.ready ? 'notice' : 'errors', role: 'status', text: r.ready ? 'No blockers. You can launch.' : r.blockers + ' thing(s) to fix before launch.' }),
        groups.map(function (g) {
          var items = r.items.filter(function (i) { return i.level === g[0]; });
          if (!items.length) return null;
          return h('div', {}, h('h3', { text: g[1] }), g[2] ? h('p', { class: 'help', text: g[2] }) : null,
            items.map(function (i) {
              return h('div', { class: 'card row spread' }, h('div', { class: 'grow' }, h('span', { class: 'badge' + (i.level === 'blocker' ? '' : ' on'), text: i.where }), h('p', { text: i.message })),
                button('Go to ' + i.where, function () { state.tab = TAB_OF[i.where] || 'works'; state.editing = -1; render(); }, 'small'));
            }));
        })) : null);
  }

  var TABS = [['works', 'Works', worksTab], ['series', 'Series', seriesTab], ['site', 'Home & site', siteTab], ['about', 'About', aboutTab],
    ['achievements', 'Achievements', achievementsTab], ['services', 'Services', servicesTab], ['contact', 'Contact', contactTab], ['launch', 'Launch', launchTab]];

  // ---------- actions ----------
  function save() {
    state.busy = true; updateStatus();
    return api('PUT', '/api/content', { baseRevision: state.revision, content: state.content }).then(function (r) {
      state.busy = false;
      if (r.status === 401) { state.view = 'login'; render(); return; }
      if (!r.ok) {
        state.errors = (r.data && r.data.errors) || [(r.data && r.data.error) || 'Could not save.'];
        if (r.status === 409) state.conflict = true;
        state.notice = '';
      } else {
        state.content = r.data.content; state.unused = r.data.unused; state.revision = r.data.revision; state.status = r.data.status;
        state.savedJson = JSON.stringify(state.content); state.errors = [];
        state.notice = 'Draft saved. Visitors will see it after you press Publish.';
        if (state.editing >= state.content.artworks.length) state.editing = -1;
      }
      render(); window.scrollTo(0, 0);
    });
  }
  function logout() { api('POST', '/api/logout').then(function () { state.view = 'login'; state.content = null; window.onbeforeunload = null; render(); }); }
  function publish(force) {
    if (isDirty()) { state.errors = ['Save your changes first, then press Publish.']; state.notice = ''; render(); window.scrollTo(0, 0); return; }
    state.busy = true; updateStatus();
    return api('POST', '/api/publish', { force: force === true }).then(function (r) {
      state.busy = false;
      if (r.status === 401) { state.view = 'login'; render(); return; }
      if (r.status === 409 && r.data && r.data.needsConfirm) {
        var n = r.data.report.blockers;
        if (window.confirm(n + ' thing(s) in the Launch tab are not finished (placeholder text, missing details). Publish anyway?')) return publish(true);
        render(); return;
      }
      if (!r.ok) { state.errors = [(r.data && r.data.error) || 'Could not publish.']; state.notice = ''; }
      else {
        state.errors = []; state.status = r.data.status;
        state.notice = r.data.deployTriggered ? 'Published. The public site is rebuilding and shows the new content in about 1 to 3 minutes.' : (r.data.message || 'Published copy saved.');
      }
      render(); window.scrollTo(0, 0);
    });
  }
  function logoutAll() { if (!window.confirm('Log out on every device?')) return; api('POST', '/api/logout-all').then(function () { state.view = 'login'; state.content = null; window.onbeforeunload = null; render(); }); }
  function publishInfo() {
    var s = state.status;
    if (!s) return null;
    var when = s.publishedAt ? new Date(s.publishedAt).toLocaleString() : 'never';
    return h('div', { class: 'card row spread' },
      h('span', { text: (s.hasUnpublished ? 'Saved draft is NOT live yet. ' : 'Live site matches your saved draft. ') + 'Last published: ' + when + '.' }),
      button('Publish to the website', function () { publish(false); }, 'primary'));
  }
  function cleanUnused() { api('POST', '/api/unused/clean').then(function () { return loadContent(); }); }

  function loadContent() {
    return api('GET', '/api/content').then(function (r) {
      if (r.status === 401) { state.view = 'login'; render(); return; }
      if (!r.ok) { state.view = 'fatal'; state.fatal = (r.data && r.data.error) || 'Could not load the content.'; render(); return; }
      state.content = r.data.content; state.unused = r.data.unused; state.revision = r.data.revision; state.status = r.data.status; state.conflict = false;
      state.savedJson = JSON.stringify(state.content);
      state.view = 'app'; render();
    });
  }

  // ---------- views ----------
  function loginView() {
    var id = nextId(), id2 = nextId(), msg = h('p', { class: 'errors', role: 'alert' });
    msg.hidden = !state.loginError; msg.textContent = state.loginError;
    var input = h('input', { id: id, type: 'password', autocomplete: 'current-password', maxlength: '256' });
    var code = h('input', { id: id2, type: 'text', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: '8' });
    var form = h('form', { onsubmit: function (e) {
      e.preventDefault();
      api('POST', '/api/login', { password: input.value, code: code.value }).then(function (r) {
        input.value = ''; code.value = '';
        if (r.ok) { state.loginError = ''; return loadContent(); }
        state.loginError = (r.data && r.data.error) || 'Could not log in.'; render();
      });
    } }, h('h1', { text: 'Site admin' }), h('p', { class: 'muted', text: 'Private. Only the site owner can log in.' }), msg,
      h('label', { for: id, text: 'Password' }), input,
      state.totpRequired ? h('div', {}, h('label', { for: id2, text: '6-digit code from your authenticator app' }), code) : null,
      h('p', {}, h('button', { type: 'submit', class: 'btn primary', text: 'Log in' })));
    return h('div', { class: 'login' }, form);
  }

  function appView() {
    var c = state.content;
    var panel = null;
    TABS.forEach(function (t) { if (t[0] === state.tab) panel = t[2](); });
    return h('div', {},
      h('div', { class: 'topbar' }, h('div', { class: 'wrap' },
        h('h1', { text: 'Site admin' }),
        h('div', { class: 'actions' }, h('span', { id: 'status', class: 'status clean', text: 'All changes saved' }),
          h('button', { id: 'save', type: 'button', class: 'btn primary', onclick: save, text: 'Save changes' }),
          h('a', { class: 'btn', href: SITE_URL, target: '_blank', rel: 'noopener', text: 'View site' }),
          button('Log out', logout), button('Log out everywhere', logoutAll, 'small')))),
      h('div', { class: 'wrap' },
        state.errors.length ? h('div', { class: 'errors', role: 'alert' }, h('strong', { text: 'Not saved. Please fix:' }), h('ul', {}, state.errors.map(function (e) { return h('li', { text: e }); }))) : null,
        state.notice ? h('div', { class: 'notice', role: 'status', text: state.notice }) : null,
        publishInfo(),
        state.unused.length ? h('div', { class: 'card row spread' }, h('span', { text: state.unused.length + ' picture file(s) are no longer used by any page.' }), button('Delete unused pictures', cleanUnused, 'small')) : null,
        h('div', { class: 'tabs', role: 'tablist' }, TABS.map(function (t) {
          return h('button', { type: 'button', role: 'tab', class: 'tab', 'aria-selected': state.tab === t[0] ? 'true' : 'false', onclick: function () { state.tab = t[0]; state.editing = -1; render(); }, text: t[1] });
        })),
        h('div', { role: 'tabpanel' }, panel),
        h('div', { class: 'help-box' }, h('strong', { text: 'How your changes reach the public site' }),
          h('ol', {}, h('li', { text: 'Edit, then click "Save changes". This saves a private draft only.' }),
            h('li', { text: 'Click "Publish to the website". Visitors see the new content after the rebuild (1 to 3 minutes).' }),
            h('li', { text: 'Pictures are shrunk in your browser before upload. Keep each page description short and clear.' })))));
  }

  function render() {
    app.textContent = '';
    if (state.view === 'login') app.appendChild(loginView());
    else if (state.view === 'app') { app.appendChild(appView()); updateStatus(); }
    else if (state.view === 'fatal') app.appendChild(h('div', { class: 'fatal' }, h('h1', { text: 'The admin has a problem' }), h('p', { class: 'errors', text: state.fatal }), h('p', { text: 'Reload this page. If it stays, see DEPLOYMENT_ONLINE.md (Troubleshooting). Nothing was changed.' })));
    else app.appendChild(h('p', { class: 'muted', text: 'Loading...' }));
  }

  // start
  render();
  api('GET', '/api/session').then(function (r) {
    state.totpRequired = !!(r.data && r.data.totpRequired);
    if (r.data && r.data.authenticated) return loadContent();
    state.view = 'login'; render();
  });
})();
