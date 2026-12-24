/**
 * Traditional Marriage Portfolio - Main Client Application Logic
 */

document.addEventListener("DOMContentLoaded", () => {
  // 1. Load Data: Prefer LocalStorage (from Admin edits) or fallback to data.js
  let weddingData = null;
  const savedData = localStorage.getItem("TRADITIONAL_WEDDING_DATA");
  if (savedData) {
    try {
      weddingData = JSON.parse(savedData);
    } catch (e) {
      console.warn("Failed to parse saved wedding data from localStorage, using defaults.");
      weddingData = window.DEFAULT_WEDDING_DATA;
    }
  } else {
    weddingData = window.DEFAULT_WEDDING_DATA;
  }

  // Ensure integrations config exists even if loading an older localStorage snapshot
  const defaultIntegrations = (window.DEFAULT_WEDDING_DATA && window.DEFAULT_WEDDING_DATA.integrations) || {};
  weddingData.integrations = {
    ...defaultIntegrations,
    ...(weddingData.integrations || {}),
    email: { ...(defaultIntegrations.email || {}), ...((weddingData.integrations && weddingData.integrations.email) || {}) },
    whatsapp: { ...(defaultIntegrations.whatsapp || {}), ...((weddingData.integrations && weddingData.integrations.whatsapp) || {}) },
    sheet: { ...(defaultIntegrations.sheet || {}), ...((weddingData.integrations && weddingData.integrations.sheet) || {}) },
    database: { ...(defaultIntegrations.database || {}), ...((weddingData.integrations && weddingData.integrations.database) || {}) }
  };

  // 2. Initialize Lucide Icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // 3. Populate Dynamic Content Across the Site
  populateSiteContent(weddingData);

  // 4. Setup Audio Player
  setupAudioPlayer(weddingData.audio);

  // 5. Setup Wax Seal Overlay
  setupWaxSealOverlay();

  // 6. Setup Countdown Timer
  setupCountdownTimer(weddingData.event.date);

  // 7. Setup Gallery & Lightbox
  setupGallery(weddingData.gallery);

  // 8. Setup RSVP Form
  setupRSVPForm(weddingData);

  // 9. Setup Wishes & Guestbook
  setupWishesWall(weddingData);

  // 10. Setup Interactive Calendar and Copy Actions
  setupActionButtons(weddingData);

  // 11. Floating Sparkles Animation
  setupSparkleCanvas();

  // 12. Mobile Menu Navigation
  setupMobileNav();
});

/**
 * Populates all DOM elements from weddingData
 */
function populateSiteContent(data) {
  const { couple, event, dressCode, registry, culturalHighlights, loveStory, schedule } = data;

  // Title & Monograms
  document.title = `${couple.brideFirstName} & ${couple.groomFirstName} | Traditional Marriage Ceremony`;
  setText("page-title", `${couple.brideFirstName} & ${couple.groomFirstName} | Traditional Marriage Ceremony`);
  setText("seal-monogram", couple.monogram || `${couple.brideFirstName[0]} & ${couple.groomFirstName[0]}`);
  setText("nav-monogram", couple.monogram || `${couple.brideFirstName[0]} & ${couple.groomFirstName[0]}`);
  setText("footer-monogram", couple.monogram || `${couple.brideFirstName[0]} & ${couple.groomFirstName[0]}`);

  // Overlay
  setText("overlay-couple-names", `${couple.brideFirstName} & ${couple.groomFirstName}`);
  setText("overlay-ceremony-type", `${event.ceremonyName} (${event.culturalTitle || 'Igba Nkwu'})`);
  setText("overlay-date-location", `${formatDateFriendly(event.date)} • ${event.venueName}`);

  // Navigation & Hero
  setText("nav-couple-names", `${couple.brideFirstName} & ${couple.groomFirstName}`);
  setText("hero-cultural-title", `${event.culturalTitle || 'Igba Nkwu Nwanyi'} Ceremony`);
  setText("hero-bride-name", couple.brideFirstName);
  setText("hero-groom-name", couple.groomFirstName);
  setText("hero-tagline", couple.tagline);
  setText("hero-intro-text", couple.introText);
  setText("hero-hashtag", couple.hashtag);

  // Hero Badges
  setText("hero-date-badge", `${formatDateFriendly(event.date)}`);
  setText("hero-time-badge", event.time);
  setText("hero-venue-badge", event.venueName);

  // Hero Image
  const heroImg = document.getElementById("hero-couple-img");
  if (heroImg && couple.heroImage) {
    heroImg.src = couple.heroImage;
  }

  // Footer
  setText("footer-names", `${couple.brideFirstName} & ${couple.groomFirstName}`);
  setText("footer-hashtag", couple.hashtag);
  setText("current-year", new Date().getFullYear());

  // Cultural Highlights
  renderCulturalHighlights(culturalHighlights);

  // Love Story Timeline
  renderLoveStory(loveStory);

  // Schedule & Venue
  renderSchedule(schedule);
  setText("venue-card-title", event.venueName);
  setText("venue-card-address", event.address);
  const mapsBtn = document.getElementById("btn-google-maps");
  if (mapsBtn && event.googleMapsUrl) {
    mapsBtn.href = event.googleMapsUrl;
  }

  // Dress Code
  setText("dress-code-title", dressCode.theme);
  setText("dress-code-desc", dressCode.description);
  renderDressCodeSwatches(dressCode.swatches);

  // Registry & Bank Details
  setText("registry-note", registry.note);
  renderRegistryAccounts(registry.accounts);
}

