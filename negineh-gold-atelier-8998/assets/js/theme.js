(function () {
  'use strict';

  var toggle = document.querySelector('[data-ng-menu-toggle]');
  var mobileMenu = document.querySelector('[data-ng-mobile-menu]');
  if (toggle && mobileMenu) {
    toggle.addEventListener('click', function () {
      mobileMenu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', mobileMenu.classList.contains('open') ? 'true' : 'false');
    });
  }

  var searchToggle = document.querySelector('[data-ng-search-toggle]');
  var searchBox = document.querySelector('[data-ng-search-box]');
  if (searchToggle && searchBox) {
    searchToggle.addEventListener('click', function () {
      searchBox.classList.toggle('open');
      if (searchBox.classList.contains('open')) {
        var input = searchBox.querySelector('input');
        if (input) input.focus();
      }
    });
  }

  // Product gallery thumbnail switcher
  document.querySelectorAll('[data-ng-thumbs]').forEach(function (group) {
    var main = group.querySelector('[data-ng-main-image]');
    group.querySelectorAll('img[data-src]').forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        if (main) main.src = thumb.getAttribute('data-src');
        group.querySelectorAll('img').forEach(function (img) { img.classList.remove('active'); });
        thumb.classList.add('active');
      });
    });
  });

  // Theme rate refresh AJAX
  var rateRefresh = document.querySelector('[data-ng-rate-refresh]');
  if (rateRefresh && window.NG_SHOP) {
    rateRefresh.addEventListener('click', function () {
      rateRefresh.disabled = true;
      rateRefresh.textContent = 'در حال به‌روزرسانی…';
      fetch(NG_SHOP.ajaxUrl, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
        body: new URLSearchParams({ action: 'ng_refresh_rates', nonce: NG_SHOP.nonce })
      })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (data.success && data.data && data.data.html) {
            var container = document.querySelector('[data-ng-rate-card]');
            if (container) container.innerHTML = data.data.html;
          }
          rateRefresh.disabled = false;
          rateRefresh.textContent = 'به‌روزرسانی نرخ ↻';
        })
        .catch(function () {
          rateRefresh.disabled = false;
          rateRefresh.textContent = 'تلاش دوباره ↻';
        });
    });
  }

  // Demo cart drawer backed by WordPress AJAX + cookie.
  var drawer = document.querySelector('[data-ng-cart-drawer]');
  var overlay = document.querySelector('[data-ng-cart-overlay]');
  var cartItemsEl = document.querySelector('[data-ng-cart-items]');
  var cartCountEl = document.querySelector('[data-ng-cart-count]');
  var cartTotalEl = document.querySelector('[data-ng-cart-total]');

  function openCart() {
    if (drawer) drawer.classList.add('open');
    if (overlay) overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeCart() {
    if (drawer) drawer.classList.remove('open');
    if (overlay) overlay.classList.remove('open');
    document.body.style.overflow = '';
  }
  var openBtn = document.querySelector('[data-ng-open-cart]');
  var closeBtn = document.querySelector('[data-ng-close-cart]');
  if (openBtn) openBtn.addEventListener('click', openCart);
  if (closeBtn) closeBtn.addEventListener('click', closeCart);
  if (overlay) overlay.addEventListener('click', closeCart);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeCart(); });

  function formatToman(value) {
    return Math.round(Number(value || 0)).toLocaleString('en-US') + ' تومان';
  }

  function renderCart(cart) {
    var count = 0;
    var total = 0;
    if (cart && cartItemsEl) {
      cartItemsEl.innerHTML = '';
      Object.keys(cart).forEach(function (slug) {
        var row = cart[slug];
        count += Number(row.qty || 1);
        total += Number(row.price || 0) * Number(row.qty || 1);
        var el = document.createElement('div');
        el.className = 'ng-cart-row';
        el.innerHTML = '<img src="' + row.image + '" alt="">' +
          '<div class="ng-cart-row-info"><strong>' + row.title + '</strong>' +
          '<span class="ng-muted">' + Number(row.qty) + ' عدد · ' + formatToman(row.price) + '</span>' +
          '<div style="margin-top:6px"><button type="button" data-remove-cart="' + slug + '">حذف</button></div></div>';
        cartItemsEl.appendChild(el);
      });
      cartItemsEl.querySelectorAll('[data-remove-cart]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var slug = btn.getAttribute('data-remove-cart');
          fetch(NG_SHOP.ajaxUrl, {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
            body: new URLSearchParams({ action: 'ng_remove_cart', slug: slug, nonce: NG_SHOP.nonce })
          }).then(function (r) { return r.json(); }).then(function (data) {
            if (data.success) {
              renderCart(data.data.cart);
              updateCount(data.data.count);
            }
          });
        });
      });
    }
    if (cartTotalEl) cartTotalEl.textContent = formatToman(total);
    return count;
  }
  function updateCount(count) {
    if (cartCountEl) cartCountEl.textContent = String(count);
  }

  document.querySelectorAll('[data-ng-add-cart]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!window.NG_SHOP) return;
      btn.disabled = true;
      fetch(NG_SHOP.ajaxUrl, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
        body: new URLSearchParams({ action: 'ng_add_cart', slug: btn.getAttribute('data-ng-add-cart'), nonce: NG_SHOP.nonce })
      })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (data.success) {
            renderCart(data.data.cart);
            updateCount(data.data.count);
            openCart();
          }
          btn.disabled = false;
        })
        .catch(function () { btn.disabled = false; });
    });
  });
})();
