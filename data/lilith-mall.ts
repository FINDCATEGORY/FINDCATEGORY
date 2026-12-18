export type LilithCategory =
  | "View All"
  | "Tops"
  | "Trousers"
  | "Skirts"
  | "Dresses"
  | "Outerwear"
  | "Knitwear"
  | "Leather"
  | "Shoes"
  | "Bags"

export type LilithCurrency = "USD" | "EUR" | "KRW"

export interface LilithIndexEntry {
  id: string
  label: string
  imageUrl?: string
  alt?: string
}

export interface LilithVariant {
  label: string
  available: boolean
}

export interface LilithProduct {
  id: string
  slug: string
  title: string
  category: Exclude<LilithCategory, "View All">
  priceUsd: number
  priceEur: number
  priceKrw: number
  images: string[]
  variants: LilithVariant[]
  specs: string[]
  description: string
}

export interface LilithArchiveSerie {
  id: string
  title: string
  credits: string
  year: string
  images: Array<{ src: string; caption: string }>
}

export interface LilithInfoPage {
  id: "care" | "size-guide" | "shipping-returns" | "terms-conditions"
  title: string
  paragraphs: string[]
}

export const LILITH_CATEGORIES: LilithCategory[] = [
  "View All",
  "Tops",
  "Trousers",
  "Skirts",
  "Dresses",
  "Outerwear",
  "Knitwear",
  "Leather",
  "Shoes",
  "Bags",
]

export const LILITH_INDEX_ENTRIES: LilithIndexEntry[] = [
  {
    id: "scrollie-1",
    label: "Editorial Covers, Seoul Atelier",
    imageUrl: "/wip/lilith/editorial-01.webp",
    alt: "LILITH Serie No.08 Editorial Coat",
  },
  {
    id: "scrollie-2",
    label: "No.01 Architectural Wool Coat Prototype",
    imageUrl: "/wip/lilith/product-coat.webp",
    alt: "LILITH No.01 Architectural Wool Coat",
  },
  {
    id: "scrollie-3",
    label: "Sora wearing No.08 Raw Silk Dress",
    imageUrl: "/wip/lilith/editorial-03.webp",
    alt: "Sora wearing LILITH No.08 Raw Silk Dress",
  },
  {
    id: "scrollie-4",
    label: "Serie No.06 Studio Print",
    imageUrl: "/wip/lilith/editorial-04.webp",
    alt: "LILITH Studio Garment Rack",
  },
  {
    id: "scrollie-5",
    label: "",
  },
  {
    id: "scrollie-6",
    label: "Fabric Swatch — Raw Linen & Virgin Wool",
    imageUrl: "/wip/lilith/editorial-02.webp",
    alt: "LILITH Natural Fabric Swatches",
  },
  {
    id: "scrollie-7",
    label: "No.14 Bone Organic Cotton Sleeveless",
    imageUrl: "/wip/lilith/product-top.webp",
    alt: "LILITH No.14 Bone Organic Cotton Sleeveless",
  },
  {
    id: "scrollie-8",
    label: "Studio Various — Hannam",
  },
  {
    id: "scrollie-9",
    label: "No.21 Wide-Leg Virgin Wool Trousers",
    imageUrl: "/wip/lilith/product-trousers.webp",
    alt: "LILITH No.21 Wide-Leg Virgin Wool Trousers",
  },
  {
    id: "scrollie-10",
    label: "",
  },
  {
    id: "scrollie-11",
    label: "Before Dyeing — Obsidian Wash Study",
    imageUrl: "/wip/lilith/editorial-02.webp",
    alt: "LILITH Dyeing Study",
  },
  {
    id: "scrollie-12",
    label: "No.32 Unlined Calfskin Tote Study",
    imageUrl: "/wip/lilith/product-bag.webp",
    alt: "LILITH No.32 Unlined Calfskin Tote",
  },
  {
    id: "scrollie-13",
    label: "Tokyo Pop-Up Installation",
    imageUrl: "/wip/lilith/editorial-04.webp",
    alt: "LILITH Tokyo Pop-Up",
  },
  {
    id: "scrollie-14",
    label: "Fitting of Hana at the Studio",
    imageUrl: "/wip/lilith/editorial-01.webp",
    alt: "Fitting at LILITH Studio",
  },
  {
    id: "scrollie-15",
    label: "Paris Showroom Archive",
    imageUrl: "/wip/lilith/editorial-03.webp",
    alt: "LILITH Paris Showroom Archive",
  },
]

