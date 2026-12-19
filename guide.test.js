/* Node tests for guide.js. Run: node guide.test.js */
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

var sandbox = {
  console: console,
  setTimeout: setTimeout,
  clearTimeout: clearTimeout,
  Date: Date,
  Math: Math,
  JSON: JSON,
  Object: Object,
  Array: Array,
  String: String
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(__dirname, "studio.js"), "utf8"), sandbox, { filename: "studio.js" });
vm.runInContext(fs.readFileSync(path.join(__dirname, "guide.js"), "utf8"), sandbox, { filename: "guide.js" });

var ui = { guideQ: "" };
var route = { name: "guide", a: "", b: "" };
var api = {
  ui: ui,
  route: function () { return route; },
  esc: function (s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  },
  fillView: function () { api.filled = true; },
  state: { noteReminders: [], preflight: [] }
};
sandbox.RosesExpand.attach(api);

function render(section, query) {
  route = { name: "guide", a: section || "", b: "" };
  ui.guideQ = query || "";
  return sandbox.RosesExpand.view(route);
}

var html = render("");
assert(html.indexOf("About &amp; How to Use Roses") >= 0, "guide title");
assert(html.indexOf("How to Make Money on Roses") >= 0, "money section is titled plainly");
assert(html.indexOf('href="#/ledger"') >= 0 && html.indexOf("$0.00") >= 0, "guide points at the ledger and the empty total");
assert(html.indexOf("id=\"guide-money\"") >= 0, "money section has an anchor");
["about", "money", "notes", "stories", "boards", "groups", "clips", "live", "now", "saving", "tips", "faq"].forEach(function (id) {
  assert(html.indexOf('id="guide-' + id + '"') >= 0, "section " + id);
  assert(html.indexOf('href="#/guide/' + id + '"') >= 0, "jump " + id);
});
assert(html.indexOf("six parts") >= 0, "explains the six parts");
assert(html.indexOf("no Roses account") >= 0, "says there is no account");
assert(html.indexOf("X Money") >= 0 && html.indexOf("PayPal") >= 0 && html.indexOf("Venmo") >= 0 && html.indexOf("Chime") >= 0, "names the four support services");
assert(html.indexOf("does not take a share") >= 0, "says Roses does not take a share");
assert(html.indexOf("starts off") >= 0, "says the iOS support switch starts off");
assert(html.indexOf("no in-app purchases") >= 0, "says there are no in-app purchases");
assert(html.indexOf("creator fund") >= 0 && html.indexOf("no creator fund") >= 0, "denies a creator fund");
assert(html.indexOf("not delivered to another device") >= 0, "messages stay on the device");
assert(html.indexOf("TikTok") < 0 && html.indexOf("tiktok") < 0, "guide does not mention TikTok");
assert(!/flower|garden|bloom|petal|botanic/i.test(html), "guide stays off botanical themes");
assert(html.indexOf("no payout screen") >= 0, "guide says there is no payout screen");
assert(html.indexOf("your payout") < 0 && html.indexOf("Payout balance") < 0, "guide does not invent a payout balance");
assert(html.indexOf('href="#/feed"') >= 0 && html.indexOf('href="#/home/live"') >= 0 && html.indexOf('href="#/profile/edit"') >= 0, "quick-open links");
assert(html.indexOf("<details") >= 0, "questions use an accordion");

var money = render("money");
assert(money.indexOf('id="guide-money"') >= 0, "money route still renders the guide");
assert(sandbox.RosesExpand.pageTitle({ name: "guide" }) === "How to use", "page title");
assert(sandbox.RosesExpand.pageTitle({ name: "studio" }) === "Studio", "studio title still works");
assert(sandbox.RosesExpand.view({ name: "studio", a: "", b: "" }).indexOf("Thread drafts") >= 0, "studio view still works");

sandbox.RosesExpand.form({ kind: "guide-find", data: { q: "Cashtag" } });
assert(ui.guideQ === "Cashtag", "search stores the query");
var filtered = render("", "Cashtag");
assert(filtered.indexOf('id="guide-money"') >= 0, "search keeps the money section");
assert(filtered.indexOf('id="guide-clips"') < 0, "search hides a section that does not match");
var miss = render("", "zzzz-no-match");
assert(miss.indexOf("No section matches") >= 0, "empty search says so");
sandbox.RosesExpand.action({ action: "guide-clear" });
assert(ui.guideQ === "", "clear removes the query");

var now = sandbox.RosesExpand.nowExtra();
assert(now.indexOf('href="#/guide"') >= 0, "Now links to the guide");
assert(now.indexOf('href="#/studio"') >= 0, "Now still links to Studio");

var index = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
var app = fs.readFileSync(path.join(__dirname, "app.js"), "utf8");
var copy = fs.readFileSync(path.join(__dirname, "ios/copy-web.sh"), "utf8");
assert(index.indexOf("guide.js") >= 0, "index loads the guide");
assert(app.indexOf('href="#/guide"') >= 0, "sidebar and phone menu link to the guide");
assert(app.indexOf("How to use") >= 0, "the link is labeled How to use");
assert(copy.indexOf("guide.js") >= 0, "the iOS copy includes the guide");
assert(app.indexOf('class="top-row"') >= 0, "phone header markup is still the top row");

if (sandbox.RosesStudio && sandbox.RosesStudio.stop) sandbox.RosesStudio.stop();
console.log(passed + " passed, " + failed + " failed");
if (failed) process.exit(1);
