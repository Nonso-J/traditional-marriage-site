/**
 * Traditional Marriage Portfolio - Admin Portal Script
 */

/**
 * Helper to compress image files from device using an offscreen canvas
 * Keeps localStorage usage small and prevents quota errors
 */
function compressImageFile(file, maxWidth = 1200, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      return reject(new Error("Selected file is not an image."));
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        if (width > maxWidth || height > maxWidth) {
          if (width > height) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          } else {
            width = Math.round((width * maxWidth) / height);
            height = maxWidth;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => reject(new Error("Failed to load image."));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  // 1. Load Data
  let weddingData = null;
  const saved = localStorage.getItem("TRADITIONAL_WEDDING_DATA");
  if (saved) {
    try {
      weddingData = JSON.parse(saved);
    } catch (e) {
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

  // 3. Check Authentication State
  setupAuth(weddingData);

  // 4. Setup Tab Switching
  setupTabs();

  // 5. Populate Forms and Lists
  populateAdminForms(weddingData);

  // 6. Setup Story, Schedule, Swatch, Gallery, Account Editors
  setupDynamicEditors(weddingData);

  // 7. Setup RSVP Table & CSV Export
  setupRSVPManager(weddingData);

  // 8. Setup Wishes Moderation
  const refreshWishesUI = setupWishesManager(weddingData);

  // 8B. Setup Optional Response Delivery Integrations
  setupIntegrationsEditor(weddingData);

  // 9. Setup Global Save & Data Export
  setupExportAndSave(weddingData);

  // 10. Setup Security Form
  setupSecurity(weddingData);

  // Attach cloud sync listeners if available
  const btnSyncRsvps = document.getElementById("btn-sync-cloud-rsvps");
  if (btnSyncRsvps) {
    btnSyncRsvps.addEventListener("click", () => syncFromSupabase(weddingData, "rsvp", btnSyncRsvps, () => setupRSVPManager(weddingData)));
  }
  const btnSyncWishes = document.getElementById("btn-sync-cloud-wishes");
  if (btnSyncWishes) {
    btnSyncWishes.addEventListener("click", () => syncFromSupabase(weddingData, "wish", btnSyncWishes, refreshWishesUI));
  }
});

/**
 * Authentication handling
 */
function setupAuth(data) {
  const modal = document.getElementById("admin-login-modal");
  const dashboard = document.getElementById("admin-dashboard-container");
  const loginForm = document.getElementById("login-form");
  const pwdInput = document.getElementById("login-password");
  const errBox = document.getElementById("login-error");
  const toggleBtn = document.getElementById("toggle-pwd-btn");
  const logoutBtn = document.getElementById("btn-logout");

  const correctPassword = data.adminPassword || "foreverlove2025";

  // Check if session already authenticated in this session
  if (sessionStorage.getItem("ADMIN_AUTHENTICATED") === "true") {
    modal.classList.add("hidden");
    dashboard.classList.remove("hidden");
  }

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (pwdInput.value === correctPassword) {
      sessionStorage.setItem("ADMIN_AUTHENTICATED", "true");
      modal.classList.add("hidden");
      dashboard.classList.remove("hidden");
      errBox.classList.add("hidden");
    } else {
      errBox.classList.remove("hidden");
    }
  });

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      pwdInput.type = pwdInput.type === "password" ? "text" : "password";
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      sessionStorage.removeItem("ADMIN_AUTHENTICATED");
      window.location.reload();
    });
  }
}

/**
 * Tab Navigation
 */
function setupTabs() {
  const tabs = document.querySelectorAll(".admin-tab");
  const panes = document.querySelectorAll(".tab-pane");

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");

      const targetId = tab.getAttribute("data-target");
      panes.forEach(pane => {
        if (pane.id === targetId) {
          pane.classList.remove("hidden");
        } else {
          pane.classList.add("hidden");
        }
      });
    });
  });
}

/**
 * Populate Form Fields
 */
