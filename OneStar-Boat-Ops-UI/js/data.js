/* =========================================================
   One Star Boat Operations – Demo data (UI prototype only)
   Master values taken from the SRS (Appendix A).
   Transactions are generated sample data relative to today.
   ========================================================= */
window.DEMO = (function () {
  'use strict';

  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function addDays(iso, n) {
    var d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }

  var masters = {
    boats: [
      { id: 'b1', name: 'One Star 1', code: 'OS1', active: true },
      { id: 'b2', name: 'Rehan One Star', code: 'ROS', active: true }
    ],
    buyers: [
      { id: 'u1', name: 'Mohmmad Manga Fishmill', aliases: 'Manga', phone: '98XXXXXX11', opening: 0, active: true },
      { id: 'u2', name: 'Shadab', aliases: 'Shadap', phone: '98XXXXXX12', opening: 0, active: true },
      { id: 'u3', name: 'RNN', aliases: '', phone: '98XXXXXX13', opening: 0, active: true },
      { id: 'u4', name: 'PBV', aliases: '', phone: '', opening: 0, active: true },
      { id: 'u5', name: 'Sneha', aliases: '', phone: '98XXXXXX15', opening: 0, active: true },
      { id: 'u6', name: 'Babu NS', aliases: '', phone: '', opening: 0, active: true },
      { id: 'u7', name: 'Ahmed', aliases: '', phone: '', opening: 0, active: true },
      { id: 'u8', name: 'Yusuf Darve', aliases: 'Yusuf', phone: '98XXXXXX18', opening: 0, active: true },
      { id: 'u9', name: 'YM', aliases: '', phone: '', opening: 0, active: true },
      { id: 'u10', name: 'BM', aliases: '', phone: '', opening: 0, active: true },
      { id: 'u11', name: 'JMG', aliases: '', phone: '', opening: 0, active: true },
      { id: 'u12', name: 'Raheel', aliases: '', phone: '', opening: 0, active: true, verify: true },
      { id: 'u13', name: 'Royal', aliases: '', phone: '', opening: 0, active: true, verify: true },
      { id: 'u14', name: 'KMP', aliases: '', phone: '', opening: 0, active: true, verify: true },
      { id: 'u15', name: 'Gury', aliases: '', phone: '', opening: 0, active: true, verify: true },
      { id: 'u16', name: 'Cool', aliases: '', phone: '', opening: 0, active: true, verify: true }
    ],
    fish: [
      { id: 'f1', name: 'Bangda', aliases: 'Mackerel', r: [40, 75], q: [80, 700], active: true },
      { id: 'f2', name: 'Bangdi', aliases: '', r: [35, 55], q: [60, 500], active: true },
      { id: 'f3', name: 'Kaat Bangda', aliases: 'Kaut Bangda', r: [45, 60], q: [50, 300], active: true },
      { id: 'f4', name: 'Surmai', aliases: 'Seer fish', r: [450, 650], q: [10, 70], active: true },
      { id: 'f5', name: 'Pomfret', aliases: 'Paplet', r: [600, 900], q: [8, 50], active: true },
      { id: 'f6', name: 'Rawas', aliases: 'Indian salmon', r: [400, 550], q: [10, 60], active: true },
      { id: 'f7', name: 'Gedari', aliases: 'Gedar', r: [60, 95], q: [40, 300], active: true },
      { id: 'f8', name: 'Bela', aliases: '', r: [30, 50], q: [50, 400], active: true },
      { id: 'f9', name: 'Fishmill', aliases: 'Fish meal', r: [12, 18], q: [300, 2500], active: true },
      { id: 'f10', name: 'Local Fish', aliases: 'Mixed', r: [80, 150], q: [20, 200], active: true }
    ],
    categories: ['Diesel', 'Water', 'Ice', 'Maintenance spare', 'Ration (Kirana)', 'Gas', 'Others'].map(function (n, i) {
      return { id: 'c' + (i + 1), name: n, active: true };
    }),
    vendors: [
      { id: 'v1', name: 'Sai Ice Factory', type: 'Ice', phone: '97XXXXXX01', opening: 0, active: true },
      { id: 'v2', name: 'Harbour Water Supply', type: 'Water', phone: '97XXXXXX02', opening: 0, active: true },
      { id: 'v3', name: 'Al-Noor Kirana Stores', type: 'Ration (Kirana)', phone: '97XXXXXX03', opening: 0, active: true },
      { id: 'v4', name: 'Sagar Marine Spares', type: 'Maintenance spare', phone: '97XXXXXX04', opening: 0, active: true },
      { id: 'v5', name: 'City Gas Agency', type: 'Gas', phone: '97XXXXXX05', opening: 0, active: true },
      { id: 'v6', name: 'Jetty Fuel Station', type: 'Diesel', phone: '97XXXXXX06', opening: 0, active: true },
      { id: 'v7', name: 'Harbour Fuel Point', type: 'Diesel', phone: '97XXXXXX07', opening: 0, active: true }
    ],
    methods: ['Cash', 'UPI', 'Bank Transfer', 'Cheque', 'Other'],
    paidBy: ['Owner', 'Boat Cash', 'Company', 'Other'],
    units: ['kg', 'box', 'tub', 'piece', 'bundle'],
    staffPayTypes: ['Salary', 'Advance', 'Bonus', 'Other'],
    users: [
      { id: 'us1', name: 'Owner (Admin)', role: 'owner', boats: ['b1', 'b2'] },
      { id: 'us2', name: 'Accounts Manager', role: 'manager', boats: ['b1', 'b2'] },
      { id: 'us3', name: 'Operator – One Star 1', role: 'operator', boats: ['b1'] },
      { id: 'us4', name: 'Operator – Rehan One Star', role: 'operator', boats: ['b2'] },
      { id: 'us5', name: 'Partner (View only)', role: 'viewer', boats: ['b1', 'b2'] }
    ],
    settings: { buyerCreditDays: 7, vendorCreditDays: 15 }
  };

  function build() {
    var r = rng(20261020);
    var T = todayISO();
    var start = addDays(T, -88);
    var st = JSON.parse(JSON.stringify(masters));
    st.sales = []; st.receipts = []; st.bills = []; st.vpay = []; st.diesel = []; st.staff = []; st.spay = []; st.audit = [];
    st.seq = {}; st.createdOn = T;
    var n = 1;
    function id(p) { return p + (n++); }
    function pick(a) { return a[Math.floor(r() * a.length)]; }
    function between(a, b) { return a + r() * (b - a); }
    function seq(key) { st.seq[key] = (st.seq[key] || 0) + 1; return String(st.seq[key]).padStart(4, '0'); }
    function ts(d) { return d + 'T' + String(7 + Math.floor(r() * 12)).padStart(2, '0') + ':' + String(Math.floor(r() * 60)).padStart(2, '0') + ':00'; }
    var opName = { b1: 'Operator – One Star 1', b2: 'Operator – Rehan One Star' };

    /* ---------- Fish sales ---------- */
    var buyerPool = { b1: ['u1', 'u2', 'u5', 'u11', 'u14', 'u15', 'u16', 'u3', 'u7'], b2: ['u12', 'u3', 'u1', 'u2', 'u13', 'u8', 'u4', 'u6', 'u9', 'u10'] };
    for (var d = start; d < T; d = addDays(d, 1)) {
      st.boats.forEach(function (b) {
        if (r() > 0.42) return;
        var nb = 1 + Math.floor(r() * 3), used = {};
        for (var k = 0; k < nb; k++) {
          var bu = pick(buyerPool[b.id]); if (used[bu]) continue; used[bu] = 1;
          var nl = 1 + Math.floor(r() * 3), lines = [], fu = {};
          for (var j = 0; j < nl; j++) {
            var f = pick(st.fish); if (fu[f.id]) continue; fu[f.id] = 1;
            var line = { fish: f.id, unit: 'kg', expr: '', manual: false, verify: false };
            var roll = r();
            if (roll < 0.06 && ['f1', 'f2', 'f8', 'f9'].indexOf(f.id) >= 0) {
              var bx = 20 + Math.floor(r() * 70), w = (30 + Math.floor(r() * 8)) + (r() < 0.5 ? 0.5 : 0), ex = Math.floor(r() * 12);
              line.qty = bx; line.unit = 'box'; line.rate = null;
              line.expr = bx + ' boxes × ' + w + ' kg' + (ex ? ' + ' + ex + ' kg' : '');
              line.amount = Math.round((bx * w + ex) * between(f.r[0], f.r[1]) / 10) * 10; line.manual = true;
            } else if ((f.id === 'f1' || f.id === 'f2') && roll < 0.3) {
              line.unit = 'box'; line.qty = 5 + Math.floor(r() * 40); line.rate = Math.round(between(1200, 2200) / 50) * 50;
              line.amount = line.qty * line.rate;
            } else {
              line.qty = Math.round(between(f.q[0], f.q[1])); line.rate = Math.round(between(f.r[0], f.r[1]));
              line.amount = line.qty * line.rate;
            }
            if (r() < 0.03) line.verify = true;
            lines.push(line);
          }
          var mon = d.slice(2, 4) + d.slice(5, 7);
          var status = 'confirmed';
          if (d >= addDays(T, -2) && r() < 0.5) status = 'draft';
          var sale = {
            id: id('s'), ref: b.code + '-' + mon + '-' + seq(b.code + mon), extRef: r() < 0.4 ? 'NB-' + (100 + Math.floor(r() * 800)) : '',
            date: d, boat: b.id, buyer: bu, status: status, lines: lines,
            notes: lines.some(function (l) { return l.verify; }) ? 'Imported from handwritten register – value unclear, needs owner verification.' : '',
            createdBy: opName[b.id], createdAt: ts(d), attach: r() < 0.25 ? 'register-slip-' + d + '.jpg' : ''
          };
          st.sales.push(sale);
        }
      });
    }
    // one voided sale
    var vs = st.sales[Math.floor(st.sales.length * 0.6)];
    vs.status = 'void'; vs.voidReason = 'Duplicate entry – same slip entered twice';

    /* ---------- Buyer receipts ---------- */
    var unpaid = [];
    st.sales.forEach(function (s) {
      if (s.status !== 'confirmed') return;
      var tot = s.lines.reduce(function (a, l) { return a + l.amount; }, 0);
      var rd = addDays(s.date, 2 + Math.floor(r() * 24));
      if (rd >= T) { unpaid.push(s); return; }
      var p = r(), amt;
      if (p < 0.7) amt = tot; else if (p < 0.88) amt = Math.round(tot * between(0.35, 0.7) / 500) * 500; else { unpaid.push(s); return; }
      if (amt <= 0) { unpaid.push(s); return; }
      var m = r(), method = m < 0.35 ? 'UPI' : m < 0.7 ? 'Cash' : m < 0.95 ? 'Bank Transfer' : 'Cheque';
      st.receipts.push({
        id: id('r'), no: 'RC-' + seq('RC'), date: rd, buyer: s.buyer, amount: amt, method: method,
        ref: method === 'UPI' ? 'UPI' + Math.floor(between(100000, 999999)) : method === 'Cheque' ? 'CHQ ' + Math.floor(between(100000, 999999)) : '',
        receivedBy: r() < 0.6 ? 'Owner (Admin)' : 'Accounts Manager', alloc: [{ sale: s.id, amt: amt }], notes: '', status: 'active',
        createdAt: ts(rd)
      });
    });
    // one receipt split across two invoices
    var byB = {};
    unpaid.forEach(function (s) { if (s.date < addDays(T, -12)) (byB[s.buyer] = byB[s.buyer] || []).push(s); });
    var splitBuyer = Object.keys(byB).filter(function (k) { return byB[k].length >= 2; })[0];
    if (splitBuyer) {
      var a1 = byB[splitBuyer][0], a2 = byB[splitBuyer][1];
      var t1 = a1.lines.reduce(function (a, l) { return a + l.amount; }, 0), t2 = Math.round(a2.lines.reduce(function (a, l) { return a + l.amount; }, 0) / 2);
      var rd2 = addDays(T, -5);
      st.receipts.push({ id: id('r'), no: 'RC-' + seq('RC'), date: rd2, buyer: splitBuyer, amount: t1 + t2, method: 'Bank Transfer', ref: 'NEFT ' + Math.floor(between(10000000, 99999999)), receivedBy: 'Owner (Admin)', alloc: [{ sale: a1.id, amt: t1 }, { sale: a2.id, amt: t2 }], notes: 'Single payment covering two invoices', status: 'active', createdAt: ts(rd2) });
    }
    // on-account receipt
    var rd3 = addDays(T, -3);
    st.receipts.push({ id: id('r'), no: 'RC-' + seq('RC'), date: rd3, buyer: 'u5', amount: 15000, method: 'Cash', ref: '', receivedBy: 'Accounts Manager', alloc: [], notes: 'Advance / on-account – to be adjusted against next sale', status: 'active', createdAt: ts(rd3) });

    /* ---------- Expenses & vendor bills ---------- */
    var expTypes = [
      { c: 'Ice', v: 'v1', p: 0.28, a: [1500, 4800], unit: 'block', u: [20, 60] },
      { c: 'Water', v: 'v2', p: 0.14, a: [800, 2200], unit: 'tanker', u: [1, 2] },
      { c: 'Ration (Kirana)', v: 'v3', p: 0.09, a: [3000, 9500], unit: '', u: null },
      { c: 'Gas', v: 'v5', p: 0.03, a: [1100, 1150], unit: 'cylinder', u: [1, 1] },
      { c: 'Maintenance spare', v: 'v4', p: 0.025, a: [4000, 32000], unit: 'piece', u: [1, 4] },
      { c: 'Others', v: null, p: 0.035, a: [500, 3000], unit: '', u: null }
    ];
    var descs = { Ice: 'Ice blocks for catch', Water: 'Drinking water tanker', 'Ration (Kirana)': 'Ration for crew trip', Gas: 'Cooking gas cylinder', 'Maintenance spare': ['Engine oil filter', 'Propeller repair', 'Water pump seal', 'Net winch bearing', 'Battery replacement'], Others: ['Net repair labour', 'Jetty charges', 'Loading labour', 'Boat cleaning'] };
    for (d = start; d < T; d = addDays(d, 1)) {
      st.boats.forEach(function (b) {
        expTypes.forEach(function (e) {
          if (r() > e.p) return;
          var amount = Math.round(between(e.a[0], e.a[1]) / 10) * 10;
          var qty = e.u ? Math.round(between(e.u[0], e.u[1])) : null;
          var desc = descs[e.c]; if (Array.isArray(desc)) desc = pick(desc);
          var cat = st.categories.find(function (c) { return c.name === e.c; }).id;
          var payNow = !e.v || (amount < 3000 && r() < 0.7);
          var bill = {
            id: id('e'), no: 'BL-' + seq('BL'), type: payNow ? 'Expense' : 'Vendor bill', date: d, boat: b.id, vendor: e.v, category: cat, desc: desc,
            qty: qty, unit: e.unit, rate: qty ? Math.round(amount / qty) : null, amount: amount,
            ref: payNow ? '' : 'INV-' + Math.floor(between(1000, 9999)), due: payNow ? '' : addDays(d, st.settings.vendorCreditDays),
            notes: '', status: 'active', createdBy: r() < 0.5 ? opName[b.id] : 'Accounts Manager', createdAt: ts(d), attach: r() < 0.3 ? 'bill-' + d + '.jpg' : ''
          };
          st.bills.push(bill);
          function pay(date, amt) {
            st.vpay.push({ id: id('p'), no: 'VP-' + seq('VP'), date: date, vendor: e.v, amount: amt, method: payNow ? 'Cash' : pick(['Cash', 'UPI', 'Bank Transfer']), paidBy: payNow ? pick(['Boat Cash', 'Owner']) : pick(['Owner', 'Company']), ref: '', alloc: [{ bill: bill.id, amt: amt }], notes: '', status: 'active', createdAt: ts(date) });
          }
          if (payNow) pay(d, amount);
          else {
            var pd = addDays(d, 5 + Math.floor(r() * 25));
            if (pd < T) {
              var q = r();
              if (q < 0.6) pay(pd, amount);
              else if (q < 0.85) { var half = Math.round(amount * 0.5 / 100) * 100; pay(pd, half); var pd2 = addDays(pd, 10); if (pd2 < T && r() < 0.5) pay(pd2, amount - half); }
            }
          }
        });
      });
    }

    /* ---------- Diesel ---------- */
    st.boats.forEach(function (b) {
      var dd = addDays(start, Math.floor(r() * 4));
      while (dd < T) {
        var lit = Math.round(between(300, 900) / 10) * 10, rate = Math.round(between(91.5, 94.5) * 100) / 100;
        st.diesel.push({ id: id('d'), date: dd, boat: b.id, station: r() < 0.6 ? 'v6' : 'v7', litres: lit, amount: Math.round(lit * rate), paidBy: r() < 0.55 ? 'Boat Cash' : 'Owner', method: r() < 0.6 ? 'Cash' : 'UPI', note: '', status: 'active', createdBy: opName[b.id], createdAt: ts(dd) });
        dd = addDays(dd, 4 + Math.floor(r() * 3));
      }
    });

    /* ---------- Staff ---------- */
    var crew = [
      ['Salim Tandel', 'Tandel (Captain)', 'b1', 30000], ['Rafiq Shaikh', 'Engine driver', 'b1', 22000], ['Imran Patel', 'Khalasi', 'b1', 15000],
      ['Sunil More', 'Khalasi', 'b1', 15000], ['Javed Khan', 'Cook', 'b1', 14000],
      ['Anwar Hodekar', 'Tandel (Captain)', 'b2', 30000], ['Faiz Mulla', 'Engine driver', 'b2', 22000], ['Rohit Pawar', 'Khalasi', 'b2', 15000],
      ['Asif Shaikh', 'Khalasi', 'b2', 14000], ['Nitin Surve', 'Cook', 'b2', 13000]
    ];
    crew.forEach(function (c, i) {
      st.staff.push({ id: 'st' + (i + 1), name: c[0], role: c[1], boat: c[2], salary: c[3], start: '2025-0' + (1 + (i % 8)) + '-01', phone: '', status: 'Active', notes: '' });
    });
    st.staff[4].status = 'Active';
    var months = [];
    for (d = start; d < T; d = addDays(d, 1)) { var mm = d.slice(0, 7); if (months.indexOf(mm) < 0) months.push(mm); }
    st.staff.forEach(function (s) {
      months.forEach(function (mm) {
        var payDate = addDays(mm + '-01', 31).slice(0, 8) + String(1 + Math.floor(r() * 5)).padStart(2, '0');
        if (payDate < T && payDate >= start) st.spay.push({ id: id('sp'), date: payDate, staff: s.id, type: 'Salary', amount: s.salary, period: mm, method: r() < 0.6 ? 'Cash' : 'UPI', paidBy: 'Owner', notes: '', status: 'active', createdAt: ts(payDate) });
      });
      for (var dd2 = start; dd2 < T; dd2 = addDays(dd2, 1)) {
        if (r() < 0.012) st.spay.push({ id: id('sp'), date: dd2, staff: s.id, type: 'Advance', amount: Math.round(between(1000, 5000) / 500) * 500, period: dd2.slice(0, 7), method: 'Cash', paidBy: r() < 0.5 ? 'Boat Cash' : 'Owner', notes: 'Advance against salary', status: 'active', createdAt: ts(dd2) });
      }
    });
    if (st.staff[0]) st.spay.push({ id: id('sp'), date: addDays(T, -20), staff: st.staff[0].id, type: 'Bonus', amount: 5000, period: addDays(T, -20).slice(0, 7), method: 'Cash', paidBy: 'Owner', notes: 'Good catch bonus', status: 'active', createdAt: ts(addDays(T, -20)) });

    /* ---------- Audit (seed) ---------- */
    var cs = st.sales.filter(function (s) { return s.status === 'confirmed'; });
    var e1 = cs[cs.length - 6], e2 = cs[cs.length - 15];
    st.audit.push({ at: ts(addDays(T, -9)), user: 'Accounts Manager', action: 'Edited', type: 'Sale', ref: e1.ref, details: 'Line 1 rate: ₹' + (e1.lines[0].rate ? e1.lines[0].rate - 3 : 50) + ' → ₹' + (e1.lines[0].rate || 53), reason: 'Rate corrected as per buyer slip' });
    st.audit.push({ at: ts(addDays(T, -14)), user: 'Owner (Admin)', action: 'Voided', type: 'Sale', ref: vs.ref, details: 'Status: Confirmed → Void', reason: vs.voidReason });
    st.audit.push({ at: ts(addDays(T, -6)), user: 'Owner (Admin)', action: 'Master change', type: 'Buyer', ref: 'Shadab', details: 'Alias added: "Shadap"', reason: 'Same party – spelling variant in register' });
    st.audit.push({ at: ts(addDays(T, -4)), user: 'Accounts Manager', action: 'Allocated', type: 'Receipt', ref: 'RC-' + st.seq.RC, details: 'On-account ₹15,000 kept unallocated', reason: 'Buyer advance' });
    st.audit.push({ at: ts(addDays(T, -2)), user: 'Operator – One Star 1', action: 'Created', type: 'Sale', ref: e2.ref, details: 'Total ₹' + e2.lines.reduce(function (a, l) { return a + l.amount; }, 0).toLocaleString('en-IN'), reason: '' });
    st.audit.sort(function (a, b) { return a.at < b.at ? 1 : -1; });
    return st;
  }

  return { build: build, todayISO: todayISO, addDays: addDays };
})();
