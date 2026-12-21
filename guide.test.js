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

var ui = { guideQ: "", guideFilter: "" };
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
["about", "start", "money", "notes", "stories", "boards", "groups", "people", "clips", "live", "studio", "now", "saving", "tips", "faq"].forEach(function (id) {
  assert(html.indexOf('id="guide-' + id + '"') >= 0, "section " + id);
  assert(html.indexOf('href="#/guide/' + id + '"') >= 0, "jump " + id);
});
assert(html.indexOf("six parts") >= 0, "explains the six parts");
assert(html.indexOf("no Roses account") >= 0, "says there is no account");
assert(html.indexOf("no login") >= 0, "says there is no login");
assert(html.indexOf("every 20 days") >= 0, "says a username can change every 20 days");
assert(html.indexOf("@username") >= 0, "explains the on-device username");
assert(html.indexOf("Quick start") >= 0 && html.indexOf("What's happening?") >= 0, "quick start names the real composer");
assert(html.indexOf("Your story") >= 0 && html.indexOf("New board") >= 0 && html.indexOf("Post a video") >= 0, "quick start covers story, board, and clip");
assert(html.indexOf("X Money") >= 0 && html.indexOf("PayPal") >= 0 && html.indexOf("Venmo") >= 0 && html.indexOf("Chime") >= 0, "names the four support services");
assert(html.indexOf("does not take a share") >= 0, "says Roses does not take a share");
assert(html.indexOf("keep 100%") >= 0, "says the creator keeps 100%");
assert(html.indexOf("does not hold funds") >= 0, "says Roses does not hold funds");
assert(html.indexOf("starts off") >= 0, "says the iOS support switch starts off");
assert(html.indexOf("no in-app purchase") >= 0, "says there are no in-app purchases");
assert(html.indexOf("creator fund") >= 0 && html.indexOf("no creator fund") >= 0, "denies a creator fund");
assert(html.indexOf("does not send a payout") >= 0, "says the Payouts page does not send money");
assert(html.indexOf("not delivered to another device") >= 0, "messages stay on the device");
assert(html.indexOf("Download JSON") >= 0 && html.indexOf("Import JSON") >= 0, "explains the full backup");
assert(html.indexOf("Studio file") >= 0 && html.indexOf("This week") >= 0, "covers Studio review and backup");
assert(html.indexOf("cooldown timestamp") >= 0, "says a Studio file carries the username cooldown");
assert(html.indexOf("same tap") >= 0 && html.indexOf("Roses Live Studio") >= 0, "explains camera permission and Live Studio");
assert(html.indexOf("up to 5 viewers") >= 0, "states the live viewer cap");
assert(html.indexOf("Heart") >= 0 && html.indexOf("Fire") >= 0, "names live reactions");
assert(html.indexOf("TikTok") < 0 && html.indexOf("tiktok") < 0, "guide does not mention TikTok");
assert(!/flower|garden|bloom|petal|botanic/i.test(html), "guide stays off botanical themes");
assert(html.indexOf("your payout") < 0 && html.indexOf("Payout balance") < 0, "guide does not invent a payout balance");
assert(html.indexOf('href="#/feed"') >= 0 && html.indexOf('href="#/home/live"') >= 0 && html.indexOf('href="#/profile/edit"') >= 0, "quick-open links");
assert(html.indexOf("<details") >= 0, "questions use an accordion");
assert(html.indexOf('data-action="guide-filter"') >= 0, "guide can be filtered");
assert(html.indexOf("<details class=\"guide-section") >= 0, "sections can collapse");
assert(sandbox.RosesExpand.navFor({ name: "guide" }) === "", "guide does not pretend to be Profile");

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

sandbox.RosesExpand.action({ action: "guide-filter", btn: { getAttribute: function () { return "live"; } } });
assert(ui.guideFilter === "live", "filter stores the group");
var liveOnly = render("");
assert(liveOnly.indexOf('id="guide-live"') >= 0, "live filter keeps the live section");
assert(liveOnly.indexOf('id="guide-clips"') < 0, "live filter hides clips");
assert(liveOnly.indexOf('id="guide-money"') < 0, "live filter hides money");
assert(liveOnly.indexOf('href="#/guide/live"') >= 0, "live filter keeps the live jump");
assert(liveOnly.indexOf('href="#/guide/clips"') < 0, "live filter hides the clips jump");
sandbox.RosesExpand.action({ action: "guide-filter", btn: { getAttribute: function () { return ""; } } });
assert(ui.guideFilter === "", "all filter clears the group");
var deep = render("money");
assert(deep.indexOf('id="guide-money"') >= 0, "a section link still opens that section");

var now = sandbox.RosesExpand.nowExtra();
assert(now.indexOf('href="#/guide"') >= 0, "Now links to the guide");
assert(now.indexOf('href="#/studio"') >= 0, "Now still links to Studio");

var index = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
var app = fs.readFileSync(path.join(__dirname, "app.js"), "utf8");
var css = fs.readFileSync(path.join(__dirname, "styles.css"), "utf8");
var copy = fs.readFileSync(path.join(__dirname, "ios/copy-web.sh"), "utf8");
assert(index.indexOf("guide.js") >= 0, "index loads the guide");
assert(app.indexOf('href="#/guide"') >= 0, "sidebar and phone menu link to the guide");
assert(app.indexOf("How to use") >= 0, "the link is labeled How to use");
assert(app.indexOf("How it works") >= 0 && app.indexOf("top-help-btn") >= 0, "the top bar has a How it works button");
assert(app.indexOf('aria-label="Go Live"') >= 0, "Go Live keeps an accessible name on a narrow phone");
assert(css.indexOf(".top-help-btn") >= 0 && css.indexOf(".top-help-label") >= 0, "the help button has compact phone styles");
assert(copy.indexOf("guide.js") >= 0, "the iOS copy includes the guide");
assert(app.indexOf('class="top-row"') >= 0, "phone header markup is still the top row");
assert(app.indexOf('href="#/guide">How to use</a>') >= 0, "More still lists How to use");

if (sandbox.RosesStudio && sandbox.RosesStudio.stop) sandbox.RosesStudio.stop();
console.log(passed + " passed, " + failed + " failed");
if (failed) process.exit(1);
