/* ==========================================================================
   Rudhar Portfolio — Single-Page Configuration & Interactions
   All clicks stay right on index.html (smooth scroll, lightbox, copy toast).
   ========================================================================== */

const PORTFOLIO_CONFIG = {
  email: "rudharthakur74@gmail.com",
  github: "https://github.com/Rudhar01",
  // Optional: paste an unlisted YouTube / Loom / Vimeo / MP4 link to replace preview
  demoVideoUrl: ""
};

(function () {
  "use strict";

  const root = document.documentElement;

  /* ---------- 1. Theme Toggle (defaults to #0A0A0A black) ---------- */
  const savedTheme = localStorage.getItem("rudhar-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }

  const themeBtn = document.querySelector("[data-theme-toggle]");
  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") || "dark";
      const next = current === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("rudhar-theme", next);
    });
  }

  /* ---------- 2. Navbar Scroll & Mobile Menu ---------- */
  const nav = document.querySelector(".site-nav");
  if (nav) {
    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  const menuBtn = document.querySelector("[data-menu-toggle]");
  const navLinks = document.querySelector("[data-nav-links]");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const open = navLinks.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- 3. Toast & Copy Buttons (No Redirects) ---------- */
  let toastTimer = null;
  function showToast(message) {
    let toast = document.getElementById("portfolio-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "portfolio-toast";
      toast.className = "toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
  }

  async function copyText(value, label) {
    try {
      await navigator.clipboard.writeText(value);
      showToast(`Copied ${label}: ${value}`);
    } catch {
      showToast(`${label}: ${value}`);
    }
  }

  document.querySelectorAll("[data-copy-email]").forEach((btn) => {
    btn.addEventListener("click", () => copyText(PORTFOLIO_CONFIG.email, "email"));
  });

  document.querySelectorAll("[data-copy-github]").forEach((btn) => {
    btn.addEventListener("click", () => copyText(PORTFOLIO_CONFIG.github, "GitHub"));
  });

  /* ---------- 4. Scroll Reveal, Stagger Groups & Count-Up ---------- */
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealEls = document.querySelectorAll(".reveal, .stagger-group");

  function animateCount(el) {
    const target = Number(el.dataset.countTo);
    if (!Number.isFinite(target) || el.dataset.counted === "1") return;
    el.dataset.counted = "1";
    if (prefersReducedMotion || target <= 1) {
      el.textContent = String(target);
      return;
    }
    const duration = target > 50 ? 950 : 600;
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, (now - start) / duration);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(eased * target));
      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = String(target);
      }
    }
    requestAnimationFrame(tick);
  }

  if ("IntersectionObserver" in window && revealEls.length && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            entry.target.querySelectorAll("[data-count-to]").forEach(animateCount);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => {
      el.classList.add("is-visible");
      el.querySelectorAll("[data-count-to]").forEach((n) => {
        n.textContent = n.dataset.countTo;
      });
    });
  }

  /* ---------- 4b. Scroll Progress, Depth Parallax & Active Nav ---------- */
  const progressBar = document.querySelector(".scroll-progress");
  const avatarRing = document.querySelector(".hero-avatar-ring");
  const showcaseBand = document.querySelector(".showcase-band");
  const parallaxEls = Array.from(document.querySelectorAll("[data-parallax]"));
  const cardMediaEls = Array.from(document.querySelectorAll(".project-media-preview"));
  const sectionNavLinks = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
  const trackedSections = sectionNavLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  let ticking = false;
  function updateScrollEffects() {
    ticking = false;
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollRatio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

    if (progressBar && docHeight > 0) {
      progressBar.style.transform = `scaleX(${scrollRatio})`;
    }

    if (!prefersReducedMotion) {
      const vw = window.innerWidth;

      // Only shift hero avatar on side-by-side desktop layout (never push over stacked mobile text)
      if (avatarRing && scrollY < 700) {
        if (vw > 700 && scrollY > 4) {
          const offset = Math.round(scrollY * 0.08);
          avatarRing.style.transform = `translate3d(0, ${offset}px, 0)`;
        } else {
          avatarRing.style.transform = "";
        }
      }

      // Multi-layer background & foreground parallax
      const centered = scrollRatio - 0.5;
      parallaxEls.forEach((el) => {
        const speedY = parseFloat(el.dataset.parallax) || 0;
        const speedX = parseFloat(el.dataset.parallaxX) || 0;
        const rotSpeed = parseFloat(el.dataset.rotate) || 0;
        const baseRot = parseFloat(el.dataset.baseRotate) || 0;

        // Smooth bounded travel in px across full page scroll
        const y = (centered * speedY * 900).toFixed(1);
        const x = (centered * speedX * 700).toFixed(1);
        const deg = (baseRot + scrollY * rotSpeed).toFixed(1);

        el.style.transform =
          rotSpeed || baseRot
            ? `translate3d(${x}px, ${y}px, 0) rotate(${deg}deg)`
            : `translate3d(${x}px, ${y}px, 0)`;
      });

      // Subtle vertical float on project preview mockups (desktop 2-column only — never overlap stacked mobile buttons)
      cardMediaEls.forEach((media) => {
        if (vw <= 860) {
          media.style.transform = "";
          return;
        }
        const rect = media.getBoundingClientRect();
        if (rect.bottom > -40 && rect.top < window.innerHeight + 40) {
          const norm = (window.innerHeight * 0.5 - (rect.top + rect.height * 0.5)) / window.innerHeight;
          const shiftY = (norm * -22).toFixed(1);
          media.style.transform = `translate3d(0, ${shiftY}px, 0)`;
        }
      });

      if (showcaseBand) {
        const rect = showcaseBand.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) {
          const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
          const orbA = Math.round((progress - 0.5) * 60);
          const orbB = Math.round((0.5 - progress) * 50);
          showcaseBand.style.setProperty("--orb-a-y", `${orbA}px`);
          showcaseBand.style.setProperty("--orb-b-y", `${orbB}px`);
        }
      }
    }

    // Highlight active section in navbar
    if (trackedSections.length) {
      const marker = scrollY + window.innerHeight * 0.3;
      let activeId = "";
      trackedSections.forEach((sec) => {
        if (sec.offsetTop <= marker) activeId = sec.id;
      });
      sectionNavLinks.forEach((link) => {
        const hrefId = link.getAttribute("href").slice(1);
        link.classList.toggle("is-active", hrefId === activeId);
      });
    }
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScrollEffects);
      }
    },
    { passive: true }
  );
  window.addEventListener("resize", updateScrollEffects, { passive: true });
  updateScrollEffects();

  /* ---------- 5. Looping Card Thumbnail Video Fallback ---------- */
  document.querySelectorAll("video[data-loop-thumb]").forEach((vid) => {
    const slot = vid.closest(".media-slot");
    vid.addEventListener("loadeddata", () => {
      vid.hidden = false;
      if (slot) slot.classList.add("has-real");
      vid.play().catch(() => {});
    });
    vid.addEventListener("error", () => vid.remove());
  });

  /* ---------- 6. In-Page Demo Video Player ---------- */
  function toEmbedUrl(rawUrl) {
    const url = (rawUrl || "").trim();
    if (!url) return null;

    const ytMatch = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
    );
    if (ytMatch) {
      return {
        type: "iframe",
        src: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0&cc_load_policy=1`
      };
    }

    const loomMatch = url.match(/loom\.com\/(?:share|embed)\/([A-Za-z0-9]+)/);
    if (loomMatch) {
      return { type: "iframe", src: `https://www.loom.com/embed/${loomMatch[1]}` };
    }

    const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (vimeoMatch) {
      return { type: "iframe", src: `https://player.vimeo.com/video/${vimeoMatch[1]}` };
    }

    return { type: "video", src: url };
  }

  document.querySelectorAll("[data-video-player]").forEach((player) => {
    const videoEl = player.querySelector("video");
    const iframeEl = player.querySelector("iframe");
    const fallbackEl = player.querySelector("[data-video-fallback]");
    const hintEl = player.querySelector("[data-video-hint]");
    const statusLabel = player.querySelector("[data-video-status]");

    const parsedExternal = toEmbedUrl(PORTFOLIO_CONFIG.demoVideoUrl);

    function showFallback() {
      if (videoEl) videoEl.hidden = true;
      if (iframeEl) iframeEl.hidden = true;
      if (fallbackEl) fallbackEl.hidden = false;
      if (hintEl) hintEl.hidden = false;
      if (statusLabel) statusLabel.textContent = "Interactive walkthrough preview";
    }

    function showRealVideo() {
      if (fallbackEl) fallbackEl.hidden = true;
      if (hintEl) hintEl.hidden = true;
      if (statusLabel) statusLabel.textContent = "Demo recording";
    }

    if (parsedExternal && parsedExternal.type === "iframe" && iframeEl) {
      iframeEl.src = parsedExternal.src;
      iframeEl.hidden = false;
      if (videoEl) videoEl.hidden = true;
      showRealVideo();
    } else if (parsedExternal && parsedExternal.type === "video" && videoEl) {
      videoEl.src = parsedExternal.src;
      videoEl.hidden = false;
      if (iframeEl) iframeEl.hidden = true;
      videoEl.addEventListener("loadeddata", showRealVideo, { once: true });
      videoEl.addEventListener("error", showFallback, { once: true });
    } else if (videoEl) {
      const sources = videoEl.querySelectorAll("source");
      let failedSources = 0;

      videoEl.addEventListener("loadeddata", () => {
        videoEl.hidden = false;
        showRealVideo();
      });

      videoEl.addEventListener("error", showFallback);

      sources.forEach((source) => {
        source.addEventListener("error", () => {
          failedSources += 1;
          if (failedSources >= sources.length) showFallback();
        });
      });

      setTimeout(() => {
        if (videoEl.readyState === 0 && videoEl.networkState !== 2) showFallback();
      }, 900);
    }

    if (fallbackEl) {
      const chapterBtns = fallbackEl.querySelectorAll("[data-chapter-btn]");
      const titleEl = fallbackEl.querySelector("[data-vf-title]");
      const descEl = fallbackEl.querySelector("[data-vf-desc]");
      const labelEl = fallbackEl.querySelector("[data-vf-label]");
      const autoBtn = fallbackEl.querySelector("[data-vf-autoplay]");
      const visualPanels = fallbackEl.querySelectorAll("[data-vf-panel]");

      let activeIndex = 0;
      let autoplayTimer = null;

      function setChapter(index) {
        activeIndex = index;
        chapterBtns.forEach((btn, i) => btn.classList.toggle("is-active", i === index));
        const btn = chapterBtns[index];
        if (!btn) return;
        if (titleEl) titleEl.textContent = btn.dataset.title || "";
        if (descEl) descEl.textContent = btn.dataset.desc || "";
        if (labelEl) labelEl.textContent = btn.dataset.step || "";
        visualPanels.forEach((panel, i) => {
          panel.hidden = i !== index;
        });
      }

      chapterBtns.forEach((btn, index) => {
        btn.addEventListener("click", () => {
          setChapter(index);
          stopAutoplay();
        });
      });

      function stopAutoplay() {
        if (autoplayTimer) {
          clearInterval(autoplayTimer);
          autoplayTimer = null;
        }
        if (autoBtn) autoBtn.textContent = "Auto-play tour";
      }

      if (autoBtn && chapterBtns.length > 1) {
        autoBtn.addEventListener("click", () => {
          if (autoplayTimer) {
            stopAutoplay();
          } else {
            autoBtn.textContent = "Pause tour";
            autoplayTimer = setInterval(() => {
              setChapter((activeIndex + 1) % chapterBtns.length);
            }, 3400);
          }
        });
      }

      if (chapterBtns.length) setChapter(0);
    }
  });

  /* ---------- 7. In-Page Snapshot Lightbox ---------- */
  const triggers = Array.from(document.querySelectorAll("[data-lightbox-trigger]"));
  if (triggers.length) {
    const lightbox = document.createElement("div");
    lightbox.className = "lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", "App snapshot viewer");
    lightbox.innerHTML = `
      <div class="lightbox-dialog">
        <div class="lightbox-top">
          <span class="lightbox-counter" data-lb-counter>1 / 1</span>
          <div class="lightbox-controls">
            <button type="button" class="lightbox-btn" data-lb-prev aria-label="Previous snapshot">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            </button>
            <button type="button" class="lightbox-btn" data-lb-next aria-label="Next snapshot">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>
            </button>
            <button type="button" class="lightbox-btn" data-lb-close aria-label="Close snapshot viewer">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
            </button>
          </div>
        </div>
        <div class="lightbox-stage" data-lb-stage></div>
        <div class="lightbox-caption">
          <h4 data-lb-title></h4>
          <p data-lb-desc></p>
        </div>
      </div>
    `;
    document.body.appendChild(lightbox);

    const stageEl = lightbox.querySelector("[data-lb-stage]");
    const counterEl = lightbox.querySelector("[data-lb-counter]");
    const titleEl = lightbox.querySelector("[data-lb-title]");
    const descEl = lightbox.querySelector("[data-lb-desc]");
    const prevBtn = lightbox.querySelector("[data-lb-prev]");
    const nextBtn = lightbox.querySelector("[data-lb-next]");
    const closeBtn = lightbox.querySelector("[data-lb-close]");

    let activeGroup = triggers;
    let currentIdx = 0;
    let lastFocused = null;

    function renderSlide(idx) {
      currentIdx = (idx + activeGroup.length) % activeGroup.length;
      const trigger = activeGroup[currentIdx];
      const slot = trigger.querySelector(".media-slot");
      const realImg = slot ? slot.querySelector("img.real-media") : null;

      stageEl.innerHTML = "";
      if (slot && slot.classList.contains("has-real") && realImg) {
        const cloneImg = document.createElement("img");
        cloneImg.src = realImg.src;
        cloneImg.alt = realImg.alt || trigger.dataset.title || "App screenshot";
        stageEl.appendChild(cloneImg);
      } else if (slot) {
        const mockup = slot.querySelector(".mockup-fallback");
        if (mockup) stageEl.appendChild(mockup.cloneNode(true));
      }

      counterEl.textContent = `${currentIdx + 1} / ${activeGroup.length}`;
      titleEl.textContent = trigger.dataset.title || "";
      descEl.textContent = trigger.dataset.desc || "";
    }

    function openLightbox(trigger) {
      // Keep prev/next scoped to the same modal gallery when opened from a modal
      const scopeContainer = trigger.closest(".modal-snap-grid") || trigger.closest(".detail-modal");
      if (scopeContainer) {
        activeGroup = Array.from(scopeContainer.querySelectorAll("[data-lightbox-trigger]"));
      } else {
        activeGroup = triggers.filter((t) => !t.closest(".detail-modal"));
        if (!activeGroup.length) activeGroup = triggers;
      }
      const idx = Math.max(0, activeGroup.indexOf(trigger));
      lastFocused = trigger;
      renderSlide(idx);
      lightbox.classList.add("is-open");
      document.body.style.overflow = "hidden";
      closeBtn.focus();
    }

    function closeLightbox() {
      lightbox.classList.remove("is-open");
      document.body.style.overflow = "";
      if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
    }

    triggers.forEach((trigger) => {
      trigger.addEventListener("click", () => openLightbox(trigger));
    });

    prevBtn.addEventListener("click", () => renderSlide(currentIdx - 1));
    nextBtn.addEventListener("click", () => renderSlide(currentIdx + 1));
    closeBtn.addEventListener("click", closeLightbox);

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") renderSlide(currentIdx - 1);
      if (e.key === "ArrowRight") renderSlide(currentIdx + 1);
    });
  }

  /* ---------- 8. Project Details Modals ---------- */
  const openModalBtns = document.querySelectorAll("[data-open-modal]");
  if (openModalBtns.length) {
    let activeModal = null;
    let modalOpener = null;

    function openModal(modal, opener) {
      if (!modal) return;
      activeModal = modal;
      modalOpener = opener || null;
      modal.hidden = false;
      requestAnimationFrame(() => modal.classList.add("is-open"));
      document.body.style.overflow = "hidden";
      const closeBtn = modal.querySelector("[data-close-modal]");
      if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
      if (!activeModal) return;
      const closing = activeModal;
      activeModal = null;
      closing.classList.remove("is-open");
      setTimeout(() => {
        closing.hidden = true;
      }, 220);
      const lbOpen = document.querySelector(".lightbox.is-open");
      if (!lbOpen) document.body.style.overflow = "";
      if (modalOpener && typeof modalOpener.focus === "function") modalOpener.focus();
    }

    openModalBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = document.getElementById(btn.dataset.openModal);
        openModal(target, btn);
      });
    });

    document.querySelectorAll(".detail-modal").forEach((modal) => {
      modal.querySelectorAll("[data-close-modal]").forEach((btn) => {
        btn.addEventListener("click", closeModal);
      });
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape" || !activeModal) return;
      // If lightbox is open above the modal, let lightbox close first
      if (document.querySelector(".lightbox.is-open")) return;
      closeModal();
    });
  }
})();
