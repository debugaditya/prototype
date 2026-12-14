/* Core: state, helpers, lifecycle rules. Views live in views.js, shell and events in main.js. */
(function () {
  "use strict";
  var D = window.IMX_DATA;
  var X = (window.IMX = { D: D });

  X.$ = function (s, r) { return (r || document).querySelector(s); };
  X.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  X.esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  var P = {
    home: '<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    need: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12l4 4 4-4"/>',
    offer: '<circle cx="12" cy="12" r="9"/><path d="M12 16V8M8 12l4-4 4 4"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
    warehouse: '<path d="M3 21V9l9-5 9 5v12M7 21v-7h10v7M7 17h10"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.5 3.2-5.5 6.5-5.5s5.9 2 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2 .6 3.3 2.4 3.7 5.2"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-5.4A8 8 0 1 1 21 12z"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 20a2 2 0 0 0 4 0"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    pin: '<path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    chev: '<path d="M9 6l6 6-6 6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
    box: '<path d="M21 8l-9-5-9 5v8l9 5 9-5zM3 8l9 5 9-5M12 13v8"/>',
    building: '<path d="M4 21V4h10v17M14 9h6v12M8 8h2M8 12h2M8 16h2"/>',
    grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    trend: '<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',
    send: '<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>'
  };
  X.ic = function (n, s) {
    s = s || 18;
    return '<svg class="ic" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || "") + "</svg>";
  };

  var saved = {};
  try { saved = JSON.parse(localStorage.getItem("imx_proto") || "{}"); } catch (e) {}

  X.S = {
    role: saved.role || "nonprofit",
    route: "home", params: [],
    overlay: null, chatOpen: false, chatId: null, notifOpen: false,
    tabs: { listings: "all", supp: "directory", internal: "resources", match: "need", wh: "all" },
    q: "", cat: "all",
    items: JSON.parse(JSON.stringify(D.items)),
    ships: JSON.parse(JSON.stringify(D.ships)),
    inv: JSON.parse(JSON.stringify(D.inv)),
    chats: JSON.parse(JSON.stringify(D.chats)),
    alerts: JSON.parse(JSON.stringify(D.alerts)),
    members: JSON.parse(JSON.stringify(D.members)),
    intMsgs: JSON.parse(JSON.stringify(D.intMsgs)),
    activity: JSON.parse(JSON.stringify(D.activity)),
    reqs: [], finding: {}, seq: 0, selMatch: null, selShip: null, justCreated: null,
    profile: { org: true, address: true, logo: false, verify: false, team: true },
    people: 12480
  };
  var S = X.S;
  X.persist = function () {
    try { localStorage.setItem("imx_proto", JSON.stringify({ role: S.role })); } catch (e) {}
  };

  X.STAGES = ["open", "matched", "requested", "accepted", "in_transit", "delivered"];
  X.STAGE_LABEL = { open: "Posted", matched: "Matched", requested: "Requested", accepted: "Accepted", in_transit: "In transit", delivered: "Delivered" };
  X.sIdx = function (s) { return X.STAGES.indexOf(s); };
  X.role = function () { return D.roles.filter(function (r) { return r.id === S.role; })[0]; };
  X.getItem = function (id) { return S.items.filter(function (i) { return i.id === id; })[0]; };
  X.getShip = function (id) { return S.ships.filter(function (s) { return s.id === id; })[0]; };
  X.nowT = function () { return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); };
  X.fmtDate = function (iso) { return new Date(iso + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }); };
  X.xy = function (c) { return D.cities[c] || [50, 50]; };
  X.miles = function (a, b) { var p = X.xy(a), q = X.xy(b); return Math.round(Math.hypot(p[0] - q[0], p[1] - q[1]) * 6); };
  var hash = function (s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };

  X.log = function (it, text) {
    it.log.unshift({ t: X.nowT(), text: text });
    S.activity.unshift({ t: X.nowT(), text: it.title + ": " + text, ctx: it.id });
  };

  X.toast = function (msg, label, fn) {
    var box = X.$("#toasts");
    if (!box) return;
    var el = document.createElement("div");
    el.className = "toast";
    el.setAttribute("role", "status");
    el.innerHTML = "<span>" + X.esc(msg) + "</span>" + (label ? "<button>" + X.esc(label) + "</button>" : "");
    if (label) el.querySelector("button").onclick = function () { fn(); el.remove(); };
    box.appendChild(el);
    setTimeout(function () { el.remove(); }, 4500);
  };

  /* AI match scoring. Same-category pairs score highest; logistics categories pair loosely. */
  var LOGI = ["Warehousing", "Transport", "Equipment"];
  X.matchesFor = function (it) {
    var out = [];
    S.items.forEach(function (o) {
      if (o.type === it.type || o.mine || o.status === "delivered") return;
      var base;
      if (o.cat === it.cat) base = 80;
      else if (LOGI.indexOf(o.cat) > -1 && LOGI.indexOf(it.cat) > -1) base = 60;
      else return;
      var d = X.miles(it.city, o.city);
      var score = Math.max(40, Math.min(98, base + (hash(it.id + o.id) % 12) - Math.min(10, Math.floor(d / 40))));
      var reasons = [o.cat === it.cat ? "Same category: " + it.cat : "Related logistics category", d + " mi apart"];
      if (o.unit === it.unit) {
        var need = it.type === "need" ? it : o, offer = it.type === "need" ? o : it;
        reasons.push("Offer covers " + Math.min(100, Math.round((offer.qty / need.qty) * 100)) + "% of the quantity");
      } else {
        reasons.push(o.qty.toLocaleString() + " " + o.unit + " listed");
      }
      if (hash(o.id) % 2 === 0) reasons.push("Verified partner");
      out.push({ other: o, score: score, reasons: reasons, miles: d });
    });
    out.sort(function (a, b) { return b.score - a.score; });
    return out.slice(0, 5);
  };

  X.stageAction = function (it) {
    var m = {
      open: { label: "Run AI match", act: "findMatches" },
      matched: { label: "Request top match", act: "requestTop" },
      requested: { label: "Open chat", act: "openChatFor" },
      accepted: { label: "Plan shipment", act: "planShip" },
      in_transit: { label: "Track", act: "trackShip" },
      delivered: { label: it.storyDone ? "Story shared" : "Share story", act: it.storyDone ? "" : "story" }
    };
    return m[it.status];
  };

  /* The queue that tells the user what to do next, built from live state. */
  X.nextUp = function () {
    var out = [], pr = { accepted: 0, matched: 1, open: 2, requested: 3, in_transit: 4, delivered: 5 };
    S.items.filter(function (i) { return i.mine; }).forEach(function (it) {
      var kind = it.type === "need" ? "Need" : "Offer", st = it.status, e = { id: it.id, pr: pr[st] + (it.urg === "critical" ? -0.5 : 0) };
      if (st === "open") { e.ic = "spark"; e.title = "Find partners for " + it.title; e.sub = kind + " " + it.id + " has no matches yet"; e.cta = "Run AI match"; e.act = "findMatches"; }
      else if (st === "matched") { var b = X.matchesFor(it)[0]; e.ic = "check"; e.title = "Request " + (b ? b.other.org : "the top match") + " for " + it.title; e.sub = b ? b.score + "% fit, " + b.miles + " mi away" : "Matches are ready"; e.cta = "Request"; e.act = "requestTop"; }
      else if (st === "requested") { e.ic = "chat"; e.title = "Waiting on a reply for " + it.title; e.sub = "Request sent, chat is open"; e.cta = "Open chat"; e.act = "openChatFor"; }
      else if (st === "accepted") { e.ic = "truck"; e.title = "Plan the shipment for " + it.title; e.sub = "Partner accepted. Pickup needs a date and reference number"; e.cta = "Plan shipment"; e.act = "planShip"; }
      else if (st === "in_transit") { var sh = X.getShip(it.ship); e.ic = "pin"; e.title = "Track " + it.title; e.sub = sh ? "ETA " + X.eta(sh) : "In transit"; e.cta = "Track"; e.act = "trackShip"; }
      else if (st === "delivered" && !it.storyDone) { e.ic = "check"; e.title = "Share the result of " + it.title; e.sub = "Delivered. A short story helps the donor report impact"; e.cta = "Write story"; e.act = "story"; }
      else return;
      out.push(e);
    });
    S.inv.filter(function (v) { return v.on <= v.reorder; }).forEach(function (v) {
      out.push({ id: v.sku, pr: 2.2, ic: "warehouse", title: v.name + " is below reorder level", sub: v.on + " " + v.unit + " on hand, reorder at " + v.reorder, cta: "Create need", act: "needFromStock" });
    });
    var pc = X.profilePct();
    if (pc < 100) out.push({ id: "profile", pr: 6, ic: "user", title: "Finish your organization profile", sub: pc + "% complete. Supplier search ranks complete profiles first", cta: "Finish", act: "go", to: "profile" });
    out.sort(function (a, b) { return a.pr - b.pr; });
    return out;
  };
  X.profilePct = function () {
    var k = Object.keys(S.profile), n = k.filter(function (x) { return S.profile[x]; }).length;
    return Math.round((n / k.length) * 100);
  };

  /* Chat */
  X.ensureChat = function (ctx, title, partner) {
    var c = S.chats.filter(function (c) { return c.ctx === ctx; })[0];
    if (!c) { c = { id: "c-" + ctx, ctx: ctx, title: title, partner: partner, unread: 0, msgs: [] }; S.chats.unshift(c); }
    return c;
  };
  var REPLIES = ["Received. Checking stock and I will confirm within the hour.", "Confirmed on our side. Send the pickup window when you have it.", "We can do that. Please share the receiving dock hours."];
  X.reply = function (cid) {
    setTimeout(function () {
      var c = S.chats.filter(function (c) { return c.id === cid; })[0];
      if (!c) return;
      c.msgs.push({ me: false, text: REPLIES[c.msgs.length % REPLIES.length], t: X.nowT() });
      if (!(S.chatOpen && S.chatId === cid)) c.unread++;
      if (X.renderDock) X.renderDock();
      if (X.renderBadges) X.renderBadges();
    }, 1500);
  };
  X.unreadChats = function () { return S.chats.reduce(function (n, c) { return n + (c.unread || 0); }, 0); };

  /* Lifecycle transitions */
  X.findMatches = function (id) {
    var it = X.getItem(id);
    if (!it || S.finding[id]) return;
    S.finding[id] = true;
    X.render();
    setTimeout(function () {
      S.finding[id] = false;
      if (X.sIdx(it.status) < 1) it.status = "matched";
      var n = X.matchesFor(it).length;
      X.log(it, "AI match found " + n + " " + (it.type === "need" ? "offers" : "needs"));
      X.toast(n + " matches found for " + it.title);
      X.render();
    }, 1300);
  };
  X.requestMatch = function (id, otherId) {
    var it = X.getItem(id), o = X.getItem(otherId);
    if (!it || !o) return;
    it.reqTo = o.id;
    if (X.sIdx(it.status) < 2) it.status = "requested";
    X.log(it, "Request sent to " + o.org);
    var c = X.ensureChat(it.id, it.title, o.org);
    c.msgs.push({ me: true, text: "Hi " + o.org + ", we would like to request your " + o.title + " for " + it.title + ". Can you confirm availability?", t: X.nowT() });
    S.reqs.unshift({ id: "R-" + (100 + S.reqs.length), item: it.id, to: o.org, what: o.title, status: "pending", qty: it.qty + " " + it.unit });
    X.reply(c.id);
    X.openChat(c.id);
    X.toast("Request sent to " + o.org);
    X.render();
  };
  X.requestTop = function (id) {
    var it = X.getItem(id), m = it && X.matchesFor(it)[0];
    if (m) X.requestMatch(id, m.other.id);
  };
  X.accept = function (id) {
    var it = X.getItem(id);
    if (!it || it.status !== "requested") return;
    it.status = "accepted";
    var o = X.getItem(it.reqTo);
    X.log(it, (o ? o.org : "Partner") + " accepted");
    S.reqs.forEach(function (r) { if (r.item === id) r.status = "accepted"; });
    S.alerts.unshift({ id: "a" + Date.now(), text: (o ? o.org : "Partner") + " accepted your request for " + it.title, route: "item/" + id, unread: true, t: X.nowT() });
    X.toast("Accepted. Next: plan the shipment", "Plan", function () { X.openOverlay({ kind: "ship", id: id }); });
    X.render();
  };
  X.createItem = function (f) {
    S.seq++;
    var id = (f.type === "need" ? "N-" : "O-") + (1100 + S.seq);
    var it = { id: id, type: f.type, mine: true, title: f.title, cat: f.cat, qty: Number(f.qty), unit: f.unit, urg: f.urg, city: f.city, by: f.by, vis: f.vis, org: X.role().org, status: "open", log: [{ t: X.nowT(), text: (f.type === "need" ? "Need" : "Offer") + " posted" }] };
    S.items.unshift(it);
    S.activity.unshift({ t: X.nowT(), text: it.title + ": posted", ctx: id });
    S.justCreated = id;
    return it;
  };
  X.planShip = function (f) {
    var it = X.getItem(f.id), o = X.getItem(it.reqTo);
    var from = o ? o.city : "Dallas", to = it.type === "need" ? it.city : (o ? o.city : "Houston");
    if (it.type === "offer") from = it.city;
    var id = "SH-" + (2210 + S.ships.length);
    var sh = { id: id, item: it.id, ref: f.ref, fromOrg: o ? o.org : "Supplier", toOrg: it.org, fromCity: from, toCity: to, progress: 0.02, status: "in_transit", hours: Math.max(2, Math.round(X.miles(from, to) / 45)), driver: "Assigned at pickup", carrier: f.carrier, vis: it.vis === "internal" ? "internal" : "public", events: [{ t: X.nowT(), text: "Shipment planned, pickup " + X.fmtDate(f.date) }] };
    S.ships.unshift(sh);
    it.ship = id; it.status = "in_transit";
    X.log(it, "Shipment " + id + " planned");
    X.ensureChat(id, "Shipment " + id, f.carrier);
    return sh;
  };
  X.confirmDelivery = function (id) {
    var sh = X.getShip(id);
    if (!sh) return;
    sh.progress = 1; sh.status = "delivered";
    sh.events.unshift({ t: X.nowT(), text: "Delivery confirmed by receiver" });
    var it = X.getItem(sh.item);
    if (it) { it.status = "delivered"; X.log(it, "Delivery confirmed"); S.people += 640; }
    X.toast("Delivery confirmed", "Write story", function () { X.openOverlay({ kind: "story", id: sh.item }); });
    X.render();
  };

  /* Shipment geometry and live simulation */
  X.eta = function (sh) {
    var rem = (1 - sh.progress) * sh.hours, h = Math.floor(rem), m = Math.round((rem - h) * 60);
    return h + "h " + (m < 10 ? "0" : "") + m + "m";
  };
  X.geom = function (sh) {
    var a = X.xy(sh.fromCity), b = X.xy(sh.toCity);
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    return { x1: a[0], y1: a[1], x2: b[0], y2: b[1], cx: (a[0] + b[0]) / 2 - (dy / L) * 8, cy: (a[1] + b[1]) / 2 + (dx / L) * 8 };
  };
  X.pt = function (g, t) {
    var u = 1 - t;
    return [u * u * g.x1 + 2 * u * t * g.cx + t * t * g.x2, u * u * g.y1 + 2 * u * t * g.cy + t * t * g.y2];
  };
  function partial(g, p) {
    var d = "M" + g.x1 + " " + g.y1;
    for (var i = 1; i <= 24; i++) { var q = X.pt(g, (p * i) / 24); d += " L" + q[0].toFixed(2) + " " + q[1].toFixed(2); }
    return d;
  }
  X.mapSVG = function (o) {
    var pins = o.pins || [], ships = o.ships || [];
    var s = '<div class="map"><svg viewBox="0 10 100 80" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Map of delivery routes and partner locations"><defs><pattern id="gp" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M10 0H0V10" fill="none" stroke="rgba(255,255,255,.05)" stroke-width=".2"/></pattern></defs><rect x="0" y="10" width="100" height="80" fill="url(#gp)"/>';
    ships.forEach(function (sh) {
      var g = X.geom(sh), m = X.pt(g, sh.progress);
      s += '<path class="route" d="M' + g.x1 + " " + g.y1 + " Q" + g.cx + " " + g.cy + " " + g.x2 + " " + g.y2 + '"/>';
      s += '<path class="routeDone" data-ship-done="' + sh.id + '" d="' + partial(g, sh.progress) + '"/>';
      s += '<g data-ship-marker="' + sh.id + '" transform="translate(' + m[0].toFixed(2) + " " + m[1].toFixed(2) + ')"><circle r="2.4" fill="rgba(240,90,26,.25)"/><circle r="1.2" fill="#f05a1a"/></g>';
    });
    pins.forEach(function (p) {
      var c = X.xy(p.city);
      s += '<circle class="pin' + (p.act ? " act" : "") + '" cx="' + c[0] + '" cy="' + c[1] + '" r="1.2"/><text x="' + (c[0] + 2) + '" y="' + (c[1] + 0.8) + '">' + X.esc(p.label || p.city) + "</text>";
    });
    return s + "</svg></div>";
  };
  X.updateLive = function () {
    S.ships.forEach(function (sh) {
      var g = X.geom(sh), m = X.pt(g, sh.progress), pct = Math.round(sh.progress * 100);
      X.$$('[data-ship-marker="' + sh.id + '"]').forEach(function (n) { n.setAttribute("transform", "translate(" + m[0].toFixed(2) + " " + m[1].toFixed(2) + ")"); });
      X.$$('[data-ship-done="' + sh.id + '"]').forEach(function (n) { n.setAttribute("d", partial(g, sh.progress)); });
      X.$$('[data-ship-bar="' + sh.id + '"]').forEach(function (n) { n.style.width = pct + "%"; });
      X.$$('[data-ship-eta="' + sh.id + '"]').forEach(function (n) { n.textContent = sh.status === "delivered" ? "Delivered" : X.eta(sh); });
      X.$$('[data-ship-pct="' + sh.id + '"]').forEach(function (n) { n.textContent = pct + "%"; });
    });
  };
  X.tick = function () {
    var done = false;
    S.ships.forEach(function (sh) {
      if (sh.status !== "in_transit") return;
      sh.progress = Math.min(1, sh.progress + 0.006);
      if (sh.progress >= 1) {
        sh.status = "delivered";
        sh.events.unshift({ t: X.nowT(), text: "Arrived, waiting for receiver confirmation" });
        var it = X.getItem(sh.item);
        if (it) { it.status = "delivered"; X.log(it, "Arrived at destination"); S.people += 640; }
        S.alerts.unshift({ id: "a" + Date.now(), text: "Shipment " + sh.id + " arrived in " + sh.toCity, route: "shipments/" + sh.id, unread: true, t: X.nowT() });
        X.toast("Shipment " + sh.id + " arrived in " + sh.toCity);
        done = true;
      }
    });
    if (done) X.render(); else X.updateLive();
  };
})();
