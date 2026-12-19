// ==========================================
// FOSTER PHOTO CAROUSEL — EDIT HERE
// Add or remove your own photo filenames from assets/hero.
// Example: "photo1.jpg"
// ==========================================
const FOSTER_CAROUSEL_PHOTOS = [
  "foster-01.png",
  "foster-02.png",
  "foster-03.png",
  "foster-04.png",
  "foster-05.png",
  "foster-06.png",
  "foster-07.png",
  "foster-08.png",
  "foster-09.png",
  "foster-10.png",
  "foster-11.png",
  "foster-12.png",
  "foster-13.png",
  "foster-14.png",
  "foster-15.png",
  "foster-16.png",
  "foster-17.png",
  "foster-18.png",
  "foster-19.png",
  "foster-20.png",
  "foster-21.png",
  "foster-22.png",
  "foster-23.png"
];
window.PAWS_FOSTER_CAROUSEL_PHOTOS = FOSTER_CAROUSEL_PHOTOS;

// ==========================================
// ABOUT STORY — EDIT HERE
// Keep the story paragraphs together in this object.
// ==========================================
const ABOUT_STORY = {
  sections: [
    {
      heading: "The People Behind Paws & Purrs",
      paragraphs: [
        "Paws & Purr Fosters is a family-supported fostering effort built around our shared love for caring for kittens. My brother primarily looks after our younger kittens, while I focus on social media and caring for our older kittens. We each bring something different to the experience, but we're both dedicated to giving every kitten a loving home while they wait for their forever family.",
        "We officially began fostering on February 29, 2024, with No Paws Left Behind Kitty Rescue. Kittens are placed in our home through the rescue, which we're incredibly grateful for. The rescue provides support throughout the fostering and adoption process, including medical care, supplies, and handling adoptions. Our role is to provide each kitten with a loving foster home, get to know their individual personality, and help prospective adopters learn more about finding the right match for their home."
      ]
    },
    {
      heading: "The story behind our logo",
      paragraphs: [
        "Before officially becoming a foster home, we unexpectedly took in and raised a little kitten named Figaro, whom we affectionately called Fig. Sadly, he unexpectedly passed away in 2020. Although our time with him was short, raising Fig showed us just how special and rewarding caring for a kitten could be.",
        "Fig left a lasting impact on our lives and inspired us to begin fostering. Paws & Purr Fosters is one way we continue to honor his memory and the love he brought into our home."
      ]
    },
    {
      heading: "A little about our foster care",
      paragraphs: [
        "We are now caring for litter number {{currentLitter}} and have welcomed {{kittenCount}} kittens into our home so far. Each kitten receives individualized care, affection, socialization, playtime, and positive experiences that help them build confidence while they wait for their forever homes.",
        "We also introduce our kittens to harnesses during their time in our care. Every kitten progresses at their own pace, and the amount of time they spend with us can make a difference in how comfortable they become. Harness training gives them opportunities to build confidence and become familiar with new experiences, from safe outings to trips to the veterinarian.",
        "We take pride in giving every kitten the time, patience, and care they deserve. We're grateful to be part of their journey and look forward to welcoming many more little personalities into our home."
      ]
    }
  ]
};

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function getFosterHistoryTotals() {
  const currentKittens = window.PAWS_KITTENS;
  const alumniKittens = window.PAWS_FOSTER_ALUMNI;
  if (!Array.isArray(currentKittens) || !Array.isArray(alumniKittens)) {
    console.error("Foster history counts could not be calculated because kitten records are missing.");
    return null;
  }

  const kittensById = new Map();
  let currentLitter = 0;
  for (const kitten of [...currentKittens, ...alumniKittens]) {
    const litterNumber = Number(kitten.litterNumber ?? kitten.fosterLitter);
    if (typeof kitten.id !== "string" || !kitten.id.trim() || !Number.isInteger(litterNumber) || litterNumber < 1) {
      console.error("Foster history counts could not be calculated because a kitten record is missing its ID or litter number.");
      return null;
    }
    currentLitter = Math.max(currentLitter, litterNumber);
    kittensById.set(kitten.id, kitten);
  }

  if (!kittensById.size || !currentLitter) {
    console.error("Foster history counts could not be calculated because kitten IDs or litter numbers are missing.");
    return null;
  }

  const litterSuffix = currentLitter % 100 >= 11 && currentLitter % 100 <= 13
    ? "th"
    : ({ 1: "st", 2: "nd", 3: "rd" }[currentLitter % 10] || "th");
  return {
    kittenCount: kittensById.size,
    currentLitter: `${currentLitter}${litterSuffix}`
  };
}

