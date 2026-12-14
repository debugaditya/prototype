/* Shell, router, overlays and events. */
(function () {
  "use strict";
  var X = window.IMX, S = X.S, D = X.D, V = X.V, esc = X.esc, ic = X.ic, $ = X.$;

  var NAV = [
    { id: "home", label: "Home", icon: "home" },
    { id: "needs", label: "Needs", icon: "need" },
    { id: "offers", label: "Offers", icon: "offer" },
    { id: "match", label: "AI Match", icon: "spark" },
    { id: "suppliers", label: "Suppliers", icon: "building" },
    { id: "shipments", label: "Shipments", icon: "truck" },
    { id: "warehouse", label: "Warehouse", icon: "warehouse", no: ["volunteer"] },
    { id: "internal", label: "Internal Matrix", icon: "lock" },
    { id: "insights", label: "Insights", icon: "trend" }
  ];
  function navItems() {
    return NAV.filter(function (n) { return !n.no || n.no.indexOf(S.role) < 0; }).map(function (n) {
      return n.id === "insights" ? { id: n.id, icon: n.icon, label: X.insightLabel() } : n;
    });
  }
  function counts() {
    var me = S.items.filter(function (i) { return i.mine; });
    return {
      home: X.nextUp().length, needs: me.filter(function (i) { return i.type === "need"; }).length, offers: me.filter(function (i) { return i.type === "offer"; }).length,
      match: me.filter(function (i) { return i.status === "matched"; }).length, shipments: S.ships.filter(function (s) { return s.status === "in_transit"; }).length
    };
  }
  function activeId() { return S.route === "item" ? (X.getItem(S.params[0]) && X.getItem(S.params[0]).type === "offer" ? "offers" : "needs") : S.route; }

  function tools() {
    var un = X.unreadChats(), na = S.alerts.filter(function (a) { return a.unread; }).length;
    return "" +
      '<select class="input hide-m" style="width:auto;height:34px" data-change="role" aria-label="Account type">' + D.roles.map(function (r) { return '<option value="' + r.id + '"' + (S.role === r.id ? " selected" : "") + ">" + r.label + "</option>"; }).join("") + "</select>" +
      '<button class="btn icon badge-btn" data-act="toggleChat" aria-label="Impact chat">' + ic("chat") + '<span class="nb ' + (un ? "" : "hide") + '" id="chatnb">' + un + "</span></button>" +
      '<button class="btn icon badge-btn" data-act="toggleNotif" aria-label="Notifications">' + ic("bell") + '<span class="nb ' + (na ? "" : "hide") + '" id="notifnb">' + na + "</span></button>";
  }
  function searchBtn() { return '<button class="search" data-act="palette" aria-label="Search and commands">' + ic("search", 15) + "<span>Search or jump to</span><kbd>Ctrl K</kbd></button>"; }
  function tabbar() {
    var on = activeId(), main = ["home", "needs", "match", "shipments"];
    var t = [["home", "Home", "home"], ["needs", "Needs", "need"], ["match", "Match", "spark"], ["shipments", "Ship", "truck"], ["more", "More", "grid"]];
    return '<nav class="tabbar" aria-label="Primary">' + t.map(function (x) {
      var isOn = x[0] === "more" ? main.indexOf(on) < 0 && on !== "more" ? true : on === "more" : on === x[0];
      return '<a href="#/' + x[0] + '" class="' + (isOn ? "on" : "") + '">' + ic(x[2], 22) + x[1] + "</a>";
    }).join("") + "</nav>";
  }
  function ctxChat() {
    var id = S.route === "item" || S.route === "shipments" ? S.params[0] : null;
    return (id && S.chats.filter(function (c) { return c.ctx === id; })[0]) || S.chats.filter(function (c) { return c.unread; })[0] || S.chats[0];
  }
  function shellC(content) {
    var c = counts(), on = activeId();
    var links = navItems().map(function (n) {
      var k = c[n.id];
      return '<a href="#/' + n.id + '" class="' + (on === n.id ? "on" : "") + '"' + (on === n.id ? ' aria-current="page"' : "") + ">" + ic(n.icon, 20) + esc(n.label.split(" ")[0]) + (k ? '<span class="n">' + k + "</span>" : "") + "</a>";
    }).join("");
    return '<div class="shellC"><nav class="rail" aria-label="Main"><div class="logo"><i>I</i></div>' + links + '<a href="#/profile" style="margin-top:auto">' + ic("user", 20) + "Profile</a></nav><div><header class=\"top\">" + searchBtn() + '<div class="grow"></div>' + tools() + '</header><main class="main" id="main">' + content + '</main></div><aside class="cpanel" id="ctxpanel" aria-label="Assistant and chat"></aside></div>' + tabbar();
  }
  X.renderPanel = function () {
    var p = $("#ctxpanel");
    if (!p) return;
    var old = p.querySelector("input[name=t]"), val = old ? old.value : "", had = old && document.activeElement === old;
    var all = X.nextUp(), c = ctxChat(), al = S.alerts.filter(function (a) { return a.unread; }).slice(0, 3);
    if (c && c.unread && p.offsetParent) { c.unread = 0; X.renderBadges(); }
    p.innerHTML = '<section><div class="hd2"><span style="color:var(--te)">' + ic("spark", 18) + '</span><div class="grow"><b>Assistant</b><div class="mu" style="font-size:12px">' + (all.length ? all.length + " waiting on you" : "You are caught up") + '</div></div></div><div class="list">' + (all.slice(0, 3).map(V.nextRow).join("") || '<div class="li mu">Nothing waiting.</div>') + "</div></section>" +
      (al.length ? '<section><div class="hd2"><b class="grow">Alerts</b><button class="btn sm ghost" data-act="readAll">Mark read</button></div><div class="list">' + al.map(function (a) { return '<div class="li click" data-act="openAlert" data-id="' + a.id + '"><div class="grow" style="font-size:13px">' + esc(a.text) + "</div>" + ic("chev", 14) + "</div>"; }).join("") + "</div></section>" : "") +
      (c ? '<section style="display:flex;flex-direction:column;flex:1;min-height:0"><div class="hd2"><span style="color:var(--te)">' + ic("chat", 18) + '</span><div class="grow"><b>' + esc(c.partner) + '</b><div class="mu" style="font-size:12px">' + esc(c.title) + '</div></div></div><div class="msgs" id="pmsgs">' + c.msgs.slice(-8).map(function (m) { return '<div class="msg' + (m.me ? " me" : "") + '">' + esc(m.text) + "<small>" + esc(m.t) + "</small></div>"; }).join("") + '</div><form class="composer" data-form="pchat" data-id="' + c.id + '"><input class="input" name="t" placeholder="Write a message" autocomplete="off" aria-label="Message"><button class="btn pri icon" aria-label="Send">' + ic("send", 15) + "</button></form></section>" : '<section><div class="li mu">No conversation yet. Sending a request opens one.</div></section>');
    var m = $("#pmsgs"); if (m) m.scrollTop = m.scrollHeight;
    var n = p.querySelector("input[name=t]"); if (n && val) n.value = val; if (n && had) n.focus();
  };

  function content() {
    var r = S.route, p = S.params;
    if (r === "warehouse" && S.role === "volunteer") return V.home();
    switch (r) {
      case "needs": return V.listings("need");
      case "offers": return V.listings("offer");
      case "item": return V.item(p[0]);
      case "match": return V.match();
      case "suppliers": return V.suppliers();
      case "shipments": return V.shipments(p[0]);
      case "warehouse": return V.warehouse();
      case "internal": return V.internalHead() + V.internal();
      case "insights": return V.insights();
      case "profile": return V.profile();
      case "more": return V.more(navItems());
      default: return V.home();
    }
  }

  X.render = function () {
    var y = window.scrollY;
    $("#app").innerHTML = shellC(content());
    X.renderDock(); X.renderNotif(); X.renderOverlay();
    window.scrollTo(0, y);
  };
  X.renderBadges = function () {
    var un = X.unreadChats(), na = S.alerts.filter(function (a) { return a.unread; }).length, a = $("#chatnb"), b = $("#notifnb");
    if (a) { a.textContent = un; a.classList.toggle("hide", !un); }
    if (b) { b.textContent = na; b.classList.toggle("hide", !na); }
  };

  /* Chat dock */
  function chatList() {
    return '<div class="dock-h"><b class="grow">Impact chat</b><button class="btn ghost icon" data-act="closeChat" aria-label="Close chat">' + ic("x") + '</button></div><div class="list" style="overflow-y:auto">' +
      (S.chats.map(function (c) { var last = c.msgs[c.msgs.length - 1]; return '<div class="li click" data-act="openChat" data-id="' + c.id + '"><div class="grow"><b>' + esc(c.title) + '</b><div class="mu" style="font-size:12px">' + esc(c.partner) + (last ? ": " + esc(last.text.slice(0, 48)) : "") + "</div></div>" + (c.unread ? '<span class="chip high">' + c.unread + "</span>" : "") + "</div>"; }).join("") || '<div class="li mu">No conversations yet. Sending a request opens one.</div>') + "</div>";
  }
  function chatThread(c) {
    var to = c.ctx.indexOf("SH-") === 0 ? "shipments/" + c.ctx : c.ctx.indexOf("S-") === 0 ? "suppliers" : "item/" + c.ctx;
    return '<div class="dock-h"><button class="btn ghost icon" data-act="chatBack" aria-label="All chats">' + ic("chev").replace("<svg", '<svg style="transform:rotate(180deg)"') + '</button><div class="grow"><b>' + esc(c.partner) + '</b></div><button class="btn ghost icon" data-act="closeChat" aria-label="Close chat">' + ic("x") + "</button></div>" +
      '<div class="ctxchip" data-act="go" data-to="' + to + '">' + ic("box", 15) + '<span class="grow">' + esc(c.title) + '</span><span class="mono fa">' + esc(c.ctx) + "</span>" + ic("chev", 14) + "</div>" +
      '<div class="msgs" id="dmsgs">' + c.msgs.map(function (m) { return '<div class="msg' + (m.me ? " me" : "") + '">' + esc(m.text) + "<small>" + esc(m.t) + "</small></div>"; }).join("") + '</div><form class="composer" data-form="chat"><input class="input" name="t" placeholder="Write a message" autocomplete="off" aria-label="Message"><button class="btn pri icon" aria-label="Send">' + ic("send", 15) + "</button></form>";
  }
  X.renderDock = function () {
    X.renderPanel();
    var d = $("#dock"), old = d.querySelector("input[name=t]"), val = old ? old.value : "", had = old && document.activeElement === old;
    d.classList.toggle("open", S.chatOpen);
    if (!S.chatOpen) { d.innerHTML = ""; return; }
    var c = S.chats.filter(function (c) { return c.id === S.chatId; })[0];
    d.innerHTML = c ? chatThread(c) : chatList();
    var m = $("#dmsgs"); if (m) m.scrollTop = m.scrollHeight;
    var n = d.querySelector("input[name=t]"); if (n && val) n.value = val; if (n && had) n.focus();
  };
  X.openChat = function (id) {
    S.chatOpen = true; S.chatId = id;
    var c = S.chats.filter(function (c) { return c.id === id; })[0]; if (c) c.unread = 0;
    X.renderDock(); X.renderBadges();
  };

  X.renderNotif = function () {
    var n = $("#notif"); n.classList.toggle("open", S.notifOpen);
    n.innerHTML = '<div class="li"><b class="grow">Notifications</b><button class="btn sm ghost" data-act="readAll">Mark all read</button></div><div class="list">' +
      S.alerts.map(function (a) { return '<div class="li click' + (a.unread ? " unread" : "") + '" data-act="openAlert" data-id="' + a.id + '"><div class="grow">' + esc(a.text) + '<div class="fa mono" style="margin-top:2px">' + esc(a.t) + "</div></div>" + ic("chev", 14) + "</div>"; }).join("") + "</div>";
  };

  /* Overlays */
  X.openOverlay = function (o) { S.overlay = o; X.renderOverlay(); };
  X.closeOverlay = function () { S.overlay = null; X.renderOverlay(); };
  function opt(v, cur, label) { return '<option value="' + esc(v) + '"' + (cur === v ? " selected" : "") + ">" + esc(label || v) + "</option>"; }
  function radios(name, cur, list) {
    return '<div class="radio-row">' + list.map(function (x) { return '<label><input type="radio" name="' + name + '" value="' + x[0] + '"' + (cur === x[0] ? " checked" : "") + ">" + x[1] + "<small>" + x[2] + "</small></label>"; }).join("") + "</div>";
  }
  function drawerCreate(o) {
    var t = o.type, p = o.prefill || {}, today = new Date().toISOString().slice(0, 10), def = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
    var units = ["units", "cases", "kits", "pallets", "tablets", "sq ft", "trips", "meals"];
    return '<div class="scrim" data-act="close"></div><form class="drawer" data-form="create" novalidate aria-label="Create listing"><div class="dh"><div><div class="eyebrow">New listing</div><h2>' + (t === "need" ? "Create need" : "Create offer") + '</h2></div><button type="button" class="btn ghost icon" data-act="close" aria-label="Close">' + ic("x") + '</button></div><div class="db">' +
      '<div class="field"><label>Type</label><div class="radio-row" style="grid-template-columns:1fr 1fr"><label><input type="radio" name="type" value="need"' + (t === "need" ? " checked" : "") + '>Need<small>We are asking for supplies</small></label><label><input type="radio" name="type" value="offer"' + (t === "offer" ? " checked" : "") + ">Offer<small>We are giving supplies</small></label></div></div>" +
      '<div class="field"><label for="f-title">Title</label><input class="input" id="f-title" name="title" value="' + esc(p.title || "") + '" placeholder="Water purification tablets"><div class="err" data-err="title"></div></div>' +
      '<div class="two-f"><div class="field"><label for="f-cat">Category</label><select class="input" id="f-cat" name="cat">' + D.categories.map(function (c) { return opt(c, p.cat || "Water & Sanitation"); }).join("") + '</select></div><div class="field"><label for="f-city">Location</label><select class="input" id="f-city" name="city">' + Object.keys(D.cities).map(function (c) { return opt(c, p.city || "Houston"); }).join("") + "</select></div></div>" +
      '<div class="two-f"><div class="field"><label for="f-qty">Quantity</label><input class="input" id="f-qty" name="qty" type="number" min="1" value="' + esc(p.qty || "") + '" placeholder="500"><div class="err" data-err="qty"></div></div><div class="field"><label for="f-unit">Unit</label><select class="input" id="f-unit" name="unit">' + units.map(function (u) { return opt(u, p.unit || "units"); }).join("") + "</select></div></div>" +
      '<div class="field"><label>Urgency</label>' + radios("urg", p.urg || "high", [["critical", "Critical", "Life safety"], ["high", "High", "Within a week"], ["medium", "Medium", "Planned"]]) + "</div>" +
      '<div class="field"><label for="f-by">' + (t === "need" ? "Needed by" : "Available until") + '</label><input class="input" id="f-by" name="by" type="date" min="' + today + '" value="' + def + '"><div class="err" data-err="by"></div></div>' +
      '<div class="field"><label>Who can see it</label>' + radios("vis", o.vis || "public", [["public", "Public", "Whole network"], ["internal", "Internal", "Branch only"], ["both", "Both", "Branch + public"]]) + '</div></div><div class="df"><button type="button" class="btn" data-act="close">Cancel</button><button class="btn pri">Post ' + (t === "need" ? "need" : "offer") + "</button></div></form>";
  }
  function drawerShip(o) {
    var it = X.getItem(o.id), p = X.getItem(it.reqTo), from = p ? p.city : "Dallas", to = it.type === "need" ? it.city : "Houston", mi = X.miles(from, to);
    var def = new Date(Date.now() + 2 * 864e5).toISOString().slice(0, 10);
    return '<div class="scrim" data-act="close"></div><form class="drawer" data-form="ship" data-id="' + it.id + '" novalidate aria-label="Plan shipment"><div class="dh"><div><div class="eyebrow">' + it.id + '</div><h2>Plan shipment</h2></div><button type="button" class="btn ghost icon" data-act="close" aria-label="Close">' + ic("x") + '</button></div><div class="db"><div class="card pad"><b>' + esc(it.title) + '</b><div class="mu" style="font-size:12px;margin-top:2px">' + it.qty.toLocaleString() + " " + esc(it.unit) + '</div></div><div class="map-ph">' + X.mapSVG({ pins: [{ city: from, label: from }, { city: to, label: to, act: true }] }) + '</div><div class="mu">' + esc(from) + " to " + esc(to) + ", about " + mi + " mi, " + Math.max(2, Math.round(mi / 45)) + ' h by road.</div>' +
      '<div class="field"><label for="s-ref">Reference number</label><input class="input" id="s-ref" name="ref" placeholder="REF-90417"><div class="err" data-err="ref"></div></div><div class="two-f"><div class="field"><label for="s-car">Carrier</label><select class="input" id="s-car" name="carrier">' + ["Lone Star Freight", "Gulf Express", "Bayou Cold Chain"].map(function (c) { return opt(c, ""); }).join("") + '</select></div><div class="field"><label for="s-date">Pickup date</label><input class="input" id="s-date" name="date" type="date" value="' + def + '"></div></div></div><div class="df"><button type="button" class="btn" data-act="close">Cancel</button><button class="btn pri">Create shipment</button></div></form>';
  }
  function modalSupply(o) {
    var s = D.suppliers.filter(function (x) { return x.id === o.id; })[0];
    return '<div class="scrim" data-act="close"></div><form class="modal" data-form="supply" data-id="' + s.id + '" novalidate aria-label="Request supply"><div class="mh"><div class="eyebrow">Request supply</div><h2>' + esc(s.name) + '</h2></div><div class="mb"><div class="field"><label for="r-cat">What do you need</label><select class="input" id="r-cat" name="cat">' + s.cats.map(function (c) { return opt(c, ""); }).join("") + '</select></div><div class="field"><label for="r-qty">Quantity</label><input class="input" id="r-qty" name="qty" type="number" min="1" placeholder="200"><div class="err" data-err="qty"></div></div><div class="field"><label for="r-note">Note</label><textarea class="input" id="r-note" name="note" placeholder="Delivery site, dock hours, deadline"></textarea></div><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-act="close">Cancel</button><button class="btn pri">Send request</button></div></div></form>';
  }
  function modalStory(o) {
    var it = X.getItem(o.id);
    return '<div class="scrim" data-act="close"></div><form class="modal" data-form="story" data-id="' + it.id + '" novalidate><div class="mh"><div class="eyebrow">Impact story</div><h2>' + esc(it.title) + '</h2></div><div class="mb"><div class="field"><label for="st">What changed for the people who received it</label><textarea class="input" id="st" name="s" placeholder="150 first-aid kits reached the Galveston clinic and covered two weeks of demand."></textarea><div class="err" data-err="s"></div></div><div class="row" style="justify-content:flex-end"><button type="button" class="btn" data-act="close">Cancel</button><button class="btn pri">Share story</button></div></div></form>';
  }
  var palSel = 0;
  function palItems(q) {
    q = (q || "").toLowerCase();
    var out = [{ l: "Create need", h: "Action", run: function () { X.openOverlay({ kind: "create", type: "need" }); } }, { l: "Create offer", h: "Action", run: function () { X.openOverlay({ kind: "create", type: "offer" }); } }, { l: "Open Impact chat", h: "Action", run: function () { X.closeOverlay(); S.chatOpen = true; S.chatId = null; X.renderDock(); } }];
    navItems().forEach(function (n) { out.push({ l: "Go to " + n.label, h: "Page", run: function () { X.closeOverlay(); location.hash = "#/" + n.id; } }); });
    S.items.filter(function (i) { return i.mine; }).forEach(function (i) { out.push({ l: i.title, h: i.id, run: function () { X.closeOverlay(); location.hash = "#/item/" + i.id; } }); });
    D.roles.forEach(function (r) { out.push({ l: "Switch account to " + r.label, h: "Demo", run: function () { X.act.setRole({ id: r.id }); } }); });
    return out.filter(function (o) { return !q || (o.l + " " + o.h).toLowerCase().indexOf(q) > -1; }).slice(0, 9);
  }
  function palHTML(q) {
    var arr = palItems(q); palSel = Math.min(palSel, Math.max(0, arr.length - 1));
    return arr.length ? arr.map(function (o, i) { return '<button data-pal="' + i + '" class="' + (i === palSel ? "on" : "") + '">' + esc(o.l) + "<small>" + esc(o.h) + "</small></button>"; }).join("") : '<div class="mu" style="padding:12px">Nothing found.</div>';
  }
  X.renderOverlay = function () {
    var o = S.overlay, el = $("#overlay");
    el.classList.toggle("open", !!o);
    if (!o) { el.innerHTML = ""; return; }
    if (o.kind === "create") el.innerHTML = drawerCreate(o);
    else if (o.kind === "ship") el.innerHTML = drawerShip(o);
    else if (o.kind === "supply") el.innerHTML = modalSupply(o);
    else if (o.kind === "story") el.innerHTML = modalStory(o);
    else if (o.kind === "palette") { palSel = 0; el.innerHTML = '<div class="scrim" data-act="close"></div><div class="modal pal" style="top:10vh"><input id="palin" data-input="pal" placeholder="Type a page, action or listing" autocomplete="off" aria-label="Command"><div class="res" id="palres">' + palHTML("") + "</div></div>"; }
    var f = el.querySelector("input[type=text],input:not([type]),input[name=title],#palin"); if (f && o.kind !== "ship") f.focus();
  };

  /* Actions */
  var A = (X.act = {});
  A.go = function (d) { if (d.to) location.hash = "#/" + d.to; };
  A.close = function () { X.closeOverlay(); };
  A.create = function (d) { X.openOverlay({ kind: "create", type: d.type || "need", vis: d.vis }); };
  A.setTab = function (d) { S.tabs[d.k] = d.v; if (d.k === "supp") { S.q = ""; S.cat = "all"; } X.render(); };
  A.setRole = function (d) {
    S.role = d.id; X.persist(); X.closeOverlay();
    if (S.route === "warehouse" && S.role === "volunteer") location.hash = "#/home";
    X.render(); X.toast("Viewing as " + X.role().label + ", " + X.role().org);
  };
  A.findMatches = function (d) { X.findMatches(d.id); };
  A.requestTop = function (d) { X.requestTop(d.id); };
  A.requestMatch = function (d) { X.requestMatch(d.id, d.other); };
  A.accept = function (d) { X.accept(d.id); };
  A.openChatFor = function (d) {
    var c = S.chats.filter(function (c) { return c.ctx === d.id; })[0];
    if (c) X.openChat(c.id); else X.toast("No chat yet. Send a request first.");
  };
  A.openChat = function (d) {
    if (d.id.indexOf("c-SH-") === 0) { var sh = X.getShip(d.id.slice(2)); if (sh) X.ensureChat(sh.id, "Shipment " + sh.id, sh.carrier); }
    X.openChat(d.id);
  };
  A.toggleChat = function () { if (S.chatOpen) A.closeChat(); else { S.chatOpen = true; S.chatId = null; X.renderDock(); } };
  A.closeChat = function () { S.chatOpen = false; X.renderDock(); };
  A.chatBack = function () { S.chatId = null; X.renderDock(); };
  A.toggleNotif = function () { S.notifOpen = !S.notifOpen; X.renderNotif(); };
  A.readAll = function () { S.alerts.forEach(function (a) { a.unread = false; }); X.renderNotif(); X.renderBadges(); };
  A.openAlert = function (d) {
    var a = S.alerts.filter(function (a) { return a.id === d.id; })[0];
    if (!a) return;
    a.unread = false; S.notifOpen = false; location.hash = "#/" + a.route; X.render();
  };
  A.planShip = function (d) { X.openOverlay({ kind: "ship", id: d.id }); };
  A.planShipPick = function () {
    var it = S.items.filter(function (i) { return i.mine && i.status === "accepted"; })[0];
    if (it) X.openOverlay({ kind: "ship", id: it.id }); else X.toast("Nothing is ready to ship. A partner has to accept first.");
  };
  A.trackShip = function (d) { var it = X.getItem(d.id); if (it && it.ship) location.hash = "#/shipments/" + it.ship; };
  A.confirmDelivery = function (d) { X.confirmDelivery(d.id); };
  A.story = function (d) { X.openOverlay({ kind: "story", id: d.id }); };
  A.needFromStock = function (d) {
    var v = S.inv.filter(function (v) { return v.sku === d.id; })[0];
    X.openOverlay({ kind: "create", type: "need", prefill: { title: v.name, cat: v.cat, qty: Math.max(1, v.reorder * 2 - v.on), unit: v.unit, urg: "high" } });
  };
  A.offerFromStock = function (d) {
    var v = S.inv.filter(function (v) { return v.sku === d.id; })[0];
    X.openOverlay({ kind: "create", type: "offer", prefill: { title: v.name, cat: v.cat, qty: v.on - v.res, unit: v.unit, urg: "medium" } });
  };
  A.respond = function (d) {
    var it = X.getItem(d.id), c = X.ensureChat(it.id, it.title, it.org);
    c.msgs.push({ me: true, text: it.type === "need" ? "We can help with " + it.title + ". What quantity do you still need?" : "We would like to request " + it.title + ". Is it still available?", t: X.nowT() });
    X.reply(c.id); X.openChat(c.id); X.toast("Message sent to " + it.org);
  };
  A.selMatch = function (d) { S.selMatch = d.id; X.render(); };
  A.supplyReq = function (d) { X.openOverlay({ kind: "supply", id: d.id }); };
  A.msgSupplier = function (d) {
    var s = D.suppliers.filter(function (x) { return x.id === d.id; })[0], c = X.ensureChat(s.id, s.name, s.name);
    X.openChat(c.id);
  };
  A.profileDone = function (d) { S.profile[d.id] = true; X.toast("Added. Profile is " + X.profilePct() + "% complete"); X.render(); };
  A.palette = function () { X.openOverlay({ kind: "palette" }); };

  document.addEventListener("click", function (e) {
    var pal = e.target.closest("[data-pal]");
    if (pal) { var arr = palItems($("#palin") ? $("#palin").value : ""); var o = arr[Number(pal.dataset.pal)]; if (o) o.run(); return; }
    var el = e.target.closest("[data-act]");
    if (S.notifOpen && !e.target.closest("#notif") && !(el && el.dataset.act === "toggleNotif")) { S.notifOpen = false; X.renderNotif(); }
    if (el && A[el.dataset.act]) { e.preventDefault(); A[el.dataset.act](el.dataset); }
  });
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.dataset.change === "cat") { S.cat = t.value; X.render(); }
    if (t.dataset.change === "role") A.setRole({ id: t.value });
  });
  document.addEventListener("input", function (e) {
    var t = e.target;
    if (t.dataset.input === "q") {
      S.q = t.value; X.render();
      var n = $('[data-input="q"]'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); }
    } else if (t.dataset.input === "pal") { palSel = 0; $("#palres").innerHTML = palHTML(t.value); }
  });
  document.addEventListener("keydown", function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); A.palette(); return; }
    if (e.key === "Escape") { if (S.overlay) X.closeOverlay(); else if (S.notifOpen) A.toggleNotif(); else if (S.chatOpen) A.closeChat(); return; }
    if (S.overlay && S.overlay.kind === "palette" && (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter")) {
      e.preventDefault();
      var q = $("#palin").value, arr = palItems(q);
      if (e.key === "Enter") { if (arr[palSel]) arr[palSel].run(); return; }
      palSel = (palSel + (e.key === "ArrowDown" ? 1 : arr.length - 1)) % Math.max(1, arr.length);
      $("#palres").innerHTML = palHTML(q);
    }
  });

  function fail(form, name, msg) {
    var e = form.querySelector('[data-err="' + name + '"]'), i = form.elements[name];
    if (e) e.textContent = msg; if (i) i.classList.add("bad");
    return false;
  }
  function clear(form) { form.querySelectorAll(".err").forEach(function (e) { e.textContent = ""; }); form.querySelectorAll(".bad").forEach(function (i) { i.classList.remove("bad"); }); }
  document.addEventListener("submit", function (e) {
    var form = e.target, kind = form.dataset.form;
    if (!kind) return;
    e.preventDefault(); clear(form);
    var f = {}; new FormData(form).forEach(function (v, k) { f[k] = typeof v === "string" ? v.trim() : v; });
    if (kind === "create") {
      var ok = true, today = new Date().toISOString().slice(0, 10);
      if (!f.title || f.title.length < 3) ok = fail(form, "title", "Enter a title of at least 3 characters.");
      if (!(Number(f.qty) > 0)) ok = fail(form, "qty", "Enter a quantity above zero.");
      if (!f.by || f.by < today) ok = fail(form, "by", "Pick a date that is not in the past.");
      if (!ok) return;
      var it = X.createItem(f);
      X.closeOverlay(); location.hash = "#/item/" + it.id;
      setTimeout(function () { X.findMatches(it.id); }, 300);
    } else if (kind === "ship") {
      if (!f.ref) return fail(form, "ref", "A reference number is required.");
      f.id = form.dataset.id; var sh = X.planShip(f);
      X.closeOverlay(); X.toast("Shipment " + sh.id + " created"); location.hash = "#/shipments/" + sh.id; X.render();
    } else if (kind === "supply") {
      if (!(Number(f.qty) > 0)) return fail(form, "qty", "Enter a quantity above zero.");
      var s = D.suppliers.filter(function (x) { return x.id === form.dataset.id; })[0];
      S.reqs.unshift({ id: "R-" + (100 + S.reqs.length), item: "", to: s.name, what: f.cat, status: "pending", qty: f.qty });
      var c = X.ensureChat(s.id, s.name, s.name);
      c.msgs.push({ me: true, text: "Request: " + f.qty + " of " + f.cat + "." + (f.note ? " " + f.note : ""), t: X.nowT() }); X.reply(c.id);
      X.closeOverlay(); S.tabs.supp = "requests"; X.render(); X.toast("Request sent to " + s.name);
    } else if (kind === "story") {
      if (!f.s || f.s.length < 10) return fail(form, "s", "Write at least a sentence.");
      var si = X.getItem(form.dataset.id); si.storyDone = true; X.log(si, "Impact story shared");
      X.closeOverlay(); X.render(); X.toast("Story shared with the donor");
    } else if (kind === "chat") {
      if (!f.t) return;
      var cc = S.chats.filter(function (c) { return c.id === S.chatId; })[0];
      cc.msgs.push({ me: true, text: f.t, t: X.nowT() }); X.reply(cc.id); X.renderDock();
    } else if (kind === "pchat") {
      if (!f.t) return;
      var pc = S.chats.filter(function (c) { return c.id === form.dataset.id; })[0];
      pc.msgs.push({ me: true, text: f.t, t: X.nowT() }); X.reply(pc.id); X.renderPanel();
    } else if (kind === "team") {
      if (!f.t) return;
      S.intMsgs.push({ who: "You", text: f.t, t: X.nowT() });
      var rr = function () { var t = $("#teamchat"); if (t) { t.innerHTML = X.V.teamChat(); var m = $("#tmsgs"); if (m) m.scrollTop = m.scrollHeight; } };
      rr(); setTimeout(function () { S.intMsgs.push({ who: "Priya", text: "Noted, adding it to the branch board.", t: X.nowT() }); rr(); }, 1400);
    } else if (kind === "invite") {
      S.members.push({ name: f.email.split("@")[0], email: f.email, role: "Member", status: "Pending" });
      X.render(); X.toast("Invite sent to " + f.email);
    }
  });

  function route() {
    var h = (location.hash || "#/home").slice(2).split("/");
    S.route = h[0] || "home"; S.params = h.slice(1);
    if (S.route !== "item") S.justCreated = null;
    S.notifOpen = false; S.q = S.route === "suppliers" || S.route === "needs" || S.route === "offers" ? S.q : "";
    X.render(); window.scrollTo(0, 0);
    document.title = (S.route === "item" ? S.params[0] : S.route.charAt(0).toUpperCase() + S.route.slice(1)) + " | ImpactMatrix prototype";
  }
  window.addEventListener("hashchange", route);
  route();
  setInterval(X.tick, 2000);
})();
