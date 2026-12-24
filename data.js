/**
 * Traditional Marriage Portfolio Configuration Data
 * 
 * This file contains the default content and configuration.
 * All fields are editable via the Admin Dashboard (/admin.html)
 * and can be exported back into this file for permanent hosting!
 */

window.DEFAULT_WEDDING_DATA = {
  // Security
  adminPassword: "foreverlove2025",

  // Couple Information
  couple: {
    brideFirstName: "Adaobi",
    brideLastName: "Okonkwo",
    groomFirstName: "Chukwuemeka",
    groomLastName: "Adeyemi",
    hashtag: "#TheGoldenUnion2025",
    tagline: "Two Souls, Two Families, Bound in Heritage & Eternal Love",
    subheading: "Cordially invite you to celebrate our Traditional Marriage Ceremony (Igba Nkwu Nwanyi)",
    monogram: "A & C",
    heroImage: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80",
    bridePhoto: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
    groomPhoto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
    introText: "With gratitude to God and the blessings of our parents, we invite you to witness our union as we honor our ancestors, embrace our heritage, and step into our forever journey together."
  },

  // Event Details
  event: {
    ceremonyName: "Traditional Marriage Rites & Wine Carrying Ceremony",
    culturalTitle: "Igba Nkwu Nwanyi",
    date: "2026-11-28", // YYYY-MM-DD
    time: "1:00 PM West Africa Time (WAT)",
    venueName: "The Royal Heritage Gardens & Event Palace",
    address: "Plot 14 Victoria Crest Avenue, Lekki Phase 1, Lagos, Nigeria",
    googleMapsUrl: "https://maps.google.com/?q=Lekki+Phase+1+Lagos+Nigeria",
    calendarTitle: "Traditional Marriage: Adaobi & Chukwuemeka",
    calendarDescription: "Join us in celebrating the traditional marriage rites (Igba Nkwu) of Adaobi & Chukwuemeka!"
  },

  // Background Audio
  audio: {
    title: "Oruka (Traditional Love Melodies)",
    artist: "Romantic Highlife & Soul Ensemble",
    url: "https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=romantic-wedding-114281.mp3",
    autoplayPrompt: true
  },

  // Optional External Response Delivery (RSVPs & Goodwill Wishes)
  // Modes: "local" | "email" | "whatsapp" | "sheet" | "database"
  integrations: {
    mode: "local",
    sendWishesToo: true,
    email: {
      provider: "web3forms", // "web3forms" | "formspree"
      web3formsKey: "",
      formspreeEndpoint: ""
    },
    whatsapp: {
      phoneNumber: "", // e.g. "2348012345678" (digits only with country code)
      autoOpen: false
    },
    sheet: {
      webhookUrl: "" // Google Apps Script Web App URL
    },
    database: {
      supabaseUrl: "",
      supabaseAnonKey: "",
      tableName: "wedding_submissions"
    }
  },

  // Cultural Rites Breakdown
  culturalHighlights: [
    {
      step: "01",
      title: "Iku Aka (The Introduction)",
      desc: "The groom's family formally visits the bride's family with customary gifts to declare honorable intentions and request the bride's hand."
    },
    {
      step: "02",
      title: "Iwa Oji (The Kolanut Blessing)",
      desc: "Elders break the sacred kolanut, offering heartfelt prayers for fertility, longevity, prosperity, and peace between both lineages."
    },
    {
      step: "03",
      title: "Ndi Umunna & Igba Nkwu (Wine Carrying)",
      desc: "The pinnacle ritual: the bride steps out in royal regalia with a cup of palm wine to search for her true love among the crowd, presenting it to him to seal the union."
    },
    {
      step: "04",
      title: "Nuptial Dance & Celebration",
      desc: "Joyous celebration with rich cultural rhythms, dance troupes, royal entrance, and showering of love and blessings."
    }
  ],

  // Love Story Timeline
  loveStory: [
    {
      id: "story-1",
      date: "October 14, 2021",
      title: "The Unexpected Encounter",
      image: "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=800&q=80",
      content: "It started at a mutual friend's cultural art exhibition. Chukwuemeka noticed Adaobi admiring a traditional bronze sculpture. What began as a brief debate on heritage blossomed into a three-hour conversation over warm coffee."
    },
    {
      id: "story-2",
      date: "August 22, 2022",
      title: "The First Road Trip & Family Blessing",
      image: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80",
      content: "A weekend trip to visit the homeland opened their hearts to shared dreams. Meeting the elders and seeing how their values naturally aligned made them realize that this was far more than serendipity—it was destiny."
    },
    {
      id: "story-3",
      date: "December 31, 2024",
      title: "The Sunset Proposal",
      image: "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=800&q=80",
      content: "Against the golden horizon of an ocean sunset, Chukwuemeka went down on one knee with a custom ring honoring both modern sparkle and traditional heritage. Through happy tears, Adaobi whispered 'Yes, a thousand times yes!'"
    }
  ],

  // Event Schedule / Program
  schedule: [
    {
      time: "1:00 PM",
      title: "Guest Arrival & Red Carpet Cocktail",
      detail: "Guests are welcomed with refreshing local juices, palm wine cocktails, and traditional ensemble music."
    },
    {
      time: "2:00 PM",
      title: "Opening Prayers & Kolanut Rites (Iwa Oji)",
      detail: "The elders initiate proceedings with the solemn breaking of kolanut, libations, and royal greetings."
    },
    {
      time: "2:45 PM",
      title: "Bridal First Appearance",
      detail: "The bride makes her radiant first entrance escorted by her beautiful maiden train (Umu Agbogho)."
    },
    {
      time: "3:30 PM",
      title: "The Wine Carrying Ritual (Igba Nkwu)",
      detail: "The bride receives the cup of palm wine and searches through the gathering to locate and present it to her chosen husband."
    },
    {
      time: "4:30 PM",
      title: "Parental Nuptial Blessings",
      detail: "Both sets of parents offer sacred blessings, prayers, and words of wisdom to the new couple."
    },
    {
      time: "5:30 PM",
      title: "Feast, Cultural Dance & After-Party",
      detail: "Sumptuous traditional cuisine, rich delicacies, highlife music, and vibrant celebratory dance."
    }
  ],

  // Dress Code & Colors
  dressCode: {
    theme: "Regal Elegance in Traditional Attire",
    description: "We encourage our wonderful guests to celebrate with us in full traditional splendor (Aso Ebi, Agbada, George, or Isi Agu).",
    swatches: [
      { name: "Royal Emerald", hex: "#0F5257", note: "Chief In-Laws & Family" },
      { name: "Champagne Gold", hex: "#D4AF37", note: "Bridal Train & Aso Ebi" },
      { name: "Rich Wine / Burgundy", hex: "#631B27", note: "Distinguished Friends" },
      { name: "Warm Pearl Cream", hex: "#FDFBF7", note: "Guests of Honor" }
    ]
  },

  // Photo Gallery
  gallery: [
    {
      id: "img-1",
      url: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80",
      caption: "Our Forever Begins in Heritage & Grace",
      category: "pre-wedding"
    },
    {
      id: "img-2",
      url: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=800&q=80",
      caption: "Regal Coral Beads & Traditional Majesty",
      category: "traditional"
    },
    {
      id: "img-3",
      url: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80",
      caption: "Laughter, Friendship & Unbreakable Love",
      category: "moments"
    },
    {
      id: "img-4",
      url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
      caption: "The Radiant Bride",
      category: "traditional"
    },
    {
      id: "img-5",
      url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
      caption: "The Proud Groom",
      category: "traditional"
    },
    {
      id: "img-6",
      url: "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=800&q=80",
      caption: "Sealed With a Promise",
      category: "pre-wedding"
    }
  ],

  // Gift Registry & Traditional Accounts
  registry: {
    note: "Your prayers, love, and presence are the greatest gifts we could ever ask for. However, for friends and family who have generously asked to honor us with traditional gifts and blessings, details are provided below:",
    accounts: [
      {
        bankName: "Guaranty Trust Bank (GTBank)",
        accountName: "Adaobi & Chukwuemeka Wedding Account",
        accountNumber: "0123456789",
        sortCode: "058",
        currency: "NGN (Naira)"
      },
      {
        bankName: "Zenith Bank International",
        accountName: "Chukwuemeka Adeyemi (Union Gift)",
        accountNumber: "2098765432",
        sortCode: "057",
        currency: "USD / Domiciliary"
      }
    ]
  },

  // Sample RSVPs
  rsvps: [
    {
      id: "rsvp-1",
      name: "Dr. & Mrs. Kenneth Eze",
      email: "kenneth.eze@example.com",
      phone: "+234 803 123 4567",
      status: "attending",
      guests: 2,
      note: "Congratulations to the beautiful couple! We wouldn't miss this royal day for the world.",
      createdAt: "2026-11-20T10:15:00Z"
    },
    {
      id: "rsvp-2",
      name: "Chidinma Nwosu",
      email: "chidinma.n@example.com",
      phone: "+234 812 987 6543",
      status: "attending",
      guests: 1,
      note: "So happy for my dearest Ada! Counting down the days!",
      createdAt: "2026-11-21T14:30:00Z"
    }
  ],

  // Sample Wishes / Guestbook Wall
  wishes: [
    {
      id: "wish-1",
      name: "Uncle Emeka & Auntie Ngozi",
      message: "May the wine of your love never turn sour. May peace, divine prosperity, and healthy children fill your home. Congratulations!",
      hearts: 24,
      date: "November 21, 2026"
    },
    {
      id: "wish-2",
      name: "The London Alumni Circle",
      message: "Chukwuemeka, you found an extraordinary queen in Adaobi! Wishing you both a lifetime of shared laughter, travel, and grace.",
      hearts: 18,
      date: "November 22, 2026"
    },
    {
      id: "wish-3",
      name: "Ifeoma & Tunde Balogun",
      message: "A perfect blend of culture, love, and royalty! We pray your union inspires generations to come. See you on the dance floor!",
      hearts: 31,
      date: "November 23, 2026"
    }
  ]
};
