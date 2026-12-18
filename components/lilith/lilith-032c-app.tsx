"use client"

import type React from "react"
import { useMemo, useRef, useState } from "react"
import {
  LILITH_032C_ARTICLES,
  LILITH_032C_CATEGORY_CARDS,
  LILITH_032C_HERO_BLOCKS,
  LILITH_032C_ISSUE_TEXT,
  LILITH_032C_LOOKBOOKS,
  LILITH_032C_PRODUCTS,
  LILITH_032C_RADIO_SHOWS,
  format032cPrice,
  type Lilith032cCollectionId,
  type Lilith032cCurrency,
  type Lilith032cProduct,
} from "@/data/lilith-032c"

type ViewState =
  | { type: "home" }
  | { type: "collection"; collection: Lilith032cCollectionId }
  | { type: "product"; productId: string }
  | { type: "content" }
  | { type: "article"; articleId: string }
  | { type: "radio" }
  | { type: "lookbook"; lookbookId: string }
  | { type: "gallery" }
  | { type: "search" }
  | { type: "info"; page: "shipping" | "legal" }

interface CartEntry {
  key: string
  product: Lilith032cProduct
  size: string
  quantity: number
}

export interface Lilith032cAppProps {
  embedded?: boolean
}

const SANS_STACK =
  "'Helvetica Neue', 'Pretendard Variable', Pretendard, Helvetica, Arial, sans-serif"
const SERIF_STACK =
  "'EB Garamond', Georgia, 'Times New Roman', Times, serif"

const COLLECTION_LABELS: Record<Lilith032cCollectionId, string> = {
  all: "All Products",
  men: "Shop Men",
  women: "Shop Women",
  merch: "Shop Merch",
  magazine: "Magazine",
  posters: "Posters",
}