function renderAbout() {
  const container = document.querySelector("#about-content");
  if (!container) return;
  const totals = getFosterHistoryTotals();
  if (!totals) {
    container.innerHTML = '<p class="empty-state" role="alert">Foster history totals could not be loaded.</p>';
    return;
  }
  const rescueName = "No Paws Left Behind Kitty Rescue";
  const renderParagraph = text => {
    const escaped = escapeHTML(text.replaceAll("{{currentLitter}}", totals.currentLitter).replaceAll("{{kittenCount}}", String(totals.kittenCount)));
    const linked = escaped.replace(rescueName, `<strong><a href="https://www.nopawsleftbehindkittyrescue.com/" target="_blank" rel="noopener noreferrer">${rescueName}</a></strong>`);
    return `<p>${linked}</p>`;
  };
  const story = ABOUT_STORY.sections;
  const team = story[0];
  const logo = story[1];
  const care = story[2];
  const storyCard = (section, className, number, label) => `
    <article class="about-story-card ${className} paws-reveal">
      <div class="about-story-card__top"><span class="about-story-number">${number}</span><span class="about-story-label">${label}</span></div>
      <h3>${escapeHTML(section.heading)}</h3>
      <div class="about-story-copy">${section.paragraphs.map(renderParagraph).join("")}</div>
    </article>`;
  const kittens = Array.isArray(window.PAWS_KITTENS) ? window.PAWS_KITTENS.filter(kitten => kitten.image).slice(0, 3) : [];
  const momentPhotos = kittens.map((kitten, i) => `<img src="${escapeHTML(kitten.image)}" alt="${escapeHTML(kitten.name)}" loading="lazy" class="stay-connected-photo stay-connected-photo--${i + 1}">`).join("");
  container.innerHTML = `
    <div class="about-milestones paws-reveal" aria-label="Foster milestones">
      <div class="about-milestones__intro"><p class="eyebrow">A little love, a lot of little paws</p><h2>Every kitten has a story.</h2><p>Here’s a little of ours.</p></div>
      <div class="about-accent">
        <div class="about-stat"><span>Fostering since</span><strong data-count-to="2024">2024</strong></div>
        <div class="about-stat"><strong data-count-to="${totals.kittenCount}">${totals.kittenCount}</strong><span>kittens fostered</span></div>
        <div class="about-stat"><strong data-count-to="${Number.parseInt(totals.currentLitter, 10)}">${totals.currentLitter}</strong><span>foster litters</span></div>
      </div>
    </div>
    <div class="about-story-intro paws-reveal">
      <p class="eyebrow">Behind the paws</p>
      <h2>More than a place to stay. A place to grow.</h2>
      <p>Every kitten who comes through our home brings a new personality, a new little adventure, and another reason we love fostering.</p>
    </div>
    <div class="about-story-flow">
      ${storyCard(team, "about-story-card--team", "01", "The people")}
      <article class="about-story-card about-story-card--logo paws-reveal">
        <div class="about-story-logo-art"><img src="assets/main-logo.PNG" alt="Paws &amp; Purr Fosters logo" loading="lazy"><span>Inspired by Figaro</span></div>
        <div class="about-story-logo-copy"><div class="about-story-card__top"><span class="about-story-number">02</span><span class="about-story-label">The meaning</span></div><h3>${escapeHTML(logo.heading)}</h3><div class="about-story-copy">${logo.paragraphs.map(renderParagraph).join("")}</div></div>
      </article>
      ${storyCard(care, "about-story-card--care", "03", "The everyday")}
    </div>
    <div class="about-care-journey paws-reveal">
      <p class="eyebrow">The little things that matter</p>
      <h3>Growing into their next chapter</h3>
      <div class="about-care-steps">
        <div><span class="about-care-icon" aria-hidden="true">♡</span><strong>A safe place</strong><p>A comfortable home, individual care, and time to settle in.</p></div>
        <div><span class="about-care-icon" aria-hidden="true">✧</span><strong>Confidence &amp; connection</strong><p>Play, affection, socialization, and learning at their own pace.</p></div>
        <div><span class="about-care-icon" aria-hidden="true">→</span><strong>Ready for what’s next</strong><p>Getting to know each kitten so we can help them find a loving match.</p></div>
      </div>
    </div>
    <div class="about-story-ending paws-reveal">
      <p class="eyebrow">And the journey continues</p>
      <h2>Every little journey deserves a happy ending.</h2>
      <p>Meet the kittens who are still writing their stories, or visit the alumni who have found their forever homes.</p>
      <div class="about-ending-actions"><a class="button primary" href="all-kittens/">Meet the current fosters</a><a class="button secondary" href="foster-alumni/">Visit foster alumni</a></div>
    </div>`;
  const counters = Array.from(container.querySelectorAll("[data-count-to]"));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const animateCounter = element => {
    const target = Number(element.dataset.countTo);
    if (!Number.isFinite(target)) return;
    if (reduceMotion) { element.textContent = String(target); return; }
    const duration = 1050;
    const startTime = performance.now();
    const tick = now => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
      else element.textContent = String(target);
    };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window && !reduceMotion) {
    const counterObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }), { threshold: 0.7 });
    counters.forEach(counter => counterObserver.observe(counter));
  } else counters.forEach(animateCounter);
  initPawsReveals(container);
}