function populateAdminForms(data) {
  const { couple, event, audio, dressCode, registry } = data;

  // Couple
  setVal("f-brideFirstName", couple.brideFirstName);
  setVal("f-brideLastName", couple.brideLastName);
  setVal("f-groomFirstName", couple.groomFirstName);
  setVal("f-groomLastName", couple.groomLastName);
  setVal("f-monogram", couple.monogram);
  setVal("f-hashtag", couple.hashtag);
  setVal("f-tagline", couple.tagline);
  setVal("f-introText", couple.introText);
  setVal("f-heroImage", couple.heroImage);

  // Hero Image Preview & File Upload
  const heroImgPreview = document.getElementById("hero-img-preview");
  const heroFileInput = document.getElementById("hero-file-input");
  const heroUrlInput = document.getElementById("f-heroImage");

  if (heroImgPreview && couple.heroImage) {
    heroImgPreview.src = couple.heroImage;
  }

  if (heroFileInput) {
    heroFileInput.addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const compressed = await compressImageFile(file);
        if (heroUrlInput) heroUrlInput.value = compressed;
        if (heroImgPreview) heroImgPreview.src = compressed;
        data.couple.heroImage = compressed;
        saveData(data);
      } catch (err) {
        alert("Could not process image: " + err.message);
      }
    });
  }

  if (heroUrlInput) {
    heroUrlInput.addEventListener("input", (e) => {
      if (heroImgPreview) heroImgPreview.src = e.target.value;
      data.couple.heroImage = e.target.value;
    });
  }

  // Event
  setVal("f-ceremonyName", event.ceremonyName);
  setVal("f-culturalTitle", event.culturalTitle);
  setVal("f-date", event.date);
  setVal("f-time", event.time);
  setVal("f-venueName", event.venueName);
  setVal("f-address", event.address);
  setVal("f-googleMapsUrl", event.googleMapsUrl);

  // Audio
  if (audio) {
    setVal("f-audioTitle", audio.title);
    setVal("f-audioArtist", audio.artist);
    setVal("f-audioUrl", audio.url);
  }

  // Dress Code
  if (dressCode) {
    setVal("f-dressTheme", dressCode.theme);
    setVal("f-dressDesc", dressCode.description);
  }

  // Registry
  if (registry) {
    setVal("f-registryNote", registry.note);
  }

  // Integrations
  const cfg = data.integrations || {};
  const modeRadio = document.querySelector(`input[name="integration-mode"][value="${cfg.mode || 'local'}"]`);
  if (modeRadio) modeRadio.checked = true;
  const wishesToggle = document.getElementById("f-sendWishesToo");
  if (wishesToggle) wishesToggle.checked = cfg.sendWishesToo !== false;

  setVal("f-emailProvider", (cfg.email && cfg.email.provider) || "web3forms");
  setVal("f-web3formsKey", cfg.email && cfg.email.web3formsKey);
  setVal("f-formspreeEndpoint", cfg.email && cfg.email.formspreeEndpoint);
  setVal("f-waPhone", cfg.whatsapp && cfg.whatsapp.phoneNumber);
  const waAuto = document.getElementById("f-waAutoOpen");
  if (waAuto) waAuto.checked = !!(cfg.whatsapp && cfg.whatsapp.autoOpen);
  setVal("f-sheetWebhook", cfg.sheet && cfg.sheet.webhookUrl);
  setVal("f-supabaseUrl", cfg.database && cfg.database.supabaseUrl);
  setVal("f-supabaseKey", cfg.database && cfg.database.supabaseAnonKey);
  setVal("f-supabaseTable", (cfg.database && cfg.database.tableName) || "wedding_submissions");
}

function setVal(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val || "";
}

/**
 * Read form inputs back into weddingData
 */
function syncFormsToData(data) {
  data.couple.brideFirstName = document.getElementById("f-brideFirstName").value.trim();
  data.couple.brideLastName = document.getElementById("f-brideLastName").value.trim();
  data.couple.groomFirstName = document.getElementById("f-groomFirstName").value.trim();
  data.couple.groomLastName = document.getElementById("f-groomLastName").value.trim();
  data.couple.monogram = document.getElementById("f-monogram").value.trim();
  data.couple.hashtag = document.getElementById("f-hashtag").value.trim();
  data.couple.tagline = document.getElementById("f-tagline").value.trim();
  data.couple.introText = document.getElementById("f-introText").value.trim();
  data.couple.heroImage = document.getElementById("f-heroImage").value.trim();

  data.event.ceremonyName = document.getElementById("f-ceremonyName").value.trim();
  data.event.culturalTitle = document.getElementById("f-culturalTitle").value.trim();
  data.event.date = document.getElementById("f-date").value.trim();
  data.event.time = document.getElementById("f-time").value.trim();
  data.event.venueName = document.getElementById("f-venueName").value.trim();
  data.event.address = document.getElementById("f-address").value.trim();
  data.event.googleMapsUrl = document.getElementById("f-googleMapsUrl").value.trim();

  data.audio = data.audio || {};
  data.audio.title = document.getElementById("f-audioTitle").value.trim();
  data.audio.artist = document.getElementById("f-audioArtist").value.trim();
  data.audio.url = document.getElementById("f-audioUrl").value.trim();

  data.dressCode = data.dressCode || {};
  data.dressCode.theme = document.getElementById("f-dressTheme").value.trim();
  data.dressCode.description = document.getElementById("f-dressDesc").value.trim();

  data.registry = data.registry || {};
  data.registry.note = document.getElementById("f-registryNote").value.trim();

  const selectedMode = document.querySelector('input[name="integration-mode"]:checked');
  const modeVal = selectedMode ? selectedMode.value : "local";
  data.integrations = {
    mode: modeVal,
    sendWishesToo: !!document.getElementById("f-sendWishesToo")?.checked,
    email: {
      provider: document.getElementById("f-emailProvider")?.value || "web3forms",
      web3formsKey: document.getElementById("f-web3formsKey")?.value.trim() || "",
      formspreeEndpoint: document.getElementById("f-formspreeEndpoint")?.value.trim() || ""
    },
    whatsapp: {
      phoneNumber: document.getElementById("f-waPhone")?.value.trim() || "",
      autoOpen: !!document.getElementById("f-waAutoOpen")?.checked
    },
    sheet: {
      webhookUrl: document.getElementById("f-sheetWebhook")?.value.trim() || ""
    },
    database: {
      supabaseUrl: document.getElementById("f-supabaseUrl")?.value.trim() || "",
      supabaseAnonKey: document.getElementById("f-supabaseKey")?.value.trim() || "",
      tableName: document.getElementById("f-supabaseTable")?.value.trim() || "wedding_submissions"
    }
  };
  updateIntegrationUIState(modeVal);
}

/**
 * Dynamic Editors (Story, Schedule, Swatches, Gallery, Accounts)
 */