export function Lilith032cApp({ embedded = false }: Lilith032cAppProps = {}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [view, setView] = useState<ViewState>({ type: "home" })
  const [currency, setCurrency] = useState<Lilith032cCurrency>("KRW")

  // Drawers & interactive states
  const [menuOpen, setMenuOpen] = useState(false)
  const [menuMagazineOpen, setMenuMagazineOpen] = useState(false)
  const [menuRtwOpen, setMenuRtwOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [cart, setCart] = useState<CartEntry[]>([])
  const [selectedSize, setSelectedSize] = useState<string>("")
  const [checkoutNotice, setCheckoutNotice] = useState(false)

  // Search & Radio & Newsletter
  const [searchQuery, setSearchQuery] = useState("")
  const [playingRadioId, setPlayingRadioId] = useState<string | null>(null)
  const [newsletterOpen, setNewsletterOpen] = useState(false)
  const [newsletterEmail, setNewsletterEmail] = useState("")
  const [newsletterDone, setNewsletterDone] = useState(false)

  const scrollToTop = () => {
    if (embedded && containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
    } else if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
    }
  }

  const navigate = (next: ViewState) => {
    setView(next)
    setMenuOpen(false)
    setCheckoutNotice(false)
    if (next.type === "product") {
      const target = LILITH_032C_PRODUCTS.find((p) => p.id === next.productId)
      const firstAvail = target?.sizes.find((s) => s.available)?.label ?? ""
      setSelectedSize(firstAvail)
    }
    scrollToTop()
  }

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  )

  const cartTotals = useMemo(
    () =>
      cart.reduce(
        (acc, item) => ({
          priceKrw: acc.priceKrw + item.product.priceKrw * item.quantity,
          priceUsd: acc.priceUsd + item.product.priceUsd * item.quantity,
          priceEur: acc.priceEur + item.product.priceEur * item.quantity,
        }),
        { priceKrw: 0, priceUsd: 0, priceEur: 0 },
      ),
    [cart],
  )

  const handleAddToCart = (product: Lilith032cProduct) => {
    const size =
      selectedSize || product.sizes.find((s) => s.available)?.label || "ONE SIZE"
    const key = `${product.id}__${size}`
    setCart((prev) => {
      const exists = prev.find((it) => it.key === key)
      if (exists) {
        return prev.map((it) =>
          it.key === key ? { ...it, quantity: it.quantity + 1 } : it,
        )
      }
      return [...prev, { key, product, size, quantity: 1 }]
    })
    setCartOpen(true)
  }

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((it) =>
          it.key === key ? { ...it, quantity: it.quantity + delta } : it,
        )
        .filter((it) => it.quantity > 0),
    )
  }

  const filteredProducts = useMemo(() => {
    if (view.type !== "collection" || view.collection === "all") {
      return LILITH_032C_PRODUCTS
    }
    return LILITH_032C_PRODUCTS.filter((p) => p.collection === view.collection)
  }, [view])

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) {
      return {
        products: LILITH_032C_PRODUCTS.slice(0, 4),
        articles: LILITH_032C_ARTICLES,
      }
    }
    return {
      products: LILITH_032C_PRODUCTS.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.tag.toLowerCase().includes(q) ||
          p.collection.toLowerCase().includes(q),
      ),
      articles: LILITH_032C_ARTICLES.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.subtitle.toLowerCase().includes(q) ||
          a.category.toLowerCase().includes(q),
      ),
    }
  }, [searchQuery])

  const activeProduct =
    view.type === "product"
      ? LILITH_032C_PRODUCTS.find((p) => p.id === view.productId) ?? null
      : null

  const activeArticle =
    view.type === "article"
      ? LILITH_032C_ARTICLES.find((a) => a.id === view.articleId) ?? null
      : null

  const activeLookbook =
    view.type === "lookbook"
      ? LILITH_032C_LOOKBOOKS.find((l) => l.id === view.lookbookId) ?? null
      : null

  return (
    <div
      ref={containerRef}
      style={{ fontFamily: SANS_STACK }}
      className={`relative bg-white text-black selection:bg-[#f00a14] selection:text-white ${
        embedded ? "h-full w-full overflow-y-auto" : "min-h-screen w-full"
      }`}
    >
      {/* ──────────────── TOP SITE HEADER (exact 032c.com) ──────────────── */}
      <header className="sticky top-0 z-30 bg-white text-black border-b border-black/10">
        {/* Mobile Issue Strip */}
        <div className="lg:hidden px-[15px] pt-[12px]">
          <button
            type="button"
            onClick={() => navigate({ type: "product", productId: "lilith-issue-08" })}
            className="font-black text-[10px] block text-[#f00a14] leading-none cursor-pointer hover:underline"
          >
            {LILITH_032C_ISSUE_TEXT}
          </button>
        </div>

        {/* Main Header Row */}
        <div className="px-[15px] py-[14px] flex items-end justify-between gap-[15px]">
          <div className="flex items-end gap-[14px] sm:gap-[18px]">
            {/* 3-Bar Chunky Burger Button */}
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Menu"
              aria-expanded={menuOpen}
              className="relative w-[30px] h-[25px] flex flex-col justify-between p-0 border-0 bg-transparent cursor-pointer shrink-0"
            >
              <span
                className={`block w-full h-[5px] bg-black transition-transform duration-200 ${
                  menuOpen ? "translate-y-[10px] rotate-45" : ""
                }`}
              />
              <span
                className={`block w-full h-[5px] bg-black transition-opacity duration-150 ${
                  menuOpen ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`block w-full h-[5px] bg-black transition-transform duration-200 ${
                  menuOpen ? "-translate-y-[10px] -rotate-45" : ""
                }`}
              />
            </button>

            {/* Iconic Ultra-Black Wordmark */}
            <button
              type="button"
              onClick={() => navigate({ type: "home" })}
              className="font-black text-[28px] sm:text-[32px] leading-[0.82] tracking-[-0.05em] uppercase text-black cursor-pointer hover:text-[#f00a14] transition-colors"
            >
              LILITH
            </button>

            {/* Desktop Red Issue Banner */}
            <button
              type="button"
              onClick={() => navigate({ type: "product", productId: "lilith-issue-08" })}
              className="hidden lg:inline-block font-black text-[14px] leading-none text-[#f00a14] cursor-pointer hover:underline pb-[1px]"
            >
              {LILITH_032C_ISSUE_TEXT}
            </button>
          </div>

          <div className="flex items-end gap-[16px] sm:gap-[20px]">
            <button
              type="button"
              onClick={() => navigate({ type: "search" })}
              className={`font-black text-[14px] leading-none cursor-pointer transition-colors ${
                view.type === "search" ? "text-[#f00a14]" : "text-black hover:text-[#f00a14]"
              }`}
            >
              Search
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="font-black text-[14px] leading-none text-black hover:text-[#f00a14] cursor-pointer inline-flex items-start gap-[4px] transition-colors"
            >
              <span>Cart</span>
              <span
                style={{ fontFamily: SERIF_STACK }}
                className="bg-[#f00a14] text-white flex items-center justify-center min-w-[14px] h-[14px] px-[2px] text-[10px] font-bold leading-none -mt-[2px]"
              >
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* ──────────────── FULL-WIDTH COLOR-CODED MENU DRAWER (exact 032c.com) ──────────────── */}
        {menuOpen && (
          <nav
            aria-label="Main Menu"
            className="w-full border-t border-black/15 bg-white shadow-xl"
          >
            <ul className="list-none m-0 p-0">
              {/* Silver Editorial Rows */}
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ type: "content" })}
                  className="w-full text-left px-[15px] py-[14px] bg-[#d0d0cf] hover:bg-black hover:text-white transition-colors flex items-baseline gap-[6px] cursor-pointer border-b border-white/40"
                >
                  <span className="font-black text-[10px] text-[#f00a14]">LILITH</span>
                  <span className="font-black text-[15px] leading-none">Content</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ type: "radio" })}
                  className="w-full text-left px-[15px] py-[14px] bg-[#d0d0cf] hover:bg-black hover:text-white transition-colors flex items-baseline gap-[6px] cursor-pointer border-b border-white/40"
                >
                  <span className="font-black text-[10px] text-[#f00a14]">LILITH</span>
                  <span className="font-black text-[15px] leading-none">Pyrate Radio</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ type: "gallery" })}
                  className="w-full text-left px-[15px] py-[14px] bg-[#d0d0cf] hover:bg-black hover:text-white transition-colors flex items-baseline gap-[6px] cursor-pointer"
                >
                  <span className="font-black text-[10px] text-[#f00a14]">LILITH</span>
                  <span className="font-black text-[15px] leading-none">Gallery</span>
                </button>
              </li>

              {/* Vivid Red Print / Magazine Accordion Row */}
              <li>
                <button
                  type="button"
                  onClick={() => setMenuMagazineOpen((p) => !p)}
                  className="w-full text-left px-[15px] py-[14px] bg-[#f00a14] hover:bg-black text-white transition-colors flex items-baseline justify-between cursor-pointer"
                >
                  <span className="flex items-baseline gap-[6px]">
                    <span className="font-black text-[10px]">LILITH</span>
                    <span className="font-black text-[15px] leading-none">Magazine</span>
                  </span>
                  <span className="font-black text-[14px] leading-none">
                    {menuMagazineOpen ? "−" : "+"}
                  </span>
                </button>
                {menuMagazineOpen && (
                  <div className="bg-[#f00a14] text-white border-t border-white/25 flex flex-col">
                    <button
                      type="button"
                      onClick={() => navigate({ type: "collection", collection: "magazine" })}
                      className="text-left px-[30px] py-[11px] font-black text-[14px] hover:bg-black transition-colors cursor-pointer"
                    >
                      Print All / Issues
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate({ type: "collection", collection: "posters" })}
                      className="text-left px-[30px] py-[11px] font-black text-[14px] hover:bg-black transition-colors cursor-pointer"
                    >
                      Exhibition Posters
                    </button>
                  </div>
                )}
              </li>

              {/* White Ready-to-Wear & Lookbooks Accordion Row */}
              <li className="border-b border-black/10">
                <button
                  type="button"
                  onClick={() => setMenuRtwOpen((p) => !p)}
                  className="w-full text-left px-[15px] py-[14px] bg-white hover:bg-black hover:text-white transition-colors flex items-baseline justify-between cursor-pointer"
                >
                  <span className="flex items-baseline gap-[6px]">
                    <span className="font-black text-[10px] text-[#f00a14]">LILITH</span>
                    <span className="font-black text-[15px] leading-none">Ready-to-Wear</span>
                  </span>
                  <span className="font-black text-[14px] leading-none">
                    {menuRtwOpen ? "−" : "+"}
                  </span>
                </button>
                {menuRtwOpen && (
                  <div className="bg-white border-t border-black/10 px-[30px] py-[12px] grid grid-cols-1 sm:grid-cols-2 gap-[16px]">
                    <div className="space-y-[8px]">
                      <div className="font-black text-[10px] uppercase text-[#f00a14]">
                        Shop Collections
                      </div>
                      <div className="flex flex-col space-y-[6px]">
                        <button
                          type="button"
                          onClick={() => navigate({ type: "collection", collection: "all" })}
                          className="text-left font-black text-[14px] hover:text-[#f00a14] cursor-pointer"
                        >
                          Shop All
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate({ type: "collection", collection: "men" })}
                          className="text-left font-black text-[14px] hover:text-[#f00a14] cursor-pointer"
                        >
                          Shop Men
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate({ type: "collection", collection: "women" })}
                          className="text-left font-black text-[14px] hover:text-[#f00a14] cursor-pointer"
                        >
                          Shop Women
                        </button>
                      </div>
                    </div>

                    <div className="space-y-[8px]">
                      <div className="font-black text-[10px] uppercase text-[#f00a14]">
                        Lookbooks
                      </div>
                      <div className="flex flex-col space-y-[6px]">
                        {LILITH_032C_LOOKBOOKS.map((lb) => (
                          <button
                            key={lb.id}
                            type="button"
                            onClick={() => navigate({ type: "lookbook", lookbookId: lb.id })}
                            style={{ fontFamily: SERIF_STACK }}
                            className="text-left font-bold text-[15px] hover:underline cursor-pointer"
                          >
                            {lb.season}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </li>

              {/* White Merch Row */}
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ type: "collection", collection: "merch" })}
                  className="w-full text-left px-[15px] py-[14px] bg-white hover:bg-black hover:text-white transition-colors flex items-baseline gap-[6px] cursor-pointer"
                >
                  <span className="font-black text-[10px] text-[#f00a14]">LILITH</span>
                  <span className="font-black text-[15px] leading-none">Merch</span>
                </button>
              </li>
            </ul>
          </nav>
        )}
      </header>

      {/* ──────────────── MAIN CONTENT ──────────────── */}
      <main className="min-h-[60vh]">
        {/* 1. HOME VIEW (7 Category Cards + 5 Full-Bleed 16:9 Editorial Hero Blocks) */}
        {view.type === "home" && (
          <div>
            {/* Section 1: 7 Color-Coded Category Cards Strip */}
            <section className="w-full grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 border-b border-black/10">
              {LILITH_032C_CATEGORY_CARDS.map((card) => {
                const baseBg =
                  card.tone === "brand"
                    ? "bg-[#f00a14] text-white hover:bg-black"
                    : card.tone === "silver"
                      ? "bg-[#d0d0cf] text-black hover:bg-black hover:text-white"
                      : "bg-white text-black hover:bg-black hover:text-white"
                const prefixColor =
                  card.tone === "brand"
                    ? "text-white"
                    : "text-[#f00a14] group-hover:text-[#f00a14]"

                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => navigate(card.target)}
                    className={`group flex gap-[5px] items-end p-[15px] transition-colors cursor-pointer text-left ${baseBg}`}
                  >
                    <span className={`font-black text-[10px] leading-none ${prefixColor}`}>
                      {card.prefix}
                    </span>
                    <span className="font-black text-[14px] leading-none">
                      {card.label}
                    </span>
                  </button>
                )
              })}
            </section>

            {/* Sections 2-6: Full-Bleed 16:9 Editorial & Campaign Hero Blocks */}
            {LILITH_032C_HERO_BLOCKS.map((block) => (
              <section
                key={block.id}
                role="button"
                tabIndex={0}
                onClick={() => navigate(block.target)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    navigate(block.target)
                  }
                }}
                className="group relative w-full min-h-[380px] sm:min-h-[480px] lg:aspect-[16/9] bg-[#d0d0cf] overflow-hidden cursor-pointer block"
              >
                <img
                  src={block.imageUrl}
                  alt={block.title}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.015] transition-transform duration-500"
                  loading="lazy"
                />
                {/* Top-left editorial readability scrim */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/15 to-black/25 pointer-events-none" />

                <div className="relative z-10 flex flex-col justify-start items-start gap-[14px] p-[15px] sm:p-[20px] h-full text-white">
                  <div className="flex gap-[5px] items-baseline">
                    <span className="font-black text-[10px] leading-none text-white">
                      {block.prefix}
                    </span>
                    <span className="font-black text-[14px] leading-none text-white">
                      {block.sectionLabel}
                    </span>
                  </div>

                  <h2
                    style={{ fontFamily: SERIF_STACK }}
                    className="m-0 font-bold text-[26px] sm:text-[34px] leading-none uppercase text-white group-hover:underline"
                  >
                    {block.title}
                  </h2>

                  <p
                    style={{ fontFamily: SERIF_STACK }}
                    className="m-0 font-bold text-[13px] sm:text-[15px] leading-[1.35] text-white/95 max-w-[720px] uppercase"
                  >
                    {block.subtitle}
                  </p>
                </div>
              </section>
            ))}
          </div>
        )}

        {/* 2. SHOP COLLECTION VIEW */}
        {view.type === "collection" && (
          <div className="pb-[60px]">
            {/* Collection Bar */}
            <div className="px-[15px] py-[14px] border-b border-black/10 flex flex-wrap items-center justify-between gap-[12px] bg-[#d0d0cf]">
              <div className="flex flex-wrap items-center gap-[12px]">
                {(Object.keys(COLLECTION_LABELS) as Lilith032cCollectionId[]).map(
                  (col) => (
                    <button
                      key={col}
                      type="button"
                      onClick={() => navigate({ type: "collection", collection: col })}
                      className={`font-black text-[13px] leading-none cursor-pointer px-[8px] py-[6px] transition-colors ${
                        view.collection === col
                          ? "bg-[#f00a14] text-white"
                          : "bg-white text-black hover:bg-black hover:text-white"
                      }`}
                    >
                      {COLLECTION_LABELS[col]}
                    </button>
                  ),
                )}
              </div>

              <div className="flex items-center gap-[6px]">
                {(["KRW", "USD", "EUR"] as Lilith032cCurrency[]).map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className={`font-black text-[11px] px-[7px] py-[5px] cursor-pointer transition-colors ${
                      currency === cur
                        ? "bg-black text-white"
                        : "bg-white text-black hover:bg-black hover:text-white"
                    }`}
                  >
                    {cur}
                  </button>
                ))}
              </div>
            </div>

            {/* Clinical Product Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[15px] p-[15px]">
              {filteredProducts.map((product) => (
                <article
                  key={product.id}
                  onClick={() => navigate({ type: "product", productId: product.id })}
                  className="group cursor-pointer flex flex-col justify-between bg-white border border-black/10 hover:border-black transition-colors"
                >
                  <div className="aspect-[3/4] w-full bg-white overflow-hidden relative">
                    <img
                      src={product.images[0]}
                      alt={product.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      loading="lazy"
                    />
                    <span className="absolute top-[10px] left-[10px] bg-white/95 px-[6px] py-[3px] font-black text-[10px] text-[#f00a14]">
                      {product.tag}
                    </span>
                  </div>

                  <div className="p-[12px] border-t border-black/10 space-y-[6px]">
                    <h3 className="font-black text-[13px] leading-[1.25] uppercase group-hover:text-[#f00a14] transition-colors">
                      {product.title}
                    </h3>
                    <div
                      style={{ fontFamily: SERIF_STACK }}
                      className="font-bold text-[15px]"
                    >
                      {format032cPrice(product, currency)}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* 3. PRODUCT DETAIL VIEW */}
        {view.type === "product" && activeProduct && (
          <div className="grid grid-cols-1 lg:grid-cols-12 border-b border-black/10">
            {/* Left Vertical Gallery */}
            <div className="lg:col-span-7 flex flex-col bg-[#f7f7f7] divide-y divide-black/10">
              {activeProduct.images.map((src, idx) => (
                <img
                  key={`${activeProduct.id}-${idx}`}
                  src={src}
                  alt={`${activeProduct.title} ${idx + 1}`}
                  className="w-full h-auto block"
                />
              ))}
            </div>

            {/* Right Sticky Info & Buy Panel */}
            <div className="lg:col-span-5 p-[20px] sm:p-[30px] border-t lg:border-t-0 lg:border-l border-black/10">
              <div className="lg:sticky lg:top-[84px] space-y-[22px]">
                <div className="space-y-[8px]">
                  <div className="flex items-center justify-between">
                    <span className="font-black text-[11px] text-[#f00a14]">
                      {activeProduct.tag}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        navigate({
                          type: "collection",
                          collection: activeProduct.collection,
                        })
                      }
                      className="font-black text-[11px] text-black/60 hover:text-black cursor-pointer"
                    >
                      ← BACK TO {COLLECTION_LABELS[activeProduct.collection].toUpperCase()}
                    </button>
                  </div>

                  <h1 className="font-black text-[22px] sm:text-[26px] leading-[1.05] uppercase">
                    {activeProduct.title}
                  </h1>

                  <div
                    style={{ fontFamily: SERIF_STACK }}
                    className="font-bold text-[20px]"
                  >
                    {format032cPrice(activeProduct, currency)}
                  </div>
                </div>

                {/* Size Selector Buttons */}
                <div className="space-y-[8px]">
                  <div className="font-black text-[11px] uppercase">Select Size</div>
                  <div className="flex flex-wrap gap-[6px]">
                    {activeProduct.sizes.map((s) => (
                      <button
                        key={s.label}
                        type="button"
                        disabled={!s.available}
                        onClick={() => setSelectedSize(s.label)}
                        className={`min-w-[52px] px-[12px] py-[10px] font-black text-[12px] border transition-colors ${
                          !s.available
                            ? "border-black/15 text-black/30 line-through cursor-not-allowed bg-[#f4f4f4]"
                            : selectedSize === s.label
                              ? "border-black bg-black text-white cursor-pointer"
                              : "border-black/30 bg-white text-black hover:border-black cursor-pointer"
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Add To Cart CTA */}
                <button
                  type="button"
                  onClick={() => handleAddToCart(activeProduct)}
                  className="w-full py-[15px] bg-black hover:bg-[#f00a14] text-white font-black text-[14px] uppercase tracking-[0.04em] transition-colors cursor-pointer"
                >
                  Add to Cart — {format032cPrice(activeProduct, currency)}
                </button>

                {/* Description & Specs */}
                <div className="pt-[10px] border-t border-black/15 space-y-[12px]">
                  <p
                    style={{ fontFamily: SERIF_STACK }}
                    className="text-[16px] leading-[1.55]"
                  >
                    {activeProduct.description}
                  </p>
                  <ul className="space-y-[4px] pt-[4px]">
                    {activeProduct.details.map((line) => (
                      <li key={line} className="font-black text-[11px] uppercase text-black/80">
                        — {line}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. CONTENT / EDITORIAL FEED */}
        {view.type === "content" && (
          <div className="pb-[60px]">
            <div className="bg-[#d0d0cf] p-[15px] flex items-baseline gap-[6px] border-b border-black/10">
              <span className="font-black text-[10px] text-[#f00a14]">LILITH</span>
              <span className="font-black text-[14px]">Content Archive</span>
            </div>

            <div className="divide-y divide-black/10">
              {LILITH_032C_ARTICLES.map((art) => (
                <article
                  key={art.id}
                  onClick={() => navigate({ type: "article", articleId: art.id })}
                  className="grid grid-cols-1 md:grid-cols-12 cursor-pointer group hover:bg-[#f6f6f6] transition-colors"
                >
                  <div className="md:col-span-6 aspect-[16/9] bg-[#d0d0cf] overflow-hidden">
                    <img
                      src={art.heroImage}
                      alt={art.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>
                  <div className="md:col-span-6 p-[20px] sm:p-[28px] flex flex-col justify-between gap-[16px]">
                    <div className="space-y-[10px]">
                      <div className="flex items-baseline gap-[6px]">
                        <span className="font-black text-[10px] text-[#f00a14]">LILITH</span>
                        <span className="font-black text-[13px]">{art.category}</span>
                        <span className="font-black text-[11px] text-black/45 ml-auto">
                          {art.date}
                        </span>
                      </div>
                      <h2
                        style={{ fontFamily: SERIF_STACK }}
                        className="font-bold text-[26px] leading-[1.08] uppercase group-hover:underline"
                      >
                        {art.title}
                      </h2>
                      <p
                        style={{ fontFamily: SERIF_STACK }}
                        className="font-bold text-[14px] text-black/75 uppercase"
                      >
                        {art.subtitle}
                      </p>
                    </div>
                    <div className="font-black text-[12px] uppercase text-[#f00a14]">
                      Read Feature →
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* 5. EDITORIAL ARTICLE READER */}
        {view.type === "article" && activeArticle && (
          <article className="pb-[80px]">
            <div className="relative w-full aspect-[16/9] max-h-[620px] bg-[#d0d0cf] overflow-hidden">
              <img
                src={activeArticle.heroImage}
                alt={activeArticle.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-[20px] sm:p-[32px] text-white space-y-[10px]">
                <div className="flex items-baseline gap-[6px]">
                  <span className="font-black text-[10px] text-[#f00a14]">LILITH</span>
                  <span className="font-black text-[13px]">{activeArticle.category}</span>
                  <span className="font-black text-[11px] text-white/70 ml-2">
                    {activeArticle.date}
                  </span>
                </div>
                <h1
                  style={{ fontFamily: SERIF_STACK }}
                  className="font-bold text-[28px] sm:text-[42px] leading-[1.02] uppercase max-w-[900px]"
                >
                  {activeArticle.title}
                </h1>
              </div>
            </div>

            <div className="max-w-[740px] mx-auto px-[15px] pt-[32px] space-y-[20px]">
              <div className="font-black text-[11px] uppercase text-black/55 border-b border-black/15 pb-[12px] flex justify-between">
                <span>BY {activeArticle.author}</span>
                <button
                  type="button"
                  onClick={() => navigate({ type: "content" })}
                  className="text-black hover:text-[#f00a14] cursor-pointer"
                >
                  ← ALL CONTENT
                </button>
              </div>
              <p
                style={{ fontFamily: SERIF_STACK }}
                className="font-bold text-[18px] leading-[1.45] uppercase"
              >
                {activeArticle.subtitle}
              </p>
              {activeArticle.body.map((para, idx) => (
                <p
                  key={idx}
                  style={{ fontFamily: SERIF_STACK }}
                  className="text-[18px] leading-[1.65] text-black/90"
                >
                  {para}
                </p>
              ))}
            </div>
          </article>
        )}

        {/* 6. PYRATE RADIO VIEW */}
        {view.type === "radio" && (
          <div className="pb-[60px]">
            <div className="bg-[#d0d0cf] p-[15px] flex items-baseline justify-between border-b border-black/10">
              <div className="flex items-baseline gap-[6px]">
                <span className="font-black text-[10px] text-[#f00a14]">LILITH</span>
                <span className="font-black text-[14px]">Pyrate Radio</span>
              </div>
              <span className="font-black text-[11px] uppercase text-[#f00a14]">
                ● BROADCAST ARCHIVE
              </span>
            </div>

            <div className="divide-y divide-black/10">
              {LILITH_032C_RADIO_SHOWS.map((show) => {
                const isPlaying = playingRadioId === show.id
                return (
                  <div
                    key={show.id}
                    className="grid grid-cols-1 md:grid-cols-12 bg-white"
                  >
                    <div className="md:col-span-5 aspect-[16/9] md:aspect-auto bg-black overflow-hidden relative">
                      <img
                        src={show.cover}
                        alt={show.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="md:col-span-7 p-[20px] sm:p-[28px] flex flex-col justify-between gap-[18px]">
                      <div className="space-y-[8px]">
                        <div className="flex items-center gap-[10px] font-black text-[11px]">
                          <span className="text-[#f00a14]">{show.episode}</span>
                          <span>{show.date}</span>
                          <span className="text-black/50">{show.location}</span>
                          <span className="ml-auto">{show.duration}</span>
                        </div>
                        <h2
                          style={{ fontFamily: SERIF_STACK }}
                          className="font-bold text-[26px] leading-none uppercase"
                        >
                          {show.title}
                        </h2>
                        <div className="font-black text-[12px] uppercase text-black/65">
                          MIX BY {show.artist}
                        </div>

                        <ul className="pt-[10px] space-y-[4px]">
                          {show.tracklist.map((t) => (
                            <li
                              key={t}
                              style={{ fontFamily: SERIF_STACK }}
                              className="text-[14px] text-black/80"
                            >
                              {t}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <button
                          type="button"
                          onClick={() =>
                            setPlayingRadioId(isPlaying ? null : show.id)
                          }
                          className={`px-[18px] py-[10px] font-black text-[12px] uppercase transition-colors cursor-pointer ${
                            isPlaying
                              ? "bg-[#f00a14] text-white"
                              : "bg-black text-white hover:bg-[#f00a14]"
                          }`}
                        >
                          {isPlaying ? "■ STOP STREAM PREVIEW" : "▶ PLAY BROADCAST"}
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* 7. LOOKBOOK VIEW */}
        {view.type === "lookbook" && activeLookbook && (
          <div className="pb-[60px]">
            <div className="bg-[#d0d0cf] p-[15px] flex flex-wrap items-baseline justify-between gap-2 border-b border-black/10">
              <div className="flex items-baseline gap-[8px]">
                <span className="font-black text-[10px] text-[#f00a14]">LOOKBOOK</span>
                <span className="font-black text-[14px] uppercase">
                  {activeLookbook.title}
                </span>
              </div>
              <span className="font-black text-[11px] uppercase text-black/65">
                {activeLookbook.credits}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-[15px] p-[15px]">
              {activeLookbook.images.map((item, idx) => (
                <figure key={idx} className="space-y-[6px]">
                  <img
                    src={item.src}
                    alt={item.look}
                    className="w-full h-auto block bg-[#d0d0cf]"
                  />
                  <figcaption className="font-black text-[11px] uppercase">
                    {item.look}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}

        {/* 8. GALLERY VIEW */}
        {view.type === "gallery" && (
          <div className="pb-[60px]">
            <div className="bg-[#d0d0cf] p-[15px] flex items-baseline gap-[6px] border-b border-black/10">
              <span className="font-black text-[10px] text-[#f00a14]">LILITH</span>
              <span className="font-black text-[14px]">Gallery — Seoul / Berlin</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 p-[15px] gap-[20px]">
              <div className="lg:col-span-7">
                <img
                  src="/wip/lilith-b/hero-magazine.webp"
                  alt="LILITH Gallery Exhibition"
                  className="w-full h-auto block"
                />
              </div>
              <div className="lg:col-span-5 space-y-[16px]">
                <h1
                  style={{ fontFamily: SERIF_STACK }}
                  className="font-bold text-[30px] leading-none uppercase"
                >
                  EXHIBITION #08: PERMANENT OBJECTS
                </h1>
                <p
                  style={{ fontFamily: SERIF_STACK }}
                  className="text-[16px] leading-[1.55]"
                >
                  LILITH Gallery hosts rotating architectural installations, print
                  archives, and experimental sound performances bridging Seoul and Berlin.
                </p>
                <div className="font-black text-[12px] uppercase space-y-[4px] pt-[8px] border-t border-black/15">
                  <div>HANNAM-DAERO 42, SEOUL — TUE–SUN 12:00–19:00</div>
                  <div>ST.-AGNES-STR. 18, BERLIN — BY APPOINTMENT</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 9. SEARCH VIEW */}
        {view.type === "search" && (
          <div className="p-[15px] pb-[60px] max-w-[1100px] mx-auto space-y-[24px]">
            <div className="border-b-2 border-black pb-[10px] flex items-center gap-[12px]">
              <span className="font-black text-[12px] text-[#f00a14] uppercase shrink-0">
                SEARCH
              </span>
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="TYPE GARMENTS, ISSUE #08, ARTICLES..."
                className="w-full font-black text-[18px] sm:text-[22px] uppercase outline-none bg-transparent placeholder:text-black/25"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="font-black text-[12px] uppercase cursor-pointer hover:text-[#f00a14]"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="space-y-[28px]">
              <div>
                <div className="font-black text-[11px] uppercase text-[#f00a14] mb-[12px]">
                  Products ({searchResults.products.length})
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-[12px]">
                  {searchResults.products.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => navigate({ type: "product", productId: p.id })}
                      className="text-left border border-black/10 hover:border-black p-[8px] space-y-[8px] cursor-pointer"
                    >
                      <img
                        src={p.images[0]}
                        alt={p.title}
                        className="w-full aspect-[3/4] object-cover"
                      />
                      <div className="font-black text-[11px] uppercase leading-tight">
                        {p.title}
                      </div>
                      <div
                        style={{ fontFamily: SERIF_STACK }}
                        className="font-bold text-[13px]"
                      >
                        {format032cPrice(p, currency)}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="font-black text-[11px] uppercase text-[#f00a14] mb-[10px]">
                  Editorial ({searchResults.articles.length})
                </div>
                <div className="divide-y divide-black/10 border-t border-black/10">
                  {searchResults.articles.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => navigate({ type: "article", articleId: a.id })}
                      className="w-full text-left py-[12px] flex items-baseline justify-between gap-4 hover:text-[#f00a14] cursor-pointer"
                    >
                      <span
                        style={{ fontFamily: SERIF_STACK }}
                        className="font-bold text-[18px] uppercase"
                      >
                        {a.title}
                      </span>
                      <span className="font-black text-[11px] shrink-0">{a.date}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 10. FOOTER INFO PAGES */}
        {view.type === "info" && (
          <div className="max-w-[720px] mx-auto px-[15px] py-[40px] space-y-[18px]">
            <div className="font-black text-[12px] uppercase text-[#f00a14]">
              {view.page === "shipping" ? "Shipping & Returns" : "Contact & Legal"}
            </div>
            <h1
              style={{ fontFamily: SERIF_STACK }}
              className="font-bold text-[30px] leading-none uppercase"
            >
              {view.page === "shipping"
                ? "GLOBAL DHL EXPRESS SHIPPING & 14-DAY RETURNS"
                : "LILITH STUDIO — CONTACT, IMPRINT & LEGAL"}
            </h1>
            <p
              style={{ fontFamily: SERIF_STACK }}
              className="text-[17px] leading-[1.6]"
            >
              {view.page === "shipping"
                ? "All orders placed on LILITH Global Store are dispatched via DHL Express from Seoul and Berlin fulfillment hubs. Domestic Korea delivery takes 1–2 business days; international shipping takes 3–5 business days. Unworn garments and sealed print issues may be returned within 14 days of receipt."
                : "LILITH Global Studio — Hannam-daero 42, Yongsan-gu, Seoul / St.-Agnes-Str. 18, Berlin. For customer support, wholesale stockists, or press inquiries, contact studio@lilith-official.com."}
            </p>
          </div>
        )}
      </main>

      {/* ──────────────── FOOTER (exact 032c.com: hover-invert links + giant cropped wordmark + silver copyright) ──────────────── */}
      <footer className="border-t border-black/15 bg-white text-black">
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 border-b border-black/10">
          <button
            type="button"
            onClick={() => setNewsletterOpen(true)}
            className="text-left p-[15px] font-black text-[14px] leading-none bg-white hover:bg-black hover:text-white transition-colors cursor-pointer"
          >
            Newsletter
          </button>
          <a
            href="https://instagram.com"
            target="_blank"
            rel="noopener noreferrer"
            className="p-[15px] font-black text-[14px] leading-none bg-white hover:bg-black hover:text-white transition-colors"
          >
            Instagram
          </a>
          <button
            type="button"
            onClick={() => navigate({ type: "info", page: "shipping" })}
            className="text-left p-[15px] font-black text-[14px] leading-none bg-white hover:bg-black hover:text-white transition-colors cursor-pointer"
          >
            Shipping &amp; Returns
          </button>
          <button
            type="button"
            onClick={() => navigate({ type: "info", page: "legal" })}
            className="text-left p-[15px] font-black text-[14px] leading-none bg-white hover:bg-black hover:text-white transition-colors cursor-pointer"
          >
            Contact &amp; Legal
          </button>
          <div className="col-span-2 sm:col-span-4 lg:col-span-1 p-[15px] flex items-center gap-[8px] bg-white">
            {(["KRW", "USD", "EUR"] as Lilith032cCurrency[]).map((cur) => (
              <button
                key={cur}
                type="button"
                onClick={() => setCurrency(cur)}
                className={`font-black text-[12px] leading-none cursor-pointer ${
                  currency === cur
                    ? "text-[#f00a14] underline"
                    : "text-black/50 hover:text-black"
                }`}
              >
                {cur}
              </button>
            ))}
          </div>
        </div>

        {/* Giant Full-Width Cropped Brand Wordmark (exact 032c footer signature) */}
        <div className="overflow-hidden px-[8px] pt-[12px] select-none">
          <div className="font-black uppercase text-black text-[22vw] lg:text-[18vw] leading-[0.78] tracking-[-0.06em] whitespace-nowrap">
            LILITH
          </div>
        </div>

        <div className="px-[15px] py-[15px] flex justify-end">
          <span className="font-black text-[14px] text-[#d0d0cf] leading-none">
            ©2026 LILITH
          </span>
        </div>
      </footer>

      {/* ──────────────── SLIDE-OVER CART DRAWER (exact 032c.com) ──────────────── */}
      {cartOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex justify-end"
          onClick={() => setCartOpen(false)}
        >
          <div
            className="w-full max-w-[440px] h-full bg-white text-black flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-end justify-end h-[60px] p-[15px] border-b border-black/10 shrink-0">
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="font-black text-[14px] leading-none text-black hover:text-[#f00a14] cursor-pointer"
              >
                Close
              </button>
            </div>

            <div className="px-[15px] pt-[15px] pb-[10px] shrink-0">
              <h2 className="font-black text-[14px] uppercase">
                Cart ({cartCount})
              </h2>
            </div>

            <div className="flex-1 overflow-y-auto px-[15px] divide-y divide-black/10">
              {cart.length === 0 ? (
                <div className="py-[40px] space-y-[12px]">
                  <p
                    style={{ fontFamily: SERIF_STACK }}
                    className="text-[16px] text-black/65"
                  >
                    Your cart is currently empty.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false)
                      navigate({ type: "collection", collection: "all" })
                    }}
                    className="font-black text-[12px] uppercase bg-black text-white px-[14px] py-[10px] hover:bg-[#f00a14] cursor-pointer"
                  >
                    Explore Store
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.key} className="py-[14px] flex gap-[12px]">
                    <img
                      src={item.product.images[0]}
                      alt={item.product.title}
                      className="w-[74px] h-[98px] object-cover bg-[#f5f5f5] shrink-0"
                    />
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="font-black text-[12px] uppercase leading-tight">
                          {item.product.title}
                        </div>
                        <div className="font-black text-[10px] text-black/50 mt-[3px]">
                          SIZE: {item.size}
                        </div>
                        <div
                          style={{ fontFamily: SERIF_STACK }}
                          className="font-bold text-[14px] mt-[4px]"
                        >
                          {format032cPrice(item.product, currency)}
                        </div>
                      </div>

                      <div className="flex items-center gap-[10px] pt-[8px]">
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(item.key, -1)}
                          className="w-[24px] h-[24px] border border-black/30 hover:border-black font-black text-[12px] cursor-pointer"
                        >
                          −
                        </button>
                        <span className="font-black text-[12px]">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(item.key, 1)}
                          className="w-[24px] h-[24px] border border-black/30 hover:border-black font-black text-[12px] cursor-pointer"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateQty(item.key, -item.quantity)}
                          className="ml-auto font-black text-[11px] text-black/50 hover:text-[#f00a14] cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-[15px] border-t border-black/15 space-y-[10px] shrink-0 bg-white">
                <div className="flex items-baseline justify-between">
                  <span className="font-black text-[12px] uppercase">Subtotal</span>
                  <span
                    style={{ fontFamily: SERIF_STACK }}
                    className="font-bold text-[18px]"
                  >
                    {format032cPrice(cartTotals, currency)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setCheckoutNotice(true)}
                  className="w-full py-[14px] bg-black hover:bg-[#f00a14] text-white font-black text-[13px] uppercase transition-colors cursor-pointer"
                >
                  Checkout
                </button>
                {checkoutNotice && (
                  <p className="text-[12px] bg-[#d0d0cf] p-[10px] font-medium">
                    LILITH 글로벌 몰 시안 B (032c 스타일) 프리뷰입니다. 실제 오픈 시 글로벌 결제 게이트웨이가 연결됩니다.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ──────────────── NEWSLETTER POPUP (exact 032c.com) ──────────────── */}
      {newsletterOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-[15px]"
          onClick={() => setNewsletterOpen(false)}
        >
          <div
            className="w-full max-w-[380px] bg-black text-white p-[24px] space-y-[14px]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="font-black text-[11px] uppercase text-[#f00a14]">
                LILITH LIST
              </span>
              <button
                type="button"
                onClick={() => setNewsletterOpen(false)}
                className="font-black text-[12px] uppercase text-white/70 hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>
            <h3 className="font-black text-[22px] leading-none uppercase">
              Join the list
            </h3>
            <p
              style={{ fontFamily: SERIF_STACK }}
              className="text-[15px] text-white/80"
            >
              Get updates, print issue launches, and early access.
            </p>
            {newsletterDone ? (
              <p className="font-black text-[12px] text-[#f00a14] uppercase">
                Thanks for subscribing. Please check your inbox to confirm.
              </p>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (newsletterEmail.trim()) {
                    setNewsletterDone(true)
                    setNewsletterEmail("")
                  }
                }}
                className="space-y-[10px]"
              >
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Email"
                  className="w-full bg-white text-black px-[12px] py-[10px] text-[14px] outline-none"
                />
                <button
                  type="submit"
                  className="w-full bg-[#f00a14] hover:bg-white hover:text-black text-white font-black text-[13px] uppercase py-[11px] transition-colors cursor-pointer"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
