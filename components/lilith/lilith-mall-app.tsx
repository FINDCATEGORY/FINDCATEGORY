"use client"

import type React from "react"
import { useEffect, useMemo, useRef, useState } from "react"
import {
  LILITH_ARCHIVE_SERIES,
  LILITH_CATEGORIES,
  LILITH_INDEX_ENTRIES,
  LILITH_INFO_PAGES,
  LILITH_PRODUCTS,
  LILITH_STOCKISTS,
  formatLilithPrice,
  type LilithArchiveSerie,
  type LilithCategory,
  type LilithCurrency,
  type LilithInfoPage,
  type LilithProduct,
} from "@/data/lilith-mall"

type LilithView =
  | { type: "index" }
  | { type: "shop"; category: LilithCategory }
  | { type: "product"; productId: string }
  | { type: "archive"; serieId?: string }
  | { type: "cart" }
  | { type: "info"; pageId: LilithInfoPage["id"] }

interface CartItem {
  key: string
  product: LilithProduct
  variant: string
  quantity: number
}

export interface LilithMallAppProps {
  /** 제작 중 폴더 창 내부에 임베드될 때 true */
  embedded?: boolean
}

const GOTHIC_FONT_STYLE: React.CSSProperties = {
  fontFamily:
    "'Helvetica Neue', 'Pretendard Variable', Pretendard, Helvetica, Arial, 'Apple SD Gothic Neo', sans-serif",
  fontSize: "14px",
  lineHeight: 1.45,
  letterSpacing: "-0.01em",
}

