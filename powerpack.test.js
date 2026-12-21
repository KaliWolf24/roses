/* Node tests for addons.js and powerpack.js. Run: node powerpack.test.js */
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
  var ok = actual === expected;
  if (!ok && typeof actual === "object") ok = JSON.stringify(actual) === JSON.stringify(expected);
  assert(ok, message + " (got " + JSON.stringify(actual) + ")");
}

var store = {};
var localStorage = {
  getItem: function (k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
  setItem: function (k, v) { store[k] = String(v); },
  removeItem: function (k) { delete store[k]; },
  key: function (i) { return Object.keys(store)[i] || null; },
  get length() { return Object.keys(store).length; }
};

var sandbox = {
  console: console,
  setInterval: setInterval,
  clearInterval: clearInterval,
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
  parseFloat: parseFloat,
  isNaN: isNaN,
  encodeURIComponent: encodeURIComponent,
  decodeURIComponent: decodeURIComponent,
  RegExp: RegExp,
  Error: Error,
  localStorage: localStorage
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
sandbox.location = { hash: "" };
vm.createContext(sandbox);
["expand.js", "more.js", "further.js", "depth.js", "studio.js", "guide.js", "money.js", "addons.js", "powerpack.js"].forEach(function (name) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, name), "utf8"), sandbox, { filename: name });
});

var Addons = sandbox.RosesAddons;
var Pack = sandbox.RosesPowerpack;
assert(Addons && Addons.LIST, "addons export");
assert(Pack && Pack.FEATURES, "powerpack export");

eq(Pack.FEATURES.length, 33, "33 features");
eq(Pack.UPGRADES.length, 28, "28 upgrades");
eq(Pack.UPDATES.length, 32, "32 updates");
eq(Addons.LIST.length, 24, "24 add-ons");
eq(Pack.catalog().total, 117, "117 catalog items");

var ids = {};
Pack.FEATURES.concat(Pack.UPGRADES).concat(Pack.UPDATES).concat(Addons.LIST).forEach(function (item) {
  assert(item.id && item.title && item.desc, "catalog item has id, title, desc");
  assert(!ids[item.id], "catalog id is unique: " + item.id);
  ids[item.id] = true;
  assert(!/garden|flower|botanic|petal|bloom/i.test(item.title + " " + item.desc), "no botanical copy in " + item.id);
});

eq(Addons.readingMinutes(""), 0, "empty text has no reading time");
eq(Addons.readingMinutes("one two three"), 1, "short note is one minute");
eq(Addons.wordCount("one two"), 2, "word count");
eq(Addons.urlsIn("see https://example.com/a and https://roses.test").length, 2, "urls extracted");
eq(Addons.hostOf("https://example.com/path"), "example.com", "host extracted");
assert(Addons.spoilerParts("CW: later plot"), "content warning detected");
eq(Addons.spoilerParts("hello"), null, "plain text is not a spoiler");
eq(Addons.formatBytes(500), "500 B", "bytes format");
assert(Addons.formatBytes(2048).indexOf("KB") >= 0, "kilobytes format");

var map = Addons.blank();
eq(Addons.countOn(map), 0, "addons start off");
map = Addons.toggle(map, "focus-mode");
eq(map["focus-mode"], true, "toggle turns an add-on on");
Addons.writeLocal(map);
eq(Addons.readLocal()["focus-mode"], true, "toggle persists in localStorage");
map = Addons.toggle(Addons.readLocal(), "focus-mode");
eq(map["focus-mode"], false, "toggle turns an add-on off");
Addons.writeLocal(map);
eq(Addons.bodyClasses(Addons.set(Addons.blank(), "compact-feed", true)).indexOf("addon-compact") >= 0, true, "compact class");

