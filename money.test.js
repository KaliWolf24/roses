/* Node tests for money.js. Run: node money.test.js */
var fs = require("fs");
var path = require("path");
var vm = require("vm");

var failed = 0;
var passed = 0;
function assert(cond, message) {
  if (cond) passed++;
  else {
    failed++;
    console.error("FAIL " + message);
  }
}
function eq(actual, expected, message) {
  assert(actual === expected, message + " (got " + JSON.stringify(actual) + ")");
}

var sandbox = {
  console: console,
  setTimeout: setTimeout,
  clearTimeout: clearTimeout,
  Date: Date,
  Math: Math,
  JSON: JSON,
  Object: Object,
  Array: Array,
  String: String,
  Number: Number,
  parseInt: parseInt,
  isNaN: isNaN
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
sandbox.location = { hash: "" };
vm.createContext(sandbox);
["studio.js", "guide.js", "money.js"].forEach(function (name) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, name), "utf8"), sandbox, { filename: name });
});
var M = sandbox.RosesMoney;

eq(M.formatCents(0), "$0.00", "zero formats");
eq(M.formatCents(1250), "$12.50", "cents format");
eq(M.parseCents("12.5"), 1250, "one decimal becomes cents");
eq(M.parseCents("12.50"), 1250, "two decimals");
eq(M.parseCents("nope"), null, "bad amount is rejected");
eq(M.parsePercent("33.33"), 3333, "percent to basis points");
eq(M.parsePercent("0"), null, "zero percent is rejected");
eq(M.splitTotal([{ bp: 5000 }, { bp: 5000 }]), 10000, "shares can total 100");
eq(M.splitPayout(1000, [{ name: "A", bp: 5000 }, { name: "B", bp: 4000 }]).error, "Shares must add up to 100%.", "short sheets do not pay out");
var paid = M.splitPayout(100, [{ name: "A", bp: 3333, handle: "@a" }, { name: "B", bp: 3333 }, { name: "C", bp: 3334 }]);
eq(paid.rows[0].cents + paid.rows[1].cents + paid.rows[2].cents, 100, "split cents add up to the amount");
eq(paid.rows[2].cents, 100 - paid.rows[0].cents - paid.rows[1].cents, "the last person gets the leftover cent");

var now = Date.parse("2026-12-19T12:00:00");
var sum = M.summarize([
  { cents: 500, date: "2026-12-19", source: "PayPal", category: "Tips" },
  { cents: 200, date: "2026-12-01", source: "Venmo", category: "Live" },
  { cents: 100, date: "2026-10-01", source: "Chime", category: "Royalties" }
], now);
eq(sum.week, 500, "7-day total");
eq(sum.month, 700, "30-day total");
eq(sum.all, 800, "all-time total");
eq(sum.byCategory.Tips, 500, "category total");
eq(sum.bySource.Venmo, 200, "source total");
eq(M.summarize([], now).all, 0, "an empty ledger is zero");
assert(M.csv([]).indexOf("date,amount") === 0, "csv has a header and no fake rows");
assert(M.csv([{ date: "2026-12-19", cents: 500, source: "PayPal", category: "Tips", note: "A, B" }]).indexOf('"A, B"') >= 0, "csv quotes a comma");
eq(M.cleanHandle("x", "@Night_1"), "Night_1", "x handle drops the at sign");
eq(M.cleanHandle("chime", "$night"), "night", "chime tag drops the dollar sign");
eq(M.cleanHandle("paypal", "???"), null, "an unreadable paypal name is rejected");
assert(M.offerText({ title: "Beat", cents: 2500, category: "Beat license", methods: ["paypal"], note: "WAV" }).indexOf("$25.00") >= 0, "offer text includes the price");

var state = {
  profiles: { me: { id: "me", name: "Creator", handle: "creator", xMoney: "", paypal: "", venmo: "", chime: "", donateNote: "" } },
  settings: { showExternalSupport: false, earnGoalCents: 0 },
  offers: [],
  splitSheets: [],
  earnings: [],
  posts: []
};
var route = { name: "money", a: "", b: "" };
var toasts = [];
var api = {
  state: state,
  ui: {},
  route: function () { return route; },
  esc: function (s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); },
  uid: function (prefix) { return prefix + "-" + Math.random().toString(36).slice(2, 8); },
  save: function () {},
  toast: function (msg) { toasts.push(msg); },
  fillView: function () {},
  getMe: function () { return state.profiles.me; },
  copyText: function (text) { api.copied = text; },
  live: null,
  watch: null
};
sandbox.RosesExpand.attach(api);

