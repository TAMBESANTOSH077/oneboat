/* =========================================================
   One Star – Boat Operations & Accounts  |  UI prototype
   Plain JavaScript, no libraries. Data is kept in the
   browser (localStorage) so the demo feels real.
   ========================================================= */
(function () {
  'use strict';

  var KEY = 'onestar-boatops-demo-v1';
  var st = null, ses = null;
  var ui = { boat: 'all', preset: '30', from: '', to: '', saleStatus: 'all', saleQ: '', expCat: 'all', reportTab: 'daily', masterTab: 'buyers', ledgerBuyer: '', dailyDate: '', dailyBoat: 'b1', role: 'owner' };

  /* ---------------- utilities ---------------- */
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function r2(n) { return Math.round((+n || 0) * 100) / 100; }
  function money(n, dec) {
    n = +n || 0; var neg = n < 0;
    var s = Math.abs(n).toLocaleString('en-IN', { minimumFractionDigits: dec ? 2 : 0, maximumFractionDigits: dec ? 2 : 0 });
    return (neg ? '−' : '') + '₹' + s;
  }
  function shortMoney(n) {
    var a = Math.abs(n), s;
    if (a >= 1e7) s = (a / 1e7).toFixed(a >= 1e8 ? 0 : 1) + 'Cr';
    else if (a >= 1e5) s = (a / 1e5).toFixed(a >= 1e6 ? 0 : 1) + 'L';
    else if (a >= 1e3) s = (a / 1e3).toFixed(0) + 'K';
    else s = String(Math.round(a));
    return (n < 0 ? '−' : '') + '₹' + s.replace('.0', '');
  }
  function numf(n, d) { return (+n || 0).toLocaleString('en-IN', { maximumFractionDigits: d == null ? 2 : d }); }
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fdate(iso) { if (!iso) return '—'; var p = iso.slice(0, 10).split('-'); return +p[2] + ' ' + MON[+p[1] - 1] + ' ' + p[0]; }
  function fdateS(iso) { if (!iso) return '—'; var p = iso.slice(0, 10).split('-'); return +p[2] + ' ' + MON[+p[1] - 1]; }
  function fmonth(ym) { if (!ym) return '—'; var p = ym.split('-'); return MON[+p[1] - 1] + ' ' + p[0]; }
  function today() { return DEMO.todayISO(); }
  var addDays = DEMO.addDays;
  function daysBetween(a, b) { return Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 864e5); }
  function nowStamp() { var d = new Date(); return today() + 'T' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0'); }
  function uid(p) { return p + Date.now().toString(36) + Math.floor(Math.random() * 1e4); }
  function sum(a, f) { return a.reduce(function (t, x) { return t + (f ? f(x) : x); }, 0); }
  function initials(n) { return n.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join('').toUpperCase(); }
  function nextSeq(key) { st.seq[key] = (st.seq[key] || 0) + 1; return String(st.seq[key]).padStart(4, '0'); }

  /* ---------------- icons ---------------- */
  var IC = {
    dash: '<path d="M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z"/>',
    fish: '<path d="M2 12c3.5-5 9-6.5 13.5-3.5L21 5v14l-5.5-3.5C11 18.5 5.5 17 2 12z"/><circle cx="8" cy="11" r=".8" fill="currentColor"/>',
    rupee: '<path d="M6 4h12M6 9h12M14 4c3 0 4 2.5 4 5s-2 5-6 5H7l8 7"/>',
    book: '<path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M4 16a4 4 0 0 1 4-4h10"/>',
    bill: '<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
    truck: '<path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    fuel: '<path d="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M4 10h10M14 8l3 2v7a2 2 0 0 0 4 0V9l-3-3"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14.5c2.4 0 4 1.6 4.5 4.5"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    shield: '<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z"/><path d="M9 12l2 2 4-4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    check: '<path d="M5 12l5 5L20 7"/>',
    alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17.5v.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    print: '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z"/>',
    clip: '<path d="M21 11l-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 7"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    ban: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    hand: '<path d="M7 11V5a1.5 1.5 0 0 1 3 0v5M10 10V4a1.5 1.5 0 0 1 3 0v6M13 10V5a1.5 1.5 0 0 1 3 0v7M16 9a1.5 1.5 0 0 1 3 0v5a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-3l-3-5a1.5 1.5 0 0 1 2.5-1.5L7 14"/>',
    wallet: '<path d="M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 7l12-4v4M16 13.5h.5"/>',
    trend: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    copy: '<path d="M8 8h12v12H8z"/><path d="M4 16V4h12"/>'
  };
  function ic(n, cls) { return '<svg viewBox="0 0 24 24"' + (cls ? ' class="' + cls + '"' : '') + '>' + (IC[n] || '') + '</svg>'; }

  /* ---------------- persistence ---------------- */
  function load() {
    try { var s = localStorage.getItem(KEY); if (s) st = JSON.parse(s); } catch (e) { st = null; }
    if (!st || !st.sales) { st = DEMO.build(); save(); }
    try { ses = JSON.parse(localStorage.getItem(KEY + '-session') || 'null'); } catch (e) { ses = null; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } }
  function saveSes() { try { localStorage.setItem(KEY + '-session', JSON.stringify(ses)); } catch (e) { } }

  /* ---------------- lookups ---------------- */
  function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function boatName(id) { if (id === 'shared') return 'Shared / Company'; var b = find(st.boats, id); return b ? b.name : '—'; }
  function buyerName(id) { var b = find(st.buyers, id); return b ? b.name : '—'; }
  function fishName(id) { var f = find(st.fish, id); return f ? f.name : '—'; }
  function vendorName(id) { var v = find(st.vendors, id); return v ? v.name : (id ? '—' : 'Petty cash / no vendor'); }
  function catName(id) { var c = find(st.categories, id); return c ? c.name : '—'; }
  function staffName(id) { var s = find(st.staff, id); return s ? s.name : '—'; }
  function boatBadge(id) {
    if (id === 'shared') return '<span class="badge">Shared</span>';
    var cls = id === 'b1' ? 'b-boat1' : id === 'b2' ? 'b-boat2' : '';
    return '<span class="badge ' + cls + '"><span class="dot ' + id + '"></span>' + esc(boatName(id)) + '</span>';
  }

  /* ---------------- roles ---------------- */
  var ROLES = {
    owner: { label: 'Owner / Admin', desc: 'Full access, all boats' },
    manager: { label: 'Manager / Accountant', desc: 'Entries, receipts, reports' },
    operator: { label: 'Boat Operator', desc: 'Sales, diesel, expenses' },
    viewer: { label: 'Read-only Viewer', desc: 'Dashboards & reports' }
  };
  var NAV = [
    { sec: 'Overview' },
    { id: 'dashboard', label: 'Dashboard', icon: 'dash', roles: 'owner manager operator viewer' },
    { sec: 'Transactions' },
    { id: 'sales', label: 'Fish Sales', icon: 'fish', roles: 'owner manager operator viewer' },
    { id: 'receipts', label: 'Buyer Receipts', icon: 'rupee', roles: 'owner manager viewer' },
    { id: 'expenses', label: 'Expenses & Bills', icon: 'bill', roles: 'owner manager operator viewer' },
    { id: 'diesel', label: 'Diesel', icon: 'fuel', roles: 'owner manager operator viewer' },
    { id: 'staff', label: 'Staff & Payments', icon: 'users', roles: 'owner manager viewer' },
    { sec: 'Ledgers & Reports' },
    { id: 'ledger', label: 'Buyer Ledger', icon: 'book', roles: 'owner manager viewer', pill: 'overdue' },
    { id: 'vendors', label: 'Vendor Payables', icon: 'truck', roles: 'owner manager viewer' },
    { id: 'reports', label: 'Reports', icon: 'chart', roles: 'owner manager viewer' },
    { sec: 'Admin' },
    { id: 'masters', label: 'Masters & Users', icon: 'gear', roles: 'owner manager' },
    { id: 'audit', label: 'Audit Log', icon: 'shield', roles: 'owner' }
  ];
  function role() { return ses ? ses.role : 'viewer'; }
  function can(what) {
    var r = role();
    var m = {
      sale: 'owner manager operator', receipt: 'owner manager', expense: 'owner manager operator', vpay: 'owner manager',
      diesel: 'owner manager operator', spay: 'owner manager', master: 'owner manager', void: 'owner manager', users: 'owner', manualAmt: 'owner manager operator'
    };
    return (m[what] || '').split(' ').indexOf(r) >= 0;
  }
  function allowedBoats() { return st.boats.filter(function (b) { return b.active && ses.boats.indexOf(b.id) >= 0; }); }
  function boatOk(id) {
    if (ses.boats.indexOf(id) < 0 && id !== 'shared') return false;
    if (id === 'shared') return ui.boat === 'all' && ses.boats.length > 1;
    return ui.boat === 'all' || ui.boat === id;
  }

  /* ---------------- period ---------------- */
  var PRESETS = [['7', 'Last 7 days'], ['30', 'Last 30 days'], ['month', 'This month'], ['lastmonth', 'Last month'], ['90', 'Last 90 days'], ['custom', 'Custom']];
  function applyPreset() {
    var T = today(), p = ui.preset;
    if (p === '7') { ui.from = addDays(T, -6); ui.to = T; }
    else if (p === '30') { ui.from = addDays(T, -29); ui.to = T; }
    else if (p === '90') { ui.from = addDays(T, -89); ui.to = T; }
    else if (p === 'month') { ui.from = T.slice(0, 8) + '01'; ui.to = T; }
    else if (p === 'lastmonth') { var f = addDays(T.slice(0, 8) + '01', -1); ui.from = f.slice(0, 8) + '01'; ui.to = f; }
    if (!ui.from) { ui.from = addDays(T, -29); ui.to = T; }
  }
  function inP(d) { return d >= ui.from && d <= ui.to; }

  /* ---------------- calculations ---------------- */
  function saleTotal(s) { return r2(sum(s.lines, function (l) { return +l.amount || 0; })); }
  function liveReceipts() { return st.receipts.filter(function (r) { return r.status !== 'void'; }); }
  function allocTo(saleId, asOf) {
    var t = 0;
    liveReceipts().forEach(function (r) { if (asOf && r.date > asOf) return; r.alloc.forEach(function (a) { if (a.sale === saleId) t += a.amt; }); });
    return r2(t);
  }
  function saleBal(s, asOf) { return s.status === 'confirmed' ? r2(saleTotal(s) - allocTo(s.id, asOf)) : 0; }
  function unallocated(r) { return r2(r.amount - sum(r.alloc, function (a) { return a.amt; })); }
  function dueDate(s) { return addDays(s.date, st.settings.buyerCreditDays); }
  function bucketOf(due, asOf) { var d = daysBetween(due, asOf || today()); return d <= 0 ? 0 : d <= 30 ? 1 : d <= 60 ? 2 : d <= 90 ? 3 : 4; }
  var BUCKETS = ['Not due', '1–30 days', '31–60 days', '61–90 days', '90+ days'];
  function openInvoices(buyerId, asOf, boatFilter) {
    asOf = asOf || today();
    return st.sales.filter(function (s) {
      return s.status === 'confirmed' && s.date <= asOf && (!buyerId || s.buyer === buyerId) && (!boatFilter || boatOk(s.boat));
    }).map(function (s) { return { s: s, total: saleTotal(s), paid: allocTo(s.id, asOf), bal: saleBal(s, asOf) }; })
      .filter(function (x) { return x.bal > 0.5; })
      .sort(function (a, b) { return a.s.date < b.s.date ? -1 : 1; });
  }
  function buyerOutstanding(buyerId, asOf, boatFilter) {
    asOf = asOf || today();
    var b = find(st.buyers, buyerId);
    var open = sum(openInvoices(buyerId, asOf, boatFilter), function (x) { return x.bal; });
    var credit = 0;
    if (!boatFilter || ui.boat === 'all') credit = sum(liveReceipts().filter(function (r) { return r.buyer === buyerId && r.date <= asOf; }), unallocated);
    return r2(open - credit + (b ? +b.opening || 0 : 0));
  }
  function totalReceivable(asOf) { return r2(sum(st.buyers, function (b) { return buyerOutstanding(b.id, asOf, true); })); }

  function liveVpay() { return st.vpay.filter(function (p) { return p.status !== 'void'; }); }
  function billPaid(billId, asOf) { var t = 0; liveVpay().forEach(function (p) { if (asOf && p.date > asOf) return; p.alloc.forEach(function (a) { if (a.bill === billId) t += a.amt; }); }); return r2(t); }
  function billBal(b, asOf) { return b.status === 'void' ? 0 : r2(b.amount - billPaid(b.id, asOf)); }
  function billStatus(b) { if (b.status === 'void') return 'Void'; var p = billPaid(b.id); return p >= b.amount - 0.5 ? 'Paid' : p > 0 ? 'Part-paid' : 'Unpaid'; }
  function liveBills() { return st.bills.filter(function (b) { return b.status !== 'void'; }); }
  function vendorOutstanding(vid, asOf, boatFilter) {
    asOf = asOf || today();
    var v = find(st.vendors, vid);
    return r2((v ? +v.opening || 0 : 0) + sum(liveBills().filter(function (b) { return b.vendor === vid && b.date <= asOf && (!boatFilter || boatOk(b.boat)); }), function (b) { return billBal(b, asOf); }));
  }
  function totalPayable(asOf) { return r2(sum(st.vendors, function (v) { return vendorOutstanding(v.id, asOf, true); })); }
  function liveDiesel() { return st.diesel.filter(function (d) { return d.status !== 'void'; }); }
  function liveSpay() { return st.spay.filter(function (d) { return d.status !== 'void'; }); }
  function staffBoatOk(sp) { var s = find(st.staff, sp.staff); return s ? boatOk(s.boat) : true; }

  function periodStats() {
    var sales = st.sales.filter(function (s) { return s.status === 'confirmed' && inP(s.date) && boatOk(s.boat); });
    var salesAmt = sum(sales, saleTotal);
    // collections: allocations to permitted boats' sales; unallocated only on consolidated view
    var coll = 0;
    liveReceipts().forEach(function (r) {
      if (!inP(r.date)) return;
      r.alloc.forEach(function (a) { var s = find(st.sales, a.sale); if (s && boatOk(s.boat)) coll += a.amt; });
      if (ui.boat === 'all') coll += unallocated(r);
    });
    var bills = liveBills().filter(function (b) { return inP(b.date) && boatOk(b.boat); });
    var diesel = liveDiesel().filter(function (d) { return inP(d.date) && boatOk(d.boat); });
    var exp = sum(bills, function (b) { return b.amount; }) + sum(diesel, function (d) { return d.amount; });
    var spay = liveSpay().filter(function (p) { return inP(p.date) && staffBoatOk(p); });
    var staffAmt = sum(spay, function (p) { return p.amount; });
    var vOut = 0;
    liveVpay().forEach(function (p) {
      if (!inP(p.date)) return;
      p.alloc.forEach(function (a) { var b = find(st.bills, a.bill); if (b && boatOk(b.boat)) vOut += a.amt; });
    });
    var cashOut = vOut + sum(diesel, function (d) { return d.amount; }) + staffAmt;
    return {
      sales: salesAmt, salesCount: sales.length, coll: r2(coll), exp: r2(exp), billsCount: bills.length, diesel: sum(diesel, function (d) { return d.amount; }),
      litres: sum(diesel, function (d) { return d.litres; }), staff: staffAmt, cashOut: r2(cashOut), net: r2(coll - cashOut),
      recv: totalReceivable(ui.to), pay: totalPayable(ui.to)
    };
  }

  /* ---------------- audit ---------------- */
  function audit(action, type, ref, details, reason) {
    st.audit.unshift({ at: nowStamp(), user: ses.name, action: action, type: type, ref: ref, details: details || '', reason: reason || '' });
  }

  /* ---------------- toast / modal ---------------- */
  function toast(msg, bad) {
    var t = document.createElement('div');
    t.className = 'toast' + (bad ? ' bad' : '');
    t.innerHTML = ic(bad ? 'alert' : 'check') + '<span>' + esc(msg) + '</span>';
    $('#toasts').appendChild(t);
    setTimeout(function () { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; }, 2600);
    setTimeout(function () { t.remove(); }, 3000);
  }
  function openModal(title, body, foot, size) {
    closeModal();
    var bg = document.createElement('div');
    bg.className = 'modal-bg';
    bg.innerHTML = '<div class="modal ' + (size || '') + '" role="dialog" aria-modal="true"><div class="modal-h"><h2>' + title + '</h2><button class="x-btn" data-close aria-label="Close">' + ic('x') + '</button></div><div class="modal-b">' + body + '</div>' + (foot ? '<div class="modal-f">' + foot + '</div>' : '') + '</div>';
    bg.addEventListener('mousedown', function (e) { if (e.target === bg) closeModal(); });
    bg.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) closeModal(); });
    $('#modal-root').appendChild(bg);
    var f = bg.querySelector('input:not([type=hidden]):not([readonly]), select');
    if (f && window.innerWidth > 900) setTimeout(function () { f.focus(); }, 50);
    return bg.querySelector('.modal');
  }
  function closeModal() { $('#modal-root').innerHTML = ''; }
  function confirmBox(title, msg, okLabel, danger) {
    return new Promise(function (res) {
      var m = openModal(title, '<p style="margin:0">' + msg + '</p>', '<button class="btn" data-close>Cancel</button><button class="btn ' + (danger ? 'btn-danger' : 'btn-primary') + '" id="cb-ok">' + (okLabel || 'OK') + '</button>');
      m.querySelector('#cb-ok').onclick = function () { closeModal(); res(true); };
      m.parentNode.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) res(false); });
    });
  }
  function fieldErr(m, sel, msg) {
    var el = m.querySelector(sel); if (!el) return;
    var f = el.closest('.field'); if (f) { f.classList.add('err'); if (!f.querySelector('.err-msg')) f.insertAdjacentHTML('beforeend', '<span class="err-msg">' + esc(msg) + '</span>'); }
    else el.classList.add('err');
  }
  function clearErr(m) { $$('.field.err', m).forEach(function (f) { f.classList.remove('err'); var e = f.querySelector('.err-msg'); if (e) e.remove(); }); $$('.inp.err', m).forEach(function (e) { e.classList.remove('err'); }); }

  /* ---------------- HTML helpers ---------------- */
  function opts(list, sel, valF, labF, blank) {
    var h = blank != null ? '<option value="">' + esc(blank) + '</option>' : '';
    list.forEach(function (x) {
      var v = valF ? valF(x) : x, l = labF ? labF(x) : x;
      h += '<option value="' + esc(v) + '"' + (String(v) === String(sel) ? ' selected' : '') + '>' + esc(l) + '</option>';
    });
    return h;
  }
  function boatOpts(sel, withShared) {
    var l = allowedBoats().map(function (b) { return [b.id, b.name]; });
    if (withShared && ses.boats.length > 1) l.push(['shared', 'Shared / Company']);
    return opts(l, sel, function (x) { return x[0]; }, function (x) { return x[1]; });
  }
  function emptyState(msg) { return '<div class="empty">' + ic('search') + esc(msg) + '</div>'; }
  function statusBadge(s) {
    var m = { confirmed: ['b-ok', 'Confirmed'], draft: ['b-warn', 'Draft'], void: ['b-bad', 'Void'], Paid: ['b-ok', 'Paid'], 'Part-paid': ['b-warn', 'Part-paid'], Unpaid: ['b-bad', 'Unpaid'], Void: ['b-bad', 'Void'] }[s] || ['', s];
    return '<span class="badge ' + m[0] + '">' + m[1] + '</span>';
  }
  function filterBar(opt) {
    opt = opt || {};
    var h = '<div class="filters no-print">';
    h += '<div class="chips">' + PRESETS.map(function (p) { return '<button class="chip' + (ui.preset === p[0] ? ' on' : '') + '" data-act="preset" data-v="' + p[0] + '">' + p[1] + '</button>'; }).join('') + '</div>';
    if (ui.preset === 'custom') h += '<div class="field"><label>From</label><input type="date" class="inp" data-f="from" value="' + ui.from + '"></div><div class="field"><label>To</label><input type="date" class="inp" data-f="to" value="' + ui.to + '"></div>';
    else h += '<span class="period-note">' + fdate(ui.from) + ' – ' + fdate(ui.to) + '</span>';
    h += (opt.extra || '') + '</div>';
    return h;
  }
  function bindFilterInputs(root) {
    $$('[data-f]', root).forEach(function (el) {
      el.addEventListener('change', function () { ui[el.dataset.f] = el.value; render(); });
    });
  }

  /* ---------------- charts ---------------- */
  function barChart(buckets, series) {
    var W = 640, H = 230, pl = 46, pr = 8, pt = 12, pb = 28;
    var max = 0;
    buckets.forEach(function (b) { b.vals.forEach(function (v) { if (v > max) max = v; }); });
    if (!max) max = 1;
    var mag = Math.pow(10, Math.floor(Math.log10(max))), nice = Math.ceil(max / mag / 2) * 2 * mag; if (nice / 2 >= max) nice = nice / 2 * 1; max = nice;
    var cw = (W - pl - pr) / buckets.length, ns = series.length, bw = Math.max(2, Math.min(18, (cw * 0.72) / ns));
    var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img">';
    for (var i = 0; i <= 4; i++) {
      var y = pt + (H - pt - pb) * (1 - i / 4);
      s += '<line class="grid-l" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '"/><text x="' + (pl - 6) + '" y="' + (y + 4) + '" text-anchor="end">' + shortMoney(max * i / 4) + '</text>';
    }
    var every = Math.ceil(buckets.length / 10);
    buckets.forEach(function (b, bi) {
      var x0 = pl + bi * cw + (cw - bw * ns) / 2;
      b.vals.forEach(function (v, si) {
        var h = (H - pt - pb) * v / max, y = H - pb - h;
        s += '<rect x="' + (x0 + si * bw).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (bw - 1).toFixed(1) + '" height="' + Math.max(0, h).toFixed(1) + '" rx="2" fill="' + series[si].color + '"><title>' + esc(b.title || b.label) + ' · ' + esc(series[si].name) + ': ' + money(v) + '</title></rect>';
      });
      if (bi % every === 0) s += '<text x="' + (pl + bi * cw + cw / 2) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(b.label) + '</text>';
    });
    return s + '</svg>';
  }
  function hbars(items, cls) {
    var max = Math.max.apply(null, items.map(function (i) { return i.v; }).concat([1]));
    return '<div class="hbars">' + items.map(function (i) {
      return '<div class="hbar"><div class="top"><span>' + i.label + '</span><b>' + money(i.v) + '</b></div><div class="track"><div class="fill ' + (i.cls || cls || '') + '" style="width:' + (100 * i.v / max).toFixed(1) + '%"></div></div></div>';
    }).join('') + '</div>';
  }
  function ageingBar(b) {
    var t = sum(b) || 1;
    return '<div class="ageing">' + b.map(function (v, i) { return v > 0 ? '<span class="ag' + i + '" style="width:' + (100 * v / t) + '%" title="' + BUCKETS[i] + ': ' + money(v) + '"></span>' : ''; }).join('') + '</div>' +
      '<div class="ag-legend">' + b.map(function (v, i) { return '<span><i class="ag' + i + '"></i>' + BUCKETS[i] + ' <b>' + money(v) + '</b></span>'; }).join('') + '</div>';
  }

  /* =========================================================
     VIEWS
     ========================================================= */
  var VIEWS = {};

  /* ---------- Dashboard ---------- */
  VIEWS.dashboard = function () {
    var p = periodStats(), op = role() === 'operator';
    var h = filterBar();
    if (op) h += '<div class="kpis">' +
      kpi('Fish sales', money(p.sales), p.salesCount + ' confirmed sales', 'fish', 'ic-teal', 'hero', 'sales') +
      kpi('Expenses', money(p.exp - p.diesel), p.billsCount + ' entries', 'bill', 'ic-red', '', 'expenses') +
      kpi('Diesel', money(p.diesel), numf(p.litres, 0) + ' litres', 'fuel', 'ic-amber', '', 'diesel') +
      kpi('Draft sales', String(st.sales.filter(function (s) { return s.status === 'draft' && boatOk(s.boat); }).length), 'To be confirmed', 'clock', 'ic-blue', '', 'sales') + '</div>';
    else h += '<div class="kpis">' +
      kpi('Fish sales', money(p.sales), p.salesCount + ' confirmed sales', 'fish', 'ic-teal', 'hero') +
      kpi('Buyer collections', money(p.coll), 'Money received in period', 'rupee', 'ic-green') +
      kpi('Buyer outstanding', money(p.recv), 'As of ' + fdate(ui.to), 'book', 'ic-amber', '', 'ledger') +
      kpi('Expenses incl. diesel', money(p.exp), 'Diesel ' + money(p.diesel) + ' · ' + numf(p.litres, 0) + ' L', 'bill', 'ic-red', '', 'expenses') +
      kpi('Vendor outstanding', money(p.pay), 'Unpaid bills as of ' + fdate(ui.to), 'truck', 'ic-blue', '', 'vendors') +
      kpi('Staff payments', money(p.staff), 'Salary, advance & bonus', 'users', 'ic-teal', '', 'staff') +
      kpi('Cash out (all payments)', money(p.cashOut), 'Vendors + diesel + staff', 'wallet', 'ic-red') +
      kpi('Net cash movement', '<span class="' + (p.net < 0 ? 'neg' : '') + '">' + money(p.net) + '</span>', 'Collections − cash out', 'trend', 'ic-green') +
      '</div>';
    if (!op) h += '<div class="def-note">' + ic('info') + '<span>Net cash movement is actual money in minus money out for the period – it is <b>not profit</b>. Outstanding figures are balances as of the end date (SRS §7.1).</span></div>';

    // sales chart
    var days = daysBetween(ui.from, ui.to) + 1, buckets = [], step = days > 45 ? 7 : 1;
    for (var d = ui.from; d <= ui.to; d = addDays(d, step)) {
      var end = step === 1 ? d : (addDays(d, 6) > ui.to ? ui.to : addDays(d, 6));
      var v = st.boats.map(function (b) {
        if (!boatOk(b.id)) return 0;
        return sum(st.sales.filter(function (s) { return s.status === 'confirmed' && s.boat === b.id && s.date >= d && s.date <= end; }), saleTotal);
      });
      buckets.push({ label: fdateS(d), title: step === 1 ? fdate(d) : fdateS(d) + ' – ' + fdateS(end), vals: v });
    }
    var series = st.boats.map(function (b) { return { name: b.name, color: b.id === 'b1' ? '#0e7c86' : '#e0703a' }; });
    var legend = '<div class="legend">' + st.boats.filter(function (b) { return boatOk(b.id); }).map(function (b) { return '<span><span class="dot ' + b.id + '"></span>' + esc(b.name) + '</span>'; }).join('') + '</div>';

    // expense by category
    var cats = {};
    liveBills().filter(function (b) { return inP(b.date) && boatOk(b.boat); }).forEach(function (b) { var n = catName(b.category); cats[n] = (cats[n] || 0) + b.amount; });
    cats.Diesel = (cats.Diesel || 0) + p.diesel;
    var catItems = Object.keys(cats).map(function (k) { return { label: esc(k), v: cats[k], cls: k === 'Diesel' ? 'warn' : '' }; }).sort(function (a, b) { return b.v - a.v; });

    h += '<div class="grid g-main">';
    h += '<div class="card"><div class="card-h"><h3>Sales by ' + (step === 1 ? 'day' : 'week') + '</h3>' + legend + '</div><div class="card-b">' + barChart(buckets, series) + '</div></div>';
    h += '<div class="card"><div class="card-h"><h3>Expenses by category</h3><span class="sub">incl. diesel</span></div><div class="card-b">' + (catItems.length ? hbars(catItems) : emptyState('No expenses in this period')) + '</div></div>';
    h += '</div>';

    // boat split + top outstanding
    var split = '<div class="boat-split">' + allowedBoats().map(function (b) {
      var s = st.sales.filter(function (x) { return x.status === 'confirmed' && x.boat === b.id && inP(x.date); });
      var e = sum(liveBills().filter(function (x) { return x.boat === b.id && inP(x.date); }), function (x) { return x.amount; });
      var dz = liveDiesel().filter(function (x) { return x.boat === b.id && inP(x.date); });
      var lit = sum(dz, function (x) { return x.litres; }), damt = sum(dz, function (x) { return x.amount; });
      return '<div class="boat-tile ' + b.id + '"><h4><span class="dot ' + b.id + '"></span>' + esc(b.name) + '</h4><dl>' +
        '<dt>Sales</dt><dd>' + money(sum(s, saleTotal)) + '</dd><dt>Sale entries</dt><dd>' + s.length + '</dd>' +
        '<dt>Expenses</dt><dd>' + money(e) + '</dd><dt>Diesel</dt><dd>' + money(damt) + '</dd>' +
        '<dt>Litres / avg ₹/L</dt><dd>' + numf(lit, 0) + ' L · ' + (lit ? '₹' + numf(damt / lit, 2) : '—') + '</dd></dl></div>';
    }).join('') + '</div>';
    var tops = st.buyers.map(function (b) { return { b: b, v: buyerOutstanding(b.id, ui.to, true) }; }).filter(function (x) { return x.v > 0; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 6);
    if (op) {
      var mine = st.sales.filter(function (s) { return boatOk(s.boat); }).sort(function (a, b) { return (b.date + b.createdAt) < (a.date + a.createdAt) ? -1 : 1; }).slice(0, 8);
      return h + '<div class="card section-gap"><div class="card-h"><h3>My recent sale entries</h3><a class="btn btn-sm btn-ghost" style="margin-left:auto" href="#/sales">All sales</a></div><div class="card-b flush"><table class="t compact"><tbody>' +
        mine.map(function (s) { return '<tr class="click" data-act="viewSale" data-id="' + s.id + '"><td><b>' + esc(buyerName(s.buyer)) + '</b><span class="sub">' + fdateS(s.date) + ' · ' + esc(s.ref) + '</span></td><td>' + statusBadge(s.status) + '</td><td class="num"><b>' + money(saleTotal(s)) + '</b></td></tr>'; }).join('') + '</tbody></table></div></div>';
    }
    h += '<div class="grid g2 section-gap">';
    h += '<div class="card"><div class="card-h"><h3>Boat-wise summary</h3><span class="sub">' + fdateS(ui.from) + ' – ' + fdateS(ui.to) + '</span></div><div class="card-b">' + split + '</div></div>';
    h += '<div class="card"><div class="card-h"><h3>Highest buyer outstanding</h3><a class="btn btn-sm btn-ghost" style="margin-left:auto" href="#/ledger">View ledger</a></div><div class="card-b">' +
      (tops.length ? hbars(tops.map(function (x) { return { label: esc(x.b.name), v: x.v, cls: 'warn' }; })) : emptyState('No outstanding')) + '</div></div>';
    h += '</div>';

    // recent sales + pending bills
    var recent = st.sales.filter(function (s) { return boatOk(s.boat); }).sort(function (a, b) { return (b.date + b.createdAt) < (a.date + a.createdAt) ? -1 : 1; }).slice(0, 6);
    var pend = liveBills().filter(function (b) { return boatOk(b.boat) && billBal(b) > 0; }).sort(function (a, b) { return (a.due || a.date) < (b.due || b.date) ? -1 : 1; }).slice(0, 6);
    h += '<div class="grid g2 section-gap">';
    h += '<div class="card"><div class="card-h"><h3>Recent sales</h3><a class="btn btn-sm btn-ghost" style="margin-left:auto" href="#/sales">All sales</a></div><div class="card-b flush"><div class="table-wrap"><table class="t compact"><tbody>' +
      recent.map(function (s) { return '<tr class="click' + (s.status === 'void' ? ' void' : '') + '" data-act="viewSale" data-id="' + s.id + '"><td><b>' + esc(buyerName(s.buyer)) + '</b><span class="sub">' + fdateS(s.date) + ' · ' + esc(boatName(s.boat)) + '</span></td><td>' + statusBadge(s.status) + '</td><td class="num"><b>' + money(saleTotal(s)) + '</b></td></tr>'; }).join('') +
      '</tbody></table></div></div></div>';
    h += '<div class="card"><div class="card-h"><h3>Vendor bills to pay</h3><a class="btn btn-sm btn-ghost" style="margin-left:auto" href="#/vendors">Payables</a></div><div class="card-b flush"><div class="table-wrap"><table class="t compact"><tbody>' +
      (pend.length ? pend.map(function (b) { var od = b.due && b.due < today(); return '<tr class="click" data-act="viewBill" data-id="' + b.id + '"><td><b>' + esc(vendorName(b.vendor)) + '</b><span class="sub">' + esc(catName(b.category)) + ' · ' + esc(boatName(b.boat)) + '</span></td><td>' + (od ? '<span class="badge b-bad">Overdue ' + daysBetween(b.due, today()) + 'd</span>' : '<span class="badge">Due ' + fdateS(b.due) + '</span>') + '</td><td class="num"><b>' + money(billBal(b)) + '</b></td></tr>'; }).join('') : '<tr><td>' + emptyState('All bills paid') + '</td></tr>') +
      '</tbody></table></div></div></div>';
    h += '</div>';
    return h;
  };
  function kpi(lbl, val, meta, icon, icCls, extra, link) {
    return '<div class="card kpi ' + (extra || '') + '"' + (link ? ' style="cursor:pointer" data-act="go" data-v="' + link + '"' : '') + '><div class="ic ' + icCls + '">' + ic(icon) + '</div><div class="lbl">' + lbl + '</div><div class="val">' + val + '</div><div class="meta">' + meta + '</div></div>';
  }

  /* ---------- Sales ---------- */
  function lineFlags(l) {
    var f = '';
    if (l.manual) f += '<span class="badge b-info" title="Amount entered manually">' + ic('hand') + 'Manual</span>';
    if (l.manual && (!l.qty || !l.rate)) f += '<span class="badge b-warn">Incomplete qty/rate</span>';
    if (l.verify) f += '<span class="badge b-bad">' + ic('alert') + 'Needs verification</span>';
    return f;
  }
  function saleFlags(s) {
    var f = '';
    if (s.lines.some(function (l) { return l.manual; })) f += '<span class="badge b-info" title="Contains manual amount">' + ic('hand') + '</span>';
    if (s.lines.some(function (l) { return l.verify; })) f += '<span class="badge b-bad" title="Needs verification">' + ic('alert') + '</span>';
    if (s.attach) f += '<span class="badge" title="Slip attached">' + ic('clip') + '</span>';
    return f ? '<span class="flags">' + f + '</span>' : '';
  }
  VIEWS.sales = function () {
    var q = ui.saleQ.toLowerCase();
    var list = st.sales.filter(function (s) {
      if (!boatOk(s.boat) || !inP(s.date)) return false;
      if (ui.saleStatus === 'flagged') { if (!s.lines.some(function (l) { return l.manual || l.verify; })) return false; }
      else if (ui.saleStatus !== 'all' && s.status !== ui.saleStatus) return false;
      if (q) {
        var hay = [s.ref, s.extRef, buyerName(s.buyer), boatName(s.boat), saleTotal(s)].concat(s.lines.map(function (l) { return fishName(l.fish) + ' ' + l.expr; })).join(' ').toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    }).sort(function (a, b) { return a.date === b.date ? (a.ref < b.ref ? 1 : -1) : (a.date < b.date ? 1 : -1); });
    var extra = '<div class="spacer"></div><div class="field"><label>Status</label><select class="inp" id="sale-status">' +
      opts([['all', 'All'], ['confirmed', 'Confirmed'], ['draft', 'Draft'], ['void', 'Void'], ['flagged', 'Flagged (manual / verify)']], ui.saleStatus, function (x) { return x[0]; }, function (x) { return x[1]; }) + '</select></div>' +
      '<div class="field"><label>Find</label><input class="inp" id="sale-q" placeholder="Buyer, fish, ref…" value="' + esc(ui.saleQ) + '"></div>' +
      (can('sale') ? '<button class="btn btn-primary" data-act="newSale">' + ic('plus') + 'Quick Add Sale</button>' : '');
    var h = filterBar({ extra: extra });
    var live = list.filter(function (s) { return s.status === 'confirmed'; });
    var tot = sum(live, saleTotal), rec = sum(live, function (s) { return allocTo(s.id); });
    h += '<div class="card"><div class="table-wrap"><table class="t rsp"><thead><tr><th>Date</th><th>Sale ref</th><th>Boat</th><th>Buyer</th><th>Fish</th><th class="num">Total</th><th class="num">Received</th><th class="num">Balance</th><th>Status</th></tr></thead><tbody>';
    if (!list.length) h += '<tr><td colspan="9">' + emptyState('No sales match these filters') + '</td></tr>';
    list.slice(0, 300).forEach(function (s) {
      var t = saleTotal(s), rc = s.status === 'confirmed' ? allocTo(s.id) : 0, bal = saleBal(s);
      h += '<tr class="click' + (s.status === 'void' ? ' void' : '') + '" data-act="viewSale" data-id="' + s.id + '">' +
        '<td data-l="Date" class="nowrap">' + fdate(s.date) + '</td>' +
        '<td data-l="Ref" class="mono">' + esc(s.ref) + (s.extRef ? '<span class="sub">' + esc(s.extRef) + '</span>' : '') + '</td>' +
        '<td data-l="Boat">' + boatBadge(s.boat) + '</td>' +
        '<td class="cell-main" data-l="Buyer"><span>' + esc(buyerName(s.buyer)) + saleFlags(s) + '</span></td>' +
        '<td data-l="Fish">' + esc(s.lines.map(function (l) { return fishName(l.fish); }).join(', ')) + '</td>' +
        '<td data-l="Total" class="num"><b>' + money(t) + '</b></td>' +
        '<td data-l="Received" class="num">' + money(rc) + '</td>' +
        '<td data-l="Balance" class="num">' + (bal > 0 ? '<b style="color:var(--warn)">' + money(bal) + '</b>' : money(0)) + '</td>' +
        '<td data-l="Status">' + statusBadge(s.status) + '</td></tr>';
    });
    h += '</tbody><tfoot><tr><td colspan="5">' + live.length + ' confirmed sales</td><td class="num">' + money(tot) + '</td><td class="num">' + money(rec) + '</td><td class="num">' + money(tot - rec) + '</td><td></td></tr></tfoot></table></div></div>';
    return h;
  };
  VIEWS.sales.after = function () {
    var s = $('#sale-status'); if (s) s.onchange = function () { ui.saleStatus = s.value; render(); };
    var q = $('#sale-q'); if (q) { q.oninput = debounce(function () { ui.saleQ = q.value; render(); setTimeout(function () { var n = $('#sale-q'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 0); }, 300); }
  };
  function debounce(fn, ms) { var t; return function () { clearTimeout(t); var a = arguments; t = setTimeout(function () { fn.apply(null, a); }, ms); }; }

  function viewSale(id) {
    var s = find(st.sales, id); if (!s) return;
    var allocs = [];
    liveReceipts().forEach(function (r) { r.alloc.forEach(function (a) { if (a.sale === s.id) allocs.push({ r: r, amt: a.amt }); }); });
    var t = saleTotal(s), bal = saleBal(s);
    var body = (s.status === 'void' ? '<div class="callout bad">' + ic('ban') + '<div><b>Voided.</b> ' + esc(s.voidReason || '') + ' Voided records stay in history for audit.</div></div>' : '') +
      (s.status === 'draft' ? '<div class="callout warn">' + ic('alert') + '<div>This sale is a <b>draft</b>. It is not counted in sales totals or buyer balance until confirmed.</div></div>' : '') +
      '<div class="kv"><div><small>Date</small><b>' + fdate(s.date) + '</b></div><div><small>Boat</small><b>' + esc(boatName(s.boat)) + '</b></div><div><small>Buyer</small><b>' + esc(buyerName(s.buyer)) + '</b></div><div><small>Notebook / challan no.</small><b>' + esc(s.extRef || '—') + '</b></div></div>' +
      '<div class="card"><div class="table-wrap"><table class="t rsp"><thead><tr><th>#</th><th>Fish</th><th class="num">Qty</th><th>Breakdown (as written)</th><th class="num">Rate</th><th class="num">Amount</th></tr></thead><tbody>' +
      s.lines.map(function (l, i) {
        return '<tr><td data-l="#">' + (i + 1) + '</td><td class="cell-main" data-l="Fish">' + esc(fishName(l.fish)) + ' <span class="flags">' + lineFlags(l) + '</span></td><td data-l="Qty" class="num">' + (l.qty ? numf(l.qty) + ' ' + esc(l.unit) : '—') + '</td><td data-l="Breakdown">' + (l.expr ? '<span class="mono">' + esc(l.expr) + '</span>' : '<span class="muted">—</span>') + '</td><td data-l="Rate" class="num">' + (l.rate ? money(l.rate, true) + '/' + esc(l.unit) : '—') + '</td><td data-l="Amount" class="num"><b>' + money(l.amount) + '</b></td></tr>';
      }).join('') + '</tbody><tfoot><tr><td colspan="5">Invoice total</td><td class="num">' + money(t) + '</td></tr></tfoot></table></div></div>' +
      '<h4 style="margin:18px 0 8px">Receipts allocated</h4>' +
      (allocs.length ? '<div class="card"><table class="t compact"><tbody>' + allocs.map(function (a) { return '<tr><td>' + fdate(a.r.date) + '</td><td class="mono">' + esc(a.r.no) + '</td><td>' + esc(a.r.method) + '</td><td class="num"><b>' + money(a.amt) + '</b></td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="muted" style="margin:0">No receipts allocated yet.</p>') +
      '<div class="total-bar"><div><small>Balance due</small><div class="big">' + money(bal) + '</div></div><div style="text-align:right"><small>Received</small><div><b>' + money(allocTo(s.id)) + '</b></div></div></div>' +
      (s.notes ? '<div class="callout info" style="margin-top:14px">' + ic('info') + '<div>' + esc(s.notes) + '</div></div>' : '') +
      (s.attach ? '<p style="margin:12px 0 0">' + ic('clip') + ' <span class="muted">Attachment:</span> ' + esc(s.attach) + '</p>' : '') +
      '<p class="muted" style="font-size:12px;margin:12px 0 0">Created by ' + esc(s.createdBy || '—') + ' · ' + esc((s.createdAt || '').replace('T', ' ')) + (s.updatedBy ? ' · Last edited by ' + esc(s.updatedBy) : '') + '</p>';
    var foot = '<button class="btn" data-act="printSale" data-id="' + s.id + '">' + ic('print') + 'Print / PDF</button>';
    if (s.status !== 'void' && can('void')) foot += '<button class="btn btn-danger" data-act="voidSale" data-id="' + s.id + '">' + ic('ban') + 'Void</button>';
    if (s.status === 'confirmed' && bal > 0 && can('receipt')) foot += '<button class="btn" data-act="newReceipt" data-buyer="' + s.buyer + '">' + ic('rupee') + 'Record receipt</button>';
    if (s.status !== 'void' && can('sale') && (role() !== 'operator' || s.status === 'draft')) foot += '<button class="btn btn-primary" data-act="editSale" data-id="' + s.id + '">' + ic('edit') + 'Edit</button>';
    openModal('Sale <span class="mono">' + esc(s.ref) + '</span> ' + statusBadge(s.status), body, foot, 'mid');
  }

  function newLine() { return { fish: '', qty: '', unit: 'kg', expr: '', rate: '', amount: 0, manual: false, verify: false }; }
  function saleForm(id) {
    var ex = id ? find(st.sales, id) : null;
    var boats = allowedBoats();
    var f = ex ? JSON.parse(JSON.stringify(ex)) : { date: today(), boat: ui.boat !== 'all' && ses.boats.indexOf(ui.boat) >= 0 ? ui.boat : boats[0].id, buyer: '', extRef: '', status: 'confirmed', notes: '', attach: '', lines: [newLine()] };
    var buyerList = st.buyers.filter(function (b) { return b.active; });
    var body = '<div class="form-grid">' +
      '<div class="field"><label class="req">Sale date</label><input type="date" id="sf-date" value="' + f.date + '"></div>' +
      '<div class="field"><label class="req">Boat</label><select id="sf-boat">' + boatOpts(f.boat) + '</select></div>' +
      '<div class="field span2"><label class="req">Buyer</label><input id="sf-buyer" list="sf-buyers" placeholder="Type to search buyer…" value="' + esc(f.buyer ? buyerName(f.buyer) : '') + '" autocomplete="off"><datalist id="sf-buyers">' + buyerList.map(function (b) { return '<option value="' + esc(b.name) + '">' + esc(b.aliases ? 'aka ' + b.aliases : '') + '</option>'; }).join('') + '</datalist><span class="hint">New name? It will be added as a new buyer after confirmation.</span></div>' +
      '<div class="field"><label>Sale ref</label><input value="' + esc(ex ? ex.ref : 'Auto-generated on save') + '" readonly></div>' +
      '<div class="field"><label>Notebook / challan no.</label><input id="sf-ext" value="' + esc(f.extRef) + '" placeholder="Optional"></div>' +
      '<div class="field span2"><label>Status</label><div class="seg" id="sf-status">' + [['draft', 'Save as draft'], ['confirmed', 'Confirmed']].map(function (x) { return '<button type="button" data-v="' + x[0] + '" class="' + (f.status === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
      '</div>' +
      '<div class="row" style="margin:4px 0 8px"><b>Fish lines</b><span class="muted" style="font-size:12px">Qty × Rate is calculated automatically. Use “Manual amount” when the register shows only a total.</span></div>' +
      '<div class="lines" id="sf-lines"></div>' +
      '<button type="button" class="btn btn-sm" style="margin-top:10px" id="sf-add">' + ic('plus') + 'Add fish line</button>' +
      '<div class="total-bar"><div><small>Invoice total</small><div class="big" id="sf-total">₹0</div></div><div style="text-align:right"><small id="sf-count"></small></div></div>' +
      '<div class="form-grid c2" style="margin-top:14px"><div class="field"><label>Notes</label><textarea id="sf-notes" placeholder="Optional">' + esc(f.notes) + '</textarea></div>' +
      '<div class="field"><label>Photo of notebook slip / receipt</label><label class="file-drop">' + ic('clip') + '<span id="sf-attach-l">' + (f.attach ? esc(f.attach) : 'Tap to attach a photo (optional)') + '</span><input type="file" id="sf-attach" accept="image/*,application/pdf"></label></div></div>' +
      '<div id="sf-dup"></div>';
    var foot = '<button class="btn" data-close>Cancel</button><button class="btn btn-primary" id="sf-save">' + ic('check') + (ex ? 'Save changes' : 'Save sale') + '</button>';
    var m = openModal(ex ? 'Edit sale <span class="mono">' + esc(ex.ref) + '</span>' : 'Quick Add Sale', body, foot, 'wide');
    var fishOpts = st.fish.filter(function (x) { return x.active; });
    function lineHTML(l, i) {
      return '<div class="line-wrap"><div class="line-head">LINE ' + (i + 1) + '</div><div class="line">' +
        '<div class="lf lf-fish"><label>Fish type *</label><select class="inp" data-l="' + i + '" data-k="fish">' + opts(fishOpts, l.fish, function (x) { return x.id; }, function (x) { return x.name + (x.aliases ? ' (' + x.aliases + ')' : ''); }, 'Select fish…') + '</select></div>' +
        '<div class="lf"><label>Qty</label><input class="inp" type="number" inputmode="decimal" step="any" min="0" data-l="' + i + '" data-k="qty" value="' + esc(l.qty == null ? '' : l.qty) + '"></div>' +
        '<div class="lf"><label>Unit</label><select class="inp" data-l="' + i + '" data-k="unit">' + opts(st.units, l.unit) + '</select></div>' +
        '<div class="lf lf-expr"><label>Breakdown as written (optional)</label><input class="inp" data-l="' + i + '" data-k="expr" placeholder="e.g. 77 boxes × 33.5 kg + 8 kg" value="' + esc(l.expr) + '"></div>' +
        '<div class="lf"><label>Rate / ' + esc(l.unit) + '</label><input class="inp" type="number" inputmode="decimal" step="any" min="0" data-l="' + i + '" data-k="rate" value="' + esc(l.rate == null ? '' : l.rate) + '"></div>' +
        '<div class="lf"><label>Amount (₹)</label><input class="inp amt" type="number" inputmode="decimal" step="any" min="0" data-l="' + i + '" data-k="amount" value="' + (l.amount || '') + '"' + (l.manual ? '' : ' readonly') + '></div>' +
        '<div class="tools"><label class="check"><input type="checkbox" data-l="' + i + '" data-k="manual"' + (l.manual ? ' checked' : '') + (can('manualAmt') ? '' : ' disabled') + '>Manual amount</label>' +
        (f.lines.length > 1 ? '<button type="button" class="x-btn" data-rm="' + i + '" title="Remove line">' + ic('x') + '</button>' : '') + '</div>' +
        '</div><div class="line-flags" id="lf-' + i + '">' + lineFlags(l) + '</div></div>';
    }
    function drawLines() { $('#sf-lines', m).innerHTML = f.lines.map(lineHTML).join(''); drawTotal(); }
    function drawTotal() {
      $('#sf-total', m).textContent = money(sum(f.lines, function (l) { return +l.amount || 0; }), true);
      $('#sf-count', m).textContent = f.lines.length + ' line' + (f.lines.length > 1 ? 's' : '');
    }
    function recalc(l) { if (!l.manual) { var q = parseFloat(l.qty), r = parseFloat(l.rate); l.amount = q > 0 && r > 0 ? r2(q * r) : 0; } }
    drawLines();
    m.addEventListener('input', function (e) {
      var t = e.target; if (t.dataset.l == null) return;
      var i = +t.dataset.l, l = f.lines[i], k = t.dataset.k;
      if (k === 'manual' || k === 'fish' || k === 'unit') return;
      l[k] = t.value;
      if (k === 'amount') l.amount = parseFloat(t.value) || 0;
      else { recalc(l); var a = m.querySelector('[data-l="' + i + '"][data-k="amount"]'); if (a && !l.manual) a.value = l.amount || ''; }
      $('#lf-' + i, m).innerHTML = lineFlags(l);
      drawTotal();
    });
    m.addEventListener('change', function (e) {
      var t = e.target; if (t.dataset.l == null) return;
      var i = +t.dataset.l, l = f.lines[i], k = t.dataset.k;
      if (k === 'manual') { l.manual = t.checked; recalc(l); drawLines(); }
      else if (k === 'fish' || k === 'unit') { l[k] = t.value; drawLines(); }
    });
    m.addEventListener('click', function (e) {
      var rm = e.target.closest('[data-rm]');
      if (rm) { f.lines.splice(+rm.dataset.rm, 1); drawLines(); }
      var sb = e.target.closest('#sf-status button');
      if (sb) { f.status = sb.dataset.v; $$('#sf-status button', m).forEach(function (b) { b.classList.toggle('on', b === sb); }); }
    });
    $('#sf-add', m).onclick = function () { f.lines.push(newLine()); drawLines(); var s = m.querySelectorAll('[data-k="fish"]'); s[s.length - 1].focus(); };
    $('#sf-attach', m).onchange = function (e) { var fl = e.target.files[0]; if (fl) { f.attach = fl.name; $('#sf-attach-l', m).textContent = fl.name + ' (attached)'; } };
    var dupOk = false;
    $('#sf-save', m).onclick = function () {
      clearErr(m);
      f.date = $('#sf-date', m).value; f.boat = $('#sf-boat', m).value; f.extRef = $('#sf-ext', m).value.trim(); f.notes = $('#sf-notes', m).value.trim();
      var bName = $('#sf-buyer', m).value.trim();
      var bObj = st.buyers.find(function (b) { return b.name.toLowerCase() === bName.toLowerCase() || (b.aliases && b.aliases.toLowerCase().split(',').map(function (x) { return x.trim(); }).indexOf(bName.toLowerCase()) >= 0); });
      var ok = true;
      if (!f.date) { fieldErr(m, '#sf-date', 'Sale date is required'); ok = false; }
      if (!bName) { fieldErr(m, '#sf-buyer', 'Select a buyer'); ok = false; }
      f.lines.forEach(function (l, i) {
        if (!l.fish) { $('[data-l="' + i + '"][data-k="fish"]', m).classList.add('err'); ok = false; }
        if (!(+l.amount > 0)) { $('[data-l="' + i + '"][data-k="' + (l.manual ? 'amount' : 'qty') + '"]', m).classList.add('err'); if (!l.manual) $('[data-l="' + i + '"][data-k="rate"]', m).classList.add('err'); ok = false; }
      });
      if (!ok) { toast('Please fix the highlighted fields – your entries are kept.', true); return; }
      function finish(buyerId) {
        f.buyer = buyerId;
        if (!dupOk) {
          var dup = st.sales.find(function (s) {
            return s.status !== 'void' && (!ex || s.id !== ex.id) && s.boat === f.boat && s.date === f.date && s.buyer === f.buyer &&
              s.lines.some(function (a) { return f.lines.some(function (b) { return a.fish === b.fish && Math.abs(a.amount - b.amount) < 1; }); });
          });
          if (dup) {
            $('#sf-dup', m).innerHTML = '<div class="callout warn">' + ic('alert') + '<div><b>Possible duplicate.</b> Sale ' + esc(dup.ref) + ' has the same boat, date, buyer, fish and amount. Click Save again to save anyway.</div></div>';
            dupOk = true; $('#sf-dup', m).scrollIntoView({ behavior: 'smooth', block: 'center' }); return;
          }
        }
        f.lines.forEach(function (l) { l.qty = l.qty === '' ? null : +l.qty; l.rate = l.rate === '' ? null : +l.rate; l.amount = r2(l.amount); });
        if (ex) {
          var oldT = saleTotal(ex), oldStatus = ex.status;
          Object.assign(ex, f, { updatedBy: ses.name, updatedAt: nowStamp() });
          audit('Edited', 'Sale', ex.ref, 'Total: ' + money(oldT) + ' → ' + money(saleTotal(ex)) + (oldStatus !== ex.status ? '; Status: ' + oldStatus + ' → ' + ex.status : ''), '');
          toast('Sale ' + ex.ref + ' updated');
        } else {
          var b = find(st.boats, f.boat), mon = f.date.slice(2, 4) + f.date.slice(5, 7);
          var s = Object.assign({}, f, { id: uid('s'), ref: b.code + '-' + mon + '-' + nextSeq(b.code + mon), createdBy: ses.name, createdAt: nowStamp() });
          st.sales.push(s);
          audit('Created', 'Sale', s.ref, 'Total ' + money(saleTotal(s)) + ' · ' + s.lines.length + ' line(s)', '');
          toast('Sale ' + s.ref + ' saved · ' + money(saleTotal(s)));
        }
        save(); closeModal(); render();
      }
      if (bObj) finish(bObj.id);
      else {
        if (!can('master') && role() !== 'operator') { fieldErr(m, '#sf-buyer', 'Buyer not found'); return; }
        confirmBoxInline(m, 'Add “' + bName + '” as a new buyer?', function () {
          var nb = { id: uid('u'), name: bName, aliases: '', phone: '', opening: 0, active: true, verify: true };
          st.buyers.push(nb); audit('Master change', 'Buyer', bName, 'Quick-added from sale entry', ''); finish(nb.id);
        });
      }
    };
  }
  function confirmBoxInline(m, msg, yes) {
    var box = $('#sf-dup', m);
    box.innerHTML = '<div class="callout info">' + ic('info') + '<div style="flex:1">' + esc(msg) + '<div class="row" style="margin-top:8px"><button class="btn btn-sm btn-primary" id="cbi-y">Yes, add buyer</button><button class="btn btn-sm" id="cbi-n">No</button></div></div></div>';
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    $('#cbi-y', box).onclick = function () { box.innerHTML = ''; yes(); };
    $('#cbi-n', box).onclick = function () { box.innerHTML = ''; };
  }
  function voidForm(kind, id) {
    var body = '<div class="callout warn">' + ic('alert') + '<div>Financial records are never deleted. The record will be marked <b>Void</b>, removed from totals and kept in the audit history.</div></div><div class="field"><label class="req">Reason</label><textarea id="vf-r" placeholder="e.g. Duplicate entry"></textarea></div>';
    var m = openModal('Void record', body, '<button class="btn" data-close>Cancel</button><button class="btn btn-danger" id="vf-ok">' + ic('ban') + 'Void record</button>');
    $('#vf-ok', m).onclick = function () {
      var r = $('#vf-r', m).value.trim(); if (!r) { fieldErr(m, '#vf-r', 'Reason is required'); return; }
      if (kind === 'sale') { var s = find(st.sales, id); var old = s.status; s.status = 'void'; s.voidReason = r; liveReceipts().forEach(function (rc) { rc.alloc = rc.alloc.filter(function (a) { return a.sale !== id; }); }); audit('Voided', 'Sale', s.ref, 'Status: ' + old + ' → void; receipt allocations released to on-account', r); }
      if (kind === 'receipt') { var rc = find(st.receipts, id); rc.status = 'void'; rc.voidReason = r; audit('Voided', 'Receipt', rc.no, 'Receipt reversed: ' + money(rc.amount), r); }
      if (kind === 'bill') { var b = find(st.bills, id); b.status = 'void'; b.voidReason = r; audit('Voided', 'Bill', b.no, 'Bill amount ' + money(b.amount), r); }
      save(); closeModal(); render(); toast('Record voided');
    };
  }
  function printDoc(html) {
    $('#print-area').innerHTML = html; document.body.classList.add('print-doc');
    setTimeout(function () { window.print(); document.body.classList.remove('print-doc'); }, 50);
  }
  function printSale(id) {
    var s = find(st.sales, id);
    printDoc('<div class="doc"><div class="hd"><div><h1>One Star – Sale Statement</h1><div>' + esc(boatName(s.boat)) + '</div></div><div style="text-align:right"><b>' + esc(s.ref) + '</b><br>' + fdate(s.date) + (s.extRef ? '<br>Ref: ' + esc(s.extRef) : '') + '</div></div>' +
      '<div><b>Buyer:</b> ' + esc(buyerName(s.buyer)) + '</div><table><thead><tr><th>Fish</th><th>Qty</th><th>Breakdown</th><th class="num">Rate</th><th class="num">Amount</th></tr></thead><tbody>' +
      s.lines.map(function (l) { return '<tr><td>' + esc(fishName(l.fish)) + '</td><td>' + (l.qty ? numf(l.qty) + ' ' + esc(l.unit) : '') + '</td><td>' + esc(l.expr) + '</td><td class="num">' + (l.rate ? money(l.rate, true) : '') + '</td><td class="num">' + money(l.amount) + '</td></tr>'; }).join('') +
      '</tbody><tfoot><tr><th colspan="4">Total</th><th class="num">' + money(saleTotal(s)) + '</th></tr><tr><td colspan="4">Received</td><td class="num">' + money(allocTo(s.id)) + '</td></tr><tr><th colspan="4">Balance due</th><th class="num">' + money(saleBal(s)) + '</th></tr></tfoot></table>' +
      '<p style="margin-top:30px;font-size:12px">Printed ' + fdate(today()) + ' · This is a statement, not a GST invoice.</p></div>');
  }

  /* ---------- Receipts ---------- */
  VIEWS.receipts = function () {
    var list = liveReceiptsAll().filter(function (r) { return inP(r.date); }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var extra = '<div class="spacer"></div>' + (can('receipt') ? '<button class="btn btn-primary" data-act="newReceipt">' + ic('plus') + 'Record receipt</button>' : '');
    var h = filterBar({ extra: extra });
    var live = list.filter(function (r) { return r.status !== 'void'; });
    var byM = {}; live.forEach(function (r) { byM[r.method] = (byM[r.method] || 0) + r.amount; });
    h += '<div class="kpis">' + kpi('Received in period', money(sum(live, function (r) { return r.amount; })), live.length + ' receipts', 'rupee', 'ic-green', 'hero') +
      kpi('Cash', money(byM.Cash || 0), 'Cash receipts', 'wallet', 'ic-teal') + kpi('UPI', money(byM.UPI || 0), 'UPI receipts', 'rupee', 'ic-blue') +
      kpi('Bank / Cheque', money((byM['Bank Transfer'] || 0) + (byM.Cheque || 0)), 'Bank transfer & cheque', 'book', 'ic-amber') + '</div>';
    if (ui.boat !== 'all') h += '<div class="callout info">' + ic('info') + '<div>Receipts belong to buyers, not boats. This list shows all receipts; dashboard collections for a single boat count only amounts allocated to that boat’s invoices.</div></div>';
    h += '<div class="card"><div class="table-wrap"><table class="t rsp"><thead><tr><th>Date</th><th>Receipt no.</th><th>Buyer</th><th>Method</th><th>Reference</th><th>Received by</th><th class="num">Amount</th><th class="num">Allocated</th><th class="num">On-account</th></tr></thead><tbody>';
    if (!list.length) h += '<tr><td colspan="9">' + emptyState('No receipts in this period') + '</td></tr>';
    list.forEach(function (r) {
      var un = unallocated(r);
      h += '<tr class="click' + (r.status === 'void' ? ' void' : '') + '" data-act="viewReceipt" data-id="' + r.id + '"><td data-l="Date">' + fdate(r.date) + '</td><td data-l="No." class="mono">' + esc(r.no) + '</td><td class="cell-main" data-l="Buyer">' + esc(buyerName(r.buyer)) + (r.status === 'void' ? ' ' + statusBadge('void') : '') + '</td><td data-l="Method">' + esc(r.method) + '</td><td data-l="Reference" class="mono">' + esc(r.ref || '—') + '</td><td data-l="Received by">' + esc(r.receivedBy) + '</td><td data-l="Amount" class="num"><b>' + money(r.amount) + '</b></td><td data-l="Allocated" class="num">' + money(r.amount - un) + '</td><td data-l="On-account" class="num">' + (un > 0 ? '<span class="badge b-info">' + money(un) + '</span>' : '—') + '</td></tr>';
    });
    h += '</tbody></table></div></div>';
    return h;
  };
  function liveReceiptsAll() { return st.receipts; }
  function viewReceipt(id) {
    var r = find(st.receipts, id);
    var body = '<div class="kv"><div><small>Date</small><b>' + fdate(r.date) + '</b></div><div><small>Buyer</small><b>' + esc(buyerName(r.buyer)) + '</b></div><div><small>Method</small><b>' + esc(r.method) + '</b></div><div><small>Amount</small><b>' + money(r.amount) + '</b></div></div>' +
      '<h4 style="margin:0 0 8px">Allocation</h4><div class="card"><table class="t compact"><tbody>' +
      (r.alloc.length ? r.alloc.map(function (a) { var s = find(st.sales, a.sale); return '<tr class="click" data-act="viewSale" data-id="' + a.sale + '"><td class="mono">' + esc(s ? s.ref : '?') + '</td><td>' + (s ? fdate(s.date) : '') + '</td><td class="num"><b>' + money(a.amt) + '</b></td></tr>'; }).join('') : '') +
      (unallocated(r) > 0 ? '<tr><td colspan="2"><span class="badge b-info">On-account / unallocated credit</span></td><td class="num"><b>' + money(unallocated(r)) + '</b></td></tr>' : '') + '</tbody></table></div>' +
      '<p class="muted" style="font-size:12px">Reference: ' + esc(r.ref || '—') + ' · Received by ' + esc(r.receivedBy) + (r.notes ? ' · ' + esc(r.notes) : '') + '</p>' +
      (r.status === 'void' ? '<div class="callout bad">' + ic('ban') + '<div><b>Reversed.</b> ' + esc(r.voidReason || '') + '</div></div>' : '');
    var foot = r.status !== 'void' && can('void') ? '<button class="btn btn-danger" data-act="voidReceipt" data-id="' + r.id + '">' + ic('ban') + 'Reverse receipt</button>' : '';
    openModal('Receipt <span class="mono">' + esc(r.no) + '</span>', body, foot + '<button class="btn" data-close>Close</button>', 'mid');
  }
  function receiptForm(buyerId) {
    var body = '<div class="form-grid">' +
      '<div class="field"><label class="req">Date</label><input type="date" id="rf-date" value="' + today() + '"></div>' +
      '<div class="field span2"><label class="req">Buyer</label><select id="rf-buyer">' + opts(st.buyers.filter(function (b) { return b.active; }), buyerId || '', function (b) { return b.id; }, function (b) { return b.name; }, 'Select buyer…') + '</select></div>' +
      '<div class="field"><label class="req">Amount received (₹)</label><input type="number" inputmode="decimal" min="0" step="any" id="rf-amt"></div>' +
      '<div class="field"><label class="req">Method</label><select id="rf-method">' + opts(st.methods, 'UPI') + '</select></div>' +
      '<div class="field"><label>Reference / UTR / cheque no.</label><input id="rf-ref"></div>' +
      '<div class="field"><label>Received by</label><select id="rf-by">' + opts(st.users.filter(function (u) { return u.role !== 'viewer'; }).map(function (u) { return u.name; }), ses.name) + '</select></div>' +
      '<div class="field"><label>Notes</label><input id="rf-notes"></div></div>' +
      '<div class="row" style="margin-bottom:8px"><b>Allocate to invoices</b><span class="spacer"></span><button type="button" class="btn btn-sm" id="rf-auto">Auto-allocate (oldest first)</button><button type="button" class="btn btn-sm btn-ghost" id="rf-clear">Clear</button></div>' +
      '<div id="rf-open"></div><div class="alloc-sum" id="rf-sum"></div>';
    var m = openModal('Record buyer receipt', body, '<button class="btn" data-close>Cancel</button><button class="btn btn-primary" id="rf-save">' + ic('check') + 'Save receipt</button>', 'mid');
    var open = [];
    function drawOpen() {
      var b = $('#rf-buyer', m).value;
      open = b ? openInvoices(b) : [];
      var credit = b ? sum(liveReceipts().filter(function (r) { return r.buyer === b; }), unallocated) : 0;
      $('#rf-open', m).innerHTML = !b ? '<p class="muted">Select a buyer to see open invoices.</p>' : !open.length ? '<div class="callout ok">' + ic('check') + '<div>No open invoices. The full amount will be kept as on-account credit.</div></div>' :
        (credit > 0 ? '<div class="callout info">' + ic('info') + '<div>This buyer already has ' + money(credit) + ' on-account credit.</div></div>' : '') +
        '<div class="alloc-list">' + open.map(function (x, i) { return '<div class="alloc-row"><div><b class="mono">' + esc(x.s.ref) + '</b> <span class="muted">' + fdateS(x.s.date) + ' · ' + esc(boatName(x.s.boat)) + '</span></div><div class="bal muted">Balance ' + money(x.bal) + '</div><input class="inp" type="number" min="0" step="any" data-i="' + i + '" placeholder="0"></div>'; }).join('') + '</div>';
      drawSum();
    }
    function drawSum() {
      var amt = parseFloat($('#rf-amt', m).value) || 0, al = sum($$('[data-i]', m), function (e) { return parseFloat(e.value) || 0; });
      var un = r2(amt - al);
      $('#rf-sum', m).innerHTML = '<span>Received <b>' + money(amt, true) + '</b></span><span>Allocated <b>' + money(al, true) + '</b></span><span>' + (un < 0 ? '<b style="color:var(--bad)">Over-allocated by ' + money(-un, true) + '</b>' : 'On-account <b>' + money(un, true) + '</b>') + '</span>';
    }
    $('#rf-buyer', m).onchange = drawOpen;
    m.addEventListener('input', function (e) { if (e.target.id === 'rf-amt' || e.target.dataset.i != null) drawSum(); });
    $('#rf-auto', m).onclick = function () {
      var left = parseFloat($('#rf-amt', m).value) || 0;
      $$('[data-i]', m).forEach(function (e) { var x = open[+e.dataset.i]; var a = Math.min(left, x.bal); e.value = a > 0 ? r2(a) : ''; left = r2(left - Math.max(0, a)); });
      drawSum();
    };
    $('#rf-clear', m).onclick = function () { $$('[data-i]', m).forEach(function (e) { e.value = ''; }); drawSum(); };
    drawOpen();
    $('#rf-save', m).onclick = function () {
      clearErr(m);
      var amt = parseFloat($('#rf-amt', m).value) || 0, b = $('#rf-buyer', m).value, ok = true;
      if (!b) { fieldErr(m, '#rf-buyer', 'Select buyer'); ok = false; }
      if (!(amt > 0)) { fieldErr(m, '#rf-amt', 'Enter amount'); ok = false; }
      var alloc = [];
      $$('[data-i]', m).forEach(function (e) { var v = parseFloat(e.value) || 0, x = open[+e.dataset.i]; if (v > 0) { if (v > x.bal + 0.5) { e.classList.add('err'); ok = false; } alloc.push({ sale: x.s.id, amt: r2(v) }); } });
      if (sum(alloc, function (a) { return a.amt; }) > amt + 0.5) { toast('Allocated amount is more than received amount', true); ok = false; }
      if (!ok) return;
      var rc = { id: uid('r'), no: 'RC-' + nextSeq('RC'), date: $('#rf-date', m).value, buyer: b, amount: r2(amt), method: $('#rf-method', m).value, ref: $('#rf-ref', m).value.trim(), receivedBy: $('#rf-by', m).value, alloc: alloc, notes: $('#rf-notes', m).value.trim(), status: 'active', createdAt: nowStamp() };
      st.receipts.push(rc);
      audit('Created', 'Receipt', rc.no, money(rc.amount) + ' from ' + buyerName(b) + ' · allocated to ' + alloc.length + ' invoice(s)', '');
      save(); closeModal(); render(); toast('Receipt ' + rc.no + ' saved · ' + money(rc.amount));
    };
  }

  /* ---------- Buyer ledger ---------- */
  VIEWS.ledger = function () {
    var T = ui.to;
    if (ui.ledgerBuyer) return buyerStatement(ui.ledgerBuyer);
    var rows = st.buyers.map(function (b) {
      var buckets = [0, 0, 0, 0, 0];
      openInvoices(b.id, T, true).forEach(function (x) { buckets[bucketOf(dueDate(x.s), T)] += x.bal; });
      var credit = ui.boat === 'all' ? sum(liveReceipts().filter(function (r) { return r.buyer === b.id && r.date <= T; }), unallocated) : 0;
      var last = liveReceipts().filter(function (r) { return r.buyer === b.id; }).sort(function (a, c) { return a.date < c.date ? 1 : -1; })[0];
      return { b: b, buckets: buckets, credit: credit, out: r2(sum(buckets) - credit + (+b.opening || 0)), last: last };
    }).filter(function (x) { return x.out !== 0 || sum(x.buckets) > 0; }).sort(function (a, b) { return b.out - a.out; });
    var tb = [0, 0, 0, 0, 0]; rows.forEach(function (x) { x.buckets.forEach(function (v, i) { tb[i] += v; }); });
    var h = filterBar({ extra: '<span class="spacer"></span><span class="period-note">Balances as of <b>' + fdate(T) + '</b> · Due date = invoice date + ' + st.settings.buyerCreditDays + ' days</span>' });
    h += '<div class="grid g-main"><div class="card"><div class="card-h"><h3>Receivables ageing</h3><span class="sub">all buyers</span></div><div class="card-b">' + ageingBar(tb) + '</div></div>' +
      '<div class="card kpi hero"><div class="ic">' + ic('book') + '</div><div class="lbl">Total buyer outstanding</div><div class="val">' + money(sum(rows, function (x) { return x.out; })) + '</div><div class="meta">' + rows.filter(function (x) { return x.out > 0; }).length + ' buyers with balance · overdue ' + money(tb[1] + tb[2] + tb[3] + tb[4]) + '</div></div></div>';
    h += '<div class="card section-gap"><div class="card-h"><h3>Pending buyer payments</h3><span class="sub">Click a buyer for full statement</span></div><div class="card-b flush"><div class="table-wrap"><table class="t rsp"><thead><tr><th>Buyer</th><th class="num">Not due</th><th class="num">1–30</th><th class="num">31–60</th><th class="num">61–90</th><th class="num">90+</th><th class="num">On-account</th><th class="num">Outstanding</th><th>Last receipt</th></tr></thead><tbody>' +
      rows.map(function (x) {
        return '<tr class="click" data-act="ledgerBuyer" data-id="' + x.b.id + '"><td class="cell-main" data-l="Buyer">' + esc(x.b.name) + (x.b.verify ? ' <span class="badge b-warn" title="Spelling to be confirmed by owner">Verify name</span>' : '') + '</td>' +
          x.buckets.map(function (v, i) { return '<td data-l="' + BUCKETS[i] + '" class="num"' + (i >= 3 && v > 0 ? ' style="color:var(--bad);font-weight:700"' : '') + '>' + (v ? money(v) : '—') + '</td>'; }).join('') +
          '<td data-l="On-account" class="num">' + (x.credit ? '−' + money(x.credit) : '—') + '</td><td data-l="Outstanding" class="num"><b>' + money(x.out) + '</b></td><td data-l="Last receipt">' + (x.last ? fdateS(x.last.date) + ' · ' + money(x.last.amount) : '—') + '</td></tr>';
      }).join('') + '</tbody></table></div></div></div>';
    return h;
  };
  function buyerStatement(bid) {
    var b = find(st.buyers, bid), F = ui.from, T = ui.to;
    var sel = '<div class="field"><label>Buyer</label><select class="inp" id="lg-buyer">' + opts(st.buyers, bid, function (x) { return x.id; }, function (x) { return x.name; }) + '</select></div>';
    var h = filterBar({ extra: '<button class="btn btn-sm" data-act="ledgerBuyer" data-id="">← All buyers</button>' + sel + '<span class="spacer"></span><button class="btn btn-sm" data-act="print">' + ic('print') + 'Print statement</button>' });
    var opening = buyerOutstanding(bid, addDays(F, -1), true);
    var ev = [];
    st.sales.filter(function (s) { return s.buyer === bid && s.status === 'confirmed' && inP(s.date) && boatOk(s.boat); }).forEach(function (s) { ev.push({ d: s.date, t: 'Sale', ref: s.ref, s: s, desc: boatName(s.boat) + ' · ' + s.lines.map(function (l) { return fishName(l.fish); }).join(', '), dr: saleTotal(s), cr: 0 }); });
    liveReceipts().filter(function (r) { return r.buyer === bid && inP(r.date); }).forEach(function (r) {
      var amt = ui.boat === 'all' ? r.amount : sum(r.alloc.filter(function (a) { var s = find(st.sales, a.sale); return s && boatOk(s.boat); }), function (a) { return a.amt; });
      if (amt) ev.push({ d: r.date, t: 'Receipt', ref: r.no, r: r, desc: r.method + (r.ref ? ' · ' + r.ref : '') + (unallocated(r) > 0 ? ' · on-account ' + money(unallocated(r)) : ''), dr: 0, cr: amt });
    });
    ev.sort(function (a, c) { return a.d === c.d ? (a.t === 'Sale' ? -1 : 1) : a.d < c.d ? -1 : 1; });
    var bal = opening, dr = 0, cr = 0;
    var rowsH = '<tr><td data-l="Date">' + fdate(F) + '</td><td class="cell-main" data-l="">Opening balance</td><td data-l=""></td><td data-l=""></td><td data-l=""></td><td data-l=""></td><td data-l="Balance" class="num"><b>' + money(opening) + '</b></td></tr>';
    ev.forEach(function (e) {
      bal = r2(bal + e.dr - e.cr); dr += e.dr; cr += e.cr;
      rowsH += '<tr class="click" data-act="' + (e.s ? 'viewSale' : 'viewReceipt') + '" data-id="' + (e.s ? e.s.id : e.r.id) + '"><td data-l="Date">' + fdate(e.d) + '</td><td class="cell-main" data-l="Type">' + (e.t === 'Sale' ? '<span class="badge b-teal">Sale</span>' : '<span class="badge b-ok">Receipt</span>') + '</td><td data-l="Ref" class="mono">' + esc(e.ref) + '</td><td data-l="Details">' + esc(e.desc) + '</td><td data-l="Sales" class="num">' + (e.dr ? money(e.dr) : '') + '</td><td data-l="Received" class="num">' + (e.cr ? money(e.cr) : '') + '</td><td data-l="Balance" class="num"><b>' + money(bal) + '</b></td></tr>';
    });
    var buckets = [0, 0, 0, 0, 0], open = openInvoices(bid, T, true);
    open.forEach(function (x) { buckets[bucketOf(dueDate(x.s), T)] += x.bal; });
    h += '<div class="kpis">' + kpi('Opening balance', money(opening), 'as of ' + fdate(addDays(F, -1)), 'book', 'ic-blue') + kpi('Sales in period', money(dr), ev.filter(function (e) { return e.t === 'Sale'; }).length + ' invoices', 'fish', 'ic-teal') +
      kpi('Received in period', money(cr), ev.filter(function (e) { return e.t === 'Receipt'; }).length + ' receipts', 'rupee', 'ic-green') + kpi('Closing outstanding', money(bal), 'as of ' + fdate(T), 'wallet', 'ic-amber', 'hero') + '</div>';
    h += '<div class="grid g-main"><div class="card"><div class="card-h"><h3>Statement – ' + esc(b.name) + '</h3><span class="sub">' + fdate(F) + ' to ' + fdate(T) + '</span></div><div class="card-b flush"><div class="table-wrap"><table class="t rsp"><thead><tr><th>Date</th><th>Type</th><th>Ref</th><th>Details</th><th class="num">Sales (Dr)</th><th class="num">Received (Cr)</th><th class="num">Balance</th></tr></thead><tbody>' + rowsH + '</tbody><tfoot><tr><td colspan="4">Closing balance</td><td class="num">' + money(dr) + '</td><td class="num">' + money(cr) + '</td><td class="num">' + money(bal) + '</td></tr></tfoot></table></div></div></div>' +
      '<div><div class="card"><div class="card-h"><h3>Ageing</h3></div><div class="card-b">' + ageingBar(buckets) + '</div></div>' +
      '<div class="card section-gap"><div class="card-h"><h3>Open invoices</h3>' + (can('receipt') ? '<button class="btn btn-sm btn-primary" style="margin-left:auto" data-act="newReceipt" data-buyer="' + bid + '">' + ic('plus') + 'Receipt</button>' : '') + '</div><div class="card-b flush"><table class="t compact"><tbody>' +
      (open.length ? open.map(function (x) { var dd = daysBetween(dueDate(x.s), T); return '<tr class="click" data-act="viewSale" data-id="' + x.s.id + '"><td><span class="mono">' + esc(x.s.ref) + '</span><span class="sub">' + fdateS(x.s.date) + (dd > 0 ? ' · <b style="color:var(--bad)">' + dd + ' days overdue</b>' : ' · not due') + '</span></td><td class="num"><b>' + money(x.bal) + '</b><span class="sub">of ' + money(x.total) + '</span></td></tr>'; }).join('') : '<tr><td>' + emptyState('No open invoices') + '</td></tr>') +
      '</tbody></table></div></div></div></div>';
    return h;
  }
  VIEWS.ledger.after = function () { var s = $('#lg-buyer'); if (s) s.onchange = function () { ui.ledgerBuyer = s.value; render(); }; };

  /* ---------- Expenses ---------- */
  VIEWS.expenses = function () {
    var list = st.bills.filter(function (b) { return boatOk(b.boat) && inP(b.date) && (ui.expCat === 'all' || b.category === ui.expCat); }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var extra = '<div class="spacer"></div><div class="field"><label>Category</label><select class="inp" id="exp-cat">' + opts([{ id: 'all', name: 'All categories' }].concat(st.categories), ui.expCat, function (c) { return c.id; }, function (c) { return c.name; }) + '</select></div>' +
      (can('vpay') ? '<button class="btn" data-act="newVpay">' + ic('wallet') + 'Pay vendor</button>' : '') +
      (can('expense') ? '<button class="btn btn-primary" data-act="newExpense">' + ic('plus') + 'Add expense / bill</button>' : '');
    var h = filterBar({ extra: extra });
    var live = list.filter(function (b) { return b.status !== 'void'; });
    var tot = sum(live, function (b) { return b.amount; }), unpaid = sum(live, function (b) { return billBal(b); });
    h += '<div class="kpis">' + kpi('Expenses & bills', money(tot), live.length + ' entries (diesel shown separately)', 'bill', 'ic-red', 'hero') +
      kpi('Paid', money(tot - unpaid), 'Payments allocated', 'check', 'ic-green') + kpi('Unpaid balance', money(unpaid), 'On these entries', 'alert', 'ic-amber', '', 'vendors') +
      kpi('Shared / company', money(sum(live.filter(function (b) { return b.boat === 'shared'; }), function (b) { return b.amount; })), 'Not boat-specific', 'users', 'ic-blue') + '</div>';
    h += '<div class="card"><div class="table-wrap"><table class="t rsp"><thead><tr><th>Date</th><th>No.</th><th>Type</th><th>Boat</th><th>Vendor</th><th>Category / item</th><th class="num">Amount</th><th class="num">Balance</th><th>Status</th></tr></thead><tbody>';
    if (!list.length) h += '<tr><td colspan="9">' + emptyState('No expenses match these filters') + '</td></tr>';
    list.slice(0, 300).forEach(function (b) {
      var bs = billStatus(b);
      h += '<tr class="click' + (b.status === 'void' ? ' void' : '') + '" data-act="viewBill" data-id="' + b.id + '"><td data-l="Date">' + fdate(b.date) + '</td><td data-l="No." class="mono">' + esc(b.no) + (b.ref ? '<span class="sub">' + esc(b.ref) + '</span>' : '') + '</td><td data-l="Type">' + (b.type === 'Vendor bill' ? '<span class="badge b-info">Vendor bill</span>' : '<span class="badge">Expense</span>') + '</td><td data-l="Boat">' + boatBadge(b.boat) + '</td><td data-l="Vendor">' + esc(vendorName(b.vendor)) + '</td><td class="cell-main" data-l="Category"><span>' + esc(catName(b.category)) + '<span class="sub">' + esc(b.desc) + (b.qty ? ' · ' + numf(b.qty) + ' ' + esc(b.unit) : '') + '</span></span></td><td data-l="Amount" class="num"><b>' + money(b.amount) + '</b></td><td data-l="Balance" class="num">' + (billBal(b) > 0 ? money(billBal(b)) : '—') + '</td><td data-l="Status">' + statusBadge(bs) + '</td></tr>';
    });
    h += '</tbody><tfoot><tr><td colspan="6">' + live.length + ' entries</td><td class="num">' + money(tot) + '</td><td class="num">' + money(unpaid) + '</td><td></td></tr></tfoot></table></div></div>';
    return h;
  };
  VIEWS.expenses.after = function () { var s = $('#exp-cat'); if (s) s.onchange = function () { ui.expCat = s.value; render(); }; };
  function viewBill(id) {
    var b = find(st.bills, id);
    var pays = [];
    liveVpay().forEach(function (p) { p.alloc.forEach(function (a) { if (a.bill === id) pays.push({ p: p, amt: a.amt }); }); });
    var body = '<div class="kv"><div><small>Date</small><b>' + fdate(b.date) + '</b></div><div><small>Boat</small><b>' + esc(boatName(b.boat)) + '</b></div><div><small>Vendor</small><b>' + esc(vendorName(b.vendor)) + '</b></div><div><small>Category</small><b>' + esc(catName(b.category)) + '</b></div>' +
      '<div><small>Item</small><b>' + esc(b.desc) + '</b></div><div><small>Qty × rate</small><b>' + (b.qty ? numf(b.qty) + ' ' + esc(b.unit) + ' × ' + money(b.rate) : '—') + '</b></div><div><small>Bill ref</small><b>' + esc(b.ref || '—') + '</b></div><div><small>Due date</small><b>' + fdate(b.due) + '</b></div></div>' +
      '<h4 style="margin:0 0 8px">Payments against this ' + (b.type === 'Vendor bill' ? 'bill' : 'expense') + '</h4>' +
      (pays.length ? '<div class="card"><table class="t compact"><tbody>' + pays.map(function (x) { return '<tr><td>' + fdate(x.p.date) + '</td><td class="mono">' + esc(x.p.no) + '</td><td>' + esc(x.p.method) + ' · paid by ' + esc(x.p.paidBy) + '</td><td class="num"><b>' + money(x.amt) + '</b></td></tr>'; }).join('') + '</tbody></table></div>' : '<p class="muted">No payments yet.</p>') +
      '<div class="total-bar"><div><small>Balance payable</small><div class="big">' + money(billBal(b)) + '</div></div><div style="text-align:right">' + statusBadge(billStatus(b)) + '<div><small>Bill amount ' + money(b.amount) + '</small></div></div></div>' +
      '<div class="callout info" style="margin-top:14px">' + ic('info') + '<div>A bill is recorded once. Each instalment is a payment against it, so the expense is never counted twice.</div></div>' +
      (b.attach ? '<p>' + ic('clip') + ' ' + esc(b.attach) + '</p>' : '');
    var foot = '';
    if (b.status !== 'void' && can('void')) foot += '<button class="btn btn-danger" data-act="voidBill" data-id="' + b.id + '">' + ic('ban') + 'Void</button>';
    if (billBal(b) > 0 && can('vpay') && b.vendor) foot += '<button class="btn btn-primary" data-act="newVpay" data-vendor="' + b.vendor + '">' + ic('wallet') + 'Record payment</button>';
    openModal(b.type + ' <span class="mono">' + esc(b.no) + '</span>', body, foot + '<button class="btn" data-close>Close</button>', 'mid');
  }
  function expenseForm() {
    var mode = 'now';
    var body = '<div class="seg" id="ef-mode" style="margin-bottom:16px"><button type="button" data-v="now" class="on">' + ic('wallet') + 'Paid now (expense)</button><button type="button" data-v="bill">' + ic('bill') + 'Vendor bill (on credit)</button></div>' +
      '<div class="form-grid">' +
      '<div class="field"><label class="req">Date</label><input type="date" id="ef-date" value="' + today() + '"></div>' +
      '<div class="field"><label class="req">Boat</label><select id="ef-boat">' + boatOpts(ui.boat !== 'all' ? ui.boat : '', true) + '</select></div>' +
      '<div class="field"><label class="req">Category</label><select id="ef-cat">' + opts(st.categories.filter(function (c) { return c.active; }), '', function (c) { return c.id; }, function (c) { return c.name; }, 'Select…') + '</select></div>' +
      '<div class="field"><label id="ef-vendor-l">Vendor</label><select id="ef-vendor">' + opts(st.vendors.filter(function (v) { return v.active; }), '', function (v) { return v.id; }, function (v) { return v.name; }, '— Petty cash / no vendor —') + '</select></div>' +
      '<div class="field span2"><label class="req">Description / item</label><input id="ef-desc" placeholder="e.g. Ice blocks for catch"></div>' +
      '<div class="field"><label>Quantity</label><input type="number" step="any" min="0" id="ef-qty"></div>' +
      '<div class="field"><label>Unit</label><input id="ef-unit" list="ef-units" placeholder="block, litre, piece…"><datalist id="ef-units"><option>block</option><option>litre</option><option>piece</option><option>tanker</option><option>cylinder</option><option>kg</option></datalist></div>' +
      '<div class="field"><label>Rate</label><input type="number" step="any" min="0" id="ef-rate"></div>' +
      '<div class="field"><label class="req">Amount (₹)</label><input type="number" step="any" min="0" id="ef-amt"><span class="hint">Auto = qty × rate; you can override.</span></div>' +
      '<div class="field"><label>Bill / receipt no.</label><input id="ef-ref"></div>' +
      '<div class="field ef-bill" hidden><label>Due date</label><input type="date" id="ef-due" value="' + addDays(today(), st.settings.vendorCreditDays) + '"></div>' +
      '<div class="field ef-now"><label>Payment method</label><select id="ef-method">' + opts(st.methods, 'Cash') + '</select></div>' +
      '<div class="field ef-now"><label>Paid by / source</label><select id="ef-paidby">' + opts(st.paidBy, role() === 'operator' ? 'Boat Cash' : 'Owner') + '</select></div>' +
      '<div class="field span2"><label>Bill / receipt photo</label><label class="file-drop">' + ic('clip') + '<span id="ef-att-l">Tap to attach (optional)</span><input type="file" id="ef-att" accept="image/*,application/pdf"></label></div>' +
      '<div class="field span2"><label>Notes</label><input id="ef-notes"></div></div>';
    var m = openModal('Add expense / purchase', body, '<button class="btn" data-close>Cancel</button><button class="btn btn-primary" id="ef-save">' + ic('check') + 'Save</button>', 'mid');
    var att = '', amtTouched = false;
    m.addEventListener('click', function (e) {
      var b = e.target.closest('#ef-mode button'); if (!b) return;
      mode = b.dataset.v; $$('#ef-mode button', m).forEach(function (x) { x.classList.toggle('on', x === b); });
      $$('.ef-bill', m).forEach(function (x) { x.hidden = mode !== 'bill'; }); $$('.ef-now', m).forEach(function (x) { x.hidden = mode === 'bill'; });
      $('#ef-vendor-l', m).className = mode === 'bill' ? 'req' : '';
    });
    $('#ef-cat', m).onchange = function () { var c = catName(this.value); var v = st.vendors.find(function (x) { return x.type === c; }); if (v && !$('#ef-vendor', m).value) $('#ef-vendor', m).value = v.id; };
    $('#ef-amt', m).oninput = function () { amtTouched = true; };
    ['#ef-qty', '#ef-rate'].forEach(function (s) { $(s, m).oninput = function () { var q = parseFloat($('#ef-qty', m).value), r = parseFloat($('#ef-rate', m).value); if (q > 0 && r > 0 && !amtTouched) $('#ef-amt', m).value = r2(q * r); }; });
    $('#ef-att', m).onchange = function (e) { var f = e.target.files[0]; if (f) { att = f.name; $('#ef-att-l', m).textContent = f.name + ' (attached)'; } };
    $('#ef-save', m).onclick = function () {
      clearErr(m);
      var v = function (s) { return $(s, m).value.trim(); };
      var amt = parseFloat(v('#ef-amt')) || 0, ok = true;
      if (!v('#ef-cat')) { fieldErr(m, '#ef-cat', 'Select category'); ok = false; }
      if (!v('#ef-desc')) { fieldErr(m, '#ef-desc', 'Enter description'); ok = false; }
      if (!(amt > 0)) { fieldErr(m, '#ef-amt', 'Enter amount'); ok = false; }
      if (mode === 'bill' && !v('#ef-vendor')) { fieldErr(m, '#ef-vendor', 'Vendor is required for a bill on credit'); ok = false; }
      if (!ok) return;
      var qty = parseFloat(v('#ef-qty')) || null;
      var b = { id: uid('e'), no: 'BL-' + nextSeq('BL'), type: mode === 'bill' ? 'Vendor bill' : 'Expense', date: v('#ef-date'), boat: v('#ef-boat'), vendor: v('#ef-vendor') || null, category: v('#ef-cat'), desc: v('#ef-desc'), qty: qty, unit: v('#ef-unit'), rate: parseFloat(v('#ef-rate')) || null, amount: r2(amt), ref: v('#ef-ref'), due: mode === 'bill' ? v('#ef-due') : '', notes: v('#ef-notes'), status: 'active', createdBy: ses.name, createdAt: nowStamp(), attach: att };
      st.bills.push(b);
      if (mode === 'now') st.vpay.push({ id: uid('p'), no: 'VP-' + nextSeq('VP'), date: b.date, vendor: b.vendor, amount: b.amount, method: v('#ef-method'), paidBy: v('#ef-paidby'), ref: '', alloc: [{ bill: b.id, amt: b.amount }], notes: 'Paid at time of expense', status: 'active', createdAt: nowStamp() });
      audit('Created', b.type, b.no, catName(b.category) + ' · ' + money(b.amount) + (mode === 'now' ? ' · paid' : ' · unpaid bill'), '');
      save(); closeModal(); render(); toast(b.type + ' ' + b.no + ' saved · ' + money(b.amount));
    };
  }

  /* ---------- Vendor payables ---------- */
  VIEWS.vendors = function () {
    var T = ui.to;
    var rows = st.vendors.map(function (v) {
      var bills = liveBills().filter(function (b) { return b.vendor === v.id && b.date <= T && boatOk(b.boat); });
      var out = vendorOutstanding(v.id, T, true);
      var overdue = sum(bills.filter(function (b) { return b.due && b.due < T; }), function (b) { return billBal(b, T); });
      return { v: v, n: bills.length, total: sum(bills, function (b) { return b.amount; }), paid: sum(bills, function (b) { return billPaid(b.id, T); }), out: out, overdue: overdue };
    }).filter(function (x) { return x.n > 0; }).sort(function (a, b) { return b.out - a.out; });
    var pend = liveBills().filter(function (b) { return boatOk(b.boat) && b.vendor && billBal(b, T) > 0.5 && b.date <= T; }).sort(function (a, b) { return (a.due || a.date) < (b.due || b.date) ? -1 : 1; });
    var h = filterBar({ extra: '<span class="spacer"></span><span class="period-note">Balances as of <b>' + fdate(T) + '</b></span>' + (can('vpay') ? '<button class="btn btn-primary" data-act="newVpay">' + ic('wallet') + 'Pay vendor</button>' : '') });
    h += '<div class="kpis">' + kpi('Vendor outstanding', money(sum(rows, function (x) { return x.out; })), rows.filter(function (x) { return x.out > 0; }).length + ' vendors', 'truck', 'ic-blue', 'hero') +
      kpi('Overdue', money(sum(rows, function (x) { return x.overdue; })), 'Past due date', 'alert', 'ic-red') + kpi('Open bills', String(pend.length), 'Unpaid or part-paid', 'bill', 'ic-amber') +
      kpi('Paid in period', money(sum(liveVpay().filter(function (p) { return inP(p.date) && p.vendor; }), function (p) { return p.amount; })), 'To vendors', 'check', 'ic-green') + '</div>';
    h += '<div class="grid g2"><div class="card"><div class="card-h"><h3>Vendor-wise ledger</h3></div><div class="card-b flush"><div class="table-wrap"><table class="t rsp"><thead><tr><th>Vendor</th><th class="num">Bills</th><th class="num">Billed</th><th class="num">Paid</th><th class="num">Outstanding</th></tr></thead><tbody>' +
      rows.map(function (x) { return '<tr class="click" data-act="vendorStmt" data-id="' + x.v.id + '"><td class="cell-main" data-l="Vendor"><span>' + esc(x.v.name) + '<span class="sub">' + esc(x.v.type) + '</span></span></td><td data-l="Bills" class="num">' + x.n + '</td><td data-l="Billed" class="num">' + money(x.total) + '</td><td data-l="Paid" class="num">' + money(x.paid) + '</td><td data-l="Outstanding" class="num"><b>' + money(x.out) + '</b>' + (x.overdue > 0 ? '<span class="sub" style="color:var(--bad)">' + money(x.overdue) + ' overdue</span>' : '') + '</td></tr>'; }).join('') +
      '</tbody></table></div></div></div>';
    h += '<div class="card"><div class="card-h"><h3>Pending vendor payments</h3></div><div class="card-b flush"><div class="table-wrap"><table class="t rsp"><thead><tr><th>Vendor / bill</th><th>Due</th><th class="num">Total</th><th class="num">Balance</th></tr></thead><tbody>' +
      (pend.length ? pend.map(function (b) { var od = b.due && b.due < T ? daysBetween(b.due, T) : 0; return '<tr class="click" data-act="viewBill" data-id="' + b.id + '"><td class="cell-main" data-l=""><span>' + esc(vendorName(b.vendor)) + '<span class="sub">' + esc(b.no) + ' · ' + esc(b.ref || '') + ' · ' + esc(boatName(b.boat)) + '</span></span></td><td data-l="Due">' + (od ? '<span class="badge b-bad">' + od + 'd overdue</span>' : fdateS(b.due)) + '</td><td data-l="Total" class="num">' + money(b.amount) + '</td><td data-l="Balance" class="num"><b>' + money(billBal(b, T)) + '</b></td></tr>'; }).join('') : '<tr><td colspan="4">' + emptyState('Nothing pending') + '</td></tr>') +
      '</tbody></table></div></div></div></div>';
    return h;
  };
  function vendorStmt(vid) {
    var v = find(st.vendors, vid), ev = [];
    liveBills().filter(function (b) { return b.vendor === vid; }).forEach(function (b) { ev.push({ d: b.date, t: 'Bill', ref: b.no + (b.ref ? ' / ' + b.ref : ''), desc: catName(b.category) + ' · ' + b.desc, dr: b.amount, cr: 0 }); });
    liveVpay().filter(function (p) { return p.vendor === vid; }).forEach(function (p) { ev.push({ d: p.date, t: 'Payment', ref: p.no, desc: p.method + ' · ' + p.paidBy, dr: 0, cr: p.amount }); });
    ev.sort(function (a, b) { return a.d === b.d ? (a.t === 'Bill' ? -1 : 1) : a.d < b.d ? -1 : 1; });
    var bal = +v.opening || 0;
    var body = '<div class="kv"><div><small>Vendor</small><b>' + esc(v.name) + '</b></div><div><small>Type</small><b>' + esc(v.type) + '</b></div><div><small>Phone</small><b>' + esc(v.phone || '—') + '</b></div><div><small>Outstanding</small><b>' + money(vendorOutstanding(vid)) + '</b></div></div>' +
      '<div class="card"><div class="table-wrap"><table class="t compact"><thead><tr><th>Date</th><th>Type</th><th>Ref</th><th>Details</th><th class="num">Bill</th><th class="num">Paid</th><th class="num">Balance</th></tr></thead><tbody><tr><td colspan="6">Opening payable</td><td class="num">' + money(bal) + '</td></tr>' +
      ev.map(function (e) { bal = r2(bal + e.dr - e.cr); return '<tr><td class="nowrap">' + fdateS(e.d) + '</td><td>' + (e.t === 'Bill' ? '<span class="badge b-info">Bill</span>' : '<span class="badge b-ok">Payment</span>') + '</td><td class="mono">' + esc(e.ref) + '</td><td>' + esc(e.desc) + '</td><td class="num">' + (e.dr ? money(e.dr) : '') + '</td><td class="num">' + (e.cr ? money(e.cr) : '') + '</td><td class="num"><b>' + money(bal) + '</b></td></tr>'; }).join('') +
      '</tbody></table></div></div>';
    openModal('Vendor statement', body, (can('vpay') ? '<button class="btn btn-primary" data-act="newVpay" data-vendor="' + vid + '">' + ic('wallet') + 'Record payment</button>' : '') + '<button class="btn" data-close>Close</button>', 'wide');
  }
  function vpayForm(vendorId) {
    var body = '<div class="form-grid">' +
      '<div class="field"><label class="req">Date</label><input type="date" id="vf-date" value="' + today() + '"></div>' +
      '<div class="field span2"><label class="req">Vendor</label><select id="vf-vendor">' + opts(st.vendors, vendorId || '', function (v) { return v.id; }, function (v) { return v.name; }, 'Select vendor…') + '</select></div>' +
      '<div class="field"><label class="req">Amount paid (₹)</label><input type="number" min="0" step="any" id="vf-amt"></div>' +
      '<div class="field"><label>Method</label><select id="vf-method">' + opts(st.methods, 'Bank Transfer') + '</select></div>' +
      '<div class="field"><label>Paid by / source</label><select id="vf-by">' + opts(st.paidBy, 'Owner') + '</select></div>' +
      '<div class="field span2"><label>Reference</label><input id="vf-ref"></div></div>' +
      '<div class="row" style="margin-bottom:8px"><b>Allocate to bills</b><span class="spacer"></span><button type="button" class="btn btn-sm" id="vf-auto">Auto-allocate (oldest first)</button></div><div id="vf-open"></div><div class="alloc-sum" id="vf-sum"></div>';
    var m = openModal('Record vendor payment', body, '<button class="btn" data-close>Cancel</button><button class="btn btn-primary" id="vf-save">' + ic('check') + 'Save payment</button>', 'mid');
    var open = [];
    function draw() {
      var v = $('#vf-vendor', m).value;
      open = v ? liveBills().filter(function (b) { return b.vendor === v && billBal(b) > 0.5; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }) : [];
      $('#vf-open', m).innerHTML = !v ? '<p class="muted">Select a vendor to see unpaid bills.</p>' : !open.length ? '<div class="callout ok">' + ic('check') + '<div>No unpaid bills for this vendor.</div></div>' :
        '<div class="alloc-list">' + open.map(function (b, i) { return '<div class="alloc-row"><div><b class="mono">' + esc(b.no) + '</b> <span class="muted">' + fdateS(b.date) + ' · ' + esc(catName(b.category)) + ' · ' + esc(boatName(b.boat)) + '</span></div><div class="bal muted">Balance ' + money(billBal(b)) + '</div><input class="inp" type="number" min="0" step="any" data-i="' + i + '" placeholder="0"></div>'; }).join('') + '</div>';
      sumUp();
    }
    function sumUp() { var a = parseFloat($('#vf-amt', m).value) || 0, al = sum($$('[data-i]', m), function (e) { return parseFloat(e.value) || 0; }); $('#vf-sum', m).innerHTML = '<span>Paying <b>' + money(a, true) + '</b></span><span>Allocated <b>' + money(al, true) + '</b></span>' + (al > a + 0.5 ? '<b style="color:var(--bad)">Over-allocated</b>' : '<span>Advance to vendor <b>' + money(a - al, true) + '</b></span>'); }
    $('#vf-vendor', m).onchange = draw;
    m.addEventListener('input', function (e) { if (e.target.id === 'vf-amt' || e.target.dataset.i != null) sumUp(); });
    $('#vf-auto', m).onclick = function () { var left = parseFloat($('#vf-amt', m).value) || 0; $$('[data-i]', m).forEach(function (e) { var b = open[+e.dataset.i], a = Math.min(left, billBal(b)); e.value = a > 0 ? r2(a) : ''; left = r2(left - Math.max(0, a)); }); sumUp(); };
    draw();
    $('#vf-save', m).onclick = function () {
      clearErr(m);
      var v = $('#vf-vendor', m).value, amt = parseFloat($('#vf-amt', m).value) || 0, ok = true;
      if (!v) { fieldErr(m, '#vf-vendor', 'Select vendor'); ok = false; }
      if (!(amt > 0)) { fieldErr(m, '#vf-amt', 'Enter amount'); ok = false; }
      var alloc = [];
      $$('[data-i]', m).forEach(function (e) { var x = parseFloat(e.value) || 0, b = open[+e.dataset.i]; if (x > 0) { if (x > billBal(b) + 0.5) { e.classList.add('err'); ok = false; } alloc.push({ bill: b.id, amt: r2(x) }); } });
      if (sum(alloc, function (a) { return a.amt; }) > amt + 0.5) { toast('Allocated more than paid amount', true); ok = false; }
      if (!ok) return;
      var p = { id: uid('p'), no: 'VP-' + nextSeq('VP'), date: $('#vf-date', m).value, vendor: v, amount: r2(amt), method: $('#vf-method', m).value, paidBy: $('#vf-by', m).value, ref: $('#vf-ref', m).value.trim(), alloc: alloc, notes: '', status: 'active', createdAt: nowStamp() };
      st.vpay.push(p); audit('Allocated', 'Vendor payment', p.no, money(p.amount) + ' to ' + vendorName(v) + ' across ' + alloc.length + ' bill(s)', '');
      save(); closeModal(); render(); toast('Payment ' + p.no + ' saved');
    };
  }

  /* ---------- Diesel ---------- */
  VIEWS.diesel = function () {
    var list = st.diesel.filter(function (d) { return boatOk(d.boat) && inP(d.date); }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var h = filterBar({ extra: '<span class="spacer"></span>' + (can('diesel') ? '<button class="btn btn-primary" data-act="newDiesel">' + ic('plus') + 'Quick add diesel</button>' : '') });
    var L = sum(list, function (d) { return d.litres; }), A = sum(list, function (d) { return d.amount; });
    h += '<div class="kpis">' + kpi('Diesel spend', money(A), list.length + ' fills', 'fuel', 'ic-amber', 'hero') + kpi('Litres', numf(L, 0) + ' L', 'Total quantity', 'fuel', 'ic-teal') + kpi('Average ₹ / litre', L ? '₹' + numf(A / L, 2) : '—', 'Weighted by litres', 'chart', 'ic-blue') +
      kpi('Per boat', allowedBoats().map(function (b) { return '<span style="font-size:14px;display:block"><span class="dot ' + b.id + '"></span> ' + numf(sum(list.filter(function (d) { return d.boat === b.id; }), function (d) { return d.litres; }), 0) + ' L</span>'; }).join(''), allowedBoats().map(function (b) { return money(sum(list.filter(function (d) { return d.boat === b.id; }), function (d) { return d.amount; })); }).join(' · '), 'trend', 'ic-green') + '</div>';
    h += '<div class="card"><div class="table-wrap"><table class="t rsp"><thead><tr><th>Date</th><th>Boat</th><th>Station / vendor</th><th class="num">Litres</th><th class="num">₹ / litre</th><th class="num">Amount</th><th>Paid by</th><th>Note</th></tr></thead><tbody>' +
      (list.length ? list.map(function (d) { return '<tr><td data-l="Date">' + fdate(d.date) + '</td><td data-l="Boat">' + boatBadge(d.boat) + '</td><td class="cell-main" data-l="Station">' + esc(vendorName(d.station)) + '</td><td data-l="Litres" class="num">' + numf(d.litres) + '</td><td data-l="₹/L" class="num">' + money(d.amount / d.litres, true) + '</td><td data-l="Amount" class="num"><b>' + money(d.amount) + '</b></td><td data-l="Paid by">' + esc(d.paidBy) + ' · ' + esc(d.method) + '</td><td data-l="Note">' + esc(d.note || '—') + '</td></tr>'; }).join('') : '<tr><td colspan="8">' + emptyState('No diesel entries in this period') + '</td></tr>') +
      '</tbody><tfoot><tr><td colspan="3">Total</td><td class="num">' + numf(L) + ' L</td><td class="num">' + (L ? money(A / L, true) : '') + '</td><td class="num">' + money(A) + '</td><td colspan="2"></td></tr></tfoot></table></div></div>';
    return h;
  };
  function dieselForm() {
    var stations = st.vendors.filter(function (v) { return v.type === 'Diesel' && v.active; });
    var body = '<div class="form-grid c2">' +
      '<div class="field"><label class="req">Date</label><input type="date" id="df-date" value="' + today() + '"></div>' +
      '<div class="field"><label class="req">Boat</label><select id="df-boat">' + boatOpts(ui.boat !== 'all' ? ui.boat : '') + '</select></div>' +
      '<div class="field span2"><label class="req">Station / vendor</label><div class="seg" id="df-st">' + stations.map(function (s, i) { return '<button type="button" data-v="' + s.id + '" class="' + (i === 0 ? 'on' : '') + '">' + esc(s.name) + '</button>'; }).join('') + '</div></div>' +
      '<div class="field"><label class="req">Quantity (litres)</label><input type="number" inputmode="decimal" step="any" min="0" id="df-l"></div>' +
      '<div class="field"><label class="req">Amount (₹)</label><input type="number" inputmode="decimal" step="any" min="0" id="df-a"></div>' +
      '<div class="field span2"><div class="callout info" style="margin:0">' + ic('fuel') + '<div>Price per litre: <b id="df-rate">—</b> <span class="muted">(calculated)</span></div></div></div>' +
      '<div class="field"><label>Paid by</label><select id="df-by">' + opts(st.paidBy, 'Boat Cash') + '</select></div>' +
      '<div class="field"><label>Method</label><select id="df-m">' + opts(st.methods, 'Cash') + '</select></div>' +
      '<div class="field span2"><label>Note</label><input id="df-note" placeholder="Optional"></div></div>';
    var m = openModal('Quick add diesel', body, '<button class="btn" data-close>Cancel</button><button class="btn btn-primary" id="df-save">' + ic('check') + 'Save diesel</button>');
    var stn = stations[0] ? stations[0].id : null;
    m.addEventListener('click', function (e) { var b = e.target.closest('#df-st button'); if (b) { stn = b.dataset.v; $$('#df-st button', m).forEach(function (x) { x.classList.toggle('on', x === b); }); } });
    function rate() { var l = parseFloat($('#df-l', m).value), a = parseFloat($('#df-a', m).value); $('#df-rate', m).textContent = l > 0 && a > 0 ? money(a / l, true) + ' / L' : '—'; }
    $('#df-l', m).oninput = rate; $('#df-a', m).oninput = rate;
    $('#df-save', m).onclick = function () {
      clearErr(m);
      var l = parseFloat($('#df-l', m).value) || 0, a = parseFloat($('#df-a', m).value) || 0, ok = true;
      if (!(l > 0)) { fieldErr(m, '#df-l', 'Enter litres'); ok = false; }
      if (!(a > 0)) { fieldErr(m, '#df-a', 'Enter amount'); ok = false; }
      if (!ok) return;
      var d = { id: uid('d'), date: $('#df-date', m).value, boat: $('#df-boat', m).value, station: stn, litres: l, amount: r2(a), paidBy: $('#df-by', m).value, method: $('#df-m', m).value, note: $('#df-note', m).value.trim(), status: 'active', createdBy: ses.name, createdAt: nowStamp() };
      st.diesel.push(d); audit('Created', 'Diesel', boatName(d.boat), numf(l) + ' L · ' + money(a), '');
      save(); closeModal(); render(); toast('Diesel saved · ' + numf(l) + ' L · ' + money(a));
    };
  }

  /* ---------- Staff ---------- */
  VIEWS.staff = function () {
    var staff = st.staff.filter(function (s) { return boatOk(s.boat); });
    var pays = liveSpay().filter(function (p) { return inP(p.date) && staffBoatOk(p); }).sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    var h = filterBar({ extra: '<span class="spacer"></span>' + (can('master') ? '<button class="btn" data-act="newStaff">' + ic('plus') + 'Add staff</button>' : '') + (can('spay') ? '<button class="btn btn-primary" data-act="newSpay">' + ic('wallet') + 'Record payment</button>' : '') });
    var byT = {}; pays.forEach(function (p) { byT[p.type] = (byT[p.type] || 0) + p.amount; });
    h += '<div class="kpis">' + kpi('Paid to staff', money(sum(pays, function (p) { return p.amount; })), pays.length + ' payments', 'users', 'ic-teal', 'hero') + kpi('Salary', money(byT.Salary || 0), 'In period', 'wallet', 'ic-green') + kpi('Advances', money(byT.Advance || 0), 'In period', 'alert', 'ic-amber') + kpi('Bonus / other', money((byT.Bonus || 0) + (byT.Other || 0)), 'In period', 'trend', 'ic-blue') + '</div>';
    h += '<div class="staff-grid">' + staff.map(function (s) {
      var p = pays.filter(function (x) { return x.staff === s.id; });
      return '<div class="card staff-card"><div class="top"><span class="avatar" style="background:' + (s.boat === 'b1' ? 'var(--boat1)' : 'var(--boat2)') + '">' + initials(s.name) + '</span><div><b>' + esc(s.name) + '</b><small>' + esc(s.role) + ' · ' + esc(boatName(s.boat)) + '</small></div></div><dl><dt>Monthly salary</dt><dd>' + money(s.salary) + '</dd><dt>Paid in period</dt><dd>' + money(sum(p, function (x) { return x.amount; })) + '</dd><dt>Advances in period</dt><dd>' + money(sum(p.filter(function (x) { return x.type === 'Advance'; }), function (x) { return x.amount; })) + '</dd><dt>Status</dt><dd><span class="badge b-ok">' + esc(s.status) + '</span></dd></dl>' +
        (can('spay') ? '<button class="btn btn-sm" data-act="newSpay" data-staff="' + s.id + '">' + ic('wallet') + 'Pay</button>' : '') + '</div>';
    }).join('') + '</div>';
    h += '<div class="card section-gap"><div class="card-h"><h3>Payment history</h3></div><div class="card-b flush"><div class="table-wrap"><table class="t rsp"><thead><tr><th>Date</th><th>Staff</th><th>Type</th><th>Period</th><th>Method</th><th>Paid by</th><th class="num">Amount</th></tr></thead><tbody>' +
      (pays.length ? pays.map(function (p) { return '<tr><td data-l="Date">' + fdate(p.date) + '</td><td class="cell-main" data-l="Staff">' + esc(staffName(p.staff)) + '</td><td data-l="Type"><span class="badge ' + (p.type === 'Advance' ? 'b-warn' : p.type === 'Salary' ? 'b-ok' : 'b-info') + '">' + esc(p.type) + '</span></td><td data-l="Period">' + fmonth(p.period) + '</td><td data-l="Method">' + esc(p.method) + '</td><td data-l="Paid by">' + esc(p.paidBy) + '</td><td data-l="Amount" class="num"><b>' + money(p.amount) + '</b></td></tr>'; }).join('') : '<tr><td colspan="7">' + emptyState('No staff payments in this period') + '</td></tr>') +
      '</tbody></table></div></div></div>';
    h += '<div class="callout info section-gap">' + ic('info') + '<div><b>Phase 2 (optional):</b> salary-due and advance-recovery calculations can be added after payroll rules are confirmed. Phase 1 records actual payments, as in the current workbook.</div></div>';
    return h;
  };
  function spayForm(staffId) {
    var body = '<div class="form-grid c2">' +
      '<div class="field"><label class="req">Date</label><input type="date" id="pf-date" value="' + today() + '"></div>' +
      '<div class="field"><label class="req">Staff</label><select id="pf-staff">' + opts(st.staff.filter(function (s) { return ses.boats.indexOf(s.boat) >= 0; }), staffId || '', function (s) { return s.id; }, function (s) { return s.name + ' – ' + boatName(s.boat); }, 'Select staff…') + '</select></div>' +
      '<div class="field span2"><label>Payment type</label><div class="seg" id="pf-type">' + st.staffPayTypes.map(function (t, i) { return '<button type="button" data-v="' + t + '" class="' + (i === 0 ? 'on' : '') + '">' + t + '</button>'; }).join('') + '</div></div>' +
      '<div class="field"><label class="req">Amount (₹)</label><input type="number" min="0" step="any" id="pf-amt"></div>' +
      '<div class="field"><label>Period / month</label><input type="month" id="pf-period" value="' + today().slice(0, 7) + '"></div>' +
      '<div class="field"><label>Method</label><select id="pf-m">' + opts(st.methods, 'Cash') + '</select></div>' +
      '<div class="field"><label>Paid by</label><select id="pf-by">' + opts(st.paidBy, 'Owner') + '</select></div>' +
      '<div class="field span2"><label>Notes</label><input id="pf-notes"></div></div>';
    var m = openModal('Record staff payment', body, '<button class="btn" data-close>Cancel</button><button class="btn btn-primary" id="pf-save">' + ic('check') + 'Save payment</button>');
    var type = 'Salary';
    function fill() { var s = find(st.staff, $('#pf-staff', m).value); if (s && type === 'Salary') $('#pf-amt', m).value = s.salary; }
    $('#pf-staff', m).onchange = fill; fill();
    m.addEventListener('click', function (e) { var b = e.target.closest('#pf-type button'); if (b) { type = b.dataset.v; $$('#pf-type button', m).forEach(function (x) { x.classList.toggle('on', x === b); }); if (type !== 'Salary') $('#pf-amt', m).value = ''; else fill(); } });
    $('#pf-save', m).onclick = function () {
      clearErr(m);
      var s = $('#pf-staff', m).value, a = parseFloat($('#pf-amt', m).value) || 0, ok = true;
      if (!s) { fieldErr(m, '#pf-staff', 'Select staff'); ok = false; }
      if (!(a > 0)) { fieldErr(m, '#pf-amt', 'Enter amount'); ok = false; }
      if (!ok) return;
      var p = { id: uid('sp'), date: $('#pf-date', m).value, staff: s, type: type, amount: r2(a), period: $('#pf-period', m).value, method: $('#pf-m', m).value, paidBy: $('#pf-by', m).value, notes: $('#pf-notes', m).value.trim(), status: 'active', createdAt: nowStamp() };
      st.spay.push(p); audit('Created', 'Staff payment', staffName(s), type + ' ' + money(a) + ' for ' + fmonth(p.period), '');
      save(); closeModal(); render(); toast(type + ' of ' + money(a) + ' recorded for ' + staffName(s));
    };
  }
  function staffForm() {
    var body = '<div class="form-grid c2"><div class="field span2"><label class="req">Name</label><input id="sf2-name"></div><div class="field"><label>Role / work</label><input id="sf2-role" list="sf2-roles"><datalist id="sf2-roles"><option>Tandel (Captain)</option><option>Engine driver</option><option>Khalasi</option><option>Cook</option></datalist></div>' +
      '<div class="field"><label class="req">Boat</label><select id="sf2-boat">' + boatOpts('') + '</select></div><div class="field"><label>Monthly salary (₹)</label><input type="number" id="sf2-sal"></div><div class="field"><label>Start date</label><input type="date" id="sf2-start" value="' + today() + '"></div><div class="field span2"><label>Phone</label><input id="sf2-ph"></div></div>';
    var m = openModal('Add staff member', body, '<button class="btn" data-close>Cancel</button><button class="btn btn-primary" id="sf2-save">Save</button>');
    $('#sf2-save', m).onclick = function () {
      var n = $('#sf2-name', m).value.trim(); if (!n) { fieldErr(m, '#sf2-name', 'Name required'); return; }
      st.staff.push({ id: uid('st'), name: n, role: $('#sf2-role', m).value, boat: $('#sf2-boat', m).value, salary: +$('#sf2-sal', m).value || 0, start: $('#sf2-start', m).value, phone: $('#sf2-ph', m).value, status: 'Active', notes: '' });
      audit('Master change', 'Staff', n, 'Added', ''); save(); closeModal(); render(); toast(n + ' added');
    };
  }

  /* ---------- Reports ---------- */
  var REPORTS = [
    ['daily', 'Daily boat summary'], ['register', 'Sales register'], ['boatwise', 'Boat-wise sales'], ['fishwise', 'Fish-wise sales'],
    ['pendbuyer', 'Pending buyer payments'], ['pendvendor', 'Pending vendor payments'], ['expense', 'Purchase / expense'], ['diesel', 'Diesel'],
    ['staff', 'Staff payments'], ['cash', 'Cash / bank movement']
  ];
  function reportData(tab) {
    var T = ui.to, rows = [], cols = [], foot = null, note = '';
    if (tab === 'daily') {
      var d = ui.dailyDate || today(), b = ui.dailyBoat;
      cols = ['Section', 'Ref', 'Party', 'Details', { t: 'Amount', n: 1 }];
      var ss = st.sales.filter(function (s) { return s.status === 'confirmed' && s.date === d && s.boat === b; });
      ss.forEach(function (s) { s.lines.forEach(function (l) { rows.push(['Sale', s.ref, buyerName(s.buyer), fishName(l.fish) + ' · ' + (l.qty ? numf(l.qty) + ' ' + l.unit : '') + (l.rate ? ' @ ₹' + l.rate : '') + (l.expr ? ' (' + l.expr + ')' : ''), l.amount]); }); });
      var rc = 0; liveReceipts().filter(function (r) { return r.date === d; }).forEach(function (r) { r.alloc.forEach(function (a) { var s = find(st.sales, a.sale); if (s && s.boat === b) { rc += a.amt; rows.push(['Receipt', r.no, buyerName(r.buyer), r.method + ' · for ' + s.ref, a.amt]); } }); });
      var ex = liveBills().filter(function (x) { return x.date === d && x.boat === b; }); ex.forEach(function (x) { rows.push(['Expense', x.no, vendorName(x.vendor), catName(x.category) + ' · ' + x.desc, x.amount]); });
      var dz = liveDiesel().filter(function (x) { return x.date === d && x.boat === b; }); dz.forEach(function (x) { rows.push(['Diesel', '', vendorName(x.station), numf(x.litres) + ' L @ ₹' + numf(x.amount / x.litres, 2), x.amount]); });
      var S = sum(ss, saleTotal), E = sum(ex, function (x) { return x.amount; }), D = sum(dz, function (x) { return x.amount; });
      note = '<div class="kv"><div><small>Total sales</small><b>' + money(S) + '</b></div><div><small>Receipts</small><b>' + money(rc) + '</b></div><div><small>Expenses + diesel</small><b>' + money(E + D) + '</b></div><div><small>Sales − costs (day)</small><b>' + money(S - E - D) + '</b></div></div>';
    } else if (tab === 'register') {
      cols = ['Date', 'Boat', 'Sale ref', 'Buyer', 'Fish', { t: 'Qty', n: 1 }, 'Unit', 'Breakdown', { t: 'Rate', n: 1 }, { t: 'Line total', n: 1 }, 'Status'];
      st.sales.filter(function (s) { return boatOk(s.boat) && inP(s.date); }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (s) { s.lines.forEach(function (l) { rows.push([fdate(s.date), boatName(s.boat), s.ref, buyerName(s.buyer), fishName(l.fish), l.qty || '', l.unit, l.expr, l.rate || '', l.amount, s.status + (l.manual ? ' · manual' : '') + (l.verify ? ' · verify' : '')]); }); });
      foot = ['Total (confirmed)', '', '', '', '', '', '', '', '', sum(st.sales.filter(function (s) { return s.status === 'confirmed' && boatOk(s.boat) && inP(s.date); }), saleTotal), ''];
    } else if (tab === 'boatwise') {
      cols = ['Boat', 'Fish type', { t: 'Qty (kg)', n: 1 }, { t: 'Qty (box/other)', n: 1 }, { t: 'Entries', n: 1 }, { t: 'Amount', n: 1 }];
      allowedBoats().filter(function (b) { return boatOk(b.id); }).forEach(function (b) {
        var m = {};
        st.sales.filter(function (s) { return s.status === 'confirmed' && s.boat === b.id && inP(s.date); }).forEach(function (s) { s.lines.forEach(function (l) { var k = l.fish; m[k] = m[k] || { kg: 0, ot: 0, n: 0, a: 0 }; if (l.unit === 'kg') m[k].kg += +l.qty || 0; else m[k].ot += +l.qty || 0; m[k].n++; m[k].a += l.amount; }); });
        Object.keys(m).sort(function (x, y) { return m[y].a - m[x].a; }).forEach(function (k) { rows.push([b.name, fishName(k), m[k].kg, m[k].ot, m[k].n, m[k].a]); });
      });
      foot = ['Total', '', sum(rows, function (r) { return r[2]; }), sum(rows, function (r) { return r[3]; }), sum(rows, function (r) { return r[4]; }), sum(rows, function (r) { return r[5]; })];
    } else if (tab === 'fishwise') {
      cols = ['Fish type', { t: 'Qty (kg)', n: 1 }, { t: 'Avg ₹/kg', n: 1 }, { t: 'Qty (box/other)', n: 1 }, { t: 'Amount', n: 1 }, 'Top buyer'];
      var fm = {};
      st.sales.filter(function (s) { return s.status === 'confirmed' && boatOk(s.boat) && inP(s.date); }).forEach(function (s) { s.lines.forEach(function (l) { var k = l.fish; fm[k] = fm[k] || { kg: 0, kgA: 0, ot: 0, a: 0, by: {} }; if (l.unit === 'kg' && l.qty && !l.manual) { fm[k].kg += +l.qty; fm[k].kgA += l.amount; } else fm[k].ot += +l.qty || 0; fm[k].a += l.amount; fm[k].by[s.buyer] = (fm[k].by[s.buyer] || 0) + l.amount; }); });
      Object.keys(fm).sort(function (x, y) { return fm[y].a - fm[x].a; }).forEach(function (k) { var x = fm[k], tb = Object.keys(x.by).sort(function (a, b) { return x.by[b] - x.by[a]; })[0]; rows.push([fishName(k), x.kg, x.kg ? r2(x.kgA / x.kg) : '', x.ot, x.a, buyerName(tb) + ' (' + money(x.by[tb]) + ')']); });
      foot = ['Total', sum(rows, function (r) { return r[1]; }), '', sum(rows, function (r) { return r[3]; }), sum(rows, function (r) { return r[4]; }), ''];
      note = '<p class="muted" style="font-size:12px;margin:0 0 10px">Average rate uses only kg lines with a known rate; box and manual-amount lines are kept separate so no false kg conversion is made.</p>';
    } else if (tab === 'pendbuyer') {
      cols = ['Buyer', 'Invoice', 'Invoice date', 'Due date', { t: 'Invoice amt', n: 1 }, { t: 'Received', n: 1 }, { t: 'Balance', n: 1 }, { t: 'Days overdue', n: 1 }, 'Contact'];
      openInvoices(null, T, true).forEach(function (x) { var dd = daysBetween(dueDate(x.s), T); var b = find(st.buyers, x.s.buyer); rows.push([b.name, x.s.ref, fdate(x.s.date), fdate(dueDate(x.s)), x.total, x.paid, x.bal, dd > 0 ? dd : 0, b.phone || '']); });
      rows.sort(function (a, b) { return b[7] - a[7]; });
      foot = ['Total', '', '', '', sum(rows, function (r) { return r[4]; }), sum(rows, function (r) { return r[5]; }), sum(rows, function (r) { return r[6]; }), '', ''];
    } else if (tab === 'pendvendor') {
      cols = ['Vendor', 'Bill / ref', 'Bill date', 'Due date', 'Boat', { t: 'Total', n: 1 }, { t: 'Paid', n: 1 }, { t: 'Balance', n: 1 }, { t: 'Overdue days', n: 1 }];
      liveBills().filter(function (b) { return b.vendor && boatOk(b.boat) && b.date <= T && billBal(b, T) > 0.5; }).forEach(function (b) { rows.push([vendorName(b.vendor), b.no + (b.ref ? ' / ' + b.ref : ''), fdate(b.date), fdate(b.due), boatName(b.boat), b.amount, billPaid(b.id, T), billBal(b, T), b.due && b.due < T ? daysBetween(b.due, T) : 0]); });
      rows.sort(function (a, b) { return b[8] - a[8]; });
      foot = ['Total', '', '', '', '', sum(rows, function (r) { return r[5]; }), sum(rows, function (r) { return r[6]; }), sum(rows, function (r) { return r[7]; }), ''];
    } else if (tab === 'expense') {
      cols = ['Date', 'Boat', 'Vendor', 'Category', 'Description', { t: 'Qty', n: 1 }, { t: 'Amount', n: 1 }, 'Status', 'Paid by'];
      liveBills().filter(function (b) { return boatOk(b.boat) && inP(b.date); }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (b) {
        var pb = liveVpay().filter(function (p) { return p.alloc.some(function (a) { return a.bill === b.id; }); }).map(function (p) { return p.paidBy; });
        rows.push([fdate(b.date), boatName(b.boat), vendorName(b.vendor), catName(b.category), b.desc, b.qty ? b.qty + ' ' + b.unit : '', b.amount, billStatus(b), pb.filter(function (x, i) { return pb.indexOf(x) === i; }).join(', ')]);
      });
      foot = ['Total', '', '', '', '', '', sum(rows, function (r) { return r[6]; }), '', ''];
    } else if (tab === 'diesel') {
      cols = ['Date', 'Boat', 'Station / vendor', { t: 'Litres', n: 1 }, { t: '₹ / litre', n: 1 }, { t: 'Amount', n: 1 }, 'Paid by'];
      liveDiesel().filter(function (d) { return boatOk(d.boat) && inP(d.date); }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (d) { rows.push([fdate(d.date), boatName(d.boat), vendorName(d.station), d.litres, r2(d.amount / d.litres), d.amount, d.paidBy]); });
      var L = sum(rows, function (r) { return r[3]; }), A = sum(rows, function (r) { return r[5]; });
      foot = ['Total', '', '', L, L ? r2(A / L) : '', A, ''];
    } else if (tab === 'staff') {
      cols = ['Date', 'Staff', 'Boat', 'Payment type', 'Period', { t: 'Amount', n: 1 }, 'Method', 'Paid by'];
      liveSpay().filter(function (p) { return inP(p.date) && staffBoatOk(p); }).sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (p) { var s = find(st.staff, p.staff); rows.push([fdate(p.date), s ? s.name : '', s ? boatName(s.boat) : '', p.type, fmonth(p.period), p.amount, p.method, p.paidBy]); });
      foot = ['Total', '', '', '', '', sum(rows, function (r) { return r[5]; }), '', ''];
    } else if (tab === 'cash') {
      cols = ['Method', 'Source', { t: 'Money in', n: 1 }, { t: 'Money out', n: 1 }, { t: 'Net', n: 1 }];
      var g = {};
      function add(method, src, inn, out) { var k = method + '|' + src; g[k] = g[k] || [method, src, 0, 0]; g[k][2] += inn; g[k][3] += out; }
      liveReceipts().filter(function (r) { return inP(r.date); }).forEach(function (r) { add(r.method, 'Buyer receipts', r.amount, 0); });
      liveVpay().filter(function (p) { return inP(p.date); }).forEach(function (p) { add(p.method, 'Paid by ' + p.paidBy, 0, p.amount); });
      liveDiesel().filter(function (d) { return inP(d.date); }).forEach(function (d) { add(d.method, 'Paid by ' + d.paidBy, 0, d.amount); });
      liveSpay().filter(function (p) { return inP(p.date); }).forEach(function (p) { add(p.method, 'Paid by ' + p.paidBy, 0, p.amount); });
      Object.keys(g).sort().forEach(function (k) { var x = g[k]; rows.push([x[0], x[1], x[2], x[3], x[2] - x[3]]); });
      foot = ['Total', '', sum(rows, function (r) { return r[2]; }), sum(rows, function (r) { return r[3]; }), sum(rows, function (r) { return r[4]; })];
      note = '<p class="muted" style="font-size:12px;margin:0 0 10px">Based only on actual dated money movements (receipts, vendor payments, diesel and staff payments). All boats combined.</p>';
    }
    return { cols: cols, rows: rows, foot: foot, note: note };
  }
  var MONEY_COLS = /amount|total|received|balance|net|money|paid|invoice amt|rate|avg|line total|₹/i;
  function cellFmt(c, v) {
    var t = typeof c === 'string' ? c : c.t;
    if (typeof v === 'number') {
      if (/days|entries/i.test(t)) return v ? String(v) : '—';
      if (MONEY_COLS.test(t)) return money(v, /rate|avg|₹ \//i.test(t));
      return numf(v);
    }
    return esc(v);
  }
  VIEWS.reports = function () {
    var tab = ui.reportTab;
    var h = '<div class="tabs no-print">' + REPORTS.map(function (r) { return '<button class="' + (tab === r[0] ? 'on' : '') + '" data-act="reportTab" data-v="' + r[0] + '">' + r[1] + '</button>'; }).join('') + '</div>';
    var extra = '<span class="spacer"></span><button class="btn btn-sm" data-act="csv">' + ic('download') + 'Excel / CSV</button><button class="btn btn-sm" data-act="print">' + ic('print') + 'PDF / Print</button>';
    if (tab === 'daily') {
      if (!ui.dailyDate) { var last = st.sales.filter(function (s) { return s.status === 'confirmed' && s.boat === ui.dailyBoat; }).sort(function (a, b) { return a.date < b.date ? 1 : -1; })[0]; ui.dailyDate = last ? last.date : today(); }
      h += '<div class="filters no-print"><div class="field"><label>Date</label><input type="date" class="inp" id="rp-date" value="' + ui.dailyDate + '"></div><div class="field"><label>Boat</label><select class="inp" id="rp-boat">' + boatOpts(ui.dailyBoat) + '</select></div>' + extra + '</div>';
    } else h += filterBar({ extra: extra });
    var d = reportData(tab);
    var title = REPORTS.find(function (r) { return r[0] === tab; })[1];
    h += '<div class="card"><div class="card-h"><h3>' + title + '</h3><span class="sub">' + (tab === 'daily' ? esc(boatName(ui.dailyBoat)) + ' · ' + fdate(ui.dailyDate) : (/pend/.test(tab) ? 'As of ' + fdate(ui.to) : fdate(ui.from) + ' – ' + fdate(ui.to)) + (ui.boat !== 'all' ? ' · ' + esc(boatName(ui.boat)) : ' · All boats')) + '</span><span class="sub" style="margin-left:auto">' + d.rows.length + ' rows</span></div><div class="card-b">' + d.note +
      '<div class="table-wrap"><table class="t rsp"><thead><tr>' + d.cols.map(function (c) { return '<th' + (c.n ? ' class="num"' : '') + '>' + esc(c.t || c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      (d.rows.length ? d.rows.slice(0, 500).map(function (r) { return '<tr>' + r.map(function (v, i) { var c = d.cols[i]; return '<td data-l="' + esc(c.t || c) + '"' + (c.n ? ' class="num"' : '') + (i === 0 ? ' ' : '') + '>' + cellFmt(c, v) + '</td>'; }).join('') + '</tr>'; }).join('') : '<tr><td colspan="' + d.cols.length + '">' + emptyState('No data for these filters') + '</td></tr>') +
      '</tbody>' + (d.foot && d.rows.length ? '<tfoot><tr>' + d.foot.map(function (v, i) { var c = d.cols[i]; return '<td' + (c.n ? ' class="num"' : '') + '>' + (v === '' ? '' : cellFmt(c, v)) + '</td>'; }).join('') + '</tr></tfoot>' : '') + '</table></div></div></div>';
    return h;
  };
  VIEWS.reports.after = function () {
    var d = $('#rp-date'), b = $('#rp-boat');
    if (d) d.onchange = function () { ui.dailyDate = d.value; render(); };
    if (b) b.onchange = function () { ui.dailyBoat = b.value; ui.dailyDate = ''; render(); };
  };
  function exportCSV() {
    var d = reportData(ui.reportTab);
    var lines = [d.cols.map(function (c) { return c.t || c; })].concat(d.rows); if (d.foot) lines.push(d.foot);
    var csv = lines.map(function (r) { return r.map(function (v) { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','); }).join('\r\n');
    var blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'OneStar_' + ui.reportTab + '_' + (ui.reportTab === 'daily' ? ui.dailyDate : ui.from + '_to_' + ui.to) + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
    toast('Report exported – opens in Excel');
  }

  /* ---------- Masters ---------- */
  var MTABS = [['buyers', 'Buyers'], ['vendors', 'Vendors'], ['fish', 'Fish types'], ['boats', 'Boats'], ['categories', 'Expense categories'], ['methods', 'Payment methods'], ['users', 'Users & roles']];
  VIEWS.masters = function () {
    var t = ui.masterTab, h = '<div class="tabs">' + MTABS.map(function (x) { return '<button class="' + (t === x[0] ? 'on' : '') + '" data-act="masterTab" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    var addBtn = can('master') && t !== 'users' ? '<button class="btn btn-primary" data-act="addMaster">' + ic('plus') + 'Add</button>' : '';
    h += '<div class="row" style="margin-bottom:14px"><span class="muted" style="font-size:12.5px">Masters fill the dropdowns in every form. Items already used in transactions are <b>inactivated</b>, never deleted.</span><span class="spacer"></span>' + addBtn + '</div>';
    if (t === 'methods') {
      h += '<div class="grid g2"><div class="card"><div class="card-h"><h3>Payment methods</h3></div><div class="card-b">' + st.methods.map(function (x) { return '<span class="badge" style="margin:0 6px 6px 0;font-size:13px;padding:5px 12px">' + esc(x) + '</span>'; }).join('') + '</div></div>' +
        '<div class="card"><div class="card-h"><h3>Paid by / source</h3></div><div class="card-b">' + st.paidBy.map(function (x) { return '<span class="badge" style="margin:0 6px 6px 0;font-size:13px;padding:5px 12px">' + esc(x) + '</span>'; }).join('') + '</div></div>' +
        '<div class="card"><div class="card-h"><h3>Quantity units</h3></div><div class="card-b">' + st.units.map(function (x) { return '<span class="badge" style="margin:0 6px 6px 0;font-size:13px;padding:5px 12px">' + esc(x) + '</span>'; }).join('') + '</div></div>' +
        '<div class="card"><div class="card-h"><h3>Staff payment types</h3></div><div class="card-b">' + st.staffPayTypes.map(function (x) { return '<span class="badge" style="margin:0 6px 6px 0;font-size:13px;padding:5px 12px">' + esc(x) + '</span>'; }).join('') + '</div></div></div>';
      return h;
    }
    if (t === 'users') {
      h += '<div class="card"><div class="table-wrap"><table class="t rsp"><thead><tr><th>User</th><th>Role</th><th>Boats</th><th>What they can do</th></tr></thead><tbody>' +
        st.users.map(function (u) { return '<tr><td class="cell-main" data-l="User"><span class="row" style="gap:8px"><span class="avatar">' + initials(u.name) + '</span>' + esc(u.name) + '</span></td><td data-l="Role"><span class="badge b-teal">' + ROLES[u.role].label + '</span></td><td data-l="Boats">' + u.boats.map(boatBadge).join(' ') + '</td><td data-l="Access">' + ROLES[u.role].desc + '</td></tr>'; }).join('') + '</tbody></table></div></div>';
      return h;
    }
    var list = st[t], cols;
    if (t === 'buyers') cols = [['Name', function (x) { return '<b>' + esc(x.name) + '</b>' + (x.verify ? ' <span class="badge b-warn">Spelling to confirm</span>' : ''); }], ['Aliases', function (x) { return esc(x.aliases || '—'); }], ['Phone', function (x) { return esc(x.phone || '—'); }], ['Outstanding', function (x) { return money(buyerOutstanding(x.id)); }, 1]];
    if (t === 'vendors') cols = [['Name', function (x) { return '<b>' + esc(x.name) + '</b>'; }], ['Type', function (x) { return esc(x.type); }], ['Phone', function (x) { return esc(x.phone || '—'); }], ['Outstanding', function (x) { return money(vendorOutstanding(x.id)); }, 1]];
    if (t === 'fish') cols = [['Fish type', function (x) { return '<b>' + esc(x.name) + '</b>'; }], ['Aliases / spellings', function (x) { return esc(x.aliases || '—'); }], ['Sale lines', function (x) { return String(sum(st.sales, function (s) { return s.lines.filter(function (l) { return l.fish === x.id; }).length; })); }, 1]];
    if (t === 'boats') cols = [['Boat', function (x) { return boatBadge(x.id); }], ['Code', function (x) { return '<span class="mono">' + esc(x.code) + '</span>'; }], ['Staff', function (x) { return String(st.staff.filter(function (s) { return s.boat === x.id; }).length); }, 1]];
    if (t === 'categories') cols = [['Category', function (x) { return '<b>' + esc(x.name) + '</b>'; }], ['Entries', function (x) { return String(st.bills.filter(function (b) { return b.category === x.id; }).length); }, 1]];
    h += '<div class="card"><div class="table-wrap"><table class="t rsp"><thead><tr>' + cols.map(function (c) { return '<th' + (c[2] ? ' class="num"' : '') + '>' + c[0] + '</th>'; }).join('') + '<th>Status</th></tr></thead><tbody>' +
      list.map(function (x) { return '<tr>' + cols.map(function (c, i) { return '<td data-l="' + c[0] + '"' + (i === 0 ? ' class="cell-main"' : c[2] ? ' class="num"' : '') + '>' + c[1](x) + '</td>'; }).join('') + '<td data-l="Status">' + (can('master') ? '<label class="check"><input type="checkbox" data-act="toggleMaster" data-id="' + x.id + '"' + (x.active ? ' checked' : '') + '>' + (x.active ? 'Active' : 'Inactive') + '</label>' : (x.active ? 'Active' : 'Inactive')) + '</td></tr>'; }).join('') +
      '</tbody></table></div></div>';
    return h;
  };
  function addMasterForm() {
    var t = ui.masterTab, label = MTABS.find(function (x) { return x[0] === t; })[1];
    var extra = t === 'buyers' || t === 'vendors' ? '<div class="field"><label>Phone</label><input id="mf-ph"></div><div class="field"><label>Opening balance (₹)</label><input type="number" id="mf-ob" value="0"></div>' : '';
    if (t === 'vendors') extra += '<div class="field"><label>Type</label><select id="mf-type">' + opts(st.categories.map(function (c) { return c.name; }), '') + '</select></div>';
    if (t === 'boats') extra = '<div class="field"><label class="req">Short code</label><input id="mf-code" maxlength="4" placeholder="e.g. OS2"></div>';
    var body = '<div class="form-grid c2"><div class="field span2"><label class="req">Name</label><input id="mf-name"></div>' + (t === 'buyers' || t === 'fish' ? '<div class="field span2"><label>Aliases / other spellings</label><input id="mf-al" placeholder="Comma separated – prevents duplicates"></div>' : '') + extra + '</div>';
    var m = openModal('Add ' + label.replace(/s$/, '').toLowerCase(), body, '<button class="btn" data-close>Cancel</button><button class="btn btn-primary" id="mf-save">Save</button>');
    $('#mf-save', m).onclick = function () {
      var n = $('#mf-name', m).value.trim(); if (!n) { fieldErr(m, '#mf-name', 'Name required'); return; }
      if (st[t].some(function (x) { return x.name.toLowerCase() === n.toLowerCase() || (x.aliases && x.aliases.toLowerCase().indexOf(n.toLowerCase()) >= 0); })) { fieldErr(m, '#mf-name', 'This name (or alias) already exists'); return; }
      var o = { id: uid(t[0]), name: n, active: true };
      if ($('#mf-al', m)) o.aliases = $('#mf-al', m).value.trim();
      if ($('#mf-ph', m)) { o.phone = $('#mf-ph', m).value.trim(); o.opening = +$('#mf-ob', m).value || 0; }
      if ($('#mf-type', m)) o.type = $('#mf-type', m).value;
      if (t === 'fish') o.r = [0, 0];
      if (t === 'boats') { o.code = ($('#mf-code', m).value.trim() || 'B' + (st.boats.length + 1)).toUpperCase(); ses.boats.push(o.id); saveSes(); }
      st[t].push(o); audit('Master change', label, n, 'Added', ''); save(); closeModal(); render(); toast(n + ' added');
    };
  }

  /* ---------- Audit ---------- */
  VIEWS.audit = function () {
    var h = '<div class="callout info">' + ic('shield') + '<div>Every create, edit, void, allocation and master change is recorded with user, time, old → new values and reason. Financial records are voided or reversed – never deleted.</div></div>';
    h += '<div class="card"><div class="table-wrap"><table class="t rsp"><thead><tr><th>When</th><th>User</th><th>Action</th><th>Record</th><th>Change</th><th>Reason</th></tr></thead><tbody>' +
      st.audit.slice(0, 300).map(function (a) { var cls = a.action === 'Voided' ? 'b-bad' : a.action === 'Edited' ? 'b-warn' : a.action === 'Created' ? 'b-ok' : 'b-info'; return '<tr><td data-l="When" class="nowrap">' + fdate(a.at) + '<span class="sub">' + a.at.slice(11, 16) + '</span></td><td data-l="User">' + esc(a.user) + '</td><td data-l="Action"><span class="badge ' + cls + '">' + esc(a.action) + '</span></td><td class="cell-main" data-l="Record"><span>' + esc(a.type) + ' <span class="mono">' + esc(a.ref) + '</span></span></td><td data-l="Change">' + esc(a.details) + '</td><td data-l="Reason">' + esc(a.reason || '—') + '</td></tr>'; }).join('') +
      '</tbody></table></div></div>';
    return h;
  };

  /* ---------- Search ---------- */
  VIEWS.search = function () {
    var q = (ui.q || '').trim().toLowerCase();
    if (!q) return emptyState('Type in the search box above');
    var num = parseFloat(q.replace(/[₹,]/g, ''));
    function m(hay, amt) { return hay.toLowerCase().indexOf(q) >= 0 || (!isNaN(num) && amt != null && Math.abs(amt - num) < 1); }
    var S = st.sales.filter(function (s) { return ses.boats.indexOf(s.boat) >= 0 && m([s.ref, s.extRef, buyerName(s.buyer), s.date, fdate(s.date)].join(' '), saleTotal(s)); }).slice(0, 25);
    var R = can('receipt') || role() === 'viewer' ? st.receipts.filter(function (r) { return m([r.no, r.ref, buyerName(r.buyer), r.date, fdate(r.date)].join(' '), r.amount); }).slice(0, 25) : [];
    var B = st.bills.filter(function (b) { return (b.boat === 'shared' || ses.boats.indexOf(b.boat) >= 0) && m([b.no, b.ref, vendorName(b.vendor), catName(b.category), b.desc, b.date, fdate(b.date)].join(' '), b.amount); }).slice(0, 25);
    var h = '<p class="muted" style="margin-top:0">Results for “<b>' + esc(ui.q) + '</b>” · ' + (S.length + R.length + B.length) + ' found</p><div class="grid">';
    function grp(title, rows) { return rows ? '<div class="card sr-group"><div class="card-b"><h4>' + title + '</h4><table class="t compact"><tbody>' + rows + '</tbody></table></div></div>' : ''; }
    h += grp('Sales (' + S.length + ')', S.map(function (s) { return '<tr class="click" data-act="viewSale" data-id="' + s.id + '"><td class="mono">' + esc(s.ref) + '</td><td>' + fdate(s.date) + '</td><td>' + esc(buyerName(s.buyer)) + '</td><td>' + boatBadge(s.boat) + '</td><td class="num"><b>' + money(saleTotal(s)) + '</b></td></tr>'; }).join(''));
    h += grp('Receipts (' + R.length + ')', R.map(function (r) { return '<tr class="click" data-act="viewReceipt" data-id="' + r.id + '"><td class="mono">' + esc(r.no) + '</td><td>' + fdate(r.date) + '</td><td>' + esc(buyerName(r.buyer)) + '</td><td>' + esc(r.method) + '</td><td class="num"><b>' + money(r.amount) + '</b></td></tr>'; }).join(''));
    h += grp('Expenses & bills (' + B.length + ')', B.map(function (b) { return '<tr class="click" data-act="viewBill" data-id="' + b.id + '"><td class="mono">' + esc(b.no) + '</td><td>' + fdate(b.date) + '</td><td>' + esc(vendorName(b.vendor)) + '</td><td>' + esc(catName(b.category)) + '</td><td class="num"><b>' + money(b.amount) + '</b></td></tr>'; }).join(''));
    if (!S.length && !R.length && !B.length) h += emptyState('Nothing found. Try a buyer name, sale ref, bill number or amount.');
    return h + '</div>';
  };

  /* =========================================================
     SHELL: login, nav, routing
     ========================================================= */
  var TITLES = { dashboard: 'Owner Dashboard', sales: 'Fish Sales', receipts: 'Buyer Receipts', ledger: 'Buyer Ledger', expenses: 'Expenses & Purchases', vendors: 'Vendor Payables', diesel: 'Diesel', staff: 'Staff & Payments', reports: 'Reports', masters: 'Masters & Users', audit: 'Audit Log', search: 'Search' };
  function route() { var r = (location.hash || '#/dashboard').replace('#/', '').split('?')[0]; return VIEWS[r] ? r : 'dashboard'; }
  function allowed(r) { if (r === 'search') return true; var n = NAV.find(function (x) { return x.id === r; }); return n && n.roles.split(' ').indexOf(role()) >= 0; }

  function renderLogin() {
    $('#app').hidden = true; $('#login').hidden = false;
    var grid = $('#role-grid');
    var choices = [['owner', 'us1'], ['manager', 'us2'], ['operator', 'us3'], ['viewer', 'us5']];
    grid.innerHTML = choices.map(function (c) { return '<button class="role-card' + (ui.role === c[0] ? ' on' : '') + '" data-role="' + c[0] + '"><strong>' + ROLES[c[0]].label + '</strong><span>' + ROLES[c[0]].desc + '</span></button>'; }).join('') +
      (ui.role === 'operator' ? '<div class="field" style="grid-column:1/-1;margin:4px 0 0"><label>Assigned boat</label><select id="lg-boat">' + opts(st.boats, 'b1', function (b) { return b.id; }, function (b) { return b.name; }) + '</select></div>' : '');
    var login = { owner: 'owner@onestar', manager: 'accounts@onestar', operator: 'operator@onestar', viewer: 'partner@onestar' };
    $('#lg-mobile').value = login[ui.role];
  }
  function doLogin() {
    var r = ui.role, user;
    if (r === 'operator') { var b = $('#lg-boat') ? $('#lg-boat').value : 'b1'; user = st.users.find(function (u) { return u.role === 'operator' && u.boats[0] === b; }) || { name: 'Operator', boats: [b] }; }
    else user = st.users.find(function (u) { return u.role === r; });
    ses = { role: r, name: user.name, boats: user.boats.slice() };
    if (r === 'owner' || r === 'manager') ses.boats = st.boats.map(function (b) { return b.id; });
    saveSes();
    ui.boat = ses.boats.length === 1 ? ses.boats[0] : 'all';
    location.hash = r === 'operator' ? '#/sales' : '#/dashboard';
    boot();
  }
  function renderNav() {
    var cur = route(), r = role();
    var overdue = st.buyers.filter(function (b) { return openInvoices(b.id, today(), true).some(function (x) { return bucketOf(dueDate(x.s)) >= 2; }); }).length;
    var html = '', pending = null;
    NAV.forEach(function (n) {
      if (n.sec) { pending = n.sec; return; }
      if (n.roles.split(' ').indexOf(r) < 0) return;
      if (pending) { html += '<div class="nav-sec">' + pending + '</div>'; pending = null; }
      html += '<a href="#/' + n.id + '" class="' + (cur === n.id ? 'on' : '') + '">' + ic(n.icon) + '<span>' + n.label + '</span>' + (n.pill === 'overdue' && overdue ? '<span class="pill" title="Buyers with invoices 31+ days overdue">' + overdue + '</span>' : '') + '</a>';
    });
    $('#nav').innerHTML = html;
    $('#user-chip').innerHTML = '<span class="avatar">' + initials(ses.name) + '</span><div><b>' + esc(ses.name) + '</b><small>' + ROLES[r].label + '</small></div>';
    // bottom nav (mobile)
    var bn = r === 'operator' ? [['dashboard', 'Home', 'dash'], ['sales', 'Sales', 'fish'], null, ['diesel', 'Diesel', 'fuel'], ['expenses', 'Expenses', 'bill']]
      : [['dashboard', 'Home', 'dash'], ['sales', 'Sales', 'fish'], null, ['ledger', 'Ledger', 'book'], ['reports', 'Reports', 'chart']];
    $('#bottom-nav').innerHTML = bn.map(function (x) { return x ? '<a href="#/' + x[0] + '" class="' + (cur === x[0] ? 'on' : '') + '">' + ic(x[2]) + x[1] + '</a>' : '<span class="gap"></span>'; }).join('');
    $('#fab').hidden = r === 'viewer';
    // boat switch
    var bs = '';
    if (ses.boats.length > 1) bs += '<button class="' + (ui.boat === 'all' ? 'on' : '') + '" data-act="boat" data-v="all"><span class="dot all"></span>All<span class="lbl-long">&nbsp;boats</span></button>';
    allowedBoats().forEach(function (b) { bs += '<button class="' + (ui.boat === b.id ? 'on' : '') + '" data-act="boat" data-v="' + b.id + '"><span class="dot ' + b.id + '"></span>' + (b.id === 'b1' ? '<span>OS-1</span>' : b.id === 'b2' ? '<span>Rehan</span>' : esc(b.code)) + '<span class="lbl-long">' + (b.id === 'b1' ? '' : '') + '</span></button>'; });
    $('#boat-switch').innerHTML = bs;
  }
  function render() {
    if (!ses) return renderLogin();
    var r = route();
    if (!allowed(r)) { location.hash = '#/' + (role() === 'operator' ? 'sales' : 'dashboard'); return; }
    applyPreset();
    renderNav();
    $('#page-title').textContent = r === 'dashboard' && role() !== 'owner' ? 'Dashboard' : TITLES[r];
    var v = $('#view');
    v.innerHTML = (role() === 'viewer' ? '<div class="callout info no-print">' + ic('info') + '<div>You are signed in as a <b>read-only viewer</b>. You can view dashboards and reports but cannot add or change records.</div></div>' : '') +
      (role() === 'operator' ? '<div class="callout ok no-print">' + ic('fish') + '<div>Signed in as <b>' + esc(ses.name) + '</b>. You see only records for your assigned boat.</div></div>' : '') + VIEWS[r]();
    bindFilterInputs(v);
    if (VIEWS[r].after) VIEWS[r].after();
    document.title = TITLES[r] + ' · One Star';
  }
  function fabMenu() {
    var items = [];
    if (can('sale')) items.push(['newSale', 'Quick Add Sale', 'Boat, buyer & multiple fish lines', 'fish', 'ic-teal']);
    if (can('receipt')) items.push(['newReceipt', 'Buyer receipt', 'Money received & allocation', 'rupee', 'ic-green']);
    if (can('expense')) items.push(['newExpense', 'Expense / vendor bill', 'Ice, water, ration, spares…', 'bill', 'ic-red']);
    if (can('diesel')) items.push(['newDiesel', 'Diesel', 'Litres, amount & station', 'fuel', 'ic-amber']);
    if (can('vpay')) items.push(['newVpay', 'Pay vendor', 'Against one or more bills', 'wallet', 'ic-blue']);
    if (can('spay')) items.push(['newSpay', 'Staff payment', 'Salary, advance, bonus', 'users', 'ic-teal']);
    openModal('Quick add', '<div class="menu-list">' + items.map(function (i) { return '<button class="menu-item" data-act="' + i[0] + '"><span class="ic ' + i[4] + '">' + ic(i[3]) + '</span><span><b>' + i[1] + '</b><small>' + i[2] + '</small></span></button>'; }).join('') + '</div>');
  }

  var ACTIONS = {
    go: function (d) { location.hash = '#/' + d.v; },
    preset: function (d) { ui.preset = d.v; if (d.v !== 'custom') { ui.from = ''; } render(); },
    boat: function (d) { ui.boat = d.v; render(); },
    openNav: function () { $('#app').classList.add('nav-open'); },
    closeNav: function () { $('#app').classList.remove('nav-open'); },
    logout: function () { ses = null; saveSes(); try { localStorage.removeItem(KEY + '-session'); } catch (e) { } closeModal(); renderLogin(); },
    fab: fabMenu,
    newSale: function () { saleForm(); },
    editSale: function (d) { saleForm(d.id); },
    viewSale: function (d) { viewSale(d.id); },
    voidSale: function (d) { voidForm('sale', d.id); },
    printSale: function (d) { printSale(d.id); },
    newReceipt: function (d) { receiptForm(d.buyer); },
    viewReceipt: function (d) { viewReceipt(d.id); },
    voidReceipt: function (d) { voidForm('receipt', d.id); },
    ledgerBuyer: function (d) { ui.ledgerBuyer = d.id; closeModal(); if (route() !== 'ledger') location.hash = '#/ledger'; else render(); },
    newExpense: function () { expenseForm(); },
    viewBill: function (d) { viewBill(d.id); },
    voidBill: function (d) { voidForm('bill', d.id); },
    newVpay: function (d) { vpayForm(d.vendor); },
    vendorStmt: function (d) { vendorStmt(d.id); },
    newDiesel: function () { dieselForm(); },
    newSpay: function (d) { spayForm(d.staff); },
    newStaff: function () { staffForm(); },
    reportTab: function (d) { ui.reportTab = d.v; render(); },
    csv: exportCSV,
    print: function () { window.print(); },
    masterTab: function (d) { ui.masterTab = d.v; render(); },
    addMaster: addMasterForm,
    toggleMaster: function (d, el) { var x = find(st[ui.masterTab], d.id); x.active = el.checked; audit('Master change', ui.masterTab, x.name, x.active ? 'Re-activated' : 'Inactivated', ''); save(); render(); toast(x.name + (x.active ? ' activated' : ' inactivated')); }
  };

  function bindGlobal() {
    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-act]');
      if (!el || el.tagName === 'INPUT') return;
      var a = ACTIONS[el.dataset.act]; if (!a) return;
      e.preventDefault();
      if (el.closest('.sidebar') === null) $('#app').classList.remove('nav-open');
      a(el.dataset, el);
    });
    document.addEventListener('change', function (e) {
      var el = e.target; if (el.tagName === 'INPUT' && el.dataset.act && ACTIONS[el.dataset.act]) ACTIONS[el.dataset.act](el.dataset, el);
    });
    $('#nav').addEventListener('click', function (e) { if (e.target.closest('a')) $('#app').classList.remove('nav-open'); });
    window.addEventListener('hashchange', function () { closeModal(); render(); $('#view').scrollTop = 0; window.scrollTo(0, 0); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
    $('#search-form').addEventListener('submit', function (e) { e.preventDefault(); ui.q = $('#search-input').value; if (route() === 'search') render(); else location.hash = '#/search'; });
    $('#role-grid').addEventListener('click', function (e) { var b = e.target.closest('[data-role]'); if (b) { ui.role = b.dataset.role; renderLogin(); } });
    $('#lg-go').addEventListener('click', doLogin);
    $('#lg-reset').addEventListener('click', function () { st = DEMO.build(); save(); toast('Demo data reset'); });
  }
  function boot() {
    if (!ses) { renderLogin(); return; }
    $('#login').hidden = true; $('#app').hidden = false;
    if (ui.boat !== 'all' && ses.boats.indexOf(ui.boat) < 0) ui.boat = ses.boats.length === 1 ? ses.boats[0] : 'all';
    if (ses.boats.length === 1) ui.boat = ses.boats[0];
    ui.dailyBoat = ses.boats[0];
    render();
  }

  load();
  bindGlobal();
  boot();
})();
