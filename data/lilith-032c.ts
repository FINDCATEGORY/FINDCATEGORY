export type Lilith032cCurrency = "KRW" | "USD" | "EUR"

export type Lilith032cCollectionId =
  | "all"
  | "men"
  | "women"
  | "merch"
  | "magazine"
  | "posters"

export interface Lilith032cCategoryCard {
  id: string
  prefix: string
  label: string
  tone: "silver" | "brand" | "white"
  target:
    | { type: "content" }
    | { type: "radio" }
    | { type: "collection"; collection: Lilith032cCollectionId }
}

export interface Lilith032cHeroBlock {
  id: string
  prefix: string
  sectionLabel: string
  title: string
  subtitle: string
  imageUrl: string
  target:
    | { type: "article"; articleId: string }
    | { type: "collection"; collection: Lilith032cCollectionId }
    | { type: "product"; productId: string }
    | { type: "radio" }
}

export interface Lilith032cProduct {
  id: string
  title: string
  collection: Exclude<Lilith032cCollectionId, "all">
  tag: string
  priceKrw: number
  priceUsd: number
  priceEur: number
  images: string[]
  sizes: Array<{ label: string; available: boolean }>
  details: string[]
  description: string
}

export interface Lilith032cArticle {
  id: string
  category: string
  title: string
  subtitle: string
  author: string
  date: string
  heroImage: string
  body: string[]
}

export interface Lilith032cRadioShow {
  id: string
  episode: string
  title: string
  artist: string
  date: string
  duration: string
  location: string
  cover: string
  tracklist: string[]
}

export interface Lilith032cLookbook {
  id: string
  season: string
  title: string
  credits: string
  images: Array<{ src: string; look: string }>
}

export const LILITH_032C_ISSUE_TEXT = 'Issue #08 “LEGACY MANAGEMENT”'

export const LILITH_032C_CATEGORY_CARDS: Lilith032cCategoryCard[] = [
  {
    id: "cat-content",
    prefix: "LILITH",
    label: "Content",
    tone: "silver",
    target: { type: "content" },
  },
  {
    id: "cat-radio",
    prefix: "LILITH",
    label: "Pyrate Radio",
    tone: "silver",
    target: { type: "radio" },
  },
  {
    id: "cat-magazine",
    prefix: "LILITH",
    label: "Magazine",
    tone: "brand",
    target: { type: "collection", collection: "magazine" },
  },
  {
    id: "cat-posters",
    prefix: "LILITH",
    label: "Posters",
    tone: "brand",
    target: { type: "collection", collection: "posters" },
  },
  {
    id: "cat-men",
    prefix: "LILITH",
    label: "Shop Men",
    tone: "white",
    target: { type: "collection", collection: "men" },
  },
  {
    id: "cat-women",
    prefix: "LILITH",
    label: "Shop Women",
    tone: "white",
    target: { type: "collection", collection: "women" },
  },
  {
    id: "cat-merch",
    prefix: "LILITH",
    label: "Shop Merch",
    tone: "white",
    target: { type: "collection", collection: "merch" },
  },
]

export const LILITH_032C_HERO_BLOCKS: Lilith032cHeroBlock[] = [
  {
    id: "hero-fw26",
    prefix: "LILITH",
    sectionLabel: "Ready-to-Wear",
    title: "CONCRETE SILHOUETTES FW26",
    subtitle:
      "THE NEW READY-TO-WEAR COLLECTION EXPLORES ARCHITECTURAL TAILORING, RAW LEATHER, AND INDUSTRIAL PROTECTION",
    imageUrl: "/wip/lilith-b/hero-campaign.webp",
    target: { type: "collection", collection: "men" },
  },
  {
    id: "hero-radio",
    prefix: "LILITH",
    sectionLabel: "Music",
    title: "NOCTURNE FREQUENCIES",
    subtitle:
      "SEOUL AND BERLIN UNDERGROUND PRODUCERS CONVERGE FOR AN EIGHT-HOUR ANALOG BROADCAST FROM HANNAM STUDIO",
    imageUrl: "/wip/lilith-b/hero-radio.webp",
    target: { type: "radio" },
  },
  {
    id: "hero-magazine",
    prefix: "LILITH",
    sectionLabel: "Magazine",
    title: 'ISSUE #08 “LEGACY MANAGEMENT”',
    subtitle:
      "THE BIANNUAL PRINT MANUAL FOR FREEDOM, RESEARCH, AND CREATIVITY — NOW SHIPPING WORLDWIDE",
    imageUrl: "/wip/lilith-b/hero-magazine.webp",
    target: { type: "product", productId: "lilith-issue-08" },
  },
  {
    id: "hero-monolith",
    prefix: "LILITH",
    sectionLabel: "Fashion",
    title: "MONOLITH TAILORING",
    subtitle:
      "SCULPTURAL VIRGIN WOOL OVERCOATS AND RAW SILK LAYERS PHOTOGRAPHED INSIDE THE BRUTALIST HALL",
    imageUrl: "/wip/lilith-b/hero-rtw.webp",
    target: { type: "article", articleId: "monolith-tailoring" },
  },
  {
    id: "hero-gallery",
    prefix: "LILITH",
    sectionLabel: "Gallery",
    title: "ARCHIVE OBJECTS 2021–2026",
    subtitle:
      "LIMITED-EDITION EXHIBITION POSTERS, WORKSHOP HOODIES, AND PRINTED ARTIFACTS FROM LILITH GALLERY",
    imageUrl: "/wip/lilith/editorial-04.webp",
    target: { type: "collection", collection: "posters" },
  },
]

