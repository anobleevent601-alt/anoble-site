/**
 * Site copy from Jodie's "Notes for Website update" doc (Dec 2026), edited
 * lightly: no em dashes, Australian spelling, typos fixed.
 */

/**
 * Jodie's doc opens with "A Noble Event has a combined 270 years of experience..."
 * Held back until Jodie confirms the figure (Nia, 18 Dec 2026). The business turns 21 this year.
 */
export const INTRO =
  "We offer everything events: custom set design and construction, stage and prop hire, lighting, styling and theming, and full event management.";

export type Service = {
  slug: string;
  t: string;
  short: string;
  body: string[];
  points: string[];
  cta: { label: string; href: string };
  img: string;
  src?: string;
};

/** Order agreed with Nia (18 Dec 2026): styling, production, exhibition, then management. */
export const SERVICES: Service[] = [
  {
    slug: "styling",
    t: "Creative and event styling",
    short: "Creative direction, concepts, styling and 3D visuals that turn a room into a world.",
    body: [
      "At A Noble Event, creativity is the foundation of every unforgettable experience. Exceptional events begin with a strong creative vision: one that reflects your brand, engages your audience and creates moments people remember. Our team specialises in creative direction, concept development, event styling, spatial design and 3D visualisation, transforming ideas into immersive environments that inspire and connect.",
      "Every project starts by understanding your objectives, audience and brand story. We then develop a cohesive creative concept and curate every detail, from colour palettes, furniture, florals and lighting to staging, signage and visual elements, so every touchpoint works together.",
      "Our collaborative approach combines imagination with practical expertise, guiding each project from the first concept through to installation and on-site styling. Where needed, our in-house fabrication team creates bespoke pieces that lift the design, so every event is as unique as the story it tells.",
    ],
    points: ["Creative direction and concepts", "Event styling and theming", "Spatial design and 3D visuals", "Bespoke pieces from our workshop"],
    cta: { label: "Shop styling hire", href: "/hire" },
    img: "Styled event, tablescape or theming photo",
    src: "/photos/hero-hero-shots/45.webp",
  },
  {
    slug: "production",
    t: "Production and hire",
    short: "Staging, lighting, audio, vision and rigging, plus a hire collection to fill the room.",
    body: [
      "Exceptional events are built on seamless production. We combine technical expertise with creative thinking to deliver production that lifts every experience. From intimate corporate gatherings to large-scale conferences, gala dinners and brand activations, we bring the expertise, technology and support to run every event with precision.",
      "Our experienced production team delivers tailored solutions across staging, lighting, audio, vision, rigging and technical management, working with clients, venues and suppliers so every detail is considered. Great production should support the creative vision and run flawlessly behind the scenes.",
      "Alongside production we offer an extensive range of premium event hire: staging, furniture, decor, bars, props, signage, scenic elements and bespoke event infrastructure. One trusted partner, one cohesive look, and the convenience of sourcing it all in one place.",
      "From planning through to bump-in, live delivery and pack-down, our team is committed to reliable production, exceptional service and experiences that leave a lasting impression.",
    ],
    points: ["Staging and rigging", "Lighting design and operation", "Audio visual and vision", "Furniture, decor, bars and props for hire"],
    cta: { label: "Shop production hire", href: "/hire?dept=production" },
    img: "Stage, lighting or audio visual photo",
    src: "/photos/hero-hero-shots/11.webp",
  },
  {
    slug: "exhibition",
    t: "Exhibition and activation",
    short: "Stands, pop-ups and brand activations, designed and built in our own workshop.",
    body: [
      "Behind every exhibition and activation is a team of creatives, designers, sculptors, scenic artists, prop fabricators and skilled carpenters who love turning ambitious ideas into unforgettable brand experiences. From the first concept and 3D visualisation through to fabrication, installation and pack-down, we manage every stage with precision and craftsmanship.",
      "Our in-house capabilities span timber and metal fabrication, CNC routing, scenic construction, theatrical flats, custom props, sculpting, faux finishes, electrical integration, rigging, transport and end-to-end project management. Whether you're launching a product, exhibiting at a trade show or rolling out a national activation, we create bespoke environments that command attention, invite interaction and connect brands with their audiences.",
      "No idea is too ambitious. If you can imagine it, our team has the creativity, expertise and craftsmanship to bring it to life.",
    ],
    points: ["Exhibition stands and displays", "Brand activations and pop-ups", "Timber, metal and CNC fabrication", "Scenic art, props and sculpture"],
    cta: { label: "See activations", href: "/activations" },
    img: "Exhibition stand or activation photo",
    src: "/photos/hero-hero-shots/82.webp",
  },
  {
    slug: "event-management",
    t: "Event strategy and management",
    short: "One team from concept to pack-down: venues, budgets, suppliers, logistics and the day itself.",
    body: [
      "Event management is more than coordinating timelines and suppliers. It's about bringing every element together to deliver an exceptional experience. We offer a truly integrated approach, combining strategic event management with in-house creative, styling, production, fabrication and hire. One experienced team, one clear vision and one trusted partner from concept to completion.",
      "Whether you need full-service event management or support for one stage of your event, we tailor our services to your objectives. From venue sourcing, budgeting and supplier management to creative direction, logistics, technical production and on-site delivery, we manage every detail with care.",
      "Our strength is bringing together every discipline an extraordinary event needs. With decades of experience delivering conferences, gala dinners, exhibitions, incentives, brand activations and corporate celebrations across Australia, we create events that are flawlessly run and thoughtfully designed to engage and inspire.",
    ],
    points: ["Strategy, budgets and venue sourcing", "Suppliers, logistics and run sheets", "Technical production", "On-site event managers"],
    cta: { label: "Start a project", href: "/contact" },
    img: "Event management photo: crowd, gala or conference",
    src: "/photos/hero-hero-shots/12.webp",
  },
];