function setupDynamicEditors(data) {
  renderStoryEditor(data);
  renderScheduleEditor(data);
  renderSwatchesEditor(data);
  renderGalleryEditor(data);
  renderAccountsEditor(data);

  // Add Milestone
  const btnAddStory = document.getElementById("btn-add-story");
  if (btnAddStory) {
    btnAddStory.addEventListener("click", () => {
      data.loveStory = data.loveStory || [];
      data.loveStory.push({
        id: "story-" + Date.now(),
        date: "New Milestone Date",
        title: "Milestone Title",
        image: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=800&q=80",
        content: "Write your milestone reflection here..."
      });
      renderStoryEditor(data);
      saveData(data);
      if (window.lucide) window.lucide.createIcons();
    });
  }

  // Add Program Item
  const btnAddSchedule = document.getElementById("btn-add-schedule");
  if (btnAddSchedule) {
    btnAddSchedule.addEventListener("click", () => {
      data.schedule = data.schedule || [];
      data.schedule.push({
        time: "6:00 PM",
        title: "New Program Event",
        detail: "Event description..."
      });
      renderScheduleEditor(data);
      saveData(data);
    });
  }

  // Add Swatch
  const btnAddSwatch = document.getElementById("btn-add-swatch");
  if (btnAddSwatch) {
    btnAddSwatch.addEventListener("click", () => {
      data.dressCode.swatches = data.dressCode.swatches || [];
      data.dressCode.swatches.push({
        name: "New Color",
        hex: "#D4AF37",
        note: "Family & Guests"
      });
      renderSwatchesEditor(data);
      saveData(data);
    });
  }

  // Setup Gallery New Photo Composer
  setupGalleryComposer(data);

  // Add Bank Account
  const btnAddAccount = document.getElementById("btn-add-account");
  if (btnAddAccount) {
    btnAddAccount.addEventListener("click", () => {
      data.registry.accounts = data.registry.accounts || [];
      data.registry.accounts.push({
        bankName: "Bank Name",
        accountName: "Account Holder Name",
        accountNumber: "0000000000",
        sortCode: "000",
        currency: "NGN (Naira)"
      });
      renderAccountsEditor(data);
      saveData(data);
    });
  }
}

/**
 * Setup Gallery Composer (File Upload & URL with Preview)
 */
function setupGalleryComposer(data) {
  const newPhotoFileInput = document.getElementById("new-photo-file-input");
  const newPhotoUrlInput = document.getElementById("new-photo-url-input");
  const newPhotoPreview = document.getElementById("new-photo-preview");
  const newPhotoPlaceholder = document.getElementById("new-photo-preview-placeholder");
  const newPhotoCaptionInput = document.getElementById("new-photo-caption-input");
  const newPhotoCategoryInput = document.getElementById("new-photo-category-input");
  const btnSubmitNewPhoto = document.getElementById("btn-submit-new-photo");

  let activePhotoData = "";

  if (newPhotoFileInput) {
    newPhotoFileInput.addEventListener("change", async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        const compressed = await compressImageFile(file);
        activePhotoData = compressed;
        if (newPhotoUrlInput) newPhotoUrlInput.value = "(Image file selected: " + file.name + ")";
        if (newPhotoPreview) {
          newPhotoPreview.src = compressed;
          newPhotoPreview.classList.remove("hidden");
        }
        if (newPhotoPlaceholder) newPhotoPlaceholder.classList.add("hidden");

        // Suggest clean caption from file name if empty
        if (newPhotoCaptionInput && !newPhotoCaptionInput.value.trim()) {
          const clean = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
          newPhotoCaptionInput.value = clean.charAt(0).toUpperCase() + clean.slice(1);
        }
      } catch (err) {
        alert("Error reading photo file: " + err.message);
      }
    });
  }

  if (newPhotoUrlInput) {
    newPhotoUrlInput.addEventListener("input", (e) => {
      const url = e.target.value.trim();
      if (url && (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("data:image/"))) {
        activePhotoData = url;
        if (newPhotoPreview) {
          newPhotoPreview.src = url;
          newPhotoPreview.classList.remove("hidden");
        }
        if (newPhotoPlaceholder) newPhotoPlaceholder.classList.add("hidden");
      }
    });
  }

  if (btnSubmitNewPhoto) {
    btnSubmitNewPhoto.addEventListener("click", () => {
      const finalUrl = activePhotoData || (newPhotoUrlInput ? newPhotoUrlInput.value.trim() : "");
      if (!finalUrl || finalUrl.startsWith("(Image file selected")) {
        alert("Please select an image file from your device or paste an image URL first!");
        return;
      }

      const caption = (newPhotoCaptionInput && newPhotoCaptionInput.value.trim()) || "Traditional Ceremony Moment";
      const category = (newPhotoCategoryInput && newPhotoCategoryInput.value) || "traditional";

      data.gallery = data.gallery || [];
      data.gallery.unshift({
        id: "img-" + Date.now(),
        url: finalUrl,
        caption: caption,
        category: category
      });

      // Reset composer
      activePhotoData = "";
      if (newPhotoUrlInput) newPhotoUrlInput.value = "";
      if (newPhotoCaptionInput) newPhotoCaptionInput.value = "";
      if (newPhotoFileInput) newPhotoFileInput.value = "";
      if (newPhotoPreview) {
        newPhotoPreview.src = "";
        newPhotoPreview.classList.add("hidden");
      }
      if (newPhotoPlaceholder) newPhotoPlaceholder.classList.remove("hidden");

      // Re-render gallery list
      renderGalleryEditor(data);
      saveData(data);
      if (window.lucide) window.lucide.createIcons();

      alert("Photo added successfully to your gallery!");
    });
  }
}

/**
 * Render Story Milestone Editor
 */
