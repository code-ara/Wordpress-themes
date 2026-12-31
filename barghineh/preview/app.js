(function () {
  "use client";
  const catalog = window.BARGINEH_CATALOG;
  if (!catalog) return;

  const state = { category: "", weight: "", sort: "", q: "", detailSlug: null };
  const cartKey = "barghineh-gh-pages-demo-cart";

  const fa = (v) => String(v).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]);
  const toman = (v) => `${Number(v).toLocaleString("fa-IR")} تومان`;
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  let cart = [];
  try {
    const saved = JSON.parse(localStorage.getItem(cartKey) || "[]");
    if (Array.isArray(saved)) cart = saved;
  } catch {}

  const saveCart = () => {
    try { localStorage.setItem(cartKey, JSON.stringify(cart)); } catch {}
  };

  const getProduct = (slug) => catalog.products.find((p) => p.slug === slug);
  const catName = (slug) => (catalog.categories.find((c) => c.slug === slug) || {}).name || "";

  const nav = document.getElementById("category-nav");
  const cards = document.getElementById("category-cards");
  const weightFilters = document.getElementById("weight-filters");
  const sortFilters = document.getElementById("sort-filters");
  const grid = document.getElementById("product-grid");
  const empty = document.getElementById("empty-state");
  const title = document.getElementById("listing-title");

  function renderNav() {
    nav.innerHTML = [["", "همه محصولات"], ...catalog.categories.map((c) => [c.slug, c.name]), ["__track", "نصب وردپرس"]]
      .map(([slug, label]) => `<li><a href="${slug === "__track" ? "https://github.com/code-ara/Wordpress-themes/tree/main/barghineh" : "#products"}" ${slug === "__track" ? 'target="_blank" rel="noopener noreferrer"' : `data-category="${slug}"`}>${esc(label)}</a></li>`).join("");
    cards.innerHTML = catalog.categories.map((c) => `<a class="bq-cat ${state.category === c.slug ? "active" : ""}" href="#products" data-category="${c.slug}"><img src="../assets/images/${c.image}.jpg" alt="" loading="lazy">${esc(c.name)}</a>`).join("");
  }

  function renderFilters() {
    weightFilters.innerHTML = [["", "سبک و سنگین"], ["heavy", "سنگین"], ["light", "سبک"]].map(([value, label]) =>
      `<button type="button" class="bq-chip ${state.weight === value ? "is-active" : ""}" data-weight="${value}">${label}</button>`).join("");
    sortFilters.innerHTML = [["", "پیش‌فرض"], ["cheap", "ارزان‌تر"], ["expensive", "گران‌تر"]].map(([value, label]) =>
      `<button type="button" class="bq-chip ${state.sort === value ? "is-active" : ""}" data-sort="${value}">${label}</button>`).join("");
  }

  function renderProducts() {
    let items = catalog.products.filter((p) => {
      if (state.category && p.category !== state.category) return false;
      if (state.weight && p.weight !== state.weight) return false;
      if (state.q) {
        const term = state.q.trim().toLowerCase();
        if (!`${p.name} ${p.brand} ${p.summary} ${catName(p.category)}`.toLowerCase().includes(term)) return false;
      }
      return true;
    });
    if (state.sort === "cheap") items = [...items].sort((a, b) => (a.salePrice ?? a.price) - (b.salePrice ?? b.price));
    if (state.sort === "expensive") items = [...items].sort((a, b) => (b.salePrice ?? b.price) - (a.salePrice ?? a.price));

    title.textContent = state.q ? `نتایج «${state.q}»` : state.category ? catName(state.category) : state.weight === "heavy" ? "لوازم سنگین" : state.weight === "light" ? "لوازم سبک" : "همه محصولات";
    grid.innerHTML = items.map((p) => {
      const off = p.salePrice ? Math.round((1 - p.salePrice / p.price) * 100) : 0;
      return `<li class="bq-card">
        ${off ? `<span class="bq-off">٪${fa(off)}</span>` : ""}
        <button type="button" class="bq-card-media bq-open" data-slug="${p.slug}" style="border:0;background:#fff;cursor:pointer">
          <img src="../assets/images/${p.image}.jpg" alt="${esc(p.name)}" loading="lazy">
        </button>
        <div class="bq-card-body">
          <div class="bq-meta"><span>${esc(catName(p.category))}</span>${p.energy ? `<span class="bq-energy">انرژی <bdi>${esc(p.energy)}</bdi></span>` : ""}</div>
          <h3><button type="button" class="bq-link bq-open" data-slug="${p.slug}" style="color:inherit;text-align:right;font:inherit;font-size:inherit;line-height:inherit;cursor:pointer">${esc(p.name)}</button></h3>
          <div class="bq-tags"><span class="bq-tag">${p.weight === "heavy" ? "باربری و نصب رایگان" : "ارسال پستی"}</span></div>
          <div class="bq-price">${p.salePrice ? `<del>${toman(p.price)}</del>` : ""}<strong>${toman(p.salePrice ?? p.price)}</strong></div>
          <button type="button" class="bq-btn bq-btn-block" data-add="${p.slug}">افزودن به سبد</button>
        </div>
      </li>`;
    }).join("");
    empty.hidden = items.length > 0;
    grid.hidden = items.length === 0;
    renderNav();
    renderFilters();
  }

  const detailBackdrop = document.getElementById("detail-backdrop");
  const detailClose = document.getElementById("detail-close");
  const detailAdd = document.getElementById("detail-add");

  function openDetail(slug) {
    const p = getProduct(slug);
    if (!p) return;
    state.detailSlug = slug;
    document.getElementById("detail-image").src = `../assets/images/${p.image}.jpg`;
    document.getElementById("detail-image").alt = p.name;
    document.getElementById("detail-meta").innerHTML = `<span>${esc(catName(p.category))}</span>${p.energy ? `<span class="bq-energy">انرژی <bdi>${esc(p.energy)}</bdi></span>` : ""}`;
    document.getElementById("detail-title").textContent = p.name;
    document.getElementById("detail-summary").textContent = p.summary;
    document.getElementById("detail-price").innerHTML = `${p.salePrice ? `<del>${toman(p.price)}</del>` : ""}<strong>${toman(p.salePrice ?? p.price)}</strong>`;
    document.getElementById("detail-ship").textContent = p.weight === "heavy" ? "کالای سنگین: حمل باربری و نصب رایگان" : "کالای سبک: ارسال پستی، رایگان برای خرید بالای ۵ میلیون تومان";
    document.getElementById("detail-specs").innerHTML = [["برند", p.brand], ...p.specs].map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("");
    detailBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeDetail() {
    detailBackdrop.hidden = true;
    state.detailSlug = null;
    document.body.style.overflow = "";
  }

  const cartDrawer = document.getElementById("cart-drawer");
  const cartBackdrop = document.getElementById("cart-backdrop");
  function openCart() {
    renderCart();
    cartDrawer.classList.add("open");
    cartDrawer.setAttribute("aria-hidden", "false");
    cartBackdrop.hidden = false;
  }
  function closeCart() {
    cartDrawer.classList.remove("open");
    cartDrawer.setAttribute("aria-hidden", "true");
    cartBackdrop.hidden = true;
  }

  function addToCart(slug) {
    const p = getProduct(slug);
    if (!p) return;
    const found = cart.find((i) => i.slug === slug);
    if (found) found.qty = Math.min(found.qty + 1, p.stock);
    else cart.push({ slug, qty: 1 });
    saveCart();
    renderCart();
    openCart();
  }

  function renderCart() {
    const count = cart.reduce((sum, i) => sum + i.qty, 0);
    document.getElementById("cart-count").textContent = fa(count);
    const subtotal = cart.reduce((sum, i) => {
      const p = getProduct(i.slug);
      return sum + (p ? (p.salePrice ?? p.price) * i.qty : 0);
    }, 0);
    const hasHeavy = cart.some((i) => getProduct(i.slug)?.weight === "heavy");
    const shippingCost = cart.length === 0 || hasHeavy || subtotal >= 5_000_000 ? 0 : 90_000;
    document.getElementById("cart-subtotal").textContent = toman(subtotal);
    document.getElementById("cart-shipping").textContent = !cart.length ? "—" : shippingCost ? toman(shippingCost) : hasHeavy ? "باربری و نصب رایگان" : "پستی رایگان";
    document.getElementById("cart-total").textContent = toman(subtotal + shippingCost);
    const list = document.getElementById("cart-items");
    if (!cart.length) {
      list.innerHTML = `<div class="bq-empty">سبد خرید خالی است.</div>`;
      return;
    }
    list.innerHTML = cart.map((item) => {
      const p = getProduct(item.slug);
      if (!p) return "";
      return `<div class="bq-line">
        <img src="../assets/images/${p.image}.jpg" alt="" width="64" height="64">
        <div><b>${esc(p.name)}</b><div>${toman(p.salePrice ?? p.price)}</div>
          <div class="bq-qty"><button type="button" data-qty="${p.slug}" data-delta="1">+</button><span>${fa(item.qty)}</span><button type="button" data-qty="${p.slug}" data-delta="-1">−</button></div>
        </div>
      </div>`;
    }).join("");
  }

  document.getElementById("search-form").addEventListener("submit", (e) => {
    e.preventDefault();
    state.q = document.getElementById("bq-q").value.trim();
    state.category = "";
    renderProducts();
    document.getElementById("products").scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("category-nav").addEventListener("click", (e) => {
    const link = e.target.closest("[data-category]");
    if (!link) return;
    state.category = link.dataset.category;
    state.weight = "";
    state.q = "";
    document.getElementById("bq-q").value = "";
    renderProducts();
  });
  document.getElementById("category-cards").addEventListener("click", (e) => {
    const link = e.target.closest("[data-category]");
    if (!link) return;
    state.category = link.dataset.category;
    state.weight = "";
    renderProducts();
  });

  weightFilters.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-weight]");
    if (!btn) return;
    state.weight = btn.dataset.weight;
    state.category = "";
    renderProducts();
  });
  sortFilters.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-sort]");
    if (!btn) return;
    state.sort = btn.dataset.sort;
    renderProducts();
  });
  document.getElementById("reset-filters").addEventListener("click", () => {
    state.category = "";
    state.weight = "";
    state.sort = "";
    state.q = "";
    document.getElementById("bq-q").value = "";
    renderProducts();
  });
  document.querySelectorAll("[data-weight-jump]").forEach((btn) => btn.addEventListener("click", () => {
    state.weight = btn.dataset.weightJump;
    state.category = "";
    renderProducts();
    document.getElementById("products").scrollIntoView({ behavior: "smooth" });
  }));

  grid.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) return addToCart(add.dataset.add);
    const open = e.target.closest("[data-slug]");
    if (open) openDetail(open.dataset.slug);
  });

  detailClose.addEventListener("click", closeDetail);
  detailBackdrop.addEventListener("click", (e) => { if (e.target === detailBackdrop) closeDetail(); });
  detailAdd.addEventListener("click", () => { if (state.detailSlug) addToCart(state.detailSlug); });

  document.getElementById("cart-toggle").addEventListener("click", openCart);
  document.getElementById("cart-close").addEventListener("click", closeCart);
  cartBackdrop.addEventListener("click", closeCart);
  document.getElementById("cart-items").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-qty]");
    if (!btn) return;
    const item = cart.find((i) => i.slug === btn.dataset.qty);
    if (!item) return;
    item.qty += Number(btn.dataset.delta);
    if (item.qty < 1) cart = cart.filter((i) => i.slug !== item.slug);
    saveCart();
    renderCart();
  });
  document.getElementById("demo-order").addEventListener("click", () => {
    const res = document.getElementById("demo-result");
    res.textContent = cart.length ? "این یک پیش‌نمایش استاتیک است. برای ثبت سفارش واقعی، قالب وردپرس را نصب و فعال کنید." : "ابتدا یک کالا به سبد اضافه کنید.";
    res.hidden = false;
  });

  renderProducts();
  renderCart();
})();