export const LILITH_PRODUCTS: LilithProduct[] = [
  {
    id: "s08-no-01-coat",
    slug: "s08-no-01-obsidian-architectural-wool-coat",
    title: "S08 NO.01 OBSIDIAN ARCHITECTURAL WOOL COAT",
    category: "Outerwear",
    priceUsd: 1180,
    priceEur: 1090,
    priceKrw: 1620000,
    images: [
      "/wip/lilith/product-coat.webp",
      "/wip/lilith/editorial-01.webp",
      "/wip/lilith/editorial-04.webp",
    ],
    variants: [
      { label: "OBSIDIAN / 0 - Sold Out", available: false },
      { label: "OBSIDIAN / 1", available: true },
      { label: "OBSIDIAN / 2", available: true },
      { label: "OBSIDIAN / 3", available: true },
      { label: "OBSIDIAN / 4 - Sold Out", available: false },
    ],
    specs: [
      "420GR — 100% VIRGIN WOOL",
      "UNLINED DOUBLE-FACED CONSTRUCTION WITH RAW-CUT LAPEL",
      "CRAFTED IN LILITH SEOUL STUDIO",
    ],
    description:
      "Oversized tailored coat conceived as a permanent outer layer. Cut with dropped sculptural shoulders and unlined interior seams that soften with wear over time.",
  },
  {
    id: "s08-no-14-sleeveless",
    slug: "s08-no-14-bone-organic-cotton-sleeveless",
    title: "S08 NO.14 BONE ORGANIC COTTON SLEEVELESS",
    category: "Tops",
    priceUsd: 240,
    priceEur: 220,
    priceKrw: 325000,
    images: [
      "/wip/lilith/product-top.webp",
      "/wip/lilith/editorial-02.webp",
    ],
    variants: [
      { label: "BONE / 0 - Sold Out", available: false },
      { label: "BONE / 1", available: true },
      { label: "BONE / 2", available: true },
      { label: "BONE / 3", available: true },
      { label: "BONE / 4", available: true },
    ],
    specs: [
      "160GR — 100% ORGANIC COTTON JERSEY",
      "GARMENT WASHED FOR DRY TACTILE HANDFEEL",
      "RAW HEM FINISH",
    ],
    description:
      "Essential sleeveless tunic cut from dry-hand Japanese organic cotton jersey. Designed to layer effortlessly beneath wool suiting or stand alone.",
  },
  {
    id: "s08-no-21-trousers",
    slug: "s08-no-21-charcoal-wide-leg-wool-trousers",
    title: "S08 NO.21 CHARCOAL WIDE-LEG WOOL TROUSERS",
    category: "Trousers",
    priceUsd: 620,
    priceEur: 570,
    priceKrw: 845000,
    images: [
      "/wip/lilith/product-trousers.webp",
      "/wip/lilith/editorial-04.webp",
    ],
    variants: [
      { label: "CHARCOAL / 0", available: true },
      { label: "CHARCOAL / 1", available: true },
      { label: "CHARCOAL / 2", available: true },
      { label: "CHARCOAL / 3 - Sold Out", available: false },
      { label: "CHARCOAL / 4", available: true },
    ],
    specs: [
      "290GR — 100% SUPER 120S VIRGIN WOOL",
      "FULL-LENGTH FLUID STRAIGHT LEG WITH INTERNAL DRAWCORD",
      "MADE IN SEOUL, KOREA",
    ],
    description:
      "Fluid wide-leg trousers tailored in high-twist virgin wool that drapes cleanly from the waist with quiet architectural volume.",
  },
  {
    id: "s08-no-32-tote",
    slug: "s08-no-32-obsidian-unlined-calfskin-tote",
    title: "S08 NO.32 OBSIDIAN UNLINED CALFSKIN TOTE",
    category: "Bags",
    priceUsd: 790,
    priceEur: 730,
    priceKrw: 1080000,
    images: [
      "/wip/lilith/product-bag.webp",
      "/wip/lilith/editorial-02.webp",
    ],
    variants: [
      { label: "OBSIDIAN / ONE SIZE", available: true },
    ],
    specs: [
      "100% VEGETABLE-TANNED ITALIAN CALFSKIN",
      "UNLINED SUEDE INTERIOR WITH MINIMAL INTERNAL POCKET",
      "HAND-FINISHED RAW EDGES",
    ],
    description:
      "Architectural everyday carryall cut from a single supple hide of matte vegetable-tanned calfskin. Develops an individual patina with daily use.",
  },
  {
    id: "s08-no-08-dress",
    slug: "s08-no-08-dust-raw-silk-long-dress",
    title: "S08 NO.08 DUST RAW SILK LONG DRESS",
    category: "Dresses",
    priceUsd: 740,
    priceEur: 685,
    priceKrw: 1010000,
    images: [
      "/wip/lilith/editorial-03.webp",
      "/wip/lilith/editorial-02.webp",
    ],
    variants: [
      { label: "DUST / 0 - Sold Out", available: false },
      { label: "DUST / 1", available: true },
      { label: "DUST / 2", available: true },
      { label: "DUST / 3", available: true },
    ],
    specs: [
      "185GR — 100% UNREFINED RAW SILK",
      "BIAS-CUT COLUMN SILHOUETTE",
      "NATURAL IRREGULAR SLUB TEXTURE",
    ],
    description:
      "Floor-grazing sleeveless dress cut from matte raw silk with natural slub irregularities. Moves with quiet weight and austere fluidity.",
  },
  {
    id: "s08-no-19-shirt",
    slug: "s08-no-19-ecru-heavy-linen-studio-shirt",
    title: "S08 NO.19 ECRU HEAVY LINEN STUDIO SHIRT",
    category: "Tops",
    priceUsd: 460,
    priceEur: 425,
    priceKrw: 625000,
    images: [
      "/wip/lilith/editorial-02.webp",
      "/wip/lilith/product-top.webp",
    ],
    variants: [
      { label: "ECRU / 1", available: true },
      { label: "ECRU / 2", available: true },
      { label: "ECRU / 3 - Sold Out", available: false },
      { label: "ECRU / 4", available: true },
    ],
    specs: [
      "240GR — 100% BELGIAN HEAVY LINEN",
      "CONCEALED HORN BUTTON PLACKET",
      "GARMENT WASHED IN SMALL BATCHES",
    ],
    description:
      "Structured studio shirt woven from dense unbleached Belgian linen. Softens naturally after each wear while retaining a crisp architectural collar.",
  },
  {
    id: "s08-no-27-leather-coat",
    slug: "s08-no-27-espresso-nappa-atelier-coat",
    title: "S08 NO.27 ESPRESSO NAPPA ATELIER COAT",
    category: "Leather",
    priceUsd: 1850,
    priceEur: 1710,
    priceKrw: 2520000,
    images: [
      "/wip/lilith/editorial-04.webp",
      "/wip/lilith/editorial-01.webp",
    ],
    variants: [
      { label: "ESPRESSO / 1 - Sold Out", available: false },
      { label: "ESPRESSO / 2", available: true },
      { label: "ESPRESSO / 3", available: true },
    ],
    specs: [
      "100% LAMBSKIN NAPPA LEATHER",
      "HAND-CUT RAW HEM AND CUFFS",
      "MADE TO ORDER — PLEASE ALLOW 2 WEEKS",
    ],
    description:
      "Full-length minimal leather coat cut like a tailored cloth garment. Featherlight unlined construction allows seasonless layering.",
  },
  {
    id: "s08-no-11-knit",
    slug: "s08-no-11-ash-fine-merino-knit-pullover",
    title: "S08 NO.11 ASH FINE MERINO KNIT PULLOVER",
    category: "Knitwear",
    priceUsd: 510,
    priceEur: 470,
    priceKrw: 695000,
    images: [
      "/wip/lilith/editorial-01.webp",
      "/wip/lilith/product-trousers.webp",
    ],
    variants: [
      { label: "ASH / 1", available: true },
      { label: "ASH / 2", available: true },
      { label: "ASH / 3", available: true },
      { label: "ASH / 4 - Sold Out", available: false },
    ],
    specs: [
      "12GG — 100% EXTRAFINE MERINO WOOL",
      "SEAMLESS SADDLE SHOULDER KNITTING",
      "HAND-LINKED COLLAR",
    ],
    description:
      "Fine-gauge merino pullover designed as a second-skin thermal layer with elongated cuffs and austere proportions.",
  },
]