export const ABOUT = [
  "We are a full-service event management company made up of a team of creatives who will help you deliver your event with flawless professionalism. We are full-service because we love everything about events. In fact, we thrive under pressure and always rise to a good challenge!",
  "Whether you need staging, lighting, sound, audio visual, theming, styling or equipment hire, A Noble Event provides all the production, technical and design services for special events. Every event is different, and sometimes you are looking for that special something, which is why we are also experts in exhibition design and construction. Give us your concept and we'll turn it into reality.",
  "We encourage transparency between our team and yours, with one objective: bespoke, innovative and upscale events. Our experienced team becomes an extension of yours and works alongside you from the first concept to final delivery. If you already have production people in place, we're happy to lend a hand and add extra support and hands on deck.",
];

export const TEAM_INTRO = [
  "At A Noble Event, our team is more than a group of individuals working together. We're a family that shares a passion for creating unforgettable experiences. With talented professionals across many fields, we bring creativity and expertise to every project.",
  "At the helm is Tony Noble, the patriarch of the family, who leads by example and works side by side with us to bring our clients' visions to life. We're a hands-on team that's not afraid to roll up our sleeves, so every detail of your event is taken care of and you can relax and enjoy it.",
];

export type Person = { name: string; role: string; bio: string[] };

export const TEAM: Person[] = [
  {
    name: "Tony Noble",
    role: "Founder and Event Technical Director",
    bio: [
      "Tony is an event industry veteran with over 45 years of experience as an Event Technical Director and Event Specialist. He has a keen eye for detail, a creative flair for design and deep technical knowledge across staging and set design, lighting, sound, audio visual, theming and decor, and project management.",
      "He has worked with Opera Queensland, Queensland Ballet and the Royal Queensland Theatre Company, and has managed events across Australia and internationally, including Singapore, Fiji, Tahiti, Hong Kong and the USA.",
      "Tony works closely with clients to understand their vision and turn it into reality. For him, attention to detail is the key to a successful event, and the best part is seeing the joy on a client's face when their vision comes to life.",
    ],
  },
  {
    name: "Jodie McDonald",
    role: "Creative Event Director",
    bio: [
      "With more than 25 years creating extraordinary events and brand experiences, Jodie is known for her creative vision, strategic thinking and attention to detail. She has built her career on turning ideas into immersive experiences that inspire audiences and achieve meaningful outcomes for clients.",
      "Her love of creativity started early, inspired by music, visual arts, theatre, design and storytelling. She began with a Business Degree majoring in tourism, and the world of events brought her commercial sense and creative instincts together.",
      "From large-scale conferences and gala dinners to brand activations and bespoke corporate experiences, Jodie sees the bigger picture without missing the smallest detail. Her philosophy is simple: relationships are everything.",
    ],
  },
  {
    name: "Paul Rowell",
    role: "Creative Designer",
    bio: [
      "Paul has more than 30 years designing immersive environments and visitor experiences. After studying Interior Design at the Queensland College of Art, he started in film and commercial set design before joining Brandi Projects, rising from intern to Lead Designer and then co-owner and Director for more than 15 years.",
      "He has led award-quality exhibitions, interpretive visitor centres, museums, mobile displays and public spaces for government, cultural and corporate clients across Australia. Paul is a member of the Design Institute of Australia and the Australian Museums and Galleries Association.",
    ],
  },
  {
    name: "Marcelle Haigh",
    role: "Senior Event Manager",
    bio: [
      "Marcelle brings a background in venue sales, event management and business development, and a client-first approach to every project. Her time on the venue side helps her anticipate client needs and operational challenges before they happen.",
      "Known for her attention to detail, she refuses to accept that something can't be done. Since joining A Noble Event she has found a passion for production, activations and custom builds.",
      "Outside the office, Marcelle is a proud mum to Moose, her Golden Retriever, who visits headquarters often and is thoroughly spoiled by the workshop team.",
    ],
  },
  {
    name: "James Kenny",
    role: "Operations Manager and Lighting Specialist",
    bio: [
      "James has been in the industry since 1985. After studying at the Brisbane College of Advanced Education (now QUT), he became Senior Lighting Technician at QPAC, and has since worked across staging and rigging, where he earned the nickname \"Shimmy\".",
      "Away from work you'll find him at tabletop games and trivia nights, where he's known as \"Professor James\".",
    ],
  },
  {
    name: "Mark Porter",
    role: "Production Manager, Events",
    bio: [
      "Mark has 35 years in events across theming and staging. He is also a DJ and entertainer, loves sailing, and never says no to a zooper dooper.",
    ],
  },
  {
    name: "Leo Herreygers",
    role: "Scenic Artist",
    bio: [
      "Leo has spent decades on theatre props and scenic art. A musician and artist, he has opened four art galleries.",
    ],
  },
  { name: "Darryn", role: "Head Carpenter", bio: ["[Bio to come from Jodie.]"] },
];

