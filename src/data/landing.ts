/**
 * Search landing pages: one page per service or area people actually search
 * for (e.g. "stage hire Brisbane", "event hire Gold Coast"). Each page pulls in
 * real jobs from the photo library and real stock from the hire catalogue, so
 * no two pages are the same text with a different keyword.
 *
 * Copy is built from Jodie's service copy (data/copy.ts) and the jobs list.
 * No em dashes, Australian spelling. Claims to confirm with the client are
 * marked TODO(client).
 */
import type { JobType } from "./jobs";

export type Faq = { q: string; a: string };

export type Landing = {
  slug: string;
  kind: "service" | "area";
  /** Short name for links and breadcrumbs. */
  name: string;
  /** Page title (h1), with the last words in the light accent style. */
  h1: string;
  accent: string;
  /** <title> (the " · A Noble Event" suffix is added). Keep under ~45 characters. */
  title: string;
  description: string;
  intro: string[];
  points: string[];
  /** Parent section on /services. */
  service: "styling" | "production" | "exhibition" | "event-management";
  /** Jobs to show: by type, or by exact job slugs (first wins). */
  jobTypes?: JobType[];
  jobSlugs?: string[];
  /** Words matched against hire group names to list stock and categories. */
  hireWords: string[];
  faqs: Faq[];
  /** Other landing pages to link to. */
  related: string[];
};

