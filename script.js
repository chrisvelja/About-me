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
    if(id === 'books') showBook(-1);
    window.scrollTo(0, 0);
  }
  navBtns.forEach(function(b){
    b.addEventListener('click', function(){ showPage(b.dataset.page); history.replaceState(null, '', '#' + b.dataset.page); });
  });
  document.querySelectorAll('[data-goto]').forEach(function(el){
    el.addEventListener('click', function(){ showPage(el.dataset.goto); history.replaceState(null, '', '#' + el.dataset.goto); });
  });

  document.querySelectorAll('.email-copy').forEach(function(button){
    var row = button.closest('.contact-row');
    var address = row.querySelector('a small');
    var feedback = row.querySelector('.copy-feedback');
    var timer;
    button.addEventListener('click', async function(){
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(address.textContent.trim());
        feedback.textContent = 'Copied';
      } catch (error) {
        var selection = window.getSelection();
        var range = document.createRange();
        range.selectNodeContents(address);
        selection.removeAllRanges();
        selection.addRange(range);
        feedback.textContent = 'Select Copy to copy the address';
      }
      timer = setTimeout(function(){ feedback.textContent = ''; }, 2300);
    });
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
    window.addEventListener('pointercancel', function(){ sx = null; });
    el.addEventListener('click', function(e){
      if(dragged && e.detail){
        e.stopPropagation();
        e.preventDefault();
      }
    }, true);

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
    b.setAttribute('aria-pressed', b.dataset.svc === currentSvc);
    b.addEventListener('click', function(){
      currentSvc = b.dataset.svc;
      document.querySelectorAll('.svc-btn').forEach(function(x){
        x.classList.toggle('is-active', x === b);
        x.setAttribute('aria-pressed', x === b);
      });
      updateMusicLinks();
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

  // Positions are relative to one sleeve, clockwise from the top.
  var oval = [
    [0,-116,-3], [90,-104,5], [171,-68,9], [212,0,4], [171,68,-7], [90,104,-4],
    [0,116,3], [-90,104,6], [-171,68,8], [-212,0,-4], [-171,-68,-9], [-90,-104,-5]
  ];
  var circle = [[0,-59,-4], [68,0,6], [0,59,-5], [-68,0,5]];
  var phone = matchMedia('(max-width: 700px), (max-width: 960px) and (pointer: coarse) and (orientation: landscape)');
  var reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  var albums = [], groupIndex = 0, detailIndex = 0;
  var shelf = document.getElementById('music-shelf');
  var stage = shelf.querySelector('.vinyl-stage');
  var covers = document.getElementById('vinyl-track');
  var detail = document.getElementById('vinyl-detail');
  var art = document.getElementById('vinyl-disc-pop');
  var serviceToggle = document.querySelector('.service-toggle');
  var back = document.getElementById('vinyl-back');
  var play = document.getElementById('vinyl-play');
  var trackList = document.getElementById('track-list');

  // The listening feed can include the same album on several days.
  function collectAlbums(rows){
    var byAlbum = new Map();
    rows.sort(function(a,b){ return Date.parse(b.playedAt) - Date.parse(a.playedAt); });
    rows.forEach(function(row){
      var key = row.albumId || row.spotifyUrl || JSON.stringify([row.artist, row.title]);
      if(!byAlbum.has(key)) byAlbum.set(key, Object.assign({}, row, {tracks:new Map()}));
      var tracks = byAlbum.get(key).tracks;
      (row.tracks || []).forEach(function(t){
        var id = t.id || t.name;
        if(t.name && !tracks.has(id)) tracks.set(id, t);
      });
    });
    return Array.from(byAlbum.values());
  }

  function showCover(el, album){
    el.textContent = album.title;
    if(!album.cover) return;
    var img = document.createElement('img');
    img.alt = '';
    img.draggable = false;
    img.onerror = function(){ if(img.parentNode === el) el.textContent = album.title; };
    img.src = album.cover;
    el.replaceChildren(img);
  }

  function pageSize(){ return phone.matches ? circle.length : oval.length; }
  function pageCount(){ return Math.ceil(albums.length / pageSize()); }
  // Fill the last set with preceding records if necessary.
  function firstIndex(){ return Math.min(groupIndex * pageSize(), Math.max(0, albums.length - pageSize())); }

  function caption(album){
    document.getElementById('shelf-title').textContent = album ? album.title : 'Recently played';
    var first = albums[firstIndex()];
    var last = albums[Math.min(firstIndex() + pageSize(), albums.length) - 1];
    var from = dayLabelFor(first.playedAt);
    var to = dayLabelFor(last.playedAt);
    document.getElementById('shelf-subtitle').textContent = album ? album.artist : from === to ? from : from + ' – ' + to.toLowerCase();
  }

  function renderShelf(){
    var start = firstIndex();
    var items = albums.slice(start, start + pageSize());
    var positions = phone.matches || items.length <= 4 ? circle : oval;
    stage.classList.toggle('is-compact', positions === circle);
    covers.replaceChildren();
    caption();
    document.getElementById('set-nav').hidden = pageCount() <= 1;
    document.getElementById('set-count').textContent = (groupIndex + 1) + ' / ' + pageCount();
    items.forEach(function(album, n){
      var pos = positions[Math.round(n * positions.length / items.length)];
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'vinyl-card';
      card.setAttribute('aria-label', album.title + ' by ' + album.artist);
      card.style.setProperty('--x', (items.length === 1 ? 0 : pos[0]) + '%');
      card.style.setProperty('--y', (items.length === 1 ? 0 : pos[1]) + '%');
      card.style.setProperty('--tilt', pos[2] + 'deg');
      card.style.setProperty('--order', items.length - n);
      showCover(card, album);
      card.addEventListener('mouseenter', function(){ if(!phone.matches) caption(album); });
      card.addEventListener('mouseleave', function(){ caption(); });
      card.addEventListener('focus', function(){ if(card.matches(':focus-visible')) caption(album); });
      card.addEventListener('blur', function(){ caption(); });
      card.addEventListener('click', function(){ openAlbum(start + n, card); });
      covers.appendChild(card);
    });
  }

  function changeSet(delta){
    groupIndex = (groupIndex + delta + pageCount()) % pageCount();
    renderShelf();
  }

  function updateMusicLinks(){
    if(!detail.open) return;
    var album = albums[detailIndex];
    var service = currentSvc === 'apple' ? 'Apple Music' : 'Spotify';
    play.href = playUrl(album);
    play.setAttribute('aria-label', 'Play ' + album.title + ' on ' + service);
    document.getElementById('played-tracks').hidden = !album.tracks.size;
    trackList.replaceChildren();
    album.tracks.forEach(function(track){
      var row = document.createElement('li');
      var link = document.createElement('a');
      var spotify = /^[a-zA-Z0-9]{22}$/.test(track.id) ? 'https://open.spotify.com/track/' + track.id : '';
      link.href = playUrl({title:track.name, artist:album.artist, spotifyUrl:spotify});
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = track.name;
      link.setAttribute('aria-label', track.name + ' on ' + service);
      row.appendChild(link);
      trackList.appendChild(row);
    });
  }

  function openAlbum(index, card){
    var source = card && card.getBoundingClientRect();
    var sourceSize = card && card.offsetWidth;
    detailIndex = index;
    var album = albums[index];

    document.getElementById('vinyl-played').textContent = 'Played ' + dayLabelFor(album.playedAt).toLowerCase();
    document.getElementById('vinyl-title').textContent = album.title;
    document.getElementById('vinyl-artist').textContent = album.artist;
    detail.querySelector('.record-nav').hidden = albums.length < 2;
    showCover(art, album);
    if(!detail.open){
      detail.querySelector('.detail-controls').prepend(serviceToggle);
      detail.showModal();
    }
    updateMusicLinks();
    trackList.scrollTop = 0;
    detail.scrollTop = 0;
    if(reducedMotion.matches || !art.animate) return;
    var transform = 'scale(.9)';
    if(source){
      var target = art.getBoundingClientRect();
      var dx = source.left + source.width / 2 - target.left - target.width / 2;
      var dy = source.top + source.height / 2 - target.top - target.height / 2;
      transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + card.style.getPropertyValue('--tilt') + ') scale(' + sourceSize / target.width + ')';
    }
    art.animate([{transform:transform}, {transform:'none'}], {
      duration:card ? 480 : 250, easing:'cubic-bezier(.22,.8,.24,1)'
    });
  }

  function changeAlbum(delta){
    openAlbum((detailIndex + delta + albums.length) % albums.length);
  }

  function closeAlbum(){
    detail.close();
    document.querySelector('.music-head').appendChild(serviceToggle);
    if(detailIndex < firstIndex() || detailIndex >= firstIndex() + pageSize()){
      groupIndex = Math.floor(detailIndex / pageSize());
      renderShelf();
    }
    covers.children[detailIndex - firstIndex()].focus({preventScroll:true});
  }

  function enableBrowsing(container, prefix, change){
    function prev(){ change(-1); }
    function next(){ change(1); }
    document.getElementById(prefix + '-prev').addEventListener('click', prev);
    document.getElementById(prefix + '-next').addEventListener('click', next);
    addSwipe(container, prev, next);
  }
  enableBrowsing(stage, 'set', changeSet);
  enableBrowsing(detail, 'album', changeAlbum);
  back.addEventListener('click', closeAlbum);
  detail.addEventListener('cancel', function(e){
    e.preventDefault();
    closeAlbum();
  });
  detail.addEventListener('click', function(e){
    if(e.target === detail) closeAlbum();
  });
  document.addEventListener('keydown', function(e){
    if(!albums.length || document.getElementById('page-music').hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    if(e.key === 'ArrowLeft' || e.key === 'ArrowRight'){
      e.preventDefault();
      var change = detail.open ? changeAlbum : changeSet;
      change(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  phone.addEventListener('change', function(){
    if(!albums.length) return;
    var oldSize = phone.matches ? oval.length : circle.length;
    var index = detail.open ? detailIndex : groupIndex * oldSize;
    groupIndex = Math.floor(index / pageSize());
    renderShelf();
  });

  async function loadMusicData(){
    try{
      var res = await fetch('music-data.json', {cache:'no-store'});
      if(!res.ok) throw new Error('missing');
      albums = collectAlbums(await res.json());
      if(!albums.length) throw new Error('empty');
      renderShelf();
      shelf.hidden = false;
    } catch(e){
      document.getElementById('music-empty').hidden = false;
    }
  }
  loadMusicData();

  var books = [
    {title:'La solitudine dei numeri primi', author:'Paolo Giordano', about:'Alice and Mattia meet as teenagers, both marked by events from childhood. Mattia sees their bond in twin primes, two numbers forever separated by just one integer.', link:'https://www.amazon.it/solitudine-dei-numeri-primi/dp/8804666633?th=1', cover:'covers/la-solitudine-dei-numeri-primi.png'},
    {title:'Seta', author:'Alessandro Baricco', about:'A French silk merchant’s journeys to Japan become a quiet story of longing, distance and things left unsaid.', link:'https://www.amazon.it/dp/8807897741', cover:'cover-seta.jpg'},
    {title:'La caduta dei giganti', author:'Ken Follett', about:'The first volume of the Century Trilogy follows five families through the First World War and the upheavals of the early twentieth century.', link:'https://www.amazon.it/caduta-dei-giganti-century-trilogy/dp/8804603178', cover:'cover-la-caduta-dei-giganti.jpg'},
    {title:'White Nights', author:'Fyodor Dostoevsky', about:"A lonely dreamer falls for a young woman over four nights in St. Petersburg, in one of Dostoevsky's shortest and most tender stories.", link:'https://www.amazon.it/dp/0241252083', cover:'covers/white-nights.jpg'},
    {title:'Norwegian Wood', author:'Haruki Murakami', about:'A nostalgic, melancholic coming-of-age story of love and loss in 1960s Tokyo.', link:'https://www.amazon.it/dp/8806216465', cover:'covers/norwegian-wood.jpg'},
    {title:'Novecento', author:'Alessandro Baricco', about:'A pianist born and raised entirely aboard an ocean liner, who never once sets foot on land, told as a single theatrical monologue.', link:'https://www.amazon.it/dp/8807897326', cover:'covers/novecento.jpg'},
    {title:'The Moon and the Bonfire', author:'Cesare Pavese', about:'A man returns to his Piedmont village after years in America, piecing together what the war left behind.', link:'https://www.amazon.it/dp/024137054X', cover:'covers/moon-and-bonfire.jpg'},
    {title:'Portrait in Jazz', author:'Haruki Murakami & Wada Makoto', about:"Short essays pairing Murakami's favorite jazz records with Wada's illustrations \u2014 never officially published in English.", link:'https://www.amazon.it/dp/8806225294', cover:'covers/portrait-in-jazz.jpg'}
  ];
  var bookStage = document.getElementById('book-spread');
  var volume = bookStage.querySelector('.volume');
  var leftHalf = volume.querySelector('.verso');
  var rightHalf = volume.querySelector('.recto');
  var leaf = volume.querySelector('.turning-leaf');
  var front = leaf.querySelector('.leaf-front');
  var reverse = leaf.querySelector('.leaf-back');
  var previousBook = document.getElementById('book-prev');
  var nextBook = document.getElementById('book-next');
  var bookIndex = -1, turn = null, drag = null, frame = 0, ignoreTap = false;

  function bookFace(index, left){
    if(index < 0){
      return left ? document.createDocumentFragment() : document.getElementById('jacket').content.cloneNode(true);
    }
    var book = books[index];
    var page = document.createElement('div');
    page.className = 'paper ' + (left ? 'paper-left' : 'paper-right');
    if(left){
      var img = document.createElement('img');
      img.className = 'book-cover';
      img.src = book.cover;
      img.alt = 'Cover of ' + book.title;
      img.draggable = false;
      page.appendChild(img);
    }else{
      var notes = document.getElementById('book-notes').content.cloneNode(true);
      notes.querySelector('h3').textContent = book.title;
      notes.querySelector('.book-author').textContent = 'by ' + book.author;
      notes.querySelector('.book-about').textContent = book.about;
      notes.querySelector('a').href = book.link;
      page.appendChild(notes);
    }
    var number = document.createElement('span');
    number.className = 'folio';
    number.setAttribute('aria-hidden', 'true');
    number.textContent = 2 * index + (left ? 1 : 2);
    page.appendChild(number);
    return page;
  }

  function showBook(index){
    cancelAnimationFrame(frame);
    frame = 0;
    turn = drag = null;
    bookIndex = index;
    var closed = index < 0;
    volume.style.setProperty('--open', closed ? 0 : 1);
    leftHalf.replaceChildren(bookFace(index, true));
    rightHalf.replaceChildren(bookFace(index, false));
    front.replaceChildren();
    reverse.replaceChildren();
    leaf.hidden = true;
    bookStage.classList.remove('in-motion');
    previousBook.disabled = closed;
    nextBook.disabled = index === books.length - 1;
    previousBook.setAttribute('aria-label', index === 0 ? 'Close book' : 'Previous book');
    nextBook.setAttribute('aria-label', closed ? 'Open book' : 'Next book');
    var position = document.getElementById('book-position');
    position.textContent = closed ? 'Cover' : (index + 1) + ' / ' + books.length;
    position.setAttribute('aria-label', closed ? 'Cover' : books[index].title + ', ' + (index + 1) + ' of ' + books.length);
    document.getElementById('book-hint').textContent = closed ? 'Swipe left or tap the cover to open.' : 'Swipe or use the arrows to turn the pages.';
  }

  // The right page of one spread and the next cover are opposite sides of the same sheet.
  function beginTurn(direction){
    var target = bookIndex + direction;
    if(turn || target < -1 || target >= books.length) return false;
    var before = Math.min(bookIndex, target);
    var after = before + 1;
    turn = {target:target, direction:direction, opening:before === -1, progress:0};
    leftHalf.replaceChildren(bookFace(before, true));
    rightHalf.replaceChildren(bookFace(after, false));
    front.replaceChildren(bookFace(before, false));
    reverse.replaceChildren(bookFace(after, true));
    bookStage.classList.add('in-motion');
    leaf.hidden = false;
    drawTurn(0);
    return true;
  }

  function drawTurn(progress){
    turn.progress = progress;
    var angle = turn.direction > 0 ? progress : 1 - progress;
    if(turn.opening) volume.style.setProperty('--open', angle);
    var lift = Math.sin(angle * Math.PI);
    leaf.style.transform = 'rotateY(' + (-180 * angle) + 'deg)';
    leaf.style.setProperty('--shade', lift * .3);
    leaf.style.setProperty('--curl', (turn.opening ? 0 : lift * 9) + '%');
  }

  function settleTurn(finish){
    var from = turn.progress, to = finish ? 1 : 0;
    var dest = finish ? turn.target : bookIndex;
    var duration = (turn.opening ? 870 : 740) * Math.abs(to - from);
    var start = performance.now();
    function tick(now){
      var t = Math.min(1, Math.max(0, now - start) / duration);
      if(t >= 1){ showBook(dest); return; }
      drawTurn(from + (to - from) * (t * t * (3 - 2 * t)));
      frame = requestAnimationFrame(tick);
    }
    if(reducedMotion.matches || duration < 12) showBook(dest);
    else frame = requestAnimationFrame(tick);
  }

  function flipBook(direction){
    if(!turn && !drag && beginTurn(direction)) settleTurn(true);
  }
  previousBook.addEventListener('click', function(){ flipBook(-1); });
  nextBook.addEventListener('click', function(){ flipBook(1); });
  bookStage.addEventListener('click', function(e){
    if(ignoreTap && e.detail){ e.preventDefault(); return; }
    if(bookIndex < 0 && (e.target.closest('.cloth-cover') || e.target === bookStage)) flipBook(1);
  });

  // Keep the gesture on the book when the underlying page is replaced.
  bookStage.addEventListener('pointerdown', function(e){
    if(!e.isPrimary || e.button !== 0 || turn) return;
    ignoreTap = false;
    drag = {x:e.clientX, y:e.clientY, id:e.pointerId};
    if(e.pointerType === 'touch' && !e.target.closest('a')) bookStage.setPointerCapture(e.pointerId);
  });
  bookStage.addEventListener('pointermove', function(e){
    if(!drag || drag.id !== e.pointerId) return;
    var dx = drag.x - e.clientX;
    if(!turn){
      if(Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(drag.y - e.clientY)) return;
      ignoreTap = true;
      if(!beginTurn(dx > 0 ? 1 : -1)) return;
      bookStage.setPointerCapture(e.pointerId);
    }
    if(!reducedMotion.matches){
      var p = dx * turn.direction / (bookStage.clientWidth * .66);
      drawTurn(Math.min(1, Math.max(0, p)));
    }
  });
  function releasePage(e){
    if(!drag || drag.id !== e.pointerId) return;
    var delta = drag.x - e.clientX;
    drag = null;
    if(turn) settleTurn(e.type === 'pointerup' && delta * turn.direction > 34);
  }
  bookStage.addEventListener('pointerup', releasePage);
  bookStage.addEventListener('pointercancel', releasePage);
  bookStage.addEventListener('lostpointercapture', function(e){
    if(e.target === bookStage) releasePage(e);
  });
  bookStage.addEventListener('wheel', function(e){
    if(Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    if(Math.abs(e.deltaX) > 18) flipBook(e.deltaX > 0 ? 1 : -1);
  }, {passive:false});
  document.addEventListener('keydown', function(e){
    if(document.getElementById('page-books').hidden || e.altKey || e.ctrlKey || e.metaKey) return;
    if(e.key === 'ArrowLeft' || e.key === 'ArrowRight'){
      e.preventDefault();
      flipBook(e.key === 'ArrowRight' ? 1 : -1);
    }
    if(e.key === 'Escape' && !turn) showBook(-1);
  });

  showPage((location.hash || '#me').slice(1));
})();
