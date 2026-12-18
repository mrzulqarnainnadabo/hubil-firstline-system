/**
 * Hubil FirstLine — positioning & contact
 * --------------------------------------------------------------------------
 * Diagnostic front door for businesses and individual professionals.
 * Outcomes only. No prices on this surface.
 */

export const SITE = {
  companyName: "Hubil Group",
  systemName: "FirstLine",
  systemDescriptor: "Business & Personal Visibility Systems",
  managingDirector: "Ambassador Zulqarnain Yusuf Nadabo",
  taglineBrand: "Strategy. Structure. Growth.",

  eyebrow: "For growing businesses and professionals who need to be found, trusted and understood",
  headline: "See the friction clearly. Then install the right system.",
  tagline:
    "FirstLine helps businesses and individuals clarify what is holding back their visibility, customer experience or operations — then identifies a practical next step. Whether you need a better business presence or a credible professional profile, the first conversation starts with context.",
  availabilityNote:
    "Diagnostic first · Human review · Discovery only when there is fit",

  corePromise:
    "We build practical digital and operating systems for businesses and professionals. Strategy, presentation and delivery are connected — not treated as separate problems.",

  whoThisIsFor:
    "Growing businesses, independent professionals, consultants, creators, influencers, speakers and public personalities who need a clearer digital presence, a credible link destination or better systems behind their work.",

  valuePillars: [
    {
      title: "Clear diagnosis first",
      copy: "Short, plain-English questions for business owners and individuals. A rules-based internal brief helps Hubil prepare a relevant human response.",
    },
    {
      title: "Systems, not noise",
      copy: "Business websites and catalogues, personal visibility profiles, enquiry workflows, operating systems and practical AI — matched to the actual need.",
    },
    {
      title: "Speed of thoughtful response",
      copy: "Your answers create a structured record. A specialist reviews and continues with you — high-status, no auto-pitch, no invented prices.",
    },
  ] as const,

  systems: [
    {
      code: "01",
      name: "Brand & reputation",
      bestFor: "When being seen, trusted, or taken seriously is the friction.",
      solves: "Weak presence, unclear positioning, institutional credibility gaps.",
      includes: [
        "Positioning and narrative structure",
        "Reputation and proof assets",
        "Public-facing systems that match the real work",
      ],
    },
    {
      code: "02",
      name: "Personal visibility & opportunity profile",
      bestFor: "Independent professionals, creators, influencers, consultants, speakers and public personalities who need one credible destination for their work and links.",
      solves: "Scattered social links, unclear positioning, hard-to-verify experience and missed opportunities because people cannot quickly understand or contact you.",
      includes: [
        "Positioning and professional profile structure",
        "Selected work, credentials and proof presented clearly",
        "A mobile-first personal page with social, enquiry and opportunity links",
      ],
    },
    {
      code: "03",
      name: "Delivery & operating system",
      bestFor: "When work does not finish on time or to standard.",
      solves: "Missed deadlines, unclear ownership, weak handover.",
      includes: [
        "Delivery rhythm and accountability",
        "Task and project structure",
        "Simple operating cadence",
      ],
    },
    {
      code: "04",
      name: "Coordination & institutional systems",
      bestFor: "When teams, departments, or partners do not align.",
      solves: "Fragmented information, approval bottlenecks, weak cross-unit flow.",
      includes: [
        "Information and decision architecture",
        "Cross-team operating design",
        "Reporting and signal systems",
      ],
    },
    {
      code: "05",
      name: "Practical AI & digital",
      bestFor: "When data, tools, or AI are underused or chaotic.",
      solves: "Scattered tools, no digital backbone, missed leverage from AI.",
      includes: [
        "Practical digital setup",
        "Light AI workflows that stick",
        "Data and information hygiene",
      ],
    },
    {
      code: "06",
      name: "Access & partnerships",
      bestFor: "When the right institutions or partners are hard to reach.",
      solves: "Closed doors, weak institutional relations, unclear approach.",
      includes: [
        "Access track design",
        "Partnership readiness",
        "Institutional relationship systems",
      ],
    },
    {
      code: "07",
      name: "Community systems",
      bestFor: "Youth, civic, and community programmes that need real structure.",
      solves: "Ad-hoc programmes, weak signal, no durable operating layer.",
      includes: [
        "Community and youth operating systems",
        "Civic signal and capacity design",
        "Programme delivery structure",
      ],
    },
  ] as const,

  evidence: [
    {
      title: "Professional portfolio",
      label: "Personal visibility example",
      copy: "A live profile bringing professional positioning, selected work and evidence into one destination.",
      href: "https://zulqarnain-nadabo.vercel.app",
    },
    {
      title: "Admissions & learning operations portal",
      label: "Production portal",
      copy: "A public programme and registration experience connected to staff-side screening and class operations.",
      href: "https://mmb-group-digital-architecture.vercel.app",
    },
    {
      title: "FirstLine diagnostic",
      label: "Hubil system",
      copy: "A structured intake experience with rules-based briefs and human review. Production Notion-write acceptance is still being verified.",
      href: "https://hubil-firstline-system-ns1d.vercel.app",
    },
  ] as const,

  howWeWork: [
    "Short diagnostic — honest answers, under a few minutes.",
    "Internal brief generated and reviewed by Hubil.",
    "Human first message — high-status, no prices, no guarantees.",
    "Discovery only when there is clear fit.",
    "Systems installed and handed over with discipline.",
  ] as const,

  whyHubil:
    "Hubil Group connects digital presentation with the systems behind it. Our work includes a deployed business intake diagnostic (with production Notion-write acceptance still being verified), a production admissions and learning operations portal, and public-facing digital experiences. Each example is presented with its actual status; we do not claim outcomes we have not measured.",

  primaryWhatsApp: "2348036984766",
  primaryWhatsAppDisplay: "+234 803 698 4766",
  primaryWhatsAppUrl: "https://wa.me/2348036984766",
  secondaryPhoneDisplay: "+234 814 209 1143",
  email: "mrzulqarnainnadabo@gmail.com",

  systemsDashboardUrl: "https://www.notion.so/3c25db88ef4681758f60eb443e969f9b",

  privacyNote:
    "Your answers go only to Hubil Group. We do not sell or share your data. A specialist reviews the record and continues with you only if there is a fit.",

  images: {
    hubilLogo: "/hubil-logo.png",
    foundationMark: "/hubil-logo.png",
    // No external hero/service images — keep the surface clean and self-contained
    hero: "",
    about: "",
    serviceDetail: "",
  },
} as const;

export const PRIMARY_WHATSAPP_MESSAGE = encodeURIComponent(
  "Hello Hubil Group — I completed the FirstLine diagnostic. I would like a short discovery about the right next system for what we are building.",
);

export function buildWhatsAppContinueUrl(payload: {
  fullName: string;
  orgName: string;
  orgType: string;
  dominantGap: string;
  horizon: string;
  role: string;
  readiness: string;
  contact: string;
}): string {
  const lines = [
    "Hello Hubil Group — I completed the FirstLine diagnostic.",
    "",
    `Name: ${payload.fullName}`,
    `Organisation / brand: ${payload.orgName || "—"}`,
    `Type: ${payload.orgType}`,
    `Where it feels hardest: ${payload.dominantGap}`,
    `Horizon: ${payload.horizon}`,
    `Role: ${payload.role}`,
    `Readiness: ${payload.readiness}`,
    `Contact: ${payload.contact}`,
    "",
    "Please review and tell me the practical next step.",
  ];
  return `https://wa.me/${SITE.primaryWhatsApp}?text=${encodeURIComponent(lines.join("\n"))}`;
}