/**
 * Helper to safely update text content
 */
function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

/**
 * Formats a YYYY-MM-DD date string nicely
 */
function formatDateFriendly(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

/**
 * Renders Cultural Highlights Rites
 */
function renderCulturalHighlights(items) {
  const container = document.getElementById("cultural-highlights-container");
  if (!container || !items) return;

  container.innerHTML = items.map(item => `
    <div class="glass-card !bg-emerald-900/60 !border-gold-500/30 p-6 rounded-2xl flex items-start gap-4 hover:border-gold-400 transition-all">
      <div class="w-12 h-12 rounded-xl bg-gold-500/10 border border-gold-400/40 text-gold-300 font-serif font-bold text-lg flex items-center justify-center shrink-0">
        ${item.step || '•'}
      </div>
      <div>
        <h3 class="font-serif text-xl font-bold text-gold-200 mb-1">${item.title}</h3>
        <p class="text-xs sm:text-sm text-stone-300 leading-relaxed">${item.desc}</p>
      </div>
    </div>
  `).join("");
}

/**
 * Renders Love Story Timeline
 */
function renderLoveStory(stories) {
  const container = document.getElementById("story-milestones-container");
  if (!container || !stories) return;

  container.innerHTML = stories.map((story, index) => {
    const isEven = index % 2 === 0;
    return `
      <div class="relative flex flex-col md:flex-row items-center gap-8 ${isEven ? 'md:flex-row-reverse' : ''}">
        <!-- Milestone Image -->
        <div class="w-full md:w-1/2">
          <div class="rounded-2xl overflow-hidden p-1.5 bg-gradient-to-tr from-gold-400 to-gold-100 shadow-lg group">
            <img src="${story.image}" alt="${story.title}" class="w-full h-64 object-cover rounded-xl group-hover:scale-105 transition-transform duration-500">
          </div>
        </div>

        <!-- Center Node Icon -->
        <div class="hidden md:flex absolute left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-gold-500 text-white items-center justify-center shadow-md z-10 border-2 border-white">
          <span class="w-2.5 h-2.5 rounded-full bg-white"></span>
        </div>

        <!-- Milestone Text -->
        <div class="w-full md:w-1/2 text-left ${isEven ? 'md:text-right' : 'md:text-left'}">
          <span class="text-xs uppercase tracking-widest font-bold text-gold-700 bg-gold-100/80 px-3 py-1 rounded-full inline-block mb-2">${story.date}</span>
          <h3 class="font-serif text-2xl font-bold text-stone-900 mb-2">${story.title}</h3>
          <p class="text-xs sm:text-sm text-stone-600 leading-relaxed">${story.content}</p>
        </div>
      </div>
    `;
  }).join("");
}

/**
 * Renders Schedule Items
 */
function renderSchedule(schedule) {
  const container = document.getElementById("program-schedule-container");
  if (!container || !schedule) return;

  container.innerHTML = schedule.map(item => `
    <div class="glass-card p-5 flex items-start gap-4 hover:border-gold-400 transition-colors">
      <div class="px-3 py-2 rounded-xl bg-gold-100 text-gold-800 font-mono text-xs font-bold shrink-0">
        ${item.time}
      </div>
      <div>
        <h4 class="font-serif text-lg font-bold text-stone-900 mb-0.5">${item.title}</h4>
        <p class="text-xs text-stone-600 leading-relaxed">${item.detail}</p>
      </div>
    </div>
  `).join("");
}

/**
 * Renders Dress Code Color Swatches
 */
function renderDressCodeSwatches(swatches) {
  const container = document.getElementById("dress-code-swatches");
  if (!container || !swatches) return;

  container.innerHTML = swatches.map(swatch => `
    <div class="glass-card p-5 text-center rounded-2xl group hover:shadow-lg transition-all">
      <div class="w-16 h-16 rounded-full mx-auto mb-3 shadow-md border-2 border-white group-hover:scale-110 transition-transform" style="background-color: ${swatch.hex};"></div>
      <h4 class="font-serif font-bold text-base text-stone-900 mb-0.5">${swatch.name}</h4>
      <p class="text-[11px] font-mono text-stone-500 uppercase tracking-wider mb-1">${swatch.hex}</p>
      <span class="text-[11px] text-gold-700 font-medium block">${swatch.note || ''}</span>
    </div>
  `).join("");
}

/**
 * Renders Registry Accounts with One-Click Copy
 */
function renderRegistryAccounts(accounts) {
  const container = document.getElementById("registry-accounts-container");
  if (!container || !accounts) return;

  container.innerHTML = accounts.map(acc => `
    <div class="glass-card p-6 rounded-2xl border-gold-300 relative">
      <div class="flex items-center justify-between mb-3">
        <span class="text-xs uppercase tracking-wider font-bold text-gold-700">${acc.currency || 'Monetary Gift'}</span>
        <button class="btn-copy-acc px-2.5 py-1 rounded-lg bg-gold-100 hover:bg-gold-200 text-gold-800 text-xs font-semibold flex items-center gap-1 transition-colors" data-acc="${acc.accountNumber}">
          <i data-lucide="copy" class="w-3.5 h-3.5"></i>
          <span>Copy</span>
        </button>
      </div>
      <h4 class="font-serif text-xl font-bold text-stone-900 mb-1">${acc.bankName}</h4>
      <p class="text-xs text-stone-500 mb-2">Account Name: <strong class="text-stone-800">${acc.accountName}</strong></p>
      <div class="p-3 bg-stone-100/80 rounded-xl font-mono text-base font-bold text-stone-800 tracking-wider flex items-center justify-between">
        <span>${acc.accountNumber}</span>
        <span class="text-xs text-stone-400 font-sans font-normal">Sort: ${acc.sortCode || 'N/A'}</span>
      </div>
    </div>
  `).join("");

  // Attach click listeners for copy
  container.querySelectorAll(".btn-copy-acc").forEach(btn => {
    btn.addEventListener("click", () => {
      const accNum = btn.getAttribute("data-acc");
      navigator.clipboard.writeText(accNum).then(() => {
        const originalText = btn.innerHTML;
        btn.innerHTML = `<i data-lucide="check" class="w-3.5 h-3.5"></i><span>Copied!</span>`;
        if (window.lucide) window.lucide.createIcons();
        setTimeout(() => {
          btn.innerHTML = originalText;
          if (window.lucide) window.lucide.createIcons();
        }, 2000);
      });
    });
  });

  if (window.lucide) window.lucide.createIcons();
}

/**
 * Setup Audio Player
 */
function setupAudioPlayer(audioConfig) {
  const audio = document.getElementById("bg-audio");
  const musicToggle = document.getElementById("music-toggle-btn");
  const vinylIcon = document.getElementById("vinyl-icon");
  const musicStatusText = document.getElementById("music-status-text");
  const musicTitleText = document.getElementById("music-title-text");

  if (!audio || !musicToggle || !audioConfig) return;

  audio.src = audioConfig.url;
  if (musicTitleText) musicTitleText.textContent = audioConfig.title || "Traditional Melodies";

  let isPlaying = false;

  function playAudio() {
    audio.play().then(() => {
      isPlaying = true;
      vinylIcon.classList.remove("vinyl-paused");
      if (musicStatusText) musicStatusText.textContent = "Playing";
    }).catch(err => {
      console.log("Audio autoplay prevented by browser:", err);
      isPlaying = false;
      vinylIcon.classList.add("vinyl-paused");
      if (musicStatusText) musicStatusText.textContent = "Tap to Play";
    });
  }

  function pauseAudio() {
    audio.pause();
    isPlaying = false;
    vinylIcon.classList.add("vinyl-paused");
    if (musicStatusText) musicStatusText.textContent = "Paused";
  }

  musicToggle.addEventListener("click", () => {
    if (isPlaying) {
      pauseAudio();
    } else {
      playAudio();
    }
  });

  // Expose playAudio globally so the wax seal overlay can start it
  window.triggerWeddingAudio = playAudio;
}

/**
 * Setup Wax Seal Overlay & Reveal Action
 */
function setupWaxSealOverlay() {
  const overlay = document.getElementById("invitation-envelope-overlay");
  const btnSeal = document.getElementById("btn-open-envelope");
  const btnReveal = document.getElementById("btn-reveal-invitation");

  function unlockInvitation() {
    // Confetti effect
    if (window.confetti) {
      window.confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#D4AF37', '#0C3B2B', '#F5E7A9', '#631B27']
      });
    }

    // Try starting music
    if (window.triggerWeddingAudio) {
      window.triggerWeddingAudio();
    }

    // Hide overlay with smooth fade
    overlay.style.opacity = "0";
    overlay.style.visibility = "hidden";
    setTimeout(() => {
      overlay.style.display = "none";
    }, 800);
  }

  if (btnSeal) btnSeal.addEventListener("click", unlockInvitation);
  if (btnReveal) btnReveal.addEventListener("click", unlockInvitation);
}

