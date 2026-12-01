/* ============================================================
   Site de Boas-Vindas • ETEC Sebrae — interatividade
   ============================================================ */
(function () {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------------- Abas ---------------- */
  const nav = document.querySelector(".tabs");
  const tabs = Array.from(document.querySelectorAll(".tab"));
  const panels = Array.from(document.querySelectorAll(".tab-panel"));
  const indicator = document.querySelector(".tab-indicator");
  const TAB_IDS = ["boas-vindas", "texto", "ia"];

  function moveIndicator() {
    const active = nav.querySelector(".tab.active");
    if (!active || !indicator) return;
    indicator.style.width = active.offsetWidth + "px";
    indicator.style.transform = "translateX(" + active.offsetLeft + "px)";
  }

  /* ---------------- Revelar elementos ---------------- */
  function checkReveals(scope) {
    const root = scope || document;
    const els = root.querySelectorAll(".reveal:not(.visible)");
    let i = 0;
    els.forEach(function (el) {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight - 60 && r.bottom > 0 && r.height > 0) {
        if (!prefersReduced) {
          el.style.animationDelay = Math.min(i, 8) * 70 + "ms";
          i++;
        }
        el.classList.add("visible");
      }
    });
  }

  // Após a animação de entrada, libera o transform para o efeito tilt
  document.addEventListener("animationend", function (e) {
    const t = e.target;
    if (t && t.classList && t.classList.contains("reveal")) {
      t.classList.add("revealed");
      t.style.animationDelay = "";
    }
  });

  function resetRevealsIn(panel) {
    panel.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.remove("visible", "revealed");
      el.style.animationDelay = "";
    });
  }

  function switchTab(name, opts) {
    const scrollToTop = !opts || opts.scroll !== false;
    tabs.forEach(function (t) {
      const on = t.dataset.tab === name;
      t.classList.toggle("active", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
    });
    panels.forEach(function (p) {
      const on = p.id === "panel-" + name;
      p.classList.toggle("active", on);
      if (on) {
        resetRevealsIn(p);
        requestAnimationFrame(function () { checkReveals(p); });
      }
    });
    moveIndicator();
    if (scrollToTop) {
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    }
  }

  tabs.forEach(function (t) {
    t.addEventListener("click", function () { switchTab(t.dataset.tab); });
  });

  // Navegação por teclado (setas) entre as abas
  nav.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const idx = tabs.findIndex(function (t) { return t.classList.contains("active"); });
    const next = e.key === "ArrowRight"
      ? (idx + 1) % tabs.length
      : (idx - 1 + tabs.length) % tabs.length;
    tabs[next].focus();
    switchTab(tabs[next].dataset.tab);
  });

  /* ---------------- Botões "ir para" ---------------- */
  document.querySelectorAll("[data-goto]").forEach(function (el) {
    function go() {
      const target = el.dataset.goto;
      if (TAB_IDS.indexOf(target) !== -1) {
        switchTab(target);
      } else if (target === "rodape-info") {
        const footer = document.getElementById("rodape-info");
        if (footer) footer.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
      }
    }
    el.addEventListener("click", go);
    if (el.getAttribute("role") === "button") {
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); }
      });
    }
  });

  /* ---------------- Navegação interna (2 temas da aba 2) ---------------- */
  document.querySelectorAll(".theme-chip").forEach(function (chip) {
    chip.addEventListener("click", function () {
      const el = document.getElementById(chip.dataset.theme);
      if (el) el.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
    });
  });

  /* ---------------- Barra de progresso + reveal no scroll ---------------- */
  const progress = document.getElementById("progress-bar");
  let ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      if (progress) {
        progress.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
      }
      checkReveals(document);
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------------- Efeito tilt nos cartões ---------------- */
  if (finePointer && !prefersReduced) {
    document.querySelectorAll(".tilt").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          "translateY(-6px) rotateX(" + (-py * 6).toFixed(2) + "deg) rotateY(" + (px * 8).toFixed(2) + "deg)";
      });
      card.addEventListener("mouseleave", function () {
        card.style.transform = "";
      });
    });
  }

  /* ---------------- Parallax nas formas de fundo ---------------- */
  const shapes = document.querySelectorAll(".bg-shapes .shape");
  if (shapes.length && !prefersReduced) {
    window.addEventListener("mousemove", function (e) {
      const cx = e.clientX / window.innerWidth - 0.5;
      const cy = e.clientY / window.innerHeight - 0.5;
      shapes.forEach(function (s, i) {
        const f = ((i % 3) + 1) * 9;
        s.style.transform = "translate(" + (-cx * f).toFixed(1) + "px," + (-cy * f).toFixed(1) + "px)";
      });
    }, { passive: true });
  }

  /* ---------------- Título digitado (efeito máquina de escrever) ---------------- */
  const typed = document.getElementById("typed");
  if (typed) {
    const phrases = ["Bem-vindo(a)! 🎓", "Seja muito feliz! ✨", "Vamos começar? 🚀"];
    if (prefersReduced) {
      typed.textContent = phrases[0];
    } else {
      let pi = 0, ci = 0, deleting = false;
      (function tick() {
        const p = phrases[pi];
        typed.textContent = p.slice(0, ci);
        let delay = deleting ? 42 : 82;
        if (!deleting && ci === p.length) { delay = 1900; deleting = true; }
        else if (deleting && ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; delay = 420; }
        ci += deleting ? -1 : 1;
        setTimeout(tick, delay);
      })();
    }
  }

  /* ---------------- Dicas: cartões que giram ---------------- */
  document.querySelectorAll(".tip").forEach(function (tip) {
    tip.addEventListener("click", function () {
      const flipped = tip.classList.toggle("flipped");
      tip.setAttribute("aria-expanded", flipped ? "true" : "false");
    });
  });

  /* ---------------- Confete ---------------- */
  const CONFETTI_COLORS = ["#4f46e5", "#7c3aed", "#0d9488", "#f59e0b", "#fb7185", "#38bdf8"];

  function confettiBurst(x, y) {
    if (prefersReduced) return;
    const n = 36;
    for (let i = 0; i < n; i++) {
      const c = document.createElement("span");
      c.className = "confetti";
      const size = 6 + Math.random() * 8;
      c.style.left = x + "px";
      c.style.top = y + "px";
      c.style.width = size + "px";
      c.style.height = size * 0.45 + "px";
      c.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      document.body.appendChild(c);

      const ang = Math.random() * Math.PI * 2;
      const vel = 130 + Math.random() * 280;
      const dx = Math.cos(ang) * vel;
      const dy = Math.sin(ang) * vel - 200;
      const rot = Math.random() * 720 - 360;

      const anim = c.animate(
        [
          { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
          { transform: "translate(" + dx + "px," + (dy + 460) + "px) rotate(" + rot + "deg)", opacity: 0 }
        ],
        { duration: 1250 + Math.random() * 900, easing: "cubic-bezier(.2,.6,.3,1)" }
      );
      anim.onfinish = function () { c.remove(); };
    }
  }

  function burstFrom(el) {
    const r = el.getBoundingClientRect();
    confettiBurst(r.left + r.width / 2, r.top + r.height / 2);
  }

  const celebrate = document.getElementById("btn-celebrar");
  if (celebrate) {
    celebrate.addEventListener("click", function () { burstFrom(celebrate); });
  }

  // Easter egg: clicar no logo do cabeçalho solta confete 🎉
  const logo = document.getElementById("logo");
  if (logo) {
    logo.addEventListener("click", function () { burstFrom(logo); });
  }

  /* ---------------- Inicialização ---------------- */
  function init() {
    moveIndicator();
    checkReveals(document);
    onScroll();
  }

  window.addEventListener("resize", moveIndicator);
  window.addEventListener("load", function () {
    moveIndicator();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(moveIndicator);
    }
  });

  init();
})();