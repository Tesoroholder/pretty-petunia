/* Pretty Petunia — storefront logic (no server needed) */
(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem("pp_" + k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem("pp_" + k, JSON.stringify(v)); } catch { /* ignore */ } },
  };

  const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
  const catLabel = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.label]));

  const state = {
    currency: store.get("currency", STORE.base),
    cart: store.get("cart", []).filter((l) => byId[l.id]),
    wish: store.get("wish", []).filter((id) => byId[id]),
    filter: "all",
    query: "",
    sort: "featured",
  };
  if (!STORE.currencies[state.currency]) state.currency = STORE.base;

  /* ---------- Money ---------- */
  function fmt(ghs, cur = state.currency) {
    const c = STORE.currencies[cur];
    const v = ghs * c.rate;
    const whole = cur === "NGN" || cur === "GHS";
    const n = whole ? Math.round(v).toLocaleString("en-US")
                    : v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return c.symbol + n;
  }

  /* ---------- WhatsApp / links ---------- */
  const waUrl = (text) => `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}`;
  function openExternal(url) {
    const w = window.open(url, "_blank", "noopener");
    if (!w) location.href = url;
  }
  function wireStaticLinks() {
    $$("[data-wa]").forEach((a) => {
      a.href = waUrl(a.dataset.wa);
      a.target = "_blank";
      a.rel = "noopener";
    });
    $$(".js-phone").forEach((el) => (el.textContent = STORE.phoneDisplay));
    $$(".js-email").forEach((el) => (el.textContent = STORE.email));
    $$(".js-location").forEach((el) => (el.textContent = STORE.location));
    $$(".js-tel").forEach((a) => (a.href = "tel:+" + STORE.whatsapp));
    $$(".js-mail").forEach((a) => (a.href = "mailto:" + STORE.email));
    const nets = [
      ["whatsapp", "WhatsApp", waUrl("Hello Pretty Petunia!")],
      ["instagram", "Instagram", STORE.socials.instagram],
      ["tiktok", "TikTok", STORE.socials.tiktok],
      ["facebook", "Facebook", STORE.socials.facebook],
      ["youtube", "YouTube", STORE.socials.youtube],
      ["snapchat", "Snapchat", STORE.socials.snapchat],
    ].filter(([, , url]) => url);
    $$("[data-socials]").forEach((box) => {
      box.innerHTML = nets.map(([ic, label, url]) =>
        `<a class="social" href="${esc(url)}" target="_blank" rel="noopener" aria-label="${label}"><svg><use href="#i-${ic}"/></svg><span>${label}</span></a>`
      ).join("");
    });
    $("#year").textContent = new Date().getFullYear();
  }

  /* ---------- Placeholder artwork ---------- */
  const SHAPES = {
    dresses: '<path d="M40 8h20l-1 14c9 6 11 15 8 23l15 47H18l15-47c-3-8-1-17 8-23z"/><path d="M33 45h34" stroke="rgba(255,255,255,.5)" stroke-width="3" fill="none"/>',
    tops: '<path d="M30 16l12-6c3 6 13 6 16 0l12 6 16 16-11 11-9-6v50H34V37l-9 6-11-11z"/>',
    bottoms: '<path d="M30 10h40l6 82H58l-8-56-8 56H24z"/><path d="M30 18h40" stroke="rgba(255,255,255,.5)" stroke-width="3"/>',
    sets: '<path d="M33 6l9-4c2 4 14 4 16 0l9 4 12 12-8 8-6-4v18H35V22l-6 4-8-8z"/><path d="M35 50h30l5 46H56l-6-30-6 30H30z"/>',
    shoes: '<path d="M10 66c12 0 26-8 36-22 4-6 11-8 16-3l24 26c4 5 1 11-5 11H58c-7 0-12-5-17-5-7 0-12 7-24 7h-6c-5 0-6-14-1-14z"/><path d="M74 78l3 16h7l-1-16z"/>',
    bags: '<path d="M36 40c0-26 28-26 28 0" fill="none" stroke-width="5" stroke="currentColor"/><path d="M18 40h64l-6 50H24z"/><rect x="45" y="50" width="10" height="6" rx="2" fill="#d4af37"/>',
    accessories: '<circle cx="30" cy="52" r="16"/><circle cx="70" cy="52" r="16"/><path d="M46 50c3-4 5-4 8 0" fill="none" stroke="currentColor" stroke-width="4"/><path d="M14 46 6 38M86 46l8-8" stroke="currentColor" stroke-width="4"/>',
  };
  SHAPES.tees = SHAPES.tops; SHAPES.vintage = SHAPES.tops; SHAPES.outerwear = SHAPES.tops;
  function isLight(hex) {
    const n = parseInt(hex.replace("#", ""), 16);
    const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return (r * 299 + g * 587 + b * 114) / 1000 > 200;
  }
  function art(p, colorHex) {
    const hex = colorHex || (p.colors && p.colors[0] ? p.colors[0].hex : "#8b1a4a");
    const stroke = isLight(hex) ? ' stroke="#d9b3c4" stroke-width="1.5"' : "";
    return `<svg viewBox="0 0 100 100" aria-hidden="true" style="color:${hex}"><g fill="${hex}"${stroke}>${SHAPES[p.category] || SHAPES.dresses}</g></svg>`;
  }
  function media(p, colorHex) {
    const bg = "background:radial-gradient(circle at 50% 40%,#fff 0%,#fde8f1 55%,#f9cfe0 100%)";
    if (p.image) {
      return `<div class="ph" style="${bg}"><img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" onerror="this.replaceWith(document.createRange().createContextualFragment(this.dataset.fb))" data-fb='${art(p, colorHex).replace(/'/g, "&#39;")}'></div>`;
    }
    return `<div class="ph" style="${bg}">${art(p, colorHex)}</div>`;
  }

  /* ---------- Categories ---------- */
  function renderCategories() {
    $("#catGrid").innerHTML = CATEGORIES.map((c) => {
      const sample = PRODUCTS.find((p) => p.category === c.id);
      return `<button class="cat" data-cat="${c.id}">${sample ? media(sample) : ""}<span class="cat__label">${c.label} →</span></button>`;
    }).join("");
    $("#footerCats").innerHTML = CATEGORIES.map((c) => `<li><a href="#shop" data-cat="${c.id}">${c.label}</a></li>`).join("");
    $("#filterChips").innerHTML = [{ id: "all", label: "All" }, ...CATEGORIES]
      .map((c) => `<button class="chip${c.id === "all" ? " active" : ""}" data-filter="${c.id}">${c.label}</button>`).join("");
  }

  /* ---------- Products ---------- */
  function visibleProducts() {
    const q = state.query.trim().toLowerCase();
    let list = PRODUCTS.filter((p) =>
      (state.filter === "all" || p.category === state.filter) &&
      (!q || (p.name + " " + catLabel[p.category] + " " + (p.colors || []).map((c) => c.name).join(" ")).toLowerCase().includes(q))
    );
    if (state.sort === "low") list = [...list].sort((a, b) => a.price - b.price);
    if (state.sort === "high") list = [...list].sort((a, b) => b.price - a.price);
    if (state.sort === "new") list = [...list].sort((a, b) => (b.badge === "New") - (a.badge === "New"));
    if (state.sort === "sale") list = list.filter((p) => p.oldPrice);
    return list;
  }
  function priceHtml(p) {
    return `<div class="price"><strong>${fmt(p.price)}</strong>${p.oldPrice ? `<s>${fmt(p.oldPrice)}</s>` : ""}</div>`;
  }
  function renderProducts() {
    const list = visibleProducts();
    $("#productGrid").innerHTML = list.map((p) => {
      const on = state.wish.includes(p.id);
      return `<article class="card" data-id="${p.id}">
        <div class="card__media" data-open="${p.id}">
          ${media(p)}
          ${p.badge ? `<span class="badge badge--${esc(p.badge)}">${esc(p.badge)}</span>` : ""}
          <button class="wish-toggle${on ? " on" : ""}" data-wish="${p.id}" aria-label="${on ? "Remove from" : "Add to"} wishlist"><svg><use href="#i-heart${on ? "-fill" : ""}"/></svg></button>
        </div>
        <div class="card__body">
          <span class="card__cat">${catLabel[p.category]}</span>
          <h3 class="card__name" data-open="${p.id}">${esc(p.name)}</h3>
          ${priceHtml(p)}
          <div class="swatches">${(p.colors || []).map((c) => `<span class="swatch-dot" style="background:${c.hex}" title="${esc(c.name)}"></span>`).join("")}</div>
          <div class="card__add"><button class="btn btn--ghost" data-open="${p.id}">Choose options</button></div>
        </div>
      </article>`;
    }).join("");
    $("#emptyState").hidden = list.length > 0;
  }

  /* ---------- Product modal ---------- */
  let pd = null;
  function openProduct(id) {
    const p = byId[id];
    if (!p) return;
    pd = { p, size: p.sizes.length === 1 ? p.sizes[0] : null, color: p.colors[0]?.name || "", qty: 1 };
    renderPd();
    openLayer("#productModal");
  }
  function renderPd() {
    const { p, size, color, qty } = pd;
    const colorHex = (p.colors.find((c) => c.name === color) || {}).hex;
    const on = state.wish.includes(p.id);
    const clothing = !["shoes", "accessories"].includes(p.category);
    $("#pdContent").innerHTML = `
      <div class="pd__media">${media(p, colorHex)}</div>
      <div class="pd__info">
        <span class="card__cat">${catLabel[p.category]}${p.badge ? " • " + esc(p.badge) : ""}</span>
        <h3>${esc(p.name)}</h3>
        ${priceHtml(p)}
        <p class="pd__desc">${esc(p.description || "")}</p>
        ${p.colors.length ? `<div><div class="opt-label">Color: ${esc(color)}</div>
          <div class="opts">${p.colors.map((c) => `<button class="opt opt--color${c.name === color ? " active" : ""}" data-color="${esc(c.name)}"><i style="background:${c.hex}"></i>${esc(c.name)}</button>`).join("")}</div></div>` : ""}
        <div><div class="opt-label"><span>Size${size ? ": " + esc(size) : ""}</span>${p.sizes.length > 1 ? `<a href="#size-guide" data-close>Size guide</a>` : ""}</div>
          <div class="opts">${p.sizes.map((s) => `<button class="opt${s === size ? " active" : ""}" data-size="${esc(s)}">${esc(s)}</button>`).join("")}</div></div>
        <div class="pd__actions">
          <div class="qty"><button data-q="-1" aria-label="Decrease">−</button><span>${qty}</span><button data-q="1" aria-label="Increase">+</button></div>
          <button class="btn btn--primary" id="pdAdd"><svg class="ico"><use href="#i-bag"/></svg> Add to Bag</button>
          <button class="icon-btn wish-toggle${on ? " on" : ""}" style="position:static;box-shadow:0 0 0 1.5px var(--line)" data-wish="${p.id}" aria-label="Wishlist"><svg><use href="#i-heart${on ? "-fill" : ""}"/></svg></button>
        </div>
        <button class="btn btn--whatsapp" id="pdWa"><svg class="ico"><use href="#i-whatsapp"/></svg> Ask / Order this on WhatsApp</button>
        <div class="pd__perks">
          <span><svg class="ico"><use href="#i-truck"/></svg> Fast shipping across the USA — free over $75</span>
          <span><svg class="ico"><use href="#i-globe"/></svg> International shipping available</span>
          ${clothing ? `<span><svg class="ico"><use href="#i-ruler"/></svg> Not sure about size? DM us your measurements</span>` : ""}
        </div>
      </div>`;
  }
  $("#pdContent").addEventListener("click", (e) => {
    const t = e.target.closest("button,a");
    if (!t || !pd) return;
    if (t.dataset.size) { pd.size = t.dataset.size; renderPd(); }
    else if (t.dataset.color) { pd.color = t.dataset.color; renderPd(); }
    else if (t.dataset.q) { pd.qty = Math.max(1, Math.min(20, pd.qty + Number(t.dataset.q))); renderPd(); }
    else if (t.id === "pdAdd") {
      if (!pd.size) { toast("Please choose a size first"); $$(".opt[data-size]", $("#pdContent"))[0]?.parentElement.animate([{ transform: "translateX(-4px)" }, { transform: "translateX(4px)" }, { transform: "none" }], { duration: 250, iterations: 2 }); return; }
      addToCart(pd.p.id, pd.size, pd.color, pd.qty);
      closeLayers();
      openLayer("#cartDrawer");
    } else if (t.id === "pdWa") {
      const p = pd.p;
      openExternal(waUrl(`Hi Pretty Petunia! I'm interested in:\n\n*${p.name}*\nPrice: ${fmt(p.price)}\nColor: ${pd.color || "-"}\nSize: ${pd.size || "(please advise)"}\nQty: ${pd.qty}\n\nIs it available?`));
    }
  });

  /* ---------- Wishlist ---------- */
  function toggleWish(id) {
    const i = state.wish.indexOf(id);
    if (i >= 0) state.wish.splice(i, 1); else state.wish.push(id);
    store.set("wish", state.wish);
    toast(i >= 0 ? "Removed from wishlist" : "Saved to wishlist ♥");
    renderProducts(); renderWish(); updateCounts();
    if (pd && $("#productModal").classList.contains("open")) renderPd();
  }
  function renderWish() {
    const box = $("#wishItems");
    if (!state.wish.length) {
      box.innerHTML = `<div class="drawer-empty"><svg><use href="#i-heart"/></svg><p>Your wishlist is empty.<br/>Tap the ♥ on any item to save it.</p></div>`;
      return;
    }
    box.innerHTML = state.wish.map((id) => {
      const p = byId[id];
      return `<div class="line-item">
        <div class="line-item__img">${media(p)}</div>
        <div><p class="line-item__name">${esc(p.name)}</p><p class="line-item__meta">${catLabel[p.category]}</p>
          <button class="btn btn--primary" style="padding:.4em 1em;font-size:.78rem" data-open="${p.id}">Choose options</button></div>
        <div><div class="line-item__price">${fmt(p.price)}</div><button class="link-btn" data-wish="${p.id}">Remove</button></div>
      </div>`;
    }).join("");
  }

  /* ---------- Cart ---------- */
  const lineKey = (id, size, color) => `${id}|${size}|${color}`;
  function addToCart(id, size, color, qty = 1) {
    const key = lineKey(id, size, color);
    const line = state.cart.find((l) => l.key === key);
    if (line) line.qty = Math.min(20, line.qty + qty);
    else state.cart.push({ key, id, size, color, qty });
    saveCart();
    toast(`Added to bag: ${byId[id].name}`);
  }
  function saveCart() { store.set("cart", state.cart); renderCart(); updateCounts(); }
  const subtotal = () => state.cart.reduce((s, l) => s + byId[l.id].price * l.qty, 0);
  const itemCount = () => state.cart.reduce((s, l) => s + l.qty, 0);

  function renderCart() {
    const box = $("#cartItems");
    const n = itemCount();
    $("#cartHeadCount").textContent = n ? `(${n})` : "";
    $("#cartFoot").hidden = !n;
    if (!n) {
      box.innerHTML = `<div class="drawer-empty"><svg><use href="#i-bag"/></svg><p>Your bag is empty.</p><button class="btn btn--primary" data-close data-goto="#shop">Start Shopping</button></div>`;
      return;
    }
    box.innerHTML = state.cart.map((l) => {
      const p = byId[l.id];
      const hex = (p.colors.find((c) => c.name === l.color) || {}).hex;
      return `<div class="line-item" data-key="${esc(l.key)}">
        <div class="line-item__img">${media(p, hex)}</div>
        <div>
          <p class="line-item__name">${esc(p.name)}</p>
          <p class="line-item__meta">${l.color ? esc(l.color) + " • " : ""}Size ${esc(l.size)}</p>
          <div class="qty"><button data-lq="-1" aria-label="Decrease">−</button><span>${l.qty}</span><button data-lq="1" aria-label="Increase">+</button></div>
        </div>
        <div><div class="line-item__price">${fmt(p.price * l.qty)}</div><button class="link-btn" data-remove>Remove</button></div>
      </div>`;
    }).join("");
    $("#cartSubtotal").textContent = fmt(subtotal());
  }
  $("#cartItems").addEventListener("click", (e) => {
    const item = e.target.closest("[data-key]");
    if (!item) return;
    const line = state.cart.find((l) => l.key === item.dataset.key);
    if (!line) return;
    const q = e.target.closest("[data-lq]");
    if (q) {
      line.qty += Number(q.dataset.lq);
      if (line.qty < 1) state.cart = state.cart.filter((l) => l !== line);
      else line.qty = Math.min(20, line.qty);
      saveCart();
    } else if (e.target.closest("[data-remove]")) {
      state.cart = state.cart.filter((l) => l !== line);
      saveCart();
    }
  });

  function updateCounts() {
    const c = itemCount();
    $("#cartCount").textContent = c || "";
    $("#wishCount").textContent = state.wish.length || "";
  }

  /* ---------- Shipping info ---------- */
  function zoneFee(z, sub) { return z.freeOver && sub >= z.freeOver ? 0 : z.fee; }
  function renderShipping() {
    const li = (z) => `<li><span>${esc(z.label)}<small>${esc(z.days)}</small></span><strong>${fmt(z.fee)}${z.freeOver ? `<small>Free over ${fmt(z.freeOver)}</small>` : ""}</strong></li>`;
    $("#shipLocal").innerHTML = STORE.shipping.filter((z) => z.group === "USA").map(li).join("");
    $("#shipIntl").innerHTML = STORE.shipping.filter((z) => z.group !== "USA").map(li).join("") ;
    $("#payRow").innerHTML = STORE.payments.map((p) => `<span>${esc(p)}</span>`).join("");
  }

  /* ---------- Checkout ---------- */
  const form = $("#checkoutForm");
  const scope = () => form.scope.value;
  function fillZones() {
    const local = scope() === "USA";
    const zones = STORE.shipping.filter((z) => (z.group === "USA") === local);
    $("#zoneSelect").innerHTML = zones.map((z) => `<option value="${z.id}">${esc(z.label)} — ${fmt(zoneFee(z, subtotal()))}</option>`).join("");
    $("#countryField").hidden = local;
    form.country.required = !local;
    $("#paymentSelect").innerHTML = STORE.payments
      .filter((p) => local || !/cash on delivery/i.test(p))
      .map((p) => `<option${!local && /paypal/i.test(p) ? " selected" : ""}>${esc(p)}</option>`).join("");
    form.phone.placeholder = local ? "+1 …" : "+44 / +234 / +233 …";
    renderSummary();
  }
  function currentZone() { return STORE.shipping.find((z) => z.id === form.zone.value) || STORE.shipping[0]; }
  function totals() {
    const sub = subtotal();
    const z = currentZone();
    const ship = zoneFee(z, sub);
    return { sub, z, ship, total: sub + ship };
  }
  function renderSummary() {
    const { sub, z, ship, total } = totals();
    const intl = z.group !== "USA";
    $("#checkoutSummary").innerHTML = `
      ${state.cart.map((l) => `<div class="row"><span>${esc(byId[l.id].name)} × ${l.qty}</span><span>${fmt(byId[l.id].price * l.qty)}</span></div>`).join("")}
      <div class="row" style="margin-top:.3rem"><span>Subtotal</span><strong>${fmt(sub)}</strong></div>
      <div class="row"><span>Delivery (${esc(z.label)})${intl ? " — estimate" : ""}</span><strong>${ship ? fmt(ship) : "FREE"}</strong></div>
      <div class="row total"><span>Total</span><strong>${fmt(total)}</strong></div>
      ${state.currency !== STORE.base ? `<p class="muted small" style="margin:0">≈ ${fmt(total, STORE.base)} — final amount confirmed on WhatsApp.</p>` : ""}`;
  }
  form.addEventListener("change", (e) => {
    if (e.target.name === "scope") fillZones();
    if (e.target.name === "zone") renderSummary();
  });

  function validate() {
    let ok = true;
    $$("input,select,textarea", form).forEach((el) => {
      if (el.type === "radio") return;
      const bad = el.required && !el.closest("[hidden]") && !el.value.trim();
      el.classList.toggle("invalid", bad);
      if (bad && ok) { el.focus(); ok = false; }
    });
    if (!ok) toast("Please fill in the required fields");
    return ok;
  }
  function orderText() {
    const f = Object.fromEntries(new FormData(form));
    const { sub, z, ship, total } = totals();
    const ref = "PP-" + Date.now().toString(36).toUpperCase().slice(-6);
    const lines = state.cart.map((l, i) => {
      const p = byId[l.id];
      return `${i + 1}. ${p.name}\n    Color: ${l.color || "-"} | Size: ${l.size} | Qty: ${l.qty}\n    ${fmt(p.price * l.qty)}`;
    });
    const cur = state.currency !== STORE.base ? ` (≈ ${fmt(total, STORE.base)})` : "";
    return {
      ref,
      text: [
        `🛍️ *NEW ORDER — Pretty Petunia*`,
        `Order ref: *${ref}*`,
        ``,
        `*Items*`,
        ...lines,
        ``,
        `Subtotal: ${fmt(sub)}`,
        `Delivery (${z.label}): ${ship ? fmt(ship) : "FREE"}${z.group !== "USA" ? " (estimate)" : ""}`,
        `*Total: ${fmt(total)}*${cur}`,
        ``,
        `*Customer*`,
        `Name: ${f.name}`,
        `Phone/WhatsApp: ${f.phone}`,
        f.email ? `Email: ${f.email}` : null,
        ``,
        `*Delivery* — ${f.scope === "USA" ? "🇺🇸 Domestic (USA)" : "🌍 International"}`,
        f.scope !== "USA" ? `Country: ${f.country}` : null,
        `City/Town: ${f.city}`,
        `Address: ${f.address}`,
        ``,
        `Payment: ${f.payment}`,
        f.notes ? `Notes: ${f.notes}` : null,
        ``,
        `Please confirm availability and payment details. Thank you! 💕`,
      ].filter((x) => x !== null).join("\n"),
    };
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!state.cart.length || !validate()) return;
    const { ref, text } = orderText();
    openExternal(waUrl(text));
    afterOrder(ref);
  });
  $("#emailOrderBtn").addEventListener("click", () => {
    if (!state.cart.length || !validate()) return;
    const { ref, text } = orderText();
    location.href = `mailto:${STORE.email}?subject=${encodeURIComponent("New order " + ref)}&body=${encodeURIComponent(text.replace(/\*/g, ""))}`;
    afterOrder(ref);
  });
  function afterOrder(ref) {
    $("#checkoutSummary").innerHTML = `
      <strong style="color:var(--wine)">Almost done! 🎉</strong>
      <span>Your order <b>${ref}</b> has been prepared. Press <b>Send</b> in WhatsApp (or your email app) to submit it. We'll reply to confirm stock, delivery and payment.</span>
      <button type="button" class="btn btn--primary" id="clearAfter" style="margin-top:.4rem">I've sent it — clear my bag</button>`;
    $("#clearAfter").addEventListener("click", () => {
      state.cart = [];
      saveCart();
      closeLayers();
      toast("Thank you for shopping with Pretty Petunia ♥");
    });
  }

  /* ---------- Layers (drawers & modals) ---------- */
  let lastFocus = null;
  function openLayer(sel) {
    closeLayers(true);
    lastFocus = document.activeElement;
    const el = $(sel);
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
    $("#overlay").hidden = false;
    document.body.classList.add("locked");
    setTimeout(() => el.querySelector("button, input, select")?.focus({ preventScroll: true }), 50);
  }
  function closeLayers(silent) {
    $$(".drawer.open, .modal.open").forEach((el) => { el.classList.remove("open"); el.setAttribute("aria-hidden", "true"); });
    $("#overlay").hidden = true;
    document.body.classList.remove("locked");
    if (!silent && lastFocus) lastFocus.focus?.({ preventScroll: true });
  }

  /* ---------- Toast ---------- */
  let toastT;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove("show"), 2400);
  }

  /* ---------- Currency ---------- */
  function initCurrency() {
    const sel = $("#currencySelect");
    sel.innerHTML = Object.keys(STORE.currencies).map((c) => `<option value="${c}"${c === state.currency ? " selected" : ""}>${c}</option>`).join("");
    sel.addEventListener("change", () => {
      state.currency = sel.value;
      store.set("currency", state.currency);
      renderAll();
      if (pd && $("#productModal").classList.contains("open")) renderPd();
      if ($("#checkoutModal").classList.contains("open")) fillZones();
      toast(`Prices now shown in ${state.currency}`);
    });
  }

  function renderAll() { renderProducts(); renderCart(); renderWish(); renderShipping(); updateCounts(); }

  /* ---------- Global events ---------- */
  function setFilter(id) {
    state.filter = id;
    $$(".chip").forEach((c) => c.classList.toggle("active", c.dataset.filter === id));
    renderProducts();
  }
  document.addEventListener("click", (e) => {
    const t = e.target;
    const wish = t.closest("[data-wish]");
    if (wish) { e.preventDefault(); e.stopPropagation(); toggleWish(wish.dataset.wish); return; }
    const open = t.closest("[data-open]");
    if (open) { openProduct(open.dataset.open); return; }
    const cat = t.closest("[data-cat]");
    if (cat) { e.preventDefault(); setFilter(cat.dataset.cat); $("#shop").scrollIntoView({ behavior: "smooth" }); return; }
    const chip = t.closest("[data-filter]");
    if (chip) { setFilter(chip.dataset.filter); return; }
    if (t.closest("[data-close]") || t === $("#overlay")) {
      const go = t.closest("[data-goto]")?.dataset.goto;
      const anchor = t.closest('a[href^="#"]');
      closeLayers();
      if (go) $(go).scrollIntoView({ behavior: "smooth" });
      if (anchor) { e.preventDefault(); $(anchor.getAttribute("href"))?.scrollIntoView({ behavior: "smooth" }); }
      return;
    }
    if (t.closest(".mobile-nav a")) $("#mobileNav").classList.remove("open");
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLayers(); });

  $("#cartBtn").addEventListener("click", () => openLayer("#cartDrawer"));
  $("#wishBtn").addEventListener("click", () => openLayer("#wishDrawer"));
  $("#checkoutBtn").addEventListener("click", () => {
    if (!state.cart.length) return;
    openLayer("#checkoutModal");
    fillZones();
  });
  $("#returnsLink").addEventListener("click", (e) => { e.preventDefault(); openLayer("#infoModal"); });
  $("#menuBtn").addEventListener("click", () => $("#mobileNav").classList.toggle("open"));

  // search (header bar + shop field stay in sync)
  const searchbar = $("#searchbar");
  $("#searchBtn").addEventListener("click", () => { searchbar.classList.toggle("open"); if (searchbar.classList.contains("open")) $("#searchInput").focus(); });
  $("#searchClose").addEventListener("click", () => searchbar.classList.remove("open"));
  function onSearch(v, from) {
    state.query = v;
    if (from !== "shop") $("#shopSearch").value = v;
    if (from !== "top") $("#searchInput").value = v;
    renderProducts();
  }
  $("#searchInput").addEventListener("input", (e) => {
    onSearch(e.target.value, "top");
    $("#shop").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("#shopSearch").addEventListener("input", (e) => onSearch(e.target.value, "shop"));
  $("#sortSelect").addEventListener("change", (e) => { state.sort = e.target.value; renderProducts(); });

  $("#joinForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#joinName").value.trim();
    openExternal(waUrl(`Hi Pretty Petunia! My name is ${name}. Please add me to your broadcast list for new arrivals & deals 💕`));
  });

  /* ---------- Init ---------- */
  wireStaticLinks();
  renderCategories();
  initCurrency();
  renderAll();
})();
