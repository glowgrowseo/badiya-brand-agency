/* ==========================================================================
   Badiya Brand — GSAP + ScrollTrigger & Interactive Engine
   Respects prefers-reduced-motion; works seamlessly across all templates.
   ========================================================================== */

(function () {
  'use strict';

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const body = document.body;
  const gsapEnabled = body.dataset.gsap !== 'false' && !prefersReduced && typeof window.gsap !== 'undefined';
  const parallaxEnabled = body.dataset.parallax !== 'false' && !prefersReduced && window.innerWidth > 991;

  /* ------------------------------------------------------------------------
     1. Page Preloader (Fast, smooth, zero layout shift)
     ------------------------------------------------------------------------ */
  function initPreloader() {
    const preloader = document.getElementById('bb-preloader');
    if (!preloader) return;
    if (preloader.classList.contains('is-done')) {
      preloader.style.display = 'none';
      return;
    }

    const bar = document.getElementById('bb-preloader-bar');
    const pct = document.getElementById('bb-preloader-pct');
    let progress = 0;

    const tick = setInterval(() => {
      progress = Math.min(100, progress + Math.floor(Math.random() * 18) + 14);
      if (bar) bar.style.width = progress + '%';
      if (pct) pct.textContent = progress + '%';
      if (progress >= 100) {
        clearInterval(tick);
        setTimeout(() => {
          preloader.classList.add('is-done');
          sessionStorage.setItem('bb_preloaded', '1');
          setTimeout(() => {
            preloader.style.display = 'none';
          }, 650);
        }, 160);
      }
    }, 65);
  }

  /* ------------------------------------------------------------------------
     2. Smart Sticky Header + Desktop Mega Menu + Mobile Slide-Out Drawer
     ------------------------------------------------------------------------ */
  function initHeader() {
    const header = document.getElementById('bb-header');
    if (!header) return;

    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      header.classList.toggle('is-at-top', y < 20);
      header.classList.toggle('is-scrolled', y >= 20);

      if (y > 220 && y > lastY + 8) {
        header.classList.add('is-hidden');
      } else if (y < lastY - 6 || y < 120) {
        header.classList.remove('is-hidden');
      }
      lastY = y;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Desktop keyboard & hover mega menu polish + viewport edge clamping
    const navItems = header.querySelectorAll('.bb-nav__item[data-has-mega="true"]');
    navItems.forEach((item) => {
      const trigger = item.querySelector('.bb-nav__link');
      const mega = item.querySelector('.bb-mega');
      const links = item.querySelectorAll('.bb-mega__link');

      const clampMega = () => {
        if (!mega) return;
        mega.style.marginLeft = '0px';
        const rect = mega.getBoundingClientRect();
        const pad = 16;
        if (rect.left < pad) {
          mega.style.marginLeft = (pad - rect.left) + 'px';
        } else if (rect.right > window.innerWidth - pad) {
          mega.style.marginLeft = (window.innerWidth - pad - rect.right) + 'px';
        }
      };

      const animateIn = () => {
        clampMega();
        if (!gsapEnabled || !links.length) return;
        window.gsap.fromTo(
          links,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.28, stagger: 0.025, ease: 'power2.out', overwrite: 'auto' }
        );
      };

      item.addEventListener('mouseenter', animateIn);
      if (trigger) {
        trigger.addEventListener('keydown', (e) => {
          if (e.key === 'Escape') {
            item.classList.remove('is-open');
            trigger.focus();
          }
        });
      }
    });

    // Mobile drawer
    const openBtn = document.getElementById('bb-mobile-open');
    const closeBtn = document.getElementById('bb-mobile-close');
    const drawer = document.getElementById('bb-mobile-drawer');
    const backdrop = document.getElementById('bb-mobile-backdrop');

    const toggleDrawer = (open) => {
      if (!drawer || !backdrop) return;
      drawer.classList.toggle('is-open', open);
      backdrop.classList.toggle('is-open', open);
      drawer.setAttribute('aria-hidden', String(!open));
      if (openBtn) openBtn.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    };

    if (openBtn) openBtn.addEventListener('click', () => toggleDrawer(true));
    if (closeBtn) closeBtn.addEventListener('click', () => toggleDrawer(false));
    if (backdrop) backdrop.addEventListener('click', () => toggleDrawer(false));

    document.querySelectorAll('.bb-mobile-group__trigger').forEach((btn) => {
      btn.addEventListener('click', () => {
        const group = btn.closest('.bb-mobile-group');
        const wasOpen = group.classList.contains('is-open');
        document.querySelectorAll('.bb-mobile-group.is-open').forEach((g) => g.classList.remove('is-open'));
        if (!wasOpen) group.classList.add('is-open');
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. GSAP Hero Word-by-Word Reveal + ScrollTrigger Section Choreography
     ------------------------------------------------------------------------ */
  function initGSAPAnimations() {
    if (!gsapEnabled) return;
    const gsap = window.gsap;
    if (window.ScrollTrigger) {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    // Word-by-word Hero H1 reveal
    const heroTitle = document.querySelector('[data-hero-words]');
    if (heroTitle) {
      const words = heroTitle.querySelectorAll('.bb-word');
      if (words.length) {
        gsap.fromTo(
          words,
          { y: 26, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.72, stagger: 0.045, ease: 'power3.out', delay: 0.1 }
        );
      }
    }

    // Staggered hero elements
    const heroStagger = document.querySelectorAll('[data-hero-stagger]');
    if (heroStagger.length) {
      gsap.fromTo(
        heroStagger,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.7, stagger: 0.1, ease: 'power3.out', delay: 0.25 }
      );
    }

    // Subtle floating chips
    document.querySelectorAll('[data-float]').forEach((el, idx) => {
      gsap.to(el, {
        y: idx % 2 === 0 ? -10 : 10,
        duration: 2.8 + idx * 0.4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });
    });

    // Parallax elements (desktop only)
    if (parallaxEnabled && window.ScrollTrigger) {
      document.querySelectorAll('[data-parallax-speed]').forEach((el) => {
        const speed = parseFloat(el.dataset.parallaxSpeed) || 24;
        gsap.to(el, {
          y: -speed,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        });
      });
    }

    // Varied scroll reveals across ALL pages
    if (window.ScrollTrigger) {
      const revealConfig = {
        'fade-up': { from: { y: 32, opacity: 0 }, to: { y: 0, opacity: 1 } },
        'fade-left': { from: { x: 36, opacity: 0 }, to: { x: 0, opacity: 1 } },
        'fade-right': { from: { x: -36, opacity: 0 }, to: { x: 0, opacity: 1 } },
        'scale-in': { from: { scale: 0.94, opacity: 0 }, to: { scale: 1, opacity: 1 } },
        'clip-up': {
          from: { clipPath: 'inset(12% 0% 0% 0%)', opacity: 0, y: 18 },
          to: { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, y: 0 }
        }
      };

      document.querySelectorAll('[data-reveal]').forEach((el) => {
        const type = el.dataset.reveal || 'fade-up';
        const cfg = revealConfig[type] || revealConfig['fade-up'];
        const delay = parseFloat(el.dataset.revealDelay || '0');
        gsap.fromTo(el, cfg.from, {
          ...cfg.to,
          duration: 0.75,
          delay,
          ease: 'power3.out',
          clearProps: 'transform,clipPath',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true
          }
        });
      });

      // Staggered card grids
      document.querySelectorAll('[data-stagger-group]').forEach((group) => {
        const items = group.querySelectorAll('[data-stagger-item]');
        if (!items.length) return;
        gsap.fromTo(
          items,
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.08,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: group,
              start: 'top 84%',
              once: true
            }
          }
        );
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. Animated Number Counters (IntersectionObserver + Smooth Easing)
     ------------------------------------------------------------------------ */
  function initCounters() {
    const counters = document.querySelectorAll('[data-counter]');
    if (!counters.length) return;

    const animateCounter = (el) => {
      if (el.dataset.counted === '1') return;
      el.dataset.counted = '1';

      const target = parseFloat(el.dataset.target || '0');
      const suffix = el.dataset.suffix || '';
      const prefix = el.dataset.prefix || '';
      const decimals = parseInt(el.dataset.decimals || '0', 10);

      if (prefersReduced || isNaN(target)) {
        el.textContent = prefix + target.toLocaleString() + suffix;
        return;
      }

      const duration = 1500;
      const start = performance.now();

      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const val = target * eased;
        const formatted = decimals > 0 ? val.toFixed(decimals) : Math.round(val).toLocaleString();
        el.textContent = prefix + formatted + suffix;
        if (t < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = prefix + (decimals > 0 ? target.toFixed(decimals) : target.toLocaleString()) + suffix;
        }
      };

      requestAnimationFrame(step);
    };

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.25 }
      );
      counters.forEach((c) => io.observe(c));
    } else {
      counters.forEach(animateCounter);
    }
  }

  /* ------------------------------------------------------------------------
     5. Interactive Service Tabs (Homepage + Service Detail Discover/Strategize/Grow)
     ------------------------------------------------------------------------ */
  function initServiceTabs() {
    document.querySelectorAll('[data-service-tabs]').forEach((root) => {
      const buttons = root.querySelectorAll('.bb-service-tab-btn');
      const panels = root.querySelectorAll('.bb-service-tab-panel');
      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.tab;
          buttons.forEach((b) => {
            b.classList.toggle('is-active', b === btn);
            b.setAttribute('aria-selected', String(b === btn));
          });
          panels.forEach((p) => {
            p.classList.toggle('is-active', p.dataset.panel === id);
          });
        });
      });
    });

    document.querySelectorAll('[data-sd-tabs]').forEach((root) => {
      const buttons = root.querySelectorAll('[data-sd-tab]');
      const panels = root.querySelectorAll('[data-sd-panel]');
      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.sdTab;
          buttons.forEach((b) => {
            b.classList.toggle('is-active', b === btn);
            b.setAttribute('aria-selected', String(b === btn));
          });
          panels.forEach((p) => {
            p.classList.toggle('is-active', p.dataset.sdPanel === id);
          });
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     5b. Interactive Animated Curved Road Milestones
     ------------------------------------------------------------------------ */
  function initRoadmaps() {
    document.querySelectorAll('[data-roadmap]').forEach((roadmap) => {
      const steps = Array.from(roadmap.querySelectorAll('[data-roadmap-step]'));
      if (!steps.length) return;

      const setActive = (idx) => {
        steps.forEach((s, i) => s.classList.toggle('is-active', i === idx));
      };

      steps.forEach((step, idx) => {
        step.addEventListener('mouseenter', () => setActive(idx));
        step.addEventListener('focus', () => setActive(idx));
        step.addEventListener('click', () => setActive(idx));
      });

      const roadAsphalt = roadmap.querySelector('.bb-road-asphalt');
      const roadArrow = roadmap.querySelector('.bb-road-arrow');

      if (gsapEnabled && window.ScrollTrigger) {
        if (roadAsphalt) {
          const len = roadAsphalt.getTotalLength ? roadAsphalt.getTotalLength() : 1200;
          window.gsap.set(roadAsphalt, { strokeDasharray: len, strokeDashoffset: len });
          window.gsap.to(roadAsphalt, {
            strokeDashoffset: 0,
            duration: 1.35,
            ease: 'power2.out',
            scrollTrigger: { trigger: roadmap, start: 'top 82%', once: true }
          });
        }
        if (roadArrow) {
          window.gsap.fromTo(
            roadArrow,
            { opacity: 0, scale: 0.5, transformOrigin: 'center' },
            {
              opacity: 1,
              scale: 1,
              duration: 0.45,
              delay: 1.05,
              ease: 'back.out(1.8)',
              scrollTrigger: { trigger: roadmap, start: 'top 82%', once: true }
            }
          );
        }
        window.gsap.fromTo(
          steps,
          { y: -24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.14,
            delay: 0.25,
            ease: 'back.out(1.5)',
            clearProps: 'transform',
            scrollTrigger: { trigger: roadmap, start: 'top 82%', once: true }
          }
        );
      } else {
        setActive(0);
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. FAQ Accordions
     ------------------------------------------------------------------------ */
  function initAccordions() {
    document.querySelectorAll('[data-accordion]').forEach((acc) => {
      const items = acc.querySelectorAll('.bb-faq-item');
      items.forEach((item) => {
        const trigger = item.querySelector('.bb-faq-trigger');
        if (!trigger) return;
        trigger.addEventListener('click', () => {
          const isOpen = item.classList.contains('is-open');
          items.forEach((other) => {
            other.classList.remove('is-open');
            const otherBtn = other.querySelector('.bb-faq-trigger');
            if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          });
          if (!isOpen) {
            item.classList.add('is-open');
            trigger.setAttribute('aria-expanded', 'true');
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Sliders (Testimonials, Founder Podcast, Instagram Reels)
     ------------------------------------------------------------------------ */
  function initSliders() {
    document.querySelectorAll('[data-slider]').forEach((slider) => {
      const track = slider.querySelector('.bb-slider-track');
      const prevBtn = slider.querySelector('[data-slider-prev]');
      const nextBtn = slider.querySelector('[data-slider-next]');
      const dotsWrap = slider.querySelector('.bb-slider-dots');
      if (!track) return;

      const cards = Array.from(track.children);
      if (!cards.length) return;

      const stepWidth = () => {
        const first = cards[0];
        const gap = 20;
        return first ? first.getBoundingClientRect().width + gap : 340;
      };

      if (prevBtn) {
        prevBtn.addEventListener('click', () => {
          track.scrollBy({ left: -stepWidth(), behavior: 'smooth' });
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          track.scrollBy({ left: stepWidth(), behavior: 'smooth' });
        });
      }

      if (dotsWrap && cards.length > 1) {
        const pageCount = Math.min(cards.length, 5);
        dotsWrap.innerHTML = '';
        const dots = [];
        for (let i = 0; i < pageCount; i++) {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'bb-slider-dot' + (i === 0 ? ' is-active' : '');
          dot.setAttribute('aria-label', 'Slide ' + (i + 1));
          dot.addEventListener('click', () => {
            const maxScroll = track.scrollWidth - track.clientWidth;
            const targetLeft = pageCount > 1 ? (maxScroll * i) / (pageCount - 1) : 0;
            track.scrollTo({ left: targetLeft, behavior: 'smooth' });
          });
          dotsWrap.appendChild(dot);
          dots.push(dot);
        }

        track.addEventListener(
          'scroll',
          () => {
            const maxScroll = Math.max(1, track.scrollWidth - track.clientWidth);
            const ratio = track.scrollLeft / maxScroll;
            const activeIdx = Math.round(ratio * (dots.length - 1));
            dots.forEach((d, idx) => d.classList.toggle('is-active', idx === activeIdx));
          },
          { passive: true }
        );
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Lead Consultation Modal & Video Lightbox & Form Validation
     ------------------------------------------------------------------------ */
  function initModalsAndForms() {
    const leadModal = document.getElementById('bb-lead-modal');
    if (leadModal) {
      const openTriggers = document.querySelectorAll('[data-open-lead-modal]');
      const closeTriggers = leadModal.querySelectorAll('[data-close-modal]');
      const serviceSelect = leadModal.querySelector('select[name="contact[Interested Service]"]');

      const openLead = (preselect) => {
        if (preselect && serviceSelect) {
          Array.from(serviceSelect.options).forEach((opt) => {
            if (opt.value.toLowerCase().includes(preselect.toLowerCase())) {
              serviceSelect.value = opt.value;
            }
          });
        }
        leadModal.classList.add('is-open');
        leadModal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
      };

      const closeLead = () => {
        leadModal.classList.remove('is-open');
        leadModal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      };

      openTriggers.forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          openLead(btn.dataset.service || '');
        });
      });

      closeTriggers.forEach((btn) => btn.addEventListener('click', closeLead));
      leadModal.addEventListener('click', (e) => {
        if (e.target === leadModal) closeLead();
      });
    }

    // YouTube / Video Modal
    const videoModal = document.getElementById('bb-video-modal');
    if (videoModal) {
      const frame = document.getElementById('bb-video-iframe');
      const closeVideo = () => {
        videoModal.classList.remove('is-open');
        videoModal.setAttribute('aria-hidden', 'true');
        if (frame) frame.src = '';
        document.body.style.overflow = '';
      };

      document.querySelectorAll('[data-video-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ytId = btn.dataset.videoId;
          if (!ytId || !frame) return;
          frame.src = 'https://www.youtube.com/embed/' + encodeURIComponent(ytId) + '?autoplay=1&rel=0';
          videoModal.classList.add('is-open');
          videoModal.setAttribute('aria-hidden', 'false');
          document.body.style.overflow = 'hidden';
        });
      });

      videoModal.querySelectorAll('[data-close-video]').forEach((btn) => btn.addEventListener('click', closeVideo));
      videoModal.addEventListener('click', (e) => {
        if (e.target === videoModal) closeVideo();
      });
    }

    // Client-side validation for B2B lead forms
    document.querySelectorAll('[data-b2b-form]').forEach((form) => {
      form.addEventListener('submit', (e) => {
        const email = form.querySelector('input[type="email"]');
        const phone = form.querySelector('input[type="tel"]');
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
          e.preventDefault();
          email.focus();
          email.setCustomValidity('Please enter a valid business email address.');
          email.reportValidity();
          return;
        }
        if (phone && phone.value.trim().replace(/\D/g, '').length < 7) {
          e.preventDefault();
          phone.focus();
          phone.setCustomValidity('Please enter a valid phone number.');
          phone.reportValidity();
          return;
        }
        if (form.dataset.staticMode === 'true') {
          e.preventDefault();
          const targetUrl = form.getAttribute('action') || './pages/thank-you/';
          window.location.href = targetUrl;
        }
      });
      form.querySelectorAll('input').forEach((inp) => {
        inp.addEventListener('input', () => inp.setCustomValidity(''));
      });
    });

    // ESC key closes open modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        document.querySelectorAll('.bb-modal.is-open').forEach((m) => m.classList.remove('is-open'));
        const frame = document.getElementById('bb-video-iframe');
        if (frame) frame.src = '';
        document.body.style.overflow = '';
      }
    });
  }

  /* ------------------------------------------------------------------------
     9. Back-to-Top & Case Study / Blog Filters
     ------------------------------------------------------------------------ */
  function initUtilities() {
    const backTop = document.getElementById('bb-back-top');
    if (backTop) {
      window.addEventListener(
        'scroll',
        () => {
          backTop.classList.toggle('is-visible', window.scrollY > 520);
        },
        { passive: true }
      );
      backTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
      });
    }

    // Filterable grids (Case studies, Clients, Careers, Blogs)
    document.querySelectorAll('[data-filter-group]').forEach((group) => {
      const buttons = group.querySelectorAll('[data-filter-btn]');
      const cards = group.querySelectorAll('[data-filter-item]');
      buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const cat = btn.dataset.filterBtn;
          buttons.forEach((b) => b.classList.toggle('is-active', b === btn));
          cards.forEach((card) => {
            const match = cat === 'all' || (card.dataset.category || '').toLowerCase().includes(cat.toLowerCase());
            card.style.display = match ? '' : 'none';
          });
        });
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initPreloader();
    initHeader();
    initGSAPAnimations();
    initCounters();
    initServiceTabs();
    initRoadmaps();
    initAccordions();
    initSliders();
    initModalsAndForms();
    initUtilities();
  });
})();
