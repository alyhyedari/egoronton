/* Progressive enhancement: sources and stories remain usable without JavaScript */
(() => {
  'use strict';
  const page = document.querySelector('.gc-page');
  if (!page) return;
  const cards = [...page.querySelectorAll('.gc-card')];
  const dialog = page.querySelector('#gc-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const search = page.querySelector('#gc-search');
  const filters = [...page.querySelectorAll('[data-filter]')];
  const results = page.querySelector('#gc-results');
  const progress = page.querySelector('#gc-progress');
  const media = page.querySelector('.gc-dialog-visual');
  const body = page.querySelector('#gc-dialog-body');
  const title = page.querySelector('#gc-dialog-title');
  const motion = page.querySelector('#gc-motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ids = new Set(cards.map(card => card.id));
  let seen = new Set(), current = null, opener = null, filter = 'all', motionOff = reduced.matches;
  try {
    const saved = JSON.parse(localStorage.getItem('egor-cabinet-explored') || '[]');
    if (Array.isArray(saved)) seen = new Set(saved.filter(id => ids.has(id)));
    motionOff ||= localStorage.getItem('egor-motion') === 'off';
  } catch (_) { /* Storage is optional */ }
  page.querySelectorAll('[data-enhancement]').forEach(el => { el.hidden = false; });
  if ('IntersectionObserver' in window) {
    const arrivals = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('gc-arrived'); arrivals.unobserve(entry.target); }
      });
    }, {threshold:0.08});
    cards.forEach(card => arrivals.observe(card));
  }
  function updateProgress() {
    progress.textContent = `${seen.size} of ${cards.length} explored`;
    cards.forEach(card => { card.querySelector('.gc-seen').hidden = !seen.has(card.id); });
  }
  function updateMotion() {
    page.dataset.motion = motionOff ? 'off' : 'on';
    motion.textContent = motionOff ? 'Motion off' : 'Motion on';
    motion.setAttribute('aria-pressed', String(motionOff));
    if (motionOff) media.querySelector('video')?.pause();
  }
  motion.addEventListener('click', () => { motionOff = !motionOff; updateMotion(); });
  reduced.addEventListener('change', event => { motionOff = event.matches; updateMotion(); });
  function visibleCards() { return cards.filter(card => !card.hidden); }
  function applyFilter() {
    const query = search.value.trim().toLocaleLowerCase();
    cards.forEach(card => {
      card.hidden = (filter !== 'all' && card.dataset.category !== filter) || !card.textContent.toLocaleLowerCase().includes(query);
    });
    const count = visibleCards().length;
    results.textContent = `${count} ${count === 1 ? 'thing' : 'things'} to discover`;
    page.querySelector('.gc-empty').hidden = count !== 0;
    filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === filter)));
  }
  filters.forEach(button => button.addEventListener('click', () => { filter = button.dataset.filter; applyFilter(); }));
  search.addEventListener('input', applyFilter);
  page.querySelector('#gc-reset').addEventListener('click', () => { filter = 'all'; search.value = ''; applyFilter(); search.focus(); });
  function stopMedia() { media.querySelector('video')?.pause(); media.replaceChildren(); }
  function show(card, trigger) {
    if (!card) return;
    if (!dialog.open) { opener = trigger || document.activeElement; }
    current = card;
    stopMedia();
    const preview = card.querySelector('.gc-card-art img, .gc-typographic-art').cloneNode(true);
    if (preview.tagName === 'IMG') { preview.loading = 'eager'; preview.removeAttribute('width'); preview.removeAttribute('height'); }
    media.append(preview);
    if (card.dataset.video) {
      const play = document.createElement('button');
      play.className = 'gc-video-button'; play.textContent = '▷ Play the artist’s animation';
      const note = document.createElement('p'); note.className = 'gc-video-note';
      note.textContent = 'Original channel animation · loads only when you play';
      media.append(note, play);
      play.addEventListener('click', () => {
        const video = document.createElement('video');
        video.src = card.dataset.video; video.controls = true; video.playsInline = true; video.muted = true; video.preload = 'none';
        video.poster = card.querySelector('img')?.getAttribute('src') || '';
        video.setAttribute('aria-label', `${card.querySelector('h3').textContent} artist animation`);
        preview.replaceWith(video); play.remove();
        note.textContent = 'Original channel animation · use the player controls to pause';
        video.addEventListener('error', () => { note.textContent = 'This animation could not load — you can still view the original Telegram post'; });
        video.play().catch(() => { note.textContent = 'Use the player controls to start the animation'; });
      }, {once:true});
    } else {
      const note = document.createElement('p'); note.className = 'gc-video-note';
      note.textContent = card.id === 'utya' ? 'Utya reference illustration · see the channel for the update stickers' : 'See the original posts for the complete artwork';
      media.append(note);
    }
    title.textContent = card.querySelector('h3').textContent;
    body.replaceChildren(card.querySelector('.gc-detail-body').cloneNode(true));
    page.querySelector('.gc-dialog-position').textContent = `${String(cards.indexOf(card)+1).padStart(2,'0')} / ${cards.length} — ${card.querySelector('.gc-card-credit>span').textContent}`;
    seen.add(card.id); updateProgress();
    try { localStorage.setItem('egor-cabinet-explored', JSON.stringify([...seen])); } catch (_) {}
    if (!dialog.open) dialog.showModal();
    page.classList.add('gc-dialog-open'); dialog.scrollTop = 0;
  }
  cards.forEach(card => {
    const summary = card.querySelector('summary');
    summary.setAttribute('aria-haspopup', 'dialog');
    summary.setAttribute('aria-controls', 'gc-dialog');
    summary.addEventListener('click', event => { event.preventDefault(); show(card, event.currentTarget); });
  });
  page.querySelectorAll('[data-open-gift]').forEach(link => link.addEventListener('click', event => { event.preventDefault(); show(cards.find(card => card.id === link.dataset.openGift), link); }));
  const close = () => dialog.close();
  page.querySelector('.gc-close').addEventListener('click', close);
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) close();
  });
  dialog.addEventListener('close', () => {
    stopMedia(); page.classList.remove('gc-dialog-open');
    if (opener instanceof HTMLElement && opener.isConnected) opener.focus({preventScroll:true});
  });
  function step(direction) {
    let list = visibleCards();
    if (!list.includes(current)) list = cards;
    show(list[(list.indexOf(current)+direction+list.length)%list.length]);
  }
  page.querySelector('#gc-next').addEventListener('click', () => step(1));
  page.querySelector('#gc-previous').addEventListener('click', () => step(-1));
  page.querySelector('#gc-surprise').addEventListener('click', event => {
    const unexplored = cards.filter(card => !seen.has(card.id));
    const list = unexplored.length ? unexplored : cards;
    show(list[Math.floor(Math.random()*list.length)], event.currentTarget);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) media.querySelector('video')?.pause(); });
  function openHash() {
    const card = cards.find(item => `#${item.id}` === location.hash);
    if (card) show(card, card.querySelector('summary'));
  }
  window.addEventListener('hashchange', openHash);
  updateProgress(); updateMotion(); openHash();
})();