function initPawsReveals(root = document) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const targets = Array.from(root.querySelectorAll(".paws-reveal"));
  if (reduceMotion || !("IntersectionObserver" in window)) {
    targets.forEach(target => target.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("is-visible");
    observer.unobserve(entry.target);
  }), { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
  targets.forEach((target, index) => {
    target.style.setProperty("--paws-reveal-delay", `${Math.min(index % 3, 2) * 90}ms`);
    observer.observe(target);
  });
}

function renderStayConnectedGallery() {
  const gallery = document.querySelector("#stay-connected-gallery");
  if (!gallery || !Array.isArray(window.PAWS_KITTENS)) return;
  const photos = window.PAWS_KITTENS.filter(kitten => kitten.image).slice(0, 3);
  gallery.innerHTML = photos.map((kitten, index) =>
    `<img class="stay-connected-photo stay-connected-photo--${index + 1}" src="${escapeHTML(kitten.image)}" alt="" loading="lazy">`
  ).join("");
}

function renderFosterPhotoCarousel() {
  const slides = document.querySelector("#hero-slides");
  const empty = document.querySelector("#hero-empty");
  const previous = document.querySelector("#hero-previous");
  const next = document.querySelector("#hero-next");
  if (!slides || !empty || !previous || !next) return;

  const photoPaths = FOSTER_CAROUSEL_PHOTOS.filter(Boolean).map(filename =>
    /^(?:data:|https?:|blob:)/i.test(String(filename)) ? filename : "assets/hero/" + filename
  );
  if (!photoPaths.length) {
    slides.innerHTML = "";
    slides.hidden = true;
    empty.hidden = false;
    previous.hidden = true;
    next.hidden = true;
    return;
  }

  empty.hidden = true;
  slides.hidden = false;
  slides.innerHTML = photoPaths.map((path, index) =>
    '<img class="hero-photo' + (index === 0 ? ' is-active' : '') + '" src="' + escapeHTML(path) +
    '" alt="Paws &amp; Purr foster kittens" ' + (index ? 'loading="lazy"' : '') + '>'
  ).join("");

  let activeImages = Array.from(slides.querySelectorAll("img"));
  let activeIndex = 0;
  let timer = null;

  function showSlide(index) {
    if (!activeImages.length) return;
    activeIndex = (index + activeImages.length) % activeImages.length;
    activeImages.forEach((image, imageIndex) => image.classList.toggle("is-active", imageIndex === activeIndex));
  }

  function updateControls() {
    previous.hidden = activeImages.length < 2;
    next.hidden = activeImages.length < 2;
    showSlide(activeIndex);
    if (activeImages.length < 2 && timer) { window.clearInterval(timer); timer = null; }
  }

  previous.onclick = () => showSlide(activeIndex - 1);
  next.onclick = () => showSlide(activeIndex + 1);
  showSlide(0);
  updateControls();
  const carousel = document.querySelector("#hero-carousel");
  if (activeImages.length > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    timer = window.setInterval(() => showSlide(activeIndex + 1), 5000);
    carousel.addEventListener("mouseenter", () => { if (timer) { window.clearInterval(timer); timer = null; } });
    carousel.addEventListener("mouseleave", () => {
      if (!timer && activeImages.length > 1) timer = window.setInterval(() => showSlide(activeIndex + 1), 5000);
    });
  }

  activeImages.slice().forEach(image => image.addEventListener("error", () => {
    const failedIndex = activeImages.indexOf(image);
    if (failedIndex < 0) return;
    activeImages.splice(failedIndex, 1);
    image.remove();
    if (failedIndex < activeIndex) activeIndex--;
    if (activeIndex >= activeImages.length) activeIndex = 0;
    updateControls();
    if (!activeImages.length) {
      slides.hidden = true;
      empty.hidden = false;
      if (timer) { window.clearInterval(timer); timer = null; }
    }
  }));
}