/**
 * Live Countdown Timer
 */
function setupCountdownTimer(dateStr) {
  if (!dateStr) return;

  const targetDate = new Date(`${dateStr}T13:00:00`).getTime();

  function update() {
    const now = new Date().getTime();
    const difference = targetDate - now;

    if (difference <= 0) {
      setText("cd-days", "00");
      setText("cd-hours", "00");
      setText("cd-minutes", "00");
      setText("cd-seconds", "00");
      return;
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((difference % (1000 * 60)) / 1000);

    setText("cd-days", String(days).padStart(2, "0"));
    setText("cd-hours", String(hours).padStart(2, "0"));
    setText("cd-minutes", String(minutes).padStart(2, "0"));
    setText("cd-seconds", String(seconds).padStart(2, "0"));
  }

  update();
  setInterval(update, 1000);
}

/**
 * Setup Photo Gallery & Lightbox
 */
function setupGallery(galleryItems) {
  const grid = document.getElementById("gallery-grid");
  const tabs = document.querySelectorAll(".gallery-tab");
  const lightbox = document.getElementById("lightbox-modal");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");

  if (!grid || !galleryItems) return;

  function render(filter = "all") {
    const filtered = filter === "all" ? galleryItems : galleryItems.filter(item => item.category === filter);
    grid.innerHTML = filtered.map(item => `
      <div class="relative group cursor-pointer overflow-hidden rounded-2xl shadow-md border border-gold-200/80 bg-stone-100 gallery-card" data-url="${item.url}" data-caption="${item.caption}">
        <img src="${item.url}" alt="${item.caption}" class="w-full h-72 object-cover group-hover:scale-105 transition-transform duration-500">
        <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-5 text-white">
          <p class="font-serif text-lg font-bold">${item.caption}</p>
          <span class="text-[10px] uppercase tracking-wider text-gold-300 font-bold">${item.category}</span>
        </div>
      </div>
    `).join("");

    // Lightbox click triggers
    grid.querySelectorAll(".gallery-card").forEach(card => {
      card.addEventListener("click", () => {
        const url = card.getAttribute("data-url");
        const cap = card.getAttribute("data-caption");
        lightboxImg.src = url;
        lightboxCaption.textContent = cap;
        lightbox.classList.add("active");
      });
    });
  }

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => {
        t.classList.remove("active", "bg-gold-600", "text-white");
        t.classList.add("bg-white", "text-stone-600");
      });
      tab.classList.add("active", "bg-gold-600", "text-white");
      tab.classList.remove("bg-white", "text-stone-600");
      render(tab.getAttribute("data-filter"));
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", () => lightbox.classList.remove("active"));
  }
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.classList.remove("active");
  });

  render("all");
}