function renderStoryEditor(data) {
  const container = document.getElementById("admin-story-list");
  if (!container) return;

  container.innerHTML = (data.loveStory || []).map((s, idx) => `
    <div class="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3 shadow-sm">
      <div class="flex items-center justify-between">
        <span class="text-xs font-bold text-slate-500 uppercase tracking-wider">Milestone #${idx + 1}</span>
        <button class="btn-del-story text-xs text-red-600 hover:text-red-800 font-semibold" data-idx="${idx}">Delete</button>
      </div>
      
      <div class="flex flex-col sm:flex-row gap-3 items-center">
        <img src="${s.image}" id="story-thumb-${idx}" class="w-20 h-20 object-cover rounded-lg border border-slate-300 shrink-0 bg-white">
        
        <div class="flex-1 w-full space-y-2">
          <div class="flex items-center gap-2">
            <label class="text-[11px] text-emerald-800 hover:text-emerald-950 font-bold cursor-pointer inline-flex items-center gap-1 bg-emerald-50 px-2 py-1 rounded border border-emerald-200 hover:bg-emerald-100 transition-colors">
              <i data-lucide="upload" class="w-3 h-3"></i>
              <span>Upload Milestone Photo</span>
              <input type="file" accept="image/*" class="story-file-input hidden" data-idx="${idx}">
            </label>
            <span class="text-[11px] text-slate-400">or paste URL:</span>
          </div>
          <input type="text" class="story-img px-3 py-1.5 rounded-lg border border-slate-300 text-xs w-full bg-white" value="${s.image.startsWith('data:image/') ? '(Uploaded File Base64)' : s.image}" placeholder="Image URL" data-idx="${idx}">
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input type="text" class="story-date px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white font-medium" value="${s.date}" placeholder="Date (e.g. October 14, 2021)" data-idx="${idx}">
        <input type="text" class="story-title px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold bg-white" value="${s.title}" placeholder="Milestone Title" data-idx="${idx}">
      </div>
      <textarea rows="2" class="story-content px-3 py-1.5 rounded-lg border border-slate-300 text-xs w-full bg-white leading-relaxed" placeholder="Narrative / Story description" data-idx="${idx}">${s.content}</textarea>
    </div>
  `).join("");

  // Delete Milestone
  container.querySelectorAll(".btn-del-story").forEach(btn => {
    btn.addEventListener("click", () => {
      data.loveStory.splice(parseInt(btn.getAttribute("data-idx")), 1);
      renderStoryEditor(data);
      saveData(data);
    });
  });

  // Upload Milestone File
  container.querySelectorAll(".story-file-input").forEach(input => {
    input.addEventListener("change", async (e) => {
      const file = e.target.files[0];
      const idx = parseInt(e.target.dataset.idx);
      if (!file) return;
      try {
        const compressed = await compressImageFile(file);
        data.loveStory[idx].image = compressed;
        const thumb = document.getElementById(`story-thumb-${idx}`);
        if (thumb) thumb.src = compressed;
        saveData(data);
      } catch (err) {
        alert("Error loading photo: " + err.message);
      }
    });
  });

  // Attach input listeners
  container.querySelectorAll(".story-date").forEach(input => {
    input.addEventListener("input", (e) => data.loveStory[e.target.dataset.idx].date = e.target.value);
  });
  container.querySelectorAll(".story-title").forEach(input => {
    input.addEventListener("input", (e) => data.loveStory[e.target.dataset.idx].title = e.target.value);
  });
  container.querySelectorAll(".story-img").forEach(input => {
    input.addEventListener("input", (e) => {
      const idx = parseInt(e.target.dataset.idx);
      const val = e.target.value.trim();
      if (val && !val.startsWith("(Uploaded")) {
        data.loveStory[idx].image = val;
        const thumb = document.getElementById(`story-thumb-${idx}`);
        if (thumb) thumb.src = val;
      }
    });
  });
  container.querySelectorAll(".story-content").forEach(input => {
    input.addEventListener("input", (e) => data.loveStory[e.target.dataset.idx].content = e.target.value);
  });

  if (window.lucide) window.lucide.createIcons();
}

/**
 * Render Schedule Editor
 */
function renderScheduleEditor(data) {
  const container = document.getElementById("admin-schedule-list");
  if (!container) return;

  container.innerHTML = (data.schedule || []).map((item, idx) => `
    <div class="p-3 rounded-xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center gap-3">
      <input type="text" class="sched-time w-full sm:w-28 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono font-bold bg-white" value="${item.time}" placeholder="1:00 PM" data-idx="${idx}">
      <input type="text" class="sched-title w-full sm:w-1/3 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold bg-white" value="${item.title}" placeholder="Title" data-idx="${idx}">
      <input type="text" class="sched-detail flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white" value="${item.detail}" placeholder="Detail" data-idx="${idx}">
      <button class="btn-del-sched text-xs text-red-600 hover:text-red-800 font-semibold px-2" data-idx="${idx}">✕</button>
    </div>
  `).join("");

  container.querySelectorAll(".btn-del-sched").forEach(btn => {
    btn.addEventListener("click", () => {
      data.schedule.splice(parseInt(btn.getAttribute("data-idx")), 1);
      renderScheduleEditor(data);
      saveData(data);
    });
  });

  container.querySelectorAll(".sched-time").forEach(i => i.addEventListener("input", e => data.schedule[e.target.dataset.idx].time = e.target.value));
  container.querySelectorAll(".sched-title").forEach(i => i.addEventListener("input", e => data.schedule[e.target.dataset.idx].title = e.target.value));
  container.querySelectorAll(".sched-detail").forEach(i => i.addEventListener("input", e => data.schedule[e.target.dataset.idx].detail = e.target.value));
}