export const LILITH_032C_PRODUCTS: Lilith032cProduct[] = [
  {
    id: "lilith-issue-08",
    title: 'LILITH ISSUE #08 "LEGACY MANAGEMENT"',
    collection: "magazine",
    tag: "PRINT / ISSUE #08",
    priceKrw: 38000,
    priceUsd: 28,
    priceEur: 25,
    images: [
      "/wip/lilith-b/product-magazine.webp",
      "/wip/lilith-b/hero-magazine.webp",
    ],
    sizes: [{ label: "ONE SIZE", available: true }],
    details: [
      "312 PAGES — FULL-BLEED OFFSET PRINT",
      "SIGNATURE PANTONE RED SPINE BINDING",
      "PRINTED IN GERMANY / DISTRIBUTED WORLDWIDE",
    ],
    description:
      "Issue #08 examines institutional memory, architectural permanence, and contemporary subculture across Berlin, Seoul, and Tokyo.",
  },
  {
    id: "lilith-workshop-hoodie",
    title: "WORKSHOP HEAVYWEIGHT HOODIE — BLACK",
    collection: "merch",
    tag: "MERCH / WORKSHOP",
    priceKrw: 345000,
    priceUsd: 255,
    priceEur: 235,
    images: [
      "/wip/lilith/product-top.webp",
      "/wip/lilith-b/hero-radio.webp",
    ],
    sizes: [
      { label: "XS", available: false },
      { label: "S", available: true },
      { label: "M", available: true },
      { label: "L", available: true },
      { label: "XL", available: true },
    ],
    details: [
      "540GR — 100% HEAVYWEIGHT ORGANIC COTTON FLEECE",
      "BOXY ARCHITECTURAL FIT WITH DROPPED SHOULDERS",
      "GARMENT DYED PITCH BLACK",
    ],
    description:
      "Core LILITH Workshop silhouette cut from dense 540gsm loopback cotton jersey with reinforced double-layer hood.",
  },
  {
    id: "lilith-architectural-coat",
    title: "MONOLITH VIRGIN WOOL OVERCOAT — OBSIDIAN",
    collection: "men",
    tag: "FW26 / MEN",
    priceKrw: 1680000,
    priceUsd: 1240,
    priceEur: 1140,
    images: [
      "/wip/lilith/product-coat.webp",
      "/wip/lilith-b/hero-rtw.webp",
      "/wip/lilith/editorial-01.webp",
    ],
    sizes: [
      { label: "46", available: true },
      { label: "48", available: true },
      { label: "50", available: true },
      { label: "52", available: false },
    ],
    details: [
      "440GR — 100% VIRGIN WOOL MELTON",
      "CONCEALED HORN BUTTON PLACKET",
      "STRUCTURED SHOULDER LINE",
    ],
    description:
      "Severe, elongated overcoat engineered with sharp architectural shoulders and minimal concealed front fastening.",
  },
  {
    id: "lilith-wide-trousers",
    title: "PLEATED WIDE-LEG WOOL TROUSERS — CHARCOAL",
    collection: "men",
    tag: "FW26 / MEN",
    priceKrw: 820000,
    priceUsd: 610,
    priceEur: 560,
    images: [
      "/wip/lilith/product-trousers.webp",
      "/wip/lilith-b/hero-campaign.webp",
    ],
    sizes: [
      { label: "44", available: true },
      { label: "46", available: true },
      { label: "48", available: true },
      { label: "50", available: true },
    ],
    details: [
      "300GR — 100% HIGH-TWIST VIRGIN WOOL",
      "DEEP DOUBLE FRONT PLEATS",
      "FULL-LENGTH ARCHITECTURAL DRAPE",
    ],
    description:
      "Wide-cut tailored wool trousers built for fluid movement and crisp vertical drape.",
  },
  {
    id: "lilith-raw-silk-dress",
    title: "COLUMN RAW SILK SLEEVELESS DRESS — DUST",
    collection: "women",
    tag: "FW26 / WOMEN",
    priceKrw: 980000,
    priceUsd: 720,
    priceEur: 665,
    images: [
      "/wip/lilith/editorial-03.webp",
      "/wip/lilith/editorial-02.webp",
    ],
    sizes: [
      { label: "34", available: true },
      { label: "36", available: true },
      { label: "38", available: true },
      { label: "40", available: false },
    ],
    details: [
      "190GR — 100% UNREFINED RAW SILK",
      "FLOOR-LENGTH MINIMAL COLUMN CUT",
      "RAW HAND-STITCHED HEM",
    ],
    description:
      "Austere column dress crafted in matte raw silk with natural irregular texture and architectural fall.",
  },
  {
    id: "lilith-calfskin-tote",
    title: "UNLINED CALFSKIN STUDIO TOTE — BLACK",
    collection: "women",
    tag: "ACCESSORIES / WOMEN",
    priceKrw: 1080000,
    priceUsd: 790,
    priceEur: 730,
    images: [
      "/wip/lilith/product-bag.webp",
      "/wip/lilith/editorial-04.webp",
    ],
    sizes: [{ label: "ONE SIZE", available: true }],
    details: [
      "100% VEGETABLE-TANNED ITALIAN CALFSKIN",
      "UNLINED SUEDE INTERIOR",
      "HAND-PAINTED RAW EDGES",
    ],
    description:
      "Oversized geometric leather tote designed to carry print issues, 16-inch laptops, and studio essentials.",
  },
  {
    id: "lilith-bone-tunic",
    title: "SYSTEM ORGANIC COTTON SLEEVELESS — BONE",
    collection: "merch",
    tag: "MERCH / SYSTEM",
    priceKrw: 245000,
    priceUsd: 180,
    priceEur: 165,
    images: [
      "/wip/lilith/product-top.webp",
      "/wip/lilith/editorial-02.webp",
    ],
    sizes: [
      { label: "S", available: true },
      { label: "M", available: true },
      { label: "L", available: true },
      { label: "XL", available: false },
    ],
    details: [
      "210GR — 100% ORGANIC COTTON JERSEY",
      "RAW-CUT ARMHOLE & HEM",
      "PRE-WASHED DRY HANDFEEL",
    ],
    description:
      "Essential sleeveless layer engineered for stark monochrome uniform styling.",
  },
  {
    id: "lilith-poster-bunker",
    title: "EXHIBITION POSTER A1 — BUNKER STUDY #08",
    collection: "posters",
    tag: "POSTERS / LIMITED 200",
    priceKrw: 95000,
    priceUsd: 70,
    priceEur: 65,
    images: [
      "/wip/lilith-b/hero-campaign.webp",
      "/wip/lilith-b/hero-magazine.webp",
    ],
    sizes: [{ label: "A1 (594 × 841MM)", available: true }],
    details: [
      "250GR ARCHIVAL MATT ART PAPER",
      "NUMBERED EDITION OF 200",
      "SHIPPED IN REINFORCED GALLERY TUBE",
    ],
    description:
      "Large-format A1 gallery print produced for the LILITH Issue #08 exhibition in Seoul and Berlin.",
  },
]

