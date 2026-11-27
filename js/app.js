(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const G = window.gsap;
  const ST = window.ScrollTrigger;
  const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = matchMedia("(pointer: fine)").matches;
  const anim = !!G && !REDUCE;
  if (G && ST) G.registerPlugin(ST);

  /* ---------- Storage ---------- */
  const store = {
    get(k, d) { try { const v = localStorage.getItem("og_" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("og_" + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
  };
  const S = {
    cur: store.get("cur", "NGN"),
    cart: store.get("cart", []),
    wish: store.get("wish", []),
    orders: store.get("orders", []),
    user: store.get("user", null),
    reviews: store.get("reviews", {}),
  };
  const save = (...keys) => keys.forEach((k) => store.set(k, S[k]));

  /* ---------- Helpers ---------- */
  const P = (id) => PRODUCTS.find((p) => p.id === id);
  const catOf = (id) => CATEGORIES.find((c) => c.id === id);
  const catName = (id) => esc((catOf(id) || {}).name || "");
  const catShort = (id) => { const c = catOf(id) || {}; return esc(c.short || c.name || ""); };
  const catCount = (id) => PRODUCTS.filter((p) => p.cat === id).length;
  const unitOf = (p) => esc(p.unit || (p.cat === "shoes-footwear" ? "pairs" : "pieces"));
  const loadStore = () => fetch("data/store.json", { cache: "no-cache" })
    .then((r) => { if (!r.ok) throw new Error("store"); return r.json(); })
    .then((d) => { window.CATEGORIES = d.categories || []; window.PRODUCTS = d.products || []; })
    .catch(() => {});
  const priceOf = (p, cur = S.cur) => (cur === "NGN" ? p.ngn : p.gbp);
  const wasOf = (p) => (p.was ? (S.cur === "NGN" ? p.was.ngn : p.was.gbp) : 0);
  const fmt = (v, cur = S.cur) =>
    cur === "NGN"
      ? "₦" + Math.round(v).toLocaleString("en-NG")
      : "£" + Number(v).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sku = (p) => {
    let h = 0; for (const ch of p.id) h = (h * 31 + ch.charCodeAt(0)) % 9000;
    return "CE " + (1000 + h) + " " + p.name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  };
  const waLink = (text = "Hello Chicrestempire, I would like to ask about an item.") => `https://wa.me/${BRAND.whatsapp}?text=${encodeURIComponent(text)}`;
  const cartCount = () => S.cart.reduce((n, l) => n + l.qty, 0);
  const cartTotal = () => S.cart.reduce((n, l) => { const p = P(l.id); return p ? n + priceOf(p) * l.qty : n; }, 0);
  const pad = (n) => String(n).padStart(2, "0");

  const aurora = () => '<div class="aurora" aria-hidden="true"><i></i><i></i><i></i><i></i></div>';

  /* ---------- Static bits ---------- */
  function paintStatic() {
    const pm = $("#preMark"); if (pm) pm.innerHTML = MARK;
    const pw = $("#preWord"); if (pw) pw.innerHTML = WORDMARK;
    $$(".tab-ico").forEach((el) => el.insertAdjacentHTML("afterbegin", icon(el.dataset.i)));
    $('[data-act="open-menu"]').innerHTML = icon("menu");
    $$(".logo").forEach((l) => (l.innerHTML = `${MARK}${WORDMARK}`));
    $("#btnSearch").innerHTML = icon("search");
    $("#btnAccount").innerHTML = icon("user");
    $("#btnWish").insertAdjacentHTML("afterbegin", icon("heart"));
    $("#btnCart").insertAdjacentHTML("afterbegin", icon("bag"));
    $("#floatWa").innerHTML = icon("whatsapp");
    $("#floatWa").href = waLink();
    $(".float-chat").innerHTML = icon("chat");
    $(".chat-head .icon-btn").innerHTML = icon("close");
    $(".chat-send").innerHTML = icon("send");
    $("#search .s-ico").innerHTML = icon("search");
    $('#search [data-act="close-all"]').innerHTML = icon("close");
    $("#curtainMark").innerHTML = MARK;

    const items = [
      ["Free store pickup in", "Lagos and London"],
      ["Order online,", "pick up today"],
      ["Shop in", "Naira or Pounds"],
      ["Wholesale from", "12 pieces"],
      ["Free delivery over", "₦250,000 or £120"],
    ];
    const one = items.map(([a, b]) => `<span>${a} <b>${b}</b>${icon("sparkle", "star")}</span>`).join("");
    $("#announce .marquee-track").innerHTML = one + one;

    $("#searchChips").innerHTML = `<small>Popular</small>` + ["Solar", "Phones", "Wigs", "Perfume", "Kitchen", "Loafers", "Wholesale"].map((t) => `<button class="chip" data-act="search-chip" data-q="${t}">${t}</button>`).join("");
  }

  /* ---------- Currency ---------- */
  function renderCurrency(target) {
    target.innerHTML = `<span class="pill"></span>` + ["NGN", "GBP"].map((c) =>
      `<button data-act="set-cur" data-cur="${c}" class="${S.cur === c ? "on" : ""}" aria-pressed="${S.cur === c}">${FLAGS[c]}<span>${c === "NGN" ? "₦" : "£"}</span><span class="cur-code">${c}</span></button>`).join("");
    placePill(target);
  }
  function placePill(target) {
    const on = $("button.on", target), pill = $(".pill", target);
    if (!on || !pill) return;
    requestAnimationFrame(() => { pill.style.width = on.offsetWidth + "px"; pill.style.transform = `translateX(${on.offsetLeft - 4}px)`; });
  }
  function setCurrency(c) {
    if (S.cur === c) return;
    S.cur = c; save("cur");
    $$(".currency").forEach((el) => { $$("button", el).forEach((b) => { b.classList.toggle("on", b.dataset.cur === c); b.setAttribute("aria-pressed", b.dataset.cur === c); }); placePill(el); });
    CO.delivery = null;
    render(true);
    renderCart();
    toast(`Prices now shown in ${c === "NGN" ? "Naira" : "Pounds"}`, "globe");
  }

  /* ---------- Badges ---------- */
  function updateCounts(bump) {
    const c = cartCount(), w = S.wish.length;
    $$('[data-count="cart"]').forEach((b) => { b.textContent = c; b.classList.toggle("on", c > 0); if (bump) { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); } });
    $$('[data-count="wish"]').forEach((b) => { b.textContent = w; b.classList.toggle("on", w > 0); });
  }

  /* ---------- Product card ---------- */
  function badges(p, full = true) {
    const out = [];
    out.push(p.status === "preorder"
      ? `<span class="b b-pre">${icon("clock")} Preorder</span>`
      : `<span class="b b-ok">${icon("check")} Available</span>`);
    if (full && p.note) out.push(`<span class="b b-note">${esc(p.note)}</span>`);
    if (p.was) out.push(`<span class="b b-sale">Deal</span>`);
    else if (p.type === "Wholesale") out.push(`<span class="b b-whole">Wholesale</span>`);
    else if (p.featured) out.push(`<span class="b b-feat">Featured</span>`);
    else if (p.isNew) out.push(`<span class="b b-new">New</span>`);
    return out.join("");
  }
  function priceHTML(p) {
    return `${fmt(priceOf(p))}${p.type === "Wholesale" ? " <small>each</small>" : ""}${p.was ? `<s>${fmt(wasOf(p))}</s>` : ""}`;
  }
  function card(p) {
    const wished = S.wish.includes(p.id);
    return `<article class="card" data-reveal>
      <div class="card-media">
        <a class="card-link" href="#product-${p.id}" aria-label="${esc(p.name)}"></a>
        <img src="${p.images[0]}" alt="${esc(p.name)}" loading="lazy" />
        ${p.images[1] ? `<img class="alt" src="${p.images[1]}" alt="" loading="lazy" />` : ""}
        <div class="badges">${badges(p)}</div>
        <button class="wish ${wished ? "on" : ""}" data-act="wish" data-id="${p.id}" aria-label="Save ${esc(p.name)} to wishlist" aria-pressed="${wished}">${icon("heart")}</button>
        <button class="quick" data-act="quick-add" data-id="${p.id}">${icon("bag")} Quick add</button>
      </div>
      <div class="card-body">
        <span class="card-cat">${catShort(p.cat)}${p.audience ? " · " + esc(p.audience) : ""}</span>
        <h3 class="card-name"><a href="#product-${p.id}">${esc(p.name)}</a></h3>
        <div class="price">${priceHTML(p)}</div>
        <a class="go-btn" href="#product-${p.id}" aria-label="View ${esc(p.name)}">${icon("arrowR")}</a>
      </div>
    </article>`;
  }

  /* ---------- Hero slides ---------- */
  const SLIDES = [
    { img: "assets/img/founder.jpg", pos: "50% 16%", pill: "Chicrestempire · Premium imports",
      t: ["Solar and gadgets.", "Home and kitchen.", "Fashion and beauty.", "Hair and fragrance."], hv: "All in one empire.",
      p: "Premium products for your home, your wardrobe and your family. Checked by hand and delivered across Nigeria and the UK. Retail for you, wholesale for your shop.",
      a: ["shield", "Checked by hand", "Before anything ships"], b: ["globe", "Lagos and London", "Pay in Naira or Pounds"] },
    { img: "assets/img/patent-chain-loafer.jpg", pos: "50% 55%", pill: "New season shoes",
      t: ["Polished loafers.", "Gold chain details.", "Soles that last."], hv: "Made for long days.",
      p: "Patent shine, gold chain details and lug soles made for long workdays and late dinners.",
      a: ["sparkle", "Patent Chain Loafer", "Sizes 36 to 41"], b: ["truck", "Free pickup", "Ready in 24 hours"] },
    { img: "assets/img/glow-step-sneakers.jpg", pos: "50% 50%", pill: "Kids and baby",
      t: ["Little feet.", "Big glow.", "Soft first steps."], hv: "Kids and baby, sorted.",
      p: "Light up sneakers and soft first walkers that turn every single step into an adventure.",
      a: ["bolt", "Seven colour LED soles", "Lights up with each step"], b: ["crown", "Wholesale ready", "From 12 pieces"] },
  ];

  function catTile(c) {
    const n = catCount(c.id);
    return `<a class="ctile" href="#shop-${c.id}" style="--tint:${c.tint || "#EFE9E6"}" data-reveal data-tilt>
      <span class="ct-ico">${icon(c.icon || "catBox")}</span>
      <span class="ct-name">${esc(c.name)}</span>
      <span class="ct-sub">${esc(c.label || "")}</span>
      <span class="ct-count">${n ? n + (n > 1 ? " products" : " product") : "New stock soon"}${icon("arrowR")}</span>
    </a>`;
  }

  /* ---------- Views ---------- */
  function viewHome() {
    const feat = PRODUCTS.filter((p) => p.featured).slice(0, 8);
    const fresh = PRODUCTS.filter((p) => p.isNew).concat(PRODUCTS.filter((p) => !p.isNew)).slice(0, 8);
    const deal = P("chester-lug-loafer");
    return `
    <section class="hero">
      <div class="wrap">
        <div class="hero-stage" id="heroStage">
          ${aurora()}
          ${SLIDES.map((s, i) => `
          <div class="slide ${i === 0 ? "active" : ""}" data-i="${i}">
            <div class="slide-copy">
              <span class="slide-pill"><i></i>${s.pill}</span>
              <h1 class="slide-h"><span class="type-line"><span class="tw" data-words='${JSON.stringify(s.t)}'>${s.t[0]}</span><i class="caret" aria-hidden="true"></i></span><span class="serif grad">${s.hv}</span></h1>
              <p>${s.p}</p>
              <div class="slide-ctas">
                <a href="#shop" class="btn btn-arrow magnetic">Shop now <span class="arr">${icon("arrowR")}</span></a>
                <a href="#about" class="text-link">See our story</a>
              </div>
            </div>
            <div class="slide-media">
              <img src="${s.img}" alt="" style="object-position:${s.pos}" ${i ? 'loading="lazy"' : ""} />
              <span class="float-chip chip-a"><span class="chip-ico">${icon(s.a[0])}</span><span>${s.a[1]}<small>${s.a[2]}</small></span></span>
              <span class="float-chip chip-b"><span class="chip-ico">${icon(s.b[0])}</span><span>${s.b[1]}<small>${s.b[2]}</small></span></span>
            </div>
          </div>`).join("")}
          <div class="hero-dots">${SLIDES.map((_, i) => `<button data-act="slide" data-i="${i}" class="${i === 0 ? "on" : ""}" aria-label="Slide ${i + 1}"><i></i></button>`).join("")}</div>
          <div class="hero-count num"><b id="heroNum">01</b> / ${pad(SLIDES.length)}</div>
        </div>
        <div class="perks" data-reveal>
          ${[["shop", "Free store pickup", "Lagos and London"], ["returns", "Easy returns", "Within 7 days"], ["shield", "Quality checked", "Every item, every time"], ["headset", "Real support", "Chat with a person"]]
            .map(([i, t, s]) => `<div class="perk"><span class="p-ico">${icon(i)}</span><span><strong>${t}</strong><small>${s}</small></span></div>`).join("")}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="sec-head">
          <div><span class="eyebrow">Shop by category</span><h2 class="h-lg" data-split>Find exactly <span class="serif">what you need</span></h2></div>
          <a href="#shop" class="link-arrow">View all products ${icon("arrowR")}</a>
        </div>
        <div class="ctiles">${CATEGORIES.map(catTile).join("")}</div>
      </div>
    </section>

    <section class="statement">
      ${aurora()}
      <div class="wrap statement-in">
        <span class="eyebrow">How it works</span>
        <h2 class="h-xl" data-fill>Choose what you love. <span class="serif">We handle the rest.</span></h2>
        <p data-fill>Every item is checked by hand, packed with care and delivered to your door in Nigeria or the UK. No guesswork and no stress, just good things that arrive ready to use.</p>
        <div class="statement-steps">
          ${[["search", "Pick what you love", "Browse 16 categories"], ["shield", "We check it by hand", "Quality checked before it ships"], ["truck", "Delivered or collected", "Lagos, London or your door"]].map(([i, t, s]) => `<div class="st-step" data-reveal><span class="st-ico">${icon(i)}</span><strong>${t}</strong><small>${s}</small></div>`).join("")}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="sec-head">
          <div><span class="eyebrow">Trending now</span><h2 class="h-lg" data-split>Products our <span class="serif">customers love</span></h2></div>
          <a href="#shop" class="link-arrow">View all products ${icon("arrowR")}</a>
        </div>
        <div class="grid">${feat.map(card).join("")}</div>
      </div>
    </section>

    <div class="band" aria-hidden="true"><div class="marquee"><div class="marquee-track">
      ${(() => { const one = ["Checked by hand", '<span class="serif">Lagos</span>', "Retail and wholesale", '<span class="serif">London</span>', "Solar to skincare"].map((t) => `<span>${t}${icon("sparkle", "star")}</span>`).join(""); return one + one; })()}
    </div></div></div>

    <section class="section">
      <div class="wrap">
        <div class="deal" data-clip>
          <div class="deal-copy">
            <span class="eyebrow">Deal of the day</span>
            <h2 class="h-lg" data-split>Grab it before <span class="serif">it is gone</span></h2>
            <p class="lede">Our Made in Brazil lug sole loafer at its lowest price this season. Limited pairs, and the price resets at midnight.</p>
            <div><a href="#product-${deal.id}" class="btn magnetic">Shop the deal ${icon("arrowUR")}</a></div>
          </div>
          <div class="deal-card">
            <div class="dm"><img src="${deal.images[0]}" alt="${esc(deal.name)}" loading="lazy" data-parallax /></div>
            <div class="dc">
              <span class="b b-sale" style="align-self:flex-start">Save ${Math.round((1 - deal.ngn / deal.was.ngn) * 100)}%</span>
              <h3>${esc(deal.name)}</h3>
              <span class="muted" style="font-size:14px;margin-top:-8px">Women · Made in Brazil</span>
              <div class="deal-price">${fmt(priceOf(deal))}<s>${fmt(wasOf(deal))}</s></div>
              <div style="display:grid;gap:8px"><small class="muted">Only <b style="color:var(--coral)">${deal.stock} pairs</b> left</small><div class="stockbar"><i data-w="${Math.round((deal.stock / 30) * 100)}"></i></div></div>
              <div class="countdown num" id="countdown">
                <div><b data-cd="h">00</b><small>Hrs</small></div><div><b data-cd="m">00</b><small>Mins</small></div><div><b data-cd="s">00</b><small>Secs</small></div>
              </div>
              <button class="btn btn-ink btn-sm" data-act="quick-add" data-id="${deal.id}">${icon("bag")} Add to cart</button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section-tight">
      <div class="wrap">
        <div class="promo" data-clip>${aurora()}
          <div class="promo-media"><img src="assets/img/founder.jpg" alt="The founder of Chicrestempire" loading="lazy" data-parallax /></div>
          <div class="promo-copy">
            <span class="eyebrow">Wholesale with Chicrestempire</span>
            <h2 class="h-lg" data-split>Stock your shop with <span class="serif">pieces that sell</span></h2>
            <p>Shop owners and resellers get direct prices on solar, electronics, fashion, beauty and more. Packed in cartons and ready for your shelf.</p>
            <ul class="promo-list">
              <li>${icon("check")} Bulk prices from 12 pieces</li>
              <li>${icon("check")} Mixed styles and sizes per carton</li>
              <li>${icon("check")} Preorders ship within 10 days</li>
            </ul>
            <div class="slide-ctas">
              <a href="#shop-wholesale" class="btn btn-arrow magnetic">See wholesale prices <span class="arr">${icon("arrowR")}</span></a>
              <a href="${waLink("Hello Chicrestempire, I would like to order wholesale.")}" target="_blank" rel="noopener" class="btn btn-ghost" style="color:#fff">Talk to our team</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="sec-head">
          <div><span class="eyebrow">New arrivals</span><h2 class="h-lg" data-split>Fresh from <span class="serif">the boxes</span></h2></div>
          <div class="rail-nav"><button data-act="rail" data-dir="-1" aria-label="Scroll back">${icon("arrowL")}</button><button data-act="rail" data-dir="1" aria-label="Scroll forward">${icon("arrowR")}</button></div>
        </div>
        <div class="rail" id="rail" data-lenis-prevent-wheel>${fresh.map(card).join("")}</div>
      </div>
    </section>

    <section class="section" style="padding-top:0">
      <div class="wrap">
        <div class="sec-head center">
          <div><span class="eyebrow">Why customers trust us</span><h2 class="h-lg" data-split>Built on quality, value <span class="serif">and trust</span></h2>
          <p class="lede">Every product is handpicked and quality checked so you get real value for your money, every single time.</p></div>
        </div>
        <div class="trust">
          ${[["shield", "Verified quality from source", "Products come straight from trusted makers and are inspected in person before they reach your hands."],
             ["headset", "Real support, real people", "Our team helps with sizes, order tracking and recommendations so you shop with confidence."],
             ["truck", "Delivery in Nigeria and the UK", "Tracked delivery to every Nigerian state and across the UK, or free pickup in Lagos and London."],
             ["tag", "Fair prices in your currency", "Shop in Naira or Pounds with clear prices and no surprises at checkout."]]
            .map(([i, t, d]) => `<div class="trust-item" data-reveal><span class="t-ico">${icon(i)}</span><h3>${t}</h3><p>${d}</p></div>`).join("")}
        </div>
      </div>
    </section>

    <section class="section-tight" style="padding-top:0">
      <div class="wrap">
        <div class="cta" data-clip>
          ${aurora()}
          <span class="eyebrow">Shop with Chicrestempire</span>
          <h2 class="h-lg" data-split>Premium pieces at prices <span class="serif">that make sense</span></h2>
          <div class="slide-ctas" style="justify-content:center">
            <a href="#shop" class="btn btn-arrow magnetic">Shop now <span class="arr">${icon("arrowR")}</span></a>
            <a href="${waLink()}" target="_blank" rel="noopener" class="btn btn-ghost" style="color:#fff">${icon("whatsapp")} Chat on WhatsApp</a>
          </div>
        </div>
      </div>
    </section>`;
  }

  /* Shop */
  const F = { cat: "all", avail: "all", type: "all", max: null, sort: "popular", shown: 12 };
  function filtered() {
    let list = PRODUCTS.filter((p) =>
      (F.cat === "all" || p.cat === F.cat) &&
      (F.avail === "all" || p.status === F.avail) &&
      (F.type === "all" || p.type === F.type) &&
      (F.max == null || priceOf(p) <= F.max));
    const idx = (p) => PRODUCTS.indexOf(p);
    const by = {
      popular: (a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || idx(a) - idx(b),
      newest: (a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || idx(a) - idx(b),
      low: (a, b) => priceOf(a) - priceOf(b),
      high: (a, b) => priceOf(b) - priceOf(a),
    };
    return list.sort(by[F.sort]);
  }
  const maxPrice = () => Math.max(...PRODUCTS.map((p) => priceOf(p)));
  const activeFilters = () => (F.avail !== "all") + (F.type !== "all") + (F.max != null);

  function viewShop(param) {
    F.cat = "all"; F.type = "all"; F.shown = 12;
    if (param === "wholesale") F.type = "Wholesale";
    else if (param && catOf(param)) F.cat = param;
    const title = F.type === "Wholesale" ? "Wholesale" : F.cat === "all" ? "All products" : catName(F.cat);
    return `
    <div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="#home">Home</a>${icon("chevR")}<a href="#shop">Shop</a>${title !== "All products" ? `${icon("chevR")}<b>${title}</b>` : ""}</nav>
      <div class="shop-top">
        ${F.cat !== "all" ? (() => { const c = catOf(F.cat); return `<div class="cat-banner" style="--tint:${c.tint || "#EFE9E6"}"><span class="ct-ico">${icon(c.icon || "catBox")}</span><div><span class="eyebrow">Category</span><h1 data-split>${esc(c.name)}</h1><p class="muted">${esc(c.label || "")}</p></div></div>`; })() : `<div style="display:grid;gap:10px"><span class="eyebrow">Collection view</span><h1 data-split>${title}</h1></div>`}
        <div class="shop-tools">
          <button class="btn-filter" data-act="open-filters">${icon("filter")} Filters and sort <span class="cnt" id="fCnt" ${activeFilters() ? "" : "hidden"}>${activeFilters()}</span></button>
          <label class="select"><span class="sr" hidden>Sort by</span>
            <select id="sortSel" aria-label="Sort by">
              ${[["popular", "Most popular"], ["newest", "Newest"], ["low", "Price, low to high"], ["high", "Price, high to low"]].map(([v, t]) => `<option value="${v}" ${F.sort === v ? "selected" : ""}>${t}</option>`).join("")}
            </select>${icon("chevD")}
          </label>
        </div>
      </div>
      <div class="cat-chips" role="tablist">
        <a class="chip ${F.cat === "all" && F.type === "all" ? "on" : ""}" href="#shop">All</a>
        ${CATEGORIES.map((c) => `<a class="chip ${F.cat === c.id ? "on" : ""}" href="#shop-${c.id}">${esc(c.short || c.name)}</a>`).join("")}
        <a class="chip ${F.type === "Wholesale" && F.cat === "all" ? "on" : ""}" href="#shop-wholesale">${icon("crown")} Wholesale</a>
      </div>
      <p class="showing" id="showing"></p>
      <div class="grid" id="shopGrid" style="margin-top:18px"></div>
      <div class="loadmore" id="loadmore"></div>
    </div>`;
  }
  function paintShopGrid(animate) {
    const list = filtered();
    const grid = $("#shopGrid"); if (!grid) return;
    const shown = list.slice(0, F.shown);
    const emptyCat = F.cat !== "all" && !catCount(F.cat);
    grid.innerHTML = shown.length ? shown.map(card).join("") : emptyCat ?
      `<div class="empty" style="grid-column:1/-1"><span class="e-ico">${icon((catOf(F.cat) || {}).icon || "catBox")}</span><h3>New stock is on its way</h3><p>We are restocking ${catName(F.cat)}. Tell us what you are looking for and we will source it for you.</p><a class="btn btn-sm" href="${waLink("Hello Chicrestempire, I am looking for something in " + (catOf(F.cat) || {}).name + ".")}" target="_blank" rel="noopener">${icon("whatsapp")} Ask on WhatsApp</a></div>` :
      `<div class="empty" style="grid-column:1/-1"><span class="e-ico">${icon("search")}</span><h3>Nothing matches those filters</h3><p>Try a different category or clear the filters to see everything.</p><button class="btn btn-sm" data-act="clear-filters">Clear filters</button></div>`;
    $("#showing").innerHTML = `Showing <b>${shown.length}</b> of <b>${list.length}</b> products`;
    const lm = $("#loadmore");
    lm.innerHTML = list.length > F.shown ? `<div class="bar"><i style="width:${(F.shown / list.length) * 100}%"></i></div><small class="muted">You have seen ${F.shown} of ${list.length}</small><button class="btn btn-ghost btn-sm" data-act="load-more">Load more</button>` : "";
    const cnt = $("#fCnt"); if (cnt) { cnt.textContent = activeFilters(); cnt.hidden = !activeFilters(); }
    if (animate && anim) G.from($$(".card", grid), { y: 30, opacity: 0, duration: .7, stagger: .05, ease: "expo.out", clearProps: "all" });
    else revealNow($$(".card", grid));
  }
  function renderFilters() {
    const mx = maxPrice();
    const val = F.max ?? mx;
    $("#filterDrawer").innerHTML = `
      <div class="d-head"><h3>Filters and sort</h3><button class="icon-btn" data-act="close-all" aria-label="Close">${icon("close")}</button></div>
      <div class="d-body" data-lenis-prevent>
        <div class="f-group"><h4>Category</h4><div class="f-chips">
          ${[["all", "All"], ...CATEGORIES.map((c) => [c.id, esc(c.short || c.name)])].map(([v, t]) => `<button class="chip ${F.cat === v ? "on" : ""}" data-act="f" data-k="cat" data-v="${v}">${t}</button>`).join("")}
        </div></div>
        <div class="f-group"><h4>Availability</h4><div class="f-chips">
          ${[["all", "All"], ["available", "Available now"], ["preorder", "Preorder"]].map(([v, t]) => `<button class="chip ${F.avail === v ? "on" : ""}" data-act="f" data-k="avail" data-v="${v}">${t}</button>`).join("")}
        </div></div>
        <div class="f-group"><h4>Buying as</h4><div class="f-chips">
          ${[["all", "Everyone"], ["Retail", "Retail"], ["Wholesale", "Wholesale"]].map(([v, t]) => `<button class="chip ${F.type === v ? "on" : ""}" data-act="f" data-k="type" data-v="${v}">${t}</button>`).join("")}
        </div></div>
        <div class="f-group"><h4>Maximum price</h4><div class="range">
          <input type="range" id="priceRange" min="0" max="${mx}" step="${S.cur === "NGN" ? 1000 : 1}" value="${val}" />
          <div class="row"><span>${fmt(0)}</span><b id="priceVal" class="num" style="color:var(--ink)">${fmt(val)}</b></div>
        </div></div>
        <div class="f-group" style="border:0"><h4>Sort by</h4><div class="f-chips">
          ${[["popular", "Most popular"], ["newest", "Newest"], ["low", "Price, low to high"], ["high", "Price, high to low"]].map(([v, t]) => `<button class="chip ${F.sort === v ? "on" : ""}" data-act="f" data-k="sort" data-v="${v}">${t}</button>`).join("")}
        </div></div>
      </div>
      <div class="d-foot" style="grid-template-columns:1fr 1.4fr">
        <button class="btn btn-ghost" data-act="clear-filters">Clear all</button>
        <button class="btn" data-act="close-all">Show ${filtered().length} products</button>
      </div>`;
  }

  /* Product */
  const PD = { size: null, qty: 1, img: 0 };
  function stars(n, cls = "") {
    return `<span class="stars ${cls}">${[1, 2, 3, 4, 5].map((i) => icon("star", i <= Math.round(n) ? "f" : "")).join("")}</span>`;
  }
  function viewProduct(id) {
    const p = P(id);
    if (!p) return viewNotFound();
    PD.size = p.sizes.length === 1 ? p.sizes[0] : null; PD.qty = p.min; PD.img = 0;
    const reviews = S.reviews[p.id] || [];
    const avg = reviews.length ? reviews.reduce((a, r) => a + r.stars, 0) / reviews.length : 0;
    const wished = S.wish.includes(p.id);
    const also = PRODUCTS.filter((x) => x.cat === p.cat && x.id !== p.id).concat(PRODUCTS.filter((x) => x.cat !== p.cat && x.featured)).slice(0, 4);
    const other = S.cur === "NGN" ? fmt(p.gbp, "GBP") : fmt(p.ngn, "NGN");
    return `
    <div class="wrap">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="#home">Home</a>${icon("chevR")}<a href="#shop">Shop</a>${icon("chevR")}<a href="#shop-${p.cat}">${catName(p.cat)}</a>${icon("chevR")}<b>${esc(p.name)}</b></nav>
      <div class="pdp">
        <div class="gallery">
          <div class="g-main" id="gMain"><img src="${p.images[0]}" alt="${esc(p.name)}" id="gImg" /><div class="badges">${badges(p, false)}</div></div>
          ${p.images.length > 1 ? `<div class="g-thumbs">${p.images.map((src, i) => `<button class="${i === 0 ? "on" : ""}" data-act="thumb" data-i="${i}" data-src="${src}" aria-label="Image ${i + 1}"><img src="${src}" alt="" /></button>`).join("")}</div>` : ""}
        </div>
        <div class="info">
          <div class="info-top"><a href="#shop-${p.cat}">${catName(p.cat)}${p.type === "Wholesale" ? " · Wholesale" : ""}</a>
            <button class="wish ${wished ? "on" : ""}" data-act="wish" data-id="${p.id}" aria-label="Save to wishlist" aria-pressed="${wished}">${icon("heart")}</button></div>
          <h1 data-split>${esc(p.name)}</h1>
          <div class="badges-row">${badges(p, false)}${p.note ? `<span class="b b-note" style="box-shadow:inset 0 0 0 1px var(--line)">${esc(p.note)}</span>` : ""}</div>
          <div class="rating">${stars(avg)} <span class="num">${reviews.length ? `${avg.toFixed(1)} from ${reviews.length} review${reviews.length > 1 ? "s" : ""}` : "No reviews yet"}</span></div>
          <div class="big-price">${fmt(priceOf(p))}${p.type === "Wholesale" ? " <small>each</small>" : ""}${p.was ? `<s>${fmt(wasOf(p))}</s>` : ""}</div>
          <div class="alt-price">${other} when you shop in ${S.cur === "NGN" ? "Pounds" : "Naira"}</div>
          <p class="desc">${esc(p.desc)}</p>
          ${p.sizes.length > 1 ? `
          <div style="display:grid;gap:12px">
            <div class="opt-label">${esc(p.optionLabel || (p.sizes.every((s) => /^\d/.test(s)) ? "Size (EU)" : "Option"))} <span id="sizeNote">Choose one</span></div>
            <div class="sizes" id="sizes">${p.sizes.map((s) => `<button class="size" data-act="size" data-s="${s}">${s}</button>`).join("")}</div>
          </div>` : ""}
          <div style="display:grid;gap:12px">
            <div class="opt-label">Quantity</div>
            <div class="qty-row">
              <div class="qty lg"><button data-act="pd-qty" data-d="-1" aria-label="Decrease">${icon("minus")}</button><input id="pdQty" class="num" type="number" inputmode="numeric" min="${p.min}" value="${p.min}" aria-label="Quantity" /><button data-act="pd-qty" data-d="1" aria-label="Increase">${icon("plus")}</button></div>
              <div class="stock-notes">
                ${p.min > 1 ? `<span>${icon("box")} Minimum order: ${p.min} ${unitOf(p)}</span>` : ""}
                <span class="${p.stock < 10 ? "low" : ""}">${icon("check")} ${p.stock < 10 ? `Only ${p.stock} left` : `${p.stock} in stock`}</span>
              </div>
            </div>
          </div>
          <div class="buy">
            <button class="btn btn-ink" data-act="pd-add" data-id="${p.id}">${icon("bag")} Add to cart</button>
            <button class="btn" data-act="pd-buy" data-id="${p.id}">Buy now</button>
          </div>
          <div class="assure">
            <span>${icon("shop")} Free store pickup in Lagos and London</span>
            <span>${icon("shield")} Secure payment and buyer protection</span>
            <span>${icon("barcode")} SKU: ${sku(p)}</span>
          </div>
        </div>
      </div>

      <div class="tabs" id="tabs">
        <div class="tab-btns"><button class="on" data-act="tab" data-t="0">Details</button><button data-act="tab" data-t="1">Delivery and returns</button><button data-act="tab" data-t="2">Reviews (${reviews.length})</button><i class="ink"></i></div>
        <div class="tab-panel" data-panel="0"><p>${esc(p.desc)}</p><ul>${p.details.map((d) => `<li>${icon("check")} ${esc(d)}</li>`).join("")}</ul></div>
        <div class="tab-panel" data-panel="1" hidden>
          <ul>
            <li>${icon("shop")} Free pickup from Lekki Phase 1, Lagos or Peckham, London. Ready in 24 hours.</li>
            <li>${icon("truck")} Lagos delivery in 1 to 2 working days. Nationwide in 3 to 5 working days.</li>
            <li>${icon("globe")} UK Tracked 48 or next day express when you shop in Pounds.</li>
            <li>${icon("returns")} Unworn items can be returned within 7 days. Wholesale orders are final.</li>
          </ul>
        </div>
        <div class="tab-panel" data-panel="2" hidden>
          ${reviews.length ? reviews.map((r) => `<div class="review"><div class="rating">${stars(r.stars)}</div><strong>${esc(r.name)}</strong><p style="margin:0">${esc(r.text)}</p></div>`).join("") : `<p class="muted">No reviews yet. Bought this piece? Tell other shoppers how it fits.</p>`}
          <form class="review-form" id="reviewForm" data-id="${p.id}">
            <strong>Write a review</strong>
            <div class="star-pick" id="starPick">${[1, 2, 3, 4, 5].map((i) => `<button type="button" data-act="star" data-n="${i}" aria-label="${i} stars">${icon("star")}</button>`).join("")}</div>
            <div class="form-grid">
              <div class="field"><label for="rvName">Your name</label><input class="input" id="rvName" required /></div>
              <div class="field full"><label for="rvText">Your review</label><textarea id="rvText" required></textarea></div>
            </div>
            <div><button class="btn btn-sm">Post review</button></div>
          </form>
        </div>
      </div>

      <section class="section">
        <div class="sec-head center"><div><h2 class="h-lg" data-split>You may <span class="serif">also like</span></h2><p class="lede">Curated picks based on this product</p></div></div>
        <div class="grid">${also.map(card).join("")}</div>
      </section>
    </div>`;
  }

  /* Cart page */
  function lineHTML(l, i) {
    const p = P(l.id); if (!p) return "";
    return `<div class="line" data-reveal-line>
      <img src="${p.images[0]}" alt="" />
      <div class="line-info"><strong>${esc(p.name)}</strong><small>${l.size !== "One size" && l.size !== "Mixed sizes" ? "Size " + l.size : l.size}${p.min > 1 ? ` · min ${p.min}` : ""}</small><span class="price">${fmt(priceOf(p))}</span></div>
      <div class="line-side">
        <button class="rm" data-act="rm" data-i="${i}" aria-label="Remove ${esc(p.name)}">${icon("trash")}</button>
        <div class="qty"><button data-act="line-qty" data-i="${i}" data-d="-1" aria-label="Decrease">${icon("minus")}</button><span class="num">${l.qty}</span><button data-act="line-qty" data-i="${i}" data-d="1" aria-label="Increase">${icon("plus")}</button></div>
      </div>
    </div>`;
  }
  function shipMeter() {
    const goal = FREE_SHIP[S.cur], t = cartTotal(), left = Math.max(0, goal - t);
    return `<div class="ship-meter"><span>${left > 0 ? `You are <b>${fmt(left)}</b> away from free delivery` : `${icon("check", "", 16)} You have unlocked <b>free delivery</b>`}</span><div class="bar"><i style="width:${Math.min(100, (t / goal) * 100)}%"></i></div></div>`;
  }
  function emptyCart() {
    return `<div class="empty"><span class="e-ico">${icon("bag")}</span><h3>Your cart is empty</h3><p>Find something you love and it will wait for you here.</p><a href="#shop" class="btn btn-sm" data-act="close-all">Start shopping</a></div>`;
  }
  function renderCart() {
    const d = $("#cartDrawer");
    d.innerHTML = `
      <div class="d-head"><h3>Shopping cart <span class="muted num">(${cartCount()})</span></h3><button class="icon-btn" data-act="close-all" aria-label="Close cart">${icon("close")}</button></div>
      <div class="d-body" data-lenis-prevent>${S.cart.length ? S.cart.map(lineHTML).join("") : emptyCart()}</div>
      ${S.cart.length ? `<div class="d-foot">
        ${shipMeter()}
        <div class="subtotal"><span>Subtotal</span><strong>${fmt(cartTotal())}</strong></div>
        <p class="note" style="margin:0">Delivery is calculated at checkout</p>
        <a href="#checkout" class="btn btn-block" data-act="close-all">Proceed to checkout ${icon("arrowR")}</a>
        <a href="#cart" class="btn btn-ghost btn-block" data-act="close-all">View cart</a>
      </div>` : ""}`;
    updateCounts();
    if (route.name === "cart") { const v = $("#view"); v.innerHTML = viewCart(); }
  }
  function viewCart() {
    return `<div class="wrap">
      <nav class="crumbs"><a href="#home">Home</a>${icon("chevR")}<b>Cart</b></nav>
      <div class="co">
        <div><h1 data-split>Your cart</h1>${S.cart.length ? S.cart.map(lineHTML).join("") : emptyCart()}</div>
        ${S.cart.length ? `<aside class="summary">
          <h3>Order summary</h3>
          <div class="sum-rows"><div><span>Items</span><span class="num">${cartCount()}</span></div><div><span>Subtotal</span><span class="num">${fmt(cartTotal())}</span></div><div><span>Delivery</span><span>Next step</span></div></div>
          <div class="sum-total"><span>Total</span><strong>${fmt(cartTotal())}</strong></div>
          <a href="#checkout" class="btn btn-saffron btn-block">Proceed to checkout ${icon("arrowR")}</a>
          <span class="secure">${icon("lock")} Secure checkout in ${S.cur === "NGN" ? "Naira" : "Pounds"}</span>
        </aside>` : ""}
      </div></div>`;
  }

  /* Checkout */
  const CO = { step: 1, as: "guest", info: {}, delivery: null, pay: "card" };
  function viewCheckout() {
    if (!S.cart.length) return `<div class="wrap"><a href="#shop" class="back-link">${icon("arrowL")} Back to shop</a>${emptyCart()}</div>`;
    const ng = S.cur === "NGN";
    const del = DELIVERY[S.cur].find((d) => d.id === CO.delivery);
    const sub = cartTotal();
    const ship = del ? (del.price && sub >= FREE_SHIP[S.cur] ? 0 : del.price) : null;
    const i = CO.info;
    const stepNames = ["Details", "Delivery", "Payment"];
    let body = "";
    if (CO.step === 1) {
      body = `
      <div class="panel">
        <h2>Checkout as</h2>
        <div class="opt-cards">
          <button class="opt-card ${CO.as === "guest" ? "on" : ""}" data-act="co-as" data-v="guest"><span class="o-ico">${icon("user")}</span><span><strong>Guest checkout</strong><small>Quick checkout without creating an account</small></span><span class="radio">${icon("check")}</span></button>
          <button class="opt-card ${CO.as === "account" ? "on" : ""}" data-act="co-as" data-v="account"><span class="o-ico">${icon("crown")}</span><span><strong>Create account</strong><small>Save your details, track orders and reorder faster</small></span><span class="radio">${icon("check")}</span></button>
        </div>
      </div>
      <form class="panel" id="coForm" novalidate>
        <h2>Contact and address</h2>
        <div class="form-grid">
          <div class="field full"><label for="coName">Full name <i>*</i></label><input class="input" id="coName" required value="${esc(i.name || (S.user && S.user.name) || "")}" placeholder="Ada Okafor" autocomplete="name" /><span class="err-msg">Enter your full name</span></div>
          <div class="field full"><label for="coEmail">Email address <i>*</i></label><input class="input" id="coEmail" type="email" required value="${esc(i.email || (S.user && S.user.email) || "")}" placeholder="you@example.com" autocomplete="email" /><span class="err-msg">Enter a valid email address</span></div>
          <div class="field full"><label for="coPhone">Phone number <i>*</i></label>
            <div class="phone"><span class="code">${FLAGS[S.cur]} ${ng ? "+234" : "+44"}</span><input class="input" id="coPhone" type="tel" required inputmode="tel" value="${esc(i.phone || "")}" placeholder="${ng ? "803 123 4567" : "7700 900 123"}" autocomplete="tel-national" /></div>
            <span class="hint">${ng ? "Nigerian numbers for Naira orders." : "UK numbers for Pound orders."} We confirm every order on WhatsApp.</span><span class="err-msg">Enter a valid phone number</span></div>
          <div class="field full"><label for="coAddr">Street address <i>*</i></label><input class="input" id="coAddr" required value="${esc(i.addr || "")}" placeholder="House number and street name" autocomplete="street-address" /><span class="err-msg">Enter your street address</span></div>
          <div class="field full"><label for="coCountry">Country</label><input class="input" id="coCountry" readonly value="${ng ? "Nigeria" : "United Kingdom"}" />
            <span class="hint">${ng ? "Naira orders deliver within Nigeria. Switch to Pounds for UK delivery." : "Pound orders deliver within the UK. Switch to Naira for Nigerian delivery."}</span></div>
          <div class="field"><label for="coRegion">${ng ? "State" : "Region"} <i>*</i></label><select id="coRegion" required><option value="">Select ${ng ? "state" : "region"}</option>${(ng ? NG_STATES : UK_REGIONS).map((r) => `<option ${i.region === r ? "selected" : ""}>${r}</option>`).join("")}</select><span class="err-msg">Choose one</span></div>
          <div class="field"><label for="coCity">${ng ? "City or area" : "Town or city"} <i>*</i></label><input class="input" id="coCity" required value="${esc(i.city || "")}" placeholder="${ng ? "Lekki" : "Manchester"}" autocomplete="address-level2" /><span class="err-msg">Enter your city</span></div>
          ${!ng ? `<div class="field"><label for="coPost">Postcode <i>*</i></label><input class="input" id="coPost" required value="${esc(i.post || "")}" placeholder="SE15 4ST" autocomplete="postal-code" /><span class="err-msg">Enter your postcode</span></div>` : ""}
          ${CO.as === "account" ? `<div class="field ${ng ? "full" : ""}"><label for="coPass">Create password <i>*</i></label><input class="input" id="coPass" type="password" required minlength="6" autocomplete="new-password" placeholder="At least 6 characters" /><span class="err-msg">Use at least 6 characters</span></div>` : ""}
        </div>
        <button class="btn btn-block" style="height:56px">Continue to delivery ${icon("arrowR")}</button>
      </form>`;
    } else if (CO.step === 2) {
      body = `
      <div class="panel">
        <h2>Delivery method</h2>
        <div class="opt-cards">${DELIVERY[S.cur].map((d) => {
          const free = d.price && sub >= FREE_SHIP[S.cur];
          return `<button class="opt-card has-price ${CO.delivery === d.id ? "on" : ""}" data-act="co-del" data-v="${d.id}"><span class="o-ico">${icon(d.id === "pickup" ? "shop" : d.id === "express" ? "bolt" : "truck")}</span><span><strong>${d.name}</strong><small>${d.sub} · ${d.eta}</small></span><span class="o-price">${d.price === 0 || free ? "Free" : fmt(d.price)}</span><span class="radio">${icon("check")}</span></button>`;
        }).join("")}</div>
        <div class="field"><label for="coNote">Delivery note</label><textarea id="coNote" style="height:96px" placeholder="Gate code, landmark or best time to call">${esc(i.note || "")}</textarea></div>
        <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-ghost" data-act="co-step" data-v="1">${icon("arrowL")} Back</button><button class="btn" style="flex:1" data-act="co-next2" ${CO.delivery ? "" : "disabled"}>Continue to payment ${icon("arrowR")}</button></div>
      </div>`;
    } else {
      const pays = [
        ["card", "card", ng ? "Pay with card" : "Pay by card", ng ? "Visa, Mastercard and Verve through Paystack" : "Visa, Mastercard and Amex"],
        ["bank", "bank", "Bank transfer", "We send our account details to your email and WhatsApp"],
      ];
      if (CO.delivery === "pickup") pays.push(["pickup", "shop", "Pay at pickup", "Pay by card or transfer when you collect"]);
      body = `
      <div class="panel">
        <h2>Payment</h2>
        <div class="opt-cards">${pays.map(([v, ic, t, s]) => `<button class="opt-card ${CO.pay === v ? "on" : ""}" data-act="co-pay" data-v="${v}"><span class="o-ico">${icon(ic)}</span><span><strong>${t}</strong><small>${s}</small></span><span class="radio">${icon("check")}</span></button>`).join("")}</div>
        <div class="bank-box">
          <div><span>Deliver to</span><b style="text-align:right">${esc(i.name)}, ${esc(i.city)}</b></div>
          <div><span>Method</span><b>${del ? del.name : ""}</b></div>
          <div><span>Phone</span><b class="num">${ng ? "+234" : "+44"} ${esc(i.phone)}</b></div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-ghost" data-act="co-step" data-v="2">${icon("arrowL")} Back</button><button class="btn btn-saffron" style="flex:1" data-act="place">${icon("lock")} Place order · ${fmt(sub + (ship || 0))}</button></div>
        <p class="muted" style="margin:0;font-size:13.5px;text-align:center">Our team confirms every order on WhatsApp before it ships.</p>
      </div>`;
    }
    return `<div class="wrap">
      <a href="#cart" class="back-link">${icon("arrowL")} Back to cart</a>
      <div class="co">
        <div>
          <h1 data-split>Checkout</h1>
          <div class="steps">${stepNames.map((n, k) => `<div class="step ${k + 1 < CO.step ? "done" : k + 1 === CO.step ? "on" : ""}"><i></i>${k + 1}. ${n}</div>`).join("")}</div>
          <div style="display:grid;gap:18px" id="coBody">${body}</div>
        </div>
        <aside class="summary">${aurora()}
          <h3>Order summary</h3>
          <div style="display:grid;gap:14px">${S.cart.map((l) => { const p = P(l.id); return p ? `<div class="sum-line"><span class="q"><img src="${p.images[0]}" alt="" /><b>${l.qty}</b></span><span>${esc(p.name)}<small>${l.size}</small></span><span class="num">${fmt(priceOf(p) * l.qty)}</span></div>` : ""; }).join("")}</div>
          <div class="sum-rows"><div><span>Subtotal</span><span class="num">${fmt(sub)}</span></div><div><span>Delivery</span><span class="num">${ship == null ? "Choose next" : ship === 0 ? "Free" : fmt(ship)}</span></div></div>
          <div class="sum-total"><span>Total</span><strong>${fmt(sub + (ship || 0))}</strong></div>
          <span class="secure">${icon("lock")} Secure checkout. Prices in ${ng ? "Naira" : "Pounds"}.</span>
        </aside>
      </div></div>`;
  }
  function validateCO() {
    const form = $("#coForm"); let ok = true;
    $$(".field", form).forEach((f) => {
      const inp = $("input:not([readonly]), select", f); if (!inp || !inp.required) return;
      let good = inp.value.trim() !== "";
      if (inp.type === "email") good = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value.trim());
      if (inp.type === "tel") good = inp.value.replace(/\D/g, "").length >= 7;
      if (inp.type === "password") good = inp.value.length >= 6;
      f.classList.toggle("err", !good); if (!good) ok = false;
    });
    if (!ok) { const first = $(".field.err", form); first && first.scrollIntoView({ behavior: "smooth", block: "center" }); return false; }
    CO.info = { name: $("#coName").value.trim(), email: $("#coEmail").value.trim(), phone: $("#coPhone").value.trim(), addr: $("#coAddr").value.trim(), region: $("#coRegion").value, city: $("#coCity").value.trim(), post: $("#coPost") ? $("#coPost").value.trim() : "", note: CO.info.note || "" };
    if (CO.as === "account") { S.user = { name: CO.info.name, email: CO.info.email }; save("user"); }
    return true;
  }
  function placeOrder() {
    const del = DELIVERY[S.cur].find((d) => d.id === CO.delivery);
    const sub = cartTotal();
    const ship = del.price && sub >= FREE_SHIP[S.cur] ? 0 : del.price;
    const no = "CE" + Math.floor(100000 + Math.random() * 900000);
    const order = { no, date: new Date().toISOString(), cur: S.cur, items: S.cart.slice(), sub, ship, total: sub + ship, delivery: del.name, pickup: del.id === "pickup", pay: CO.pay, name: CO.info.name, email: CO.info.email, city: CO.info.city };
    S.orders.unshift(order); S.cart = []; save("orders", "cart");
    CO.step = 1; CO.delivery = null;
    renderCart();
    location.hash = "order-" + no;
  }
  function timeline(o) {
    const placed = new Date(o.date);
    const steps = [
      ["check", "Order placed", placed.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }), true],
      ["whatsapp", "Confirmed on WhatsApp", "Our team will message you shortly", false],
      ["box", "Packed and checked", "Every item inspected before it leaves", false],
      [o.pickup ? "shop" : "truck", o.pickup ? "Ready for pickup" : "On its way", o.delivery, false],
    ];
    return `<div class="timeline">${steps.map(([i, t, s, d]) => `<div class="tl ${d ? "done" : ""}"><span class="dot">${icon(i)}</span><span><strong>${t}</strong><small>${esc(s)}</small></span></div>`).join("")}</div>`;
  }
  function viewOrder(no) {
    const o = S.orders.find((x) => x.no === no);
    if (!o) return viewNotFound();
    return `<div class="wrap"><div class="confirm">
      <div class="tick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></div>
      <h1 class="h-lg" data-split>Thank you, <span class="serif">${esc(o.name.split(" ")[0])}</span></h1>
      <p class="lede" style="margin:0">Your order is in. We have sent a summary to ${esc(o.email)} and will confirm everything with you on WhatsApp.</p>
      <span class="ord num">${o.no}</span>
      <div class="panel" style="width:100%;text-align:left">
        <div class="sum-rows" style="border:0;padding:0;color:var(--ink)"><div><span class="muted">Items</span><span class="num">${o.items.reduce((n, l) => n + l.qty, 0)}</span></div><div><span class="muted">Delivery</span><span>${o.delivery}</span></div><div><span class="muted">Total</span><b class="num">${fmt(o.total, o.cur)}</b></div></div>
        ${timeline(o)}
      </div>
      <div class="slide-ctas" style="justify-content:center"><a href="#shop" class="btn">Continue shopping</a><a href="${waLink(`Hello Chicrestempire, I just placed order ${o.no}.`)}" target="_blank" rel="noopener" class="btn btn-ghost">${icon("whatsapp")} Message us</a></div>
    </div></div>`;
  }
  function viewTrack() {
    return `<section class="page-hero">${aurora()}${rings()}<div class="wrap"><span class="eyebrow">Order tracking</span><h1 class="h-lg" data-split>Where is <span class="serif">my order?</span></h1><p>Enter the order number from your confirmation email to see where it is.</p></div></section>
    <div class="wrap" style="max-width:720px;margin-top:-40px;position:relative">
      <form class="panel" id="trackForm">
        <div class="field"><label for="trNo">Order number</label><input class="input num" id="trNo" placeholder="CE123456" required value="${S.orders[0] ? S.orders[0].no : ""}" /></div>
        <button class="btn">${icon("search")} Track order</button>
        <div id="trackOut"></div>
      </form>
    </div>`;
  }

  /* Wishlist */
  function viewWishlist() {
    const list = S.wish.map(P).filter(Boolean);
    return `<div class="wrap">
      <nav class="crumbs"><a href="#home">Home</a>${icon("chevR")}<b>Wishlist</b></nav>
      <div class="sec-head"><div><span class="eyebrow">Saved for later</span><h1 class="h-lg" data-split>Your <span class="serif">wishlist</span></h1></div>${list.length ? `<span class="muted">${list.length} saved</span>` : ""}</div>
      ${list.length ? `<div class="grid">${list.map(card).join("")}</div>` : `<div class="empty"><span class="e-ico">${icon("heart")}</span><h3>Nothing saved yet</h3><p>Tap the heart on any product to keep it here for later.</p><a href="#shop" class="btn btn-sm">Browse products</a></div>`}
    </div>`;
  }

  /* Account */
  let authMode = 0;
  function viewAccount() {
    if (S.user) {
      return `<div class="wrap">
        <nav class="crumbs"><a href="#home">Home</a>${icon("chevR")}<b>Account</b></nav>
        <div class="sec-head"><div><span class="eyebrow">My account</span><h1 class="h-lg" data-split>Welcome back, <span class="serif">${esc(S.user.name.split(" ")[0])}</span></h1></div>
          <button class="btn btn-ghost btn-sm" data-act="logout">${icon("logout")} Sign out</button></div>
        <div class="acct">
          <div class="panel"><h2>Your orders</h2>
            ${S.orders.length ? S.orders.map((o) => `<div class="order-card"><div class="top"><span class="num">${o.no}</span><span class="num">${fmt(o.total, o.cur)}</span></div><small class="muted">${new Date(o.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })} · ${o.delivery}</small><div style="display:flex;justify-content:space-between;align-items:center"><span class="status-pill">Placed</span><a class="link-arrow" href="#order-${o.no}">View ${icon("arrowR")}</a></div></div>`).join("") : `<p class="muted" style="margin:0">No orders yet. When you place one it shows up here.</p><div><a href="#shop" class="btn btn-sm">Start shopping</a></div>`}
          </div>
          <div class="panel"><h2>Quick links</h2>
            <div class="menu-sub" style="margin:0;padding:0;border:0">
              <a href="#wishlist">${icon("heart")} Wishlist (${S.wish.length})</a>
              <a href="#track">${icon("truck")} Track an order</a>
              <a href="#shop-wholesale">${icon("crown")} Wholesale prices</a>
              <a href="#contact">${icon("headset")} Help and contact</a>
            </div>
          </div>
        </div></div>`;
    }
    return `<div class="wrap">
      <nav class="crumbs"><a href="#home">Home</a>${icon("chevR")}<b>Account</b></nav>
      <div class="acct">
        <form class="panel" id="authForm" novalidate>
          <div class="auth-tabs ${authMode ? "two" : ""}"><span class="pill"></span><button type="button" class="${authMode ? "" : "on"}" data-act="auth" data-v="0">Sign in</button><button type="button" class="${authMode ? "on" : ""}" data-act="auth" data-v="1">Create account</button></div>
          <h2>${authMode ? "Join Chicrestempire" : "Welcome back"}</h2>
          ${authMode ? `<div class="field"><label for="auName">Full name</label><input class="input" id="auName" required autocomplete="name" /><span class="err-msg">Enter your name</span></div>` : ""}
          <div class="field"><label for="auEmail">Email address</label><input class="input" id="auEmail" type="email" required autocomplete="email" /><span class="err-msg">Enter a valid email address</span></div>
          <div class="field"><label for="auPass">Password</label><input class="input" id="auPass" type="password" required autocomplete="${authMode ? "new-password" : "current-password"}" /><span class="err-msg">Use at least 6 characters</span></div>
          <button class="btn btn-block">${authMode ? "Create account" : "Sign in"}</button>
        </form>
        <div class="panel" style="background:var(--deep);color:var(--on-deep);box-shadow:none">
          <h2 style="color:#fff">Why create an account</h2>
          <div class="perk-list">
            <span>${icon("truck")} Track every order in one place</span>
            <span>${icon("heart")} Keep your wishlist on any device</span>
            <span>${icon("gift")} First look at new arrivals and secret sales</span>
            <span>${icon("crown")} Faster wholesale reorders</span>
          </div>
        </div>
      </div></div>`;
  }

  /* About */
  function rings() { return `<div class="rings">${[260, 440, 620, 800, 980].map((s) => `<i style="width:${s}px;height:${s}px"></i>`).join("")}</div>`; }
  function viewAbout() {
    return `<div class="wrap">
      <div class="about-hero">
        <div class="copy">
          <span class="eyebrow">About Chicrestempire</span>
          <h1 class="h-xl" data-split>More than just <span class="serif">a store.</span></h1>
          <p class="lede">Chicrestempire was born from a simple promise. Everyone deserves premium quality products for the home, the wardrobe and the family at honest prices. Every piece is sourced directly, inspected personally and delivered reliably to homes and shops in Nigeria and the UK.</p>
          <div class="chips-row"><span>${icon("pin")} Lagos, Nigeria</span><span>${icon("pin")} London, UK</span><span>${icon("truck")} Nationwide delivery</span></div>
          <div class="slide-ctas"><a href="#shop" class="btn magnetic">Explore collection ${icon("arrowUR")}</a><a href="#contact" class="btn btn-ghost">Contact our team</a></div>
        </div>
        <div class="about-collage">
          <figure data-reveal><img src="assets/img/founder.jpg" alt="The founder of Chicrestempire at home" data-parallax /></figure>
          <figure data-reveal><img src="assets/img/chester-loafer.jpg" alt="Checking a loafer before it ships" data-parallax /></figure>
          <svg class="stamp" viewBox="0 0 120 120" aria-hidden="true"><defs><path id="circ" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0"/></defs><circle cx="60" cy="60" r="58" fill="var(--saffron)"/><text><textPath href="#circ">Checked by hand · Lagos · London · Since day one ·</textPath></text><g transform="translate(40 40) scale(1)" style="color:var(--deep)">${MARK.replace('class="mark"', 'width="40" height="40"')}</g></svg>
        </div>
      </div>
    </div>
    <section class="section" style="background:var(--paper)">
      <div class="wrap">
        <p class="quote" data-fill>If we would not use it in our own home, it does not go on the shelf.</p>
        <div class="quote-by"><img src="assets/img/founder.jpg" alt="" /> The Chicrestempire promise</div>
      </div>
    </section>
    <section class="section">
      <div class="wrap">
        <div class="sec-head"><div><span class="eyebrow">How we work</span><h2 class="h-lg" data-split>Three things we <span class="serif">never skip</span></h2></div></div>
        <div class="values">
          ${[["sparkle", "Sourced with care", "We buy directly from makers we know and visit, so quality is clear before a single pair is ordered."],
             ["shield", "Checked by hand", "Finish, function, sizing and packaging are inspected by hand. Anything less than right stays behind."],
             ["gift", "Delivered with love", "Packed neatly, tracked properly and confirmed on WhatsApp, whether you are in Lagos or London."]]
            .map(([i, t, d]) => `<div class="value" data-reveal><span class="v-ico">${icon(i)}</span><h3>${t}</h3><p>${d}</p></div>`).join("")}
        </div>
      </div>
    </section>
    <section class="section-tight" style="padding-top:0"><div class="wrap"><div class="cta" data-clip>${aurora()}<span class="eyebrow">Ready when you are</span><h2 class="h-lg" data-split>Find your next <span class="serif">favourite thing</span></h2><a href="#shop" class="btn btn-saffron magnetic">Shop the collection ${icon("arrowUR")}</a></div></div></section>`;
  }

  /* Contact */
  function viewContact() {
    const dots = [];
    for (let x = 12; x < 400; x += 16) for (let y = 12; y < 280; y += 16) if (Math.sin(x * 0.03) * Math.cos(y * 0.05) > -0.2) dots.push(`<circle cx="${x}" cy="${y}" r="1.3"/>`);
    return `
    <section class="page-hero">${aurora()}${rings()}<div class="wrap"><span class="eyebrow">Contact</span><h1 class="h-xl" data-split>Get in <span class="serif">touch</span></h1><p>Have a question or need help with an order? Our friendly team is here to help.</p></div></section>
    <div class="wrap">
      <div class="contact-cards">
        <div class="c-card" data-reveal><span class="c-i">${icon("phone")}</span><h3>Call us</h3><span class="v num">${BRAND.phoneNG}</span><span class="v num">${BRAND.phoneUK}</span><small>${BRAND.hours}</small>
          <div class="acts"><a class="btn btn-sm" href="tel:${BRAND.phoneNG.replace(/\s/g, "")}">${icon("phone")} Call</a><a class="btn btn-sm" style="--bg-b:#1FAF5A" href="${waLink()}" target="_blank" rel="noopener">${icon("whatsapp")} WhatsApp</a></div></div>
        <div class="c-card" data-reveal><span class="c-i">${icon("whatsapp")}</span><h3>WhatsApp</h3><span class="v num">${BRAND.phoneNG}</span><small>The fastest way to reach us. Send a photo of what you want and we will find it.</small></div>
        <div class="c-card" data-reveal><span class="c-i">${icon("mail")}</span><h3>Email</h3><span class="v">${BRAND.email}</span><small>We reply within one working day.</small>
          <div class="acts"><button class="btn btn-ghost btn-sm" data-act="copy" data-v="${BRAND.email}">${icon("copy")} Copy email</button></div></div>
        <div class="c-card" data-reveal><span class="c-i">${icon("pin")}</span><h3>Visit</h3><span class="v">${BRAND.addressNG}</span><span class="v">${BRAND.addressUK}</span><small>Free pickup at both stores</small></div>
      </div>

      <div class="section contact-grid">
        <form class="panel" id="contactForm" novalidate>
          <div style="display:grid;gap:8px"><h2 class="h-md" data-split>Send us a <span class="serif">message</span></h2><p class="muted" style="margin:0">Fill out the form below and we will get back to you as soon as possible.</p></div>
          <div class="form-grid">
            <div class="field"><label for="ctName">Full name <i>*</i></label><input class="input" id="ctName" required placeholder="Ada Okafor" autocomplete="name" /><span class="err-msg">Enter your name</span></div>
            <div class="field"><label for="ctEmail">Email address <i>*</i></label><input class="input" id="ctEmail" type="email" required placeholder="you@example.com" autocomplete="email" /><span class="err-msg">Enter a valid email address</span></div>
            <div class="field"><label for="ctPhone">Phone number</label><input class="input" id="ctPhone" type="tel" placeholder="${S.cur === "NGN" ? "+234 803 123 4567" : "+44 7700 900 123"}" autocomplete="tel" /></div>
            <div class="field"><label for="ctSubject">Subject <i>*</i></label><select id="ctSubject" required><option value="">Choose a topic</option><option>Order question</option><option>Product question</option><option>Wholesale order</option><option>Returns</option><option>Something else</option></select><span class="err-msg">Choose a topic</span></div>
            <div class="field full"><label for="ctMsg">Message <i>*</i></label><textarea id="ctMsg" required placeholder="How can we help?"></textarea><span class="err-msg">Write a short message</span></div>
          </div>
          <button class="btn">${icon("send")} Send message</button>
        </form>
        <div style="display:grid;gap:16px">
          <div class="map-card" data-reveal>
            <div class="map-art"><svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <g fill="rgba(234,243,239,.16)">${dots.join("")}</g>
              <path id="route" d="M196 64 C 290 110, 120 170, 206 214" fill="none" stroke="var(--saffron)" stroke-width="2" stroke-dasharray="5 6"/>
              <g><circle cx="196" cy="64" r="16" fill="rgba(242,169,59,.18)"/><circle cx="196" cy="64" r="6" fill="var(--saffron)"/><text x="216" y="58" fill="#fff" font-size="13" font-family="Geist, sans-serif" font-weight="600">London</text><text x="216" y="74" fill="rgba(234,243,239,.6)" font-size="11" font-family="Geist, sans-serif">Peckham</text></g>
              <g><circle cx="206" cy="214" r="16" fill="rgba(242,169,59,.18)"/><circle cx="206" cy="214" r="6" fill="var(--saffron)"/><text x="226" y="208" fill="#fff" font-size="13" font-family="Geist, sans-serif" font-weight="600">Lagos</text><text x="226" y="224" fill="rgba(234,243,239,.6)" font-size="11" font-family="Geist, sans-serif">Lekki Phase 1</text></g>
            </svg></div>
            <div class="map-meta">
              <span>${icon("pin")} <span>${BRAND.addressNG}<br/>${BRAND.addressUK}</span></span>
              <span>${icon("clock")} ${BRAND.hours}</span>
            </div>
          </div>
          <div class="faq">
            ${[["How long does delivery take?", "Lagos orders arrive in 1 to 2 working days and the rest of Nigeria in 3 to 5. In the UK, Tracked 48 takes 2 to 3 working days and express arrives the next working day."],
               ["Can I pay in Pounds?", "Yes. Switch the currency at the top of the page. Pound orders are delivered within the UK and Naira orders within Nigeria."],
               ["What does preorder mean?", "Preorder pieces are reserved for you and arrive within 7 to 10 days. We message you on WhatsApp as soon as yours lands."],
               ["Do you sell wholesale?", "We do. Wholesale starts from 12 pieces with mixed styles in each carton. Visit the wholesale section or message us for bulk prices."]]
              .map(([q, a]) => `<details><summary>${q}${icon("plus")}</summary><p>${a}</p></details>`).join("")}
          </div>
        </div>
      </div>
    </div>`;
  }

  function viewNotFound() {
    return `<div class="wrap"><div class="empty" style="padding-block:96px"><span class="e-ico">${icon("search")}</span><h3>We could not find that page</h3><p>The link may be old or the item may have sold out.</p><a href="#shop" class="btn btn-sm">Go to the shop</a></div></div>`;
  }

  /* Footer */
  function renderFooter() {
    $("#footer").innerHTML = `
    <section class="community">${aurora()}
      <div class="wrap community-in">
        <span class="c-ico">${icon("mailStar")}</span>
        <h2 data-split>Join our <span class="serif">community</span></h2>
        <p>Get first access to new arrivals, secret sales and stories from every buying trip.</p>
        <form class="join" id="joinForm"><input id="joinEmail" type="email" placeholder="Enter your email address" aria-label="Email address" required /><button class="btn btn-saffron">Join</button></form>
      </div>
      <div class="wrap">
        <div class="foot">
          <div class="foot-about">
            <a href="#home" class="logo">${MARK}${WORDMARK}</a>
            <p>Premium imports for less. Solar, electronics, home, fashion and beauty, handpicked and delivered across Nigeria and the UK.</p>
            <div class="socials">
              <a href="#" aria-label="Instagram">${icon("instagram")}</a><a href="#" aria-label="Facebook">${icon("facebook")}</a><a href="#" aria-label="TikTok">${icon("tiktok")}</a><a href="#" aria-label="X">${icon("xsocial")}</a>
            </div>
            <div class="contact-lines"><span>${icon("phone")} <span class="num">${BRAND.phoneNG}</span></span><span>${icon("phone")} <span class="num">${BRAND.phoneUK}</span></span><span>${icon("mail")} ${BRAND.email}</span></div>
          </div>
          ${[["Shop", [["#shop-solar", "Solar"], ["#shop-electronics-gadgets", "Electronics"], ["#shop-home-furniture-appliances", "Home and appliances"], ["#shop-womens-clothing", "Women’s clothing"], ["#shop-shoes-footwear", "Shoes"], ["#shop-hair-wigs", "Hair and wigs"], ["#shop-wholesale", "Wholesale"]]],
             ["Customer care", [["#track", "Track your order"], ["#contact", "Delivery and pickup"], ["#contact", "Returns"], ["#contact", "FAQs"], ["#account", "My account"]]],
             ["Company", [["#about", "Our story"], ["#contact", "Contact us"], ["#wishlist", "Wishlist"], ["#shop", "All products"]]]]
            .map(([h, links]) => `<div class="fcol"><h4 data-act="fcol">${h}${icon("chevD")}</h4><ul><div>${links.map(([u, t]) => `<li><a href="${u}">${t}</a></li>`).join("")}</div></ul></div>`).join("")}
        </div>
        <div class="foot-bottom"><span>© ${new Date().getFullYear()} Chicrestempire. All rights reserved.</span><div class="pay"><span>VISA</span><span>MASTERCARD</span><span>PAYSTACK</span><span>BANK</span></div></div>
      </div>
    </section>`;
  }

  /* Mega menu (desktop) */
  function renderMega() {
    const m = $("#mega"); if (!m) return;
    m.innerHTML = `<div class="mega-in">
      <div class="mega-grid">${CATEGORIES.map((c) => `<a href="#shop-${c.id}" class="mega-item" style="--tint:${c.tint || "#EFE9E6"}"><span class="mi-ico">${icon(c.icon || "catBox")}</span><span><strong>${esc(c.name)}</strong><small>${catCount(c.id) ? catCount(c.id) + " products" : "New stock soon"}</small></span></a>`).join("")}</div>
      <div class="mega-side"><span class="eyebrow">Buying in bulk?</span><strong>Wholesale prices from 12 pieces</strong><a href="#shop-wholesale" class="btn btn-sm">See wholesale ${icon("arrowR")}</a></div>
    </div>`;
  }
  function toggleMega(force) {
    const m = $("#mega"), b = $(".nav-mega"); if (!m) return;
    const open = force ?? m.hidden;
    m.hidden = !open; b && b.setAttribute("aria-expanded", open);
    if (open && anim) { G.fromTo(m, { opacity: 0, y: -10 }, { opacity: 1, y: 0, duration: .45, ease: "expo.out" }); G.from($$(".mega-item", m), { opacity: 0, y: 10, stagger: .015, duration: .4, ease: "expo.out", clearProps: "all" }); }
  }

  /* Menu */
  function renderMenu() {
    $("#menu").innerHTML = `
      <div class="d-head"><a href="#home" class="logo" data-act="close-all">${MARK}${WORDMARK}</a><button class="icon-btn" data-act="close-all" aria-label="Close menu">${icon("close")}</button></div>
      <div class="d-body" data-lenis-prevent>
        <nav class="menu-links">
          <a href="#shop" data-act="close-all"><span class="m-ico">${icon("shop")}</span>Shop all${icon("arrowR", "ico-arrow")}</a>
          ${CATEGORIES.map((c) => `<a href="#shop-${c.id}" data-act="close-all"><span class="m-ico" style="background:${c.tint}">${icon(c.icon || "catBox")}</span>${esc(c.name)}${icon("arrowR", "ico-arrow")}</a>`).join("")}
          <a href="#shop-wholesale" data-act="close-all"><span class="m-ico" style="background:var(--deep);color:var(--saffron)">${icon("crown")}</span>Wholesale${icon("arrowR", "ico-arrow")}</a>
        </nav>
        <div class="menu-cur"><span>Currency</span><div class="currency" id="menuCur"></div></div>
        <div class="menu-sub">
          <a href="#about" data-act="close-all">${icon("sparkle")} Our story</a>
          <a href="#contact" data-act="close-all">${icon("headset")} Contact us</a>
          <a href="#track" data-act="close-all">${icon("truck")} Track your order</a>
          <a href="#account" data-act="close-all">${icon("user")} My account</a>
        </div>
      </div>`;
    renderCurrency($("#menuCur"));
  }

  /* ---------- Overlays ---------- */
  let lenis = null;
  const OPEN = new Set();
  function openLayer(id) {
    closeAll(true);
    const el = $("#" + id);
    if (id === "search") { el.hidden = false; if (anim) G.fromTo(el, { yPercent: -100 }, { yPercent: 0, duration: .6, ease: "expo.out" }); setTimeout(() => $("#searchInput").focus(), 50); runSearch(""); }
    else { el.classList.add("on"); if (id === "menu" && anim) G.from($$(".menu-links a", el), { x: -30, opacity: 0, stagger: .04, duration: .6, delay: .15, ease: "expo.out", clearProps: "all" }); if (id === "menu") placePill($("#menuCur")); }
    if (id === "cartDrawer" && anim) G.from($$(".line", el), { x: 40, opacity: 0, stagger: .06, duration: .6, delay: .15, ease: "expo.out", clearProps: "all" });
    $("#scrim").classList.add("on");
    OPEN.add(id);
    document.body.classList.add("locked"); lenis && lenis.stop();
  }
  function closeAll(silent) {
    OPEN.forEach((id) => {
      const el = $("#" + id);
      if (id === "search") { if (anim && !silent) G.to(el, { yPercent: -100, duration: .45, ease: "power3.in", onComplete: () => { el.hidden = true; G.set(el, { clearProps: "transform" }); } }); else el.hidden = true; }
      else el.classList.remove("on");
    });
    OPEN.clear();
    $("#scrim").classList.remove("on");
    document.body.classList.remove("locked"); lenis && lenis.start();
  }

  /* Search */
  function runSearch(q) {
    const out = $("#searchResults");
    const t = q.trim().toLowerCase();
    let list;
    if (!t) list = PRODUCTS.filter((p) => p.featured).slice(0, 6);
    else {
      const words = t.split(/\s+/);
      list = PRODUCTS.filter((p) => { const hay = (p.name + " " + catName(p.cat) + " " + p.type + " " + p.desc).toLowerCase(); return words.every((w) => hay.includes(w.replace(/s$/, ""))); });
    }
    const hl = (s) => { if (!t) return esc(s); let r = esc(s); t.split(/\s+/).forEach((w) => { const ww = w.replace(/s$/, ""); if (ww.length > 1) r = r.replace(new RegExp(`(${ww.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig"), "<mark>$1</mark>"); }); return r; };
    out.innerHTML = (t ? "" : `<small class="muted" style="grid-column:1/-1">Trending right now</small>`) +
      (list.length ? list.map((p) => `<a class="s-item" href="#product-${p.id}" data-act="close-all"><img src="${p.images[0]}" alt="" /><span><strong>${hl(p.name)}</strong><span class="price" style="font-size:14px;color:var(--jade)">${fmt(priceOf(p))}</span> <small class="muted">· ${catName(p.cat)}</small></span></a>`).join("")
        : `<p class="muted" style="grid-column:1/-1">No matches for "${esc(q)}". Try loafers, sneakers or bags, or ask us on WhatsApp.</p>`);
  }

  /* Toast */
  let toastT;
  function toast(msg, ic = "check", extra = "") {
    const t = $("#toast");
    t.innerHTML = `<span class="t-ico">${icon(ic)}</span><span>${msg}${extra}</span>`;
    t.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 3200);
  }

  /* Cart actions */
  function flyToCart(img) {
    if (!anim || !img) return;
    const target = $("#btnCart").getBoundingClientRect();
    const r = img.getBoundingClientRect();
    if (!r.width) return;
    const fly = img.cloneNode(); fly.className = "flyer"; fly.removeAttribute("loading");
    Object.assign(fly.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
    document.body.appendChild(fly);
    const tx = target.left + target.width / 2 - 18, ty = target.top + target.height / 2 - 18;
    G.timeline({ onComplete: () => fly.remove() })
      .to(fly, { width: 36, height: 36, borderRadius: 40, duration: .8, ease: "power2.inOut" }, 0)
      .to(fly, { left: tx, duration: .8, ease: "power1.in" }, 0)
      .to(fly, { top: ty, duration: .8, ease: "back.in(1.6)" }, 0)
      .to(fly, { opacity: 0, scale: .4, duration: .2 }, .7);
  }
  function addToCart(id, size, qty, img, silent) {
    const p = P(id); if (!p) return;
    qty = Math.max(p.min, qty || p.min);
    const key = id + "|" + size;
    const ex = S.cart.find((l) => l.key === key);
    if (ex) ex.qty += qty; else S.cart.push({ key, id, size, qty });
    save("cart");
    flyToCart(img);
    setTimeout(() => { renderCart(); updateCounts(true); }, anim && img ? 750 : 0);
    if (!silent) toast(`${esc(p.name)} added`, "bag", ` <a href="#cart">View cart</a>`);
  }
  function toggleWish(id, btn) {
    const i = S.wish.indexOf(id);
    if (i > -1) S.wish.splice(i, 1); else S.wish.push(id);
    save("wish");
    const on = S.wish.includes(id);
    $$(`.wish[data-id="${id}"]`).forEach((b) => { b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop"); });
    updateCounts();
    toast(on ? "Saved to your wishlist" : "Removed from your wishlist", "heart", on ? ` <a href="#wishlist">View</a>` : "");
    if (route.name === "wishlist" && !on) render(true);
  }

  /* ---------- Chat ---------- */
  const QUICK = [
    ["Track my order", 'You can follow every step on our <a href="#track">tracking page</a>. Your order number starts with CE.'],
    ["Delivery to the UK", "Switch the currency to Pounds at the top of the page and we deliver anywhere in the UK. Tracked 48 is £4.95 and pickup in Peckham is free."],
    ["Wholesale prices", 'Wholesale starts from 12 pieces with mixed styles in each carton. <a href="#shop-wholesale">See all wholesale items</a>.'],
    ["Size help", "Our women's shoes follow EU sizing. Between sizes? Go one up for loafers and keep your usual size for heels."],
    ["Talk to a person", `Of course. <a href="${waLink()}" target="_blank" rel="noopener">Message us on WhatsApp</a> and a member of the team will reply directly.`],
  ];
  function chatMsg(html, who = "them") {
    const b = $("#chatBody");
    b.insertAdjacentHTML("beforeend", `<div class="msg ${who}">${html}</div>`);
    const m = b.lastElementChild;
    if (anim) G.from(m, { y: 14, opacity: 0, duration: .5, ease: "expo.out" });
    b.scrollTop = b.scrollHeight;
  }
  function botReply(html) {
    const b = $("#chatBody");
    b.insertAdjacentHTML("beforeend", `<div class="msg them typing"><i></i><i></i><i></i></div>`);
    b.scrollTop = b.scrollHeight;
    setTimeout(() => { b.querySelector(".typing")?.remove(); chatMsg(html); }, 900);
  }
  function initChat() {
    chatMsg(`Hello and welcome to Chicrestempire. I can help with sizes, delivery and wholesale orders. What would you like to know?`);
    $("#chatQuick").innerHTML = QUICK.map(([q], i) => `<button data-act="chat-q" data-i="${i}">${q}</button>`).join("");
  }
  function toggleChat() {
    const c = $("#chat");
    if (c.hidden) {
      c.hidden = false;
      if (!$("#chatBody").children.length) initChat();
      if (anim) G.fromTo(c, { scale: .6, opacity: 0, y: 30 }, { scale: 1, opacity: 1, y: 0, duration: .6, ease: "expo.out" });
    } else if (anim) G.to(c, { scale: .7, opacity: 0, y: 20, duration: .3, ease: "power2.in", onComplete: () => { c.hidden = true; G.set(c, { clearProps: "all" }); } });
    else c.hidden = true;
  }

  /* ---------- Router ---------- */
  const route = { name: "home", param: "" };
  function parse() {
    const h = decodeURIComponent(location.hash.replace(/^#/, "")) || "home";
    const m = h.match(/^(shop|product|order)(?:-(.+))?$/);
    if (m) return { name: m[1], param: m[2] || "" };
    return { name: h, param: "" };
  }
  const VIEWS = {
    home: viewHome, shop: (p) => viewShop(p), product: (p) => viewProduct(p), cart: viewCart, checkout: viewCheckout,
    wishlist: viewWishlist, account: viewAccount, about: viewAbout, contact: viewContact, track: viewTrack, order: (p) => viewOrder(p),
  };
  function render(keepScroll) {
    const r = parse(); route.name = r.name; route.param = r.param;
    const fn = VIEWS[r.name] || viewNotFound;
    const y = window.scrollY;
    killTriggers();
    $("#view").innerHTML = fn(r.param);
    if (r.name === "shop") paintShopGrid(false);
    if (keepScroll) window.scrollTo(0, y);
    else { lenis ? lenis.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0); }
    document.title = titleFor(r);
    setActive(r);
    mountView(r, keepScroll);
  }
  function titleFor(r) {
    const base = "Chicrestempire";
    if (r.name === "product" && P(r.param)) return `${P(r.param).name} | ${base}`;
    const map = { home: "Chicrestempire | Premium Imports for Home, Style and Family", shop: "Shop | Chicrestempire", cart: "Cart | Chicrestempire", checkout: "Checkout | Chicrestempire", wishlist: "Wishlist | Chicrestempire", account: "Account | Chicrestempire", about: "Our Story | Chicrestempire", contact: "Contact | Chicrestempire", track: "Track Order | Chicrestempire", order: "Order Confirmed | Chicrestempire" };
    return map[r.name] || base;
  }
  function setActive(r) {
    const navKey = r.name === "shop" ? (r.param ? "shop-" + r.param : "shop") : r.name;
    $$(".nav a").forEach((a) => a.classList.toggle("active", a.dataset.nav === navKey));
    const tabKey = ["shop", "product"].includes(r.name) ? "shop" : ["cart", "checkout"].includes(r.name) ? "cart" : r.name;
    const tabs = $$(".tabbar [data-tab]");
    let idx = -1;
    tabs.forEach((t, i) => { const on = t.dataset.tab === tabKey; t.classList.toggle("active", on); if (on) idx = i; });
    const ind = $(".tab-ind"); if (ind) { ind.style.opacity = idx < 0 ? 0 : 1; ind.style.transform = `translateX(${Math.max(idx, 0) * 100}%)`; }
  }
  let firstNav = true;
  function navigate() {
    closeAll(true); toggleMega(false);
    const r = parse();
    if (firstNav || !anim) { firstNav = false; render(); return; }
    const c = $("#curtain");
    G.timeline()
      .set(c, { yPercent: 100 })
      .to(c, { yPercent: 0, duration: .5, ease: "expo.inOut" })
      .from("#curtainMark", { scale: .4, rotate: -90, opacity: 0, duration: .35, ease: "back.out(2)" }, "-=.2")
      .add(() => render())
      .to(c, { yPercent: -100, duration: .6, ease: "expo.inOut" }, "+=.05")
      .set(c, { yPercent: 100 });
  }

  /* ---------- Motion ---------- */
  function killTriggers() { if (ST) ST.getAll().forEach((t) => t.kill()); clearInterval(cdTimer); heroKill(); }
  function revealNow(els) { if (!anim) return; els.forEach((e) => G.set(e, { clearProps: "opacity,transform" })); }
  function splitWords(el) {
    if (el.dataset.splitDone) return;
    el.dataset.splitDone = "1";
    const out = [];
    const push = (text, cls) => text.split(/(\s+)/).forEach((t) => {
      if (!t) return;
      if (/^\s+$/.test(t)) out.push(" ");
      else out.push(`<span class="split-line"><span class="split-word">${cls ? `<span class="${cls}">${esc(t)}</span>` : esc(t)}</span></span>`);
    });
    el.childNodes.forEach((n) => {
      if (n.nodeType === 3) push(n.textContent);
      else if (n.nodeType === 1) { out.push(`<span class="${n.className}">`); push(n.textContent); out.push("</span>"); }
    });
    el.innerHTML = out.join("");
  }
  function mountView(r, quiet) {
    const v = $("#view");
    if (r.name === "home") initHero();
    if (r.name === "home") startCountdown();
    if (!anim) { $$(".stockbar i", v).forEach((i) => (i.style.width = i.dataset.w + "%")); return; }
    const scope = [v, $("#footer")];
    scope.forEach((root) => {
      $$("[data-split]", root).forEach((h) => {
        if (h.closest(".slide") || h.hasAttribute("data-fill")) return;
        splitWords(h);
        G.from($$(".split-word", h), { yPercent: 115, rotate: 4, duration: 1, ease: "expo.out", stagger: .045, scrollTrigger: { trigger: h, start: "top 88%", once: true } });
      });
    });
    $$("[data-fill]", v).forEach((el) => {
      splitWords(el);
      const words = $$(".split-word", el);
      G.fromTo(words, { opacity: .16 }, { opacity: 1, stagger: .12, ease: "none", scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 42%", scrub: .4 } });
    });
    [...$$(".aurora", v), ...$$(".aurora", $("#footer"))].forEach((au) => {
      const host = au.parentElement;
      G.fromTo(au, { "--sy": "-24%" }, { "--sy": "24%", ease: "none", scrollTrigger: { trigger: host, start: "top bottom", end: "bottom top", scrub: .8 } });
      if (FINE && !host.dataset.cloudPointer) {
        host.dataset.cloudPointer = "1";
        host.addEventListener("mousemove", (e) => {
          const r = host.getBoundingClientRect();
          G.to(au, { "--mx": ((e.clientX - r.left) / r.width - .5) * 90 + "px", "--my": ((e.clientY - r.top) / r.height - .5) * 70 + "px", duration: 1.4, ease: "power3.out" });
        });
      }
    });
    const reveals = $$("[data-reveal]", v);
    if (quiet) revealNow(reveals);
    else {
      G.set(reveals, { y: 46, opacity: 0 });
      ST.batch(reveals, { start: "top 92%", once: true, onEnter: (b) => G.to(b, { y: 0, opacity: 1, duration: 1, ease: "expo.out", stagger: .08, overwrite: true, clearProps: "transform" }) });
    }
    $$("[data-parallax]", v).forEach((img) => {
      G.fromTo(img, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
    });
    $$("[data-clip]", v).forEach((el) => {
      G.fromTo(el, { clipPath: "inset(6% 5% 6% 5% round 44px)" }, { clipPath: "inset(0% 0% 0% 0% round 28px)", ease: "none", scrollTrigger: { trigger: el, start: "top 95%", end: "top 35%", scrub: .6 } });
    });
    $$(".stockbar i", v).forEach((i) => G.to(i, { width: i.dataset.w + "%", duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: i, start: "top 90%", once: true } }));
    $$(".band", v).forEach((b) => G.fromTo(b, { rotate: -3 }, { rotate: 1, ease: "none", scrollTrigger: { trigger: b, start: "top bottom", end: "bottom top", scrub: true } }));
    $$(".page-hero .rings i", v).forEach((ring, k) => G.from(ring, { scale: .3, opacity: 0, duration: 1.6, delay: k * .08, ease: "expo.out" }));
    $$(".stamp", v).forEach((s) => G.to(s, { rotate: 360, ease: "none", scrollTrigger: { trigger: s, start: "top bottom", end: "bottom top", scrub: 1 } }));
    $$("#route", v).forEach((p) => G.fromTo(p, { strokeDashoffset: 120 }, { strokeDashoffset: 0, repeat: -1, duration: 3, ease: "none" }));
    $$(".steps .step.on i", v).forEach(() => {});
    if (FINE) {
      $$(".magnetic", document).forEach(magnetic);
      $$("[data-tilt]", v).forEach(tilt);
      const gm = $("#gMain");
      if (gm) {
        const im = $("img", gm);
        gm.addEventListener("mousemove", (e) => { const r2 = gm.getBoundingClientRect(); im.style.transformOrigin = `${((e.clientX - r2.left) / r2.width) * 100}% ${((e.clientY - r2.top) / r2.height) * 100}%`; im.style.transform = "scale(1.7)"; });
        gm.addEventListener("mouseleave", () => { im.style.transform = ""; });
      }
    }
    if (r.name === "product") G.from(".gallery", { clipPath: "inset(0 0 100% 0 round 28px)", duration: 1.2, ease: "expo.inOut" });
    if (r.name === "order") G.from(".confirm > *", { y: 30, opacity: 0, stagger: .08, duration: .9, ease: "expo.out", delay: .2 });
    requestAnimationFrame(() => ST.refresh());
  }
  function magnetic(el) {
    if (el.dataset.mag) return; el.dataset.mag = 1;
    el.addEventListener("mousemove", (e) => { const r = el.getBoundingClientRect(); G.to(el, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .5, ease: "power3.out" }); });
    el.addEventListener("mouseleave", () => G.to(el, { x: 0, y: 0, duration: .8, ease: "elastic.out(1, .4)" }));
  }
  function tilt(el) {
    el.addEventListener("mousemove", (e) => { const r = el.getBoundingClientRect(); const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5; G.to(el, { rotateY: px * 6, rotateX: -py * 6, transformPerspective: 900, duration: .5, ease: "power3.out" }); });
    el.addEventListener("mouseleave", () => G.to(el, { rotateY: 0, rotateX: 0, duration: .8, ease: "power3.out" }));
  }

  /* Hero slider */
  let heroIdx = 0, heroTl = null, heroTimer = null, heroBusy = false;
  function heroKill() { heroTl && heroTl.kill(); clearInterval(heroTimer); heroTimer = null; heroTl = null; clearTimeout(twTimer); }
  /* Typewriter on the light headline line, like the reference */
  let twTimer = null;
  function typeLine(slide) {
    clearTimeout(twTimer);
    const el = slide && $(".tw", slide); if (!el) return;
    const words = JSON.parse(el.dataset.words || "[]"); if (!words.length) return;
    let wi = 0, ci = words[0].length, del = true;
    el.textContent = words[0];
    const step = () => {
      if (!el.isConnected || !slide.classList.contains("active")) return;
      const w = words[wi];
      if (del) {
        ci--; el.textContent = w.slice(0, ci);
        if (ci <= 0) { del = false; wi = (wi + 1) % words.length; twTimer = setTimeout(step, 380); return; }
        twTimer = setTimeout(step, 38);
      } else {
        ci++; el.textContent = words[wi].slice(0, ci);
        if (ci >= words[wi].length) { del = true; twTimer = setTimeout(step, 2400); return; }
        twTimer = setTimeout(step, 75 + Math.random() * 45);
      }
    };
    twTimer = setTimeout(step, 2600);
  }
  function initHero() {
    heroIdx = 0;
    const stage = $("#heroStage"); if (!stage) return;
    $$(".slide-h .serif", stage).forEach(splitWords);
    /* one continuous ember gradient across the heavy line */
    const grad = () => $$(".slide-h .serif.grad", $("#heroStage") || document).forEach((line) => {
      const box = line.getBoundingClientRect();
      $$(".split-word", line).forEach((w) => { const r = w.getBoundingClientRect(); w.style.backgroundSize = box.width + "px 100%"; w.style.backgroundPosition = (box.left - r.left) + "px 0"; });
    });
    grad(); setTimeout(grad, 2600);
    if (!window._gradResize) { window._gradResize = true; window.addEventListener("resize", grad); }
    let sx = 0;
    stage.addEventListener("touchstart", (e) => (sx = e.touches[0].clientX), { passive: true });
    stage.addEventListener("touchend", (e) => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) goSlide(heroIdx + (dx < 0 ? 1 : -1)); });
    if (heroIntroReady) heroIn(0, true); else heroPending = true;
  }
  let heroIntroReady = false, heroPending = false;
  function heroIn(i, first) {
    const stage = $("#heroStage"); if (!stage) return;
    const s = $$(".slide", stage)[i];
    if (anim) {
      const tl = G.timeline();
      tl.fromTo($(".slide-media", s), { clipPath: first ? "inset(100% 0 0 0 round 20px)" : "inset(0 0 0 100% round 20px)" }, { clipPath: "inset(0% 0 0 0% round 20px)", duration: 1.3, ease: "expo.inOut" }, 0)
        .fromTo($(".slide-media img", s), { scale: 1.35 }, { scale: 1.04, duration: 2.2, ease: "expo.out" }, .1)
        .fromTo($$(".split-word", s), { yPercent: 115 }, { yPercent: 0, duration: 1.1, stagger: .05, ease: "expo.out" }, .45)
        .fromTo([$(".slide-pill", s), $(".type-line", s), $("p", s), $(".slide-ctas", s)], { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .9, stagger: .1, ease: "expo.out" }, .65)
        .fromTo($$(".float-chip", s), { y: 30, opacity: 0, scale: .9 }, { y: 0, opacity: 1, scale: 1, duration: .9, stagger: .15, ease: "back.out(1.6)" }, 1);
      $$(".split-word", s).forEach((w) => G.set(w, { clearProps: "transform", delay: 2 }));
      typeLine(s);
      $$(".float-chip", s).forEach((c, k) => G.to(c, { y: k ? 8 : -8, duration: 2.6 + k, repeat: -1, yoyo: true, ease: "sine.inOut", delay: 2 }));
      const dot = $$(".hero-dots button i", stage)[i];
      $$(".hero-dots button i", stage).forEach((d) => G.set(d, { scaleX: 0 }));
      heroTl = G.fromTo(dot, { scaleX: 0 }, { scaleX: 1, duration: 9, ease: "none", onComplete: () => goSlide(i + 1) });
    } else {
      typeLine(s);
      clearInterval(heroTimer); heroTimer = setInterval(() => goSlide(heroIdx + 1), 7000);
    }
  }
  function goSlide(n) {
    const stage = $("#heroStage"); if (!stage || heroBusy) return;
    const slides = $$(".slide", stage);
    n = (n + slides.length) % slides.length;
    if (n === heroIdx) return;
    const prev = slides[heroIdx], next = slides[n];
    heroTl && heroTl.kill();
    $$(".hero-dots button", stage).forEach((b, k) => b.classList.toggle("on", k === n));
    const num = $("#heroNum"); if (num) num.textContent = pad(n + 1);
    if (anim) {
      heroBusy = true;
      G.to([...$$(".split-word", prev), $(".slide-pill", prev), $(".type-line", prev), $("p", prev), $(".slide-ctas", prev)], { yPercent: -40, opacity: 0, duration: .5, stagger: .015, ease: "power3.in" });
      G.to($(".slide-media img", prev), { scale: 1.15, duration: 1.2, ease: "expo.inOut" });
      setTimeout(() => {
        next.classList.add("active"); next.style.zIndex = 3;
        heroIn(n);
        setTimeout(() => {
          prev.classList.remove("active"); next.style.zIndex = "";
          G.set([...$$(".split-word", prev), $(".slide-pill", prev), $(".type-line", prev), $("p", prev), $(".slide-ctas", prev)], { clearProps: "all" });
          heroBusy = false;
        }, 1300);
      }, 380);
    } else { prev.classList.remove("active"); next.classList.add("active"); }
    heroIdx = n;
  }

  /* Countdown */
  let cdTimer;
  function startCountdown() {
    const tick = () => {
      const now = new Date(), end = new Date(now); end.setHours(24, 0, 0, 0);
      let d = Math.max(0, end - now) / 1000;
      const h = Math.floor(d / 3600), m = Math.floor((d % 3600) / 60), s = Math.floor(d % 60);
      const set = (k, v) => { const el = $(`[data-cd="${k}"]`); if (el && el.textContent !== pad(v)) { el.textContent = pad(v); if (anim && k === "s") G.fromTo(el, { yPercent: -40, opacity: .2 }, { yPercent: 0, opacity: 1, duration: .4, ease: "expo.out" }); } };
      set("h", h); set("m", m); set("s", s);
    };
    tick(); cdTimer = setInterval(tick, 1000);
  }

  /* ---------- Events ---------- */
  document.addEventListener("click", (e) => {
    const mg = $("#mega");
    if (mg && !mg.hidden && !e.target.closest("#mega, .nav-mega")) toggleMega(false);
    const t = e.target.closest("[data-act]");
    if (!t) return;
    const a = t.dataset.act;
    const id = t.dataset.id;
    switch (a) {
      case "open-menu": openLayer("menu"); break;
      case "mega": toggleMega(); break;
      case "open-cart": e.preventDefault(); renderCart(); openLayer("cartDrawer"); break;
      case "open-search": openLayer("search"); break;
      case "open-filters": renderFilters(); openLayer("filterDrawer"); break;
      case "close-all": closeAll(); break;
      case "set-cur": setCurrency(t.dataset.cur); break;
      case "toggle-chat": toggleChat(); break;
      case "chat-q": { const [q, ans] = QUICK[+t.dataset.i]; chatMsg(esc(q), "me"); botReply(ans); break; }
      case "wish": e.preventDefault(); toggleWish(id, t); break;
      case "quick-add": {
        e.preventDefault();
        const p = P(id);
        const media = t.closest(".card-media") || t.closest(".deal-card");
        const img = media ? $("img", media) : null;
        if (p.sizes.length === 1) { addToCart(id, p.sizes[0], p.min, img); break; }
        const host = t.closest(".card-media") || t.closest(".dc");
        if (!host) { location.hash = "product-" + id; break; }
        $$(".qsizes").forEach((q) => q.remove());
        host.insertAdjacentHTML("beforeend", `<div class="qsizes" role="group" aria-label="Pick a size"><span>Pick a size</span><div>${p.sizes.map((s) => `<button data-act="quick-size" data-id="${id}" data-s="${s}">${s}</button>`).join("")}</div><button class="qs-x" data-act="qs-close" aria-label="Close">${icon("close")}</button></div>`);
        if (anim) G.from(host.lastElementChild, { y: 30, opacity: 0, duration: .45, ease: "expo.out" });
        break;
      }
      case "quick-size": { e.preventDefault(); const host = t.closest(".card-media") || t.closest(".deal-card"); addToCart(id, t.dataset.s, P(id).min, host ? $("img", host) : null); t.closest(".qsizes").remove(); break; }
      case "qs-close": t.closest(".qsizes").remove(); break;
      case "slide": goSlide(+t.dataset.i); break;
      case "rail": { const r = $("#rail"); r.scrollBy({ left: +t.dataset.dir * r.clientWidth * .75, behavior: "smooth" }); break; }
      case "f": F[t.dataset.k] = t.dataset.v; F.shown = 12; if (t.dataset.k === "sort" && $("#sortSel")) $("#sortSel").value = F.sort; renderFilters(); paintShopGrid(true); syncChips(); break;
      case "clear-filters": F.avail = "all"; F.type = "all"; F.max = null; F.cat = "all"; F.sort = "popular"; if ($("#sortSel")) $("#sortSel").value = "popular"; renderFilters(); paintShopGrid(true); syncChips(); break;
      case "load-more": F.shown += 12; paintShopGrid(false); break;
      case "thumb": { $$(".g-thumbs button").forEach((b) => b.classList.toggle("on", b === t)); const im = $("#gImg"); if (anim) G.fromTo(im, { opacity: 0, scale: 1.08 }, { opacity: 1, scale: 1, duration: .7, ease: "expo.out" }); im.src = t.dataset.src; break; }
      case "size": PD.size = t.dataset.s; $$("#sizes .size").forEach((b) => b.classList.toggle("on", b === t)); $("#sizeNote").textContent = PD.size + " selected"; break;
      case "pd-qty": { const p = P(route.param); const inp = $("#pdQty"); inp.value = Math.max(p.min, (+inp.value || p.min) + +t.dataset.d); break; }
      case "pd-add": case "pd-buy": {
        const p = P(id);
        if (!PD.size) { $$("#sizes .size").forEach((b) => { b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); }); $("#sizeNote").textContent = "Please choose an option"; $("#sizeNote").style.color = "var(--coral)"; return; }
        const q = Math.max(p.min, +$("#pdQty").value || p.min);
        addToCart(id, PD.size, q, a === "pd-add" ? $("#gImg") : null, a === "pd-buy");
        if (a === "pd-buy") setTimeout(() => (location.hash = "checkout"), 150);
        break;
      }
      case "tab": {
        const k = +t.dataset.t;
        $$(".tab-btns button").forEach((b, i) => b.classList.toggle("on", i === k));
        $$(".tab-panel").forEach((p, i) => (p.hidden = i !== k));
        moveInk(); if (anim) G.from($$(".tab-panel")[k], { y: 16, opacity: 0, duration: .5, ease: "expo.out" });
        break;
      }
      case "star": { const n = +t.dataset.n; $("#starPick").dataset.v = n; $$("#starPick button").forEach((b, i) => b.classList.toggle("f", i < n)); break; }
      case "rm": { const i = +t.dataset.i; const line = t.closest(".line"); const go = () => { S.cart.splice(i, 1); save("cart"); renderCart(); }; if (anim) G.to(line, { x: 60, opacity: 0, height: 0, padding: 0, marginTop: 0, duration: .45, ease: "power3.in", onComplete: go }); else go(); break; }
      case "line-qty": { const l = S.cart[+t.dataset.i]; const p = P(l.id); l.qty = Math.max(p.min, l.qty + +t.dataset.d); save("cart"); renderCart(); updateCounts(); break; }
      case "co-as": CO.as = t.dataset.v; rerenderCO(); break;
      case "co-del": CO.delivery = t.dataset.v; if (CO.pay === "pickup" && CO.delivery !== "pickup") CO.pay = "card"; rerenderCO(); break;
      case "co-next2": CO.info.note = $("#coNote") ? $("#coNote").value : ""; CO.step = 3; rerenderCO(true); break;
      case "co-step": CO.step = +t.dataset.v; rerenderCO(true); break;
      case "co-pay": CO.pay = t.dataset.v; rerenderCO(); break;
      case "place": t.disabled = true; t.innerHTML = "Placing your order"; setTimeout(placeOrder, 700); break;
      case "auth": authMode = +t.dataset.v; render(true); break;
      case "logout": S.user = null; save("user"); render(true); toast("You are signed out", "logout"); break;
      case "copy": { const v = t.dataset.v; const done = () => toast("Email address copied", "copy"); if (navigator.clipboard) navigator.clipboard.writeText(v).then(done).catch(() => toast(v, "mail")); else toast(v, "mail"); break; }
      case "fcol": if (matchMedia("(max-width: 900px)").matches) t.parentElement.classList.toggle("open"); break;
      case "search-chip": $("#searchInput").value = t.dataset.q; runSearch(t.dataset.q); break;
    }
  });
  function syncChips() {
    $$(".cat-chips .chip").forEach((c) => {
      const h = c.getAttribute("href").replace("#", "");
      const on = (h === "shop" && F.cat === "all" && F.type === "all") || h === "shop-" + F.cat || (h === "shop-wholesale" && F.type === "Wholesale" && F.cat === "all");
      c.classList.toggle("on", on);
    });
  }
  function moveInk() {
    const on = $(".tab-btns button.on"), ink = $(".tab-btns .ink");
    if (on && ink) { ink.style.width = on.offsetWidth + "px"; ink.style.transform = `translateX(${on.offsetLeft}px)`; }
  }
  function rerenderCO(scroll) {
    const y = window.scrollY;
    $("#view").innerHTML = viewCheckout();
    if (scroll) { const top = $(".co").getBoundingClientRect().top + window.scrollY - 100; lenis ? lenis.scrollTo(top, { duration: .8 }) : window.scrollTo(0, top); }
    else window.scrollTo(0, y);
    if (anim && scroll) G.from("#coBody > *", { y: 30, opacity: 0, duration: .7, stagger: .08, ease: "expo.out" });
  }

  document.addEventListener("submit", (e) => {
    const f = e.target;
    e.preventDefault();
    if (f.id === "coForm") { if (validateCO()) { CO.step = 2; rerenderCO(true); } }
    else if (f.id === "joinForm") { const v = $("#joinEmail").value.trim(); if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { f.reset(); toast("Welcome to the community", "mailStar"); } else toast("Enter a valid email address", "mail"); }
    else if (f.id === "chatForm") {
      const inp = $("#chatInput"); const v = inp.value.trim(); if (!v) return; inp.value = ""; chatMsg(esc(v), "me");
      const lv = v.toLowerCase();
      const hit = QUICK.find(([q]) => q.toLowerCase().split(" ").some((w) => w.length > 3 && lv.includes(w)))
        || (/(price|cost|how much)/.test(lv) && ["", "Every price is on the product page and you can switch between Naira and Pounds at the top."])
        || (/(size|fit)/.test(lv) && QUICK[3]) || (/(deliver|ship|uk|london)/.test(lv) && QUICK[1]) || (/(order|track)/.test(lv) && QUICK[0]) || (/(bulk|wholesale|resell)/.test(lv) && QUICK[2]);
      botReply(hit ? hit[1] : `Thanks for your message. A member of the team will reply shortly. For the fastest answer, <a href="${waLink(v)}" target="_blank" rel="noopener">continue on WhatsApp</a>.`);
    }
    else if (f.id === "contactForm") {
      let ok = true;
      $$(".field", f).forEach((fl) => { const inp = $("input,select,textarea", fl); if (!inp.required) return; let g = inp.value.trim() !== ""; if (inp.type === "email") g = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value.trim()); fl.classList.toggle("err", !g); if (!g) ok = false; });
      if (ok) { f.reset(); toast("Message sent. We will reply soon.", "send"); }
    }
    else if (f.id === "authForm") {
      let ok = true;
      $$(".field", f).forEach((fl) => { const inp = $("input", fl); let g = inp.value.trim() !== ""; if (inp.type === "email") g = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value.trim()); if (inp.type === "password") g = inp.value.length >= 6; fl.classList.toggle("err", !g); if (!g) ok = false; });
      if (!ok) return;
      const email = $("#auEmail").value.trim();
      S.user = { name: authMode ? $("#auName").value.trim() : email.split("@")[0].replace(/^./, (c) => c.toUpperCase()), email };
      save("user"); render(true); toast(authMode ? "Account created" : "Signed in", "user");
    }
    else if (f.id === "trackForm") {
      const no = $("#trNo").value.trim().toUpperCase();
      const o = S.orders.find((x) => x.no === no);
      $("#trackOut").innerHTML = o ? `<div style="display:grid;gap:12px;margin-top:8px"><div class="opt-label">${o.no} <span>${fmt(o.total, o.cur)}</span></div>${timeline(o)}</div>` : `<p class="muted" style="margin:8px 0 0">We could not find order ${esc(no || "number")}. Check the number in your confirmation email or <a class="link-arrow" style="display:inline" href="${waLink("Hello Chicrestempire, I need help tracking my order.")}" target="_blank" rel="noopener">ask us on WhatsApp</a>.</p>`;
      if (anim) G.from("#trackOut .tl", { x: -20, opacity: 0, stagger: .1, duration: .6, ease: "expo.out" });
    }
    else if (f.id === "reviewForm") {
      const stars = +($("#starPick").dataset.v || 0);
      if (!stars) { toast("Choose a star rating first", "star"); return; }
      const pid = f.dataset.id;
      (S.reviews[pid] = S.reviews[pid] || []).unshift({ stars, name: $("#rvName").value.trim(), text: $("#rvText").value.trim() });
      save("reviews"); render(true); toast("Thanks for your review", "star");
      setTimeout(() => $$(".tab-btns button")[2]?.click(), 50);
    }
  });

  document.addEventListener("change", (e) => {
    if (e.target.id === "sortSel") { F.sort = e.target.value; paintShopGrid(true); }
  });
  document.addEventListener("input", (e) => {
    if (e.target.id === "searchInput") runSearch(e.target.value);
    if (e.target.id === "priceRange") { F.max = +e.target.value; $("#priceVal").textContent = fmt(F.max); clearTimeout(window._pr); window._pr = setTimeout(() => { paintShopGrid(false); const b = $('#filterDrawer .d-foot .btn:last-child'); if (b) b.textContent = `Show ${filtered().length} products`; }, 120); }
    const fl = e.target.closest && e.target.closest(".field.err"); if (fl) fl.classList.remove("err");
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeAll(); if (!$("#chat").hidden) toggleChat(); } if (e.key === "/" && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); openLayer("search"); } });

  /* Header behaviour */
  let lastY = 0;
  function onScroll(y) {
    const h = $("#header");
    h.classList.toggle("scrolled", y > 10);
    h.classList.toggle("hide", y > 400 && y > lastY + 4 && !OPEN.size);
    if (y < lastY - 4) h.classList.remove("hide");
    lastY = y;
  }

  /* ---------- Boot ---------- */
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  function boot() {
    paintStatic();
    renderCurrency($("#currency"));
    renderMenu();
    renderMega();
    renderFooter();
    renderCart();
    updateCounts();

    if (window.Lenis && !REDUCE) {
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
      lenis.on("scroll", ({ scroll }) => { onScroll(scroll); ST && ST.update(); });
      if (G) { G.ticker.add((t) => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }
      else { const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
    } else window.addEventListener("scroll", () => onScroll(window.scrollY), { passive: true });

    window.addEventListener("hashchange", navigate);
    window.addEventListener("resize", () => { $$(".currency").forEach(placePill); moveInk(); });
    navigate();

    const pre = $("#preloader");
    const done = () => { heroIntroReady = true; if (heroPending) { heroPending = false; heroIn(0, true); } };
    if (!anim) { pre.remove(); done(); return; }
    const kill = setTimeout(() => { pre.remove(); done(); }, 4500);
    G.timeline({ onComplete: () => { clearTimeout(kill); pre.remove(); } })
      .from("#preMark", { scale: 0, rotate: -135, duration: .9, ease: "back.out(1.8)" })
      .from("#preWord", { clipPath: "inset(0 100% 0 0)", x: -16, duration: 1, ease: "expo.out" }, "-=.45")
      .to("#preMark", { rotate: 18, duration: .5, ease: "power2.out" }, "-=.4")
      .from(".pre-sub", { opacity: 0, y: 10, duration: .6 }, "-=.4")
      .to(".pre-line i", { width: "100%", duration: .9, ease: "power2.inOut" }, "-=.5")
      .to("#preMark", { rotate: 0, duration: .4, ease: "power2.inOut" })
      .to(pre, { opacity: 0, scale: 1.04, duration: .7, ease: "power2.inOut" }, "-=.1")
      .add(done, "-=.6")
      .from(".header-in", { y: -20, opacity: 0, duration: .8, ease: "expo.out", clearProps: "transform,opacity" }, "-=.5");
  }
  const start = () => loadStore().then(boot);
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start) : start();
})();