/**
 * Render Dress Code Swatches
 */
function renderSwatchesEditor(data) {
  const container = document.getElementById("admin-swatches-list");
  if (!container) return;

  container.innerHTML = (data.dressCode.swatches || []).map((s, idx) => `
    <div class="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center gap-3">
      <input type="color" class="swatch-color w-10 h-10 rounded-lg cursor-pointer border border-slate-300 shrink-0" value="${s.hex}" data-idx="${idx}">
      <div class="flex-1 space-y-1">
        <input type="text" class="swatch-name w-full px-2 py-1 rounded border border-slate-300 text-xs font-semibold bg-white" value="${s.name}" placeholder="Color Name" data-idx="${idx}">
        <input type="text" class="swatch-note w-full px-2 py-1 rounded border border-slate-300 text-[11px] bg-white" value="${s.note || ''}" placeholder="Note (e.g. In-Laws)" data-idx="${idx}">
      </div>
      <button class="btn-del-swatch text-xs text-red-600 hover:text-red-800 font-semibold px-2" data-idx="${idx}">✕</button>
    </div>
  `).join("");

  container.querySelectorAll(".btn-del-swatch").forEach(btn => {
    btn.addEventListener("click", () => {
      data.dressCode.swatches.splice(parseInt(btn.getAttribute("data-idx")), 1);
      renderSwatchesEditor(data);
      saveData(data);
    });
  });

  container.querySelectorAll(".swatch-color").forEach(i => i.addEventListener("input", e => data.dressCode.swatches[e.target.dataset.idx].hex = e.target.value));
  container.querySelectorAll(".swatch-name").forEach(i => i.addEventListener("input", e => data.dressCode.swatches[e.target.dataset.idx].name = e.target.value));
  container.querySelectorAll(".swatch-note").forEach(i => i.addEventListener("input", e => data.dressCode.swatches[e.target.dataset.idx].note = e.target.value));
}

/**
 * Render Photo Gallery Cards with File Upload & Live Updates
 */
function renderGalleryEditor(data) {
  const container = document.getElementById("admin-gallery-list");
  const countBadge = document.getElementById("gallery-photo-count");
  if (!container) return;

  const gallery = data.gallery || [];
  if (countBadge) countBadge.textContent = gallery.length;

  if (gallery.length === 0) {
    container.innerHTML = `
      <div class="col-span-full p-8 text-center text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
        No photos in gallery. Use the box above to add your first photo!
      </div>
    `;
    return;
  }

  container.innerHTML = gallery.map((img, idx) => `
    <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-2.5 shadow-sm">
      <div class="relative h-36 rounded-lg overflow-hidden border border-slate-200 bg-white">
        <img src="${img.url}" id="gal-card-img-${idx}" class="w-full h-full object-cover">
      </div>
      
      <div class="flex items-center justify-between pt-1">
        <label class="text-[11px] text-emerald-800 hover:text-emerald-950 font-bold cursor-pointer inline-flex items-center gap-1 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-200 hover:bg-emerald-100 transition-colors">
          <i data-lucide="upload" class="w-3 h-3"></i>
          <span>Change File</span>
          <input type="file" accept="image/*" class="gal-card-file-input hidden" data-idx="${idx}">
        </label>

        <button class="btn-del-photo text-xs text-red-600 hover:text-red-800 font-semibold flex items-center gap-1" data-idx="${idx}">
          <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
          <span>Delete</span>
        </button>
      </div>

      <input type="text" class="gal-url w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white" value="${img.url.startsWith('data:image/') ? '(Uploaded File Base64)' : img.url}" placeholder="Image URL" data-idx="${idx}">
      <input type="text" class="gal-caption w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold bg-white" value="${img.caption}" placeholder="Caption" data-idx="${idx}">

      <div class="flex items-center justify-between text-xs">
        <label class="text-[11px] text-slate-500 font-medium">Category:</label>
        <select class="gal-category px-2 py-1 rounded-lg border border-slate-300 text-xs bg-white font-medium" data-idx="${idx}">
          <option value="traditional" ${img.category === 'traditional' ? 'selected' : ''}>Traditional</option>
          <option value="pre-wedding" ${img.category === 'pre-wedding' ? 'selected' : ''}>Pre-Wedding</option>
          <option value="moments" ${img.category === 'moments' ? 'selected' : ''}>Moments</option>
        </select>
      </div>
    </div>
  `).join("");

  // Delete handler
  container.querySelectorAll(".btn-del-photo").forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = parseInt(btn.getAttribute("data-idx"));
      if (confirm("Delete this photo from the gallery?")) {
        data.gallery.splice(idx, 1);
        renderGalleryEditor(data);
        saveData(data);
        if (window.lucide) window.lucide.createIcons();
      }
    });
  });

  // Change File handler
  container.querySelectorAll(".gal-card-file-input").forEach(input => {
    input.addEventListener("change", async (e) => {
      const file = e.target.files[0];
      const idx = parseInt(e.target.dataset.idx);
      if (!file) return;
      try {
        const compressed = await compressImageFile(file);
        data.gallery[idx].url = compressed;
        const imgEl = document.getElementById(`gal-card-img-${idx}`);
        if (imgEl) imgEl.src = compressed;
        saveData(data);
      } catch (err) {
        alert("Error updating photo: " + err.message);
      }
    });
  });

  // Live URL input handler
  container.querySelectorAll(".gal-url").forEach(i => {
    i.addEventListener("input", e => {
      const idx = parseInt(e.target.dataset.idx);
      const val = e.target.value.trim();
      if (val && !val.startsWith("(Uploaded")) {
        data.gallery[idx].url = val;
        const imgEl = document.getElementById(`gal-card-img-${idx}`);
        if (imgEl) imgEl.src = val;
      }
    });
  });

  // Caption and Category handlers
  container.querySelectorAll(".gal-caption").forEach(i => i.addEventListener("input", e => data.gallery[e.target.dataset.idx].caption = e.target.value));
  container.querySelectorAll(".gal-category").forEach(i => i.addEventListener("change", e => data.gallery[e.target.dataset.idx].category = e.target.value));

  if (window.lucide) window.lucide.createIcons();
}

