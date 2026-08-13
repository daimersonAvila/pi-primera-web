/* =====================================================================
   script.js
   Módulos:
     1. Saludo dinámico + "periodo del día" (sincroniza el aura del hero)
     2. Tema claro / oscuro con memoria en localStorage
     3. Año actual en el footer
     4. Barra de progreso de scroll
     5. Animación de aparición de secciones al hacer scroll
     6. Botón "volver arriba" con scroll suave
     7. Enlaces externos (GitHub, LinkedIn) se abren en pestaña nueva
   ===================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  setDynamicGreeting();
  setCurrentYear();
  initThemeToggle();
  initScrollProgress();
  initScrollReveal();
  initBackToTop();
  initExternalLinks();
});

/* ---------------------------------------------------------------------
   1. SALUDO DINÁMICO + PERIODO DEL DÍA
   Además de cambiar el texto, marca <html data-period="..."> para que
   el CSS pueda teñir el aura del hero con un color distinto según la
   franja horaria (dawn / day / dusk / night).
   --------------------------------------------------------------------- */
function setDynamicGreeting() {
  const textEl = document.getElementById("greeting-text");
  const hour = new Date().getHours();

  let period, text;

  if (hour >= 5 && hour < 8) {
    period = "dawn";
    text = "Amanece por aquí";
  } else if (hour >= 8 && hour < 18) {
    period = "day";
    text = "Buenos días";
  } else if (hour >= 18 && hour < 21) {
    period = "dusk";
    text = "Buenas tardes";
  } else {
    period = "night";
    text = "Buenas noches";
  }

  // Ajuste fino: entre 12 y 18 el saludo correcto es "Buenas tardes"
  if (hour >= 12 && hour < 18) {
    text = "Buenas tardes";
  }

  document.documentElement.setAttribute("data-period", period);
  if (textEl) textEl.textContent = text;
}

/* ---------------------------------------------------------------------
   2. TEMA CLARO / OSCURO
   Prioridad: preferencia guardada > preferencia del sistema > claro.
   --------------------------------------------------------------------- */
function initThemeToggle() {
  const STORAGE_KEY = "preferred-theme";
  const root = document.documentElement;
  const toggleBtn = document.getElementById("theme-toggle");

  const saved = localStorage.getItem(STORAGE_KEY);
  const systemPrefersDark = window.matchMedia(
    "(prefers-color-scheme: dark)",
  ).matches;
  applyTheme(saved || (systemPrefersDark ? "dark" : "light"));

  toggleBtn?.addEventListener("click", () => {
    const isDark = root.getAttribute("data-theme") === "dark";
    const next = isDark ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem(STORAGE_KEY, next);
  });

  function applyTheme(theme) {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
      toggleBtn?.setAttribute("aria-label", "Cambiar a tema claro");
    } else {
      root.removeAttribute("data-theme");
      toggleBtn?.setAttribute("aria-label", "Cambiar a tema oscuro");
    }
  }
}

/* ---------------------------------------------------------------------
   3. AÑO ACTUAL EN EL FOOTER
   --------------------------------------------------------------------- */
function setCurrentYear() {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/* ---------------------------------------------------------------------
   4. BARRA DE PROGRESO DE SCROLL
   --------------------------------------------------------------------- */
function initScrollProgress() {
  const bar = document.getElementById("progress-bar");
  if (!bar) return;

  const update = () => {
    const scrollTop = window.scrollY;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = `${progress}%`;
  };

  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
}

/* ---------------------------------------------------------------------
   5. APARICIÓN DE SECCIONES AL HACER SCROLL
   Usa IntersectionObserver: mejor rendimiento que escuchar el evento
   scroll manualmente para calcular posiciones.
   --------------------------------------------------------------------- */
function initScrollReveal() {
  const targets = document.querySelectorAll(".reveal");
  if (!targets.length) return;

  // Si el usuario prefiere menos movimiento, mostrar todo de inmediato
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
  );

  targets.forEach((el) => observer.observe(el));
}

/* ---------------------------------------------------------------------
   6. BOTÓN "VOLVER ARRIBA"
   Aparece tras bajar una pantalla completa; hace scroll suave al tope.
   --------------------------------------------------------------------- */
function initBackToTop() {
  const btn = document.getElementById("back-to-top");
  if (!btn) return;

  const toggleVisibility = () => {
    btn.classList.toggle(
      "is-visible",
      window.scrollY > window.innerHeight * 0.6,
    );
  };

  toggleVisibility();
  window.addEventListener("scroll", toggleVisibility, { passive: true });

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* ---------------------------------------------------------------------
   7. ENLACES EXTERNOS EN PESTAÑA NUEVA
   La tarjeta de GitHub y los enlaces de contacto ya incluyen
   target="_blank" en el HTML; este bloque es un refuerzo automático
   por si se añaden más enlaces externos (a github.com, linkedin.com,
   etc.) sin marcarlos manualmente.
   --------------------------------------------------------------------- */
function initExternalLinks() {
  const links = document.querySelectorAll('a[href^="http"]');
  links.forEach((link) => {
    if (!link.hasAttribute("target")) {
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
    }
  });
}