/**
 * Build a formatted WhatsApp message URL for RSVPs or Wishes
 */
function buildWhatsAppUrl(data, kind, payload) {
  const rawPhone = (data.integrations && data.integrations.whatsapp && data.integrations.whatsapp.phoneNumber) || "";
  const phone = rawPhone.replace(/[^\d]/g, "");
  if (!phone) return null;

  const coupleNames = `${data.couple.brideFirstName} & ${data.couple.groomFirstName}`;
  const lines = kind === "rsvp"
    ? [
        `*Wedding RSVP - ${coupleNames}*`,
        `Name: ${payload.name}`,
        `Status: ${payload.status === "attending" ? "Joyfully Attending" : "Regretfully Declined"}`,
        payload.status === "attending" ? `Guests: ${payload.guests}` : null,
        payload.phone ? `Phone: ${payload.phone}` : null,
        payload.email ? `Email: ${payload.email}` : null,
        payload.note ? `Note: ${payload.note}` : null
      ]
    : [
        `*Goodwill Blessing - ${coupleNames}*`,
        `From: ${payload.name}`,
        `Message: "${payload.message}"`
      ];

  const text = encodeURIComponent(lines.filter(Boolean).join("\n"));
  return `https://wa.me/${phone}?text=${text}`;
}

/**
 * Deliver RSVP or Wish to the configured optional external channel
 */