/**
 * Render Bank Accounts Editor
 */
function renderAccountsEditor(data) {
  const container = document.getElementById("admin-accounts-list");
  if (!container) return;

  container.innerHTML = (data.registry.accounts || []).map((acc, idx) => `
    <div class="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
      <div class="flex items-center justify-between">
        <span class="text-xs font-bold text-slate-600">Account #${idx + 1}</span>
        <button class="btn-del-account text-xs text-red-600 hover:text-red-800 font-semibold" data-idx="${idx}">Delete</button>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <input type="text" class="acc-bank px-2.5 py-1.5 rounded border border-slate-300 text-xs font-semibold bg-white" value="${acc.bankName}" placeholder="Bank Name" data-idx="${idx}">
        <input type="text" class="acc-name px-2.5 py-1.5 rounded border border-slate-300 text-xs bg-white" value="${acc.accountName}" placeholder="Account Name" data-idx="${idx}">
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <input type="text" class="acc-num px-2.5 py-1.5 rounded border border-slate-300 text-xs font-mono font-bold bg-white" value="${acc.accountNumber}" placeholder="Account Number" data-idx="${idx}">
        <input type="text" class="acc-sort px-2.5 py-1.5 rounded border border-slate-300 text-xs bg-white" value="${acc.sortCode || ''}" placeholder="Sort Code" data-idx="${idx}">
        <input type="text" class="acc-curr px-2.5 py-1.5 rounded border border-slate-300 text-xs bg-white" value="${acc.currency || 'NGN'}" placeholder="Currency" data-idx="${idx}">
      </div>
    </div>
  `).join("");

  container.querySelectorAll(".btn-del-account").forEach(btn => {
    btn.addEventListener("click", () => {
      data.registry.accounts.splice(parseInt(btn.getAttribute("data-idx")), 1);
      renderAccountsEditor(data);
      saveData(data);
    });
  });

  container.querySelectorAll(".acc-bank").forEach(i => i.addEventListener("input", e => data.registry.accounts[e.target.dataset.idx].bankName = e.target.value));
  container.querySelectorAll(".acc-name").forEach(i => i.addEventListener("input", e => data.registry.accounts[e.target.dataset.idx].accountName = e.target.value));
  container.querySelectorAll(".acc-num").forEach(i => i.addEventListener("input", e => data.registry.accounts[e.target.dataset.idx].accountNumber = e.target.value));
  container.querySelectorAll(".acc-sort").forEach(i => i.addEventListener("input", e => data.registry.accounts[e.target.dataset.idx].sortCode = e.target.value));
  container.querySelectorAll(".acc-curr").forEach(i => i.addEventListener("input", e => data.registry.accounts[e.target.dataset.idx].currency = e.target.value));
}

/**
 * Setup RSVP Table and CSV Export
 */
