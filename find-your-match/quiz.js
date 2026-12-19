(() => {
  const root = document.querySelector("#match-quiz");
  if (!root) return;
  const RESCUE_PETFINDER = "https://www.petfinder.com/member/us/ca/oakley/no-paws-left-behind-kitty-rescue-ca3018/";
  const RESCUE_SITE = "https://www.nopawsleftbehindkittyrescue.com/adopt";
  const stepHost = document.querySelector("#quiz-step-content");
  const resultsHost = document.querySelector("#quiz-results");
  const restartWrap = document.querySelector("#quiz-restart-wrap");
  const nextButton = document.querySelector("#quiz-next");
  const backButton = document.querySelector("#quiz-back");
  const progressFill = document.querySelector("#quiz-progress-fill");
  const stepCount = document.querySelector("#quiz-step-count");
  const progressLabel = document.querySelector("#quiz-progress-label");
  const state = {};
  let stepIndex = 0;
  let currentQuestions = [];
  let quizStarted = false;

  const MATCH_PROFILES = {
    "diego-valentina": {
      energy: "high",
      affection: "independent",
      catFit: "yes",
      dogFit: "unknown",
      kidFit: { older: "yes", younger: "possible" },
      intro: "They are comfortable around other cats with a proper introduction. Their experience with dogs is unknown, so a dog household should check with the foster team and rescue before considering them.",
      summary: "A curious, outgoing pair who bring plenty of play and activity. They are social and affectionate, with a little independence alongside their love of exploring.",
      reason: "You described a home looking for an active, playful pair with a little more independence. Diego and Valentina are social and affectionate, with plenty of curiosity and a love of exploring.",
      caution: "Their dog compatibility is unknown — they have not had direct experience with dogs. A calm, cat-friendly dog may be a possibility, but this is not a confirmed match."
    },
    "harvey-melody": {
      energy: "calm",
      affection: "middle",
      catFit: "yes",
      dogFit: "no",
      kidFit: { older: "yes", younger: "yes" },
      intro: "They should do well with other cats with a proper introduction. A home without dogs is recommended.",
      summary: "A calmer, more relaxed pair with a little bit of playfulness and a comfortable middle ground for affection.",
      reason: "You described a home looking for a calmer pair with balanced affection. Harvey and Melody are sweet, people-focused siblings who enjoy playtime and settling in together.",
      caution: "They are not recommended for homes with dogs."
    }
  };

  function availableKittens() {
    const all = Array.isArray(window.PAWS_KITTENS) ? window.PAWS_KITTENS : [];
    const allowed = new Set(["Available", "Returned — Available"]);
    return all.filter(k => allowed.has(k.adoptionStatus || k.status));
  }

  function getAvailablePairs() {
    const kittens = availableKittens();
    const byId = new Map(kittens.map(k => [k.id, k]));
    const seen = new Set();
    const pairs = [];
    for (const kitten of kittens) {
      const partnerId = kitten.pairing?.kittenId;
      if (!partnerId || kitten.pairing?.type !== "bonded") continue;
      const partner = byId.get(partnerId);
      if (!partner) continue;
      const ids = [kitten.id, partner.id].sort();
      const key = ids.join("-");
      if (seen.has(key)) continue;
      seen.add(key);
      pairs.push({
        key,
        kittens: ids.map(id => byId.get(id)).sort((a,b) => a.name.localeCompare(b.name)),
        profile: MATCH_PROFILES[key]
      });
    }
    return pairs.filter(pair => pair.profile);
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
  function selectedPets() { return Array.isArray(state.pets) ? state.pets : []; }
  function hasCats() { return selectedPets().includes("cats"); }
  function hasDogs() { return selectedPets().includes("dogs"); }
  function hasOtherPets() { return selectedPets().includes("other"); }

  function getQuestions() {
    const questions = [{
      id: "pets",
      title: "Who already lives in your home?",
      hint: "Select all that apply. You can choose cats, dogs, and other pets together.",
      multiple: true,
      options: [
        ["none","No other pets","The kittens would be your only pets."],
        ["cats","Cats","There are one or more cats in the household."],
        ["dogs","Dogs","There are one or more dogs in the household."],
        ["other","Other pets","Birds, small animals, or another type of pet."]
      ]
    }];
    if (hasCats()) {
      questions.push({
        id: "residentCat",
        title: "How would you describe your resident cat(s)?",
        hint: "Choose the answer that best describes the resident cat(s), not the kitten you hope to adopt.",
        options: [
          ["social","Friendly and social","They enjoy other cats and usually welcome company."],
          ["tolerant","They can adjust with time","They may need space and a gradual introduction."],
          ["solo","They prefer being the only cat","They are happiest with their own space."],
          ["unsure","I’m not sure yet","Their reaction to a new cat is hard to predict."]
        ]
      });
      questions.push({
        id: "residentEnergy",
        title: "What are your resident cat(s) energy levels?",
        hint: "Select all that apply. If you have multiple cats, you can choose more than one personality or energy level.",
        multiple: true,
        options: [
          ["bouncy","Bouncy and playful","They enjoy activity and energetic play."],
          ["relaxed","Calm and laid-back","They prefer quiet time and a slower pace."],
          ["lap","A cuddly lap cat","They love people and relaxed companionship."],
          ["independent","Independent","They enjoy their own routine and personal space."],
          ["mixed","A little bit of everything","Their mood and energy vary."]
        ]
      });
    }
    if (hasDogs()) {
      questions.push({
        id: "dogEnergy",
        title: "How would you describe your dog or dogs?",
        hint: "Select all that apply if you have more than one dog. This helps us understand your household, but it cannot replace a kitten’s documented dog-compatibility information.",
        multiple: true,
        options: [
          ["calm","Calm and cat-aware","They have lived respectfully with cats before."],
          ["active","Playful or high-energy","They are enthusiastic and may need careful management around cats."],
          ["unsure","Not sure / no cat experience","I would need guidance on introductions."]
        ]
      });
    }
    questions.push(
      {
        id: "energy",
        title: "What kind of kitten energy feels right for your home?",
        hint: "Think about the day-to-day rhythm you would enjoy.",
        options: [
          ["high","Playful and energetic","A curious explorer who is always ready for the next adventure."],
          ["calm","Calmer and relaxed","A more laid-back companion who enjoys a gentler pace."],
          ["mixed","A little bit of both","Playtime and activity, followed by cozy downtime."],
          ["any","No strong preference","Personality and household fit matter most."]
        ]
      },
      {
        id: "affection",
        title: "How affectionate would you like your kitten to be?",
        hint: "Every kitten is an individual, but this helps us understand the kind of companionship you’re hoping for.",
        options: [
          ["very","Very affectionate","I love cuddles, attention, and a kitten who wants to be close."],
          ["middle","Somewhere in between","I enjoy affection, but I also appreciate a little independence."],
          ["independent","More independent","I’m comfortable with a kitten who enjoys their own space."],
          ["any","No preference","I’m open to different personalities."]
        ]
      },
      {
        id: "intro",
        title: "How much time and patience can you allow for introductions?",
        hint: "A gradual introduction is important with resident pets. Some kittens may need an especially slow transition.",
        options: [
          ["slow","I can take it slowly","I can use separate spaces and gradual, supervised introductions."],
          ["moderate","I can allow some adjustment time","I can be patient, but I hope for a fairly straightforward transition."],
          ...(selectedPets().length === 0 || selectedPets().includes("none") ? [["none","No resident pets","There are no existing pets to introduce."]] : [])
        ]
      }
    );
    questions.push({
      id: "children",
      title: "Are children part of your household?",
      hint: "Choose the closest fit. We only use compatibility information that is already documented for each kitten.",
      options: [
        ["none","No children","Adults only."],
        ["older","Older children","School-age children or teenagers."],
        ["younger","Young children","Toddlers or younger children."],
        ["mixed","A mix of ages","Both younger and older children."]
      ]
    });
    questions.push({
      id: "pair",
      title: "Would you consider adopting a pair of kittens?",
      hint: "All of our currently adoptable kittens are in bonded pairs.",
      options: [
        ["yes","Yes, I’m looking for a pair","I’m happy to welcome two kittens together."],
        ["single","I prefer one kitten","I’m specifically looking for a single kitten."],
        ["depends","It depends","I’m open to a pair, but I’d like to understand the benefits and what’s involved."]
      ]
    });
    if (state.pair === "depends") {
      questions.push({
        id: "pairConcern",
        title: "What would you like to know more about?",
        hint: "We’ll use this to make the pair-adoption information more helpful.",
        multiple: true,
        options: [
          ["cost","Adoption costs","I’d like to understand the costs involved with adopting two."],
          ["space","Space and supplies","I’m not sure whether I have room and the right supplies for two."],
          ["time","Time and care","I want to understand the daily care involved."],
          ["first","I’m new to kitten adoption","I’d like to know what to expect as a first-time adopter."],
          ["benefits","The benefits","I’m curious about why kittens are often adopted in pairs."]
        ]
      });
    }
    return questions;
  }

  function renderQuestion() {
    currentQuestions = getQuestions();
    if (stepIndex >= currentQuestions.length) {
      renderResults();
      return;
    }
    const question = currentQuestions[stepIndex];
    stepCount.textContent = "Step " + (stepIndex + 1) + " of " + currentQuestions.length;
    progressLabel.textContent = "Your answers help us narrow down the most thoughtful options.";
    progressFill.style.width = Math.round(((stepIndex + 1) / currentQuestions.length) * 100) + "%";
    const selectedValues = question.multiple ? (Array.isArray(state[question.id]) ? state[question.id] : []) : [state[question.id]];
    stepHost.innerHTML = '<h3 class="quiz-question">' + escapeHtml(question.title) + '</h3><p class="quiz-hint">' + escapeHtml(question.hint) + '</p><div class="quiz-options">' +
      question.options.map(([value,label,description]) => '<button class="quiz-option" type="button" data-answer="' + escapeHtml(value) + '" aria-pressed="' + (selectedValues.includes(value) ? "true" : "false") + '"><span class="quiz-option-mark" aria-hidden="true">✓</span><span><strong>' + escapeHtml(label) + '</strong><small>' + escapeHtml(description) + '</small></span></button>').join("") +
      '</div>';
    stepHost.querySelectorAll("[data-answer]").forEach(button => {
      button.addEventListener("click", () => {
        const answer = button.dataset.answer;
        if (question.multiple) {
          const selected = Array.isArray(state[question.id]) ? [...state[question.id]] : [];
          if (answer === "none") state[question.id] = selected.includes("none") ? [] : ["none"];
          else {
            const withoutNone = selected.filter(value => value !== "none");
            state[question.id] = withoutNone.includes(answer) ? withoutNone.filter(value => value !== answer) : [...withoutNone, answer];
          }
        } else state[question.id] = answer;
        if (!quizStarted) { quizStarted = true; document.dispatchEvent(new CustomEvent("paws:analytics", {detail:{event:"quiz_started", page_path:"/find-your-match/"}})); }
        renderQuestion();
      });
    });
    backButton.disabled = stepIndex === 0;
    nextButton.disabled = question.multiple ? !(Array.isArray(state[question.id]) && state[question.id].length) : !state[question.id];
    nextButton.textContent = stepIndex === currentQuestions.length - 1 ? "See my matches" : "Continue";
    if (quizStarted) document.dispatchEvent(new CustomEvent("paws:analytics", {detail:{event:"quiz_step", page_path:"/find-your-match/", step:question.id}}));
  }

  function getScore(pair) {
    const p = pair.profile;
    let score = 0;
    if (state.energy === p.energy) score += 3;
    else if (state.energy === "any") score += 1;
    else if (state.energy === "mixed" && (p.energy === "high" || p.energy === "calm")) score += 1;
    else if (state.energy === "high" && p.energy === "mixed") score += 1;
    else if (state.energy === "calm" && p.energy === "mixed") score += 1;

    if (state.affection === p.affection) score += 3;
    else if (state.affection === "any") score += 1;
    else if (state.affection === "middle" && p.affection !== "middle") score += 1;
    else if (state.affection === "very" && p.affection === "middle") score += 1;
    else if (state.affection === "independent" && p.affection === "middle") score += 1;

    if (hasCats()) {
      if (p.catFit === "yes") score += 3;
      if (p.catFit === "slow") score -= 3;
      if (state.residentCat === "solo") score -= 5;
      if (state.residentCat === "social" && p.catFit === "yes") score += 1;
      const residentEnergies = Array.isArray(state.residentEnergy) ? state.residentEnergy : [state.residentEnergy];
      if (residentEnergies.includes("bouncy") && p.energy === "high") score += 1;
      if (residentEnergies.includes("relaxed") && p.energy === "calm") score += 1;
      if (residentEnergies.includes("lap") && p.affection === "middle") score += 1;
      if (residentEnergies.includes("independent") && p.energy === "calm") score += 1;
      if (residentEnergies.includes("mixed") && p.energy === "mixed") score += 1;
      if (state.intro === "moderate" && p.catFit === "slow") score -= 1;
    }
    if (hasDogs()) score += p.dogFit === "unknown" ? 0 : -10;
    if (hasCats() && state.residentCat === "solo") {
      resultsHost.innerHTML = noMatchPanel("Your resident cat may prefer to be the only cat.", "Because your current cat prefers being the only cat, we cannot confidently recommend one of our available bonded pairs without a conversation first. Even pairs who are comfortable with other cats need gradual introductions. We recommend speaking with the rescue before deciding whether adding two kittens would be right for your household.");
      return;
    }

    if (state.children === "younger" || state.children === "mixed") {
      score += p.kidFit.younger === "yes" ? 2 : p.kidFit.younger === "possible" ? 0 : -8;
    }
    if (state.children === "older") score += p.kidFit.older === "yes" ? 2 : -5;
    if (state.intro === "slow" && p.catFit === "slow") score += 1;
    if (state.intro === "moderate" && p.catFit === "slow") score -= 2;
    return score;
  }

  function pairPhoto(kitten) {
    const path = (Array.isArray(kitten.photos) && kitten.photos[0]) || kitten.image || "";
    return path ? '<img src="' + escapeHtml(path) + '" alt="' + escapeHtml(kitten.name) + '" loading="lazy">' : '<div class="photo-placeholder">Photo coming soon</div>';
  }

  function pairCard(pair, cautionOverride = "", reasonOverride = "") {
    const names = pair.kittens.map(k => k.name);
    const photoHtml = pair.kittens.map(pairPhoto).join("");
    const profileLinks = pair.kittens.map(k => '<a href="' + escapeHtml(k.profileUrl || "all-kittens/") + '">Meet ' + escapeHtml(k.name) + '</a>').join("");
    const inquiryLinks = '<a class="primary-link" href="how-to-adopt/">How to inquire about this pair</a>';
    return '<article class="quiz-match-card"><div class="quiz-match-photos">' + photoHtml + '</div><div class="quiz-match-body"><p class="quiz-match-kicker">Bonded pair · Must stay together</p><h3>' + escapeHtml(names.join(" & ")) + '</h3><p>' + escapeHtml(pair.profile.summary) + '</p><p class="quiz-match-reason">' + escapeHtml(reasonOverride || pair.profile.reason) + '</p>' +
      (cautionOverride ? '<p class="quiz-match-caution">' + escapeHtml(cautionOverride) + '</p>' : '') +
      '<p>' + escapeHtml(pair.profile.intro) + '</p><div class="quiz-match-links">' + profileLinks + inquiryLinks + '</div></div></article>';
  }

  function pairInfoPanel() {
    const concerns = Array.isArray(state.pairConcern) ? state.pairConcern : [];
    const details = {
      cost: "<strong>Adoption costs:</strong> Adoption fees are set by the rescue, so please check the How to Adopt page or ask the rescue for the current bonded-pair fee. Beyond the fee, two kittens do cost more to feed, provide litter for, insure if you choose, and care for medically. Some supplies can be shared, so the total is not necessarily exactly double, but it is important to budget for two animals and two potential veterinary needs.",
      space: "<strong>Space and supplies:</strong> You will need room for separate resources. A common litter-box guideline is one box per cat plus one extra, along with multiple feeding and resting areas, scratching surfaces, toys, and safe places to climb and play.",
      time: "<strong>Time and care:</strong> Two kittens still need daily feeding, litter care, play, veterinary appointments, and individual attention. They can also play and keep each other company, but a companion does not replace your responsibility to spend time with each kitten.",
      first: "<strong>New to kitten adoption:</strong> A bonded pair can be a rewarding first experience because the kittens already know and rely on one another. You will still be learning two individual personalities, routines, and care needs, and we are happy to answer questions.",
      benefits: "<strong>Benefits of a bonded pair:</strong> They have a familiar companion during a big transition, can play and interact together, and may provide one another with comfort and enrichment. You also get to enjoy two distinct personalities growing up together."
    };
    const detail = concerns.length ? concerns.map(key => details[key]).filter(Boolean).join("</p><p>") : "Bonded pairs can offer companionship, shared play, and comfort while settling into a new home. They still need individual attention and care from their people.";
    return '<section class="quiz-info-panel"><h3>A little about adopting a bonded pair</h3><p>' + detail + '</p><p>At the moment, the kittens we have available for adoption are bonded pairs. We cannot separate these kittens or offer one kitten from a bonded pair on their own. New adopters often find that a pair can make the transition more comfortable because the kittens have a familiar companion for play and reassurance.</p><p>Bonded pairs must stay together, and kittens five months and younger are also required to be adopted in pairs. Adoption fees are set by the rescue; please confirm the current fee directly before applying.</p></section>';
  }

  function noMatchPanel(title, message) {
    return '<section class="quiz-no-match"><h3>' + escapeHtml(title) + '</h3><p>' + escapeHtml(message) + '</p><div class="quiz-external-links"><a href="' + RESCUE_PETFINDER + '" target="_blank" rel="noopener noreferrer">View No Paws Left Behind Kitty Rescue’s Petfinder listings</a><a href="' + RESCUE_SITE + '" target="_blank" rel="noopener noreferrer">Visit No Paws Left Behind Kitty Rescue’s adoption page</a></div></section>';
  }

  function renderResults() {
    stepHost.hidden = true;
    document.querySelector("#quiz-controls").hidden = true;
    resultsHost.hidden = false;
    restartWrap.hidden = false;
    progressFill.style.width = "100%";
    stepCount.textContent = "Your results";
    progressLabel.textContent = "Here are the most useful next steps based on your answers.";
    document.dispatchEvent(new CustomEvent("paws:analytics", {detail:{event:"quiz_completed", page_path:"/find-your-match/"}}));

    if (state.pair === "single") {
      resultsHost.innerHTML = pairInfoPanel() + noMatchPanel("Looking for a single kitten?", "We completely understand that you may be hoping to adopt just one kitten. At the moment, the kittens we personally have available are bonded pairs, and we cannot separate a kitten from their bonded companion. If you are set on adopting one cat, we recommend exploring the wider listings from No Paws Left Behind Kitty Rescue. Their Petfinder page may include a single kitten or adult cat who is a better fit for what you are looking for. These are only the kittens we personally foster; other wonderful kittens in the rescue are cared for by fellow foster homes.");
      return;
    }

    const pairs = getAvailablePairs();
    if (!pairs.length) {
      resultsHost.innerHTML = noMatchPanel("Our matching list is being updated.", "We could not find a currently available bonded pair to match from the live foster records. Please check the adoptable kitten page or the rescue’s wider listings.");
      return;
    }

    if (hasDogs()) {
      const possible = pairs.find(pair => pair.kittens.some(kitten => ["diego","valentina"].includes(String(kitten.id).toLowerCase())));
      const otherPetNote = hasOtherPets()
        ? '<section class="quiz-info-panel"><h3>A note about other pets in your home</h3><p>We have limited information about how our foster kittens may do with other types of animals, including birds and small animals. Please contact the foster team and rescue so we can talk through your household.</p></section>'
        : "";
      const message = "None of the kittens currently in our foster care have lived with dogs, so their experience with dogs is unknown. We have had previous foster kittens successfully adopted into homes with dogs. A calm, friendly dog who is already comfortable around cats may be a possibility, but compatibility can never be guaranteed and introductions must be thoughtful and supervised.";
      const recommendation = possible
        ? '<section class="quiz-recommendation"><h3>A pair to consider: Diego and Valentina</h3><p>Based on their personalities, Diego and Valentina may be the pair most worth discussing for a home with a dog. This is our foster team’s recommendation to explore, not a confirmed dog-friendly match. The resident dog must already be friendly and comfortable with cats, and the rescue should help assess whether the household is a suitable fit.</p></section>' + pairCard(possible, "Possible household fit only — their experience with dogs is unknown. Please discuss your dog and introduction plan with the foster team and rescue.")
        : '<p>We do not currently have a pair we can recommend for a dog household based on the information available.</p>';
      resultsHost.innerHTML = otherPetNote + '<section class="quiz-no-match"><h3>Dog compatibility needs a conversation.</h3><p>' + escapeHtml(message) + '</p>' + recommendation + '<p>We are a foster home, not the adoption agency. Our kittens are placed with us through No Paws Left Behind Kitty Rescue, which handles applications and adoptions.</p><p>For more cats and kittens in the rescue’s other foster homes, visit <a href="https://www.nopawsleftbehindkittyrescue.com/" target="_blank" rel="noopener noreferrer">No Paws Left Behind Kitty Rescue’s website</a> or browse the rescue’s <a href="https://www.petfinder.com/member/us/ca/oakley/no-paws-left-behind-kitty-rescue-ca3018/" target="_blank" rel="noopener noreferrer">Petfinder adoption listings</a>. There are more wonderful cats and kittens to meet, so please don’t be discouraged if our current foster pairs aren’t the right fit.</p><p><a href="./#contact">Contact Paws &amp; Purr Fosters with questions about our current foster kittens.</a></p></section>';
      return;
    }

    if (state.children === "younger" || state.children === "mixed") {
      const possible = pairs.find(pair => pair.profile.kidFit?.younger === "yes")
        || pairs.find(pair => pair.profile.kidFit?.younger === "possible");
      const confirmed = Boolean(possible && possible.profile.kidFit?.younger === "yes");
      if (!possible) {
        resultsHost.innerHTML = noMatchPanel("We don’t have a confirmed match for a home with young children.", "None of our currently available foster pairs has documented compatibility with younger children. Please check No Paws Left Behind Kitty Rescue’s wider adoption listings for other possibilities.");
        return;
      }
      const names = possible.kittens.map(kitten => kitten.name).join(" and ");
      const heading = confirmed ? "A promising match for a home with young children" : "A possible match to discuss with the foster team";
      const message = confirmed
        ? names + " are currently our strongest match for a home with young children based on the information in their profiles. Every introduction should still be supervised, and the rescue can help talk through your household."
        : names + " may be worth discussing, but their compatibility with younger children has not been directly established. Please ask the foster team and rescue before deciding.";
      resultsHost.innerHTML = '<section class="quiz-result-intro"><h3>' + escapeHtml(heading) + '</h3><p>' + escapeHtml(message) + '</p></section>' + pairCard(possible, confirmed ? "Their profile indicates they may be a good fit for a home with younger children. Please discuss your household with the foster team and rescue." : "Their compatibility with younger children has not been directly established.");
      return;
    }

    const ranked = pairs.map(pair => ({pair,score:getScore(pair)})).sort((a,b)=>b.score-a.score);
    const best = ranked.filter(item => item.score >= 0);
    if (!best.length) {
      resultsHost.innerHTML = noMatchPanel("We may need to look beyond our current foster pairs.", "Based on your household details, we do not have a pair we can confidently recommend. That does not mean there is no right kitten for you; it means we should not force a match when the profiles do not give us enough confidence. The rescue has other cats and kittens who may be a better fit.");
      return;
    }
    const topScore = best[0].score;
    const selected = best.filter(item => item.score >= topScore - 2).slice(0,2);
    const otherPetNotice = hasOtherPets() ? '<section class="quiz-info-panel"><h3>A note about other pets in your home</h3><p>We have limited information about how our foster kittens may do with other types of animals, including birds, small animals, and other pets. We do not want to guess about their compatibility. You are welcome to contact us with questions so we can talk through your household. The potential matches below are based on the information we do have and are not a confirmation that a kitten will be safe or comfortable with another species.</p></section>' : "";
    const header = '<div class="quiz-result-intro"><h3>Your most likely matches</h3><p>These pairs appear to line up most closely with the preferences you shared. Please read each profile carefully and contact us with questions about your household before taking the next step. These are only the kittens we personally foster; No Paws Left Behind Kitty Rescue has many other kittens cared for by fellow foster homes, and we encourage you to explore the rescue’s wider listings if you do not see the right fit here.</p></div>';
    resultsHost.innerHTML = (state.pair === "depends" ? pairInfoPanel() : "") + otherPetNotice + header + '<div class="quiz-match-list">' + selected.map(item => pairCard(item.pair, hasCats() && item.pair.profile.catFit === "slow" ? "This pair prefers to be the only cats in the home. They may adjust to resident cats, but introductions should be especially slow and patient." : "")).join("") + '</div>';
  }

  document.querySelector("#quiz-restart").addEventListener("click", () => {
    Object.keys(state).forEach(key => delete state[key]);
    stepIndex = 0;
    quizStarted = false;
    resultsHost.innerHTML = "";
    resultsHost.hidden = true;
    restartWrap.hidden = true;
    stepHost.hidden = false;
    document.querySelector("#quiz-controls").hidden = false;
    renderQuestion();
  });

  nextButton.addEventListener("click", () => {
    if (nextButton.disabled) return;
    const q = currentQuestions[stepIndex];
    if (!state[q.id]) return;
    if (stepIndex < currentQuestions.length - 1) {
      stepIndex++;
      renderQuestion();
    } else {
      renderResults();
    }
  });
  backButton.addEventListener("click", () => {
    if (stepIndex <= 0) return;
    stepIndex--;
    renderQuestion();
  });
  renderQuestion();
})();