// The PDF engine and worker are loaded locally, only after a document is opened.
// pdfjs-dist 6.5.438 (legacy build), Mozilla, Apache 2.0. See pdfjs-LICENSE.txt.
(() => {
  if (!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;

  const reader = document.createElement('dialog');
  reader.id = 'pdf-reader';
  reader.setAttribute('aria-labelledby', 'pdf-title');
  reader.innerHTML = `
    <header>
      <div class="pdf-heading"><span></span><h2 id="pdf-title"></h2></div>
      <div class="pdf-tools" role="group" aria-label="Page and zoom controls">
        <label><input aria-label="Go to page" type="text" inputmode="numeric" enterkeyhint="go" maxlength="4" value="1"> / <span></span></label>
        <button type="button" aria-label="Zoom out" title="Zoom out">−</button>
        <button type="button" aria-label="Reset zoom" title="Reset zoom">100%</button>
        <button type="button" aria-label="Zoom in" title="Zoom in">+</button>
      </div>
      <a download aria-label="Download PDF" title="Download PDF">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>
      </a>
      <button type="button" class="pdf-close" autofocus aria-label="Close document" title="Close">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14m0-14L5 19"/></svg>
      </button>
    </header>
    <div class="pdf-scroll" tabindex="0" role="region" aria-label="Document pages"></div>`;
  document.body.append(reader);

  const pane = reader.querySelector('.pdf-scroll');
  const controls = reader.querySelector('.pdf-tools');
  const number = controls.querySelector('input');
  const [minus, reset, plus] = controls.querySelectorAll('button');
  const zooms = [0.5, 0.65, 0.8, 1, 1.25, 1.5, 1.75, 2, 2.5, 3];
  const normal = zooms.indexOf(1);
  let current;

  function discard(session, sheet) {
    const job = session.active.get(sheet);
    if (!job) return;
    session.active.delete(sheet);
    job.render?.cancel();
    job.text?.cancel();
    sheet.replaceChildren();
    job.page?.cleanup();
  }

  function dispose() {
    if (!current) return;
    const session = current;
    current = null;
    cancelAnimationFrame(session.frame);
    for (const sheet of session.active.keys()) discard(session, sheet);
    session.task?.destroy().catch(() => {});
    pane.replaceChildren();
  }

  async function paint(session, sheet) {
    const job = {};
    session.active.set(sheet, job);
    const stale = () => session.active.get(sheet) !== job;
    try {
      const page = await session.pdf.getPage(Number(sheet.dataset.page));
      if (stale()) return;
      job.page = page;
      const natural = page.getViewport({ scale: 1 });
      sheet.style.aspectRatio = natural.width + ' / ' + natural.height;
      const viewport = page.getViewport({ scale: sheet.clientWidth / natural.width });
      const density = Math.min(Math.max(1.5, devicePixelRatio), 2.5,
        Math.sqrt(5000000 / (viewport.width * viewport.height)));
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width * density);
      canvas.height = Math.ceil(viewport.height * density);
      canvas.setAttribute('aria-hidden', 'true');
      job.render = page.render({
        canvasContext: canvas.getContext('2d'), viewport,
        transform: [density, 0, 0, density, 0, 0]
      });
      await job.render.promise;
      if (stale()) return;
      sheet.append(canvas);
      // Keep native selection and a readable text layer over each visible page.
      const layer = document.createElement('div');
      layer.className = 'pdf-text';
      layer.style.setProperty('--total-scale-factor', viewport.scale * viewport.userUnit);
      sheet.append(layer);
      job.text = new session.lib.TextLayer({
        textContentSource: page.streamTextContent(), container: layer, viewport
      });
      await job.text.render();
    } catch (error) {
      if (stale() || sheet.querySelector('canvas')) return;
      sheet.textContent = 'Could not display this page. Download the PDF to read it.';
    }
  }

  // Keep only the pages around the viewport in memory, even for long reports.
  function refresh() {
    if (!current?.sheets) return;
    const session = current;
    if (session.frame) return;
    session.frame = requestAnimationFrame(() => {
      session.frame = 0;
      const y = pane.scrollTop;
      const h = pane.clientHeight;
      const near = [];
      for (const sheet of session.sheets) {
        const top = sheet.offsetTop;
        const bottom = top + sheet.offsetHeight;
        if (top <= y + Math.min(h / 2, sheet.offsetHeight / 2)) session.page = Number(sheet.dataset.page);
        if (bottom >= y - h * 0.7 && top <= y + h * 1.7) near.push(sheet);
      }
      if (y > 0 && y + h >= pane.scrollHeight - 1) session.page = session.sheets.length;
      for (const sheet of session.active.keys()) {
        if (!near.includes(sheet)) discard(session, sheet);
      }
      for (const sheet of near) {
        if (!session.active.has(sheet)) paint(session, sheet);
      }
      if (document.activeElement !== number) number.value = session.page;
    });
  }

  function layout(zoom) {
    if (!current?.sheets) return;
    const session = current;
    const { stack, sheets } = session;
    const first = sheets.find(el => el.offsetTop + el.offsetHeight > pane.scrollTop) || sheets.at(-1);
    const fraction = Math.max(0, (pane.scrollTop - first.offsetTop) / first.offsetHeight);
    session.zoom = zoom;
    const scale = zooms[zoom];
    minus.disabled = zoom === 0;
    plus.disabled = zoom === zooms.length - 1;
    reset.textContent = Math.round(scale * 100) + '%';
    const width = Math.floor(Math.min(pane.clientWidth - 24, session.landscape ? 920 : 760) * scale);
    if (session.width === width) return;
    session.width = width;
    for (const sheet of session.active.keys()) discard(session, sheet);
    stack.style.width = width + 'px';
    pane.scrollTop = Math.max(0, first.offsetTop + fraction * first.offsetHeight - (fraction ? 0 : 12));
    pane.scrollLeft = (pane.scrollWidth - pane.clientWidth) / 2;
    refresh();
  }

  function jump(page) {
    if (!current?.sheets) return;
    const next = Number.isInteger(page) ? Math.min(current.sheets.length, Math.max(1, page)) : current.page;
    number.value = next;
    pane.scrollTop = current.sheets[next - 1].offsetTop - 12;
    refresh();
  }

  async function open(link) {
    dispose();
    const session = current = { active: new Map(), zoom: normal, page: 1 };
    const title = link.dataset.pdfTitle || link.closest('.item, .sheet-row')?.querySelector('h3, h2')?.textContent.trim() || link.textContent.trim();
    reader.querySelector('h2').textContent = title;
    reader.querySelector('.pdf-heading span').textContent = link.dataset.pdf + ' · PDF';
    reader.querySelector('a').href = link.href;
    controls.hidden = true;
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    status.textContent = 'Loading PDF…';
    pane.append(status);
    reader.showModal();
    try {
      const lib = await import('./pdf.min.js');
      if (session !== current) return;
      lib.GlobalWorkerOptions.workerSrc = new URL('pdf.worker.min.js', document.baseURI).href;
      session.lib = lib;
      session.task = lib.getDocument({ url: link.href, useWasm: false, isEvalSupported: false });
      session.pdf = await session.task.promise;
      if (session !== current) return;
      const first = await session.pdf.getPage(1);
      if (session !== current) return;
      const { width, height } = first.getViewport({ scale: 1 });
      session.landscape = width > height;
      const stack = session.stack = document.createElement('div');
      stack.className = 'pdf-stack';
      session.sheets = Array.from({ length: session.pdf.numPages }, (_, index) => {
        const sheet = document.createElement('div');
        sheet.className = 'pdf-sheet';
        sheet.style.aspectRatio = width + ' / ' + height;
        sheet.dataset.page = index + 1;
        sheet.setAttribute('role', 'group');
        sheet.setAttribute('aria-label', 'Page ' + (index + 1));
        stack.append(sheet);
        return sheet;
      });
      controls.querySelector('span').textContent = session.pdf.numPages;
      controls.hidden = false;
      number.value = 1;
      pane.replaceChildren(stack);
      pane.scrollTop = 0;
      layout(normal);
    } catch (error) {
      if (session !== current) return;
      controls.hidden = true;
      status.textContent = 'Preview unavailable. Use the download button above to read this PDF.';
      pane.replaceChildren(status);
    }
  }

  document.querySelectorAll('a[data-pdf]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      open(link);
    });
  });
  pane.addEventListener('scroll', refresh, { passive: true });
  new ResizeObserver(() => { if (current) layout(current.zoom); }).observe(pane);
  minus.addEventListener('click', () => layout(current.zoom - 1));
  plus.addEventListener('click', () => layout(current.zoom + 1));
  reset.addEventListener('click', () => layout(normal));
  number.addEventListener('focus', () => number.select());
  number.addEventListener('change', () => jump(number.value.trim() ? Number(number.value) : current.page));
  reader.addEventListener('keydown', event => {
    if (!current?.sheets) return;
    if (event.target === number) {
      if (event.key === 'Enter') pane.focus({ preventScroll: true });
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      jump(current.page + (event.key === 'ArrowLeft' ? -1 : 1));
    } else if (['ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(event.key)) {
      pane.focus({ preventScroll: true });
    }
  });
  reader.querySelector('.pdf-close').addEventListener('click', () => reader.close());
  reader.addEventListener('click', event => {
    if (event.target === reader) reader.close();
  });
  reader.addEventListener('close', () => { if (!reader.open) dispose(); });
})();

