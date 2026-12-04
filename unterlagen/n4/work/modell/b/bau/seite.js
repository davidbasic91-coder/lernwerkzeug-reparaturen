// Paginate the hidden source chapters into fixed A4 pages, then fill page numbers, TOC, rail and progress.
(function () {
  const out = document.getElementById('out');
  const src = document.getElementById('src');
  const RAIL = ['Start', 'Kap. 1', 'Kap. 2', 'Kap. 3', 'Kap. 4', 'Kap. 5', 'Kap. 6', 'Kap. 7', 'Kap. 8', 'Kap. 9', 'Kap. 10'];

  function newPage(kap, cont) {
    const p = document.createElement('div');
    const role = kap.dataset.role;
    p.className = 'page r-' + role + (kap.dataset.quer === '1' ? ' quer' : '');
    p.dataset.kapnum = kap.dataset.num;
    p.innerHTML =
      '<div class="band"><span class="band-chip">Kapitel ' + kap.dataset.num + '</span>' +
      '<span class="band-t"></span>' + (cont ? '<span class="band-fs">Fortsetzung</span>' : '') +
      '<span class="prog"><i></i></span></div><div class="body"></div>';
    p.querySelector('.band-t').textContent = kap.dataset.title;
    if (kap.dataset.title.length > 45) p.querySelector('.band-t').classList.add('lang');
    if (!cont) p.id = 'kap-' + kap.dataset.num;
    out.appendChild(p);
    return p.querySelector('.body');
  }
  const over = b => b.scrollHeight > b.clientHeight + 1;

  function placeTable(blk, kap, state) {
    const tbl = blk.querySelector('table');
    const rows = Array.from(tbl.tBodies[0].rows);
    let i = 0;
    while (i < rows.length) {
      const piece = document.createElement('div');
      piece.className = 'blk table';
      const t = tbl.cloneNode(false);
      t.appendChild(tbl.tHead.cloneNode(true));
      const tb = document.createElement('tbody');
      t.appendChild(tb);
      piece.appendChild(t);
      state.body.appendChild(piece);
      let n = 0;
      while (i < rows.length) {
        tb.appendChild(rows[i].cloneNode(true));
        if (over(state.body)) { tb.lastChild.remove(); break; }
        i++; n++;
      }
      if (n === 0) {
        piece.remove();
        if (state.body.children.length === 0) { // a single row taller than a page: place it anyway, flag it
          tb.appendChild(rows[i].cloneNode(true)); state.body.appendChild(piece); i++;
          state.body.closest('.page').dataset.over = '1';
        }
      }
      if (i < rows.length) {
        // keep a caption that ended up alone at the bottom together with the table
        state.body = newPage(kap, true);
      }
    }
  }

  src.querySelectorAll('section.kap').forEach(kap => {
    const state = { body: newPage(kap, false) };
    const blks = Array.from(kap.children);
    for (let k = 0; k < blks.length; k++) {
      const blk = blks[k];
      if (blk.classList.contains('table')) { placeTable(blk, kap, state); continue; }
      const node = blk.cloneNode(true);
      state.body.appendChild(node);
      if (over(state.body)) {
        node.remove();
        // move trailing keep-with-next blocks (headings, captions) along
        const carry = [];
        while (state.body.lastChild && state.body.lastChild.classList.contains('keep')) carry.unshift(state.body.removeChild(state.body.lastChild));
        state.body = newPage(kap, true);
        carry.forEach(c => state.body.appendChild(c));
        state.body.appendChild(node);
        if (over(state.body) && !blk.classList.contains('table')) state.body.closest('.page').dataset.over = '1';
      } else if (blk.classList.contains('keep') && blks[k + 1] && blks[k + 1].classList.contains('table')) {
        // caption/heading directly before a table: needs room for header + first row
        const t = blks[k + 1].querySelector('table');
        const probe = document.createElement('div');
        probe.className = 'blk table';
        const tt = t.cloneNode(false);
        tt.appendChild(t.tHead.cloneNode(true));
        const tb = document.createElement('tbody'); tb.appendChild(t.tBodies[0].rows[0].cloneNode(true)); tt.appendChild(tb);
        probe.appendChild(tt);
        state.body.appendChild(probe);
        const tooTight = over(state.body);
        probe.remove();
        if (tooTight) {
          const carry = [];
          while (state.body.lastChild && state.body.lastChild.classList.contains('keep')) carry.unshift(state.body.removeChild(state.body.lastChild));
          state.body = newPage(kap, true);
          carry.forEach(c => state.body.appendChild(c));
        }
      }
    }
  });
  src.remove();

  // page furniture
  const pages = Array.from(out.querySelectorAll('.page'));
  const firstPage = {};
  pages.forEach((p, idx) => {
    const nr = idx + 1;
    const kn = p.dataset.kapnum;
    if (kn && !(kn in firstPage)) firstPage[kn] = nr;
    if (p.classList.contains('cover')) return;
    const rail = document.createElement('nav');
    rail.className = 'rail';
    RAIL.forEach((r, i) => {
      const a = document.createElement('a');
      a.href = i === 0 ? '#inhalt' : '#kap-' + i;
      a.innerHTML = '<span>' + r + '</span>';
      if (String(i) === kn) a.className = 'on';
      rail.appendChild(a);
    });
    p.appendChild(rail);
    const f = document.createElement('div');
    f.className = 'foot';
    const t = p.querySelector('.band-t').textContent;
    f.innerHTML = '<div class="f-box"><b>Modelllektion</b>Merkmal 9</div><div class="f-kap"><b></b><span></span></div><div class="f-nr">' + nr + '</div>';
    f.querySelector('.f-kap b').textContent = kn === '0' ? 'Start' : 'Kapitel ' + kn;
    f.querySelector('.f-kap span').textContent = t;
    p.appendChild(f);
  });
  out.querySelector('.toc-page').id = 'inhalt';
  // progress bar per chapter
  const byKap = {};
  pages.forEach(p => { const k = p.dataset.kapnum; if (k && k !== '0') (byKap[k] = byKap[k] || []).push(p); });
  Object.values(byKap).forEach(list => list.forEach((p, i) => {
    p.querySelector('.prog i').style.width = ((i + 1) / list.length * 100) + '%';
  }));
  document.querySelectorAll('.toc-p').forEach(s => { s.textContent = firstPage[s.dataset.kap]; });
  document.body.dataset.pages = pages.length;
  document.body.dataset.over = pages.filter(p => p.dataset.over === '1').length;
  document.body.dataset.done = '1';
})();
