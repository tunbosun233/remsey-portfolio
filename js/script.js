/* ==========================================================================
   ABIDOGUN A. REMILEKUN — PORTFOLIO INTERACTIONS
   Vanilla JavaScript · Zero Dependencies
   ========================================================================== */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Update footer year automatically
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Sticky Header, Reading Progress Hairline, Hero Portrait Drift & Back-to-Top
  const header = document.getElementById('site-header');
  const backToTopBtn = document.getElementById('back-to-top');
  let scrollTicking = false;
  let backToTopTimer = 0;

  function updateScrollDrivenUI() {
    scrollTicking = false;
    const scrollY = window.scrollY || window.pageYOffset;

    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 24);
    }

    if (backToTopBtn) {
      const shouldShow = scrollY > 480;
      if (shouldShow) {
        window.clearTimeout(backToTopTimer);
        backToTopBtn.hidden = false;
        backToTopBtn.classList.add('is-visible');
      } else {
        backToTopBtn.classList.remove('is-visible');
        window.clearTimeout(backToTopTimer);
        backToTopTimer = window.setTimeout(() => {
          if ((window.scrollY || window.pageYOffset) <= 480) {
            backToTopBtn.hidden = true;
          }
        }, 220);
      }
    }

    updateActiveNav();
    updateActiveProjectJump();
  }

  function onScroll() {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScrollDrivenUI);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    });
  }

  // 3. Smooth Animated Mobile Navigation Drawer
  const menuToggle = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-nav-drawer');
  const mobileLinks = document.querySelectorAll('[data-mobile-link]');

  function setMobileMenu(open) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    if (open) {
      mobileDrawer.removeAttribute('inert');
    } else {
      if (mobileDrawer.contains(document.activeElement)) {
        menuToggle.focus({ preventScroll: true });
      }
      mobileDrawer.setAttribute('inert', '');
    }
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    mobileDrawer.classList.toggle('is-open', open);
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenu(!isOpen);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setMobileMenu(false));
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 860) {
        setMobileMenu(false);
      }
    });

    document.addEventListener('click', (event) => {
      if (
        menuToggle.getAttribute('aria-expanded') === 'true' &&
        !mobileDrawer.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        setMobileMenu(false);
      }
    });
  }

  // 4. Smooth Internal Anchor Scrolling
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.getElementById(href.slice(1));
      if (!target) return;

      event.preventDefault();
      const heading = target.matches('h1, h2, h3, h4, h5, h6')
        ? target
        : target.querySelector('h1, h2, h3, h4, h5, h6');
      const focusTarget = heading || target;
      if (!focusTarget.matches('a, button, input, select, textarea, [tabindex]')) {
        focusTarget.setAttribute('tabindex', '-1');
      }
      focusTarget.focus({ preventScroll: true });
      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });

      if (history.pushState) {
        history.pushState(null, '', href);
      }
    });
  });

  // 5. Active Navigation Indicator (accurate scrolling down & up)
  const navLinks = Array.from(document.querySelectorAll('[data-nav-link]'));
  const observedSections = navLinks
    .map((link) => {
      const id = link.getAttribute('data-nav-link');
      return id ? document.getElementById(id) : null;
    })
    .filter(Boolean);

  function updateActiveNav() {
    if (!observedSections.length) return;
    const offset = (header ? header.offsetHeight : 70) + 140;
    const scrollPos = (window.scrollY || window.pageYOffset) + offset;

    let currentId = '';
    for (const section of observedSections) {
      if (section.offsetTop <= scrollPos) {
        currentId = section.id;
      }
    }

    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('data-nav-link') === currentId;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  // 6. Active Case Study Quick-Jump Indicator
  const jumpLinks = Array.from(document.querySelectorAll('[data-project-jump]'));
  const projectSections = Array.from(document.querySelectorAll('[data-project-section]'));

  function updateActiveProjectJump() {
    if (!jumpLinks.length || !projectSections.length) return;
    const offset = (header ? header.offsetHeight : 70) + 180;
    const scrollPos = (window.scrollY || window.pageYOffset) + offset;

    let activeProjectId = projectSections[0].id;
    for (const proj of projectSections) {
      if (proj.offsetTop <= scrollPos) {
        activeProjectId = proj.id;
      }
    }

    jumpLinks.forEach((link) => {
      const isMatch = link.getAttribute('data-project-jump') === activeProjectId;
      link.classList.toggle('is-active', isMatch);
    });
  }

  // Run initial scroll state immediately
  updateScrollDrivenUI();

  // 7. Distinctive Scroll Reveals (Progressive Enhancement)
  const revealItems = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !prefersReducedMotion && revealItems.length) {
    document.documentElement.classList.add('reveal-ready');

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -36px 0px',
      }
    );

    revealItems.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94) {
        el.classList.add('is-visible');
      } else {
        revealObserver.observe(el);
      }
    });
  } else {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  }

  // 8. Project Metrics Count-Up Animation
  const metricsStrips = Array.from(document.querySelectorAll('[data-metrics-strip]'));
  if (metricsStrips.length && !prefersReducedMotion && 'IntersectionObserver' in window) {
    const animatedMetrics = new WeakSet();

    function animateMetrics(strip) {
      if (animatedMetrics.has(strip)) return;
      animatedMetrics.add(strip);
      const metricEls = Array.from(strip.querySelectorAll('[data-count-target]'));
      const duration = 760;
      const startTime = performance.now();

      function tick(now) {
        const elapsed = Math.min(1, (now - startTime) / duration);
        // Smooth easeOutQuart curve
        const eased = 1 - Math.pow(1 - elapsed, 4);

        metricEls.forEach((el) => {
          const target = parseFloat(el.getAttribute('data-count-target') || '0');
          const decimals = parseInt(el.getAttribute('data-count-decimals') || '0', 10);
          const suffix = el.getAttribute('data-count-suffix') || '';
          const useComma = el.getAttribute('data-count-comma') === 'true';

          const current = target * eased;
          let formatted = decimals > 0 ? current.toFixed(decimals) : String(Math.round(current));
          if (useComma && decimals === 0) {
            formatted = Math.round(current).toLocaleString('en-US');
          }
          el.textContent = formatted + suffix;
        });

        if (elapsed < 1) {
          requestAnimationFrame(tick);
        }
      }

      requestAnimationFrame(tick);
    }

    const metricsObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateMetrics(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );

    metricsStrips.forEach((strip) => {
      if (strip.querySelector('[data-count-target]')) {
        metricsObserver.observe(strip);
      }
    });
  }

  // 9. Remsitronics Interactive Conversion Chain
  const chainButtons = Array.from(document.querySelectorAll('[data-chain-step]'));
  const chainDetailPanel = document.getElementById('chain-detail-panel');

  if (chainButtons.length && chainDetailPanel) {
    chainButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const detail = btn.getAttribute('data-chain-detail') || '';
        chainButtons.forEach((other) => {
          const isActive = other === btn;
          other.classList.toggle('is-active', isActive);
          other.setAttribute('aria-pressed', String(isActive));
        });
        chainDetailPanel.style.opacity = '0.35';
        window.setTimeout(() => {
          chainDetailPanel.textContent = detail;
          chainDetailPanel.style.opacity = '1';
        }, 90);
      });
    });
  }

  // 10. Interactive 5-Stage Methodology Workbench
  const processTabs = Array.from(document.querySelectorAll('[data-process-tab]'));
  const processPanels = Array.from(document.querySelectorAll('[data-process-panel]'));

  function activateProcessStage(stageId) {
    processTabs.forEach((tab) => {
      const isMatch = tab.getAttribute('data-process-tab') === stageId;
      tab.classList.toggle('is-active', isMatch);
      tab.setAttribute('aria-selected', String(isMatch));
      tab.tabIndex = isMatch ? 0 : -1;
    });

    processPanels.forEach((panel) => {
      const isMatch = panel.getAttribute('data-process-panel') === stageId;
      panel.hidden = !isMatch;
      panel.classList.toggle('is-active', isMatch);
    });
  }

  if (processTabs.length && processPanels.length) {
    const selectedTab =
      processTabs.find((tab) => tab.getAttribute('aria-selected') === 'true') || processTabs[0];
    activateProcessStage(selectedTab.getAttribute('data-process-tab') || '');

    processTabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => {
        const stageId = tab.getAttribute('data-process-tab');
        if (stageId) activateProcessStage(stageId);
      });

      tab.addEventListener('keydown', (event) => {
        let nextIndex = idx;
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
          nextIndex = (idx + 1) % processTabs.length;
        } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
          nextIndex = (idx - 1 + processTabs.length) % processTabs.length;
        } else if (event.key === 'Home') {
          nextIndex = 0;
        } else if (event.key === 'End') {
          nextIndex = processTabs.length - 1;
        } else {
          return;
        }
        event.preventDefault();
        const nextTab = processTabs[nextIndex];
        const stageId = nextTab.getAttribute('data-process-tab');
        if (stageId) activateProcessStage(stageId);
        nextTab.focus();
      });
    });
  }

  // 11. Project Visual Lightbox Gallery with Prev/Next Navigation
  const lightbox = document.getElementById('project-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxPrevBtn = document.getElementById('lightbox-prev');
  const lightboxNextBtn = document.getElementById('lightbox-next');
  const lightboxCloseBtn = document.getElementById('lightbox-close');

  const galleryTriggers = Array.from(document.querySelectorAll('[data-lightbox]'));
  let activeGalleryIndex = -1;
  let lastTrigger = null;

  function renderLightboxAt(index) {
    if (!lightbox || !lightboxImg || !lightboxTitle || !lightboxCaption || !galleryTriggers.length) {
      return;
    }
    const safeIndex = ((index % galleryTriggers.length) + galleryTriggers.length) % galleryTriggers.length;
    activeGalleryIndex = safeIndex;
    const trigger = galleryTriggers[safeIndex];
    const sourceImg = trigger.querySelector('img');
    if (!sourceImg) {
      throw new Error('Lightbox triggers must contain a preview image.');
    }
    const src = sourceImg.currentSrc || sourceImg.src;
    const title = trigger.getAttribute('data-lightbox-title') || 'Project Visual';
    const caption = trigger.getAttribute('data-lightbox-caption') || '';

    lightboxImg.src = src;
    lightboxImg.alt = sourceImg ? sourceImg.alt : title;
    lightboxTitle.textContent = title;
    lightboxCaption.textContent = caption;
    if (lightboxCounter) {
      lightboxCounter.textContent = String(safeIndex + 1) + ' / ' + String(galleryTriggers.length);
    }
  }

  function openLightbox(trigger) {
    if (!lightbox) return;
    lastTrigger = trigger;
    const index = galleryTriggers.indexOf(trigger);
    renderLightboxAt(index >= 0 ? index : 0);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';

    if (lightboxCloseBtn) {
      lightboxCloseBtn.focus();
    }
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lightboxImg) {
      lightboxImg.removeAttribute('src');
    }
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  galleryTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => openLightbox(trigger));
  });

  if (lightboxPrevBtn) {
    lightboxPrevBtn.addEventListener('click', () => renderLightboxAt(activeGalleryIndex - 1));
  }

  if (lightboxNextBtn) {
    lightboxNextBtn.addEventListener('click', () => renderLightboxAt(activeGalleryIndex + 1));
  }

  document.querySelectorAll('[data-lightbox-close]').forEach((el) => {
    el.addEventListener('click', closeLightbox);
  });

  document.addEventListener('keydown', (event) => {
    if (lightbox && !lightbox.hidden) {
      if (event.key === 'Tab') {
        const focusable = Array.from(
          lightbox.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')
        );
        if (!focusable.length) {
          event.preventDefault();
        } else {
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (!lightbox.contains(document.activeElement)) {
            event.preventDefault();
            first.focus();
          } else if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
      } else if (event.key === 'Escape') {
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        renderLightboxAt(activeGalleryIndex - 1);
      } else if (event.key === 'ArrowRight') {
        renderLightboxAt(activeGalleryIndex + 1);
      }
      return;
    }

    if (event.key === 'Escape' && menuToggle && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMobileMenu(false);
      menuToggle.focus();
    }
  });

  // 12. Copy Email Action
  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.getAttribute('data-email') || '';
      if (!email) return;

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const tempInput = document.createElement('input');
          tempInput.value = email;
          document.body.appendChild(tempInput);
          tempInput.select();
          const copied = document.execCommand('copy');
          document.body.removeChild(tempInput);
          if (!copied) {
            throw new Error('Clipboard copy was not available');
          }
        }
        copyEmailBtn.textContent = 'Copied';
        window.setTimeout(() => {
          copyEmailBtn.textContent = 'Copy';
        }, 2000);
      } catch {
        copyEmailBtn.textContent = 'Copy failed';
        window.setTimeout(() => {
          copyEmailBtn.textContent = 'Copy';
        }, 2000);
      }
    });
  }
})();
