"use client";
import { AnimatePresence, motion, MotionConfig, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight, Eye, Heart, Menu, Minus, Plus, Search, ShoppingBag, Star, X, Truck, ShieldCheck, RotateCcw, Award, Gem } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { categories, img, products, type Product } from "./data";

type Line = { id: number; size: string; qty: number };
const nav = [["Sports", "#sports"], ["Trending", "#trending"], ["Shop by sport", "#by-sport"], ["New", "#new"]];
const money = (n: number) => `$${n.toFixed(0)}`;

function Magnetic({ href, children, solid }: { href: string; children: React.ReactNode; solid?: boolean }) {
  const x = useSpring(useMotionValue(0)), y = useSpring(useMotionValue(0));
  return (
    <motion.a href={href} style={{ x, y }}
      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); x.set((e.clientX - r.left - r.width / 2) * 0.25); y.set((e.clientY - r.top - r.height / 2) * 0.35); }}
      onPointerLeave={() => { x.set(0); y.set(0); }}
      className={`inline-flex items-center gap-3 px-7 py-4 text-sm font-bold tracking-widest uppercase ${solid ? "bg-flare text-ink" : "border border-bone/40 hover:bg-bone hover:text-ink"}`}>
      {children} <ArrowRight size={16} />
    </motion.a>
  );
}

const Reveal = ({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) => (
  <motion.div className={className} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}>
    {children}
  </motion.div>
);

const Heading = ({ no, children }: { no: string; children: React.ReactNode }) => (
  <Reveal className="mb-10 flex items-end gap-4 border-b border-bone/15 pb-5">
    <span className="display text-flare text-xl">{no}</span>
    <h2 className="text-5xl leading-none md:text-7xl">{children}</h2>
  </Reveal>
);

