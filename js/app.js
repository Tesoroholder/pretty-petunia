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
  const deptOf = (id) => COLLECTION.find((d) => d.id === id);
  const catOf = (p) => deptOf(p.dept)?.cats.find((c) => c.id === p.category);
  const typeOf = (p) => catOf(p)?.subs?.find((s) => s.id === p.type);
  const labelOf = (p) => [deptOf(p.dept)?.label, catOf(p)?.label].filter(Boolean).join(" / ");
  const LOCAL = "Ghana"; // shipping group treated as domestic

  const state = {
    currency: store.get("cur", STORE.base),
    cart: store.get("cart", []).filter((l) => byId[l.id]),
    wish: store.get("wish", []).filter((id) => byId[id]),
    path: null, // null = home page, [] = everything, or [dept, category, type]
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
    window.open(url, "_blank", "noopener");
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

  /* ---------- Photos ---------- */
  const noPhoto = '<svg aria-hidden="true"><use href="#i-hanger"/></svg>';
  function media(p) {
    if (!p.image) return `<div class="ph">${noPhoto}</div>`;
    return `<div class="ph"><img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" onerror="this.outerHTML=this.dataset.fb" data-fb='${noPhoto}'></div>`;
  }

  /* ---------- Menu & home page ---------- */
  const href = (...path) => "#" + path.join("/");
  let menuDept = COLLECTION[0].id;
  function renderMenu() {
    $("#menuTabs").innerHTML = COLLECTION.map((d) =>
      `<button class="menu__tab${d.id === menuDept ? " active" : ""}" data-menu="${d.id}" aria-pressed="${d.id === menuDept}">${esc(d.label)}</button>`).join("");
    const d = deptOf(menuDept);
    $("#menuList").innerHTML = `<li><a href="${href(d.id)}">View all</a></li>` + d.cats.map((c) =>
      `<li><a href="${href(d.id, c.id)}">${esc(c.label)}</a>${c.subs ? `<ul>${c.subs.map((s) =>
        `<li><a href="${href(d.id, c.id, s.id)}">${esc(s.label)}</a></li>`).join("")}</ul>` : ""}</li>`).join("");
  }
  function renderHome() {
    const w = COLLECTION[0];
    $("#deptPanels").innerHTML = HOME_PANELS.map((x) =>
      `<a class="panel" href="${href(w.id, x.cat)}"><img src="${esc(x.image)}" alt=""><span>${esc(x.label)}</span></a>`).join("");
    const dresses = w.cats.find((c) => c.id === "dresses");
    $("#dressTypes").innerHTML = (dresses?.subs || []).map((s) => {
      const p = PRODUCTS.find((x) => x.dept === w.id && x.category === dresses.id && x.type === s.id);
      return p ? `<a class="tile" href="${href(w.id, dresses.id, s.id)}">${media({ ...p, name: s.label + " dresses" })}<span>${esc(s.label)}</span></a>` : "";
    }).join("");
    $("#footerCats").innerHTML = HOME_PANELS.map((x) => `<li><a href="${href(w.id, x.cat)}">${esc(x.label)}</a></li>`).join("") + '<li><a href="#shop">View all</a></li>';
  }

  /* ---------- Products ---------- */
  // Words must match from their start, so "men" does not find "women".
  const EXTRA = { pants: "trousers", tops: "tee tshirt", jackets: "outerwear", innerwear: "inners inner underwear undies", briefs: "panties knickers", sleepwear: "pajamas pyjamas nightwear" };
  const index = Object.fromEntries(PRODUCTS.map((p) =>
    [p.id, " " + [p.name, labelOf(p), typeOf(p)?.label, EXTRA[p.category], EXTRA[p.type], (p.sizes.includes("XXL") || p.sizes === SZ.waistPlus) ? "plus size curvy xxl" : "", ...(p.colors || []).map((c) => c.name)].join(" ").toLowerCase().replace(/[^a-z0-9]+/g, " ")]));
  const words = () => state.query.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

  function visibleProducts() {
    const q = words();
    let list;
    if (q.length) list = PRODUCTS.filter((p) => q.every((w) => index[p.id].includes(" " + w)));
    else if (!state.path) list = PRODUCTS.filter((p) => p.badge === "New");
    else {
      const [d, c, t] = state.path;
      list = PRODUCTS.filter((p) => (!d || p.dept === d) && (!c || p.category === c) && (!t || p.type === t));
    }
    if (state.sort === "low") list = [...list].sort((a, b) => a.price - b.price);
    if (state.sort === "high") list = [...list].sort((a, b) => b.price - a.price);
    if (state.sort === "new") list = [...list].sort((a, b) => (b.badge === "New") - (a.badge === "New"));
    if (state.sort === "sale") list = list.filter((p) => p.oldPrice);
    return list;
  }
  function priceHtml(p) {
    return `<div class="price"><strong>${fmt(p.price)}</strong>${p.oldPrice ? `<s>${fmt(p.oldPrice)}</s>` : ""}</div>`;
  }
  function card(p) {
    const on = state.wish.includes(p.id);
    return `<article class="card" data-id="${p.id}">
        <div class="card__media" data-open="${p.id}">
          ${media(p)}
          ${p.badge ? `<span class="badge badge--${esc(p.badge)}">${esc(p.badge)}</span>` : ""}
        </div>
        <div class="card__body">
          <h3 class="card__name"><button data-open="${p.id}">${esc(p.name)}</button></h3>
          <button class="wish-toggle${on ? " on" : ""}" data-wish="${p.id}" aria-label="${on ? "Remove from" : "Add to"} wishlist"><svg><use href="#i-heart${on ? "-fill" : ""}"/></svg></button>
          ${priceHtml(p)}
        </div>
      </article>`;
  }
  // Split a page into its next level: all > departments > types > styles.
  function groups() {
    const [d, c, t] = state.path;
    if (t) return null;
    if (!d) return COLLECTION.map((x) => ({ ...x, path: [x.id], has: (p) => p.dept === x.id }));
    if (!c) return deptOf(d).cats.map((x) => ({ ...x, path: [d, x.id], has: (p) => p.category === x.id }));
    return deptOf(d).cats.find((x) => x.id === c).subs?.map((x) => ({ ...x, path: [d, c, x.id], has: (p) => p.type === x.id })) || null;
  }
  function renderProducts() {
    const q = words().length > 0;
    const home = !state.path && !q;
    document.body.dataset.view = home ? "home" : "browse";
    const list = visibleProducts();
    const [d, c, t] = state.path || [];
    const dept = d && deptOf(d), cat = c && dept.cats.find((x) => x.id === c), type = t && cat.subs.find((x) => x.id === t);

    $("#shopTitle").textContent = q ? `Results for “${state.query.trim()}”` : home ? "New In" : type ? (cat.id === "dresses" ? `${type.label} Dresses` : cat.id === "innerwear" ? type.label : `${type.label} ${cat.label}`) : cat ? cat.label : dept ? dept.label : "All Products";
    $("#crumbs").innerHTML = home || q ? "" : ['<a href="#top">Home</a>',
      dept && `<a href="${href(d)}">${esc(dept.label)}</a>`,
      cat && `<a href="${href(d, c)}">${esc(cat.label)}</a>`,
      type && `<span>${esc(type.label)}</span>`].filter(Boolean).join(" / ");
    const link = (label, path, active) => `<a class="chip${active ? " active" : ""}"${active ? ' aria-current="page"' : ""} href="${path}">${esc(label)}</a>`;
    $("#catLinks").innerHTML = home || q ? "" : dept
      ? link("View all", href(d), !cat) + dept.cats.map((x) => link(x.label, href(d, x.id), x === cat)).join("")
      : link("View all", "#shop", true) + COLLECTION.map((x) => link(x.label, href(x.id), false)).join("");
    $("#typeLinks").innerHTML = !q && cat?.subs ? link("All", href(d, c), !type) + cat.subs.map((x) => link(x.label, href(d, c, x.id), x === type)).join("") : "";
    $$(".nav a").forEach((a) => a.classList.toggle("active", !q && a.getAttribute("href") === href(...(state.path || []).slice(0, 2))));
    $("#shopCount").textContent = home ? "" : `${list.length} item${list.length === 1 ? "" : "s"}`;

    const split = !home && !q && state.sort === "featured" && groups();
    const grid = (items) => `<div class="product-grid">${items.map(card).join("")}</div>`;
    $("#products").innerHTML = !split ? grid(list) : split.map((g) => {
      const items = list.filter(g.has);
      return items.length ? `<section class="group"><div class="group__head"><h3>${esc(g.label)}</h3><a href="${href(...g.path)}">View all (${items.length})</a></div>${grid(d ? items : items.slice(0, 8))}</section>` : "";
    }).join("");
    $("#emptyState").hidden = list.length > 0;
    document.title = home ? PAGE_TITLE : `${$("#shopTitle").textContent}${cat ? " – " + dept.label : ""} | ${STORE.name}`;
  }

  /* ---------- Pages (each section has its own link, e.g. #women/dresses/midi) ---------- */
  const PAGE_TITLE = document.title;
  function route(first) {
    const raw = location.hash.slice(1);
    const [d, c, t] = (raw === "shop" && COLLECTION.length === 1 ? COLLECTION[0].id : raw).split("/");
    const dept = deptOf(d);
    if (dept) {
      const cat = dept.cats.find((x) => x.id === c);
      const type = cat?.subs?.find((x) => x.id === t);
      state.path = [d, cat && c, type && t].filter(Boolean);
    } else if (raw === "shop") state.path = [];
    else if (raw === "" || raw === "top") state.path = null;
    else { if (first) renderProducts(); return; } // ordinary link such as #shipping
    if (dept) { menuDept = d; renderMenu(); }
    state.query = ""; $("#searchInput").value = "";
    renderProducts();
    if (!first || raw) window.scrollTo({ top: 0, behavior: "instant" });
  }
  window.addEventListener("hashchange", () => route());

  /* ---------- Product modal ---------- */
  let pd = null;
  function openProduct(id) {
    const p = byId[id];
    if (!p) return;
    pd = { p, size: p.sizes.length === 1 ? p.sizes[0] : null, color: p.colors[0]?.name || "", qty: 1 };
    renderPd();
    openLayer("#productModal");
  }
  // Size help: the customer types measurements into a ready-made message.
  const sizeHelpUrl = (p) => waUrl(`Hi ${STORE.name}! Please help me choose my innerwear size.\n\nItem: ${p ? p.name : ""}\n${
    !p || p.type !== "briefs" ? "Bust: \n" : ""}${
    !p || p.type === "bras" || p.type === "sports" ? "Under bust: \n" : ""}${
    !p || p.type === "briefs" || p.type === "sleepwear" ? "Waist: \nHips: \n" : ""}\n(Measurements only, in inches or cm. Please do not send photos.)`);
  $("#sizeHelp").addEventListener("click", (e) => { e.preventDefault(); openExternal(sizeHelpUrl()); });
  function renderPd() {
    const { p, size, color, qty } = pd;
    const on = state.wish.includes(p.id);
    const inner = p.category === "innerwear";
    const clothing = !inner && !["shoes", "bags", "accessories"].includes(p.category);
    $("#pdContent").innerHTML = `
      <div class="pd__media">${media(p)}</div>
      <div class="pd__info">
        <span class="card__cat">${esc(labelOf(p))}${p.badge ? " • " + esc(p.badge) : ""}</span>
        <h3>${esc(p.name)}</h3>
        ${priceHtml(p)}
        <p class="pd__desc">${esc(p.description || "")}</p>
        ${p.category === "innerwear" ? `<p class="muted small">No returns or exchanges on innerwear, for hygiene reasons. Wrong or damaged item? Message us within 48 hours.</p>` : ""}
        ${p.colors.length ? `<div><div class="opt-label">Colour: ${esc(color)}</div>
          <div class="opts">${p.colors.map((c) => `<button class="opt opt--color${c.name === color ? " active" : ""}" data-color="${esc(c.name)}"><i style="background:${c.hex}"></i>${esc(c.name)}</button>`).join("")}</div></div>` : ""}
        <div><div class="opt-label"><span>Size${size ? ": " + esc(size) : ""}</span>${p.sizes.length > 1 ? `<a href="#${inner ? "innerwear-size" : "size-guide"}" data-close>Size guide</a>` : ""}</div>
          <div class="opts">${p.sizes.map((s) => `<button class="opt${s === size ? " active" : ""}" data-size="${esc(s)}">${esc(s)}</button>`).join("")}</div>
          ${inner && p.sizes.length > 1 ? `<button class="size-help" id="pdSize"><svg class="ico"><use href="#i-ruler"/></svg> Size help on WhatsApp</button><p class="muted small">Send measurements only, no photos.</p>` : ""}</div>
        <div class="pd__actions">
          <div class="qty"><button data-q="-1" aria-label="Decrease">−</button><span>${qty}</span><button data-q="1" aria-label="Increase">+</button></div>
          <button class="btn btn--primary" id="pdAdd"><svg class="ico"><use href="#i-bag"/></svg> Add to Bag</button>
          <button class="icon-btn wish-toggle${on ? " on" : ""}" data-wish="${p.id}" aria-label="Wishlist"><svg><use href="#i-heart${on ? "-fill" : ""}"/></svg></button>
        </div>
        <button class="btn btn--whatsapp" id="pdWa"><svg class="ico"><use href="#i-whatsapp"/></svg> Ask / Order this on WhatsApp</button>
        <div class="pd__perks">
          <span><svg class="ico"><use href="#i-truck"/></svg> ${freeText()}</span>
          <span><svg class="ico"><use href="#i-globe"/></svg> We also deliver outside Ghana</span>
          ${clothing ? `<span><svg class="ico"><use href="#i-ruler"/></svg> Not sure about size? Send us your measurements on WhatsApp</span>` : ""}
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
    } else if (t.id === "pdSize") {
      openExternal(sizeHelpUrl(pd.p));
    } else if (t.id === "pdWa") {
      const p = pd.p;
      openExternal(waUrl(`Hi Pretty Petunia! I'm interested in:\n\n*${p.name}*\nPrice: ${fmt(p.price)}\nColour: ${pd.color || "-"}\nSize: ${pd.size || "(please advise)"}\nQty: ${pd.qty}\n\nIs it available?`));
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
        <div><p class="line-item__name">${esc(p.name)}</p><p class="line-item__meta">${esc(labelOf(p))}</p>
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
      box.innerHTML = `<div class="drawer-empty"><svg><use href="#i-bag"/></svg><p>Your bag is empty.</p><button class="btn btn--primary" data-close>Start Shopping</button></div>`;
      return;
    }
    box.innerHTML = state.cart.map((l) => {
      const p = byId[l.id];
      return `<div class="line-item" data-key="${esc(l.key)}">
        <div class="line-item__img">${media(p)}</div>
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
  function freeText() {
    const z = STORE.shipping.find((x) => x.group === LOCAL && x.freeOver);
    return z ? `Free delivery in ${z.label} on orders over ${fmt(z.freeOver)}` : "Delivery across Ghana";
  }
  function renderShipping() {
    $$(".js-free").forEach((el) => (el.textContent = freeText()));
    const li = (z) => `<li><span>${esc(z.label)}<small>${esc(z.days)}</small></span><strong>${fmt(z.fee)}${z.freeOver ? `<small>Free over ${fmt(z.freeOver)}</small>` : ""}</strong></li>`;
    $("#shipLocal").innerHTML = STORE.shipping.filter((z) => z.group === LOCAL).map(li).join("");
    $("#shipIntl").innerHTML = STORE.shipping.filter((z) => z.group !== LOCAL).map(li).join("") ;
    $("#payRow").innerHTML = STORE.payments.map((p) => `<span>${esc(p)}</span>`).join("");
  }

  /* ---------- Checkout ---------- */
  const form = $("#checkoutForm");
  const scope = () => form.scope.value;
  function fillZones() {
    const local = scope() === LOCAL;
    const zones = STORE.shipping.filter((z) => (z.group === LOCAL) === local);
    $("#zoneSelect").innerHTML = zones.map((z) => `<option value="${z.id}">${esc(z.label)} — ${fmt(zoneFee(z, subtotal()))}</option>`).join("");
    $("#countryField").hidden = local;
    $("#gpsField").hidden = !local;
    if (!local) form.gps.value = "";
    $("#cityLabel").textContent = local ? "Town & region*" : "City & postcode*";
    $("#addressLabel").textContent = local ? "Address / landmark*" : "Street address*";
    form.country.required = !local;
    fillPayments();
    form.phone.placeholder = local ? "e.g. 024 123 4567" : "With country code, e.g. +44 …";
    renderSummary();
  }
  // Cash on delivery is only offered in the "accra" zone.
  function fillPayments() {
    const local = scope() === LOCAL, chosen = form.payment.value;
    $("#paymentSelect").innerHTML = STORE.payments
      .filter((p) => form.zone.value === "accra" || !/cash on delivery/i.test(p))
      .filter((p) => !local || !/international/i.test(p))
      .map((p) => `<option${p === chosen || (!chosen && !local && /paypal/i.test(p)) ? " selected" : ""}>${esc(p)}</option>`).join("");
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
    const intl = z.group !== LOCAL;
    $("#checkoutSummary").innerHTML = `
      ${state.cart.map((l) => `<div class="row"><span>${esc(byId[l.id].name)} × ${l.qty}</span><span>${fmt(byId[l.id].price * l.qty)}</span></div>`).join("")}
      <div class="row" style="margin-top:.3rem"><span>Subtotal</span><strong>${fmt(sub)}</strong></div>
      <div class="row"><span>Delivery (${esc(z.label)})${intl ? " — estimate" : ""}</span><strong>${ship ? fmt(ship) : "FREE"}</strong></div>
      <div class="row total"><span>Total</span><strong>${fmt(total)}</strong></div>
      ${state.currency !== STORE.base ? `<p class="muted small" style="margin:0">≈ ${fmt(total, STORE.base)} — final amount confirmed on WhatsApp.</p>` : ""}`;
  }
  form.addEventListener("change", (e) => {
    if (e.target.name === "scope") fillZones();
    if (e.target.name === "zone") { fillPayments(); renderSummary(); }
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
      return `${i + 1}. ${p.name}\n    Colour: ${l.color || "-"} | Size: ${l.size} | Qty: ${l.qty}\n    ${fmt(p.price * l.qty)}`;
    });
    const cur = state.currency !== STORE.base ? ` (≈ ${fmt(total, STORE.base)})` : "";
    return {
      ref,
      text: [
        `*NEW ORDER — Pretty Petunia*`,
        `Order ref: *${ref}*`,
        ``,
        `*Items*`,
        ...lines,
        ``,
        `Subtotal: ${fmt(sub)}`,
        `Delivery (${z.label}): ${ship ? fmt(ship) : "FREE"}${z.group !== LOCAL ? " (estimate)" : ""}`,
        `*Total: ${fmt(total)}*${cur}`,
        ``,
        `*Customer*`,
        `Name: ${f.name}`,
        `Phone/WhatsApp: ${f.phone}`,
        f.email ? `Email: ${f.email}` : null,
        ``,
        `*Delivery* — ${f.scope === LOCAL ? "🇬🇭 Within Ghana" : "🌍 International"}`,
        f.scope !== LOCAL ? `Country: ${f.country}` : null,
        `${f.scope === LOCAL ? "Town & Region" : "City"}: ${f.city}`,
        `Address: ${f.address}`,
        f.gps ? `GhanaPost GPS: ${f.gps}` : null,
        ``,
        `Payment: ${f.payment}`,
        f.notes ? `Notes: ${f.notes}` : null,
        ``,
        `Please confirm availability and payment details. Thank you!`,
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
      <strong style="color:var(--wine)">Almost done</strong>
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
      store.set("cur", state.currency);
      renderAll();
      if (pd && $("#productModal").classList.contains("open")) renderPd();
      if ($("#checkoutModal").classList.contains("open")) fillZones();
      toast(`Prices now shown in ${state.currency}`);
    });
  }

  function renderAll() { renderProducts(); renderCart(); renderWish(); renderShipping(); updateCounts(); }

  /* ---------- Global events ---------- */
  document.addEventListener("click", (e) => {
    const t = e.target;
    const wish = t.closest("[data-wish]");
    if (wish) { e.preventDefault(); e.stopPropagation(); toggleWish(wish.dataset.wish); return; }
    const open = t.closest("[data-open]");
    if (open) { openProduct(open.dataset.open); return; }
    const tab = t.closest("[data-menu]");
    if (tab) { menuDept = tab.dataset.menu; renderMenu(); $("#menuTabs .active").focus(); return; }
    if (t.closest("#menuDrawer a")) { closeLayers(true); return; }
    if (t.closest("[data-close]") || t === $("#overlay")) {
      const anchor = t.closest('a[href^="#"]');
      closeLayers();
      if (anchor) { e.preventDefault(); $(anchor.getAttribute("href"))?.scrollIntoView({ behavior: "instant" }); }
    }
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
  $("#menuBtn").addEventListener("click", () => openLayer("#menuDrawer"));

  const searchbar = $("#searchbar");
  const endSearch = () => { searchbar.classList.remove("open"); if (state.query) { state.query = ""; $("#searchInput").value = ""; renderProducts(); } };
  $("#searchBtn").addEventListener("click", () => { if (searchbar.classList.contains("open")) endSearch(); else { searchbar.classList.add("open"); $("#searchInput").focus(); } });
  $("#searchClose").addEventListener("click", endSearch);
  $("#searchInput").addEventListener("input", (e) => { state.query = e.target.value; renderProducts(); window.scrollTo({ top: 0, behavior: "instant" }); });
  $("#sortSelect").addEventListener("change", (e) => { state.sort = e.target.value; renderProducts(); });

  $("#joinForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#joinName").value.trim();
    openExternal(waUrl(`Hi Pretty Petunia! My name is ${name}. Please add me to your broadcast list for new arrivals & deals`));
  });

  /* ---------- Init ---------- */
  wireStaticLinks();
  renderMenu();
  renderHome();
  initCurrency();
  route(true);
  renderAll();
})();