export const LILITH_ARCHIVE_SERIES: LilithArchiveSerie[] = [
  {
    id: "serie-01",
    title: "Serie No.01 Lookbook, real size scans",
    credits: "Photographed in Seoul Studio",
    year: "2021",
    images: [
      { src: "/wip/lilith/editorial-02.webp", caption: "Material Study — Linen & Wool" },
      { src: "/wip/lilith/product-top.webp", caption: "No.14 Prototype Front" },
    ],
  },
  {
    id: "serie-02",
    title: "Serie No.02 Lookbook, photographed by Minjae Park",
    credits: "Photographed by Minjae Park",
    year: "2022",
    images: [
      { src: "/wip/lilith/editorial-01.webp", caption: "No.01 Coat — Study I" },
      { src: "/wip/lilith/editorial-03.webp", caption: "No.08 Silk Dress — Study II" },
    ],
  },
  {
    id: "serie-03",
    title: "Serie No.03 Lookbook, photographed by Minjae Park",
    credits: "Photographed by Minjae Park",
    year: "2022",
    images: [
      { src: "/wip/lilith/editorial-04.webp", caption: "Studio Rack — Monochrome Series" },
      { src: "/wip/lilith/product-coat.webp", caption: "No.01 Tailored Overcoat" },
    ],
  },
  {
    id: "serie-04",
    title: "Serie No.04 Lookbook, photographed by Hana Seo",
    credits: "Photographed by Hana Seo",
    year: "2023",
    images: [
      { src: "/wip/lilith/editorial-03.webp", caption: "Raw Silk Movement" },
      { src: "/wip/lilith/product-trousers.webp", caption: "No.21 Wool Trousers" },
    ],
  },
  {
    id: "serie-05",
    title: "Serie No.05 Lookbook, photographed by Hana Seo",
    credits: "Photographed by Hana Seo",
    year: "2024",
    images: [
      { src: "/wip/lilith/editorial-02.webp", caption: "Before Dyeing — Swatch Archive" },
      { src: "/wip/lilith/product-bag.webp", caption: "No.32 Calfskin Tote" },
    ],
  },
  {
    id: "serie-06",
    title: "Serie No.06 Lookbook, photographed in Tokyo",
    credits: "Photographed in Aoyama, Tokyo",
    year: "2024",
    images: [
      { src: "/wip/lilith/editorial-01.webp", caption: "Architectural Wool Silhouette" },
      { src: "/wip/lilith/editorial-04.webp", caption: "Tokyo Studio Preview" },
    ],
  },
  {
    id: "serie-07",
    title: "Serie No.07 Lookbook, photographed in Paris",
    credits: "Photographed in Le Marais, Paris",
    year: "2025",
    images: [
      { src: "/wip/lilith/editorial-03.webp", caption: "Silence in Daylight" },
      { src: "/wip/lilith/editorial-02.webp", caption: "Raw Textile Fragments" },
    ],
  },
  {
    id: "serie-08",
    title: "Serie No.08 Lookbook, permanent wardrobe edition",
    credits: "Photographed at LILITH Seoul Atelier",
    year: "2026",
    images: [
      { src: "/wip/lilith/editorial-01.webp", caption: "Serie No.08 — Look 01" },
      { src: "/wip/lilith/editorial-03.webp", caption: "Serie No.08 — Look 02" },
      { src: "/wip/lilith/editorial-04.webp", caption: "Serie No.08 — Atelier View" },
      { src: "/wip/lilith/editorial-02.webp", caption: "Serie No.08 — Material Index" },
    ],
  },
]