async function deliverSubmission(data, kind, payload) {
  const cfg = data.integrations || { mode: "local" };
  const mode = cfg.mode || "local";

  if (mode === "local") {
    return { ok: true, channel: "local" };
  }
  if (kind === "wish" && cfg.sendWishesToo === false) {
    return { ok: true, channel: "local" };
  }

  const coupleNames = `${data.couple.brideFirstName} & ${data.couple.groomFirstName}`;

  if (mode === "whatsapp") {
    const whatsappUrl = buildWhatsAppUrl(data, kind, payload);
    if (!whatsappUrl) {
      return { ok: false, channel: "whatsapp", reason: "WhatsApp number not configured" };
    }
    if (cfg.whatsapp && cfg.whatsapp.autoOpen) {
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    }
    return { ok: true, channel: "whatsapp", whatsappUrl };
  }

  if (mode === "email") {
    const emailCfg = cfg.email || {};
    const subject = kind === "rsvp"
      ? `New Wedding RSVP (${payload.status}) - ${payload.name} | ${coupleNames}`
      : `New Wedding Blessing from ${payload.name} | ${coupleNames}`;

    if (emailCfg.provider === "formspree") {
      if (!emailCfg.formspreeEndpoint) {
        return { ok: false, channel: "email", reason: "Formspree endpoint missing" };
      }
      const res = await fetch(emailCfg.formspreeEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ _subject: subject, type: kind, ...payload })
      });
      return { ok: res.ok, channel: "email" };
    }

    // Default email provider: Web3Forms
    if (!emailCfg.web3formsKey) {
      return { ok: false, channel: "email", reason: "Web3Forms access key missing" };
    }
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        access_key: emailCfg.web3formsKey,
        subject,
        from_name: `${coupleNames} Wedding Site`,
        type: kind,
        ...payload
      })
    });
    const json = await res.json().catch(() => ({}));
    return { ok: res.ok && json.success !== false, channel: "email" };
  }

  if (mode === "sheet") {
    const webhookUrl = cfg.sheet && cfg.sheet.webhookUrl;
    if (!webhookUrl) {
      return { ok: false, channel: "sheet", reason: "Google Sheet Web App URL missing" };
    }
    // Google Apps Script Web Apps do not return CORS preflight headers for application/json
    await fetch(webhookUrl, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ type: kind, couple: coupleNames, ...payload })
    });
    return { ok: true, channel: "sheet" };
  }

  if (mode === "database") {
    const db = cfg.database || {};
    if (!db.supabaseUrl || !db.supabaseAnonKey) {
      return { ok: false, channel: "database", reason: "Supabase URL or key missing" };
    }
    const baseUrl = db.supabaseUrl.replace(/\/+$/, "");
    const table = db.tableName || "wedding_submissions";
    const row = {
      type: kind,
      name: payload.name,
      email: payload.email || null,
      phone: payload.phone || null,
      status: payload.status || null,
      guests: typeof payload.guests === "number" ? payload.guests : null,
      message: kind === "rsvp" ? (payload.note || null) : (payload.message || null),
      couple_hashtag: data.couple.hashtag || null,
      submitted_at: payload.createdAt || new Date().toISOString()
    };

    const res = await fetch(`${baseUrl}/rest/v1/${encodeURIComponent(table)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": db.supabaseAnonKey,
        "Authorization": `Bearer ${db.supabaseAnonKey}`,
        "Prefer": "return=minimal"
      },
      body: JSON.stringify(row)
    });
    return { ok: res.ok, channel: "database" };
  }

  return { ok: true, channel: "local" };
}

/**
 * Setup RSVP Form
 */
function setupRSVPForm(data) {
  const form = document.getElementById("rsvp-form");
  const successBox = document.getElementById("rsvp-success-message");
  const deliveryNote = document.getElementById("rsvp-delivery-note");
  const waAction = document.getElementById("rsvp-whatsapp-action");
  const waLink = document.getElementById("rsvp-whatsapp-link");
  const submitBtn = document.getElementById("rsvp-submit-btn");
  const submitLabel = document.getElementById("rsvp-submit-label");
  const statusInputs = document.querySelectorAll('input[name="rsvp-status"]');
  const guestGroup = document.getElementById("guest-count-group");

  if (!form) return;

  statusInputs.forEach(input => {
    input.addEventListener("change", (e) => {
      if (e.target.value === "declined") {
        guestGroup.style.display = "none";
      } else {
        guestGroup.style.display = "block";
      }
    });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("rsvp-name").value.trim();
    const email = document.getElementById("rsvp-email").value.trim();
    const phone = document.getElementById("rsvp-phone").value.trim();
    const status = document.querySelector('input[name="rsvp-status"]:checked').value;
    const guests = parseInt(document.getElementById("rsvp-guests").value) || 1;
    const note = document.getElementById("rsvp-note").value.trim();

    const newRSVP = {
      id: "rsvp-" + Date.now(),
      name,
      email,
      phone,
      status,
      guests: status === "attending" ? guests : 0,
      note,
      createdAt: new Date().toISOString()
    };

    // Always save locally as backup
    data.rsvps = data.rsvps || [];
    data.rsvps.unshift(newRSVP);
    localStorage.setItem("TRADITIONAL_WEDDING_DATA", JSON.stringify(data));

    if (submitBtn) submitBtn.disabled = true;
    if (submitLabel) submitLabel.textContent = "Sending...";

    let result = { ok: true, channel: "local" };
    try {
      result = await deliverSubmission(data, "rsvp", newRSVP);
    } catch (err) {
      console.warn("External RSVP delivery failed, saved locally:", err);
      result = { ok: false, channel: data.integrations?.mode || "local" };
    }

    if (submitBtn) submitBtn.disabled = false;
    if (submitLabel) submitLabel.textContent = "Submit RSVP";

    if (deliveryNote) {
      if (result.channel === "whatsapp" && result.whatsappUrl) {
        deliveryNote.textContent = "Your RSVP is ready! Tap the button below to send it directly to the couple on WhatsApp.";
        if (waAction && waLink) {
          waLink.href = result.whatsappUrl;
          waAction.classList.remove("hidden");
        }
      } else if (result.ok && result.channel !== "local") {
        deliveryNote.textContent = "Thank you so much! Your RSVP has been delivered directly to the couple. We cannot wait to celebrate with you!";
      } else if (!result.ok) {
        deliveryNote.textContent = "Your RSVP was saved on this device, though external delivery could not complete right now.";
      }
    }

    // Show celebration confetti
    if (window.confetti && status === "attending") {
      window.confetti({
        particleCount: 90,
        spread: 80,
        origin: { y: 0.7 },
        colors: ['#D4AF37', '#0C3B2B', '#E1C96A']
      });
    }

    form.reset();
    form.style.display = "none";
    successBox.classList.remove("hidden");
    if (window.lucide) window.lucide.createIcons();
  });
}

/**
 * Setup Goodwill Wishes & Guestbook Wall
 */
function setupWishesWall(data) {
  const form = document.getElementById("wish-form");
  const container = document.getElementById("wishes-wall-container");
  const feedbackBox = document.getElementById("wish-feedback-message");
  const deliveryNote = document.getElementById("wish-delivery-note");
  const waAction = document.getElementById("wish-whatsapp-action");
  const waLink = document.getElementById("wish-whatsapp-link");
  const submitBtn = document.getElementById("wish-submit-btn");
  const submitLabel = document.getElementById("wish-submit-label");

  if (!container) return;

  function renderWishes() {
    const list = data.wishes || [];
    if (list.length === 0) {
      container.innerHTML = `
        <div class="glass-card p-8 text-center text-stone-500 text-sm">
          Be the first beloved guest to write a blessing for the couple!
        </div>
      `;
      return;
    }

    container.innerHTML = list.map((w, index) => `
      <div class="glass-card p-5 rounded-2xl relative hover:border-gold-400 transition-colors">
        <div class="flex items-center justify-between mb-2">
          <h4 class="font-serif font-bold text-base text-stone-900">${w.name}</h4>
          <span class="text-[10px] text-stone-400 font-mono">${w.date || 'Recent'}</span>
        </div>
        <p class="text-xs sm:text-sm text-stone-700 leading-relaxed italic mb-3">"${w.message}"</p>
        <div class="flex items-center justify-end">
          <button class="wish-like-btn flex items-center gap-1.5 text-xs text-gold-700 hover:text-red-500 transition-colors font-semibold px-2.5 py-1 rounded-full bg-gold-50" data-idx="${index}">
            <i data-lucide="heart" class="w-3.5 h-3.5 fill-current"></i>
            <span>${w.hearts || 0}</span>
          </button>
        </div>
      </div>
    `).join("");

    // Attach like listeners
    container.querySelectorAll(".wish-like-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.getAttribute("data-idx"));
        list[idx].hearts = (list[idx].hearts || 0) + 1;
        localStorage.setItem("TRADITIONAL_WEDDING_DATA", JSON.stringify(data));
        renderWishes();
      });
    });

    if (window.lucide) window.lucide.createIcons();
  }

  // If Supabase database mode is enabled, try loading shared cloud wishes
  async function loadCloudWishesIfEnabled() {
    const cfg = data.integrations || {};
    const db = cfg.database || {};
    if (cfg.mode !== "database" || !db.supabaseUrl || !db.supabaseAnonKey) return;

    try {
      const baseUrl = db.supabaseUrl.replace(/\/+$/, "");
      const table = db.tableName || "wedding_submissions";
      const res = await fetch(`${baseUrl}/rest/v1/${encodeURIComponent(table)}?type=eq.wish&order=submitted_at.desc&limit=50`, {
        headers: {
          "apikey": db.supabaseAnonKey,
          "Authorization": `Bearer ${db.supabaseAnonKey}`
        }
      });
      if (!res.ok) return;
      const rows = await res.json();
      if (Array.isArray(rows) && rows.length > 0) {
        data.wishes = rows.map(r => ({
          id: "cloud-" + (r.id || r.submitted_at),
          name: r.name,
          message: r.message || "",
          hearts: 1,
          date: r.submitted_at
            ? new Date(r.submitted_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
            : "Recent"
        }));
        renderWishes();
      }
    } catch (err) {
      console.warn("Could not load cloud wishes, showing local wishes:", err);
    }
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const author = document.getElementById("wish-author").value.trim();
      const message = document.getElementById("wish-message").value.trim();

      const newWish = {
        id: "wish-" + Date.now(),
        name: author,
        message,
        hearts: 1,
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        createdAt: new Date().toISOString()
      };

      data.wishes = data.wishes || [];
      data.wishes.unshift(newWish);
      localStorage.setItem("TRADITIONAL_WEDDING_DATA", JSON.stringify(data));

      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = "Posting...";

      let result = { ok: true, channel: "local" };
      try {
        result = await deliverSubmission(data, "wish", newWish);
      } catch (err) {
        console.warn("External wish delivery failed, saved locally:", err);
        result = { ok: false, channel: data.integrations?.mode || "local" };
      }

      if (submitBtn) submitBtn.disabled = false;
      if (submitLabel) submitLabel.textContent = "Post Your Blessing";

      if (feedbackBox && deliveryNote) {
        feedbackBox.classList.remove("hidden");
        if (waAction) waAction.classList.add("hidden");

        if (result.channel === "whatsapp" && result.whatsappUrl) {
          deliveryNote.textContent = "Your blessing was posted! Tap below to also send it on WhatsApp:";
          if (waAction && waLink) {
            waLink.href = result.whatsappUrl;
            waAction.classList.remove("hidden");
          }
        } else if (result.ok && result.channel !== "local") {
          deliveryNote.textContent = "Thank you! Your blessing has been posted and delivered to the couple.";
        } else {
          deliveryNote.textContent = "Your blessing has been added to the wall!";
        }
      }

      form.reset();
      renderWishes();

      if (window.confetti) {
        window.confetti({ particleCount: 40, spread: 50, origin: { y: 0.8 } });
      }
      if (window.lucide) window.lucide.createIcons();
    });
  }

  renderWishes();
  loadCloudWishesIfEnabled();
}

/**
 * Setup Calendar and Direct Action Buttons
 */
function setupActionButtons(data) {
  const btnCalendar = document.getElementById("btn-add-calendar");
  if (!btnCalendar) return;

  btnCalendar.addEventListener("click", () => {
    const { couple, event } = data;
    const title = encodeURIComponent(`${event.ceremonyName}: ${couple.brideFirstName} & ${couple.groomFirstName}`);
    const details = encodeURIComponent(`${couple.tagline}\n\nVenue: ${event.venueName}, ${event.address}`);
    const location = encodeURIComponent(`${event.venueName}, ${event.address}`);
    
    // Construct Google Calendar Link
    // Date formatted as YYYYMMDDTHHmmssZ
    const cleanDate = event.date.replace(/-/g, "");
    const startTime = `${cleanDate}T120000Z`;
    const endTime = `${cleanDate}T200000Z`;

    const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${startTime}/${endTime}&details=${details}&location=${location}`;
    window.open(gcalUrl, "_blank");
  });
}