export const LANDINGS: Landing[] = [
  {
    slug: "event-styling-brisbane",
    kind: "service",
    name: "Event styling",
    h1: "Event styling and",
    accent: "theming in Brisbane",
    title: "Event Styling and Theming Brisbane",
    description:
      "Event styling and theming in Brisbane for galas, conferences, launches and parties. Concepts, 3D visuals, styling hire and custom pieces built in our own workshop.",
    intro: [
      "We style and theme corporate events, gala dinners, awards nights and brand launches across Brisbane and South East Queensland. Every project starts with your objectives, audience and brand story, then we develop a concept and curate every detail: colour palette, furniture, florals, lighting, staging, signage and theming.",
      "Our hire collection covers the styling basics and the statement pieces, and when the perfect piece doesn't exist, our workshop of carpenters, scenic artists and prop makers designs and builds it. From the first concept and 3D visual through to installation and on-site styling, one team looks after it all.",
    ],
    points: ["Creative direction and concepts", "Theming for galas and awards nights", "Spatial design and 3D visuals", "Styling hire: furniture, decor, table settings", "Bespoke props and scenic pieces"],
    service: "styling",
    jobTypes: ["Gala", "Corporate", "Seasonal"],
    hireWords: ["decor", "table", "linen", "furniture", "lounge", "prop", "backdrop", "flat", "neon", "plinth", "floral", "vase", "candle", "arch"],
    faqs: [
      { q: "What kinds of events do you style?", a: "Corporate events, conferences, gala dinners, awards nights, product launches, brand activations, Christmas and seasonal styling for venues and shopping centres, and private celebrations." },
      { q: "Can you build something custom for our theme?", a: "Yes. Our in-house workshop does timber and metal fabrication, CNC routing, scenic art, sculpting and props, so custom theming pieces are built in Brisbane for your event." },
    ],
    related: ["gala-dinner-theming-brisbane", "christmas-event-styling-brisbane", "stage-hire-brisbane"],
  },
  {
    slug: "gala-dinner-theming-brisbane",
    kind: "service",
    name: "Gala and awards night theming",
    h1: "Gala dinner and awards",
    accent: "night theming",
    title: "Gala Dinner and Awards Night Theming Brisbane",
    description:
      "Themed gala dinners and awards nights in Brisbane and the Gold Coast: Hollywood, Great Gatsby, casino, winter wonderland and more, with staging, lighting and styling.",
    intro: [
      "A gala or awards night only works when the whole room tells one story. We design the theme, build the set pieces, stage and light the room and style every table, so guests walk into a world, not a function room.",
      "Recent galas include Hollywood red carpets, a winter wonderland with a ski lodge and snow forest, Australiana, casino nights, Rio carnival and enchanted gardens, for clients such as Gartner, SPAR, Herbalife and the Australian of the Year Awards on the Gold Coast.",
    ],
    points: ["Theme concepts and 3D visuals", "Entrances, red carpets and photo walls", "Stages, lecterns and awards sets", "Table styling and centrepieces", "Lighting that sets the mood"],
    service: "styling",
    jobTypes: ["Gala"],
    hireWords: ["carpet", "bollard", "backdrop", "prop", "neon", "plinth", "table", "linen", "lounge", "stage", "drape"],
    faqs: [
      { q: "Which gala themes have you done?", a: "Hollywood, Great Gatsby, Casino Royale, winter wonderland, Australiana, tropical, Rio carnival, Mondrian, enchanted garden and many more. We can also create a theme from scratch around your brand." },
      { q: "Do you also handle staging, lighting and audio for the night?", a: "Yes. Our production team provides staging, lighting, audio visual and rigging, so theming and production come from one team." },
    ],
    related: ["event-styling-brisbane", "stage-hire-brisbane", "event-management-brisbane"],
  },
  {
    slug: "stage-hire-brisbane",
    kind: "service",
    name: "Stage hire",
    h1: "Stage hire",
    accent: "Brisbane",
    title: "Stage Hire Brisbane: Decks, Risers and Treads",
    description:
      "Hire staging in Brisbane: stage decks, legs at every height, treads, handrails and skirting, or a ready-made stage kit. Delivered and built by our crew, or picked up.",
    intro: [
      "Staging is one of the most hired things in our warehouse. We hire stage decks, legs in a range of heights, treads, handrails and stage skirting, so you can build anything from a small speaker riser to a full conference or concert stage.",
      "Not sure what you need? Start with a ready-made stage kit in the hire shop, or send us your room size and we'll work out the decks, legs and steps. Our production crew can deliver and build the stage, and add lighting, audio and drape to finish it.",
    ],
    points: ["Stage decks and legs at different heights", "Treads, handrails and skirting", "Ready-made stage kits", "Delivery, build and pack-down by our crew", "Lighting, audio and drape to match"],
    service: "production",
    jobTypes: ["Production", "Gala"],
    hireWords: ["stag", "stage", "riser", "tread", "handrail", "skirt"],
    faqs: [
      { q: "Can you set up the stage for us?", a: "Yes. Our crew can deliver, build and pack down the stage, or you can pick up and build it yourself for smaller stages." },
      { q: "What size stage do I need?", a: "Send us your room size, guest numbers and what happens on stage (speakers, a band, awards) and we'll recommend a size. A common conference stage is 4.8 x 2.4 m at 600 mm high, which is a ready-made kit in the shop." },
    ],
    related: ["pipe-and-drape-hire-brisbane", "truss-hire-brisbane", "lighting-and-av-hire-brisbane"],
  },
  {
    slug: "pipe-and-drape-hire-brisbane",
    kind: "service",
    name: "Pipe and drape hire",
    h1: "Pipe and drape",
    accent: "hire Brisbane",
    title: "Pipe and Drape Hire Brisbane",
    description:
      "Pipe and drape hire in Brisbane: telescopic uprights, base plates, crossbars and black, white and coloured drapes to hide walls, split rooms and frame stages.",
    intro: [
      "Pipe and drape is the quickest way to change a room: hide walls and back-of-house, split a space, frame a stage or build a backdrop. We hire telescopic uprights, base plates, crossbars, weights and a range of drapes and curtains.",
      "The hire shop has a ready-made 3 metre bay kit, so you can add as many bays as you need to your quote. Our crew can install it, or you can pick it up from our Brisbane warehouse.",
    ],
    points: ["Telescopic uprights and crossbars", "Base plates and weights", "Black wool, white and coloured drapes", "Ready-made 3 m bay kits", "Installed by our crew or picked up"],
    service: "production",
    jobTypes: ["Production", "Corporate"],
    hireWords: ["drape", "curtain", "pushup", "pipe", "cross-bar", "crossbar", "star cloth"],
    faqs: [
      { q: "How much pipe and drape do I need?", a: "Measure the wall or line you want to cover and divide by 3 m for the number of bays. Add the bays to a quote and we'll check heights and drape colours with you." },
      { q: "What drape heights do you have?", a: "Uprights are telescopic, so bays can be set at different heights. Tell us your ceiling height and we'll match the drapes." },
    ],
    related: ["stage-hire-brisbane", "truss-hire-brisbane", "exhibition-stands-brisbane"],
  },
  {
    slug: "truss-hire-brisbane",
    kind: "service",
    name: "Truss and rigging hire",
    h1: "Truss and rigging",
    accent: "hire Brisbane",
    title: "Truss and Rigging Hire Brisbane",
    description:
      "Truss and rigging hire in Brisbane for stages, lighting rigs, signage and goal posts, with experienced riggers to design and install it safely.",
    intro: [
      "Truss holds up the lighting, signage, screens and scenery that make an event. We hire truss and rigging hardware and our production team, with decades of staging and rigging experience, can design the structure and install it safely.",
      "Truss is often hired together with staging and drape, so you can add all three to one quote and have one crew deliver and build the lot.",
    ],
    points: ["Truss for lighting rigs, goal posts and signage", "Rigging hardware", "Design and install by experienced riggers", "Bundled with staging, drape and lighting"],
    service: "production",
    jobTypes: ["Production", "Exhibition"],
    hireWords: ["truss", "rigging", "hoist", "clamp", "base plate"],
    faqs: [
      { q: "Do you install the truss?", a: "Yes. Truss and rigging are usually installed by our production crew. Tell us your venue and what needs to hang from it, and we'll plan the structure." },
    ],
    related: ["stage-hire-brisbane", "lighting-and-av-hire-brisbane", "pipe-and-drape-hire-brisbane"],
  },
  {
    slug: "lighting-and-av-hire-brisbane",
    kind: "service",
    name: "Lighting and AV",
    h1: "Lighting and audio visual",
    accent: "for events",
    title: "Event Lighting and AV Brisbane",
    description:
      "Event lighting, audio and vision in Brisbane, designed and run by our production team, for conferences, galas, launches and concerts.",
    intro: [
      "Great production should support the creative vision and run flawlessly behind the scenes. Our production team designs and runs lighting, audio and vision for conferences, gala dinners, brand activations and outdoor events, working with your venue and suppliers.",
      "Our team includes lighting specialists who started in theatre, so we light rooms and sets to look their best in person and in photos.",
    ],
    points: ["Lighting design and operation", "Audio and microphones", "Vision and screens", "Technical management on the day"],
    service: "production",
    jobTypes: ["Production", "Gala", "Theatre"],
    hireWords: ["light", "lighting", "led", "audio", "sound", "speaker", "vision", "screen", "projector", "uplight"],
    faqs: [
      { q: "Can you light our event and run it on the night?", a: "Yes. Our production team designs the lighting and audio visual plan and operates it on the day, from bump-in to pack-down." },
    ],
    related: ["stage-hire-brisbane", "truss-hire-brisbane", "event-management-brisbane"],
  },
  {
    slug: "exhibition-stands-brisbane",
    kind: "service",
    name: "Exhibition stands",
    h1: "Exhibition stand design",
    accent: "and build",
    title: "Exhibition Stands Brisbane: Design and Build",
    description:
      "Custom exhibition stands designed and built in our Brisbane workshop for trade shows at BCEC, RICC and across Australia: 3D design, fabrication, install and pack-down.",
    intro: [
      "Behind every stand is our own team of designers, carpenters, scenic artists and fabricators. We take your stand from the first concept and 3D visual through fabrication, transport, installation and pack-down.",
      "Our workshop does timber and metal fabrication, CNC routing, scenic construction, faux finishes and electrical integration, so custom stands are built in Brisbane, not ordered from a catalogue. We've built stands for brands such as Coca-Cola, AWS, Mazda, Sumitomo and Thermomix, and for shows like the Brisbane Truck Show and Hort Connections.",
    ],
    points: ["Concept and 3D stand design", "Custom fabrication in our workshop", "Display furniture and stand hire", "Transport, install and pack-down", "Reusable stands for repeat shows"],
    service: "exhibition",
    jobTypes: ["Exhibition"],
    hireWords: ["exhibition", "expo", "display", "booth", "shell", "plinth", "counter", "furniture"],
    faqs: [
      { q: "Do you build custom exhibition stands?", a: "Yes. Stands are designed and built in our own Brisbane workshop, then delivered, installed and packed down by our team." },
      { q: "Can we reuse our stand at more than one show?", a: "Yes. We can design a stand to pack down and rebuild for later shows." }, // TODO(client): confirm stand storage is offered
    ],
    related: ["pipe-and-drape-hire-brisbane", "event-management-brisbane"],
  },
  {
    slug: "christmas-event-styling-brisbane",
    kind: "service",
    name: "Christmas styling",
    h1: "Christmas styling for venues",
    accent: "and events",
    title: "Christmas Decorations and Styling Brisbane",
    description:
      "Commercial Christmas styling in Brisbane and the Gold Coast: giant trees, festive installations for hotels and shopping centres, and Christmas party theming and hire.",
    intro: [
      "Every year we install Christmas for hotels, shopping centres, hospitals, councils and corporate offices: giant trees, festive entrances, photo moments and window displays, plus theming and hire for end of year parties.",
      "Recent Christmas work includes the W Hotel, Dorsett, SkyPoint, Sofitel, The Star Gold Coast, Brisbane Arcade, Redland City Council and the Lord Mayor's Christmas Carols. We design, build, install and pack down, and many clients book us again each year.",
    ],
    points: ["Giant Christmas trees and installations", "Hotel lobby and shopping centre styling", "Christmas party theming and hire", "Install in November, pack-down in January"],
    service: "styling",
    jobTypes: ["Seasonal"],
    hireWords: ["christmas", "xmas", "tree", "bauble", "wreath", "festive", "snow"],
    faqs: [
      { q: "When should we book Christmas styling?", a: "As early as you can. Installs usually happen in November, so talk to us mid-year to lock in your dates." },
      { q: "Do you hire Christmas decorations for parties?", a: "Yes. Christmas trees, decor and theming pieces are in the hire shop, and our team can style the venue for you." },
    ],
    related: ["event-styling-brisbane", "gala-dinner-theming-brisbane"],
  },
  {
    slug: "event-management-brisbane",
    kind: "service",
    name: "Event management",
    h1: "Event management",
    accent: "Brisbane",
    title: "Event Management Brisbane: Corporate Events",
    description:
      "Full-service corporate event management in Brisbane: strategy, venues, budgets, suppliers, styling, production and on-site event managers from one team.",
    intro: [
      "We combine strategic event management with our own creative, styling, production, fabrication and hire teams, so one team takes your event from concept to completion. Whether you need full event management or support with one part of it, we tailor the service to your goals.",
      "From venue sourcing, budgeting and supplier management to creative direction, logistics, technical production and on-site delivery, we run conferences, gala dinners, exhibitions, incentives, brand activations and corporate celebrations across Australia.",
    ],
    points: ["Strategy, budgets and venue sourcing", "Supplier management and run sheets", "Creative, styling and production in-house", "On-site event managers"],
    service: "event-management",
    jobTypes: ["Corporate", "Gala"],
    hireWords: ["stage", "drape", "furniture", "lectern", "decor"],
    faqs: [
      { q: "Can you manage just part of our event?", a: "Yes. We can run the whole event or support your team with one part, such as theming, production or on-site management." },
    ],
    related: ["event-styling-brisbane", "lighting-and-av-hire-brisbane", "gala-dinner-theming-brisbane"],
  },
  {
    slug: "theatre-set-design-brisbane",
    kind: "service",
    name: "Theatre sets",
    h1: "Theatre set design",
    accent: "and construction",
    title: "Theatre Set Design and Construction Brisbane",
    description:
      "Theatre and opera sets designed, built and painted in Brisbane: flats, scenic art, props and staging for musicals, plays and opera companies.",
    intro: [
      "Our team's roots are in theatre. We build and paint sets, flats and props for musicals, plays and opera, and our founder Tony Noble has worked with Opera Queensland, Queensland Ballet and the Royal Queensland Theatre Company.",
      "Recent shows include Little Shop of Horrors, Billy Elliot, The Woman in Black, Steel Magnolias, The Pirates of Penzance and The 39 Steps. Larger theatrical builds come from our sister company, Scenery Makers Australia, made in the same Brisbane workshop.",
    ],
    points: ["Set design and construction", "Theatrical flats and scenic art", "Props and sculpture", "Set hire for touring and repeat shows"],
    service: "exhibition",
    jobTypes: ["Theatre"],
    hireWords: ["flat", "prop", "scenic", "drape", "stage"],
    faqs: [
      { q: "Do you hire theatre flats and props?", a: "Yes. Flats, props and drapes are in the hire shop, and we can build or paint new pieces for your show." },
    ],
    related: ["event-styling-brisbane", "stage-hire-brisbane", "pipe-and-drape-hire-brisbane"],
  },

  /* Areas. Only places with real jobs to show. */
  {
    slug: "brisbane",
    kind: "area",
    name: "Brisbane",
    h1: "Event hire and styling",
    accent: "in Brisbane",
    title: "Event Hire Brisbane: Styling, Staging and Theming",
    description:
      "Event hire in Brisbane from a local events team: staging, drape, furniture, styling and theming pieces, delivered by van or installed by our crew. Request a quote online.",
    intro: [
      "We've been part of Brisbane's events industry for over 20 years, from our Brisbane warehouse and workshop. Browse our hire collection online, add pieces to a quote and our team sends your pricing.",
      "We deliver across Brisbane by van, or our crew installs larger jobs like staging, drape and theming. Recent Brisbane work includes the Brisbane Truck Show, the Lord Mayor's Christmas Carols, the W Hotel, Brisbane Arcade, Sofitel and the UQ Law Ball.",
    ],
    points: ["Van delivery across Brisbane", "Pick up from our Brisbane warehouse", "Install and pack-down crews", "Styling, staging, drape and theming hire"],
    service: "production",
    jobSlugs: ["brisbane-truck-show-2025", "lord-mayors-christmas-carols-2024", "w-hotel-festive", "brisbane-arcade-christmas", "uq-law-ball-tangled", "sofitel-christmas-tree-2025", "brisbane-marriott", "beda-brisbane-pop-up"],
    hireWords: [],
    faqs: [],
    related: ["gold-coast", "logan", "stage-hire-brisbane", "event-styling-brisbane"],
  },
  {
    slug: "gold-coast",
    kind: "area",
    name: "Gold Coast",
    h1: "Event hire and styling",
    accent: "on the Gold Coast",
    title: "Event Hire Gold Coast: Styling, Staging and Theming",
    description:
      "Event hire, theming and styling on the Gold Coast: staging, drape and styling pieces delivered from Brisbane, plus full theming for galas, awards and activations.",
    intro: [
      "We work on the Gold Coast all year round, from gala dinners and awards nights to hotel Christmas installs and brand activations. Our hire stock is delivered by van from our Brisbane warehouse, and our crew installs staging, drape and theming on site.",
      "Recent Gold Coast work includes the Australian of the Year Awards, The Star Gold Coast, SkyPoint, the Gold Coast 500 and Bondi Boost at Royal Pines.",
    ],
    points: ["Van delivery to the Gold Coast", "Theming for galas and awards nights", "Hotel and venue Christmas installs", "Activations and pop-ups"],
    service: "styling",
    jobSlugs: ["australian-of-the-year-gold-coast", "the-star-gold-coast", "skypoint-christmas", "gold-coast-500", "bondi-boost-at-royal-pines", "spar-hollywood-gala"],
    hireWords: [],
    faqs: [],
    related: ["brisbane", "logan", "gala-dinner-theming-brisbane", "christmas-event-styling-brisbane"],
  },
  {
    slug: "logan",
    kind: "area",
    name: "Logan",
    h1: "Event hire",
    accent: "in Logan",
    title: "Event Hire Logan: Staging, Drape and Styling",
    description:
      "Event hire in Logan: staging, pipe and drape, furniture and styling pieces with our lowest van delivery rate, or pick up from our Brisbane warehouse.",
    intro: [
      "Logan is in our lowest-priced van delivery zone, and pick ups from our Brisbane warehouse are a short drive. Hire staging, drape, furniture and styling pieces online and our team sends your pricing.",
      "We've styled events such as the Logan Sports Awards and Redland City Council's Christmas, and we're happy to help with school formals, community events and celebrations across Logan and the Redlands.",
    ],
    points: ["Lowest van delivery rate", "Pick up in Brisbane", "Staging, drape and styling hire", "Theming for awards and community events"],
    service: "production",
    jobSlugs: ["logan-sports-awards", "redland-city-council-christmas"],
    hireWords: [],
    faqs: [],
    related: ["brisbane", "gold-coast", "stage-hire-brisbane"],
  },
];

