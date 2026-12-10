(() => {
  const root = document.documentElement;
  const THEME_KEY = 'nz-theme';

  // 1. Theme toggle & iframe theme sync
  const getTheme = () => (root.dataset.theme === 'dark' ? 'dark' : 'light');

  const syncEmbedsTheme = (theme) => {
    document.querySelectorAll('iframe.embed-frame').forEach((frame) => {
      try {
        frame.contentWindow?.postMessage({ type: 'blog-theme', theme }, '*');
      } catch (e) {}
    });
  };

  const applyTheme = (theme, persist = true) => {
    root.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#141a1b' : '#f8f7f3');
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.textContent = theme === 'dark' ? '☀' : '☾';
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      btn.setAttribute('title', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    });
    if (persist) {
      try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
    }
    syncEmbedsTheme(theme);
  };

  applyTheme(getTheme(), false);

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(getTheme() === 'dark' ? 'light' : 'dark', true);
    });
  });

  // 2. Archive tag filtering (on blog/index.html)
  const filterButtons = document.querySelectorAll('[data-filter-tag]');
  const archiveCards = document.querySelectorAll('[data-post-tags]');
  const archiveStatus = document.querySelector('[data-archive-status]');
  const emptyNotice = document.querySelector('[data-archive-empty]');

  if (filterButtons.length && archiveCards.length) {
    const updateFilter = (tag) => {
      let visible = 0;
      archiveCards.forEach((card) => {
        const tags = (card.getAttribute('data-post-tags') || '').split(',').map((s) => s.trim());
        const show = tag === 'all' || tags.includes(tag);
        card.hidden = !show;
        if (show) visible += 1;
      });
      filterButtons.forEach((b) => {
        const active = b.getAttribute('data-filter-tag') === tag;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (archiveStatus) {
        archiveStatus.textContent = tag === 'all'
          ? `Showing ${visible} ${visible === 1 ? 'post' : 'posts'}`
          : `Filtered by "${tag}" · ${visible} ${visible === 1 ? 'post' : 'posts'}`;
      }
      if (emptyNotice) emptyNotice.hidden = visible > 0;
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => updateFilter(btn.getAttribute('data-filter-tag') || 'all'));
    });
  }

  // 3. Reading progress bar & Back to top
  const progressBar = document.querySelector('.reading-progress');
  const backTopBtn = document.querySelector('.back-to-top');
  if (progressBar || backTopBtn) {
    const onScroll = () => {
      const y = window.scrollY || document.documentElement.scrollTop;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progressBar && max > 0) {
        progressBar.style.width = `${Math.min(100, Math.max(0, (y / max) * 100))}%`;
      }
      if (backTopBtn) {
        backTopBtn.classList.toggle('is-visible', y > 640);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    backTopBtn?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // 4. TOC Scroll-spy & Mobile TOC auto-close
  const tocLinks = Array.from(document.querySelectorAll('.toc-rail .toc-list a[href^="#"]'));
  if (tocLinks.length) {
    const headings = tocLinks
      .map((a) => ({ link: a, el: document.getElementById(a.getAttribute('href').slice(1)) }))
      .filter((x) => x.el);

    const setActive = () => {
      let current = headings[0];
      const offset = 110;
      for (const item of headings) {
        if (item.el.getBoundingClientRect().top <= offset) {
          current = item;
        } else {
          break;
        }
      }
      tocLinks.forEach((a) => a.classList.remove('is-active'));
      if (current) {
        current.link.classList.add('is-active');
      }
    };

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          setActive();
          ticking = false;
        });
      }
    }, { passive: true });
    setActive();
  }

  document.querySelectorAll('.toc-mobile a[href^="#"]').forEach((a) => {
    a.addEventListener('click', () => {
      const details = a.closest('details');
      if (details) details.open = false;
    });
  });

  // 5. Image click-to-zoom Lightbox
  const figures = document.querySelectorAll('.article-figure img');
  if (figures.length) {
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Image preview');
    lb.innerHTML = '<button class="lightbox-close" type="button" aria-label="Close image preview">×</button><img class="lightbox-img" alt=""><p class="lightbox-caption"></p>';
    document.body.appendChild(lb);

    const lbImg = lb.querySelector('.lightbox-img');
    const lbCap = lb.querySelector('.lightbox-caption');
    const lbClose = lb.querySelector('.lightbox-close');

    const closeLb = () => {
      lb.classList.remove('is-open');
      document.body.style.overflow = '';
    };

    figures.forEach((img) => {
      img.addEventListener('click', () => {
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt || '';
        const cap = img.closest('figure')?.querySelector('figcaption');
        lbCap.textContent = cap ? cap.textContent.trim() : img.alt || '';
        lb.classList.add('is-open');
        document.body.style.overflow = 'hidden';
      });
    });

    lbClose.addEventListener('click', closeLb);
    lb.addEventListener('click', (e) => {
      if (e.target === lb) closeLb();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lb.classList.contains('is-open')) closeLb();
    });
  }

  // 6. Interactive Iframe auto-height, theme sync on load & expand toggle
  const embedFrames = document.querySelectorAll('iframe.embed-frame');
  if (embedFrames.length) {
    embedFrames.forEach((frame) => {
      frame.addEventListener('load', () => {
        try {
          frame.contentWindow?.postMessage({ type: 'blog-theme', theme: getTheme() }, '*');
        } catch (e) {}
      });
    });

    window.addEventListener('message', (e) => {
      if (!e.data || e.data.type !== 'blog-embed-height') return;
      const target = document.querySelector(`iframe.embed-frame[data-embed-id="${e.data.embedId}"]`);
      if (!target) return;
      const mode = target.getAttribute('data-height-mode');
      if (mode === 'auto' && typeof e.data.height === 'number' && e.data.height > 120) {
        target.style.height = `${Math.min(e.data.height + 16, 9500)}px`;
      }
    });

    document.querySelectorAll('[data-embed-expand]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-embed-expand');
        const frame = document.querySelector(`iframe.embed-frame[data-embed-id="${id}"]`);
        if (!frame) return;
        const expanded = btn.getAttribute('data-expanded') === 'true';
        const next = !expanded;
        btn.setAttribute('data-expanded', next ? 'true' : 'false');
        btn.textContent = next ? '收起视口' : '展开全部';
        frame.setAttribute('data-height-mode', 'auto');
        try {
          frame.contentWindow?.postMessage({ type: 'blog-embed-expand', expanded: next }, '*');
        } catch (e) {}
      });
    });
  }
})();
