/* ============================================================
   SITE SETTINGS: the only file that needs editing to switch on
   the booking calendar and the mailing list.
   ============================================================ */
window.SITE_CONFIG = {
  // Where form submissions go until MailerLite is connected
  // (opens a pre-filled email to this address).
  contactEmail: 'info@cutthecrapleadership.com',

  // Google Calendar booking page (opens in a new tab)
  bookingUrl: 'https://calendar.app.google/11XNmBU3vB7Axv6A8',
  // Optional: the src="..." URL from Google Calendar > Share > Website embed
  // (ends in ?gv=true). When filled in, the calendar shows right on the page.
  bookingEmbedUrl: 'https://calendar.google.com/calendar/appointments/schedules/AcZssZ0138OZEF2qiYvdLpVYCwUinw49iTrsXyHHaBOZr4dAtjYShjx-8jumR-Te5F_VnP9uKpWR03VZ?gv=true',
  calendlyUrl: '',
  // Back end: web address of the Google Apps Script attached to the "Contacts & Leads" sheet
  sheetUrl: '',

  // Amazon Attribution links, one set per platform. Empty until Amazon Attribution is set up. When a platform has its
  // links here, cutthecrapleadership.com/go.html?to=amazon&s=<platform> (or to=kindle) passes through them.
  // Example: 'linkedin': { amazon: 'https://www.amazon.com/dp/B0HW37D82W?maas=...', kindle: 'https://www.amazon.com/dp/B0HV61H2VM?maas=...' }
  // For 'website', also put the two links in buyLinks.amazonPaperback and buyLinks.kindle below.
  amazonAttribution: {
    'youtube-paid': { amazon: 'https://www.amazon.com/dp/B0HW37D82W?maas=maas_adg_92744389D7CAA9419A92A54E7514362E_afap_abs&ref_=aa_maas&tag=maas' },
    'youtube': { amazon: 'https://www.amazon.com/dp/B0HW37D82W?maas=maas_adg_27A0DFE9CEA908B0B3B2EE3987421008_afap_abs&ref_=aa_maas&tag=maas' },
    'facebook': { amazon: 'https://www.amazon.com/dp/B0HW37D82W?maas=maas_adg_6A9782A46539EDC83066B9BF5A053EC7_afap_abs&ref_=aa_maas&tag=maas' },
    'linkedin': { amazon: 'https://www.amazon.com/dp/B0HW37D82W?maas=maas_adg_752878FAED176DD09AC5134DA0A3B450_afap_abs&ref_=aa_maas&tag=maas' },
    'instagram': { amazon: 'https://www.amazon.com/dp/B0HW37D82W?maas=maas_adg_0824CAC45E809724B8B090E92CBC46EF_afap_abs&ref_=aa_maas&tag=maas' },
    'website': { amazon: 'https://www.amazon.com/dp/B0HW37D82W?maas=maas_adg_0980C8258501B34AAA493D37A0F9B060_afap_abs&ref_=aa_maas&tag=maas' },
    'podcast': { amazon: 'https://www.amazon.com/dp/B0HW37D82W?maas=maas_adg_2263A5B09B2FD40A959255EB77B4049F_afap_abs&ref_=aa_maas&tag=maas' },
  },

  // Where to buy. Paste each store link as it goes live; empty = the button is hidden.
  buyLinks: {
    directEbook: '/academy/store.html?view=store',      // the Academy store (ebook + bundle)
    amazonPaperback: 'https://www.amazon.com/dp/B0HW37D82W?maas=maas_adg_0980C8258501B34AAA493D37A0F9B060_afap_abs&ref_=aa_maas&tag=maas',   // Attribution link for 'My website' (same paperback page as a.co/d/0bR4w1VQ)
    kindle: 'https://www.amazon.com/dp/B0HV61H2VM',
    appleBooks: 'https://books.apple.com/us/book/cut-the-crap-leadership/id6844226768',
    nook: 'https://www.barnesandnoble.com/w/cut-the-crap-leadership-karen-hamilton/1152218950?ean=2940198107793',
    bookshop: 'https://bookshop.org/p/books/cut-the-crap-leadership-dr-karen-hamilton/52be9ce7074b877e?ean=9798237268249',
    googlePlay: '',
    smashwords: 'https://www.smashwords.com/books/view/2168518',
    // Draft2Digital Universal Book Link: one page listing every store the e-book is in
    moreStores: 'https://books2read.com/u/ZwxdAD'
  },

  // MailerLite. Fill these in once the account exists.
  // accountId: the number in your MailerLite embed code (.../jsonp/<accountId>/forms/...)
  // forms: one MailerLite form ID per website form (data-group on each form).
  mailerlite: {
    accountId: '',
    forms: {
      'Early Readers': '',
      'Book Clubs': '',
      'Speaking Inquiries': '',
      'Workshop Inquiries': '',
      'Coaching Inquiries': '',
      'Booking Requests': ''
    }
  }
};
