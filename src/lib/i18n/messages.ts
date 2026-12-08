import type { Locale } from "./config.ts";

export type Messages = Record<string, string>;

// English = source text for the site's fixed wording (buttons, headings, labels).
// Everything the artist writes (name, bio, works, services, contact) lives in content/site.json and is edited in the admin tool.
// Kannada and Hindi are intentionally EMPTY: no translation has been supplied or approved, so none is invented.
// Missing keys fall back to English and are flagged (see translate.ts).
export const MESSAGES: Record<Locale, Messages> = {
  en: {
    "label.placeholder": "Placeholder - content pending artist approval",
    "skip.toContent": "Skip to content",
    "art.placeholder": "Placeholder artwork",

    "nav.label": "Main navigation",
    "nav.menu": "Menu",
    "nav.close": "Close",
    "nav.gallery": "Gallery",
    "nav.about": "About",
    "nav.achievements": "Achievements",
    "nav.services": "Services",
    "nav.contact": "Contact",

    "hero.ctaWorks": "View gallery",
    "hero.ctaContact": "Enquiries",

    "works.title": "Featured works",
    "works.intro": "A selection of works.",
    "works.viewAll": "View all works",
    "works.empty": "No works are published yet.",

    "about.title": "About the artist",
    "about.more": "Read more",
    "about.page.intro": "The artist, in their own words.",
    "about.portrait": "Portrait",
    "about.story.title": "Story",
    "about.approach.title": "Approach",

    "services.title": "Services",
    "services.intro": "What the artist offers.",
    "services.more": "See all services",
    "services.page.intro": "What the artist offers, and how a commission works.",
    "services.process.title": "How a commission works",

    "contact.title": "Enquiries and commissions",
    "contact.body": "The enquiry and commission form is not built yet. It arrives in a later session.",
    "contact.more": "Contact details",
    "contact.page.intro": "Ways to get in touch.",
    "contact.details": "Contact details",
    "contact.email": "Email",
    "contact.whatsapp": "WhatsApp",
    "contact.instagram": "Instagram",
    "contact.location": "Location",
    "contact.hours": "Contact hours",
    "contact.pending": "Pending",

    "gallery.title": "Gallery",
    "gallery.intro": "Browse the works. Choose a series to filter.",
    "gallery.filter": "Filter by series",
    "gallery.all": "All",
    "gallery.count": "Showing {n} of {total} works",
    "gallery.empty": "No works are published yet.",

    "artwork.breadcrumb": "Breadcrumb",
    "artwork.field.series": "Series",
    "artwork.field.year": "Year",
    "artwork.field.medium": "Medium",
    "artwork.field.size": "Size",
    "artwork.field.availability": "Availability",
    "artwork.enquire": "Enquire about this work",
    "artwork.enquireNote": "The enquiry form is not built yet.",
    "artwork.navLabel": "More works",
    "artwork.prev": "Previous work",
    "artwork.next": "Next work",

    "achievements.title": "Achievements",
    "achievements.intro": "Awards, exhibitions and press.",
    "achievements.empty": "Nothing to show here yet.",

    "notFound.title": "Page not found",
    "notFound.body": "This page does not exist.",
    "notFound.home": "Back to home",

    "footer.label": "Footer navigation",
    "footer.note": "Design preview with placeholder content. Not a live website.",
    "footer.language": "Language: English. Kannada and Hindi arrive with approved translations.",
  },
  kn: {},
  hi: {},
};