function renderKittenCards() {
  const track = document.querySelector("#kitten-track");
  if (!track || !Array.isArray(window.PAWS_KITTENS)) return;

  track.innerHTML = window.PAWS_KITTENS.map(kitten => {
    const photo = kitten.image
      ? `<img src="${escapeHTML(kitten.image)}" alt="${escapeHTML(kitten.name)}" loading="lazy">`
      : `<div class="photo-placeholder card-photo"><span>Photo coming soon</span></div>`;
    const profileUrl = kitten.profileUrl
      ? `${kitten.profileUrl}${kitten.profileUrl.includes("?") ? "&" : "?"}from=home&back=${encodeURIComponent(window.location.href)}`
      : "";
    const profileAction = profileUrl
      ? `<a href="${escapeHTML(profileUrl)}" class="card-link">Meet ${escapeHTML(kitten.name)} →</a>`
      : `<span class="card-link profile-coming-soon">Profile coming soon</span>`;
    const status = kitten.adoptionStatus || kitten.status || "Available";
    const returnedStatusClass = status === "Returned — Available" ? " status-returned" : "";
    const description = kitten.description || window.PAWS_KITTEN_CARD_DESCRIPTIONS?.[kitten.id];
    const moments = window.PAWS_KITTEN_MOMENTS?.getBadges(kitten) || [];
    const momentMarkup = moments.length ? `<div class="kitten-moment-badges" aria-label="Kitten updates">${moments.map(moment => `<span class="kitten-moment-badge kitten-moment-badge--${escapeHTML(moment.type)}">${escapeHTML(moment.label)}</span>`).join("")}</div>` : "";
    return `<article class="kitten-card"${profileUrl ? ` data-profile-url="${escapeHTML(profileUrl)}" role="link" tabindex="0" aria-label="Meet ${escapeHTML(kitten.name)}"` : ""}>
      <div class="card-photo-wrap">${photo}${momentMarkup}</div>
      <div class="card-content">
        <div class="status${returnedStatusClass}">${escapeHTML(status)}</div>
        <h3>${escapeHTML(kitten.name)}</h3>
        <p>${escapeHTML(description)}</p>
        ${profileAction}
      </div>
    </article>`;
  }).join("");

  track.querySelectorAll(".kitten-card[data-profile-url]").forEach(card => {
    const saveReturnPosition = () => {
      try {
        sessionStorage.setItem("pawsHomeFosterReturn", JSON.stringify({
          scrollY: window.scrollY,
          scrollLeft: track.scrollLeft
        }));
      } catch (_) {}
    };
    card.addEventListener("click", event => {
      if (event.target.closest("a, button")) {
        saveReturnPosition();
        return;
      }
      saveReturnPosition();
      window.location.href = card.dataset.profileUrl;
    });
    card.addEventListener("keydown", event => {
      if ((event.key === "Enter" || event.key === " ") && event.target === card) {
        event.preventDefault();
        saveReturnPosition();
        window.location.href = card.dataset.profileUrl;
      }
    });
  });

  // Restore the visitor to the same homepage section and carousel position after a profile visit.
  try {
    const savedReturn = sessionStorage.getItem("pawsHomeFosterReturn");
    if (savedReturn) {
      const position = JSON.parse(savedReturn);
      sessionStorage.removeItem("pawsHomeFosterReturn");
      const restoreHomePosition = () => {
        track.scrollLeft = Number(position.scrollLeft) || 0;
        window.scrollTo({ top: Number(position.scrollY) || 0, behavior: "instant" });
      };
      requestAnimationFrame(() => requestAnimationFrame(restoreHomePosition));
      window.addEventListener("load", restoreHomePosition, { once: true });
    }
  } catch (_) {}

  const previous = document.querySelector("#kitten-previous");
  const next = document.querySelector("#kitten-next");
  const carousel = track.closest(".kitten-carousel");
  const updateControls = () => {
    const maxScroll = track.scrollWidth - track.clientWidth;
    const atStart = track.scrollLeft <= 2;
    const atEnd = track.scrollLeft >= maxScroll - 2;
    carousel.classList.toggle("has-overflow", maxScroll > 2);
    previous.disabled = atStart;
    next.disabled = atEnd;
    previous.hidden = maxScroll <= 2;
    next.hidden = maxScroll <= 2;
  };
  const scrollCards = direction => {
    const card = track.querySelector(".kitten-card");
    if (card) track.scrollBy({ left: direction * (card.getBoundingClientRect().width + 22), behavior: "smooth" });
  };
  let scrollbarHideTimer = null;
  const setScrollbarVisible = (visible, linger = false) => {
    if (scrollbarHideTimer) clearTimeout(scrollbarHideTimer);
    carousel.classList.toggle("is-scrollbar-visible", visible);
    if (visible && linger) {
      scrollbarHideTimer = setTimeout(() => setScrollbarVisible(false), 15000);
    }
  };
  track.addEventListener("pointerover", event => {
    if (event.pointerType === "mouse" && event.target.closest(".kitten-card")) setScrollbarVisible(true, true);
  });
  track.addEventListener("pointerout", event => {
    if (event.pointerType !== "mouse" || !event.target.closest(".kitten-card")) return;
    if (!event.relatedTarget?.closest?.(".kitten-card")) setScrollbarVisible(true, true);
  });
  track.addEventListener("pointerdown", event => {
    if (event.pointerType === "mouse" && event.target.closest(".kitten-track")) setScrollbarVisible(true, true);
  });
  track.addEventListener("focusin", () => setScrollbarVisible(true, true));
  track.addEventListener("focusout", event => {
    if (!track.contains(event.relatedTarget)) setScrollbarVisible(true, true);
  });
  previous.addEventListener("click", () => scrollCards(-1));
  next.addEventListener("click", () => scrollCards(1));
  track.addEventListener("scroll", updateControls, { passive: true });
  window.addEventListener("resize", updateControls);
  updateControls();
}