function setupRSVPManager(data) {
  const tbody = document.getElementById("admin-rsvp-table-body");
  const badge = document.getElementById("badge-rsvp-count");
  const statTotal = document.getElementById("stat-total-rsvps");
  const statAttending = document.getElementById("stat-total-attending");
  const statDeclined = document.getElementById("stat-total-declined");
  const btnExport = document.getElementById("btn-export-csv");

  function render() {
    const list = data.rsvps || [];
    if (badge) badge.textContent = list.length;

    let attendingCount = 0;
    let declinedCount = 0;
    list.forEach(r => {
      if (r.status === "attending") {
        attendingCount += (r.guests || 1);
      } else {
        declinedCount += 1;
      }
    });

    if (statTotal) statTotal.textContent = list.length;
    if (statAttending) statAttending.textContent = attendingCount;
    if (statDeclined) statDeclined.textContent = declinedCount;

    if (!tbody) return;

    if (list.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="p-6 text-center text-slate-400">No RSVP responses received yet.</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map((r, idx) => `
      <tr class="hover:bg-slate-50 transition-colors">
        <td class="p-3 font-semibold text-slate-800">${r.name}</td>
        <td class="p-3">
          <div class="text-[11px] font-mono text-slate-600">${r.phone || 'N/A'}</div>
          <div class="text-[10px] text-slate-400">${r.email || ''}</div>
        </td>
        <td class="p-3">
          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${r.status === 'attending' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}">
            ${r.status === 'attending' ? 'Attending' : 'Declined'}
          </span>
        </td>
        <td class="p-3 font-bold text-slate-700">${r.guests || 0}</td>
        <td class="p-3 max-w-xs truncate text-[11px] text-slate-500" title="${r.note || ''}">${r.note || '—'}</td>
        <td class="p-3 text-right">
          <button class="btn-del-rsvp text-red-600 hover:text-red-800 text-xs font-semibold" data-idx="${idx}">Delete</button>
        </td>
      </tr>
    `).join("");

    tbody.querySelectorAll(".btn-del-rsvp").forEach(btn => {
      btn.addEventListener("click", () => {
        data.rsvps.splice(parseInt(btn.getAttribute("data-idx")), 1);
        render();
        saveData(data);
      });
    });
  }

  // Export to CSV
  if (btnExport) {
    btnExport.addEventListener("click", () => {
      const list = data.rsvps || [];
      if (list.length === 0) {
        alert("No RSVPs to export yet!");
        return;
      }

      let csv = "Guest Name,Email,Phone,Status,Guest Count,Special Note,Submitted Date\n";
      list.forEach(r => {
        const cleanName = `"${(r.name || '').replace(/"/g, '""')}"`;
        const cleanEmail = `"${(r.email || '').replace(/"/g, '""')}"`;
        const cleanPhone = `"${(r.phone || '').replace(/"/g, '""')}"`;
        const cleanStatus = r.status || '';
        const cleanGuests = r.guests || 0;
        const cleanNote = `"${(r.note || '').replace(/"/g, '""')}"`;
        const cleanDate = r.createdAt || '';
        csv += `${cleanName},${cleanEmail},${cleanPhone},${cleanStatus},${cleanGuests},${cleanNote},${cleanDate}\n`;
      });

      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `wedding_guests_rsvp_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  render();
}

/**
 * Setup Wishes Moderation
 */
function setupWishesManager(data) {
  const container = document.getElementById("admin-wishes-list");
  const badge = document.getElementById("badge-wish-count");

  function render() {
    const list = data.wishes || [];
    if (badge) badge.textContent = list.length;
    if (!container) return;

    if (list.length === 0) {
      container.innerHTML = `<p class="text-xs text-slate-400 p-4">No wishes posted yet.</p>`;
      return;
    }

    container.innerHTML = list.map((w, idx) => `
      <div class="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-start justify-between gap-4">
        <div>
          <div class="flex items-center gap-2 mb-1">
            <h4 class="font-bold text-xs text-slate-800">${w.name}</h4>
            <span class="text-[10px] text-slate-400">• ${w.date || 'Recent'}</span>
            <span class="text-[10px] text-gold-700 bg-gold-100 px-1.5 py-0.2 rounded font-semibold">❤️ ${w.hearts || 0}</span>
          </div>
          <p class="text-xs text-slate-600 italic">"${w.message}"</p>
        </div>
        <button class="btn-del-wish text-xs text-red-600 hover:text-red-800 font-semibold shrink-0" data-idx="${idx}">Delete</button>
      </div>
    `).join("");

    container.querySelectorAll(".btn-del-wish").forEach(btn => {
      btn.addEventListener("click", () => {
        data.wishes.splice(parseInt(btn.getAttribute("data-idx")), 1);
        render();
        saveData(data);
      });
    });
  }

  render();
  return render;
}

/**
 * Update sidebar mode badge, active delivery panel, and Cloud Sync button visibility
 */
function updateIntegrationUIState(mode) {
  const badge = document.getElementById("badge-integration-mode");
  if (badge) badge.textContent = mode || "local";

  document.querySelectorAll(".integration-panel").forEach(panel => {
    panel.classList.toggle("hidden", panel.id !== `cfg-panel-${mode}`);
  });

  const isDb = mode === "database";
  ["btn-sync-cloud-rsvps", "btn-sync-cloud-wishes"].forEach(id => {
    const btn = document.getElementById(id);
    if (btn) {
      btn.classList.toggle("hidden", !isDb);
      btn.classList.toggle("flex", isDb);
    }
  });
}

/**
 * Setup Optional Response Delivery UI & Copy Snippets
 */
function setupIntegrationsEditor(data) {
  const modeRadios = document.querySelectorAll('input[name="integration-mode"]');
  const emailProviderSelect = document.getElementById("f-emailProvider");
  const web3Group = document.getElementById("email-web3forms-group");
  const formspreeGroup = document.getElementById("email-formspree-group");

  function syncEmailFields() {
    const isFormspree = emailProviderSelect && emailProviderSelect.value === "formspree";
    if (web3Group) web3Group.classList.toggle("hidden", isFormspree);
    if (formspreeGroup) formspreeGroup.classList.toggle("hidden", !isFormspree);
  }

  modeRadios.forEach(radio => {
    radio.addEventListener("change", (e) => {
      updateIntegrationUIState(e.target.value);
    });
  });

  if (emailProviderSelect) {
    emailProviderSelect.addEventListener("change", syncEmailFields);
    syncEmailFields();
  }

  updateIntegrationUIState((data.integrations && data.integrations.mode) || "local");

  const copyWithFeedback = (btn, text) => {
    navigator.clipboard.writeText(text).then(() => {
      const orig = btn.textContent;
      btn.textContent = "Copied!";
      setTimeout(() => { btn.textContent = orig; }, 2000);
    });
  };

  const btnCopyAppsScript = document.getElementById("btn-copy-apps-script");
  if (btnCopyAppsScript) {
    btnCopyAppsScript.addEventListener("click", () => {
      const script = [
        "function doPost(e) {",
        "  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();",
        "  var data = JSON.parse(e.postData.contents);",
        "  if (sheet.getLastRow() === 0) {",
        "    sheet.appendRow(['Timestamp', 'Type', 'Name', 'Status', 'Guests', 'Phone', 'Email', 'Message']);",
        "  }",
        "  sheet.appendRow([",
        "    new Date().toISOString(),",
        "    data.type || 'rsvp',",
        "    data.name || '',",
        "    data.status || '',",
        "    data.guests || '',",
        "    data.phone || '',",
        "    data.email || '',",
        "    data.note || data.message || ''",
        "  ]);",
        "  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);",
        "}"
      ].join("\n");
      copyWithFeedback(btnCopyAppsScript, script);
    });
  }

  const btnCopySql = document.getElementById("btn-copy-supabase-sql");
  if (btnCopySql) {
    btnCopySql.addEventListener("click", () => {
      const sql = [
        "create table if not exists wedding_submissions (",
        "  id bigint generated by default as identity primary key,",
        "  type text not null,",
        "  name text not null,",
        "  email text,",
        "  phone text,",
        "  status text,",
        "  guests integer,",
        "  message text,",
        "  couple_hashtag text,",
        "  submitted_at timestamptz default now()",
        ");",
        "",
        "alter table wedding_submissions enable row level security;",
        "",
        "create policy \"Allow public inserts\" on wedding_submissions for insert to anon with check (true);",
        "create policy \"Allow public reads\" on wedding_submissions for select to anon using (true);"
      ].join("\n");
      copyWithFeedback(btnCopySql, sql);
    });
  }
}

/**
 * Fetch RSVPs or Wishes from Supabase into the Admin Dashboard
 */
async function syncFromSupabase(data, type, btn, onDone) {
  syncFormsToData(data);
  const db = (data.integrations && data.integrations.database) || {};
  if (!db.supabaseUrl || !db.supabaseAnonKey) {
    alert("Please enter your Supabase Project URL and Anon Key in Response Delivery first.");
    return;
  }

  const origHtml = btn.innerHTML;
  btn.disabled = true;
  btn.textContent = "Syncing...";

  try {
    const baseUrl = db.supabaseUrl.replace(/\/+$/, "");
    const table = db.tableName || "wedding_submissions";
    const res = await fetch(`${baseUrl}/rest/v1/${encodeURIComponent(table)}?type=eq.${type}&order=submitted_at.desc`, {
      headers: {
        "apikey": db.supabaseAnonKey,
        "Authorization": `Bearer ${db.supabaseAnonKey}`
      }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const rows = await res.json();

    if (type === "rsvp") {
      data.rsvps = rows.map(r => ({
        id: "cloud-" + (r.id || r.submitted_at),
        name: r.name,
        email: r.email || "",
        phone: r.phone || "",
        status: r.status || "attending",
        guests: typeof r.guests === "number" ? r.guests : 1,
        note: r.message || "",
        createdAt: r.submitted_at || ""
      }));
    } else {
      data.wishes = rows.map(r => ({
        id: "cloud-" + (r.id || r.submitted_at),
        name: r.name,
        message: r.message || "",
        hearts: 1,
        date: r.submitted_at
          ? new Date(r.submitted_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
          : "Recent"
      }));
    }

    saveData(data);
    if (typeof onDone === "function") onDone();
    alert(`Synced ${rows.length} ${type === "rsvp" ? "RSVP(s)" : "wish(es)"} from Supabase!`);
  } catch (err) {
    alert("Could not sync from Supabase: " + err.message);
  } finally {
    btn.disabled = false;
    btn.innerHTML = origHtml;
    if (window.lucide) window.lucide.createIcons();
  }
}

/**
 * Setup Export for Hosting & Global Save
 */
function setupExportAndSave(data) {
  const saveButtons = document.querySelectorAll(".btn-save-all");
  const btnHeaderExport = document.getElementById("btn-header-export");
  const btnDownloadJs = document.getElementById("btn-download-data-js");
  const btnReset = document.getElementById("btn-reset-defaults");

  function saveCurrentState() {
    syncFormsToData(data);
    saveData(data);
    alert("Changes saved successfully to your live site preview!");
  }

  saveButtons.forEach(btn => btn.addEventListener("click", saveCurrentState));

  // Trigger data.js download
  function downloadDataJs() {
    syncFormsToData(data);
    saveData(data);

    const fileContent = `/**
 * Traditional Marriage Portfolio Configuration Data
 * Exported via Admin Studio
 */

window.DEFAULT_WEDDING_DATA = ${JSON.stringify(data, null, 2)};
`;

    const blob = new Blob([fileContent], { type: "text/javascript;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "data.js";
    a.click();
    URL.revokeObjectURL(url);
  }

  if (btnHeaderExport) btnHeaderExport.addEventListener("click", downloadDataJs);
  if (btnDownloadJs) btnDownloadJs.addEventListener("click", downloadDataJs);

  if (btnReset) {
    btnReset.addEventListener("click", () => {
      if (confirm("Are you sure you want to reset all data back to the original sample? Any custom changes will be erased.")) {
        localStorage.removeItem("TRADITIONAL_WEDDING_DATA");
        window.location.reload();
      }
    });
  }
}

/**
 * Security Tab (Change Password)
 */
function setupSecurity(data) {
  const form = document.getElementById("form-security");
  const successBox = document.getElementById("pwd-change-success");

  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const p1 = document.getElementById("f-newPassword").value;
    const p2 = document.getElementById("f-confirmPassword").value;

    if (p1 !== p2) {
      alert("Passwords do not match!");
      return;
    }
    if (p1.length < 6) {
      alert("Password must be at least 6 characters long.");
      return;
    }

    data.adminPassword = p1;
    saveData(data);
    form.reset();
    successBox.classList.remove("hidden");
    setTimeout(() => successBox.classList.add("hidden"), 4000);
  });
}

function saveData(data) {
  try {
    localStorage.setItem("TRADITIONAL_WEDDING_DATA", JSON.stringify(data));
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      alert("Storage limit reached! Please delete a few older photos or reduce photo file sizes.");
    } else {
      console.error("Failed to save data:", e);
    }
  }
}
