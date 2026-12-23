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
  amazonAttribution: {},

  // Where to buy. Paste each store link as it goes live; empty = the button is hidden.
  buyLinks: {
    directEbook: '/academy/store.html?view=store',      // the Academy store (ebook + bundle)
    amazonPaperback: 'https://a.co/d/0bR4w1VQ',
    kindle: 'https://www.amazon.com/dp/B0HV61H2VM',
    appleBooks: '',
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
