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

// Build the shared, grouped navigation on every public page.
if (nav) {
  const originalLinks = Array.from(nav.querySelectorAll('a'));
  const findLink = test => originalLinks.find(test);
  const home = findLink(a => a.textContent.trim() === 'Home');
  const base = home ? new URL(home.getAttribute('href'), window.location.href) : new URL('./', window.location.href);
  const makeLink = (label, href) => { const a = document.createElement('a'); a.href = new URL(href, base).href; a.textContent = label; return a; };
  const findHref = pattern => findLink(a => pattern.test(a.getAttribute('href') || ''))?.getAttribute('href');
  const group = (label, entries, cls) => {
    const d = document.createElement('details'); d.className = 'nav-group ' + cls;
    const summary = document.createElement('summary'); summary.textContent = label; d.appendChild(summary);
    const panel = document.createElement('div'); panel.className = 'nav-group__panel';
    entries.forEach(([text, href]) => panel.appendChild(makeLink(text, href))); d.appendChild(panel);
    d.addEventListener('toggle', () => { if (d.open) nav.querySelectorAll('.nav-group[open]').forEach(other => { if (other !== d) other.open = false; }); });
    return d;
  };
  nav.replaceChildren(
    makeLink('Home', './'),
    group('Kittens', [['Current Fosters', findHref(/all-kittens/) || 'all-kittens/'], ['Adoptable Kittens', findHref(/available-kittens/) || 'available-kittens/'], ['Foster Alumni', findHref(/foster-alumni/) || 'foster-alumni/'], ['Find Your Match', findHref(/find-your-match/) || 'find-your-match/']], 'nav-group--kittens'),
    group('Adoption Info', [['How to Adopt', findHref(/how-to-adopt/) || 'how-to-adopt/'], ['Events', findHref(/events/) || 'events/'], ['FAQ', findHref(/faq/) || 'faq/']], 'nav-group--info'),
    makeLink('About', 'about/'),
    makeLink('Contact', findHref(/#contact/) || './#contact')
  );
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { nav.querySelectorAll('.nav-group').forEach(d => { d.open = false; }); nav.classList.remove('open'); menuToggle?.setAttribute('aria-expanded', 'false'); }));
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
