(() => {
  "use strict";

  const qs = (s, p=document) => p.querySelector(s);
  const qsa = (s, p=document) => [...p.querySelectorAll(s)];

  // Footer year
  qs("#year").textContent = new Date().getFullYear();

  // Scroll progress + nav morph + parallax
  const progress = qs("#scrollProgress");
  const nav = qs("#navShell");
  const heroPhotos = qsa(".hero-photo[data-depth]");
  const reefBg = qs("#reefBg");
  const storyImage = qs(".story-media img");

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = `${max > 0 ? (y / max) * 100 : 0}%`;
    nav.classList.toggle("scrolled", y > 35);

    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (y < innerHeight * 1.4) {
        heroPhotos.forEach((el) => {
          const depth = Number(el.dataset.depth || 0);
          el.style.translate = `0 ${y * depth}px`;
        });
      }

      if (reefBg) {
        const rect = reefBg.parentElement.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < innerHeight) {
          reefBg.style.transform = `translateY(${(rect.top - innerHeight * .45) * -.035}px) scale(1.06)`;
        }
      }

      if (storyImage) {
        const rect = storyImage.parentElement.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < innerHeight) {
          storyImage.style.transform = `translateY(${(rect.top - innerHeight * .5) * -.035}px) scale(1.02)`;
        }
      }
    }
  }
  addEventListener("scroll", onScroll, { passive:true });
  onScroll();

  // Reveal on scroll
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold:.12, rootMargin:"0px 0px -30px" });
  qsa("[data-reveal]").forEach(el => revealObserver.observe(el));

  // Active nav link (scroll spy)
  const navLinks = qsa(".desktop-nav a");
  const sections = navLinks.map(a => qs(a.getAttribute("href"))).filter(Boolean);
  const spy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === `#${entry.target.id}`));
    });
  }, { rootMargin:"-35% 0px -55% 0px", threshold:0 });
  sections.forEach(s => spy.observe(s));

  // Mobile menu
  const menuBtn = qs("#menuBtn");
  const mobileMenu = qs("#mobileMenu");
  function setMenu(open) {
    mobileMenu.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("modal-open", open);
    const bars = qsa("span", menuBtn);
    if (bars.length === 3) {
      bars[0].style.transform = open ? "translateY(7px) rotate(45deg)" : "";
      bars[1].style.opacity = open ? "0" : "1";
      bars[2].style.transform = open ? "translateY(-7px) rotate(-45deg)" : "";
    }
  }
  menuBtn.addEventListener("click", () => setMenu(!mobileMenu.classList.contains("open")));
  qsa("a", mobileMenu).forEach(a => a.addEventListener("click", () => setMenu(false)));

  // Cursor glow
  const glow = qs("#cursorGlow");
  if (matchMedia("(pointer:fine)").matches) {
    addEventListener("pointermove", e => {
      glow.style.left = `${e.clientX}px`;
      glow.style.top = `${e.clientY}px`;
      glow.style.opacity = "1";
    });
    addEventListener("pointerleave", () => glow.style.opacity = "0");
  }

  // Magnetic buttons
  if (matchMedia("(pointer:fine)").matches) {
    qsa(".magnetic").forEach(btn => {
      btn.addEventListener("pointermove", e => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width/2);
        const y = e.clientY - (r.top + r.height/2);
        btn.style.transform = `translate(${x*.08}px,${y*.12}px)`;
      });
      btn.addEventListener("pointerleave", () => btn.style.transform = "");
    });
  }

  // 3D tilt cards
  if (matchMedia("(pointer:fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    qsa(".tilt-card").forEach(card => {
      card.addEventListener("pointermove", e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - .5;
        const py = (e.clientY - r.top) / r.height - .5;
        card.style.transform = `perspective(900px) rotateX(${py * -5}deg) rotateY(${px * 7}deg) translateY(-3px)`;
      });
      card.addEventListener("pointerleave", () => card.style.transform = "");
    });
  }

  // Water sparkle canvas
  const canvas = qs("#waterCanvas");
  const ctx = canvas.getContext("2d");
  let particles = [];
  function resizeCanvas() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(canvas.clientWidth * dpr);
    canvas.height = Math.round(canvas.clientHeight * dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    particles = Array.from({length: 55}, () => ({
      x: Math.random()*canvas.clientWidth,
      y: Math.random()*canvas.clientHeight,
      r: .4+Math.random()*1.5,
      a: .05+Math.random()*.22,
      s: .08+Math.random()*.22,
      drift:(Math.random()-.5)*.12
    }));
  }
  function drawWater() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    ctx.clearRect(0,0,canvas.clientWidth,canvas.clientHeight);
    for (const p of particles) {
      p.y -= p.s;
      p.x += p.drift;
      if (p.y < -5) { p.y = canvas.clientHeight+5; p.x = Math.random()*canvas.clientWidth; }
      ctx.beginPath();
      ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fillStyle = `rgba(160,241,255,${p.a})`;
      ctx.fill();
    }
    requestAnimationFrame(drawWater);
  }
  resizeCanvas();
  addEventListener("resize", resizeCanvas);
  drawWater();

  // Planner state
  const plannerModal = qs("#plannerModal");
  const plannerClose = qs("#plannerClose");
  const plannerButtons = qsa("#plannerOptions button");
  const summary = qs("#tripSummary");
  const dateInput = qs("#tripDate");
  const sizeInput = qs("#groupSize");
  const copyNote = qs("#copyNote");
  const selected = new Set();

  function openPlanner() {
    plannerModal.classList.add("open");
    plannerModal.setAttribute("aria-hidden","false");
    document.body.classList.add("modal-open");
  }
  function closePlanner() {
    plannerModal.classList.remove("open");
    plannerModal.setAttribute("aria-hidden","true");
    document.body.classList.remove("modal-open");
  }
  qsa("[data-open-planner]").forEach(btn => btn.addEventListener("click", () => {
    setMenu(false);
    openPlanner();
  }));
  plannerClose.addEventListener("click", closePlanner);
  plannerModal.addEventListener("click", e => { if (e.target === plannerModal) closePlanner(); });

  function syncPlannerButtons() {
    plannerButtons.forEach(btn => {
      const active = selected.has(btn.dataset.option);
      btn.classList.toggle("active", active);
    });
    qsa(".experience-card").forEach(card => {
      const t = card.dataset.tour;
      const comparable = t === "Snorkeling & Shark Stop" ? "Snorkeling & Sharks" :
                         t === "Catch & Cook Beach BBQ" ? "Catch & Cook / Beach BBQ" :
                         t === "Secret Beach by Boat" ? "Secret Beach" : t;
      card.classList.toggle("selected", selected.has(comparable));
      const add = qs(".card-add", card);
      if (add) add.textContent = selected.has(comparable) ? "✓ ADDED TO MY DAY" : "+ ADD TO MY DAY";
    });
  }

  function updateSummary() {
    const parts = [...selected];
    if (!parts.length) {
      summary.textContent = "Pick at least one experience above.";
      return;
    }
    let text = `I'm interested in: ${parts.join(", ")}.`;
    if (dateInput.value) text += ` Preferred date: ${dateInput.value}.`;
    if (sizeInput.value) text += ` Group size: ${sizeInput.value}.`;
    text += " We will be staying in/near San Pedro, Belize. Please let me know availability and pricing.";
    summary.textContent = text;
  }

  plannerButtons.forEach(btn => btn.addEventListener("click", () => {
    const item = btn.dataset.option;
    selected.has(item) ? selected.delete(item) : selected.add(item);
    syncPlannerButtons();
    updateSummary();
  }));

  dateInput.addEventListener("input", updateSummary);
  sizeInput.addEventListener("input", updateSummary);

  // Quick-add from tour cards
  qsa(".experience-card").forEach(card => {
    const add = qs(".card-add", card);
    add.addEventListener("click", e => {
      e.stopPropagation();
      let t = card.dataset.tour;
      if (t === "Snorkeling & Shark Stop") t = "Snorkeling & Sharks";
      if (t === "Catch & Cook Beach BBQ") t = "Catch & Cook / Beach BBQ";
      if (t === "Secret Beach by Boat") t = "Secret Beach";
      if (t === "Tarpon Feeding & Custom Stops") t = "Feed the Tarpons";
      selected.has(t) ? selected.delete(t) : selected.add(t);
      syncPlannerButtons();
      updateSummary();
    });
  });

  qsa("[data-tour-pick]").forEach(btn => btn.addEventListener("click", () => {
    let item = btn.dataset.tourPick;
    if (item === "Snorkeling & Shark Stop") item = "Snorkeling & Sharks";
    if (item === "Catch & Cook Beach BBQ") item = "Catch & Cook / Beach BBQ";
    selected.add(item);
    syncPlannerButtons();
    updateSummary();
    openPlanner();
  }));

  // Feature list quick-picks
  qsa("[data-tour-pick], .feature-list button").forEach(btn => {
    if (btn.dataset.tourPick) return;
    btn.addEventListener("click", () => {
      const text = btn.textContent.replace(/\d+/g,"").replace("+","").trim();
      const map = {
        "Deep sea / offshore fishing":"Deep Sea Fishing",
        "Reef & local fishing":"Reef Fishing",
        "Lobster & seasonal catch":"Lobster & Seasonal Catch",
        "Catch, cook & eat":"Catch & Cook / Beach BBQ"
      };
      selected.add(map[text] || text);
      syncPlannerButtons();
      updateSummary();
      openPlanner();
    });
  });

  qs("#copyPlan").addEventListener("click", async () => {
    updateSummary();
    const txt = summary.textContent;
    try {
      await navigator.clipboard.writeText(txt);
    } catch {
      const area = document.createElement("textarea");
      area.value = txt;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    copyNote.classList.add("show");
    setTimeout(() => copyNote.classList.remove("show"), 2800);
  });

  // Gallery data + lightbox
  const gallery = [
    ["images/lobster-fish-catch.webp","Fresh catch — lobster & fish"],
    ["images/offshore-big-catch.webp","Offshore fishing"],
    ["images/sharks-clear-water.webp","Clear water & marine life"],
    ["images/snorkeling-sharks.webp","Snorkeling the reef"],
    ["images/seafood-platter.webp","Fresh island seafood"],
    ["images/boat-seafood-cook.webp","Cooking the catch"],
    ["images/lobsters-dock.webp","Lobster catch"],
    ["images/barracuda-catch.webp","Big fishing day"],
    ["images/guest-fishing-catch.webp","Guest catch"],
    ["images/boat-shallow-water.webp","Boat day in Belize"],
    ["images/shark-snorkel.webp","Sharks below"],
    ["images/lobster-dinner.webp","Dinner after the adventure"]
  ];
  const grid = qs("#galleryGrid");
  gallery.forEach(([src,title],i) => {
    const item = document.createElement("button");
    item.className = "gallery-item";
    item.type = "button";
    item.innerHTML = `<img loading="lazy" src="${src}" alt="${title}">`;
    item.addEventListener("click", () => openLightbox(i));
    grid.appendChild(item);
  });

  const lightbox = qs("#lightbox");
  const lbImg = qs("#lightboxImage");
  const lbTitle = qs("#lightboxTitle");
  const lbCount = qs("#lightboxCount");
  let lbIndex = 0;
  function renderLightbox() {
    const [src,title] = gallery[lbIndex];
    lbImg.src = src;
    lbImg.alt = title;
    lbTitle.textContent = title;
    lbCount.textContent = `${String(lbIndex+1).padStart(2,"0")} / ${String(gallery.length).padStart(2,"0")}`;
  }
  function openLightbox(i) {
    lbIndex = i;
    renderLightbox();
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden","false");
    document.body.classList.add("modal-open");
  }
  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden","true");
    document.body.classList.remove("modal-open");
  }
  function moveLightbox(dir) {
    lbIndex = (lbIndex + dir + gallery.length) % gallery.length;
    lbImg.animate([{opacity:.2,transform:"scale(.985)"},{opacity:1,transform:"scale(1)"}],{duration:240,easing:"ease-out"});
    renderLightbox();
  }
  qs("#lightboxClose").addEventListener("click", closeLightbox);
  qs("#lightboxPrev").addEventListener("click", () => moveLightbox(-1));
  qs("#lightboxNext").addEventListener("click", () => moveLightbox(1));
  lightbox.addEventListener("click", e => { if (e.target === lightbox) closeLightbox(); });

  // Keyboard controls
  addEventListener("keydown", e => {
    if (e.key === "Escape") {
      if (lightbox.classList.contains("open")) closeLightbox();
      if (plannerModal.classList.contains("open")) closePlanner();
      if (mobileMenu.classList.contains("open")) setMenu(false);
    }
    if (lightbox.classList.contains("open") && e.key === "ArrowLeft") moveLightbox(-1);
    if (lightbox.classList.contains("open") && e.key === "ArrowRight") moveLightbox(1);
  });

  // Gentle horizontal drag for catch strip on touch/desktop
  const track = qs("#catchTrack");
  let dragging = false, startX = 0, startScroll = 0;
  if (track) {
    track.style.overflowX = "auto";
    track.style.scrollbarWidth = "none";
    track.addEventListener("pointerdown", e => {
      dragging = true;
      startX = e.clientX;
      startScroll = track.scrollLeft;
      track.setPointerCapture(e.pointerId);
    });
    track.addEventListener("pointermove", e => {
      if (!dragging) return;
      track.scrollLeft = startScroll - (e.clientX - startX);
    });
    track.addEventListener("pointerup", () => dragging = false);
    track.addEventListener("pointercancel", () => dragging = false);
  }
})();