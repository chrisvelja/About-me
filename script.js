(function(){
  var root = document.documentElement;
  var toggle = document.getElementById('theme-toggle');
  var sun = document.getElementById('icon-sun');
  var moon = document.getElementById('icon-moon');
  function applyTheme(t){
    if(t){ root.setAttribute('data-theme', t); }
    var isDark = t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches);
    sun.style.display = isDark ? 'none' : 'block';
    moon.style.display = isDark ? 'block' : 'none';
  }
  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch(e){}
  applyTheme(saved);
  toggle.addEventListener('click', function(){
    var current = root.getAttribute('data-theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    var next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch(e){}
  });

  var pages = document.querySelectorAll('.page');
  var navBtns = document.querySelectorAll('.nav-btn');
  function showPage(id){
    if(!document.getElementById('page-' + id)) id = 'me';
    pages.forEach(function(p){ p.hidden = p.id !== 'page-' + id; });
    navBtns.forEach(function(b){ b.classList.toggle('is-active', b.dataset.page === id); });
    window.scrollTo(0, 0);
  }
  navBtns.forEach(function(b){
    b.addEventListener('click', function(){ showPage(b.dataset.page); history.replaceState(null, '', '#' + b.dataset.page); });
  });
  document.querySelectorAll('[data-goto]').forEach(function(el){
    el.addEventListener('click', function(){ showPage(el.dataset.goto); history.replaceState(null, '', '#' + el.dataset.goto); });
  });

  function addSwipe(el, onPrev, onNext){
    var sx = null, dragged = false;
    el.addEventListener('pointerdown', function(e){ sx = e.clientX; dragged = false; });
    window.addEventListener('pointermove', function(e){ if(sx !== null && Math.abs(e.clientX - sx) > 6) dragged = true; });
    window.addEventListener('pointerup', function(e){
      if(sx === null) return;
      var dx = e.clientX - sx;
      if(dx > 40) onPrev(); else if(dx < -40) onNext();
      sx = null;
    });
    el.wasDragged = function(){ return dragged; };

    var wheelAccum = 0, wheelTimer = null, wheelLocked = false;
    el.addEventListener('wheel', function(e){
      if(Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      if(wheelLocked) return;
      wheelAccum += e.deltaX;
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(function(){ wheelAccum = 0; }, 200);
      if(Math.abs(wheelAccum) > 60){
        wheelLocked = true;
        if(wheelAccum > 0) onNext(); else onPrev();
        wheelAccum = 0;
        setTimeout(function(){ wheelLocked = false; }, 400);
      }
    }, {passive:false});
  }

  var currentSvc = 'spotify';
  try { currentSvc = localStorage.getItem('musicSvc') || 'spotify'; } catch(e){}
  document.querySelectorAll('.svc-btn').forEach(function(b){
    b.classList.toggle('is-active', b.dataset.svc === currentSvc);
    b.addEventListener('click', function(){
      currentSvc = b.dataset.svc;
      document.querySelectorAll('.svc-btn').forEach(function(x){ x.classList.toggle('is-active', x === b); });
      try { localStorage.setItem('musicSvc', currentSvc); } catch(e){}
    });
  });
  function playUrl(a){
    if(currentSvc === 'spotify' && a.spotifyUrl) return a.spotifyUrl;
    var q = encodeURIComponent(a.title + ' ' + a.artist);
    return currentSvc === 'apple' ? 'https://music.apple.com/search?term=' + q : 'https://open.spotify.com/search/' + q;
  }

  function dayLabelFor(iso){
    var d = new Date(iso), now = new Date();
    var d0 = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    var n0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var diff = Math.round((n0 - d0) / 86400000);
    if(diff <= 0) return 'Today';
    if(diff === 1) return 'Yesterday';
    return diff + ' days ago';
  }

  const byId = id => document.getElementById(id);
  const shelf = byId('music-shelf');
  const grid = byId('vinyl-track');
  const stage = grid.parentElement;
  const dialog = byId('vinyl-detail');
  const detailArt = byId('vinyl-disc-pop');
  const closeButton = byId('vinyl-back');
  const shelfPrev = byId('shelf-prev');
  const shelfNext = byId('shelf-next');
  const albumPrev = byId('album-prev');
  const albumNext = byId('album-next');
  const trackList = byId('played-tracks');
  const groupSize = 4;
  let albums = [];
  const songsByAlbum = new Map();
  let groupIndex = 0;
  let detailIndex = 0;
  let closing = false;
  let coverAnimation;
  let infoAnimation;

  function setCover(element, album) {
    element.style.backgroundImage = album.cover ? 'url(' + JSON.stringify(album.cover) + ')' : '';
  }

  function shelfButton(index) {
    return grid.querySelector('[data-album-index="' + index + '"]');
  }

  function renderShelf() {
    const start = groupIndex * groupSize;
    grid.replaceChildren();
    byId('music-day-label').textContent = dayLabelFor(albums[start].playedAt);
    shelfPrev.disabled = groupIndex === 0;
    shelfNext.disabled = start + groupSize >= albums.length;
    albums.slice(start, start + groupSize).forEach((album, offset) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'album-tile';
      button.dataset.albumIndex = start + offset;
      button.setAttribute('aria-haspopup', 'dialog');
      const cover = document.createElement('span');
      cover.className = 'album-thumbnail';
      setCover(cover, album);
      const title = document.createElement('span');
      title.className = 'album-name';
      title.textContent = album.title;
      const artist = document.createElement('span');
      artist.className = 'album-by';
      artist.textContent = album.artist;
      button.append(cover, title, artist);
      button.addEventListener('click', event => {
        if (event.detail === 0 || !stage.wasDragged()) openAlbum(start + offset, cover);
      });
      grid.appendChild(button);
    });
  }

  function moveShelf(step) {
    const next = groupIndex + step;
    if (next < 0 || next * groupSize >= albums.length) return;
    groupIndex = next;
    renderShelf();
  }
  shelfPrev.onclick = () => moveShelf(-1);
  shelfNext.onclick = () => moveShelf(1);
  addSwipe(stage, () => moveShelf(-1), () => moveShelf(1));

  function collectSongs(records) {
    records.forEach(album => {
      if (!album.albumId || !Array.isArray(album.tracks)) return;
      let known = songsByAlbum.get(album.albumId);
      if (!known) songsByAlbum.set(album.albumId, known = new Map());
      album.tracks.forEach(song => {
        if (!song || !song.name) return;
        const key = song.id || song.name;
        const previous = known.get(key);
        if (!previous || song.playedAt > previous.playedAt) known.set(key, song);
      });
    });
  }

  function showAlbum() {
    const album = albums[detailIndex];
    byId('vinyl-title').textContent = album.title;
    byId('vinyl-artist').textContent = album.artist;
    byId('vinyl-played').textContent = 'Played ' + dayLabelFor(album.playedAt).toLowerCase();
    setCover(detailArt, album);
    const songs = Array.from(songsByAlbum.get(album.albumId)?.values() || []);
    songs.sort((a, b) => String(b.playedAt).localeCompare(String(a.playedAt)));
    trackList.replaceChildren(...songs.map(song => {
      const li = document.createElement('li');
      li.textContent = song.name;
      return li;
    }));
    trackList.scrollTop = 0;
    byId('tracks-empty').hidden = songs.length > 0;
    const play = byId('vinyl-play');
    play.href = playUrl(album);
    play.textContent = currentSvc === 'apple' ? 'Open in Apple Music' : 'Open in Spotify';
    albumPrev.disabled = detailIndex === 0;
    albumNext.disabled = detailIndex === albums.length - 1;
  }

  function motionAllowed() {
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches && typeof detailArt.animate === 'function';
  }

  // Animate a copy of the artwork between its two measured positions.
  // The dialog keeps its final layout while only the cover is moving.
  function flyCover(from, to) {
    if (!motionAllowed() || !from.width || !to.width) return Promise.resolve();
    const floating = detailArt.cloneNode(false);
    floating.removeAttribute('id');
    floating.className = 'album-thumbnail album-flying-cover';
    Object.assign(floating.style, {left: to.left + 'px', top: to.top + 'px', width: to.width + 'px', height: to.height + 'px'});
    dialog.appendChild(floating);
    detailArt.style.visibility = 'hidden';
    const dx = from.left - to.left;
    const dy = from.top - to.top;
    const scale = from.width / to.width;
    const flight = floating.animate([
      {transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + scale + ')'},
      {transform: 'none'}
    ], {duration: 380, easing: 'cubic-bezier(.22,.75,.22,1)'});
    coverAnimation = flight;
    return flight.finished.catch(() => {}).then(() => {
      floating.remove();
      if (coverAnimation === flight) {
        detailArt.style.visibility = '';
        coverAnimation = null;
      }
    });
  }

  function openAlbum(index, cover) {
    if (dialog.open) return;
    const from = cover.getBoundingClientRect();
    detailIndex = index;
    showAlbum();
    dialog.showModal();
    dialog.scrollTop = 0;
    closeButton.focus({preventScroll: true});
    flyCover(from, detailArt.getBoundingClientRect());
    if (motionAllowed()) infoAnimation = dialog.querySelector('.album-copy').animate([{opacity: 0}, {opacity: 1}], {duration: 300});
  }

  async function closeAlbum() {
    if (!dialog.open || closing) return;
    closing = true;
    coverAnimation?.cancel();
    infoAnimation?.cancel();
    const targetGroup = Math.floor(detailIndex / groupSize);
    if (groupIndex !== targetGroup) { groupIndex = targetGroup; renderShelf(); }
    const button = shelfButton(detailIndex);
    const cover = button.querySelector('.album-thumbnail');
    if (motionAllowed()) {
      infoAnimation = dialog.querySelector('.album-panel').animate([{opacity: 1}, {opacity: 0}], {duration: 240, fill: 'forwards'});
      await flyCover(detailArt.getBoundingClientRect(), cover.getBoundingClientRect());
    }
    dialog.close();
    infoAnimation?.cancel();
    closing = false;
    button.focus({preventScroll: true});
  }

  function moveAlbum(step) {
    const next = detailIndex + step;
    if (!dialog.open || closing || next < 0 || next >= albums.length) return;
    coverAnimation?.cancel();
    infoAnimation?.cancel();
    detailIndex = next;
    showAlbum();
    if (motionAllowed()) detailArt.animate([{opacity: .45}, {opacity: 1}], {duration: 200});
  }
  closeButton.onclick = closeAlbum;
  dialog.addEventListener('cancel', event => { event.preventDefault(); closeAlbum(); });
  dialog.addEventListener('click', event => { if (event.target === dialog) closeAlbum(); });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      moveAlbum(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  albumPrev.onclick = () => moveAlbum(-1);
  albumNext.onclick = () => moveAlbum(1);
  addSwipe(detailArt, () => moveAlbum(-1), () => moveAlbum(1));

  async function loadMusicData() {
    try {
      const response = await fetch('music-data.json', {cache: 'no-store'});
      if (!response.ok) throw new Error('Music data unavailable');
      const records = await response.json();
      if (!Array.isArray(records) || !records.length) throw new Error('No recent records');
      albums = records;
      collectSongs(records);
      byId('music-empty').hidden = true;
      shelf.hidden = false;
      renderShelf();
    } catch (error) {
      byId('music-empty').hidden = false;
      shelf.hidden = true;
    }
  }
  loadMusicData();

  var books = [
    {title:'Seta', author:'Alessandro Baricco', about:'A French silk merchant’s journeys to Japan become a quiet story of longing, distance and things left unsaid.', link:'https://www.amazon.it/dp/8807897741', cover:'cover-seta.jpg'},
    {title:'La caduta dei giganti', author:'Ken Follett', about:'The first volume of the Century Trilogy follows five families through the First World War and the upheavals of the early twentieth century.', link:'https://www.amazon.it/caduta-dei-giganti-century-trilogy/dp/8804603178', cover:'cover-la-caduta-dei-giganti.jpg'},
    {title:'White Nights', author:'Fyodor Dostoevsky', about:"A lonely dreamer falls for a young woman over four nights in St. Petersburg, in one of Dostoevsky's shortest and most tender stories.", link:'https://www.amazon.it/dp/0241252083', cover:'covers/white-nights.jpg'},
    {title:'Norwegian Wood', author:'Haruki Murakami', about:'A nostalgic, melancholic coming-of-age story of love and loss in 1960s Tokyo.', link:'https://www.amazon.it/dp/8806216465', cover:'covers/norwegian-wood.jpg'},
    {title:'Novecento', author:'Alessandro Baricco', about:'A pianist born and raised entirely aboard an ocean liner, who never once sets foot on land, told as a single theatrical monologue.', link:'https://www.amazon.it/dp/8807897326', cover:'covers/novecento.jpg'},
    {title:'The Moon and the Bonfire', author:'Cesare Pavese', about:'A man returns to his Piedmont village after years in America, piecing together what the war left behind.', link:'https://www.amazon.it/dp/024137054X', cover:'covers/moon-and-bonfire.jpg'},
    {title:'Portrait in Jazz', author:'Haruki Murakami & Wada Makoto', about:"Short essays pairing Murakami's favorite jazz records with Wada's illustrations \u2014 never officially published in English.", link:'https://www.amazon.it/dp/8806225294', cover:'covers/portrait-in-jazz.jpg'}
  ];
  var bookCovers = ['#B8783C','#4C6FA5','#A55C7A','#5C8F6B','#B8963C'];
  var bookIndex = 0;
  function renderBook(){
    var b = books[bookIndex];
    document.getElementById('book-title').textContent = b.title;
    document.getElementById('book-author').textContent = 'by ' + b.author;
    document.getElementById('book-about').textContent = b.about;
    document.getElementById('book-link').href = b.link;
    var cover = document.getElementById('book-cover');
    cover.style.backgroundImage = "url('" + b.cover + "'), linear-gradient(135deg," + bookCovers[bookIndex % bookCovers.length] + ",#2A2E32)";
  }
  document.getElementById('book-prev').addEventListener('click', function(){ if(bookIndex > 0){ bookIndex--; renderBook(); } });
  document.getElementById('book-next').addEventListener('click', function(){ if(bookIndex < books.length - 1){ bookIndex++; renderBook(); } });
  addSwipe(document.getElementById('book-spread'), function(){ if(bookIndex > 0){ bookIndex--; renderBook(); } }, function(){ if(bookIndex < books.length - 1){ bookIndex++; renderBook(); } });
  renderBook();

  showPage((location.hash || '#me').slice(1));
})();