function mapsLink(address, mapsUrl = "") {
  return mapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address || "")}`;
}


// Attendee photo carousel with profile links and one shared rotation loop.
window.renderPawsAttendeeGallery = function(names) {
  const kittens = Array.isArray(window.PAWS_KITTENS) ? window.PAWS_KITTENS : [];
  const records = (names || []).map(name => kittens.find(k => k.name === name)).filter(Boolean);
  if (!records.length) return "";
  const onEventsPage = Boolean(document.querySelector(".events-page"));
  const prefix = onEventsPage ? "../" : "";
  const sourcePage = onEventsPage ? "events" : "home";
  const returnUrl = new URL(window.location.href);
  returnUrl.hash = "event-featured";
  const backTarget = returnUrl.href;
  const slides = records.map((kitten, index) => {
    const photo = kitten.image || (Array.isArray(kitten.photos) ? kitten.photos[0] : "");
    if (!photo) return "";
    const profile = kitten.profileUrl ? prefix + kitten.profileUrl + (kitten.profileUrl.includes("?") ? "&" : "?") + "from=" + sourcePage + "&back=" + encodeURIComponent(backTarget) : "#";
    return `<figure class="attending-kitten-slide${index === 0 ? " is-active" : ""}">
      <img src="${escapeHTML(prefix + photo)}" alt="${escapeHTML(kitten.name)}" loading="lazy">
      <figcaption><a class="attending-kitten-name" href="${escapeHTML(profile)}">${escapeHTML(kitten.name)}</a></figcaption>
    </figure>`;
  }).filter(Boolean).join("");
  return slides ? `<div class="attending-kitten-gallery" aria-label="Photos of kittens attending">${slides}</div>` : "";
};
window.initPawsAttendeeGalleries = function(root = document) {
  root.querySelectorAll(".attending-kitten-gallery").forEach(gallery => {
    const slides = Array.from(gallery.querySelectorAll(".attending-kitten-slide"));
    const active = slides.findIndex(slide => slide.classList.contains("is-active"));
    gallery.dataset.activeIndex = String(Math.max(0, active));
  });
  if (window.__pawsAttendeeGalleryTimer) return;
  window.__pawsAttendeeGalleryTimer = setInterval(() => {
    document.querySelectorAll(".attending-kitten-gallery").forEach(gallery => {
      const slides = Array.from(gallery.querySelectorAll(".attending-kitten-slide"));
      if (slides.length < 2) return;
      let active = Number(gallery.dataset.activeIndex || 0);
      if (slides[active]) slides[active].classList.remove("is-active");
      active = (active + 1) % slides.length;
      if (slides[active]) slides[active].classList.add("is-active");
      gallery.dataset.activeIndex = String(active);
    });
  }, 5500);
};

function renderEvents() {
  if (document.querySelector(".events-page")) return; // events-enhancements.js is the sole Events-page card renderer.
  const data = window.PAWS_EVENT_DATA;
  if (!data) return;
  const featured = document.querySelector("#event-featured");
  const homeSpecial = document.querySelector("#home-special-event");
  const event = data.featuredEvent || {};
  const kittens = Array.isArray(window.PAWS_KITTENS) ? window.PAWS_KITTENS : [];
  const availableStatuses = window.PAWS_AVAILABLE_KITTEN_STATUSES || new Set(["Available", "Returned — Available", "Pending Interest"]);
  const eligibleNames = new Set(kittens.filter(k => availableStatuses.has(k.status || k.adoptionStatus)).map(k => k.name));
  const attending = (event.attendingKittens || []).filter(name => eligibleNames.has(name));
  const eventDate = event.date ? new Date(event.date) : null;
  if (eventDate && !Number.isNaN(eventDate.getTime())) eventDate.setHours(23, 59, 59, 999);
  else if (eventDate) eventDate.setTime(NaN);
  const eventPassed = Boolean(eventDate && new Date() > eventDate);
  const mapAnchor = (address, url) => address
    ? `<a class="event-address" href="${escapeHTML(url || mapsLink(address))}" target="_blank" rel="noopener noreferrer">${escapeHTML(address)}</a>`
    : "";
  const currentEvent = event.active && !eventPassed;
  if (featured) {
    const attendingLines = attending.length > 4
      ? [attending.slice(0,4), attending.slice(4,8)].filter(line => line.length).map(line => line.map(escapeHTML).join(", ")).join("<br>")
      : attending.map(escapeHTML).join(", ");
    const attendeeHeading = document.querySelector(".events-page") && currentEvent
      ? "Kittens Attending"
      : "Kittens Attended";
    const attendingMarkup = attending.length
      ? `<div class="event-attending-block"><p class="event-attending"><strong>${attendeeHeading}</strong></p>${window.renderPawsAttendeeGallery ? window.renderPawsAttendeeGallery(attending) : ""}</div>`
      : "";
    const value = currentEvent
      ? { date:event.date || "Coming Soon", time:event.time || "Coming Soon", location:event.location || "Coming Soon", address:event.address || "Coming Soon" }
      : { date:"Coming Soon", time:"Coming Soon", location:"Coming Soon", address:"Coming Soon" };
    const addressMarkup = currentEvent ? mapAnchor(event.address,event.mapsUrl) : '<span class="event-address">Address and map link coming soon</span>';
    featured.innerHTML = `<article class="event-card event-card--compact${currentEvent ? "" : " event-coming-soon"}">
      <div class="event-feature-layout">
        <div class="event-feature-details">
          <p class="eyebrow">Where to Find Us</p>
          <h2>Upcoming Adoption Event</h2>
          <p class="event-countdown" data-date="${escapeHTML(event.dateISO || "")}" data-time="${escapeHTML(event.startTime || "")}"></p>
          <div class="event-meta-row">
            <p class="event-date"><strong>${escapeHTML(value.date)}</strong></p>
            <p class="event-time"><strong>${escapeHTML(value.time)}</strong></p>
          </div>
          <div class="event-location-block">
            <p class="event-location-name"><strong>${escapeHTML(value.location)}</strong></p>
            ${addressMarkup}
          </div>
        </div>
        ${attendingMarkup}
      </div>
    </article>`;
    featured.hidden = false;
    if (!onEventsPage && window.location.hash === "#event-featured") {
      window.requestAnimationFrame(() => {
        featured.scrollIntoView({ behavior: "auto", block: "start" });
      });
    }
    const countdown = featured.querySelector(".event-countdown");
    if (countdown) {
      const dateText = countdown.dataset.date;
      const timeText = countdown.dataset.time;
      const startAt = dateText && timeText ? new Date(`${dateText}T${timeText}:00`) : null;
      const refreshCountdown = () => {
        if (!startAt || Number.isNaN(startAt.getTime())) {
          countdown.textContent = "Next adoption event details coming soon";
          countdown.hidden = false;
          return;
        }
        const now = new Date();
        if (now >= startAt) {
          countdown.textContent = "Happening Now!";
        } else {
          const startDay = new Date(startAt.getFullYear(), startAt.getMonth(), startAt.getDate());
          const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          const days = Math.round((startDay - today) / 86400000);
          if (days > 1) countdown.textContent = `Happening in ${days} days!`;
          else if (days === 1) countdown.textContent = "Happening tomorrow!";
          else {
            const totalMinutes = Math.max(1, Math.ceil((startAt.getTime() - now.getTime()) / 60000));
            const hours = Math.floor(totalMinutes / 60);
            const minutes = totalMinutes % 60;
            if (hours && minutes) countdown.textContent = `Happening in ${hours} ${hours === 1 ? "hour" : "hours"} and ${minutes} ${minutes === 1 ? "minute" : "minutes"}!`;
            else if (hours) countdown.textContent = `Happening in ${hours} ${hours === 1 ? "hour" : "hours"}!`;
            else countdown.textContent = `Happening in ${minutes} ${minutes === 1 ? "minute" : "minutes"}!`;
          }
        }
        countdown.hidden = false;
      };
      refreshCountdown();
      if (window.__pawsHomeEventCountdownTimer) clearInterval(window.__pawsHomeEventCountdownTimer);
      window.__pawsHomeEventCountdownTimer = window.setInterval(refreshCountdown, 60000);
    }
  }

  const schedule = document.querySelector("#regular-schedule");
  if (schedule && data.regularSchedule?.active) {
    const locations = (data.regularSchedule.locations || []).slice(0,2).map(location => `
      <article class="schedule-location"><h3>${escapeHTML(location.name)}</h3>
      <p>${escapeHTML(location.timing)}</p>${mapAnchor(location.address,location.mapsUrl)}</article>`).join("");
    schedule.innerHTML = `<p class="eyebrow">Plan a visit</p><h2>Regular Adoption Schedule</h2><div class="schedule-locations">${locations}</div><p class="schedule-note">${escapeHTML(data.regularSchedule.note || "Schedule is subject to change.")}</p>`;
    schedule.hidden = false;
  }

  const specialEvents = [data.specialEvent, ...(Array.isArray(data.additionalSpecialEvents) ? data.additionalSpecialEvents : [])]
    .filter(item => item && item.active !== false)
    .filter(item => {
      const date = item.date ? new Date(item.date) : null;
      if (!date || Number.isNaN(date.getTime())) return true;
      date.setHours(23,59,59,999);
      return new Date() <= date;
    });
  const renderSpecial = item => {
    const activities = [
      item.adoptionTime ? `<p><span class="event-activity-icon" aria-hidden="true">🐈</span><strong>Kitten Adoption Event</strong><br>${escapeHTML(item.adoptionTime)} <span class="event-audience">Open to everyone</span></p>` : "",
      item.yogaTime ? `<p><span class="event-activity-icon" aria-hidden="true">🧘</span><strong>Kitty Yoga</strong><br>${escapeHTML(item.yogaTime)} <span class="members-only">(Members only)</span></p>` : "",
      !item.adoptionTime && !item.yogaTime && item.time ? `<p><strong>${escapeHTML(item.time)}</strong></p>` : ""
    ].filter(Boolean).join("");
    const description = item.description
      ? `<p>${escapeHTML(item.description)}</p>`
      : '<p>Come meet our foster kittens and learn more about this special event.</p>';
    return `<article class="special-event-entry"><p class="eyebrow">Special event</p><h2>${escapeHTML(item.title || "Special Adoption Event")}</h2>
      <p class="special-event-date"><strong>${escapeHTML(item.date || "Date coming soon")}</strong></p>
      <div class="special-event-activities">${activities}</div>
      <p><strong>${escapeHTML(item.location || "Location coming soon")}</strong></p>${mapAnchor(item.address,item.mapsUrl)}
      ${description}</article>`;
  };
  const renderHomeSpecial = item => `<div class="home-special-event-copy"><p class="eyebrow"><span aria-hidden="true">✦</span> Special Event</p><h2>${escapeHTML(item.title || "Special Adoption Event")}</h2>
    <p class="home-special-event-date"><strong>${escapeHTML(item.date || "Date coming soon")}</strong></p>
    ${item.adoptionTime || item.yogaTime ? `<p class="home-special-event-times">${item.adoptionTime ? `<span><strong>Kitten Adoption Event:</strong> ${escapeHTML(item.adoptionTime)}</span>` : ""}${item.yogaTime ? `<span><strong>Kitty Yoga:</strong> ${escapeHTML(item.yogaTime)} <strong>(Members only)</strong></span>` : ""}</p>` : item.time ? `<p class="home-special-event-times">${escapeHTML(item.time)}</p>` : ""}
    <p><strong>${escapeHTML(item.location || "Location coming soon")}</strong><br>${mapAnchor(item.address,item.mapsUrl)}</p>
    <a class="text-link" href="events/">Learn more →</a></div>`;
  const special = document.querySelector("#special-event");
  if (special && specialEvents.length) {
    special.innerHTML = specialEvents.map(renderSpecial).join("");
    special.hidden = false;
  }
  if (homeSpecial && specialEvents.length) {
    homeSpecial.innerHTML = specialEvents.map(renderHomeSpecial).join("");
    homeSpecial.hidden = false;
  }
}
renderAbout();
initPawsReveals(document);
renderFosterPhotoCarousel();
renderKittenCards();
renderStayConnectedGallery();
renderEvents();
if (window.initPawsAttendeeGalleries) window.initPawsAttendeeGalleries();

