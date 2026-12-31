/* راد — small progressive enhancements for the WooCommerce theme. */
(function () {
  'use strict';

  var toggle = document.querySelector('.rad-menu-toggle');
  var nav = document.querySelector('.rad-mobile-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.hidden === false;
      nav.hidden = open;
      toggle.setAttribute('aria-expanded', String(!open));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !nav.hidden) {
        nav.hidden = true;
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  var form = document.querySelector('.rad-newsletter');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('[role="status"]');
      if (status) status.textContent = 'این نسخهٔ نمایشی است؛ ایمیلی ذخیره نشد.';
    });
  }
})();