export const LILITH_032C_ARTICLES: Lilith032cArticle[] = [
  {
    id: "monolith-tailoring",
    category: "Fashion",
    title: "MONOLITH TAILORING",
    subtitle:
      "HOW BRUTALIST ARCHITECTURE AND RAW INDUSTRIAL TEXTILES SHAPE LILITH'S PERMANENT WARDROBE",
    author: "LILITH EDITORIAL DESK",
    date: "DEC 2026",
    heroImage: "/wip/lilith-b/hero-rtw.webp",
    body: [
      "Rejecting seasonal nostalgia, LILITH Fall/Winter 26 treats clothing as portable concrete: severe lines, heavy virgin wool melton, and unlined leather engineered to hold its own silhouette in empty space.",
      "Photographed under harsh directional gallery lights, each piece strips away ornament until only proportion, weight, and surface tension remain. Coats extend below the knee; trousers fall with unbroken vertical gravity.",
      "Conceived between Hannam and Kreuzberg, the collection bridges archival studio tailoring with functional club-night utility — garments designed to absorb wear, weather, and biography.",
    ],
  },
  {
    id: "legacy-management-essay",
    category: "Culture",
    title: "LEGACY MANAGEMENT IN THE AGE OF EPHEMERAL FEEDS",
    subtitle:
      "WHY PHYSICAL PRINT MANUALS AND PERMANENT GARMENT ARCHIVES MATTER MORE THAN EVER",
    author: "MINJAE PARK",
    date: "NOV 2026",
    heroImage: "/wip/lilith-b/hero-magazine.webp",
    body: [
      "When digital imagery dissolves within seconds, physical density becomes a radical act. Issue #08 gathers 312 pages of long-form essays, unretouched 35mm contact sheets, and architectural field notes.",
      "Every issue is bound with LILITH's signature Pantone red spine — designed not to be skimmed and discarded, but indexed on studio shelves as a living manual for freedom and research.",
    ],
  },
  {
    id: "bunker-campaign-notes",
    category: "Content",
    title: "INSIDE THE BUNKER SHOOT: RAW FLASH & ZERO RETOUCH",
    subtitle:
      "BEHIND THE SCENES OF THE FW26 CAMPAIGN PHOTOGRAPHED IN AN ABANDONED INDUSTRIAL STRUCTURE",
    author: "HANA SEO",
    date: "OCT 2026",
    heroImage: "/wip/lilith-b/hero-campaign.webp",
    body: [
      "Shot over a single twelve-hour winter night with direct on-camera flash and 35mm film stocks, the FW26 campaign refuses polished commercial lighting in favor of confrontational immediacy.",
      "The resulting frames sit halfway between surveillance documentation and classical portraiture, foregrounding the tactile friction between matte wool, calfskin leather, and raw poured concrete.",
    ],
  },
]

