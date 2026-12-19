const menuToggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");

if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });

  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// Load privacy-first analytics on public pages that share the main navigation.
if (nav) {
  const homeLink = nav.querySelector('a[href="./"], a[href="../"]');
  if (homeLink && !document.querySelector('script[data-paws-analytics]')) {
    const analyticsScript = document.createElement("script");
    analyticsScript.src = new URL("site-analytics.js", homeLink.href).href;
    analyticsScript.defer = true;
    analyticsScript.dataset.pawsAnalytics = "true";
    document.head.appendChild(analyticsScript);
  }
}

// Add the dedicated About page to shared navigation on every page.
if (nav) {
  const homeLink = nav.querySelector('a[href="./"], a[href="../"]');
  if (homeLink && !nav.querySelector('a[href$="about/"]')) {
    const aboutLink = document.createElement("a");
    aboutLink.href = new URL("about/", homeLink.href).href;
    aboutLink.textContent = "About";
    aboutLink.addEventListener("click", () => { nav.classList.remove("open"); menuToggle?.setAttribute("aria-expanded", "false"); });
    homeLink.insertAdjacentElement("afterend", aboutLink);
  }
}

// Add the kitten matcher to shared navigation on every page.
if (nav) {
  const homeLink = nav.querySelector('a[href="./"], a[href="../"]');
  const alreadyAdded = nav.querySelector('a[href$="find-your-match/"]');
  if (homeLink && !alreadyAdded) {
    const matchLink = document.createElement("a");
    matchLink.href = new URL("find-your-match/", homeLink.href).href;
    matchLink.textContent = "Find Your Match";
    matchLink.addEventListener("click", () => { nav.classList.remove("open"); menuToggle?.setAttribute("aria-expanded", "false"); });
    nav.appendChild(matchLink);
  }
}


// Load the compact kitten-question paw button on every page.
if (nav && !document.querySelector('script[data-paws-question-helper]')) {
  const homeLink = nav.querySelector('a[href="./"], a[href="../"]');
  if (homeLink) {
    const helperScript = document.createElement("script");
    helperScript.src = new URL("faq-guide.js?v=20261124-paw-helper1", homeLink.href).href;
    helperScript.defer = true;
    helperScript.dataset.pawsQuestionHelper = "true";
    document.body.appendChild(helperScript);
    if (!document.querySelector('link[data-paws-question-helper-style]')) {
      const helperStyle = document.createElement("link");
      helperStyle.rel = "stylesheet";
      helperStyle.href = new URL("faq-guide.css?v=20261124-paw-helper1", homeLink.href).href;
      helperStyle.dataset.pawsQuestionHelperStyle = "true";
      document.head.appendChild(helperStyle);
    }
  }
}

// Gentle, accessible motion shared across public pages.
(() => {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced || !("IntersectionObserver" in window)) return;
  const targets = document.querySelectorAll("main section, .page-intro, .all-litters__group, .event-card, .contact-card, .about-grid");
  targets.forEach((item, index) => {
    if (item.closest(".hero") || item.classList.contains("hero")) return;
    item.classList.add("paws-reveal");
    item.style.setProperty("--paws-reveal-delay", Math.min(index % 4, 3) * 65 + "ms");
  });
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -35px 0px" });
  targets.forEach(item => { if (item.classList.contains("paws-reveal")) observer.observe(item); });
})();
