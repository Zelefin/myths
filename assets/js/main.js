const MOBILE_BREAKPOINT = 820;

const activateCurrentNav = () => {
  const pageId = document.body.dataset.page;
  if (!pageId) return;
  const link = document.querySelector(`.nav-links a[data-page="${pageId}"]`);
  if (link) {
    link.setAttribute("aria-current", "page");
  }
};

document.addEventListener("mousemove", (event) => {
  const magnetic = document.querySelectorAll("[data-glare]");
  if (!magnetic.length) return;
  const { innerWidth, innerHeight } = window;
  const normalizedX = (event.clientX / innerWidth - 0.5) * 2;
  const normalizedY = (event.clientY / innerHeight - 0.5) * 2;

  magnetic.forEach((element) => {
    const intensity = Number(element.dataset.glare) || 16;
    const rotateX = normalizedY * -intensity;
    const rotateY = normalizedX * intensity;
    element.style.setProperty("--glare-x", `${rotateX.toFixed(2)}deg`);
    element.style.setProperty("--glare-y", `${rotateY.toFixed(2)}deg`);
    element.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });
});

document.addEventListener("mouseleave", () => {
  document.querySelectorAll("[data-glare]").forEach((element) => {
    element.style.transform = "";
  });
});

const oracleForm = () => {
  const textarea = document.querySelector("[data-oracle-input]");
  const output = document.querySelector("[data-oracle-output]");
  const trigger = document.querySelector("[data-oracle-trigger]");

  if (!textarea || !output || !trigger) return;

  const prophecies = [
    "Геліос освітлює твій шлях — відповідь є ТАК.",
    "Посейдон здіймає хвилі проти тебе — відповідь НІ.",
    "Афіна шепоче: рішення ще приховане, можливо.",
    "Гермес каже: рухайся швидко — і так буде з тобою.",
    "Аполлон зупиняє струни ліри — нині це ні.",
    "Гера нагадує: лише вірність відкриє двері — так.",
    "Деметра мовчить, земля спочиває — відповідь невизначена.",
    "Артеміда вказує стрілою на ціль — так, але не без зусиль.",
    "Гефест гасить вогонь кузні — ні, час ще не настав.",
    "Арес сміється у бою — так, якщо матимеш відвагу.",
    "Афродіта відвертає погляд — ні, серце не готове.",
    "Діоніс підносить келих — можливо, якщо приймеш ризик.",
    "Аїд зберігає тишу — майбутнє закрите від смертних очей.",
    "Немезіда зважує твої дії — все залежить від балансу.",
    "Мойри прядуть нитку поволі — відповідь ще не визначена.",
  ];

  const revealProphecy = () => {
    const question = textarea.value.trim();
    if (!question) {
      output.innerHTML =
        '<span class="badge">Оракул</span><p>Постав питання — і боги дадуть відповідь.</p>';
      return;
    }
    const omen = prophecies[Math.floor(Math.random() * prophecies.length)];
    output.innerHTML = `<span class="badge">Знамення відкрито</span><p>${omen}</p>`;
  };

  trigger.addEventListener("click", (event) => {
    event.preventDefault();
    revealProphecy();
  });

  textarea.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      revealProphecy();
    }
  });
};

const registerParallax = () => {
  const targets = document.querySelectorAll("[data-parallax]");
  if (!targets.length) return;

  const handleScroll = () => {
    const scrollY = window.scrollY;
    targets.forEach((el) => {
      const intensity = Number(el.dataset.parallax) || 0.3;
      el.style.transform = `translateY(${scrollY * intensity * -0.25}px)`;
    });
  };

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );
  let active = false;

  const disableParallax = () => {
    if (!active) return;
    window.removeEventListener("scroll", handleScroll);
    targets.forEach((el) => {
      el.style.transform = "";
    });
    active = false;
  };

  const evaluate = () => {
    if (
      prefersReducedMotion.matches ||
      window.innerWidth <= MOBILE_BREAKPOINT
    ) {
      disableParallax();
      return;
    }

    if (!active) {
      window.addEventListener("scroll", handleScroll, { passive: true });
      active = true;
      handleScroll();
    }
  };

  evaluate();

  window.addEventListener("resize", evaluate);

  if (typeof prefersReducedMotion.addEventListener === "function") {
    prefersReducedMotion.addEventListener("change", evaluate);
  } else if (typeof prefersReducedMotion.addListener === "function") {
    prefersReducedMotion.addListener(evaluate);
  }
};

const registerMobileNav = () => {
  const navs = Array.from(document.querySelectorAll("[data-nav]"));
  if (!navs.length) return;

  const controllers = navs
    .map((nav) => {
      const toggle = nav.querySelector("[data-nav-toggle]");
      const panel = nav.querySelector("[data-nav-panel]");
      if (!toggle || !panel) return null;

      const syncPanelAria = (open) => {
        if (window.innerWidth > MOBILE_BREAKPOINT) {
          panel.removeAttribute("aria-hidden");
          return;
        }
        panel.setAttribute("aria-hidden", String(!open));
      };

      const setState = (open) => {
        toggle.setAttribute("aria-expanded", String(open));
        if (open) {
          nav.setAttribute("data-menu-open", "true");
        } else {
          nav.removeAttribute("data-menu-open");
        }
        syncPanelAria(open);
      };

      setState(false);

      toggle.addEventListener("click", () => {
        const isOpen = toggle.getAttribute("aria-expanded") === "true";
        setState(!isOpen);
      });

      panel.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setState(false));
      });

      return { nav, toggle, setState };
    })
    .filter(Boolean);

  if (!controllers.length) return;

  const closeAll = () => {
    controllers.forEach(({ setState }) => setState(false));
  };

  window.addEventListener("resize", () => {
    const isDesktop = window.innerWidth > MOBILE_BREAKPOINT;
    controllers.forEach(({ toggle, setState }) => {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      if (isDesktop && isOpen) {
        setState(false);
        return;
      }
      setState(isOpen);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeAll();
    }
  });

  document.addEventListener("click", (event) => {
    controllers.forEach(({ nav, toggle, setState }) => {
      if (toggle.getAttribute("aria-expanded") !== "true") return;
      if (!nav.contains(event.target)) {
        setState(false);
      }
    });
  });
};

document.addEventListener("DOMContentLoaded", () => {
  activateCurrentNav();
  oracleForm();
  registerParallax();
  registerMobileNav();
});