export function LilithMallApp({ embedded = false }: LilithMallAppProps = {}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [view, setView] = useState<LilithView>({ type: "index" })
  const [currency, setCurrency] = useState<LilithCurrency>("USD")
  const [cart, setCart] = useState<CartItem[]>([])
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeIndexId, setActiveIndexId] = useState<string | null>(null)
  const [selectedVariant, setSelectedVariant] = useState<string>("")
  const [addedFeedback, setAddedFeedback] = useState(false)
  const [checkoutDone, setCheckoutDone] = useState(false)

  // 하단 뉴스레터 구독 폼 상태
  const [subscribeEmail, setSubscribeEmail] = useState("")
  const [subscribeStatus, setSubscribeStatus] = useState<string | null>(null)

  // gabrielacoll.com 특유의 화이트 커튼 페이드
  const [loaderVisible, setLoaderVisible] = useState(true)
  useEffect(() => {
    const timer = window.setTimeout(() => setLoaderVisible(false), 220)
    return () => window.clearTimeout(timer)
  }, [])

  const scrollToTop = () => {
    if (embedded && containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
    } else if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
    }
  }

  const navigate = (next: LilithView) => {
    setView(next)
    setMobileMenuOpen(false)
    setAddedFeedback(false)
    setCheckoutDone(false)
    if (next.type === "product") {
      const target = LILITH_PRODUCTS.find((p) => p.id === next.productId)
      const firstAvail = target?.variants.find((v) => v.available)?.label ?? ""
      setSelectedVariant(firstAvail)
    }
    scrollToTop()
  }

  const scrollToTargetId = (targetId: string) => {
    setMobileMenuOpen(false)
    if (view.type !== "index") {
      setView({ type: "index" })
      window.setTimeout(() => {
        const el = document.getElementById(`lilith-${targetId}`)
        el?.scrollIntoView({ behavior: "smooth", block: "start" })
        setActiveIndexId(targetId)
      }, 60)
      return
    }
    const el = document.getElementById(`lilith-${targetId}`)
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" })
      setActiveIndexId(targetId)
    }
  }

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  )

  const cartSubtotal = useMemo(() => {
    return cart.reduce(
      (acc, item) => ({
        priceUsd: acc.priceUsd + item.product.priceUsd * item.quantity,
        priceEur: acc.priceEur + item.product.priceEur * item.quantity,
        priceKrw: acc.priceKrw + item.product.priceKrw * item.quantity,
      }),
      { priceUsd: 0, priceEur: 0, priceKrw: 0 },
    )
  }, [cart])

  const handleAddToCart = (product: LilithProduct) => {
    const variant =
      selectedVariant || product.variants.find((v) => v.available)?.label || ""
    if (!variant) return
    const key = `${product.id}__${variant}`
    setCart((prev) => {
      const existing = prev.find((it) => it.key === key)
      if (existing) {
        return prev.map((it) =>
          it.key === key ? { ...it, quantity: it.quantity + 1 } : it,
        )
      }
      return [...prev, { key, product, variant, quantity: 1 }]
    })
    setAddedFeedback(true)
    window.setTimeout(() => setAddedFeedback(false), 1800)
  }

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item,
        )
        .filter((item) => item.quantity > 0),
    )
  }

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault()
    if (!subscribeEmail.trim()) return
    setSubscribeStatus("Subscribed.")
    setSubscribeEmail("")
    window.setTimeout(() => setSubscribeStatus(null), 3500)
  }

  const filteredProducts = useMemo(() => {
    if (view.type !== "shop" || view.category === "View All") {
      return LILITH_PRODUCTS
    }
    return LILITH_PRODUCTS.filter((p) => p.category === view.category)
  }, [view])

  const activeProduct =
    view.type === "product"
      ? LILITH_PRODUCTS.find((p) => p.id === view.productId) ?? null
      : null

  const activeSerie: LilithArchiveSerie | null =
    view.type === "archive" && view.serieId
      ? LILITH_ARCHIVE_SERIES.find((s) => s.id === view.serieId) ?? null
      : null

  const activeInfo: LilithInfoPage | null =
    view.type === "info" ? LILITH_INFO_PAGES[view.pageId] : null

  const showSidebarCategories = view.type !== "index"
  const indexVisualEntries = useMemo(
    () => LILITH_INDEX_ENTRIES.filter((entry) => Boolean(entry.imageUrl)),
    [],
  )

  return (
    <div
      ref={containerRef}
      style={GOTHIC_FONT_STYLE}
      className={`relative bg-white text-black selection:bg-transparent selection:text-[#777] ${
        embedded ? "h-full w-full overflow-y-auto" : "min-h-screen w-full"
      }`}
    >
      {/* White Curtain Loader (gabrielacoll.com style) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-50 bg-white transition-opacity duration-300 ${
          loaderVisible ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* ──────────────── MOBILE HEADER (< md) ──────────────── */}
      <div className="md:hidden sticky top-0 z-30 bg-white px-[10px] py-[8px] flex items-center justify-between border-b border-black/10">
        <button
          type="button"
          onClick={() => navigate({ type: "index" })}
          className="text-left tracking-[0.22em] uppercase text-[16px] cursor-pointer hover:underline"
        >
          LILITH
        </button>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate({ type: "cart" })}
            className={`cursor-pointer hover:underline ${
              view.type === "cart" ? "underline" : ""
            }`}
          >
            Cart {cartCount}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="cursor-pointer hover:underline"
          >
            {mobileMenuOpen ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-black/15 px-[10px] py-[14px] space-y-5">
          <ul className="space-y-1">
            <li>
              <button
                type="button"
                onClick={() => scrollToTargetId("About")}
                className="cursor-pointer hover:underline"
              >
                About
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate({ type: "archive" })}
                className={`cursor-pointer hover:underline ${
                  view.type === "archive" ? "underline" : ""
                }`}
              >
                Archive all series
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate({ type: "shop", category: "View All" })}
                className={`cursor-pointer hover:underline ${
                  view.type === "shop" ? "underline" : ""
                }`}
              >
                Shop Available Products
              </button>
            </li>
          </ul>

          <div className="space-y-1">
            {LILITH_CATEGORIES.map((cat) => (
              <div key={cat}>
                <button
                  type="button"
                  onClick={() => navigate({ type: "shop", category: cat })}
                  className={`cursor-pointer hover:underline ${
                    view.type === "shop" && view.category === cat ? "underline" : ""
                  }`}
                >
                  {cat}
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3 pt-1">
            {(["USD", "EUR", "KRW"] as LilithCurrency[]).map((cur) => (
              <button
                key={cur}
                type="button"
                onClick={() => setCurrency(cur)}
                className={`cursor-pointer hover:underline ${
                  currency === cur ? "underline" : "text-[#666]"
                }`}
              >
                {cur}
              </button>
            ))}
          </div>

          <div className="space-y-1 pt-2 border-t border-black/10">
            {(
              [
                ["care", "Care"],
                ["size-guide", "Size Guide"],
                ["shipping-returns", "Shipping & Returns"],
                ["terms-conditions", "Terms & Conditions"],
              ] as Array<[LilithInfoPage["id"], string]>
            ).map(([id, label]) => (
              <div key={id}>
                <button
                  type="button"
                  onClick={() => navigate({ type: "info", pageId: id })}
                  className={`cursor-pointer hover:underline ${
                    view.type === "info" && view.pageId === id ? "underline" : ""
                  }`}
                >
                  {label}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ──────────────── DESKTOP 12-COLUMN GRID (exact gabrielacoll.com) ──────────────── */}
      <div className="p-[5px] md:grid md:grid-cols-12 md:gap-[5px] min-h-full">
        {/* LEFT STICKY HEADER (Cols 1-2) */}
        <header className="hidden md:flex md:col-span-2 flex-col justify-between sticky top-[5px] h-[calc(100vh-10px)] max-h-[calc(100dvh-60px)]">
          <div>
            {/* Brand Wordmark */}
            <div className="mb-[10px]">
              <button
                type="button"
                onClick={() => navigate({ type: "index" })}
                className="block text-left tracking-[0.22em] uppercase text-[17px] leading-none py-[2px] cursor-pointer hover:opacity-70 transition-opacity"
              >
                LILITH
              </button>
            </div>

            {/* Main Menu */}
            <nav aria-label="Primary Navigation">
              <ul className="space-y-[1px]">
                {view.type === "index" && (
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToTargetId("About")}
                      className="cursor-pointer hover:underline text-left"
                    >
                      About
                    </button>
                  </li>
                )}
                <li>
                  <button
                    type="button"
                    onClick={() => navigate({ type: "archive" })}
                    className={`cursor-pointer hover:underline text-left ${
                      view.type === "archive" ? "underline" : ""
                    }`}
                  >
                    Archive all series
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate({ type: "shop", category: "View All" })}
                    className={`cursor-pointer hover:underline text-left ${
                      view.type === "shop" ? "underline" : ""
                    }`}
                  >
                    Shop Available Products
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate({ type: "cart" })}
                    className={`cursor-pointer hover:underline text-left ${
                      view.type === "cart" ? "underline" : ""
                    }`}
                  >
                    Cart <span>{cartCount}</span>
                  </button>
                </li>
              </ul>
            </nav>

            {/* Categories (shown on Shop / Archive / Product / Cart / Info — identical to gabrielacoll.com) */}
            {showSidebarCategories && (
              <ul className="mt-[48px] space-y-[1px]">
                {LILITH_CATEGORIES.map((cat) => (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => navigate({ type: "shop", category: cat })}
                      className={`cursor-pointer hover:underline text-left ${
                        view.type === "shop" && view.category === cat ? "underline" : ""
                      }`}
                    >
                      {cat}
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {/* Global Currency Selector */}
            {showSidebarCategories && (
              <div className="mt-[24px] flex items-center gap-[8px] text-[14px]">
                {(["USD", "EUR", "KRW"] as LilithCurrency[]).map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className={`cursor-pointer hover:underline ${
                      currency === cur ? "underline text-black" : "text-[#777]"
                    }`}
                  >
                    {cur}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Bottom Block: Subscribe on Index, Footer links on Shop/Archive/Detail */}
          {view.type === "index" ? (
            <div className="bg-white pb-[4px] pr-[4px] w-full max-w-[240px]">
              <form onSubmit={handleSubscribe} className="space-y-[4px]">
                <div>Subscribe</div>
                <div>
                  <label htmlFor="lilith-sub-email" className="block text-[13px] mb-[2px]">
                    Email Address <span className="text-black">*</span>
                  </label>
                  <input
                    id="lilith-sub-email"
                    type="email"
                    required
                    value={subscribeEmail}
                    onChange={(e) => setSubscribeEmail(e.target.value)}
                    className="w-full border border-[#ABB0B2] bg-white px-[6px] py-[3px] text-[14px] text-black outline-none focus:border-black"
                  />
                </div>
                <div className="pt-[3px] flex items-center gap-2">
                  <button
                    type="submit"
                    className="bg-[#111] hover:bg-black text-white px-[10px] py-[4px] text-[14px] cursor-pointer transition-colors"
                  >
                    Subscribe
                  </button>
                  {subscribeStatus && (
                    <span className="text-[13px] text-[#555]">{subscribeStatus}</span>
                  )}
                </div>
              </form>
            </div>
          ) : (
            <ul className="space-y-[1px] pb-[4px]">
              {(
                [
                  ["care", "Care"],
                  ["size-guide", "Size Guide"],
                  ["shipping-returns", "Shipping & Returns"],
                  ["terms-conditions", "Terms & Conditions"],
                ] as Array<[LilithInfoPage["id"], string]>
              ).map(([id, label]) => (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => navigate({ type: "info", pageId: id })}
                    className={`cursor-pointer hover:underline text-left ${
                      view.type === "info" && view.pageId === id ? "underline" : ""
                    }`}
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </header>

        {/* ──────────────── MAIN CONTENT AREA (Cols 4-12, Col 3 intentional whitespace) ──────────────── */}

        {/* 1. INDEX VIEW */}
        {view.type === "index" && (
          <main className="md:col-start-4 md:col-span-9 md:grid md:grid-cols-9 md:gap-[5px]">
            {/* Sticky Editorial Index List (span 4) */}
            <aside className="hidden md:block md:col-span-4 sticky top-[10px] h-fit">
              <div className="space-y-[1px]">
                <div>
                  <button
                    type="button"
                    onClick={() => scrollToTargetId("About")}
                    className="cursor-pointer hover:underline text-left"
                  >
                    About
                  </button>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => navigate({ type: "shop", category: "View All" })}
                    className="cursor-pointer hover:underline text-left"
                  >
                    Shop Available Products
                  </button>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => navigate({ type: "archive" })}
                    className="cursor-pointer hover:underline text-left"
                  >
                    Archive all series
                  </button>
                </div>

                {LILITH_INDEX_ENTRIES.map((entry) =>
                  entry.label ? (
                    <div key={entry.id}>
                      <button
                        type="button"
                        onClick={() => {
                          if (entry.imageUrl) {
                            scrollToTargetId(entry.id)
                          }
                        }}
                        className={`text-left ${
                          entry.imageUrl
                            ? "cursor-pointer hover:underline"
                            : "cursor-default"
                        } ${activeIndexId === entry.id ? "underline" : ""}`}
                      >
                        {entry.label}
                      </button>
                    </div>
                  ) : (
                    <div key={entry.id} className="h-[15px]" aria-hidden="true" />
                  ),
                )}
              </div>
            </aside>

            {/* Continuous Visual Stream + About Manifesto (span 5) */}
            <section className="md:col-span-5 flex flex-col">
              {indexVisualEntries.map((entry) => (
                <div
                  key={entry.id}
                  id={`lilith-${entry.id}`}
                  className="w-full scroll-mt-[10px]"
                >
                  <img
                    src={entry.imageUrl}
                    alt={entry.alt || entry.label}
                    className="w-full h-auto block select-none"
                    loading="lazy"
                  />
                </div>
              ))}

              {/* #About Manifesto (exact gabrielacoll.com structure) */}
              <div
                id="lilith-About"
                className="pt-[18px] pb-[60px] px-[4px] md:px-0 space-y-[18px] scroll-mt-[10px]"
              >
                <div>
                  <div>
                    <a href="mailto:shop@lilith-official.com" className="hover:underline">
                      shop@lilith-official.com
                    </a>
                  </div>
                  <div>
                    <a
                      href="https://instagram.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline"
                    >
                      @lilith.official
                    </a>
                  </div>
                </div>

                <p>
                  In pursuit of a permanent wardrobe, LILITH is presented in a seasonless
                  Series; consisting of pieces that layer, coexist and evolve over time.
                  <br />
                  The Series are the product of personal imagery. Rooted in permanence and
                  austerity, over time the fixed garments construct a biography through
                  their resulting wardrobe.
                </p>

                <p>
                  Pieces for women and men, bags, accessories and footwear are crafted in
                  LILITH&apos;s Seoul studio or by independent artisan workshops.
                </p>

                <p>
                  Combining an architectural fine arts sensibility with tactile restraint,
                  LILITH is concerned with the classical and inherent character of raw
                  fabrics. Traces of thoughtful craftsmanship remain visible in each
                  garment, linking the final piece to its origin and production process.
                </p>

                <p>
                  Since its inception in 2021, the collection has developed through Series
                  08 and secured an international clientele and curated global stockists.
                </p>

                <p>
                  As a service for clients, all our garments are available custom tailored.
                  To order any of our pieces or made-to-measure, please email{" "}
                  <a href="mailto:shop@lilith-official.com" className="underline">
                    shop@lilith-official.com
                  </a>
                </p>

                <div>
                  LILITH Studio
                  <br />
                  Hannam-daero 42, 3F
                  <br />
                  04418 Seoul
                  <br />
                  South Korea
                </div>

                <div className="pt-[14px]">
                  <div className="mb-[4px]">Stockists</div>
                  <div className="space-y-[1px]">
                    {LILITH_STOCKISTS.map((st) => (
                      <div key={st.name}>{st.name}</div>
                    ))}
                  </div>
                </div>

                {/* Mobile Subscribe Form */}
                <div className="md:hidden pt-[24px] border-t border-black/15">
                  <form onSubmit={handleSubscribe} className="space-y-[6px] max-w-[300px]">
                    <div>Subscribe</div>
                    <div>
                      <label htmlFor="lilith-sub-mobile" className="block text-[13px] mb-[2px]">
                        Email Address *
                      </label>
                      <input
                        id="lilith-sub-mobile"
                        type="email"
                        required
                        value={subscribeEmail}
                        onChange={(e) => setSubscribeEmail(e.target.value)}
                        className="w-full border border-[#ABB0B2] bg-white px-[6px] py-[4px] text-[14px] text-black outline-none focus:border-black"
                      />
                    </div>
                    <button
                      type="submit"
                      className="bg-[#111] text-white px-[12px] py-[5px] text-[14px] cursor-pointer"
                    >
                      Subscribe
                    </button>
                    {subscribeStatus && (
                      <div className="text-[13px] text-[#555]">{subscribeStatus}</div>
                    )}
                  </form>
                </div>
              </div>
            </section>
          </main>
        )}

        {/* 2. SHOP VIEW (2-Column Spacious Gallery, 70% Thumbnails) */}
        {view.type === "shop" && (
          <main className="md:col-start-4 md:col-span-9 pt-[8px] md:pt-0 pb-[60px]">
            {filteredProducts.length === 0 ? (
              <div className="py-16 px-2 text-[#666]">
                No pieces currently available in {view.category}.{" "}
                <button
                  type="button"
                  onClick={() => navigate({ type: "shop", category: "View All" })}
                  className="underline text-black cursor-pointer"
                >
                  View All
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-6 gap-x-[5px] gap-y-[36px]">
                {filteredProducts.map((product) => (
                  <article key={product.id} className="sm:col-span-3 flex flex-col">
                    <button
                      type="button"
                      onClick={() =>
                        navigate({ type: "product", productId: product.id })
                      }
                      className="w-full sm:w-[70%] mb-[10px] block text-left cursor-pointer group"
                    >
                      <img
                        src={product.images[0]}
                        alt={product.title}
                        className="w-full h-auto block object-contain group-hover:opacity-85 transition-opacity"
                        loading="lazy"
                      />
                    </button>
                    <div>
                      <button
                        type="button"
                        onClick={() =>
                          navigate({ type: "product", productId: product.id })
                        }
                        className="block text-left cursor-pointer hover:underline uppercase"
                      >
                        {product.title}
                      </button>
                      <div>{formatLilithPrice(product, currency)}</div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </main>
        )}

        {/* 3. PRODUCT DETAIL VIEW */}
        {view.type === "product" && activeProduct && (
          <main className="md:col-start-4 md:col-span-9 pt-[8px] md:pt-0 pb-[80px]">
            <div className="grid grid-cols-1 md:grid-cols-10 gap-[16px] md:gap-[5px]">
              {/* Vertical Product Image Stack (col-start-2 col-span-5) */}
              <div className="md:col-start-2 md:col-span-5 flex flex-col gap-[5px]">
                {activeProduct.images.map((src, idx) => (
                  <img
                    key={`${activeProduct.id}-${idx}`}
                    src={src}
                    alt={`${activeProduct.title} — ${idx + 1}`}
                    className="w-full h-auto block"
                  />
                ))}
              </div>

              {/* Sticky Buy Block (col-span-4) */}
              <div className="md:col-span-4 md:pl-[16px]">
                <div className="md:sticky md:top-[10px] space-y-[16px]">
                  <div>
                    <div className="uppercase">{activeProduct.title}</div>
                    <div>{formatLilithPrice(activeProduct, currency)}</div>
                  </div>

                  <div>
                    <button
                      type="button"
                      onClick={() => navigate({ type: "cart" })}
                      className="cursor-pointer hover:underline"
                    >
                      Cart {cartCount}
                    </button>
                  </div>

                  {/* Size Selector & Add to Cart (exact gabrielacoll.com styling) */}
                  <div className="space-y-[8px]">
                    <select
                      aria-label="Select size"
                      value={selectedVariant}
                      onChange={(e) => setSelectedVariant(e.target.value)}
                      className="block w-full max-w-[200px] h-[30px] border border-black/80 bg-white px-[6px] text-[15px] text-black outline-none cursor-pointer"
                    >
                      {activeProduct.variants.map((v) => (
                        <option
                          key={v.label}
                          value={v.label}
                          disabled={!v.available}
                        >
                          {v.label}
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleAddToCart(activeProduct)}
                        className="underline cursor-pointer hover:opacity-70 text-left py-[4px]"
                      >
                        Add to cart
                      </button>
                      {addedFeedback && (
                        <span className="text-[#555]">Added to cart.</span>
                      )}
                    </div>
                  </div>

                  <p className="text-black/90 max-w-[320px]">
                    <a
                      href="mailto:shop@lilith-official.com"
                      className="underline"
                    >
                      Contact us
                    </a>{" "}
                    if your size is sold out or you have any questions. Many of our
                    products are made to order, please allow up to two weeks.
                  </p>

                  {/* Garment Specs */}
                  <div className="pt-[16px] space-y-[6px] max-w-[340px]">
                    {activeProduct.specs.map((line) => (
                      <div key={line} className="uppercase">
                        {line}
                      </div>
                    ))}
                    <p className="pt-[8px] text-black/85">
                      {activeProduct.description}
                    </p>
                  </div>

                  <div className="pt-[12px]">
                    <button
                      type="button"
                      onClick={() =>
                        navigate({ type: "shop", category: activeProduct.category })
                      }
                      className="text-[#666] hover:text-black hover:underline cursor-pointer"
                    >
                      ← Back to {activeProduct.category}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </main>
        )}

        {/* 4. ARCHIVE ALL SERIES VIEW */}
        {view.type === "archive" && (
          <main className="md:col-start-4 md:col-span-9 pt-[8px] md:pt-0 pb-[60px]">
            {!activeSerie ? (
              <div className="flex flex-col space-y-[2px]">
                {LILITH_ARCHIVE_SERIES.map((serie) => (
                  <div key={serie.id}>
                    <button
                      type="button"
                      onClick={() =>
                        navigate({ type: "archive", serieId: serie.id })
                      }
                      className="cursor-pointer hover:underline text-left"
                    >
                      {serie.title}
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-[20px]">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                  <div>
                    <div>{activeSerie.title}</div>
                    <div className="text-[#666]">
                      {activeSerie.credits} — {activeSerie.year}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate({ type: "archive" })}
                    className="underline cursor-pointer text-left sm:text-right"
                  >
                    ← Back to Archive all series
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-[5px]">
                  {activeSerie.images.map((item, idx) => (
                    <figure key={`${activeSerie.id}-${idx}`} className="space-y-[4px]">
                      <img
                        src={item.src}
                        alt={item.caption}
                        className="w-full h-auto block"
                        loading="lazy"
                      />
                      <figcaption className="text-[13px] text-[#555] pb-[10px]">
                        {item.caption}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            )}
          </main>
        )}

        {/* 5. CART VIEW */}
        {view.type === "cart" && (
          <main className="md:col-start-4 md:col-span-9 pt-[8px] md:pt-0 pb-[80px]">
            {cart.length === 0 ? (
              <div className="space-y-[12px]">
                <div>Your cart is currently empty.</div>
                <button
                  type="button"
                  onClick={() => navigate({ type: "shop", category: "View All" })}
                  className="underline cursor-pointer"
                >
                  Shop Available Products
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-10 gap-[24px] md:gap-[5px]">
                {/* Cart Items (col-span-5) */}
                <div className="md:col-span-5 space-y-[20px]">
                  {cart.map((item) => (
                    <div
                      key={item.key}
                      className="grid grid-cols-2 gap-[10px] pb-[16px] border-b border-black/10"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          navigate({ type: "product", productId: item.product.id })
                        }
                        className="block cursor-pointer"
                      >
                        <img
                          src={item.product.images[0]}
                          alt={item.product.title}
                          className="w-full h-auto block"
                        />
                      </button>

                      <div className="flex flex-col justify-between">
                        <div className="space-y-[4px]">
                          <div className="uppercase">{item.product.title}</div>
                          <div className="text-[#555]">{item.variant}</div>
                          <div>{formatLilithPrice(item.product, currency)}</div>
                        </div>

                        <div className="flex items-center gap-[12px] pt-[12px]">
                          <button
                            type="button"
                            onClick={() => handleUpdateQty(item.key, -1)}
                            className="border border-black/40 w-[26px] h-[26px] flex items-center justify-center cursor-pointer hover:border-black"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => handleUpdateQty(item.key, 1)}
                            className="border border-black/40 w-[26px] h-[26px] flex items-center justify-center cursor-pointer hover:border-black"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateQty(item.key, -item.quantity)}
                            className="ml-auto text-[#666] hover:text-black hover:underline cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Sticky Checkout Total (col-start-7 col-span-4) */}
                <div className="md:col-start-7 md:col-span-4">
                  <div className="md:sticky md:top-[10px] space-y-[12px]">
                    <div className="flex items-center justify-between border-b border-black/15 pb-[8px]">
                      <span>Subtotal</span>
                      <span>{formatLilithPrice(cartSubtotal, currency)}</span>
                    </div>
                    <p className="text-[13px] text-[#555]">
                      Worldwide express shipping via DHL calculated at checkout. Taxes
                      and duties may apply depending on destination.
                    </p>
                    <button
                      type="button"
                      onClick={() => setCheckoutDone(true)}
                      className="w-full h-[40px] border border-black bg-white hover:bg-black hover:text-white transition-colors cursor-pointer"
                    >
                      Checkout
                    </button>
                    {checkoutDone && (
                      <div className="border border-black/25 p-[10px] text-[13px]">
                        LILITH Global Mall 시안 프리뷰입니다. 실제 결제 연동 시
                        글로벌 Shopify / Stripe 체크아웃으로 연결됩니다.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </main>
        )}

        {/* 6. FOOTER INFO PAGES (Care / Size Guide / Shipping & Returns / Terms) */}
        {view.type === "info" && activeInfo && (
          <main className="md:col-start-4 md:col-span-6 pt-[8px] md:pt-0 pb-[80px] space-y-[18px] max-w-[560px]">
            <div className="underline">{activeInfo.title}</div>
            {activeInfo.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </main>
        )}
      </div>
    </div>
  )
}