export default function Home() {
  const [cart, setCart] = useState<Line[]>([]);
  const [wish, setWish] = useState<number[]>([]);
  const [panel, setPanel] = useState<"cart" | "wish" | "menu" | "search" | null>(null);
  const [quick, setQuick] = useState<Product | null>(null);
  const [sport, setSport] = useState("All");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("popular");
  const [max, setMax] = useState(200);
  const [loading, setLoading] = useState(true);
  const [joined, setJoined] = useState(false);
  const [ready, setReady] = useState(false);
  const rail = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 900], [0, 220]);

  useEffect(() => {
    try {
      setCart(JSON.parse(localStorage.getItem("korva-cart") ?? "[]"));
      setWish(JSON.parse(localStorage.getItem("korva-wish") ?? "[]"));
    } catch {}
    setReady(true);
    const t = setTimeout(() => setLoading(false), 900);
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setPanel(null); setQuick(null); } };
    window.addEventListener("keydown", esc);
    return () => { clearTimeout(t); window.removeEventListener("keydown", esc); };
  }, []);
  useEffect(() => {
    if (!ready) return;
    localStorage.setItem("korva-cart", JSON.stringify(cart));
    localStorage.setItem("korva-wish", JSON.stringify(wish));
  }, [cart, wish, ready]);

  const add = (id: number, size: string) => {
    setCart((c) => c.some((l) => l.id === id && l.size === size) ? c.map((l) => l.id === id && l.size === size ? { ...l, qty: l.qty + 1 } : l) : [...c, { id, size, qty: 1 }]);
    setQuick(null); setPanel("cart");
  };
  const change = (line: Line, d: number) => setCart((c) => c.map((l) => l === line ? { ...l, qty: l.qty + d } : l).filter((l) => l.qty > 0));
  const toggle = (id: number) => setWish((w) => w.includes(id) ? w.filter((i) => i !== id) : [...w, id]);
  const pickSport = (s: string) => { setSport(s); setQuery(""); setMax(200); document.getElementById("trending")?.scrollIntoView(); };
  const find = (id: number) => products.find((p) => p.id === id)!;

  const shown = products
    .filter((p) => (sport === "All" || p.sport === sport) && p.price <= max && `${p.name} ${p.sport}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : b.reviews - a.reviews);
  const total = cart.reduce((s, l) => s + find(l.id).price * l.qty, 0);
  const count = cart.reduce((s, l) => s + l.qty, 0);

  const Card = ({ p }: { p: Product }) => (
    <article className="group">
      <div className="relative aspect-[4/5] overflow-hidden bg-coal">
        <img src={img(p.photo, 700)} alt={p.name} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
        {p.was && <span className="bg-flare text-ink absolute top-0 left-0 px-3 py-1 text-xs font-bold">-{Math.round((1 - p.price / p.was) * 100)}%</span>}
        <button onClick={() => toggle(p.id)} aria-label={`Wishlist ${p.name}`} aria-pressed={wish.includes(p.id)} className="bg-ink/70 absolute top-3 right-3 p-2.5">
          <Heart size={17} className={wish.includes(p.id) ? "fill-flare text-flare" : ""} />
        </button>
        <button onClick={() => setQuick(p)} className="bg-bone text-ink absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 py-3 text-xs font-bold tracking-widest uppercase transition md:translate-y-full md:group-hover:translate-y-0 md:focus-visible:translate-y-0">
          <Eye size={15} /> Quick view
        </button>
      </div>
      <div className="mt-3 flex justify-between gap-2">
        <h3 className="text-lg tracking-wide">{p.name}</h3>
        <p className="font-bold">{money(p.price)} {p.was && <s className="text-bone/40 text-sm font-normal">{money(p.was)}</s>}</p>
      </div>
      <p className="text-bone/60 flex items-center gap-1 text-xs"><Star size={12} className="fill-flare text-flare" /> {p.rating} ({p.reviews}) · {p.sport}</p>
      <button onClick={() => p.sizes.length === 1 ? add(p.id, p.sizes[0]) : setQuick(p)} className="border-bone/25 hover:bg-flare hover:text-ink mt-3 w-full border py-2.5 text-xs font-bold tracking-widest uppercase">Add to cart</button>
    </article>
  );

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {loading && (
          <motion.div exit={{ y: "-100%" }} transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }} className="bg-ink fixed inset-0 z-50 grid place-items-center">
            <motion.span initial={{ opacity: 0, letterSpacing: "0.6em" }} animate={{ opacity: 1, letterSpacing: "0.1em" }} className="display text-6xl">KORVA<span className="text-flare">/</span></motion.span>
          </motion.div>
        )}
      </AnimatePresence>

      <header className="bg-ink/70 fixed inset-x-0 top-0 z-30 flex items-center justify-between px-5 py-4 backdrop-blur md:px-10">
        <a href="#top" className="display text-2xl tracking-wider">KORVA<span className="text-flare">/</span></a>
        <nav className="hidden gap-8 text-xs font-bold tracking-widest uppercase md:flex">
          {nav.map(([n, h]) => <a key={h} href={h} className="hover:text-flare">{n}</a>)}
        </nav>
        <div className="flex gap-4">
          <button aria-label="Search" onClick={() => setPanel("search")}><Search size={20} /></button>
          <button aria-label={`Wishlist, ${wish.length} items`} onClick={() => setPanel("wish")} className="flex gap-1 text-xs"><Heart size={20} />{wish.length || ""}</button>
          <button aria-label={`Cart, ${count} items`} onClick={() => setPanel("cart")} className="flex gap-1 text-xs"><ShoppingBag size={20} />{count || ""}</button>
          <button aria-label="Menu" onClick={() => setPanel("menu")} className="md:hidden"><Menu size={20} /></button>
        </div>
      </header>

      <main id="top">
        <section className="relative flex min-h-svh items-end overflow-hidden">
          <motion.div style={{ y: heroY }} className="absolute inset-0">
            <motion.img initial={{ scale: 1.2 }} animate={{ scale: 1 }} transition={{ duration: 2.2, ease: "easeOut" }} src={img("1461896836934-ffe607ba8211", 2000)} alt="Sprinter set on the blocks" className="h-full w-full object-cover" />
          </motion.div>
          <div className="from-ink via-ink/40 absolute inset-0 bg-gradient-to-t to-transparent" />
          <div className="relative w-full px-5 pb-24 md:px-10">
            <h1 className="text-[18vw] leading-[0.95] md:text-[11vw]">
              {["Gear up.", "Push limits."].map((t, i) => (
                <span key={t} className="block overflow-hidden pt-2">
                  <motion.span className={`block ${i ? "text-flare" : ""}`} initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ delay: 1 + i * 0.15, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>{t}</motion.span>
                </span>
              ))}
            </h1>
            <div className="mt-8 flex flex-wrap gap-4">
              <Magnetic href="#trending" solid>Shop now</Magnetic>
              <Magnetic href="#sports">Explore collection</Magnetic>
            </div>
          </div>
          <motion.span animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 1.8 }} className="absolute right-8 bottom-8 hidden text-xs tracking-[0.4em] uppercase [writing-mode:vertical-rl] md:block">Scroll</motion.span>
        </section>

        <section id="sports" className="px-5 py-24 md:px-10">
          <Heading no="01">Pick your arena</Heading>
          <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-6">
            {categories.map((c, i) => (
              <Reveal key={c.name} className={i < 2 ? "lg:col-span-3" : i === 8 ? "lg:col-span-6" : "lg:col-span-2"}>
                <button onClick={() => pickSport(c.name)} className="group from-flare/40 to-coal relative block h-80 w-full overflow-hidden bg-gradient-to-br text-left">
                  <img src={img(c.photo, 1200)} alt="" loading="lazy" onError={(e) => (e.currentTarget.style.display = "none")} className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
                  <span className="from-ink/90 absolute inset-0 bg-gradient-to-t to-transparent" />
                  <span className="display absolute bottom-5 left-5 text-4xl">{c.name}</span>
                  <ArrowUpRight className="text-flare absolute top-5 right-5 transition group-hover:rotate-45" />
                </button>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="trending" className="scroll-mt-16 px-5 py-24 md:px-10">
          <Heading no="02">Best sellers</Heading>
          <div className="mb-8 flex flex-wrap items-center gap-3 text-sm">
            <select aria-label="Sport" value={sport} onChange={(e) => setSport(e.target.value)} className="border-bone/25 bg-ink border p-3">
              <option>All</option>{categories.map((c) => <option key={c.name}>{c.name}</option>)}
            </select>
            <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)} className="border-bone/25 bg-ink border p-3">
              <option value="popular">Most popular</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
            </select>
            <label className="flex items-center gap-3">Under {money(max)}<input type="range" min={20} max={200} step={10} value={max} onChange={(e) => setMax(+e.target.value)} className="accent-flare" /></label>
            <input aria-label="Search products" placeholder="Search products" value={query} onChange={(e) => setQuery(e.target.value)} className="border-bone/25 border bg-transparent p-3" />
          </div>
          {shown.length ? (
            <div className="grid grid-cols-1 gap-x-4 gap-y-10 min-[500px]:grid-cols-2 lg:grid-cols-4">{shown.map((p) => <div key={p.id}>{Card({ p })}</div>)}</div>
          ) : (
            <div className="border-bone/15 border py-16 text-center">
              <p className="mb-4">No sample products match these filters.</p>
              <button onClick={() => { setSport("All"); setQuery(""); setMax(200); }} className="text-flare underline">Reset filters</button>
            </div>
          )}
        </section>

        <section className="bg-flare text-ink relative overflow-hidden px-5 py-28 md:px-10">
          <span aria-hidden className="display absolute -right-6 -bottom-16 text-[40vw] leading-none opacity-10">07</span>
          <div aria-hidden className="absolute inset-0 opacity-20 [background:repeating-linear-gradient(115deg,transparent_0_60px,#0a0a0b_60px_63px)]" />
          <Reveal className="relative">
            <h2 className="text-[15vw] leading-[0.95] md:text-[10vw]">Your game.<br />Your rules.</h2>
            <p className="my-6 max-w-md font-semibold">Match-day kit built for the ones who stay after the whistle.</p>
            <a href="#new" className="bg-ink text-bone inline-flex gap-3 px-7 py-4 text-sm font-bold tracking-widest uppercase">Shop the drop <ArrowRight size={18} /></a>
          </Reveal>
        </section>

        <section id="by-sport" className="px-5 py-24 md:px-10">
          <Heading no="03">Shop by sport</Heading>
          <ul>
            {categories.map((c) => (
              <li key={c.name}>
                <button onClick={() => pickSport(c.name)} className="group border-bone/15 hover:text-flare flex w-full items-center justify-between border-b py-4 text-left">
                  <span className="display text-3xl transition-transform group-hover:translate-x-4 md:text-5xl">{c.name}</span>
                  <span className="text-bone/50 flex items-center gap-3 text-sm">{products.filter((p) => p.sport === c.name).length} items <ArrowRight size={18} /></span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section id="new" className="py-24">
          <div className="px-5 md:px-10"><Heading no="04">New arrivals</Heading></div>
          <div ref={rail} className="flex snap-x gap-4 overflow-x-auto px-5 pb-4 md:px-10">
            {products.filter((p) => p.fresh).concat(products.filter((p) => !p.fresh)).map((p) => <div key={p.id} className="w-72 shrink-0 snap-start md:w-96">{Card({ p })}</div>)}
          </div>
          <div className="mt-6 flex gap-2 px-5 md:px-10">
            {[-1, 1].map((d) => <button key={d} aria-label={d < 0 ? "Previous" : "Next"} onClick={() => rail.current?.scrollBy({ left: d * 400, behavior: "smooth" })} className="border-bone/30 hover:bg-bone hover:text-ink border p-4"><ArrowRight size={18} className={d < 0 ? "rotate-180" : ""} /></button>)}
          </div>
        </section>

        <section className="border-bone/15 grid gap-8 border-y px-5 py-16 sm:grid-cols-2 md:px-10 lg:grid-cols-5">
          {[[Gem, "Premium quality", "Built to take a full season."], [Award, "Trusted brands", "A curated line-up."], [ShieldCheck, "Secure payments", "Gateway coming soon."], [Truck, "Fast delivery", "Quick dispatch, tracked."], [RotateCcw, "Easy returns", "30-day window."]].map(([Icon, t, d], i) => {
            const I = Icon as typeof Gem;
            return <Reveal key={t as string} delay={i * 0.08}><I className="text-flare mb-4" /><h3 className="text-xl">{t as string}</h3><p className="text-bone/60 text-sm">{d as string}</p></Reveal>;
          })}
        </section>

        <div className="overflow-hidden py-12" aria-label="Sample partner brands">
          <div className="marquee display text-bone/35 flex text-4xl">
            {[0, 1].map((k) => <div key={k} aria-hidden={k === 1} className="flex gap-20 pr-20 whitespace-nowrap">{["VOLTEDGE", "Northpace", "APEX·9", "Courtline", "RIDGEWAY", "Strydr", "OVERCUT", "Baseline Co"].map((b) => <span key={b}>{b}</span>)}</div>)}
          </div>
        </div>
      </main>

      <footer className="bg-coal px-5 pt-20 pb-8 md:px-10">
        <div className="grid gap-12 md:grid-cols-2">
          <div>
            <h2 className="mb-5 text-5xl">Join the squad</h2>
            {joined ? <p role="status">Thanks. This is a demo, so your email wasn’t sent or stored.</p> : (
              <form onSubmit={(e) => { e.preventDefault(); setJoined(true); }} className="border-bone/40 flex max-w-md border-b">
                <input type="email" required aria-label="Email address" placeholder="Your email" className="min-w-0 flex-1 bg-transparent py-3" />
                <button className="text-flare text-sm font-bold uppercase">Subscribe</button>
              </form>
            )}
          </div>
          <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
            {[["Shop", nav], ["Support", [["Delivery", "#top"], ["Returns", "#top"], ["Contact", "#top"]]], ["Follow", [["Instagram", "https://instagram.com"], ["YouTube", "https://youtube.com"], ["X", "https://x.com"]]]].map(([t, links]) => (
              <div key={t as string}><h3 className="text-flare mb-3 text-lg">{t as string}</h3>{(links as string[][]).map(([n, h]) => <a key={n} href={h} className="text-bone/70 hover:text-bone block py-1">{n}</a>)}</div>
            ))}
          </div>
        </div>
        <p className="display text-bone/10 mt-16 text-[24vw] leading-none">KORVA</p>
        <p className="text-bone/50 text-xs">© 2026 KORVA. Demo storefront: products, prices and reviews are sample data. No orders or payments are processed.</p>
      </footer>

      <AnimatePresence>
        {(panel || quick) && (
          <motion.div key="shade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => { setPanel(null); setQuick(null); }} className="bg-ink/75 fixed inset-0 z-40" />
        )}
        {panel && (
          <motion.aside key="panel" role="dialog" aria-modal="true" aria-label={panel} initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "tween" }} className="bg-coal fixed inset-y-0 right-0 z-40 flex w-full max-w-md flex-col overflow-y-auto p-6">
            <div className="mb-6 flex justify-between">
              <h2 className="text-3xl">{{ cart: "Your cart", wish: "Wishlist", menu: "Menu", search: "Search" }[panel]}</h2>
              <button autoFocus aria-label="Close" onClick={() => setPanel(null)}><X /></button>
            </div>
            {panel === "menu" && nav.map(([n, h]) => <a key={h} href={h} onClick={() => setPanel(null)} className="display border-bone/15 border-b py-4 text-4xl">{n}</a>)}
            {panel === "search" && (
              <form onSubmit={(e) => { e.preventDefault(); setSport("All"); setMax(200); setPanel(null); document.getElementById("trending")?.scrollIntoView(); }}>
                <input autoFocus aria-label="Search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ball, racket, running…" className="border-bone/40 w-full border-b bg-transparent py-3 text-xl" />
                <button className="bg-flare text-ink mt-5 w-full py-3 font-bold uppercase">Show results</button>
              </form>
            )}
            {panel === "wish" && (wish.length ? wish.map((id) => (
              <div key={id} className="border-bone/15 flex items-center gap-4 border-b py-3">
                <img src={img(find(id).photo, 200)} alt="" className="h-20 w-16 object-cover" />
                <div className="flex-1"><p>{find(id).name}</p><button onClick={() => { setPanel(null); setQuick(find(id)); }} className="text-flare text-sm underline">Choose size</button></div>
                <button aria-label="Remove" onClick={() => toggle(id)}><X size={16} /></button>
              </div>
            )) : <p className="text-bone/60">Nothing saved yet.</p>)}
            {panel === "cart" && (cart.length ? (
              <>
                {cart.map((l) => (
                  <div key={`${l.id}-${l.size}`} className="border-bone/15 flex gap-4 border-b py-3">
                    <img src={img(find(l.id).photo, 200)} alt="" className="h-24 w-20 object-cover" />
                    <div className="flex-1">
                      <p>{find(l.id).name}</p><p className="text-bone/60 text-sm">Size {l.size} · {money(find(l.id).price)}</p>
                      <div className="mt-2 flex items-center gap-4"><button aria-label="Decrease" onClick={() => change(l, -1)}><Minus size={15} /></button>{l.qty}<button aria-label="Increase" onClick={() => change(l, 1)}><Plus size={15} /></button></div>
                    </div>
                  </div>
                ))}
                <p className="my-6 flex justify-between text-xl font-bold"><span>Subtotal</span><span>{money(total)}</span></p>
                <button disabled className="bg-bone/15 text-bone/50 py-4 font-bold uppercase">Checkout not connected</button>
              </>
            ) : <p className="text-bone/60">Your cart is empty.</p>)}
          </motion.aside>
        )}
        {quick && (
          <motion.div key="quick" role="dialog" aria-modal="true" aria-label={quick.name} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="bg-coal fixed inset-x-4 top-1/2 z-40 mx-auto grid max-h-[90svh] max-w-3xl !-translate-y-1/2 overflow-y-auto md:grid-cols-2">
            <img src={img(quick.photo, 800)} alt={quick.name} className="h-64 w-full object-cover md:h-full" />
            <div className="p-7">
              <button autoFocus aria-label="Close" onClick={() => setQuick(null)} className="float-right"><X /></button>
              <p className="text-flare text-xs uppercase">{quick.sport}</p>
              <h2 className="my-2 text-4xl">{quick.name}</h2>
              <p className="mb-6 text-2xl font-bold">{money(quick.price)}</p>
              <p className="text-bone/60 mb-3 text-sm">Pick a size to add it to your cart</p>
              <div className="flex flex-wrap gap-2">{quick.sizes.map((s) => <button key={s} onClick={() => add(quick.id, s)} className="border-bone/30 hover:bg-flare hover:text-ink min-w-14 border px-4 py-3">{s}</button>)}</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