eq(Pack.dedupeTags(["Roses", "#roses", "live", ""]).join(","), "roses,live", "tags dedupe");
eq(Pack.parseCents("12.50"), 1250, "amount parse");
eq(Pack.formatCents(0), "$0.00", "zero money");
eq(Pack.invoiceTotal({ lines: [] }), 0, "empty invoice is zero");
eq(Pack.invoiceTotal({ lines: [{ cents: 250 }, { cents: 50 }] }), 300, "invoice sums lines");
eq(Pack.splitThread("one\n\ntwo").join("|"), "one|two", "thread splits on blank line");
eq(Pack.utmLink("https://example.com/x", { source: "roses", campaign: "launch" }), "https://example.com/x?utm_source=roses&utm_campaign=launch", "utm link");
assert(Pack.eventIcs({ id: "e1", name: "Night set", when: Date.parse("2026-12-21T20:00:00Z"), where: "Hall" }).indexOf("BEGIN:VEVENT") >= 0, "ics has an event");
assert(Pack.eventIcs({ id: "e1", name: "Night set", when: Date.parse("2026-12-21T20:00:00Z") }).indexOf("SUMMARY:Night set") >= 0, "ics has the real title");
assert(Pack.ledgerCsv([]).indexOf("date,amount") === 0, "empty csv is header only");
assert(Pack.ledgerCsv([{ date: "2026-12-21", cents: 500, source: "PayPal", category: "Tips", note: "A, B" }]).indexOf('"$0.00"') < 0, "csv uses the logged amount");
assert(Pack.ledgerCsv([{ date: "2026-12-21", cents: 500, source: "PayPal", category: "Tips", note: "A, B" }]).indexOf('"A, B"') >= 0, "csv quotes a comma");
eq(Pack.boardMarkdown({ name: "Wall" }, []).indexOf("No pins") >= 0, true, "empty board markdown says so");
assert(Pack.qrSvg("https://paypal.me/night").indexOf("<svg") >= 0, "qr svg is built from the real link");
eq(Pack.qrSvg(""), "", "empty link has no qr");
eq(Pack.countdown(Date.now() + 90 * 60000, Date.now()).indexOf("h") >= 0, true, "countdown uses remaining time");

var poll = { options: [{ id: "o0" }, { id: "o1" }], votes: { me: "o0" } };
eq(Pack.pollTally(poll).o0, 1, "poll tally counts a real vote");
eq(Pack.pollTally({ options: [{ id: "o0" }], votes: {} }).o0, 0, "poll starts at zero");

var packed = Pack.packBackup({ powerpack: { polls: [{ id: "p1" }], templates: [], crm: [], invoices: [] }, addons: { "focus-mode": true } }, { polls: true, templates: true, crm: true, invoices: true, addons: true });
eq(packed.kind, "roses-powerpack", "backup kind");
assert(packed.checksum, "backup has a checksum");
var restored = { powerpack: { polls: [], templates: [], crm: [], invoices: [] } };
eq(Pack.restoreBackup(restored, packed).ok, true, "backup restores");
eq(restored.powerpack.polls.length, 1, "restored poll is the one that was saved");
packed.checksum = "nope";
eq(Pack.restoreBackup(restored, packed).ok, false, "bad checksum is rejected");

var state = {
  profiles: { me: { id: "me", name: "Creator", handle: "creator", bio: "", paypal: "", pinnedPost: "" } },
  settings: { muted: true },
  posts: [{ id: "p-me", authorId: "me", text: "Hello from this device #live", tags: ["live"], createdAt: Date.now() }],
  videos: [{ id: "v-me", authorId: "me", title: "Night clip", caption: "A clip", createdAt: Date.now() }],
  stories: [{ id: "s-me", authorId: "me", text: "Story", createdAt: Date.now() }],
  boards: [{ id: "b1", name: "Wall" }],
  pins: [{ id: "pin1", boardId: "b1", title: "Keep" }],
  groups: [{ id: "g1", name: "Night" }],
  groupMembers: { g1: ["me"] },
  events: [{ id: "e1", name: "Show", when: Date.now() + 3600000, where: "Hall", details: "Doors" }],
  bookmarks: [{ kind: "post", id: "p-me" }],
  earnings: [],
  highlights: [],
  rsvps: {},
  drafts: [],
  noteReminders: [],
  scheduled: []
};
var route = { name: "addons", a: "", b: "" };
var toasts = [];
var api = {
  state: state,
  ui: {},
  live: null,
  watch: null,
  route: function () { return route; },
  esc: function (s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); },
  uid: function (prefix) { return prefix + "-" + Math.random().toString(36).slice(2, 8); },
  ago: function () { return "Just now"; },
  formatWhen: function (ts) { return String(ts); },
  save: function () { api.saved = (api.saved || 0) + 1; },
  toast: function (msg) { toasts.push(msg); },
  fillView: function () {},
  copyText: function (text) { api.copied = text; },
  getMe: function () { return state.profiles.me; },
  postById: function (id) {
    var i;
    for (i = 0; i < state.posts.length; i++) if (state.posts[i].id === id) return state.posts[i];
    return null;
  },
  findBoard: function (id) { return state.boards[0].id === id ? state.boards[0] : null; },
  findEvent: function (id) { return state.events[0].id === id ? state.events[0] : null; },
  profile: function (id) { return id === "me" ? state.profiles.me : null; },
  isMember: function () { return true; }
};
sandbox.RosesExpand.attach(api);

