document.addEventListener('DOMContentLoaded', () => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header shrink on scroll ---------- */
  const header = document.getElementById('siteHeader');
  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 20);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.querySelector('.main-nav');

  const setMenu = (open) => {
    mainNav.classList.toggle('open', open);
    menuToggle.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
  };

  menuToggle.addEventListener('click', (event) => {
    event.stopPropagation();
    setMenu(!mainNav.classList.contains('open'));
  });

  // Tapping a link, pressing Escape, or touching outside the panel all close it.
  mainNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setMenu(false));
  });

  document.addEventListener('click', (event) => {
    if (!mainNav.classList.contains('open')) return;
    if (!mainNav.contains(event.target) && !menuToggle.contains(event.target)) {
      setMenu(false);
    }
  });

  /* ---------- Lightbox ---------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxStage = document.getElementById('lightboxStage');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');
  let lastFocused = null;

  const ORIENTATIONS = ['wide', 'square', 'portrait'];

  const openLightbox = (videoId, orientation, title) => {
    if (!videoId) return;
    lastFocused = document.activeElement;
    lightboxStage.dataset.orientation = ORIENTATIONS.includes(orientation) ? orientation : 'vertical';
    lightboxStage.innerHTML =
      '<iframe src="https://www.youtube.com/embed/' + encodeURIComponent(videoId) +
      '?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="Video player" ' +
      'allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" ' +
      'allowfullscreen></iframe>';
    lightboxCaption.textContent = title || '';
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    lightboxStage.innerHTML = ''; // stops playback
    lightboxCaption.textContent = '';
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
  };

  lightboxClose.addEventListener('click', closeLightbox);

  lightbox.addEventListener('click', (event) => {
    if (!event.target.closest('.lightbox-inner')) closeLightbox();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (!lightbox.hidden) closeLightbox();
    else if (mainNav.classList.contains('open')) setMenu(false);
  });

  document.querySelectorAll('[data-lightbox]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openLightbox(trigger.dataset.yt, trigger.dataset.orientation, trigger.dataset.title);
    });
  });

  /* ---------- Video cards ----------
     Each card ships as one line of HTML carrying a YouTube ID. Only the poster frame
     is fetched up front; the player iframe is created on click, so the page never
     boots a dozen YouTube players at once.                                        */
  const buildCard = (card) => {
    const videoId = card.dataset.yt;
    const title = card.dataset.title || 'Untitled';

    const button = document.createElement('button');
    button.className = 'video-thumb';
    button.setAttribute('aria-label', 'Play ' + title);

    const fallback = document.createElement('span');
    fallback.className = 'thumb-fallback';
    button.appendChild(fallback);

    if (videoId) {
      const base = 'https://i.ytimg.com/vi/' + videoId + '/';
      const img = document.createElement('img');
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      // Some networks refuse hotlinked images based on the referrer.
      img.referrerPolicy = 'no-referrer';

      // hqdefault exists for every video on YouTube, so start there: a poster
      // appears even if nothing better is available.
      img.addEventListener('load', () => img.classList.add('loaded'));
      img.src = base + 'hqdefault.jpg';

      // Then try for a sharper or correctly shaped poster, swapping in only the
      // first one that genuinely loads. Missing sizes answer with a 120x90 grey
      // stand-in rather than a 404, so size is what tells them apart.
      const upgrade = (names) => {
        if (!names.length) return;
        const probe = new Image();
        probe.referrerPolicy = 'no-referrer';
        probe.addEventListener('load', () => {
          if (probe.naturalWidth > 320) {
            img.src = probe.src;
            img.classList.add('loaded');
          } else {
            upgrade(names.slice(1));
          }
        });
        probe.addEventListener('error', () => upgrade(names.slice(1)));
        probe.src = base + names[0];
      };
      upgrade(['oardefault.jpg', 'maxresdefault.jpg']);

      button.appendChild(img);
    }

    const badge = document.createElement('span');
    badge.className = 'play-badge';
    badge.innerHTML =
      '<svg width="15" height="17" viewBox="0 0 13 15" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M12 6.63397C12.6667 7.01887 12.6667 7.98113 12 8.36603L2.25 13.9952C1.58333 14.3801 0.75 13.899 0.75 13.1292L0.75 1.87083C0.75 1.10103 1.58333 0.619903 2.25 1.0048L12 6.63397Z" fill="currentColor"/></svg>';
    button.appendChild(badge);

    const meta = document.createElement('div');
    meta.className = 'video-meta';

    const label = document.createElement('p');
    label.className = 'video-label';
    label.textContent = title;
    meta.appendChild(label);

    // A line of context under the title: what it was made with, how it did.
    if (card.dataset.note) {
      const note = document.createElement('p');
      note.className = 'video-note';
      note.textContent = card.dataset.note;
      meta.appendChild(note);
    }

    // The result is the thing a prospective client is actually reading, so the
    // figure is set large and whatever follows the separator becomes its caption.
    if (card.dataset.result) {
      const [metric, ...rest] = card.dataset.result.split('\u00b7');
      const result = document.createElement('p');
      result.className = 'video-result';

      const metricEl = document.createElement('span');
      metricEl.className = 'video-metric';
      metricEl.textContent = metric.trim();
      result.appendChild(metricEl);

      if (rest.length) {
        const contextEl = document.createElement('span');
        contextEl.className = 'video-context';
        contextEl.textContent = rest.join('\u00b7').trim();
        result.appendChild(contextEl);
      }
      meta.appendChild(result);
    }

    card.appendChild(button);
    card.appendChild(meta);
  };

  document.querySelectorAll('.video-card').forEach(buildCard);

  /* ---------- Guess the method ----------
     A card carrying data-answer gets three buttons under it. Answering is
     optional, never gates the video, and the verdict lands on the click rather
     than at the end of the grid, so every guess has its own payoff.          */
  const OPTIONS = [
    { value: 'ai', label: 'AI' },
    { value: 'real', label: 'Real' },
    { value: 'mix', label: 'Mix' },
  ];

  const quizCards = Array.from(
    document.querySelectorAll('.video-card[data-answer]:not([data-clone])')
  );
  const scoreEl = document.getElementById('quizScore');
  let answered = 0;
  let correct = 0;

  const updateScore = () => {
    if (!scoreEl) return;
    if (!answered) {
      scoreEl.innerHTML = scoreEl.dataset.prompt || '';
      return;
    }
    const tail = answered === quizCards.length
      ? ' right, out of ' + quizCards.length + '.'
      : ' right, so far.';
    scoreEl.innerHTML = 'You got <em>' + correct + ' of ' + answered + '</em>' + tail;
  };

  // Cards left out of the game keep the space the buttons would have taken, so a
  // row of nine does not look like one of them failed to render.
  document
    .querySelectorAll('.carousel--grid .video-card:not([data-answer]):not([data-clone])')
    .forEach((card) => {
      const spacer = document.createElement('span');
      spacer.className = 'guess-placeholder';
      spacer.setAttribute('aria-hidden', 'true');
      card.appendChild(spacer);
    });

  quizCards.forEach((card) => {
    const answer = card.dataset.answer;
    if (!OPTIONS.some((option) => option.value === answer)) return;

    const row = document.createElement('div');
    row.className = 'guess';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', 'Was ' + (card.dataset.title || 'this') + ' generated, filmed, or both?');

    const reveal = document.createElement('p');
    reveal.className = 'guess-reveal';
    reveal.setAttribute('aria-live', 'polite');
    reveal.hidden = true;

    OPTIONS.forEach((option) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'guess-btn';
      btn.textContent = option.label;
      btn.dataset.value = option.value;

      btn.addEventListener('click', () => {
        if (row.classList.contains('answered')) return;
        row.classList.add('answered');

        const right = option.value === answer;
        btn.classList.add('is-picked');
        row.querySelectorAll('.guess-btn').forEach((other) => {
          if (other.dataset.value === answer) other.classList.add('is-answer');
        });

        answered += 1;
        if (right) correct += 1;

        const verdict = right ? 'Correct. ' : 'Not quite. ';
        reveal.textContent = verdict + (card.dataset.reveal || '');
        reveal.hidden = false;
        updateScore();
      });

      row.appendChild(btn);
    });

    card.appendChild(row);
    card.appendChild(reveal);
  });

  updateScore();

  // Delegated so cloned cards in the looping carousels work without rebinding.
  document.addEventListener('click', (event) => {
    const thumb = event.target.closest('.video-thumb');
    if (!thumb) return;
    const card = thumb.closest('.video-card');
    if (!card) return;
    openLightbox(card.dataset.yt, card.dataset.orientation, card.dataset.title);
  });

  /* ---------- Hover previews ----------
     The interaction every good reel site has: rest on a card and it starts playing
     silently. Only one preview exists at a time, and it waits for a beat of hover so
     sweeping the cursor across a row doesn't spawn players.                      */
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (canHover && !reducedMotion) {
    let hoverTimer = null;
    let activePreview = null;

    const clearPreview = () => {
      clearTimeout(hoverTimer);
      if (activePreview) {
        activePreview.remove();
        activePreview = null;
      }
    };

    document.addEventListener('mouseover', (event) => {
      const thumb = event.target.closest('.video-thumb');
      if (!thumb) return;
      if (activePreview && activePreview.parentElement === thumb) return;

      clearPreview();

      const card = thumb.closest('.video-card');
      const videoId = card && card.dataset.yt;
      if (!videoId) return;

      hoverTimer = setTimeout(() => {
        const frame = document.createElement('iframe');
        frame.className = 'thumb-preview';
        frame.setAttribute('tabindex', '-1');
        frame.setAttribute('aria-hidden', 'true');
        frame.allow = 'autoplay; encrypted-media';
        frame.src = 'https://www.youtube.com/embed/' + encodeURIComponent(videoId) +
          '?autoplay=1&mute=1&controls=0&loop=1&playlist=' + encodeURIComponent(videoId) +
          '&modestbranding=1&rel=0&playsinline=1&disablekb=1';
        thumb.appendChild(frame);
        activePreview = frame;
        requestAnimationFrame(() => frame.classList.add('visible'));
      }, 420);
    });

    document.addEventListener('mouseout', (event) => {
      const thumb = event.target.closest('.video-thumb');
      if (!thumb) return;
      // Ignore moves between children of the same card.
      if (event.relatedTarget && thumb.contains(event.relatedTarget)) return;
      clearPreview();
    });

    // A preview left running behind the lightbox would keep playing.
    document.addEventListener('click', clearPreview);
  }

  /* ---------- Centre a short final row ----------
     Seven vertical cards cannot fill rows of four, so the last row comes up
     short. Left alone it sits against the left edge and the grid looks lopsided.
     The leftover width is measured and half of it is given to the first card of
     that row, which centres the row without caring how many columns there are or
     how many cards ended up in it — so this keeps working if a video is added.
     Layout offsets are used rather than bounding boxes, because the cards carry
     a transform while they are still revealing.                               */
  const centreShortRow = (grid) => {
    const track = grid.querySelector('.carousel-track');
    if (!track) return;
    const cards = Array.from(track.querySelectorAll('.video-card:not([data-clone])'));
    cards.forEach((card) => { card.style.left = ''; });
    if (cards.length < 2) return;

    const rows = [];
    cards.forEach((card) => {
      const row = rows.find((candidate) => Math.abs(candidate.top - card.offsetTop) < 2);
      if (row) row.cards.push(card);
      else rows.push({ top: card.offsetTop, cards: [card] });
    });
    if (rows.length < 2) return;

    const styles = getComputedStyle(track);
    const inner = track.clientWidth
      - (parseFloat(styles.paddingLeft) || 0)
      - (parseFloat(styles.paddingRight) || 0);

    const last = rows[rows.length - 1].cards;
    const width = last[last.length - 1].offsetLeft + last[last.length - 1].offsetWidth
      - last[0].offsetLeft;
    // Nudged rather than margined: a margin on a grid item eats into its own
    // cell and shrinks the card instead of moving the row. An offset leaves the
    // layout untouched, and unlike a transform it does not collide with the one
    // the reveal animation is already using.
    const leftover = inner - width;
    if (leftover > 1) {
      last.forEach((card) => { card.style.left = (leftover / 2) + 'px'; });
    }
  };

  const shortRowGrids = document.querySelectorAll('.carousel--grid');
  const centreShortRows = () => shortRowGrids.forEach(centreShortRow);
  centreShortRows();
  window.addEventListener('load', centreShortRows);
  let centreTimer;
  window.addEventListener('resize', () => {
    clearTimeout(centreTimer);
    centreTimer = setTimeout(centreShortRows, 150);
  });

  // A grid shows everything at once, so its scroll controls are meaningless.
  document.querySelectorAll('.carousel--grid').forEach((grid) => {
    const section = grid.closest('section');
    const nav = section && section.querySelector('.carousel-nav');
    if (nav) nav.hidden = true;
  });

  /* ---------- Section counts ---------- */
  document.querySelectorAll('.work-section').forEach((section) => {
    const countEl = section.querySelector('.section-count');
    if (!countEl) return;
    const total = section.querySelectorAll('.video-card:not([data-clone])').length;
    countEl.textContent = total + (total === 1 ? ' video' : ' videos');
  });

  /* ---------- Card tilt ----------
     Cards lean toward the cursor and a soft highlight tracks across them, so the
     row reads as physical objects catching light rather than flat rectangles.  */
  if (canHover && !reducedMotion) {
    const MAX_TILT = 7; // degrees — past about 8 it stops looking like a lens

    document.addEventListener('mousemove', (event) => {
      const thumb = event.target.closest('.video-thumb');
      if (!thumb) return;

      const box = thumb.getBoundingClientRect();
      const px = (event.clientX - box.left) / box.width;
      const py = (event.clientY - box.top) / box.height;

      thumb.classList.add('tilting');
      thumb.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
      thumb.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      thumb.style.transform =
        'perspective(900px) rotateX(' + ((0.5 - py) * MAX_TILT).toFixed(2) + 'deg)' +
        ' rotateY(' + ((px - 0.5) * MAX_TILT).toFixed(2) + 'deg)' +
        ' translateY(-10px) scale(1.04)';
      // Shadow falls opposite the lean.
      thumb.style.boxShadow =
        (0.5 - px) * 26 + 'px ' + ((py - 0.5) * 14 + 26) + 'px 60px rgba(0, 0, 0, 0.6)';
    }, { passive: true });

    document.addEventListener('mouseout', (event) => {
      const thumb = event.target.closest('.video-thumb');
      if (!thumb) return;
      if (event.relatedTarget && thumb.contains(event.relatedTarget)) return;
      thumb.classList.remove('tilting');
      thumb.style.transform = '';
      thumb.style.boxShadow = '';
    }, { passive: true });
  }

  /* ---------- Carousels ----------
     The card set is cloned end to end so scrolling never hits a wall: once the
     viewport drifts a whole set away from the middle copy, scrollLeft jumps back by
     exactly one set width. The cards under the viewport are identical at that point,
     so the seam is invisible and the row reads as an endless loop.               */
  document.querySelectorAll('.carousel:not(.carousel--grid)').forEach((carousel) => {
    const track = carousel.querySelector('.carousel-track');
    const scope = carousel.closest('section') || document;
    const prevBtn = scope.querySelector('.carousel-arrow.prev');
    const nextBtn = scope.querySelector('.carousel-arrow.next');
    const carouselNav = scope.querySelector('.carousel-nav');
    if (!track) return;

    const originals = Array.from(track.children);
    let setWidth = 0;   // width of one full set of cards
    let wrapUnit = 0;   // whole number of sets, at least a viewport wide
    let wrapping = false;

    const measureSet = () => {
      const styles = getComputedStyle(track);
      const gap = parseFloat(styles.columnGap || styles.gap) || 0;
      return originals.reduce((sum, card) => sum + card.getBoundingClientRect().width + gap, 0);
    };

    function jumpTo(position) {
      wrapping = true;
      const snap = track.style.scrollSnapType;
      track.style.scrollSnapType = 'none';
      track.scrollLeft = position;
      track.style.scrollSnapType = snap;
      requestAnimationFrame(() => { wrapping = false; });
    }

    // The arrows sit on the thumbnail, and the caption below it changes height
    // with the breakpoint, so the centre line is measured rather than assumed.
    const publishThumbHeight = () => {
      const thumb = track.querySelector('.video-thumb');
      if (!thumb) return;
      const h = thumb.getBoundingClientRect().height;
      if (h > 0) carousel.style.setProperty('--thumb-h', h + 'px');
    };

    const build = () => {
      if (!originals.length) return;
      publishThumbHeight();
      const measured = measureSet();
      if (measured <= 0) return;
      // Card widths haven't changed and the clones are already in place — rebuilding
      // would only yank the row back to its start position under the reader.
      if (measured === setWidth && track.querySelector('[data-clone]')) return;

      track.querySelectorAll('[data-clone]').forEach((clone) => clone.remove());
      setWidth = measured;

      // A row that already fits has nothing to scroll to: no clones, no controls,
      // and it can sit centred instead of starting at the left edge.
      if (setWidth <= track.clientWidth) {
        wrapUnit = 0;
        carousel.classList.add('carousel--fits');
        if (carouselNav) carouselNav.hidden = true;
        return;
      }
      carousel.classList.remove('carousel--fits');
      if (carouselNav) carouselNav.hidden = false;

      wrapUnit = setWidth * Math.ceil(track.clientWidth / setWidth);
      const needed = Math.ceil((wrapUnit * 3 + track.clientWidth) / setWidth);

      for (let copy = 1; copy < needed; copy += 1) {
        originals.forEach((card) => {
          const clone = card.cloneNode(true);
          clone.dataset.clone = 'true';
          clone.setAttribute('aria-hidden', 'true');
          clone.classList.add('in-view');
          clone.querySelectorAll('button').forEach((button) => {
            button.tabIndex = -1;
          });
          track.appendChild(clone);
        });
      }

      jumpTo(wrapUnit);
    };

    // An arrow click animates the scroll. Wrapping mid-animation cancels it, and
    // mandatory snapping then drags the row back where it started — which looked
    // like the Previous arrow simply not working on the second press. So while a
    // click-driven scroll is in flight the wrap waits, and runs once the row has
    // settled. A finger drag still wraps immediately, which is what keeps the
    // loop seamless at speed.
    let animating = false;
    let settleTimer = null;

    const wrapIfNeeded = () => {
      if (wrapping || !wrapUnit) return;
      if (track.scrollLeft < wrapUnit * 0.5) {
        jumpTo(track.scrollLeft + wrapUnit);
      } else if (track.scrollLeft > wrapUnit * 1.5) {
        jumpTo(track.scrollLeft - wrapUnit);
      }
    };

    track.addEventListener('scroll', () => {
      if (wrapping || !wrapUnit) return;
      clearTimeout(settleTimer);
      settleTimer = setTimeout(() => {
        animating = false;
        wrapIfNeeded();
      }, 140);
      if (!animating) wrapIfNeeded();
    }, { passive: true });

    // A peek row advances exactly one card per click: the whole point is that a
    // single video sits centred, so moving by most of a viewport would overshoot.
    const step = () => {
      if (carousel.classList.contains('carousel--peek') && originals.length) {
        const styles = getComputedStyle(track);
        const gap = parseFloat(styles.columnGap || styles.gap) || 0;
        return originals[0].getBoundingClientRect().width + gap;
      }
      return Math.max(track.clientWidth * 0.8, 200);
    };

    const nudge = (direction) => {
      animating = !reducedMotion;
      track.scrollBy({ left: direction * step(), behavior: reducedMotion ? 'auto' : 'smooth' });
      if (reducedMotion) wrapIfNeeded();
    };

    if (prevBtn) prevBtn.addEventListener('click', () => nudge(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => nudge(1));

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(build, 200);
    });

    window.addEventListener('load', build);
    build();
  });

  /* ---------- Scroll-spy nav ---------- */
  const navLinks = document.querySelectorAll('.nav-link');
  const spySections = document.querySelectorAll('[data-section]');

  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            navLinks.forEach((link) => {
              link.classList.toggle('active', link.dataset.section === entry.target.dataset.section);
            });
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
    );
    spySections.forEach((section) => spy.observe(section));
  }

  /* ---------- Fade cards in on scroll ---------- */
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in-view');
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      )
    : null;

  document.querySelectorAll('.carousel-track').forEach((track) => {
    Array.from(track.children).forEach((card, index) => {
      // Cards arrive in sequence rather than all at once.
      card.style.setProperty('--i', Math.min(index, 6));
    });
  });

  document.querySelectorAll('.video-card').forEach((card) => {
    if (io) {
      io.observe(card);
    } else {
      card.classList.add('in-view');
    }
  });

  /* ---------- Ambient light rays and dust ---------- */
  const canvas = document.getElementById('ambientCanvas');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;

    const RAYS = [
      { offset: 0.18, width: 0.16, tilt: -0.32, color: [240, 178, 94], alpha: 0.09, speed: 0.05, phase: 0 },
      { offset: 0.38, width: 0.09, tilt: -0.28, color: [255, 226, 178], alpha: 0.06, speed: 0.07, phase: 1.7 },
      { offset: 0.66, width: 0.2, tilt: -0.36, color: [109, 79, 224], alpha: 0.11, speed: 0.04, phase: 3.1 },
      { offset: 0.85, width: 0.12, tilt: -0.3, color: [148, 116, 255], alpha: 0.07, speed: 0.06, phase: 4.4 },
    ];

    const dust = [];
    const seedDust = () => {
      dust.length = 0;
      const count = Math.round(Math.min(window.innerWidth, 1600) / 22);
      for (let i = 0; i < count; i += 1) {
        dust.push({
          x: Math.random(),
          y: Math.random(),
          r: Math.random() * 1.4 + 0.5,
          drift: Math.random() * 0.4 + 0.15,
          sway: Math.random() * 2 * Math.PI,
          alpha: Math.random() * 0.35 + 0.12,
        });
      }
    };

    // One gradient per ray, rebuilt only when the window changes size. Creating
    // four gradients every frame was pure waste: their shape never depends on
    // time, only on the viewport.
    let rayFills = [];
    const buildFills = () => {
      rayFills = RAYS.map((ray) => {
        const beam = ray.width * width;
        const gradient = ctx.createLinearGradient(-beam / 2, 0, beam / 2, 0);
        const [r, g, b] = ray.color;
        gradient.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',0)');
        gradient.addColorStop(0.5, 'rgba(' + r + ',' + g + ',' + b + ',1)');
        gradient.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)');
        return gradient;
      });
    };

    const resize = () => {
      // 2x device pixels over a full-screen blended canvas is four times the
      // fill rate for an effect that is soft by design; 1.5 is indistinguishable.
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildFills();
      seedDust();
    };

    const draw = (time) => {
      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      RAYS.forEach((ray, index) => {
        const sway = Math.sin(time * ray.speed + ray.phase) * width * 0.06;
        const x = ray.offset * width + sway;
        const beam = ray.width * width;
        const pulse = 0.75 + Math.sin(time * ray.speed * 1.6 + ray.phase) * 0.25;

        ctx.save();
        ctx.translate(x, height * 0.5);
        ctx.rotate(ray.tilt);
        // The pulse rides on globalAlpha so the gradient itself can stay cached.
        ctx.globalAlpha = ray.alpha * pulse;
        ctx.fillStyle = rayFills[index];
        const span = Math.max(width, height) * 2;
        ctx.fillRect(-beam / 2, -span / 2, beam, span);
        ctx.restore();
      });
      ctx.globalAlpha = 1;

      dust.forEach((mote) => {
        const y = ((mote.y - time * mote.drift * 0.02) % 1 + 1) % 1;
        const x = mote.x * width + Math.sin(time * 0.25 + mote.sway) * 18;
        ctx.beginPath();
        ctx.fillStyle = 'rgba(255, 232, 196, ' + mote.alpha + ')';
        ctx.arc(x, y * height, mote.r, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.globalCompositeOperation = 'source-over';
    };

    // Drifting light and dust move slowly enough that 30fps is imperceptible,
    // and it halves the work on a machine that is struggling.
    const FRAME_MS = 1000 / 30;
    let rafId = null;
    let lastDraw = 0;
    const loop = () => {
      const now = performance.now();
      if (now - lastDraw >= FRAME_MS) {
        lastDraw = now;
        draw(now / 1000);
      }
      rafId = requestAnimationFrame(loop);
    };

    const start = () => {
      if (rafId === null && !document.hidden) loop();
    };
    const stop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    resize();
    window.addEventListener('resize', resize);

    if (reducedMotion) {
      draw(0); // one static frame
    } else {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) stop();
        else start();
      });
      start();
    }
  }

  /* ---------- Hero parallax ---------- */
  const heroContent = document.querySelector('.hero-content');
  const heroVideo = document.querySelector('.hero-bg-video');
  if (heroContent && !reducedMotion) {
    let ticking = false;
    const parallax = () => {
      const y = window.scrollY;
      if (y > window.innerHeight) return;
      heroContent.style.transform = 'translateY(' + y * 0.18 + 'px)';
      heroContent.style.opacity = String(Math.max(1 - y / (window.innerHeight * 0.8), 0));
      if (heroVideo) heroVideo.style.transform = 'translateY(' + y * 0.08 + 'px)';
    };
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { parallax(); ticking = false; });
    }, { passive: true });
    parallax();
  }

  /* ---------- Hero background player ----------
     A YouTube embed is the heaviest thing on the page: a few hundred KB of
     player JS plus continuous video decode. Left alone it keeps decoding after
     the visitor has scrolled past, which on a weak machine is CPU spent on
     something nobody can see. So the iframe's src is dropped once the hero
     leaves the viewport and put back when it returns.                        */
  const bgFrame = document.querySelector('.bg-yt');
  const heroSection = document.getElementById('hero');

  if (bgFrame && heroSection && 'IntersectionObserver' in window) {
    const bgSrc = bgFrame.src;

    if (reducedMotion) {
      bgFrame.removeAttribute('src');
    } else {
      const heroWatch = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              if (!bgFrame.src) bgFrame.src = bgSrc;
            } else if (bgFrame.src) {
              bgFrame.removeAttribute('src');
            }
          });
        },
        { threshold: 0 }
      );
      heroWatch.observe(heroSection);
    }
  }

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
