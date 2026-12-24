# 💍 Royal Traditional Marriage Portfolio & Digital Invitation

A luxury, romantic, and culturally rich website portfolio designed for **Traditional Marriage Ceremonies** (such as the *Igba Nkwu Nwanyi* wine-carrying rites, Nigerian/African traditional engagements, and weddings).

Crafted with royalty, elegance, and romantic touches inspired by top-tier wedding websites like [MelviGo](https://melvigo.vercel.app/), featuring:
- **Interactive 3D Gold Wax Seal Invitation Reveal**: Unseal your invitation with a celebratory burst of confetti and music.
- **Romantic Audio Player**: Floating background music controller with spinning vinyl disc and glowing equalizer.
- **Live Countdown Timer**: Days, hours, minutes, and seconds to the ceremony.
- **Sacred Cultural Rites**: Explaining the lineage and heritage (*Iku Aka*, *Iwa Oji*, *Igba Nkwu* wine carrying, Nuptial Dance).
- **Love Story Timeline**: Alternating photo & narrative milestones.
- **Itinerary & Venue Guide**: Schedule of events, "Add to Google Calendar", and "Open in Google Maps".
- **Aso Ebi & Attire Palette**: Traditional dress code with color swatches & hex codes.
- **Photo & Lookbook Gallery**: Pre-wedding and traditional attire with category filters and full-screen lightbox modal.
- **Digital RSVP System**: Collects attendance status, guest counts (+1s), contact details, and dietary notes.
- **Goodwill Wishes & Guestbook Wall**: Interactive guestbook where family and friends post prayers and react with hearts.
- **Optional Live Response Delivery**: Choose in Admin Studio whether RSVPs & Wishes stay **Local Only**, go straight to your **Email** (Web3Forms / Formspree), open **WhatsApp**, log into a **Google Sheet**, or save to a free **Supabase Database** (with 1-click cloud sync back into Admin Studio).
- **Bank & Monetary Gift Registry**: Bank account cards with 1-click "Copy Account Number" toast.
- **Secure Admin Studio (`/admin.html`)**: Complete password-protected portal to customize all text, photos, colors, manage RSVPs, export guest spreadsheets (CSV), and prepare for permanent hosting.

---

## 🚀 Quick Start / Local Preview

You can open the website directly in any web browser without any complex installation!

1. **Open the Main Website**:
   - Double-click or open `index.html` in your browser.
2. **Open the Admin Studio**:
   - Open `admin.html` in your browser.
   - **Default Master Password**: `foreverlove2025`

---

## 🛠️ How to Customize with the Admin Studio

You don't need to touch code to customize this site!

1. Go to `admin.html` and log in with password `foreverlove2025`.
2. Edit:
   - **Couple & Ceremony**: Names, Monogram, Hashtag, Tagline, Introduction, Hero Portrait photo.
   - **Date, Time & Venue**: Ceremony date (updates countdown automatically), address, Google Maps link.
   - **Background Music**: Track title, artist, direct MP3 stream URL.
   - **Love Story**: Add, edit, or delete milestones with dates, photos, and narratives.
   - **Program & Itinerary**: Order of events and timings.
   - **Aso Ebi & Dress Code**: Color names, hex codes, and attire notes.
   - **Photo Gallery**: Upload photos directly from your phone/computer (with automatic size optimization) or paste image links, set captions, and assign categories.
   - **Hero & Story Photos**: Easily upload couple portraits and milestone photos straight from your device.
3. Click **"Save Changes"** — your edits will be immediately live in your browser preview!

---

## 📋 Managing RSVPs & Exporting to CSV

- As guests fill out the digital RSVP form on `index.html`, their responses are recorded in real-time.
- Open `admin.html` &rarr; **RSVP Responses**.
- View metrics: Total Responses, Total Attending Guests, Regrets.
- Click **"Export Guests (CSV)"** to instantly download an Excel-ready spreadsheet for your caterer, hall manager, or wedding planner!

---

## 🌐 How to Host Your Website (Free, in under 2 minutes)

When you are ready to publish the website live for all your guests worldwide:

### Step 1: Export Your Custom Data for Permanent Hosting
1. In `admin.html`, click the gold **"Export for Hosting"** button at the top (or in the **Hosting Guide & Backup** tab, click **"Download data.js File"**).
2. Save this downloaded `data.js` file into your project folder (replacing the original `data.js`).
3. Now all your custom couple names, dates, photos, and stories are permanent!

---

### Option A: 1-Click Hosting on Vercel (Recommended)
1. Push this folder to a GitHub repository (e.g. `traditional-marriage-portfolio`).
2. Go to [vercel.com](https://vercel.com/) and click **"Add New Project"**.
3. Select your GitHub repository.
4. Leave settings as default (Framework Preset: *Other*) and click **Deploy**.
5. *Done!* You get a free, fast `your-wedding-name.vercel.app` domain with free SSL.

---

### Option B: Drag-and-Drop on Netlify (No Git Required)
1. Go to [app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag and drop the `traditional-marriage-portfolio` folder directly onto the page.
3. Netlify will deploy your website live in less than 30 seconds!

---

### Option C: GitHub Pages
1. Push your project to GitHub.
2. In your repository, go to **Settings** &rarr; **Pages**.
3. Under **Branch**, select `main` (or `master`) and folder `/ (root)`.
4. Click **Save**. Your site will be live at `https://<your-username>.github.io/<repo-name>/`.

---

## 🔒 Changing the Admin Password
In `admin.html`, navigate to the **Security & Password** tab, enter your new password, and click **Update Password**.

---

## 📁 File Structure
```text
├── index.html       # Main romantic traditional wedding website
├── admin.html       # Password-protected admin studio
├── data.js          # Default configuration data (editable via Admin)
├── style.css        # Luxury animations, fonts, and gold styling
├── app.js           # Client logic (countdown, audio, wax seal, RSVP, wishes)
├── admin.js         # Admin portal logic (form sync, CSV export, moderation)
├── vercel.json      # Routing configuration for Vercel deployment
└── README.md        # Comprehensive documentation
```
