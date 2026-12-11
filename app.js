/* دار الذهب storefront */
(function () {
  var D = window.DATA; if (!D) return;
  var WA = D.site.wa || '201063705088';
  var P = D.products, CATS = D.cats;
  var money = function (n) { return n.toLocaleString('en-US') + ' ج.م'; };
  var byId = function (id) { return P.filter(function (p) { return p.id === id; })[0]; };
  var catName = function (id) { var c = CATS.filter(function (x) { return x.id === id; })[0]; return c ? c.name : ''; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); };

  /* cart */
  var KEY = 'gold_cart_v1', cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { cart = []; }
  var keyOf = function (l) { return l.id + '::' + (l.opt || ''); };
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} paintCart(); }
  function addToCart(id, opt, qty) {
    var line = cart.filter(function (l) { return keyOf(l) === id + '::' + (opt || ''); })[0];
    if (line) line.qty += (qty || 1); else cart.push({ id: id, opt: opt || '', qty: qty || 1 });
    persist(); toast('اتضافت للسلة');
  }
  function setQty(k, d) { cart = cart.map(function (l) { if (keyOf(l) === k) l.qty += d; return l; }).filter(function (l) { return l.qty > 0; }); persist(); }
  function removeLine(k) { cart = cart.filter(function (l) { return keyOf(l) !== k; }); persist(); }
  var count = function () { return cart.reduce(function (s, l) { return s + l.qty; }, 0); };
  var total = function () { return cart.reduce(function (s, l) { var p = byId(l.id); return s + (p ? p.price : 0) * l.qty; }, 0); };

  function paintCart() {
    var c = document.getElementById('cartCount'), q = document.getElementById('cartQty');
    if (c) { c.textContent = count(); c.style.display = count() ? 'grid' : 'none'; }
    if (q) q.textContent = count();
    var body = document.getElementById('cartBody'), tot = document.getElementById('cartTotal');
    if (!body) return;
    if (!cart.length) body.innerHTML = '<p class="drawer-empty">السلة فاضية.<br>اختار قطعة من المجموعة.</p>';
    else body.innerHTML = cart.map(function (l) {
      var p = byId(l.id); if (!p) return '';
      return '<div class="line"><img src="' + p.imgs[0] + '" alt="' + esc(p.name) + '">' +
        '<div><a class="line-name" href="product.html?id=' + p.id + '">' + esc(p.name) + '</a>' +
        (l.opt ? '<div class="line-opt">' + esc(l.opt) + '</div>' : '') +
        '<div class="line-qty"><button data-q="-1" data-k="' + esc(keyOf(l)) + '">−</button><span>' + l.qty + '</span><button data-q="1" data-k="' + esc(keyOf(l)) + '">+</button></div>' +
        '<button class="line-rm" data-rm="' + esc(keyOf(l)) + '">شيل</button></div>' +
        '<div class="line-price">' + money(p.price * l.qty) + '</div></div>';
    }).join('');
    if (tot) tot.textContent = money(total());
    var co = document.getElementById('checkoutBtn');
    if (co) {
      var txt = 'مرحبًا دار الذهب، عايز أطلب:\n' + cart.map(function (l) {
        var p = byId(l.id); return '• ' + (p ? p.name : l.id) + (l.opt ? ' (' + l.opt + ')' : '') + ' × ' + l.qty;
      }).join('\n') + '\n\nالإجمالي: ' + money(total());
      co.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(txt);
      co.style.opacity = cart.length ? 1 : .45; co.style.pointerEvents = cart.length ? 'auto' : 'none';
    }
  }

  function drawer(open) {
    var d = document.getElementById('drawer'), s = document.getElementById('scrim');
    if (!d) return;
    d.classList.toggle('on', open); s.classList.toggle('on', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }
  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('on'); }, 2000);
  }

  /* cards */
  function card(p) {
    var badge = p.badge ? '<span class="pcard-badge">' + esc(p.badge) + '</span>' : '';
    return '<a class="pcard rv" href="product.html?id=' + p.id + '">' +
      '<div class="pcard-img"><img loading="lazy" src="' + p.imgs[0] + '" alt="' + esc(p.name) + '">' + badge +
      '<button class="pcard-add" data-add="' + p.id + '">أضف للسلة</button></div>' +
      '<div class="pcard-body"><span class="pcard-name">' + esc(p.name) + '</span>' +
      '<span class="pcard-price">' + money(p.price) + (p.old ? '<s class="old">' + money(p.old) + '</s>' : '') + '</span></div></a>';
  }
  function bindAdds(root) {
    (root || document).querySelectorAll('[data-add]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); addToCart(b.getAttribute('data-add'), '', 1); drawer(true); });
    });
  }
  function reveal() {
    var els = document.querySelectorAll('.rv');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -6% 0px', threshold: .05 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* home */
  var rail = document.getElementById('rail');
  if (rail) {
    rail.innerHTML = CATS.map(function (c) {
      var first = P.filter(function (p) { return p.cat === c.id; })[0];
      var n = P.filter(function (p) { return p.cat === c.id; }).length;
      return '<a class="col-card rv" href="shop.html?cat=' + c.id + '"><img loading="lazy" src="' + (first ? first.imgs[0] : '') + '" alt="' + esc(c.name) + '">' +
        '<span><b>' + esc(c.name) + '</b><i>' + n + ' قطع</i></span></a>';
    }).join('');
  }
  var edGrid = document.getElementById('edGrid');
  if (edGrid) {
    var picks = P.filter(function (p) { return p.featured; }).slice(0, 4);
    if (picks.length < 4) picks = P.slice(0, 4);
    edGrid.innerHTML = picks.map(function (p) {
      return '<a class="ed rv" href="product.html?id=' + p.id + '">' +
        '<div class="ed-img"><img loading="lazy" src="' + p.imgs[0] + '" alt="' + esc(p.name) + '">' +
        (p.badge ? '<span class="ed-tag">' + esc(p.badge) + '</span>' : '') + '</div>' +
        '<div class="ed-body"><h3>' + esc(p.name) + '</h3>' +
        '<span class="price">' + money(p.price) + '</span>' +
        '<div class="ed-specs">' + p.specs.slice(0, 3).map(function (s) { return '<span>' + esc(s[0]) + ': ' + esc(s[1]) + '</span>'; }).join('') + '</div>' +
        '<span class="link-gold">شوف القطعة ←</span></div></a>';
    }).join('');
  }

  /* shop */
  var shopGrid = document.getElementById('shopGrid');
  if (shopGrid) {
    var params = new URLSearchParams(location.search);
    var state = { cat: params.get('cat') || 'all', sort: params.get('sort') || 'featured', q: '', max: null };
    var chips = document.getElementById('chips');
    chips.innerHTML = '<button class="' + (state.cat === 'all' ? 'on' : '') + '" data-cat="all">الكل</button>' +
      CATS.map(function (c) { return '<button class="' + (state.cat === c.id ? 'on' : '') + '" data-cat="' + c.id + '">' + esc(c.name) + '</button>'; }).join('');
    function paint() {
      var list = P.filter(function (p) { return (state.cat === 'all' || p.cat === state.cat) && (!state.q || p.name.indexOf(state.q) > -1) && (!state.max || p.price <= state.max); });
      if (state.sort === 'low') list.sort(function (a, b) { return a.price - b.price; });
      if (state.sort === 'high') list.sort(function (a, b) { return b.price - a.price; });
      if (state.sort === 'new') list.reverse();
      shopGrid.innerHTML = list.map(card).join('');
      var rc = document.getElementById('resultCount');
      if (rc) rc.innerHTML = '<span class="mono">' + list.length + ' قطعة' + (state.cat !== 'all' ? ' — ' + esc(catName(state.cat)) : '') + '</span>';
      if (!list.length) shopGrid.innerHTML = '<p class="empty">مفيش قطع في البحث ده.</p>';
      bindAdds(shopGrid); reveal();
    }
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('[data-cat]'); if (!b) return;
      state.cat = b.getAttribute('data-cat');
      chips.querySelectorAll('button').forEach(function (c) { c.classList.toggle('on', c === b); });
      paint();
    });
    var search = document.getElementById('search');
    if (search) search.addEventListener('input', function () { state.q = search.value.trim(); paint(); });
    var sort = document.getElementById('sort');
    if (sort) { sort.value = state.sort; sort.addEventListener('change', function () { state.sort = sort.value; paint(); }); }
    /* price filter, range taken from the real prices on the shelf */
    var priceMax = document.getElementById('priceMax');
    var priceOut = document.getElementById('priceOut');
    if (priceMax) {
      var all = P.map(function (p) { return p.price; });
      var lo = Math.floor(Math.min.apply(null, all) / 100) * 100;
      var hi = Math.ceil(Math.max.apply(null, all) / 100) * 100;
      priceMax.min = lo; priceMax.max = hi; priceMax.step = 100; priceMax.value = hi;
      state.max = hi;
      var setOut = function () { if (priceOut) priceOut.textContent = priceMax.value + ' ج.م'; };
      setOut();
      priceMax.addEventListener('input', function () {
        state.max = +priceMax.value;
        setOut();
        paint();
      });
    }
    paint();
  }

  /* product */
  var pdp = document.getElementById('pdp');
  if (pdp) {
    var pid = new URLSearchParams(location.search).get('id');
    var p = byId(pid) || P[0];
    document.title = p.name + ' — دار الذهب';
    var optVals = (p.opt && p.opt.values) ? p.opt.values : null;
    var optSel = optVals ? optVals[0].n : '', qty = 1;
    function priceNow() {
      var d = 0;
      if (optVals) { var v = optVals.filter(function (x) { return x.n === optSel; })[0]; d = v ? (v.d || 0) : 0; }
      return p.price + d;
    }
    function renderPdp() {
      pdp.innerHTML =
        '<div class="gal"><div class="gal-main"><img id="galMain" src="' + p.imgs[0] + '" alt="' + esc(p.name) + '"></div>' +
        '<div class="gal-thumbs">' + p.imgs.map(function (src, i) { return '<button class="' + (i === 0 ? 'on' : '') + '" data-i="' + i + '"><img src="' + src + '" alt=""></button>'; }).join('') + '</div></div>' +
        '<div class="pdp-info"><span class="lat">' + esc(catName(p.cat)) + ' · ' + p.id.toUpperCase() + '</span>' +
        '<h1 class="pdp-name">' + esc(p.name) + '</h1>' +
        '<div class="stars">★ ' + p.rating + ' · ' + p.reviews + ' تقييم · ' + esc(p.stock || 'متوفر') + '</div>' +
        '<div class="pdp-price">' + money(priceNow()) + (p.old ? '<s class="old">' + money(p.old) + '</s>' : '') + '</div>' +
        '<p class="pdp-short">' + esc(p.desc) + '</p>' +
        (optVals ? '<div class="opt-row"><span class="mono">' + esc(p.opt.label) + '</span><div class="opt-vals">' +
          optVals.map(function (v) { return '<button data-opt="' + esc(v.n) + '" class="' + (v.n === optSel ? 'on' : '') + '">' + esc(v.n) + (v.d ? ' (+' + v.d + ')' : '') + '</button>'; }).join('') + '</div></div>' : '') +
        '<div class="buy-row"><div class="qty"><button id="qMinus">−</button><span id="qVal">1</span><button id="qPlus">+</button></div>' +
        '<button class="btn btn-emerald" id="addBtn">أضف للسلة — ' + money(priceNow()) + '</button></div>' +
        '<a class="btn btn-line btn-block" target="_blank" rel="noopener" href="https://wa.me/' + WA + '?text=' + encodeURIComponent('مرحبًا دار الذهب، عايز أستفسر عن ' + p.name) + '">اسأل عن القطعة على واتساب ↗</a>' +
        '<table class="specs">' + p.specs.map(function (s) { return '<tr><td>' + esc(s[0]) + '</td><td>' + esc(s[1]) + '</td></tr>'; }).join('') + '</table>' +
        '<div class="acc"><details open><summary>الشحن والتأمين <span>−</span></summary><p>توصيل مؤمَّن لكل المحافظات (١٢٠ ج.م) خلال ٢–٣ أيام، أو استلام من فرع الحسين بدون رسوم. الشحنة مؤمَّنة بقيمتها.</p></details>' +
        '<details><summary>الاستبدال والاسترداد <span>+</span></summary><p>استبدال أو استرداد خلال ١٤ يوم بالفاتورة، بشرط عدم الاستخدام وسلامة الشهادة. المصنعية بتتحسب على القطعة البديلة.</p></details>' +
        '<details><summary>الوزن والمصنعية <span>+</span></summary><p>الوزن بيتقاس قدامك على ميزان معاير. المصنعية مكتوبة في الفاتورة، ومفيش أي نسبة مخفية.</p></details></div>' +
        '</div>';
      pdp.querySelectorAll('.gal-thumbs button').forEach(function (b) {
        b.addEventListener('click', function () {
          pdp.querySelectorAll('.gal-thumbs button').forEach(function (x) { x.classList.toggle('on', x === b); });
          document.getElementById('galMain').src = p.imgs[+b.getAttribute('data-i')];
        });
      });
      pdp.querySelectorAll('[data-opt]').forEach(function (b) { b.addEventListener('click', function () { optSel = b.getAttribute('data-opt'); renderPdp(); }); });
      document.getElementById('qMinus').addEventListener('click', function () { qty = Math.max(1, qty - 1); document.getElementById('qVal').textContent = qty; });
      document.getElementById('qPlus').addEventListener('click', function () { qty = Math.min(9, qty + 1); document.getElementById('qVal').textContent = qty; });
      document.getElementById('addBtn').addEventListener('click', function () { addToCart(p.id, optSel, qty); drawer(true); });
    }
    renderPdp();
    var mb = document.getElementById('mobileBuy');
    if (mb) {
      mb.innerHTML = '<span class="price">' + money(p.price) + '</span><button class="btn btn-emerald">أضف للسلة</button>';
      mb.querySelector('button').addEventListener('click', function () { addToCart(p.id, optSel, qty); drawer(true); });
    }
    var rel = document.getElementById('related');
    if (rel) {
      var same = P.filter(function (x) { return x.cat === p.cat && x.id !== p.id; });
      var fill = P.filter(function (x) { return x.id !== p.id && same.indexOf(x) === -1; });
      rel.innerHTML = same.concat(fill).slice(0, 4).map(card).join('');
    }
  }

  /* wiring */
  var cartBtn = document.getElementById('cartBtn'); if (cartBtn) cartBtn.addEventListener('click', function () { drawer(true); });
  var dc = document.getElementById('drawerClose'); if (dc) dc.addEventListener('click', function () { drawer(false); });
  var sc = document.getElementById('scrim'); if (sc) sc.addEventListener('click', function () { drawer(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') drawer(false); });
  document.addEventListener('click', function (e) {
    var q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
    if (q) setQty(q.getAttribute('data-k'), +q.getAttribute('data-q'));
    if (rm) removeLine(rm.getAttribute('data-rm'));
  });
  var menuBtn = document.getElementById('menuBtn'), mmenu = document.getElementById('mmenu'), menuClose = document.getElementById('menuClose');
  if (menuBtn && mmenu) {
    menuBtn.addEventListener('click', function () { mmenu.classList.add('on'); });
    menuClose.addEventListener('click', function () { mmenu.classList.remove('on'); });
    mmenu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { mmenu.classList.remove('on'); }); });
  }
  paintCart(); bindAdds(document); reveal();
})();