export const LILITH_INFO_PAGES: Record<LilithInfoPage["id"], LilithInfoPage> = {
  care: {
    id: "care",
    title: "Care",
    paragraphs: [
      "LILITH garments are constructed from natural, minimally processed fibers including virgin wool, raw silk, Belgian linen, and vegetable-tanned leather.",
      "To preserve the structural integrity and quiet patina of each piece, we recommend airing garments after wear and using specialist dry cleaning for wool, silk, and leather pieces.",
      "Raw edges and subtle color variations are inherent characteristics of the hand-finishing process and will evolve organically with time.",
    ],
  },
  "size-guide": {
    id: "size-guide",
    title: "Size Guide",
    paragraphs: [
      "LILITH operates on a genderless, seasonless numerical sizing system from Size 0 to Size 5 designed for relaxed layering.",
      "Size 0 — XS (EU 34 / KR 44)  |  Size 1 — S (EU 36 / KR 55)  |  Size 2 — M (EU 38-40 / KR 66)  |  Size 3 — L (EU 42 / KR 100)  |  Size 4 — XL (EU 44-46 / KR 105).",
      "As a studio service, custom alterations and made-to-measure requests are available upon inquiry at shop@lilith-official.com.",
    ],
  },
  "shipping-returns": {
    id: "shipping-returns",
    title: "Shipping & Returns",
    paragraphs: [
      "Worldwide express shipping is dispatched via DHL Express from our Seoul studio. Orders for in-stock pieces ship within 2–4 business days.",
      "Made-to-order pieces require up to two weeks for atelier production prior to dispatch. International duties and taxes are calculated according to destination regulations.",
      "Unworn garments in original condition may be returned or exchanged within 14 days of delivery by contacting shop@lilith-official.com.",
    ],
  },
  "terms-conditions": {
    id: "terms-conditions",
    title: "Terms & Conditions",
    paragraphs: [
      "All designs, photographs, series archives, and written content presented on this platform are the intellectual property of LILITH Studio.",
      "Prices are displayed in USD, EUR, or KRW for international clientele. Availability is updated continuously alongside studio production runs.",
      "For private appointments, press inquiries, or wholesale stockist requests, please contact studio@lilith-official.com.",
    ],
  },
}

export const LILITH_STOCKISTS = [
  { name: "10 Corso Como, Seoul – Korea", url: "https://lilith-official.com" },
  { name: "Dover Street Market, Ginza – Japan", url: "https://lilith-official.com" },
  { name: "Mouki Mou, London – UK", url: "https://lilith-official.com" },
  { name: "The Broken Arm, Paris – France", url: "https://lilith-official.com" },
  { name: "Andreas Murkudis, Berlin – Germany", url: "https://lilith-official.com" },
  { name: "Assembly, New York – USA", url: "https://lilith-official.com" },
  { name: "Antonioli, Milan – Italy", url: "https://lilith-official.com" },
  { name: "Opia, Zürich – Switzerland", url: "https://lilith-official.com" },
]

export function formatLilithPrice(
  product: Pick<LilithProduct, "priceUsd" | "priceEur" | "priceKrw">,
  currency: LilithCurrency,
): string {
  if (currency === "KRW") {
    return `₩${product.priceKrw.toLocaleString("en-US")}`
  }
  if (currency === "EUR") {
    return `€${product.priceEur.toLocaleString("en-US")}`
  }
  return `$${product.priceUsd.toLocaleString("en-US")} USD`
}