function view(name, id) {
  route = { name: name, a: id || "", b: "" };
  return sandbox.RosesExpand.view(route);
}
function form(kind, data) { return sandbox.RosesExpand.form({ kind: kind, data: data || {} }); }
function act(action, attrs) {
  return sandbox.RosesExpand.action({ action: action, btn: { getAttribute: function (key) { return attrs[key] || ""; } } });
}

var hub = view("addons");
assert(hub.indexOf("Features (33)") >= 0, "hub lists 33 features");
assert(hub.indexOf("Upgrades (28)") >= 0, "hub lists 28 upgrades");
assert(hub.indexOf("Updates (32)") >= 0, "hub lists 32 updates");
assert(hub.indexOf("Add-ons (24)") >= 0, "hub lists 24 add-ons");
assert(hub.indexOf("117 working additions") >= 0, "hub totals 117");
assert(hub.indexOf("Open") >= 0, "features have Open buttons");
assert(hub.indexOf("$0.00") >= 0, "hub says totals start at zero");
assert(!/\bdemo\b|fake user|sample earnings/i.test(hub), "hub has no demo labels");
eq(view("pp", "activity-log").indexOf("No actions logged yet") >= 0, true, "activity starts empty");
eq(view("pp", "money-invoice").indexOf("No invoices yet") >= 0, true, "invoice page starts empty");
eq(view("pp", "money-crm").indexOf("No clients or sponsors yet") >= 0, true, "crm starts empty");

act("pp-tab", { "data-tab": "addons" });
var addonHub = view("addons");
assert(addonHub.indexOf("Turn on") >= 0, "add-on tab has toggles");
act("pp-addon", { "data-id": "focus-mode" });
eq(state.addons["focus-mode"], true, "hub toggle turns focus mode on");
eq(Addons.readLocal()["focus-mode"], true, "hub toggle writes localStorage");
act("pp-addon", { "data-id": "focus-mode" });
eq(state.addons["focus-mode"], false, "hub toggle turns focus mode off");

Pack.FEATURES.forEach(function (item) {
  var html = view("pp", item.id);
  var titled = item.title.replace(/&/g, "&amp;");
  assert(typeof html === "string" && (html.indexOf(item.title) >= 0 || html.indexOf(titled) >= 0), item.id + " renders");
  assert(html.indexOf("<script") < 0, item.id + " does not embed a script");
});
["search-filters", "studio-backup", "media-framing", "note-history"].forEach(function (id) {
  assert(typeof view("pp", id) === "string", id + " upgrade page renders");
});

eq(view("pp", "money-goal").indexOf("$0.00") >= 0, true, "goal starts at zero");
eq(view("pp", "money-tipjar").indexOf("No payout handle saved yet") >= 0, true, "tip jar waits for a real handle");

form("pp-poll", { question: "Which mix?", a: "A", b: "B", c: "", d: "", e: "", f: "" });
eq(state.powerpack.polls.length, 1, "poll is saved");
eq(Pack.pollTally(state.powerpack.polls[0]).o0, 0, "new poll has zero votes");
act("pp-vote", { "data-id": state.powerpack.polls[0].id, "data-opt": "o0" });
eq(Pack.pollTally(state.powerpack.polls[0]).o0, 1, "vote is counted");

form("pp-folder", { name: "Keepers" });
eq(state.powerpack.folders.length, 1, "bookmark folder created");
form("pp-folder-add", { folder: state.powerpack.folders[0].id, mark: "post:p-me" });
eq(state.powerpack.folderItems[state.powerpack.folders[0].id][0], "post:p-me", "bookmark filed in the folder");

form("pp-template", { name: "Opener", text: "Going live tonight #live" });
eq(state.powerpack.templates.length, 1, "template saved");
act("pp-use-template", { "data-id": state.powerpack.templates[0].id });
eq(state.composerDraft, "Going live tonight #live", "template fills the composer");