export const CLIENTS = [
  "We are proud to deliver exceptional experiences for a diverse range of clients, from emerging businesses to globally recognised brands and industry leaders.",
  "Every event gets the same commitment to creativity, precision and flawless execution. Whatever the scale, every client deserves a bespoke experience that is thoughtfully designed, expertly managed and memorable for all the right reasons.",
  "Collaboration sits at the heart of everything we do. We take the time to understand your vision, objectives and audience, and turn ideas into meaningful experiences through strategic thinking, creative innovation and attention to detail.",
];

export const SUSTAINABILITY = {
  intro:
    "Sustainability is part of how we plan, produce and deliver events. We are committed to reducing our environmental impact through responsible business practices, thoughtful design and continuous improvement across our office, warehouse and onsite operations.",
  points: [
    ["Responsible sourcing", "Choosing sustainable, reusable and repurposed products wherever possible."],
    ["Resource efficiency", "Using less energy, water, paper and fuel, and planning transport and logistics carefully."],
    ["Waste reduction", "Repairing, reusing, recycling and extending the life of event assets, and minimising single-use materials."],
    ["Sustainable partnerships", "Working with suppliers who share our commitment to ethical and environmentally responsible practices."],
    ["Client collaboration", "Practical ideas that reduce the environmental impact of events without compromising creativity or quality."],
  ] as const,
  close:
    "Sustainability is an ongoing journey. Through innovation, collaboration and responsible decisions, we are committed to exceptional events and a more sustainable future for our industry.",
};

export const ANTI_SLAVERY = [
  "We are committed to doing business with integrity, transparency and respect for human rights. We have zero tolerance for modern slavery, forced labour, human trafficking or any form of worker exploitation.",
  "We are committed to ethical procurement and work with suppliers, contractors and partners who share our values and uphold fair labour practices. We encourage transparency throughout our supply chain and regularly review our business relationships.",
  "By making informed, responsible decisions, we strive to protect human rights and contribute to a safe, fair and sustainable industry.",
];

export const HIRE_COPY = [
  "Our hire collection is carefully curated to give you premium styling pieces, decor, bars, staging, props and event infrastructure, all ready to browse and add to a quote online.",
  "Looking for something beyond our collection? Through our network of suppliers across Australia we can source unique and specialist pieces, and when the perfect piece doesn't exist, our creative and fabrication teams can design and make it for your event.",
];