export const SERVICE_LANDINGS = LANDINGS.filter((l) => l.kind === "service");
export const AREA_LANDINGS = LANDINGS.filter((l) => l.kind === "area");
export const landingHref = (l: Landing) => (l.kind === "area" ? `/event-hire/${l.slug}` : `/services/${l.slug}`);
export const findLanding = (slug: string) => LANDINGS.find((l) => l.slug === slug);

/** How each job type is named for search, and the landing page it links to. */
export const JOB_TYPE_SEO: Record<JobType, { label: string; href: string; guide: string }> = {
  Corporate: { label: "Corporate event", href: "/services/event-management-brisbane", guide: "event management" },
  Gala: { label: "Gala and awards night theming", href: "/services/gala-dinner-theming-brisbane", guide: "gala and awards night theming" },
  Activation: { label: "Brand activation", href: "/activations", guide: "brand activations" },
  Exhibition: { label: "Exhibition stand", href: "/services/exhibition-stands-brisbane", guide: "exhibition stands" },
  Production: { label: "Event production and staging", href: "/services/stage-hire-brisbane", guide: "stage hire" },
  Theatre: { label: "Theatre set", href: "/services/theatre-set-design-brisbane", guide: "theatre sets" },
  Seasonal: { label: "Seasonal styling", href: "/services/christmas-event-styling-brisbane", guide: "Christmas and seasonal styling" },
};