function view(name, id) {
  route = { name: name, a: id || "", b: "" };
  return sandbox.RosesExpand.view(route);
}
function form(kind, data) { return sandbox.RosesExpand.form({ kind: kind, data: data }); }
function act(action, attrs) {
  return sandbox.RosesExpand.action({ action: action, btn: { getAttribute: function (key) { return attrs[key] || ""; } } });
}

var hub = view("money");
assert(hub.indexOf("$0.00 logged") >= 0, "hub starts at zero");
assert(hub.indexOf("does not hold funds") >= 0, "hub says Roses does not hold funds");
assert(view("ledger").indexOf("ledger starts at $0.00") >= 0, "empty ledger says so");
assert(view("offers").indexOf("No offers yet") >= 0, "offers start empty");
assert(view("splits").indexOf("No split sheets yet") >= 0, "splits start empty");
assert(sandbox.RosesExpand.pageTitle({ name: "ledger" }) === "Earnings ledger", "ledger title");
assert(sandbox.RosesExpand.pageTitle({ name: "guide" }) === "How to use", "guide title still works");
assert(sandbox.RosesExpand.view({ name: "guide", a: "", b: "" }).indexOf("How to Make Money on Roses") >= 0, "guide still renders");
assert(sandbox.RosesExpand.view({ name: "studio", a: "", b: "" }).indexOf("Thread drafts") >= 0, "studio still renders");

form("payouts", { xMoney: "@night", paypal: "night", venmo: "night", chime: "$night", note: "Beats" });
eq(state.profiles.me.xMoney, "night", "x handle saved on the profile");
eq(state.profiles.me.chime, "night", "chime tag saved on the profile");
eq(state.settings.showExternalSupport, false, "saving payouts does not turn iOS links on");

form("offer", { title: "Custom beat", price: "40.00", category: "Beat license", paypal: "1", note: "WAV file" });
eq(state.offers.length, 1, "offer saved");
eq(state.offers[0].cents, 4000, "offer price in cents");
act("offer-note", { "data-id": state.offers[0].id });
assert(state.posts[0] && state.posts[0].text.indexOf("Custom beat") >= 0, "offer becomes a note");
act("offer-live", { "data-id": state.offers[0].id });
assert(toasts[toasts.length - 1].indexOf("not sent") >= 0, "offer is not sent without a room");
act("offer-copy", { "data-id": state.offers[0].id });
assert(api.copied.indexOf("$40.00") >= 0, "offer copy includes the price");

form("split", { name: "Night beat", kind: "Music" });
var sheetId = state.splitSheets[0].id;
form("split-person", { sheet: sheetId, name: "Ada", percent: "60", handle: "@ada" });
form("split-person", { sheet: sheetId, name: "Bea", percent: "40", handle: "" });
form("split-calc", { sheet: sheetId, amount: "10.00" });
assert(api.ui.splitResult && api.ui.splitResult.rows[0].cents === 600, "60 percent of $10.00 is $6.00");
eq(api.ui.splitResult.rows[1].cents, 400, "the rest goes to the other person");
var sheetHtml = view("splits", sheetId);
assert(sheetHtml.indexOf("$6.00") >= 0 && sheetHtml.indexOf("$4.00") >= 0, "calculated payouts show on the sheet");

form("earn", { amount: "10.00", date: "2026-12-19", source: "PayPal", category: "Royalties", split: sheetId, note: "Beat sale" });
eq(state.earnings.length, 1, "earning logged");
form("earn-goal", { amount: "50" });
eq(state.settings.earnGoalCents, 5000, "goal saved in cents");
var ledger = view("ledger");
assert(ledger.indexOf("$10.00") >= 0, "ledger shows the logged amount");
assert(ledger.indexOf("Goal $50.00") >= 0, "ledger shows the goal");
assert(ledger.indexOf("does not pull payments") >= 0, "ledger says it does not pull payments");
assert(ledger.indexOf("TikTok") < 0 && !/flower|garden/i.test(ledger), "ledger copy stays within the rules");

var index = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
var app = fs.readFileSync(path.join(__dirname, "app.js"), "utf8");
assert(index.indexOf("money.js") >= 0, "index loads money.js");
assert(app.indexOf('href="#/money"') >= 0, "sidebar and phone menu link to monetization");

if (sandbox.RosesStudio && sandbox.RosesStudio.stop) sandbox.RosesStudio.stop();
console.log(passed + " passed, " + failed + " failed");
if (failed) process.exit(1);
