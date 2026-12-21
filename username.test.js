/* Node tests for username.js. Run: node username.test.js */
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

var sandbox = {
  console: console,
  Date: Date,
  Math: Math,
  JSON: JSON,
  Object: Object,
  Array: Array,
  String: String,
  Number: Number,
  isNaN: isNaN
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(__dirname, "username.js"), "utf8"), sandbox, { filename: "username.js" });
vm.runInContext(fs.readFileSync(path.join(__dirname, "studio.js"), "utf8"), sandbox, { filename: "studio.js" });

var U = sandbox.RosesUsername;
var S = sandbox.RosesStudio;
assert(U && U.validate, "username exports");

eq(U.normalize("  @@Night.Owl  "), "night.owl", "normalize trims, drops double at-signs, and lowercases");
eq(U.normalize("@creator"), "creator", "normalize drops a leading at-sign");
assert(U.validate("ab").ok === false, "two characters are rejected");
assert(U.validate("abc").ok === true, "three characters are accepted");
assert(U.validate("a" + new Array(24).join("b")).ok === true, "24 characters are accepted");
assert(U.validate("a" + new Array(25).join("b")).ok === false, "25 characters are rejected");
eq(U.validate("@@Night_Owl").handle, "night_owl", "validation stores the normalized handle");
assert(U.validate("night.owl").ok === true, "dots are allowed");
assert(U.validate("night-owl").ok === true, "hyphens are allowed");
assert(U.validate("night owl").ok === false, "spaces are rejected");
assert(U.validate("  night.owl  ").ok === true, "outer spaces are trimmed");
assert(U.validate(".night").ok === false, "a leading dot is rejected");
assert(U.validate("night.").ok === false, "a trailing dot is rejected");
assert(U.validate("night..owl").ok === false, "double dots are rejected");
assert(U.validate("night--owl").ok === false, "double hyphens are rejected");
assert(U.validate("roses").ok === false, "the house username is reserved");
assert(U.validate("creator").ok === true, "the starter username can be claimed");
assert(U.validate("").error.indexOf("Pick a username") >= 0, "empty username asks for one");

var start = Date.UTC(2026, 0, 1, 12, 0, 0);
var rec = U.emptyRecord("creator");
eq(rec.claimed, false, "a new record is unclaimed");
assert(!U.locked(rec, start), "an unclaimed username is not locked");
eq(U.status(rec, start).claimed, false, "status reports the first claim is still open");

var claimed = U.apply(rec, "@@Night.Owl", start);
eq(claimed.ok, true, "the first username can be claimed immediately");
eq(claimed.claimedNow, true, "the first save is a claim");
eq(claimed.record.handle, "night.owl", "claim stores the normalized username");
eq(claimed.record.claimedAt, start, "claim stores the timestamp");
eq(claimed.record.history[0].handle, "creator", "claim keeps the starter username in history");
assert(U.locked(claimed.record, start + 1000), "a claimed username locks right after save");
eq(U.unlockAt(claimed.record), start + U.COOLDOWN_MS, "unlock is 20 days after the claim");

var during = U.apply(claimed.record, "other.name", start + 5 * 86400000);
eq(during.ok, false, "a change is refused during the 20-day cooldown");
eq(during.record.handle, "night.owl", "a refused change keeps the current username");
assert(during.error.indexOf("locked until") >= 0, "the lock message names the unlock");

var almost = start + U.COOLDOWN_MS - (2 * 86400000 + 5 * 3600000);
var wait = U.status(claimed.record, almost);
eq(wait.locked, true, "status stays locked before 20 days");
eq(wait.days, 2, "remaining days use the cooldown math");
eq(wait.hours, 5, "remaining hours use the cooldown math");
var justClaimed = U.status(claimed.record, start + 1000);
eq(justClaimed.days, 20, "a fresh claim still shows 20 days remaining");
eq(justClaimed.hours, 0, "a fresh claim does not drop an hour immediately");
assert(wait.dateLabel.indexOf("2026") >= 0, "status includes the unlock year");
assert(wait.text.indexOf(wait.dateLabel) >= 0, "lock text includes the exact date");
assert(wait.text.indexOf("2 days and 5 hours") >= 0, "lock text includes days and hours remaining");

var same = U.apply(claimed.record, "night.owl", start + 1000);
eq(same.ok, true, "saving the same username during the lock is allowed");
eq(same.changed, false, "saving the same username does not count as a change");
eq(same.record.changedAt, start, "saving the same username does not reset the cooldown");

var unlockedAt = start + U.COOLDOWN_MS;
assert(!U.locked(claimed.record, unlockedAt), "the username unlocks at 20 days");
eq(U.remainingMs(claimed.record, unlockedAt), 0, "no time remains at the unlock instant");
var changed = U.apply(claimed.record, "stage-name", unlockedAt);
eq(changed.ok, true, "a change is allowed after 20 days");
eq(changed.record.handle, "stage-name", "the new username is stored");
eq(changed.record.history[0].handle, "night.owl", "the previous username is kept in history");
assert(U.locked(changed.record, unlockedAt + 1000), "a later change starts a new 20-day lock");

var packed = U.pack(changed.record, changed.record.handle);
eq(packed.handle, "stage-name", "backup pack keeps the username");
eq(packed.changedAt, unlockedAt, "backup pack keeps the cooldown timestamp");
eq(packed.claimed, true, "backup pack keeps the claimed flag");
var restored = U.restore(packed, "creator");
eq(restored.handle, "stage-name", "restore brings the username back");
eq(restored.changedAt, unlockedAt, "restore brings the cooldown timestamp back");
assert(U.locked(restored, unlockedAt + 86400000), "restore keeps the 20-day lock");

var studioState = {
  phrases: [],
  profiles: { me: { id: "me", name: "Creator", handle: "stage-name" } },
  username: packed
};
var slice = S.slicePack(studioState);
eq(slice.username.handle, "stage-name", "studio file exports the username");
eq(slice.username.changedAt, unlockedAt, "studio file exports the cooldown timestamp");
var imported = S.applySlice({ phrases: [], profiles: { me: { handle: "creator" } }, username: U.emptyRecord("creator") }, slice);
eq(imported.ok, true, "studio file with a username imports");
eq(imported.patch.username.handle, "stage-name", "studio import restores the username");
eq(imported.patch.username.changedAt, unlockedAt, "studio import restores the cooldown timestamp");
var oldFile = S.applySlice(studioState, { studio: 1, phrases: [] });
eq(oldFile.patch.username.handle, "stage-name", "an older studio file leaves the current username in place");

var index = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
var app = fs.readFileSync(path.join(__dirname, "app.js"), "utf8");
var copy = fs.readFileSync(path.join(__dirname, "ios/copy-web.sh"), "utf8");
assert(index.indexOf("username.js") >= 0, "index loads the username module");
assert(copy.indexOf("username.js") >= 0, "the iOS copy includes the username module");
assert(app.indexOf("RosesUsername") >= 0, "the app uses the username module");
assert(app.indexOf("20 days") >= 0 || app.indexOf("every 20 days") >= 0, "profile copy mentions the 20-day wait");

if (sandbox.RosesStudio && sandbox.RosesStudio.stop) sandbox.RosesStudio.stop();
console.log(passed + " passed, " + failed + " failed");
if (failed) process.exit(1);
