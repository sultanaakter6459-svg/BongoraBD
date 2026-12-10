/* BongoraBD — small vanilla JS only. Cart stored in localStorage.
   No framework, no tracking, no external requests. */
(function () {
  'use strict';
  var KEY = 'bongorabd_cart_v1';

  function readCart() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; }
    catch (e) { return []; }
  }
  function saveCart(items) { localStorage.setItem(KEY, JSON.stringify(items)); }

  function cartCount() {
    return readCart().reduce(function (n, i) { return n + (i.qty || 0); }, 0);
  }
  function updateBadge() {
    var els = document.querySelectorAll('[data-cart-count]');
    els.forEach(function (el) { el.textContent = String(cartCount()); });
  }
  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  // Add to cart — buttons carry data-name, data-price, data-id
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-add-to-cart]');
    if (!btn) return;
    var items = readCart();
    var id = btn.getAttribute('data-id') || btn.getAttribute('data-name');
    var found = items.find(function (i) { return i.id === id; });
    if (found) { found.qty += 1; }
    else {
      items.push({
        id: id,
        name: btn.getAttribute('data-name'),
        price: Number(btn.getAttribute('data-price') || 0),
        qty: 1
      });
    }
    saveCart(items); updateBadge();
    toast('Added to cart: ' + btn.getAttribute('data-name'));
  });

  // Cart page: render, quantity, remove, clear
  function money(n) { return '৳' + Number(n).toLocaleString('en-IN'); }
  function renderCart() {
    var body = document.getElementById('cart-items');
    if (!body) return;
    var items = readCart();
    var totalEl = document.getElementById('cart-total');
    var emptyEl = document.getElementById('cart-empty');
    if (!items.length) {
      body.innerHTML = '';
      if (emptyEl) emptyEl.hidden = false;
      if (totalEl) totalEl.textContent = money(0);
      return;
    }
    if (emptyEl) emptyEl.hidden = true;
    var total = 0;
    body.innerHTML = items.map(function (i) {
      total += i.price * i.qty;
      return '<tr><td>' + escapeHtml(i.name) + '</td><td>' + money(i.price) +
        '</td><td><button type="button" data-cart-dec="' + escapeHtml(i.id) + '" aria-label="Decrease quantity">−</button> ' +
        i.qty + ' <button type="button" data-cart-inc="' + escapeHtml(i.id) + '" aria-label="Increase quantity">+</button></td><td>' +
        money(i.price * i.qty) + '</td><td><button type="button" data-cart-remove="' +
        escapeHtml(i.id) + '">Remove</button></td></tr>';
    }).join('');
    if (totalEl) totalEl.textContent = money(total);
    // Checkout summary mirrors the same total
    var sum = document.getElementById('checkout-total');
    if (sum) sum.textContent = money(total);
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  document.addEventListener('click', function (e) {
    var inc = e.target.closest('[data-cart-inc]');
    var dec = e.target.closest('[data-cart-dec]');
    var rem = e.target.closest('[data-cart-remove]');
    var clear = e.target.closest('[data-cart-clear]');
    if (!inc && !dec && !rem && !clear) return;
    var items = readCart();
    if (inc) { var a = items.find(function (i) { return i.id === inc.getAttribute('data-cart-inc'); }); if (a) a.qty += 1; }
    if (dec) { var b = items.find(function (i) { return i.id === dec.getAttribute('data-cart-dec'); }); if (b) b.qty = Math.max(0, b.qty - 1); items = items.filter(function (i) { return i.qty > 0; }); }
    if (rem) { items = items.filter(function (i) { return i.id !== rem.getAttribute('data-cart-remove'); }); }
    if (clear) { items = []; toast('Cart cleared.'); }
    saveCart(items); updateBadge(); renderCart();
  });

  // Shop filters: category chips + text search
  function applyFilters() {
    var q = (document.getElementById('shop-search') || {}).value || '';
    q = q.trim().toLowerCase();
    var active = document.querySelector('.chip[aria-pressed="true"]');
    var cat = active ? active.getAttribute('data-filter') : 'all';
    document.querySelectorAll('[data-product]').forEach(function (card) {
      var okCat = cat === 'all' || card.getAttribute('data-category') === cat;
      var okQ = !q || card.textContent.toLowerCase().indexOf(q) !== -1;
      card.style.display = (okCat && okQ) ? '' : 'none';
    });
  }
  document.addEventListener('click', function (e) {
    var chip = e.target.closest('.chip[data-filter]');
    if (!chip) return;
    document.querySelectorAll('.chip[data-filter]').forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
    chip.setAttribute('aria-pressed', 'true');
    applyFilters();
  });
  var search = document.getElementById('shop-search');
  if (search) search.addEventListener('input', applyFilters);

  // Demo forms: never submit anywhere — show a local confirmation
  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form.hasAttribute('data-demo-form')) return;
    e.preventDefault();
    toast('Thanks! This is a demo form — nothing was sent.');
    form.reset();
  });

  // Mobile nav
  var menuBtn = document.getElementById('menu-btn');
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      var nav = document.getElementById('main-nav');
      var open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
  }

  updateBadge(); renderCart();
})();