export const LILITH_032C_RADIO_SHOWS: Lilith032cRadioShow[] = [
  {
    id: "radio-08",
    episode: "EPISODE 048",
    title: "NOCTURNE FREQUENCIES: HANNAM → BERLIN",
    artist: "K. SORA & STUDIO MODULAR",
    date: "18 DEC 2026",
    duration: "58:40",
    location: "SEOUL / BERLIN",
    cover: "/wip/lilith-b/hero-radio.webp",
    tracklist: [
      "01. Static Prelude — Tape Loop I",
      "02. Concrete Pulse — Modular Dub",
      "03. Sub-Bass Monolith — 124 BPM Live Cut",
      "04. Night Transit (Kreuzberg Version)",
    ],
  },
  {
    id: "radio-07",
    episode: "EPISODE 047",
    title: "INDUSTRIAL AMBIENT FOR STUDIO FITTINGS",
    artist: "ARCHIVE SOUND SYSTEM",
    date: "04 DEC 2026",
    duration: "62:15",
    location: "BERLIN",
    cover: "/wip/lilith-b/hero-campaign.webp",
    tracklist: [
      "01. Glass & Steel — Opening Drone",
      "02. Red Spine — Analog Arp Study",
      "03. Cold Concrete Echoes",
    ],
  },
]

export const LILITH_032C_LOOKBOOKS: Lilith032cLookbook[] = [
  {
    id: "fw26",
    season: "FALL/WINTER 26",
    title: "FALL/WINTER 26 — CONCRETE SILHOUETTES",
    credits: "PHOTOGRAPHED IN BERLIN & SEOUL",
    images: [
      { src: "/wip/lilith-b/hero-campaign.webp", look: "LOOK 01 — TECHNICAL LEATHER & WOOL" },
      { src: "/wip/lilith-b/hero-rtw.webp", look: "LOOK 02 — MONOLITH OVERCOAT" },
      { src: "/wip/lilith/editorial-01.webp", look: "LOOK 03 — ARCHITECTURAL TAILORING" },
      { src: "/wip/lilith/editorial-03.webp", look: "LOOK 04 — RAW SILK COLUMN" },
    ],
  },
  {
    id: "ss26",
    season: "SPRING/SUMMER 26",
    title: "SPRING/SUMMER 26 — PERMANENT LIGHT",
    credits: "PHOTOGRAPHED AT HANNAM STUDIO",
    images: [
      { src: "/wip/lilith/editorial-03.webp", look: "LOOK 01 — DUST RAW SILK" },
      { src: "/wip/lilith/editorial-02.webp", look: "LOOK 02 — TEXTILE INDEX" },
      { src: "/wip/lilith/editorial-04.webp", look: "LOOK 03 — STUDIO ARCHIVE" },
    ],
  },
]

export function format032cPrice(
  product: Pick<Lilith032cProduct, "priceKrw" | "priceUsd" | "priceEur">,
  currency: Lilith032cCurrency,
): string {
  if (currency === "KRW") {
    return `₩${product.priceKrw.toLocaleString("en-US")}`
  }
  if (currency === "EUR") {
    return `€${product.priceEur.toLocaleString("en-US")}`
  }
  return `$${product.priceUsd.toLocaleString("en-US")}`
}