/**
 * Setup Floating Golden Sparkles Canvas
 */
function setupSparkleCanvas() {
  const canvas = document.getElementById("sparkle-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let width = canvas.width = canvas.offsetWidth;
  let height = canvas.height = canvas.offsetHeight;

  window.addEventListener("resize", () => {
    width = canvas.width = canvas.offsetWidth;
    height = canvas.height = canvas.offsetHeight;
  });

  const particles = Array.from({ length: 35 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    size: Math.random() * 2.5 + 0.5,
    speedY: Math.random() * 0.4 + 0.1,
    speedX: (Math.random() - 0.5) * 0.3,
    alpha: Math.random() * 0.7 + 0.2,
    alphaChange: (Math.random() * 0.01 + 0.005) * (Math.random() > 0.5 ? 1 : -1)
  }));

  function animate() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach(p => {
      p.y -= p.speedY;
      p.x += p.speedX;
      p.alpha += p.alphaChange;

      if (p.alpha <= 0.1 || p.alpha >= 0.8) p.alphaChange *= -1;
      if (p.y < 0) p.y = height;
      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(212, 175, 55, ${p.alpha})`;
      ctx.shadowBlur = 6;
      ctx.shadowColor = "rgba(212, 175, 55, 0.6)";
      ctx.fill();
    });
    requestAnimationFrame(animate);
  }

  animate();
}

/**
 * Mobile Navigation Drawer Toggle
 */
function setupMobileNav() {
  const btn = document.getElementById("mobile-menu-btn");
  const menu = document.getElementById("mobile-menu");
  if (!btn || !menu) return;

  btn.addEventListener("click", () => {
    menu.classList.toggle("hidden");
  });

  menu.querySelectorAll(".mobile-nav-link").forEach(link => {
    link.addEventListener("click", () => {
      menu.classList.add("hidden");
    });
  });
}
