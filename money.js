/* Monetization tools. Totals start at $0.00. Roses does not hold funds or take a cut.
   Payout handles are the same profile fields Edit profile saves. Offers, splits, and the ledger stay in this browser. */
(function (root) {
  "use strict";

  var prev = root.RosesExpand || {};
  var R = null;
  var Money = root.RosesMoney = {};

  var CATEGORIES = ["Custom work", "Beat license", "Sponsorship", "Shoutout", "Live request", "Event pass"];
  var SOURCES = ["X Money", "PayPal", "Venmo", "Chime", "Other"];
  var EARN_CATS = ["Tips", "Royalties", "Offers", "Sponsorships", "Live"];
  var METHODS = [
    { id: "x", label: "X Money", field: "xMoney" },
    { id: "paypal", label: "PayPal", field: "paypal" },
    { id: "venmo", label: "Venmo", field: "venmo" },
    { id: "chime", label: "Chime", field: "chime" }
  ];

  function call(name, arg) {
    if (!prev || typeof prev[name] !== "function") return null;
    try { return prev[name](arg); }
    catch (err) {
      if (root.console && console.error) console.error(err);
      return null;
    }
  }

  Money.formatCents = function (cents) {
    var n = Math.round(Number(cents) || 0);
    var sign = n < 0 ? "-" : "";
    n = Math.abs(n);
    var dollars = Math.floor(n / 100);
    var rest = n % 100;
    return sign + "$" + dollars + "." + (rest < 10 ? "0" : "") + rest;
  };

  Money.parseCents = function (raw) {
    var v = String(raw || "").trim().replace(/^\$/, "").replace(/,/g, "");
    if (!/^\d+(\.\d{1,2})?$/.test(v)) return null;
    var parts = v.split(".");
    var cents = parseInt(parts[0], 10) * 100;
    if (parts[1]) cents += parseInt((parts[1] + "0").slice(0, 2), 10);
    if (cents > 1000000000) return null;
    return cents;
  };

  Money.parsePercent = function (raw) {
    var v = String(raw || "").trim().replace(/%$/, "");
    if (!/^\d+(\.\d{1,2})?$/.test(v)) return null;
    var parts = v.split(".");
    var bp = parseInt(parts[0], 10) * 100;
    if (parts[1]) bp += parseInt((parts[1] + "0").slice(0, 2), 10);
    if (bp <= 0 || bp > 10000) return null;
    return bp;
  };

  Money.formatPercent = function (bp) {
    var n = Math.round(Number(bp) || 0);
    var whole = Math.floor(n / 100);
    var rest = n % 100;
    if (!rest) return String(whole) + "%";
    return whole + "." + (rest < 10 ? "0" : "") + rest + "%";
  };

  Money.splitTotal = function (people) {
    var sum = 0;
    (people || []).forEach(function (person) { sum += Math.round(Number(person && person.bp) || 0); });
    return sum;
  };

  Money.splitPayout = function (amountCents, people) {
    var list = people || [];
    if (Money.splitTotal(list) !== 10000) return { error: "Shares must add up to 100%." };
    if (!(amountCents >= 0)) return { error: "Enter an amount." };
    var rows = [];
    var used = 0;
    var i;
    for (i = 0; i < list.length; i++) {
      var share = i === list.length - 1 ? amountCents - used : Math.floor(amountCents * list[i].bp / 10000);
      used += share;
      rows.push({ name: list[i].name, bp: list[i].bp, handle: list[i].handle || "", cents: share });
    }
    return { rows: rows, total: amountCents };
  };

  Money.dayStart = function (now, days) {
    return now - days * 24 * 60 * 60 * 1000;
  };

  Money.summarize = function (earnings, now) {
    var list = earnings || [];
    function sumSince(start) {
      var total = 0;
      list.forEach(function (row) {
        var t = Date.parse(row.date + "T00:00:00");
        if (!isNaN(t) && t >= start && t <= now) total += Math.round(Number(row.cents) || 0);
      });
      return total;
    }
    var byCategory = {};
    var bySource = {};
    var all = 0;
    EARN_CATS.forEach(function (name) { byCategory[name] = 0; });
    SOURCES.forEach(function (name) { bySource[name] = 0; });
    list.forEach(function (row) {
      var cents = Math.round(Number(row.cents) || 0);
      all += cents;
      if (byCategory[row.category] == null) byCategory[row.category] = 0;
      if (bySource[row.source] == null) bySource[row.source] = 0;
      byCategory[row.category] += cents;
      bySource[row.source] += cents;
    });
    return {
      week: sumSince(Money.dayStart(now, 7)),
      month: sumSince(Money.dayStart(now, 30)),
      all: all,
      byCategory: byCategory,
      bySource: bySource,
      count: list.length
    };
  };

  Money.csv = function (earnings) {
    function cell(value) {
      var text = String(value == null ? "" : value);
      if (/[",\n]/.test(text)) return '"' + text.replace(/"/g, '""') + '"';
      return text;
    }
    var lines = ["date,amount,source,category,note,split"];
    (earnings || []).forEach(function (row) {
      lines.push([row.date, Money.formatCents(row.cents).replace("$", ""), row.source, row.category, row.note || "", row.splitId || ""].map(cell).join(","));
    });
    return lines.join("\n");
  };

  Money.offerText = function (offer) {
    if (!offer) return "";
    var methods = (offer.methods || []).map(function (id) {
      var i;
      for (i = 0; i < METHODS.length; i++) if (METHODS[i].id === id) return METHODS[i].label;
      return id;
    }).join(", ");
    return (offer.title || "Offer") + " · " + Money.formatCents(offer.cents) + " · " + (offer.category || "") + (methods ? " · " + methods : "") + (offer.note ? "\n" + offer.note : "");
  };

  Money.cleanHandle = function (kind, raw) {
    var v = String(raw || "").trim();
    if (!v) return "";
    if (kind === "x") {
      var handle = v.replace(/\s+/g, "").replace(/^@+/, "").replace(/[^A-Za-z0-9_]/g, "");
      return handle ? handle.slice(0, 16) : null;
    }
    if (kind === "paypal") {
      if (/^https?:\/\//i.test(v)) return /^https?:\/\/[^\s]+$/i.test(v) ? v.slice(0, 80) : null;
      var slug = v.replace(/^@/, "").replace(/^paypal\.me\//i, "").replace(/\/.*$/, "").replace(/[^A-Za-z0-9._-]/g, "");
      return slug ? slug.slice(0, 80) : null;
    }
    if (kind === "venmo") {
      if (/^https?:\/\//i.test(v)) return /^https?:\/\/[^\s]+$/i.test(v) ? v.slice(0, 40) : null;
      var user = v.replace(/^@/, "").replace(/[^A-Za-z0-9._-]/g, "");
      return user ? user.slice(0, 40) : null;
    }
    if (kind === "chime") {
      if (/^https?:\/\//i.test(v)) return /^https?:\/\/[^\s]+$/i.test(v) ? v.slice(0, 40) : null;
      var tag = v.replace(/^\$/, "").replace(/^@/, "").replace(/[^A-Za-z0-9_]/g, "");
      return tag ? tag.slice(0, 40) : null;
    }
    return null;
  };

  function ensure() {
    if (!R || !R.state) return;
    if (!Array.isArray(R.state.offers)) R.state.offers = [];
    if (!Array.isArray(R.state.splitSheets)) R.state.splitSheets = [];
    if (!Array.isArray(R.state.earnings)) R.state.earnings = [];
    if (!R.state.settings) R.state.settings = {};
    if (!(R.state.settings.earnGoalCents > 0)) R.state.settings.earnGoalCents = 0;
    if (!R.state.posts) R.state.posts = [];
  }
  function page(title, hint, inner) {
    return '<div class="page-wrap"><h2 class="section-label">' + R.esc(title) + "</h2>" +
      (hint ? '<p class="hint">' + hint + "</p>" : "") +
      '<p class="meta"><a href="#/money">Monetization</a> · <a href="#/guide/money">How to make money</a></p>' + inner + "</div>";
  }
  function empty(text) { return '<p class="empty">' + text + "</p>"; }
  function findBy(list, id) {
    var i;
    for (i = 0; i < (list || []).length; i++) if (list[i] && list[i].id === id) return list[i];
    return null;
  }
  function refresh() {
    R.save();
    if (R.fillView) R.fillView({ keepScroll: true });
  }
  function go(hash) {
    if (typeof location !== "undefined" && location) location.hash = hash;
  }
  function download(name, text, type) {
    if (typeof document === "undefined" || !document.createElement || typeof URL === "undefined") return;
    var blob = new Blob([text], { type: type || "text/plain" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 800);
  }
  function me() { return R.getMe ? R.getMe() : (R.state.profiles && R.state.profiles.me) || {}; }
  function methodChecks(selected) {
    return METHODS.map(function (method) {
      var on = (selected || []).indexOf(method.id) >= 0;
      return '<label class="check"><input type="checkbox" name="' + method.id + '" value="1"' + (on ? " checked" : "") + "> " + method.label + "</label>";
    }).join("");
  }
  function chosenMethods(data) {
    return METHODS.filter(function (method) { return data[method.id] === "1" || data[method.id] === "on"; }).map(function (method) { return method.id; });
  }
  function today() {
    var d = new Date();
    function z(n) { return (n < 10 ? "0" : "") + n; }
    return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate());
  }
  function honesty() {
    return '<p class="hint">Roses does not hold funds or take a platform cut. A payment happens in X Money, PayPal, Venmo, or Chime. These pages stay in this browser on this device. Totals start at $0.00 until you add an entry.</p>';
  }

  function hubHTML() {
    var sum = Money.summarize(R.state.earnings, Date.now());
    var handles = me();
    var set = METHODS.filter(function (method) { return !!handles[method.field]; }).length;
    return page("Monetization", "Payout handles, offers, royalty splits, and a ledger of money you record yourself.",
      honesty() +
      '<div class="studio-grid">' +
      '<a class="board-chip" href="#/payouts"><strong>Payouts</strong><span class="meta">' + set + " of 4 handles saved</span></a>" +
      '<a class="board-chip" href="#/offers"><strong>Offers</strong><span class="meta">' + R.state.offers.length + (R.state.offers.length === 1 ? " offer" : " offers") + "</span></a>" +
      '<a class="board-chip" href="#/splits"><strong>Royalty splits</strong><span class="meta">' + R.state.splitSheets.length + (R.state.splitSheets.length === 1 ? " sheet" : " sheets") + "</span></a>" +
      '<a class="board-chip" href="#/ledger"><strong>Earnings ledger</strong><span class="meta">' + Money.formatCents(sum.all) + " logged</span></a>" +
      "</div>");
  }

  function payoutsHTML() {
    var person = me();
    var ios = root.ROSES_IOS_APP === true || root.ROSES_IOS_APP === "true";
    var linksOn = !ios || !!(R.state.settings && R.state.settings.showExternalSupport);
    return page("Payouts", "These are the same handles Edit profile saves. Roses does not send a payout.",
      honesty() +
      "<p>" + (linksOn ? "Support links can show on this copy when a handle is saved." : "External support links are off. Turn them on below, or in Edit profile, before Donate / Support can show in the iOS app.") + "</p>" +
      '<form data-form="payouts">' +
      '<label>X Money handle<input name="xMoney" maxlength="16" value="' + R.esc(person.xMoney || "") + '" autocomplete="off"></label>' +
      '<label>PayPal<input name="paypal" maxlength="80" value="' + R.esc(person.paypal || "") + '" autocomplete="off"></label>' +
      '<label>Venmo<input name="venmo" maxlength="40" value="' + R.esc(person.venmo || "") + '" autocomplete="off"></label>' +
      '<label>Chime<input name="chime" maxlength="40" value="' + R.esc(person.chime || "") + '" autocomplete="off"></label>' +
      '<label>Note<textarea name="note" maxlength="140">' + R.esc(person.donateNote || "") + "</textarea></label>" +
      (ios ? '<label class="check"><input type="checkbox" name="show" value="1"' + (R.state.settings.showExternalSupport ? " checked" : "") + "> Show external support links</label>" : "") +
      '<button class="btn btn-primary" type="submit">Save payouts</button></form>' +
      '<p class="meta"><a href="#/profile/edit">Edit profile</a></p>');
  }

  function offersHTML() {
    var bits = (R.state.offers || []).map(function (offer) {
      return '<article class="card"><h3>' + R.esc(offer.title) + "</h3><p>" + R.esc(Money.formatCents(offer.cents)) + " · " + R.esc(offer.category || "") + "</p>" +
        (offer.note ? "<p>" + R.esc(offer.note) + "</p>" : "") +
        '<p class="meta">' + R.esc((offer.methods || []).join(", ") || "No method chosen") + "</p>" +
        '<div class="row"><button type="button" class="btn btn-quiet" data-action="offer-copy" data-id="' + R.esc(offer.id) + '">Copy</button>' +
        '<button type="button" class="btn btn-quiet" data-action="offer-note" data-id="' + R.esc(offer.id) + '">Add as a note</button>' +
        '<button type="button" class="btn btn-quiet" data-action="offer-live" data-id="' + R.esc(offer.id) + '">Send to an open live</button>' +
        '<button type="button" class="btn btn-quiet" data-action="offer-drop" data-id="' + R.esc(offer.id) + '">Delete</button></div></article>';
    }).join("");
    var cats = CATEGORIES.map(function (name) { return "<option>" + name + "</option>"; }).join("");
    return page("Offers", "An offer is a price you set. Posting it as a note keeps it in this browser. Sending it to a live works only while a room is open.",
      honesty() +
      '<form data-form="offer"><label>Title<input name="title" maxlength="80" required></label>' +
      '<label>Price<input name="price" inputmode="decimal" placeholder="0.00" required></label>' +
      '<label>Category<select name="category">' + cats + "</select></label>" +
      "<p>Methods you accept</p>" + methodChecks([]) +
      '<label>Note<textarea name="note" maxlength="280"></textarea></label>' +
      '<button class="btn btn-primary" type="submit">Save offer</button></form>' +
      (bits || empty("No offers yet. The list starts empty.")));
  }

  function splitsHTML() {
    var id = R.route().a;
    if (id) return splitOne(id);
    var bits = (R.state.splitSheets || []).map(function (sheet) {
      var total = Money.splitTotal(sheet.people);
      return '<a class="search-row" href="#/splits/' + R.esc(sheet.id) + '"><strong>' + R.esc(sheet.name) + "</strong><span>" + R.esc(sheet.kind || "") + " · " + Money.formatPercent(total) + (total === 10000 ? "" : " · not 100% yet") + "</span></a>";
    }).join("");
    return page("Royalty splits", "A sheet is a list of people and percentages. The calculator runs only when the shares add up to 100%.",
      honesty() +
      '<form data-form="split"><label>Name<input name="name" maxlength="60" required></label>' +
      '<label>Kind<select name="kind"><option>Music</option><option>Clip</option><option>Video</option><option>Collab</option></select></label>' +
      '<button class="btn btn-primary" type="submit">New sheet</button></form>' +
      (bits || empty("No split sheets yet.")));
  }

  function splitOne(id) {
    var sheet = findBy(R.state.splitSheets, id);
    if (!sheet) return page("Royalty splits", "", empty("That sheet is not on this device."));
    var total = Money.splitTotal(sheet.people);
    var rows = (sheet.people || []).map(function (person) {
      return '<div class="task-row"><span>' + R.esc(person.name) + " · " + Money.formatPercent(person.bp) + (person.handle ? " · " + R.esc(person.handle) : "") + '</span><button type="button" class="btn btn-quiet" data-action="split-drop-person" data-sheet="' + R.esc(id) + '" data-id="' + R.esc(person.id) + '">Remove</button></div>';
    }).join("");
    var result = "";
    if (R.ui && R.ui.splitResult && R.ui.splitResult.id === id) {
      result = R.ui.splitResult.rows.map(function (row) {
        return "<p>" + R.esc(row.name) + " · " + Money.formatCents(row.cents) + (row.handle ? " · " + R.esc(row.handle) : "") + "</p>";
      }).join("");
    }
    return page(sheet.name, "Shares now add up to " + Money.formatPercent(total) + ". A leftover cent goes to the last person so the dollars add up to the amount.",
      '<p class="meta"><a href="#/splits">All sheets</a></p>' +
      '<form data-form="split-person"><input type="hidden" name="sheet" value="' + R.esc(id) + '"><label>Name<input name="name" maxlength="40" required></label><label>Percent<input name="percent" inputmode="decimal" required></label><label>Payout handle<input name="handle" maxlength="80" placeholder="Optional"></label><button class="btn btn-primary" type="submit">Add person</button></form>' +
      (rows || empty("No one is on this sheet yet.")) +
      '<form data-form="split-calc"><input type="hidden" name="sheet" value="' + R.esc(id) + '"><label>Amount received<input name="amount" inputmode="decimal" placeholder="0.00" required></label><button class="btn btn-primary" type="submit">Calculate</button></form>' +
      result +
      '<button type="button" class="btn btn-quiet" data-action="split-drop" data-id="' + R.esc(id) + '">Delete sheet</button>');
  }

  function ledgerHTML() {
    var sum = Money.summarize(R.state.earnings, Date.now());
    var goal = R.state.settings.earnGoalCents || 0;
    function bucket(title, map) {
      return "<h3>" + title + "</h3>" + Object.keys(map).map(function (key) {
        return "<p>" + R.esc(key) + " · " + Money.formatCents(map[key]) + "</p>";
      }).join("");
    }
    var rows = (R.state.earnings || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).map(function (row) {
      return '<article class="card"><strong>' + Money.formatCents(row.cents) + "</strong><p class=\"meta\">" + R.esc(row.date) + " · " + R.esc(row.source) + " · " + R.esc(row.category) + "</p>" +
        (row.note ? "<p>" + R.esc(row.note) + "</p>" : "") +
        '<button type="button" class="btn btn-quiet" data-action="earn-drop" data-id="' + R.esc(row.id) + '">Delete</button></article>';
    }).join("");
    var sources = SOURCES.map(function (name) { return "<option>" + name + "</option>"; }).join("");
    var cats = EARN_CATS.map(function (name) { return "<option>" + name + "</option>"; }).join("");
    var sheets = '<option value="">No split sheet</option>' + (R.state.splitSheets || []).map(function (sheet) {
      return '<option value="' + R.esc(sheet.id) + '">' + R.esc(sheet.name) + "</option>";
    }).join("");
    return page("Earnings ledger", "Log money you received. This is not a balance Roses holds, and it does not pull payments from X, PayPal, Venmo, or Chime.",
      honesty() +
      '<div class="stats"><div><strong>' + Money.formatCents(sum.week) + '</strong><span>7 days</span></div><div><strong>' + Money.formatCents(sum.month) + '</strong><span>30 days</span></div><div><strong>' + Money.formatCents(sum.all) + '</strong><span>All time</span></div></div>' +
      (goal ? "<p>Goal " + Money.formatCents(goal) + ". Logged " + Money.formatCents(sum.all) + ".</p>" : "<p>No earnings goal yet.</p>") +
      bucket("By category", sum.byCategory) +
      bucket("By source", sum.bySource) +
      '<form data-form="earn"><label>Amount<input name="amount" inputmode="decimal" placeholder="0.00" required></label>' +
      '<label>Date<input name="date" type="date" value="' + today() + '" required></label>' +
      '<label>Source<select name="source">' + sources + "</select></label>" +
      '<label>Category<select name="category">' + cats + "</select></label>" +
      '<label>Split sheet<select name="split">' + sheets + "</select></label>" +
      '<label>Note<input name="note" maxlength="140"></label>' +
      '<button class="btn btn-primary" type="submit">Log earning</button></form>' +
      '<form class="row" data-form="earn-goal"><label>Goal<input name="amount" inputmode="decimal" placeholder="0.00" value="' + (goal ? (goal / 100).toFixed(2) : "") + '"></label><button class="btn btn-quiet" type="submit">Save goal</button></form>' +
      '<div class="row"><button type="button" class="btn btn-quiet" data-action="earn-csv">Download CSV</button><button type="button" class="btn btn-quiet" data-action="earn-json">Download JSON</button></div>' +
      (rows || empty("No earnings logged. The ledger starts at $0.00.")));
  }

  function myView(route) {
    if (!R || !route) return null;
    ensure();
    if (route.name === "money") return hubHTML();
    if (route.name === "payouts") return payoutsHTML();
    if (route.name === "offers") return offersHTML();
    if (route.name === "splits") return splitsHTML();
    if (route.name === "ledger") return ledgerHTML();
    return null;
  }

  var TITLES = { money: "Monetization", payouts: "Payouts", offers: "Offers", splits: "Royalty splits", ledger: "Earnings ledger" };

  function myAction(ctx) {
    if (!R || !ctx) return null;
    ensure();
    var id = ctx.btn && ctx.btn.getAttribute ? (ctx.btn.getAttribute("data-id") || "") : "";
    if (ctx.action === "offer-copy") {
      var offer = findBy(R.state.offers, id);
      if (offer && R.copyText) R.copyText(Money.offerText(offer));
      else if (offer) R.toast("Copy is not available in this browser.");
      return true;
    }
    if (ctx.action === "offer-note") {
      var noteOffer = findBy(R.state.offers, id);
      if (!noteOffer) return true;
      var text = Money.offerText(noteOffer);
      R.state.posts.unshift({ id: R.uid("p"), authorId: "me", kind: "note", text: text.slice(0, 500), tags: [], audience: "all", createdAt: Date.now() });
      R.save();
      R.toast("Offer added as a note on this device");
      go("#/feed");
      return true;
    }
    if (ctx.action === "offer-live") {
      var liveOffer = findBy(R.state.offers, id);
      if (!liveOffer) return true;
      var line = Money.offerText(liveOffer).replace(/\n/g, " ").slice(0, 180);
      if (!R.live && !R.watch) {
        if (R.copyText) R.copyText(line);
        R.toast("No room is open. The offer was copied and not sent.");
        return true;
      }
      var item = { id: R.uid("chat"), name: (me().name || "Creator"), text: line, at: Date.now(), from: "me" };
      if (R.pushChat && R.pushChat(item) === false) return true;
      if (root.RosesLiveNet && root.RosesLiveNet.sendChat) root.RosesLiveNet.sendChat(item);
      R.toast("Offer sent into the open room");
      return true;
    }
    if (ctx.action === "offer-drop") {
      R.state.offers = R.state.offers.filter(function (offer) { return offer.id !== id; });
      refresh();
      return true;
    }
    if (ctx.action === "split-drop") {
      R.state.splitSheets = R.state.splitSheets.filter(function (sheet) { return sheet.id !== id; });
      R.save();
      go("#/splits");
      return true;
    }
    if (ctx.action === "split-drop-person") {
      var sheet = findBy(R.state.splitSheets, ctx.btn.getAttribute("data-sheet"));
      if (sheet) sheet.people = (sheet.people || []).filter(function (person) { return person.id !== id; });
      refresh();
      return true;
    }
    if (ctx.action === "earn-drop") {
      R.state.earnings = R.state.earnings.filter(function (row) { return row.id !== id; });
      refresh();
      return true;
    }
    if (ctx.action === "earn-csv") {
      download("roses-earnings.csv", Money.csv(R.state.earnings), "text/csv");
      R.toast("Earnings CSV downloaded");
      return true;
    }
    if (ctx.action === "earn-json") {
      download("roses-earnings.json", JSON.stringify({ earnings: R.state.earnings, goalCents: R.state.settings.earnGoalCents || 0 }, null, 2), "application/json");
      R.toast("Earnings JSON downloaded");
      return true;
    }
    return null;
  }

  function myForm(ctx) {
    if (!R || !ctx) return null;
    ensure();
    var data = ctx.data || {};
    if (ctx.kind === "payouts") {
      var person = me();
      var x = Money.cleanHandle("x", data.xMoney);
      var paypal = Money.cleanHandle("paypal", data.paypal);
      var venmo = Money.cleanHandle("venmo", data.venmo);
      var chime = Money.cleanHandle("chime", data.chime);
      if (x == null || paypal == null || venmo == null || chime == null) { R.toast("One of those handles could not be read."); return true; }
      person.xMoney = x;
      person.paypal = paypal;
      person.venmo = venmo;
      person.chime = chime;
      person.donateNote = String(data.note || "").trim().slice(0, 140);
      if (data.show != null || (root.ROSES_IOS_APP === true)) {
        if (root.ROSES_IOS_APP === true || root.ROSES_IOS_APP === "true") R.state.settings.showExternalSupport = data.show === "1";
      }
      R.save();
      R.toast("Payout handles saved on this device");
      refresh();
      return true;
    }
    if (ctx.kind === "offer") {
      var title = String(data.title || "").trim().slice(0, 80);
      var cents = Money.parseCents(data.price);
      if (!title || cents == null) { R.toast("Add a title and a price such as 12.50."); return true; }
      var category = CATEGORIES.indexOf(data.category) >= 0 ? data.category : CATEGORIES[0];
      R.state.offers.unshift({
        id: R.uid("offer"),
        title: title,
        cents: cents,
        category: category,
        methods: chosenMethods(data),
        note: String(data.note || "").trim().slice(0, 280),
        at: Date.now()
      });
      refresh();
      return true;
    }
    if (ctx.kind === "split") {
      var name = String(data.name || "").trim().slice(0, 60);
      if (!name) { R.toast("Name the sheet."); return true; }
      var sheet = { id: R.uid("split"), name: name, kind: data.kind || "Music", people: [], at: Date.now() };
      R.state.splitSheets.unshift(sheet);
      R.save();
      go("#/splits/" + sheet.id);
      return true;
    }
    if (ctx.kind === "split-person") {
      var target = findBy(R.state.splitSheets, data.sheet);
      var bp = Money.parsePercent(data.percent);
      var who = String(data.name || "").trim().slice(0, 40);
      if (!target || !who || bp == null) { R.toast("Add a name and a percent above 0."); return true; }
      target.people = target.people || [];
      target.people.push({ id: R.uid("who"), name: who, bp: bp, handle: String(data.handle || "").trim().slice(0, 80) });
      refresh();
      return true;
    }
    if (ctx.kind === "split-calc") {
      var calcSheet = findBy(R.state.splitSheets, data.sheet);
      var amount = Money.parseCents(data.amount);
      if (!calcSheet || amount == null) { R.toast("Enter an amount such as 40.00."); return true; }
      var paid = Money.splitPayout(amount, calcSheet.people || []);
      if (paid.error) { R.toast(paid.error); return true; }
      R.ui.splitResult = { id: calcSheet.id, rows: paid.rows };
      refresh();
      return true;
    }
    if (ctx.kind === "earn") {
      var earned = Money.parseCents(data.amount);
      if (earned == null || earned <= 0) { R.toast("Enter an amount above 0."); return true; }
      var date = String(data.date || "");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { R.toast("Use a date."); return true; }
      R.state.earnings.unshift({
        id: R.uid("earn"),
        cents: earned,
        date: date,
        source: SOURCES.indexOf(data.source) >= 0 ? data.source : "Other",
        category: EARN_CATS.indexOf(data.category) >= 0 ? data.category : "Tips",
        splitId: data.split || "",
        note: String(data.note || "").trim().slice(0, 140),
        at: Date.now()
      });
      refresh();
      return true;
    }
    if (ctx.kind === "earn-goal") {
      if (!String(data.amount || "").trim()) {
        R.state.settings.earnGoalCents = 0;
      } else {
        var goal = Money.parseCents(data.amount);
        if (goal == null) { R.toast("Enter a goal such as 100.00."); return true; }
        R.state.settings.earnGoalCents = goal;
      }
      refresh();
      return true;
    }
    return null;
  }

  function forward(name) {
    return function (arg) { return call(name, arg); };
  }

  root.RosesExpand = {
    attach: function (api) {
      if (prev.attach) prev.attach(api);
      R = api;
      ensure();
    },
    afterBoot: function () { if (prev.afterBoot) prev.afterBoot(); },
    view: function (route) {
      var mine = myView(route);
      if (typeof mine === "string") return mine;
      return call("view", route);
    },
    action: function (ctx) {
      var mine = myAction(ctx);
      if (mine === true) return true;
      return call("action", ctx);
    },
    form: function (ctx) {
      var mine = myForm(ctx);
      if (mine === true) return true;
      return call("form", ctx);
    },
    postExtra: forward("postExtra"),
    postButtons: forward("postButtons"),
    hideThread: forward("hideThread"),
    videoButtons: forward("videoButtons"),
    feedChrome: forward("feedChrome"),
    libraryExtra: function () {
      var base = call("libraryExtra") || "";
      return base + '<p class="meta"><a href="#/money">Monetization</a> keeps payout handles, offers, splits, and a ledger on this device. Totals start at $0.00.</p>';
    },
    nowExtra: function () {
      var base = call("nowExtra") || "";
      if (!R) return base;
      ensure();
      var sum = Money.summarize(R.state.earnings, Date.now());
      return base + '<a class="now-card" href="#/money"><strong>Monetization</strong><span>' + Money.formatCents(sum.all) + " logged on this device</span></a>";
    },
    profileHead: forward("profileHead"),
    profileBody: forward("profileBody"),
    profileTabLinks: forward("profileTabLinks"),
    profileActions: forward("profileActions"),
    groupTop: forward("groupTop"),
    keepGroupPost: forward("keepGroupPost"),
    boardChrome: forward("boardChrome"),
    keepPin: forward("keepPin"),
    pinTools: forward("pinTools"),
    eventExtra: forward("eventExtra"),
    storyChrome: forward("storyChrome"),
    liveTools: forward("liveTools"),
    liveEnded: forward("liveEnded"),
    findChrome: forward("findChrome"),
    tagTools: forward("tagTools"),
    replyBox: forward("replyBox"),
    decoratePost: forward("decoratePost"),
    keepPost: forward("keepPost"),
    keepVideo: forward("keepVideo"),
    allowSend: forward("allowSend"),
    allowChat: forward("allowChat"),
    onChat: forward("onChat"),
    paintLivePin: forward("paintLivePin"),
    key: forward("key"),
    feedLike: forward("feedLike"),
    badgeCount: forward("badgeCount"),
    topbar: forward("topbar"),
    shareExtra: forward("shareExtra"),
    quietNow: forward("quietNow"),
    pageTitle: function (route) {
      if (route && TITLES[route.name]) return TITLES[route.name];
      return call("pageTitle", route);
    },
    navFor: function (route) {
      if (route && TITLES[route.name]) return "profile";
      return call("navFor", route);
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