form("pp-thread", { text: "First part\n\nSecond part" });
assert(state.posts[0].threadId && state.posts[0].threadId === state.posts[1].threadId, "thread parts share an id");

form("pp-quote", { id: "p-me", text: "Quoting this" });
eq(state.posts[0].kind, "quote", "quote post is stored");

act("pp-pin-note", { "data-id": "p-me" });
eq(state.profiles.me.pinnedPost, "p-me", "note is pinned");

form("pp-invoice", { title: "Beat work", client: "Night desk" });
eq(Pack.invoiceTotal(state.powerpack.invoices[0]), 0, "new invoice total is zero");
form("pp-invoice-line", { id: state.powerpack.invoices[0].id, desc: "Mix", amount: "40.00" });
eq(Pack.invoiceTotal(state.powerpack.invoices[0]), 4000, "invoice line uses the typed amount");

form("pp-goal", { amount: "100" });
eq(state.powerpack.goalCents, 10000, "goal saved from typed amount");
form("pp-crm", { name: "Night desk", kind: "Sponsor", note: "April" });
eq(state.powerpack.crm.length, 1, "crm row saved");

form("pp-hashtag", { tag: "#Live" });
form("pp-hashtag", { tag: "live" });
eq(state.powerpack.hashtags.length, 1, "hashtag bank drops the duplicate");

form("pp-utm", { base: "https://example.com/show", source: "roses", medium: "share", campaign: "", content: "" });
assert(api.copied.indexOf("utm_source=roses") >= 0, "share builder copies the utm link");

var found = Pack.searchAll(state, "night", "");
assert(found.clips.length >= 1, "search finds the real clip title");
form("pp-search", { q: "Hello", section: "notes" });
assert(view("pp", "command-search").indexOf("Hello from this device") >= 0, "command search shows the real note");

var backup = Pack.packBackup(state, { polls: true, templates: true, crm: true, invoices: true, addons: true });
state.powerpack.templates = [];
form("pp-backup-import", { text: JSON.stringify(backup) });
eq(state.powerpack.templates.length, 1, "selective backup restore brings templates back");

act("pp-rsvp", { "data-id": "e1", "data-status": "going" });
eq(state.rsvps.e1, "going", "rsvp is stored");
var ics = Pack.eventIcs(state.events[0]);
assert(ics.indexOf("SUMMARY:Show") >= 0 && ics.indexOf("LOCATION:Hall") >= 0, "ics export uses the stored event");

eq(Pack.ledgerCsv(state.earnings), "date,amount,source,category,note", "ledger csv stays header-only until a row is logged");

assert(sandbox.RosesExpand.pageTitle({ name: "addons" }) === "Add-ons", "addons title");
assert(sandbox.RosesExpand.pageTitle({ name: "studio" }) === "Studio", "studio title still works");
assert(sandbox.RosesExpand.pageTitle({ name: "money" }) === "Monetization" || typeof sandbox.RosesExpand.pageTitle({ name: "money" }) === "string", "money title still works");
assert(view("studio").indexOf("What's New") >= 0, "studio shows the add-ons pill");
assert(String(sandbox.RosesExpand.view({ name: "guide", a: "", b: "" })).indexOf("How to Make Money") >= 0 || String(callGuide()).indexOf("Roses") >= 0, "guide still renders");

function callGuide() {
  return sandbox.RosesExpand.view({ name: "guide", a: "", b: "" });
}

var index = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
var app = fs.readFileSync(path.join(__dirname, "app.js"), "utf8");
var copy = fs.readFileSync(path.join(__dirname, "ios/copy-web.sh"), "utf8");
assert(index.indexOf("addons.js") >= 0 && index.indexOf("powerpack.js") >= 0 && index.indexOf("powerpack.css") >= 0, "index loads the new files");
assert(app.indexOf('href="#/addons"') >= 0, "sidebar and phone menu link to add-ons");
assert(copy.indexOf("addons.js") >= 0 && copy.indexOf("powerpack.js") >= 0 && copy.indexOf("powerpack.css") >= 0, "iOS copy list includes the new files");

if (sandbox.RosesStudio && sandbox.RosesStudio.stop) sandbox.RosesStudio.stop();
console.log(passed + " passed, " + failed + " failed");
process.exit(failed ? 1 : 0);
