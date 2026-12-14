/* Views. Each returns an HTML string. */
(function () {
  "use strict";
  var X = window.IMX, S = X.S, D = X.D, esc = X.esc, ic = X.ic;
  var V = (X.V = {});

  var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  var mine = function () { return S.items.filter(function (i) { return i.mine; }); };
  var urgChip = function (u) { return '<span class="chip ' + (u === "critical" ? "crit" : u === "high" ? "high" : "med") + '">' + cap(u) + "</span>"; };
  var typeChip = function (t) { return '<span class="chip ' + t + '">' + (t === "need" ? "Need" : "Offer") + "</span>"; };
  var visChip = function (v) { return '<span class="chip">' + (v === "internal" ? "Internal only" : v === "both" ? "Internal + public" : "Public") + "</span>"; };
  var stageChip = function (s) { return '<span class="chip ' + (s === "delivered" ? "ok" : "") + '">' + X.STAGE_LABEL[s] + "</span>"; };
  var back = function (to, label) { return '<a class="btn ghost sm" href="#/' + to + '" style="margin-left:-10px;margin-bottom:8px">' + ic("chev", 14).replace("<svg", '<svg style="transform:rotate(180deg)"') + esc(label) + "</a>"; };

  function ring(pct) {
    var c = 113.1;
    return '<div class="ring"><svg width="44" height="44" viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" fill="none" stroke="var(--s3)" stroke-width="4"/><circle cx="22" cy="22" r="18" fill="none" stroke="' + (pct >= 85 ? "var(--te)" : pct >= 70 ? "var(--warn)" : "var(--mu)") + '" stroke-width="4" stroke-linecap="round" stroke-dasharray="' + ((c * pct) / 100).toFixed(1) + " " + c + '"/></svg><b>' + pct + "</b></div>";
  }
  function spark(vals, color) {
    var w = 90, h = 26, mx = Math.max.apply(null, vals), mn = Math.min.apply(null, vals);
    var pts = vals.map(function (v, i) { return ((i / (vals.length - 1)) * w).toFixed(1) + "," + (h - 2 - ((v - mn) / (mx - mn || 1)) * (h - 4)).toFixed(1); }).join(" ");
    return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '" aria-hidden="true"><polyline points="' + pts + '" fill="none" stroke="' + color + '" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  }
  function pageHead(title, sub, right) {
    return '<div class="pagehead"><div><h1>' + esc(title) + "</h1>" + (sub ? '<p class="mu">' + sub + "</p>" : "") + '</div><div class="row wrap">' + (right || "") + "</div></div>";
  }
  var createBtns = '<button class="btn" data-act="create" data-type="offer">' + ic("plus", 15) + 'Offer</button><button class="btn pri" data-act="create" data-type="need">' + ic("plus", 15) + "Create need</button>";

  function nextRow(e) {
    return '<div class="li"><span style="color:var(--te)">' + ic(e.ic, 20) + '</span><div class="grow"><b>' + esc(e.title) + '</b><div class="mu" style="font-size:12px">' + esc(e.sub) + '</div></div><button class="btn sm' + (e.pr < 2 ? " pri" : "") + '" data-act="' + e.act + '" data-id="' + esc(e.id) + '" data-to="' + esc(e.to || "") + '">' + esc(e.cta) + "</button></div>";
  }
  function shipRow(sh) {
    var it = X.getItem(sh.item);
    return '<a class="li click" href="#/shipments/' + sh.id + '" style="flex-direction:column;align-items:stretch;gap:8px"><div class="row sb"><b>' + esc(it ? it.title : sh.id) + '</b><span class="mono mu" data-ship-eta="' + sh.id + '">' + (sh.status === "delivered" ? "Delivered" : X.eta(sh)) + '</span></div><div class="bar or"><i data-ship-bar="' + sh.id + '" style="width:' + Math.round(sh.progress * 100) + '%"></i></div><div class="mu" style="font-size:12px">' + esc(sh.fromCity) + " to " + esc(sh.toCity) + " &middot; " + esc(sh.carrier) + "</div></a>";
  }
  function activityCard() {
    var rows = S.activity.slice(0, 6).map(function (a) {
      return '<div><time>' + esc(a.t) + "</time><span>" + esc(a.text) + "</span></div>";
    }).join("");
    return '<section class="card"><div class="hd"><h2>Recent activity</h2></div><div class="bd tl">' + rows + "</div></section>";
  }
  function kpis() {
    var me = mine(), openN = me.filter(function (i) { return i.type === "need" && i.status !== "delivered"; }).length;
    var offers = me.filter(function (i) { return i.type === "offer" && i.status !== "delivered"; }).length;
    var transit = S.ships.filter(function (s) { return s.status === "in_transit"; }).length;
    var k = [["Open needs", openN, "of " + me.filter(function (i) { return i.type === "need"; }).length + " posted", spark([2, 3, 3, 4, 3, 4, openN || 1], "var(--need)")],
      ["Active offers", offers, "listed by your organization", spark([1, 1, 2, 2, 3, 2, offers || 1], "var(--offer)")],
      ["In transit", transit, "shipments on the road", spark([0, 1, 1, 2, 1, 2, transit], "var(--or)")],
      ["People reached", S.people.toLocaleString(), "confirmed deliveries, this year", spark([6, 7, 8, 9, 10, 12, S.people / 1000], "var(--te)")]];
    return '<div class="kpis">' + k.map(function (x) { return '<div class="card kpi"><div class="eyebrow">' + x[0] + '</div><div class="v">' + x[1] + '</div><div class="row sb"><span class="s">' + x[2] + "</span>" + x[3] + "</div></div>"; }).join("") + "</div>";
  }

  /* HOME, design A: command view */
  function homeA() {
    var nu = X.nextUp(), org = X.role().org;
    var matches = mine().filter(function (i) { return i.status === "open" || i.status === "matched"; }).map(function (i) { var m = X.matchesFor(i)[0]; return m ? { it: i, m: m } : null; }).filter(Boolean).slice(0, 3);
    var ships = S.ships.filter(function (s) { return s.status === "in_transit"; });
    return pageHead(org, nu.length + " item" + (nu.length === 1 ? "" : "s") + " waiting on you", createBtns) + kpis() +
      '<div class="two"><div class="col" style="gap:16px">' +
      '<section class="card nu-card"><div class="hd"><h2>Next up</h2><span class="chip">' + nu.length + '</span></div><div class="list">' + (nu.length ? nu.slice(0, 6).map(nextRow).join("") : '<div class="li mu">Nothing waiting. Post a need or an offer to start.</div>') + "</div></section>" +
      '<section class="card"><div class="hd"><h2>Best matches right now</h2><a class="btn ghost sm" href="#/match">All matches</a></div><div class="list">' +
      (matches.length ? matches.map(function (x) { return '<a class="li click" href="#/item/' + x.it.id + '">' + ring(x.m.score) + '<div class="grow"><b>' + esc(x.it.title) + '</b><div class="mu" style="font-size:12px">' + esc(x.m.other.org) + " &middot; " + x.m.miles + " mi</div></div>" + ic("chev", 16) + "</a>"; }).join("") : '<div class="li mu">No open listings to match.</div>') +
      '</div></section></div><div class="col" style="gap:16px"><section class="card"><div class="hd"><h2>Live shipments</h2><a class="btn ghost sm" href="#/shipments">All</a></div><div class="list">' +
      (ships.length ? ships.map(shipRow).join("") : '<div class="li mu">No shipments on the road.</div>') + "</div></section>" + activityCard() + "</div></div>";
  }

  V.home = homeA;

  /* LISTINGS (needs, offers) */
  function listingCard(it) {
    return '<article class="card listing ' + it.type + '" data-act="go" data-to="item/' + it.id + '"><div class="row sb"><div class="row gap6">' + typeChip(it.type) + urgChip(it.urg) + '</div><span class="mono fa">' + it.id + "</span></div>" +
      '<h3 style="font-size:15px">' + esc(it.title) + '</h3><div class="mu" style="font-size:12px">' + esc(it.org) + '</div><div class="row wrap" style="font-size:12px;color:var(--mu);gap:14px"><span>' + ic("pin", 13) + " " + esc(it.city) + "</span><span>" + ic("box", 13) + " " + it.qty.toLocaleString() + " " + esc(it.unit) + "</span><span>" + ic("clock", 13) + " by " + X.fmtDate(it.by) + '</span></div><div class="row sb">' + (it.mine ? stageChip(it.status) : '<span class="chip">' + esc(it.cat) + "</span>") + (it.mine ? '<span class="fa" style="font-size:12px">Yours</span>' : "") + "</div></article>";
  }
  V.listHTML = function (type) {
    var q = S.q.toLowerCase(), sc = S.tabs.listings;
    var arr = S.items.filter(function (i) {
      return i.type === type && (sc === "all" || (sc === "mine") === i.mine) && (S.cat === "all" || i.cat === S.cat) && (!q || (i.title + i.org + i.city).toLowerCase().indexOf(q) > -1);
    });
    return arr.length ? arr.map(listingCard).join("") : '<div class="card pad mu" style="grid-column:1/-1">No ' + type + "s match these filters.</div>";
  };
  V.listings = function (type) {
    var t = type === "need" ? "Needs" : "Offers";
    return pageHead(t, type === "need" ? "Requests from organizations on the network, including yours." : "Supplies organizations have listed for others.", '<button class="btn pri" data-act="create" data-type="' + type + '">' + ic("plus", 15) + "Create " + type + "</button>") +
      '<div class="row wrap" style="margin-bottom:16px"><div class="seg">' + ["all", "mine", "community"].map(function (k) { return '<button class="' + (S.tabs.listings === k ? "on" : "") + '" data-act="setTab" data-k="listings" data-v="' + k + '">' + cap(k) + "</button>"; }).join("") + "</div>" +
      '<select class="input" style="width:auto" data-change="cat"><option value="all">All categories</option>' + D.categories.map(function (c) { return '<option ' + (S.cat === c ? "selected" : "") + ">" + esc(c) + "</option>"; }).join("") + '</select><input class="input grow" style="min-width:160px" placeholder="Search title, organization, city" value="' + esc(S.q) + '" data-input="q" aria-label="Search"></div><div class="cards" id="list">' + V.listHTML(type) + "</div>";
  };

  /* ITEM DETAIL */
  function matchRow(it, m, showAct) {
    var done = it.reqTo === m.other.id;
    return '<div class="li" style="align-items:flex-start">' + ring(m.score) + '<div class="grow"><b>' + esc(m.other.org) + '</b><div class="mu" style="font-size:12px">' + esc(m.other.title) + " &middot; " + m.other.qty.toLocaleString() + " " + esc(m.other.unit) + "</div>" +
      '<div class="row wrap gap6" style="margin-top:6px">' + m.reasons.map(function (r) { return '<span class="chip">' + esc(r) + "</span>"; }).join("") + "</div></div>" +
      (done ? '<span class="chip ok">Requested</span>' : (showAct && X.sIdx(it.status) < 3 ? '<button class="btn sm" data-act="requestMatch" data-id="' + it.id + '" data-other="' + m.other.id + '">Request</button>' : "")) + "</div>";
  }
  V.matchRow = matchRow;
  V.nextRow = nextRow;
  var NEXT = {
    open: ["Find partners", "AI ranks listings by category, distance and quantity. It takes a few seconds and results appear below."],
    matched: ["Request the best match", "A request opens a chat with the partner and notifies them. You can request more than one."],
    requested: ["Waiting for the partner", "They reply in chat. When they accept, shipment planning unlocks."],
    accepted: ["Plan the shipment", "Add a reference number, carrier and pickup date. The route comes from both addresses."],
    in_transit: ["Track the delivery", "Live position and ETA are on the shipment page."],
    delivered: ["Close the loop", "A short story lets the donor report what the delivery did."]
  };
  V.item = function (id) {
    var it = X.getItem(id);
    if (!it) return back("home", "Home") + '<div class="card pad">This listing does not exist in the demo data.</div>';
    var st = X.sIdx(it.status), steps = X.STAGES.map(function (s, i) { return '<div class="step ' + (i < st ? "done" : i === st ? "now" : "") + '"><i></i>' + X.STAGE_LABEL[s] + "</div>"; }).join("");
    var a = X.stageAction(it), nx = NEXT[it.status], sh = it.ship ? X.getShip(it.ship) : null;
    var chat = S.chats.filter(function (c) { return c.ctx === it.id; })[0];
    var banner = S.justCreated === it.id ? '<div class="card pad" style="margin-bottom:16px;border-color:var(--te)"><b>Posted as ' + it.id + '.</b> <span class="mu">Next, AI match runs on your listing. After that you request a partner, they accept, you plan the shipment, and the delivery is tracked here.</span></div>' : "";
    var head = back(it.type === "need" ? "needs" : "offers", it.type === "need" ? "Needs" : "Offers") +
      '<div class="pagehead"><div><div class="row gap6" style="margin-bottom:8px">' + typeChip(it.type) + urgChip(it.urg) + visChip(it.vis) + '<span class="mono fa">' + it.id + '</span></div><h1>' + esc(it.title) + '</h1><p class="mu">' + esc(it.org) + " &middot; " + esc(it.city) + "</p></div></div>" + banner;
    var facts = '<section class="card pad"><dl class="facts"><div><dt>Category</dt><dd>' + esc(it.cat) + "</dd></div><div><dt>Quantity</dt><dd>" + it.qty.toLocaleString() + " " + esc(it.unit) + "</dd></div><div><dt>Needed by</dt><dd>" + X.fmtDate(it.by) + "</dd></div><div><dt>Location</dt><dd>" + esc(it.city) + "</dd></div><div><dt>Visibility</dt><dd>" + (it.vis === "internal" ? "Internal Matrix only" : it.vis === "both" ? "Internal Matrix and public" : "Public") + "</dd></div><div><dt>Owner</dt><dd>" + esc(it.org) + "</dd></div></dl></section>";
    if (!it.mine) {
      return head + '<div class="two"><div class="col" style="gap:16px">' + facts + '</div><section class="card pad col"><h2>' + (it.type === "need" ? "Help with this need" : "Request this supply") + '</h2><p class="mu">' + (it.type === "need" ? "Offer what you have. The owner is notified and a chat opens." : "The owner is notified and a chat opens so you can agree quantity and pickup.") + '</p><button class="btn pri lg" data-act="respond" data-id="' + it.id + '">' + (it.type === "need" ? "Offer help" : "Request supply") + "</button></section></div>";
    }
    var matches = X.matchesFor(it), mBody;
    if (S.finding[it.id]) mBody = '<div class="bd col"><div class="sk" style="width:70%"></div><div class="sk" style="width:90%"></div><div class="sk" style="width:55%"></div><div class="mu pulse" style="font-size:12px">Comparing category, distance and quantity across ' + S.items.filter(function (o) { return !o.mine && o.type !== it.type; }).length + " listings</div></div>";
    else if (st === 0) mBody = '<div class="bd mu">No matches yet. Run AI match to rank partners for this listing.</div>';
    else mBody = '<div class="list">' + (matches.length ? matches.map(function (m) { return matchRow(it, m, true); }).join("") : '<div class="li mu">No close matches. Widen the category or the location.</div>') + "</div>";
    var next = '<div class="next"><span style="color:var(--or)">' + ic("arrow", 24) + '</span><div class="t"><div class="eyebrow" style="color:var(--or-h)">Next step</div><h2>' + nx[0] + '</h2><div class="mu">' + nx[1] + "</div></div>" +
      (a && a.act ? '<div class="col" style="gap:6px;align-items:stretch"><button class="btn pri" data-act="' + a.act + '" data-id="' + it.id + '"' + (S.finding[it.id] ? " disabled" : "") + ">" + esc(a.label) + "</button>" + (it.status === "requested" ? '<button class="btn ghost sm" data-act="accept" data-id="' + it.id + '">Demo: partner accepts</button>' : "") + "</div>" : "") + "</div>";
    var right = '<section class="card"><div class="hd"><h2>Connected</h2></div><div class="list">' +
      '<div class="li"><span style="color:var(--te)">' + ic("chat", 18) + '</span><div class="grow"><b>Chat</b><div class="mu" style="font-size:12px">' + (chat ? esc(chat.partner) + ", " + chat.msgs.length + " messages" : "Starts when you send a request") + "</div></div>" + (chat ? '<button class="btn sm" data-act="openChatFor" data-id="' + it.id + '">Open</button>' : "") + "</div>" +
      '<div class="li"><span style="color:var(--te)">' + ic("truck", 18) + '</span><div class="grow"><b>Shipment</b><div class="mu" style="font-size:12px">' + (sh ? sh.id + ", " + (sh.status === "delivered" ? "delivered" : "ETA " + X.eta(sh)) : "Created after the partner accepts") + "</div></div>" + (sh ? '<a class="btn sm" href="#/shipments/' + sh.id + '">Track</a>' : "") + "</div></div></section>" +
      '<section class="card"><div class="hd"><h2>History</h2></div><div class="bd tl">' + it.log.map(function (l) { return "<div><time>" + esc(l.t) + "</time><span>" + esc(l.text) + "</span></div>"; }).join("") + "</div></section>";
    return head + '<div class="two"><div class="col" style="gap:16px">' + facts + '<section class="card pad"><div class="steps">' + steps + '</div></section>' + next + '<section class="card"><div class="hd"><h2>AI matches</h2><span class="chip">' + (st === 0 ? "Not run" : matches.length) + "</span></div>" + mBody + '</section></div><div class="col" style="gap:16px">' + right + "</div></div>";
  };

  /* AI MATCH */
  V.match = function () {
    var side = S.tabs.match, arr = mine().filter(function (i) { return i.type === side && i.status !== "delivered"; });
    var sel = arr.filter(function (i) { return i.id === S.selMatch; })[0] || arr[0];
    var list = arr.map(function (i) {
      var m = X.matchesFor(i)[0];
      return '<div class="li click' + (sel && sel.id === i.id ? '" style="background:var(--s2)' : "") + '" data-act="selMatch" data-id="' + i.id + '">' + (m ? ring(m.score) : '<div class="ring"><b class="fa">n/a</b></div>') + '<div class="grow"><b>' + esc(i.title) + '</b><div class="mu" style="font-size:12px">' + esc(i.city) + " &middot; " + stageChip(i.status).replace(/<[^>]+>/g, "") + "</div></div></div>";
    }).join("");
    var detail;
    if (!sel) detail = '<div class="bd mu">You have no open ' + side + "s. Post one to see matches.</div>";
    else {
      var ms = X.matchesFor(sel);
      detail = '<div class="hd"><div><h2>' + esc(sel.title) + '</h2><div class="mu" style="font-size:12px">' + sel.qty.toLocaleString() + " " + esc(sel.unit) + " in " + esc(sel.city) + '</div></div><a class="btn sm" href="#/item/' + sel.id + '">Open listing</a></div><div class="list">' +
        (ms.length ? ms.map(function (m) { return matchRow(sel, m, true); }).join("") : '<div class="li mu">No close matches for this listing.</div>') + "</div>";
    }
    return pageHead("AI Match", "Ranked by category, distance and quantity coverage.") +
      '<div class="row" style="margin-bottom:16px"><div class="seg">' + [["need", "Needs intelligence"], ["offer", "Offers intelligence"]].map(function (k) { return '<button class="' + (side === k[0] ? "on" : "") + '" data-act="setTab" data-k="match" data-v="' + k[0] + '">' + k[1] + "</button>"; }).join("") + '</div></div><div class="two" style="grid-template-columns:minmax(0,.9fr) minmax(0,1.6fr)"><section class="card"><div class="hd"><h2>Your ' + side + 's</h2></div><div class="list">' + (list || '<div class="li mu">Nothing posted.</div>') + '</div></section><section class="card">' + detail + "</section></div>";
  };

  /* SUPPLIERS */
  V.suppliers = function () {
    var tab = S.tabs.supp, body = "";
    var tabs = [["directory", "Directory", D.suppliers.length], ["mine", "My supply", mine().filter(function (i) { return i.type === "offer"; }).length], ["requests", "Requests", S.reqs.length]];
    if (tab === "directory") {
      var q = S.q.toLowerCase();
      var arr = D.suppliers.filter(function (s) { return (S.cat === "all" || s.cats.indexOf(S.cat) > -1) && (!q || (s.name + s.stock + s.city).toLowerCase().indexOf(q) > -1); });
      body = '<div class="row wrap" style="margin:16px 0"><select class="input" style="width:auto" data-change="cat"><option value="all">All categories</option>' + D.categories.map(function (c) { return "<option " + (S.cat === c ? "selected" : "") + ">" + esc(c) + "</option>"; }).join("") + '</select><input class="input grow" placeholder="Search supplier, item or city" value="' + esc(S.q) + '" data-input="q" aria-label="Search suppliers"></div>' +
        '<div class="two" style="grid-template-columns:minmax(0,1.3fr) minmax(0,1fr)"><div class="col" id="list">' + suppList(arr) + '</div><div style="position:sticky;top:76px">' + X.mapSVG({ pins: arr.map(function (s) { return { city: s.city, label: s.name }; }) }) + "</div></div>";
    } else if (tab === "mine") {
      var off = mine().filter(function (i) { return i.type === "offer"; });
      body = '<div class="card mt"><div class="hd"><h2>Offers listed by your organization</h2><button class="btn sm pri" data-act="create" data-type="offer">' + ic("plus", 14) + 'New offer</button></div><div class="list">' + off.map(function (o) { return '<a class="li click" href="#/item/' + o.id + '"><div class="grow"><b>' + esc(o.title) + '</b><div class="mu" style="font-size:12px">' + o.qty.toLocaleString() + " " + esc(o.unit) + " &middot; " + esc(o.city) + "</div></div>" + stageChip(o.status) + "</a>"; }).join("") + "</div></div>";
    } else {
      body = '<div class="card mt">' + (S.reqs.length ? '<div class="list">' + S.reqs.map(function (r) { return '<a class="li click" href="#/item/' + r.item + '"><div class="grow"><b>' + esc(r.what) + '</b><div class="mu" style="font-size:12px">' + esc(r.to) + " &middot; " + esc(r.qty) + '</div></div><span class="chip ' + (r.status === "accepted" ? "ok" : "") + '">' + cap(r.status) + "</span></a>"; }).join("") + "</div>" : '<div class="bd mu">No requests yet. Request supply from the directory or from an AI match and it will be tracked here.</div>') + "</div>";
    }
    return pageHead("Suppliers", "Verified partners by category and distance from your sites.") +
      '<div class="tabs">' + tabs.map(function (t) { return '<button class="' + (tab === t[0] ? "on" : "") + '" data-act="setTab" data-k="supp" data-v="' + t[0] + '">' + t[1] + '<span class="n">' + t[2] + "</span></button>"; }).join("") + "</div>" + body;
  };
  function suppList(arr) {
    if (!arr.length) return '<div class="card pad mu">No suppliers match these filters.</div>';
    return arr.map(function (s) {
      return '<article class="card pad col" style="gap:8px"><div class="row sb"><div><b style="font-size:15px">' + esc(s.name) + "</b>" + (s.verified ? ' <span class="chip ok">' + ic("shield", 12) + " Verified</span>" : "") + '</div><span class="mono">' + s.rating.toFixed(1) + '</span></div><div class="mu" style="font-size:12px">' + esc(s.kind) + " &middot; " + esc(s.city) + " &middot; " + X.miles("Houston", s.city) + " mi from Houston &middot; replies in " + s.resp + '</div><div>' + esc(s.stock) + '</div><div class="row wrap gap6">' + s.cats.map(function (c) { return '<span class="chip">' + esc(c) + "</span>"; }).join("") + '</div><div class="row"><button class="btn sm pri" data-act="supplyReq" data-id="' + s.id + '">Request supply</button><button class="btn sm" data-act="msgSupplier" data-id="' + s.id + '">Message</button></div></article>';
    }).join("");
  }
  V.suppList = suppList;

  /* SHIPMENTS */
  V.shipments = function (pid) {
    var sel = X.getShip(pid) || X.getShip(S.selShip) || S.ships[0];
    var list = S.ships.map(function (sh) {
      var it = X.getItem(sh.item);
      return '<a class="li click" href="#/shipments/' + sh.id + '"' + (sel && sel.id === sh.id ? ' style="background:var(--s2)"' : "") + '><div class="grow"><b>' + esc(it ? it.title : sh.id) + '</b><div class="mu" style="font-size:12px">' + sh.id + " &middot; " + esc(sh.fromCity) + " to " + esc(sh.toCity) + "</div></div>" + '<span class="chip ' + (sh.status === "delivered" ? "ok" : "high") + '">' + (sh.status === "delivered" ? "Delivered" : "In transit") + "</span></a>";
    }).join("");
    var det = '<div class="card pad mu">Select a shipment.</div>';
    if (sel) {
      var it = X.getItem(sel.item), pct = Math.round(sel.progress * 100);
      det = '<div class="col" style="gap:16px">' + X.mapSVG({ ships: [sel], pins: [{ city: sel.fromCity, label: sel.fromCity }, { city: sel.toCity, label: sel.toCity, act: true }] }) +
        '<section class="card pad col"><div class="row sb"><div><div class="eyebrow">' + sel.id + " &middot; " + esc(sel.ref) + '</div><h2 style="font-size:18px;margin-top:2px">' + esc(it ? it.title : "Shipment") + '</h2></div><div style="text-align:right"><div class="eyebrow">ETA</div><b class="mono" style="font-size:18px" data-ship-eta="' + sel.id + '">' + (sel.status === "delivered" ? "Delivered" : X.eta(sel)) + '</b></div></div><div class="bar or"><i data-ship-bar="' + sel.id + '" style="width:' + pct + '%"></i></div><div class="row sb mu" style="font-size:12px"><span>' + esc(sel.fromOrg) + ", " + esc(sel.fromCity) + '</span><span data-ship-pct="' + sel.id + '">' + pct + "%</span><span>" + esc(sel.toOrg) + ", " + esc(sel.toCity) + '</span></div><div class="row wrap"><span class="chip">' + esc(sel.carrier) + '</span><span class="chip">Driver: ' + esc(sel.driver) + "</span>" + visChip(sel.vis) + '</div><div class="row wrap">' + '<button class="btn sm" data-act="openChat" data-id="c-' + sel.id + '">' + ic("chat", 14) + "Message driver</button>" + (it ? '<a class="btn sm" href="#/item/' + it.id + '">Open listing</a>' : "") + (sel.status === "in_transit" ? '<button class="btn sm pri" data-act="confirmDelivery" data-id="' + sel.id + '">Confirm delivery</button>' : "") + '</div></section><section class="card"><div class="hd"><h2>Timeline</h2></div><div class="bd tl">' + sel.events.map(function (e) { return "<div><time>" + esc(e.t) + "</time><span>" + esc(e.text) + "</span></div>"; }).join("") + "</div></section></div>";
    }
    var plannable = mine().filter(function (i) { return i.status === "accepted"; }).length;
    return pageHead("Shipments", "Live position, ETA and confirmation for every delivery.", '<button class="btn pri" data-act="planShipPick"' + (plannable ? "" : " disabled") + ">" + ic("plus", 15) + "Plan shipment" + (plannable ? "" : "") + "</button>") +
      '<div class="two" style="grid-template-columns:minmax(0,.8fr) minmax(0,1.7fr)"><section class="card"><div class="list">' + list + "</div></section>" + det + "</div>";
  };

  /* WAREHOUSE */
  V.warehouse = function () {
    var inv = S.inv, tot = inv.reduce(function (a, v) { return a + v.on; }, 0), cap_ = inv.reduce(function (a, v) { return a + v.cap; }, 0);
    var low = inv.filter(function (v) { return v.on <= v.reorder; }), f = S.tabs.wh;
    var rows = inv.filter(function (v) { return f === "all" || (f === "low") === (v.on <= v.reorder); }).map(function (v) {
      var isLow = v.on <= v.reorder, free = v.on - v.res;
      return '<tr><td data-l="Item"><b>' + esc(v.name) + '</b><div class="mu mono">' + v.sku + '</div></td><td data-l="Category">' + esc(v.cat) + '</td><td data-l="Stock" style="min-width:170px"><div class="row sb" style="font-size:12px;margin-bottom:4px"><span><b>' + v.on + "</b> " + esc(v.unit) + '</span><span class="fa">' + v.res + ' reserved</span></div><div class="bar' + (isLow ? " bad" : "") + '"><i style="width:' + Math.round((v.on / v.cap) * 100) + '%"></i><span class="mark" style="left:' + Math.round((v.reorder / v.cap) * 100) + '%"></span></div></td><td data-l="Status">' + (isLow ? '<span class="chip crit">Below reorder</span>' : '<span class="chip ok">In stock</span>') + '</td><td data-l="Action">' + (isLow ? '<button class="btn sm pri" data-act="needFromStock" data-id="' + v.sku + '">Create need</button>' : '<button class="btn sm" data-act="offerFromStock" data-id="' + v.sku + '"' + (free <= 0 ? " disabled" : "") + ">List as offer</button>") + "</td></tr>";
    }).join("");
    var k = [["Capacity used", Math.round((tot / cap_) * 100) + "%", tot.toLocaleString() + " of " + cap_.toLocaleString() + " units"], ["Below reorder", low.length, low.length ? low.map(function (v) { return v.name; }).slice(0, 2).join(", ") : "All stocked"], ["Inbound today", 2, "1 pallet load, 1 parcel"], ["Outbound today", S.ships.filter(function (s) { return s.status === "in_transit"; }).length, "linked to shipments"]];
    return pageHead("Warehouse", "Stock is connected to offers and needs. Low items turn into a need in one step.") +
      '<div class="kpis">' + k.map(function (x) { return '<div class="card kpi"><div class="eyebrow">' + x[0] + '</div><div class="v">' + x[1] + '</div><div class="s">' + esc(x[2]) + "</div></div>"; }).join("") + "</div>" +
      '<div class="row" style="margin-bottom:12px"><div class="seg">' + [["all", "All"], ["low", "Below reorder"], ["ok", "In stock"]].map(function (t) { return '<button class="' + (f === t[0] ? "on" : "") + '" data-act="setTab" data-k="wh" data-v="' + t[0] + '">' + t[1] + "</button>"; }).join("") + '</div></div><section class="card"><table class="tbl stack"><thead><tr><th>Item</th><th>Category</th><th>Stock (marker is reorder level)</th><th>Status</th><th></th></tr></thead><tbody>' + rows + "</tbody></table></section>";
  };

  /* INTERNAL MATRIX */
  V.teamChat = function () {
    return '<div class="hd"><h2>Team chat</h2><span class="chip">#general</span></div><div class="msgs" id="tmsgs" style="max-height:360px;min-height:220px">' +
      S.intMsgs.map(function (m) { return '<div class="msg' + (m.who === "You" ? " me" : "") + '"><b style="font-size:11px">' + esc(m.who) + "</b><br>" + esc(m.text) + "<small>" + esc(m.t) + "</small></div>"; }).join("") +
      '</div><form class="composer" data-form="team"><input class="input" name="t" placeholder="Message the branch" autocomplete="off" aria-label="Message the branch"><button class="btn pri icon" aria-label="Send">' + ic("send", 15) + "</button></form>";
  };
  V.internal = function () {
    var tab = S.tabs.internal, vis = function (i) { return i.vis === "internal" || i.vis === "both"; }, body = "";
    if (tab === "resources") body = '<div class="cards">' + mine().filter(vis).map(listingCard).join("") + "</div>";
    else if (tab === "feed") body = '<div class="cards">' + S.items.filter(function (i) { return vis(i) && !i.mine; }).concat(S.items.filter(function (i) { return !i.mine && i.org.indexOf("Lone Star") > -1; })).filter(function (v, i, a) { return a.indexOf(v) === i; }).map(listingCard).join("") + "</div>" || "";
    else if (tab === "ships") body = '<section class="card"><div class="list">' + (S.ships.filter(function (s) { return s.vis === "internal"; }).map(shipRow).join("") || '<div class="li mu">No internal shipments.</div>') + "</div></section>";
    else body = '<section class="card"><div class="hd"><h2>Members</h2></div><div class="list">' + S.members.map(function (m) { return '<div class="li"><div class="grow"><b>' + esc(m.name) + '</b><div class="mu" style="font-size:12px">' + esc(m.email) + '</div></div><span class="chip">' + esc(m.role) + '</span><span class="chip ' + (m.status === "Active" ? "ok" : "") + '">' + m.status + "</span></div>"; }).join("") + '</div><form class="drawer df" data-form="invite" style="position:static;width:auto;border:0;animation:none;border-top:1px solid var(--line);justify-content:stretch"><input class="input grow" type="email" name="email" placeholder="partner@organization.org" required aria-label="Invite by email"><button class="btn pri">Invite</button></form></section>';
    var tabs = [["resources", "My resources"], ["feed", "Branch feed"], ["ships", "Shipments"], ["members", "Members"]];
    return '<div class="card pad row" style="margin-bottom:16px;border-color:var(--te-d)"><span style="color:var(--te)">' + ic("lock", 22) + '</span><div class="grow"><b>Gulf Coast Relief Network</b><div class="mu" style="font-size:12px">Private branch. Only invited partners see what is listed here.</div></div><button class="btn sm" data-act="create" data-type="need" data-vis="internal">' + ic("plus", 14) + "Internal need</button></div>" +
      '<div class="two" style="grid-template-columns:minmax(0,1.6fr) minmax(0,1fr)"><div><div class="tabs" style="margin-bottom:16px">' + tabs.map(function (t) { return '<button class="' + (tab === t[0] ? "on" : "") + '" data-act="setTab" data-k="internal" data-v="' + t[0] + '">' + t[1] + "</button>"; }).join("") + "</div>" + body + '</div><section class="card" id="teamchat" style="position:sticky;top:76px">' + V.teamChat() + "</section></div>";
  };
  V.internalHead = function () { return pageHead("Internal Matrix", "Your private partner network. Chat stays beside the work."); };

  /* INSIGHTS */
  X.insightLabel = function () { return S.role === "corporate" || S.role === "academia" ? "CSR and ESG" : S.role === "government" || S.role === "nonprofit" ? "Rapid assessment" : "Impact"; };
  V.insights = function () {
    var label = X.insightLabel(), body;
    if (label === "CSR and ESG") {
      var rows = [["Water & Sanitation", 78], ["Shelter", 64], ["Food", 52], ["Medical", 31]];
      body = '<div class="kpis"><div class="card kpi"><div class="eyebrow">Employee volunteer hours</div><div class="v">1,240</div><div class="s">this quarter</div></div><div class="card kpi"><div class="eyebrow">Goods donated</div><div class="v">$86k</div><div class="s">at fair market value</div></div><div class="card kpi"><div class="eyebrow">People reached</div><div class="v">' + S.people.toLocaleString() + '</div><div class="s">confirmed deliveries</div></div><div class="card kpi"><div class="eyebrow">Report status</div><div class="v">Draft</div><div class="s">Q4 ESG report</div></div></div><section class="card"><div class="hd"><h2>Donations by category</h2></div><div class="bd col">' + rows.map(function (r) { return '<div><div class="row sb" style="margin-bottom:5px"><span>' + r[0] + '</span><span class="mono">' + r[1] + '%</span></div><div class="bar"><i style="width:' + r[1] + '%"></i></div></div>'; }).join("") + "</div></section>";
    } else if (label === "Rapid assessment") {
      var camps = [["Beaumont shelter survey", 72, "Severe"], ["Port Arthur water access", 41, "Moderate"], ["Galveston clinic supply", 100, "Minor"]];
      body = '<section class="card"><div class="hd"><h2>Campaigns</h2><span class="chip">' + camps.length + '</span></div><div class="list">' + camps.map(function (c) { return '<div class="li"><div class="grow"><b>' + c[0] + '</b><div class="bar" style="margin-top:8px"><i style="width:' + c[1] + '%"></i></div></div><span class="mono mu">' + c[1] + '%</span><span class="chip ' + (c[2] === "Severe" ? "crit" : c[2] === "Moderate" ? "med" : "ok") + '">' + c[2] + "</span></div>"; }).join("") + "</div></section>";
    } else {
      body = '<section class="card pad"><b>' + S.people.toLocaleString() + ' people reached</b><p class="mu">Counted from deliveries confirmed by the receiving organization.</p></section>';
    }
    return pageHead(label, label === "Impact" ? "What your deliveries did." : "Built from the same needs, offers and shipments you manage elsewhere.") + body;
  };

  /* PROFILE */
  V.profile = function () {
    var p = S.profile, pc = X.profilePct();
    var items = [["org", "Organization details"], ["address", "Primary address"], ["logo", "Logo"], ["verify", "Nonprofit verification"], ["team", "Team members"]];
    return pageHead("Profile", X.role().org) + '<div class="two eq"><section class="card"><div class="hd"><h2>Completeness</h2>' + ring(pc) + '</div><div class="list">' + items.map(function (x) { return '<div class="li"><span style="color:' + (p[x[0]] ? "var(--te)" : "var(--fa)") + '">' + ic(p[x[0]] ? "check" : "clock", 18) + '</span><div class="grow"><b>' + x[1] + "</b></div>" + (p[x[0]] ? '<span class="chip ok">Done</span>' : '<button class="btn sm" data-act="profileDone" data-id="' + x[0] + '">Add</button>') + "</div>"; }).join("") + '</div></section><section class="card"><div class="hd"><h2>Account type</h2></div><div class="bd col"><div class="rolegrid">' + D.roles.map(function (r) { return '<button class="' + (S.role === r.id ? "on" : "") + '" data-act="setRole" data-id="' + r.id + '">' + r.label + "</button>"; }).join("") + '</div><p class="mu" style="font-size:12px">Demo switch. Navigation and Insights change by account type, as in the real app.</p></div></section></div>';
  };

  /* MORE (mobile) */
  V.more = function (navItems) {
    return pageHead("More", "") + '<div class="moregrid">' + navItems.map(function (n) { return '<a href="#/' + n.id + '"><span style="color:var(--te)">' + ic(n.icon, 22) + "</span>" + esc(n.label) + "</a>"; }).join("") + '<a href="#/profile"><span style="color:var(--te)">' + ic("user", 22) + "</span>Profile</a></div>" +
      '<h2 class="mt" style="margin-bottom:10px">Account type</h2><div class="rolegrid">' + D.roles.map(function (r) { return '<button class="' + (S.role === r.id ? "on" : "") + '" data-act="setRole" data-id="' + r.id + '">' + r.label + "</button>"; }).join("") + '</div>';
  };
})();
