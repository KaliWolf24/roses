/* Node tests for studio.js. Run: node studio.test.js */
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
  Error: Error
};
sandbox.window = sandbox;
sandbox.globalThis = sandbox;
sandbox.location = { hash: "" };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(__dirname, "studio.js"), "utf8"), sandbox, { filename: "studio.js" });
var S = sandbox.RosesStudio;
assert(S && S.splitParts, "studio exports");

eq(S.splitParts("one\n\ntwo"), ["one", "two"], "split on a blank line");
eq(S.splitParts("  "), [], "blank text has no parts");
var long = new Array(600).join("a") + " " + new Array(600).join("b");
var parts = S.splitParts(long);
assert(parts.length >= 2 && parts[0].length <= 500 && parts.join("").indexOf("a") >= 0, "long text is cut into parts");
eq(S.splitParts("only"), ["only"], "one paragraph stays one part");

var ids = 0;
function makeId(prefix) { ids++; return prefix + "-" + ids; }
var thread = S.buildThreadPosts(["  Hello  ", "", "Next"], 1000, makeId, function (text) {
  var tags = [];
  String(text).replace(/#([A-Za-z0-9_]+)/g, function (_, tag) { tags.push(tag.toLowerCase()); });
  return tags;
});
eq(thread.length, 2, "empty parts are dropped");
eq(thread[0].threadId, thread[1].threadId, "parts share a thread id");
assert(thread[0].createdAt < thread[1].createdAt, "the first part is the earliest");
eq(thread[0].text, "Hello", "text is trimmed");
eq(S.buildThreadPosts(["", "  "], 1, makeId).length, 0, "no text does not post");

var source = [{ id: "a", at: 10, fired: false }];
var fired = S.fireReminders(source, 10);
eq(fired.due.length, 1, "a due reminder fires");
eq(source[0].fired, false, "firing does not change the original");
eq(fired.reminders[0].fired, true, "the copy is marked fired");
eq(S.fireReminders(fired.reminders, 99).due.length, 0, "a fired reminder does not fire again");
eq(S.fireReminders([{ id: "b", at: 50, fired: false }], 49).due.length, 0, "a future reminder waits");

var phrases = [];
var added = S.phraseAdd(phrases, "  Go Live  ", makeId);
eq(added.added, "Go Live", "phrase keeps the words you typed");
eq(S.phraseAdd(added.phrases, "go live", makeId).error, "That phrase is already listed.", "phrase match ignores case");
eq(S.phraseHit("please go live now", added.phrases), "go live", "phrase matches inside text");
added.phrases[0].off = true;
eq(S.phraseHit("go live", added.phrases), "", "an off phrase does not match");
eq(S.phraseAdd([], "   ", makeId).error, "Write a phrase.", "empty phrase is rejected");

var quiet = { on: true, start: 22, end: 7 };
assert(S.quietOn(quiet, new Date(2026, 0, 1, 23, 0)), "quiet hours cross midnight");
assert(S.quietOn(quiet, new Date(2026, 0, 1, 6, 30)), "early morning is inside");
assert(!S.quietOn(quiet, new Date(2026, 0, 1, 12, 0)), "noon is outside");
assert(!S.quietOn({ on: true, start: 9, end: 9 }, new Date(2026, 0, 1, 9, 0)), "equal hours do nothing");
assert(!S.quietOn({ on: false, start: 0, end: 23 }, new Date()), "off means not quiet");
assert(S.quietHides({ authorId: "roses" }, quiet, new Date(2026, 0, 1, 23, 0), "me"), "other notes hide");
assert(!S.quietHides({ authorId: "me" }, quiet, new Date(2026, 0, 1, 23, 0), "me"), "your notes stay");
eq(S.hourClamp("24", 3), 23, "hours cap at 23");
eq(S.hourClamp("nope", 4), 4, "bad hours use the fallback");

assert(S.mentionsHandle("hi @creator there", "creator"), "mention matches");
assert(!S.mentionsHandle("hi @creatorthere", "creator"), "mention needs a boundary");
assert(S.mentionsHandle("@Creator", "creator"), "mention ignores case");
assert(!S.mentionsHandle("email me", "creator"), "plain text is not a mention");

eq(S.safeUrl("example.com/a"), "https://example.com/a", "a bare host gets https");
eq(S.safeUrl("javascript:alert(1)"), "", "a script url is rejected");
eq(S.safeUrl("https://example.com/a b"), "", "spaces are rejected");

var diff = S.comparePins(
  [{ kind: "video", refId: "v1" }, { kind: "post", refId: "p1" }],
  [{ kind: "video", refId: "v1" }, { kind: "post", refId: "p2" }]
);
eq(diff.both.length, 1, "shared pins");
eq(diff.onlyLeft.length, 1, "left only");
eq(diff.onlyRight[0].refId, "p2", "right only");
eq(S.pinMarkCycle(""), "want", "first mark is want");
eq(S.pinMarkCycle("want"), "have", "want becomes have");
eq(S.pinMarkCycle("have"), "", "have clears");

var swapped = S.swapOrder([{ id: "a", order: 2 }, { id: "b", order: 1 }], "b", -1);
assert(swapped && swapped.a === "b" && swapped.b === "a", "swap moves toward the top");
eq(S.swapOrder([{ id: "a", order: 1 }], "a", -1), null, "the top cannot move up");

eq(S.vttStamp(65.25), "00:01:05.250", "vtt stamp");
var vtt = S.vttDocument([{ at: 0, text: "Hello" }, { at: 0.5, text: "There" }], 10);
assert(vtt.indexOf("WEBVTT") === 0, "vtt header");
assert(vtt.indexOf("00:00:00.000 --> 00:00:05.000") >= 0, "first cue uses the next line");
assert(vtt.indexOf("Hello") >= 0 && vtt.indexOf("There") >= 0, "cue text");
assert(S.vttDocument([], 12).indexOf("NOTE") >= 0, "empty transcript explains itself");

var segs = [{ name: "Intro", seconds: 10 }, { name: "Chat", seconds: 5 }];
var fresh = S.showSnapshot(segs, { running: false, index: 0, left: null }, 1000);
eq(fresh.name, "Intro", "a new clock shows the first segment");
eq(fresh.left, 10, "a new clock uses the full length");
var running = S.showSnapshot(segs, { running: true, index: 0, startedAt: 0, left: 10 }, 12000);
eq(running.name, "Chat", "the clock moves into the next segment");
eq(running.left, 3, "remaining time carries over");
var done = S.showSnapshot(segs, { running: true, index: 0, startedAt: 0, left: 10 }, 20000);
assert(done.done, "the clock finishes after the last segment");
var paused = S.pauseRun(segs, { running: true, index: 0, startedAt: 0, left: 10 }, 4000);
eq(paused.running, false, "pause stops");
eq(paused.left, 6, "pause keeps the time left");
var again = S.resumeRun(segs, paused, 9000);
eq(again.running, true, "resume runs");
eq(again.startedAt, 9000, "resume starts from now");
eq(S.resetRun(segs).left, 10, "reset restores the first segment");

var history = [
  { id: "v1", at: new Date(2026, 5, 2, 1, 0).getTime(), progress: 0.2 },
  { id: "v1", at: new Date(2026, 5, 2, 2, 0).getTime(), progress: 0.4 },
  { id: "v2", at: new Date(2026, 5, 2, 3, 0).getTime(), progress: 0.99 },
  { id: "v3", at: new Date(2026, 5, 1, 3, 0).getTime(), progress: 0.99 }
];
var goal = S.goalProgress(history, new Date(2026, 5, 2, 12, 0).getTime(), 3);
eq(goal.count, 2, "today counts each clip once");
eq(goal.left, 1, "goal left");
eq(goal.met, false, "goal is not met");
eq(S.finishedIds(history).join(","), "v2,v3", "finished clips are the ones at the end");
eq(S.ratedIds({ a: 5, b: 3, c: 4 }).join(","), "a,c", "high scores sort first");
eq(S.speedValue("1.5"), 1.5, "saved speeds are the ones the player uses");
eq(S.speedValue(3), 1, "other speeds fall back to 1");
eq(S.groupSounds({ v1: "Night", v2: "night", v3: "" }).length, 1, "sound names group without case");
eq(S.groupSounds({ v1: "Night", v2: "night" })[0].ids.length, 2, "same sound keeps both clips");

var hits = S.searchTranscripts([{ id: "t", title: "Room", lines: [{ text: "Hello chat", name: "Ada", at: 5 }] }], "chat");
eq(hits.length, 1, "saved chat search finds a line");
eq(S.searchTranscripts([{ lines: [{ text: "Hello" }] }], "zzz").length, 0, "a miss stays empty");

var moved = S.moveItem(["a", "b", "c"], 0, 1);
eq(moved.join(""), "bac", "move swaps neighbors");
eq(S.moveItem(["a"], 0, -1).join(""), "a", "move ignores the edge");

var week = S.reviewCounts({
  posts: [
    { authorId: "me", text: "Note", createdAt: 1000 },
    { authorId: "me", replyTo: "p", text: "Reply", createdAt: 1000 },
    { authorId: "me", groupId: "g", text: "Group", createdAt: 1000 },
    { authorId: "roses", text: "Other", createdAt: 1000 }
  ],
  videos: [{ authorId: "me", title: "Clip", createdAt: 1000 }],
  stories: [{ authorId: "me", text: "Story", createdAt: 1000 }],
  pins: [{ createdAt: 1000, kind: "post", refId: "p" }],
  events: [{ createdBy: "me", name: "Event", createdAt: 1000 }],
  savedLives: [{ title: "Live", endedAt: 1000 }],
  messages: { ada: { lines: [{ at: 1000 }, { at: 1000 - 8 * 24 * 3600 * 1000 }] } },
  noteReminders: [{ fired: true, firedAt: 1000, postId: "p" }]
}, 1000 + 1000);
eq(week.notes.length, 1, "week notes");
eq(week.replies.length, 1, "week replies");
eq(week.groupNotes.length, 1, "week group notes");
eq(week.clips.length, 1, "week clips");
eq(week.messages, 1, "week messages");
eq(week.reminders.length, 1, "week reminders");

var due = S.dueStories(
  [{ id: "s1", draftId: "d1", at: 5 }, { id: "s2", draftId: "missing", at: 5 }, { id: "s3", draftId: "d2", at: 50 }],
  [{ id: "d1", text: "Hi" }],
  10
);
eq(due.due.length, 1, "a due draft is ready");
eq(due.keep.length, 1, "a future draft stays scheduled");
eq(due.due[0].draft.text, "Hi", "the draft text is kept");

var merged = S.applySlice({ phrases: [{ id: "p1", text: "one" }] }, { studio: 1, phrases: [{ id: "p1", text: "one" }, { id: "p2", text: "two" }, "nope"] });
eq(merged.ok, true, "a studio file imports");
eq(merged.patch.phrases.length, 2, "import adds the new phrase and skips the duplicate");
eq(S.applySlice({}, { studio: 2 }).error, "That file is not a Roses studio file.", "other files are refused");
eq(S.applySlice({}, "{").error, "That text is not a studio file.", "broken text is refused");
var messy = S.applySlice({ phrases: [] }, { studio: 1, phrases: "nope", noteChecks: { a: [{ id: "c", text: "x" }] } });
eq(messy.ok, true, "a bad list does not throw");
eq(messy.patch.phrases.length, 0, "a bad list is ignored");
eq(messy.patch.noteChecks.a.length, 1, "a new checklist map is added");

var exp = S.noteExport([{ authorId: "me", text: "Alpha", createdAt: 2 }, { authorId: "me", replyTo: "x", text: "skip", createdAt: 3 }, { authorId: "roses", text: "no", createdAt: 1 }], "me");
assert(exp.indexOf("Alpha") >= 0 && exp.indexOf("skip") < 0 && exp.indexOf("\nno\n") < 0, "export keeps your notes");
eq(S.checklistProgress([{ done: true }, { done: false }]).done, 1, "checklist progress");
eq(S.tagsInText("Hi #Roses and #roses #live").join(","), "roses,live", "tags are unique and lower case");

function makeApi(extra) {
  var state = {
    posts: [],
    videos: [],
    stories: [],
    storyDrafts: [],
    archivedStories: [],
    highlights: [],
    seenStories: [],
    boards: [],
    pins: [],
    groups: [],
    groupMembers: {},
    events: [],
    friendIds: [],
    notices: [],
    playlists: [],
    messages: {},
    savedLives: [],
    profiles: { me: { id: "me", name: "Creator", handle: "creator" } },
    settings: {},
    history: [],
    transcripts: [],
    clipLines: {}
  };
  if (extra) {
    Object.keys(extra).forEach(function (key) { state[key] = extra[key]; });
  }
  var toasts = [];
  var api = {
    state: state,
    ui: {},
    live: null,
    watch: null,
    toasts: toasts,
    saved: 0,
    esc: function (s) {
      return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    },
    uid: function (prefix) { return makeId(prefix); },
    ago: function () { return "Just now"; },
    formatWhen: function (ts) { return String(ts); },
    formatDuration: function (ms) { return Math.round(ms / 1000) + "s"; },
    save: function () { api.saved++; },
    toast: function (msg) { toasts.push(msg); },
    fillView: function () { api.filled = (api.route ? api.route() : { name: "" }); },
    openModal: function (html) { api.modal = html; },
    closeModal: function () { api.modal = ""; },
    modalWrap: function (title, body) { return "<div>" + title + body + "</div>"; },
    pushChat: function (item) { api.chat = item; return true; },
    watchedFraction: function (id) {
      var i;
      for (i = 0; i < state.history.length; i++) if (state.history[i].id === id) return state.history[i].progress || 0;
      return 0;
    },
    parseTags: function (text) { return S.tagsInText(text); },
    postById: function (id) {
      var i;
      for (i = 0; i < state.posts.length; i++) if (state.posts[i].id === id) return state.posts[i];
      return null;
    },
    videoById: function (id) {
      var i;
      for (i = 0; i < state.videos.length; i++) if (state.videos[i].id === id) return state.videos[i];
      return null;
    },
    findBoard: function (id) {
      var i;
      for (i = 0; i < state.boards.length; i++) if (state.boards[i].id === id) return state.boards[i];
      return null;
    },
    findGroup: function (id) {
      var i;
      for (i = 0; i < state.groups.length; i++) if (state.groups[i].id === id) return state.groups[i];
      return null;
    },
    findEvent: function (id) {
      var i;
      for (i = 0; i < state.events.length; i++) if (state.events[i].id === id) return state.events[i];
      return null;
    },
    profile: function (id) { return state.profiles[id] || null; },
    getMe: function () { return state.profiles.me; },
    isMember: function (id) { return ((state.groupMembers || {})[id] || []).indexOf("me") >= 0; },
    route: function () { return api._route || { name: "studio", a: "", b: "" }; }
  };
  return api;
}
function btn(attrs) {
  return { getAttribute: function (name) { return attrs[name] == null ? "" : String(attrs[name]); } };
}
function boot(extra) {
  var api = makeApi(extra);
  sandbox.RosesExpand.attach(api);
  return api;
}
function view(api, name, id) {
  api._route = { name: name, a: id || "", b: "" };
  return sandbox.RosesExpand.view(api._route);
}
function act(api, action, attrs) {
  return sandbox.RosesExpand.action({ action: action, btn: btn(attrs || {}) });
}
function form(api, kind, data) {
  return sandbox.RosesExpand.form({ kind: kind, data: data || {} });
}

var api = boot();
Object.keys(S.TITLES).forEach(function (name) {
  var html = view(api, name);
  assert(typeof html === "string" && html.indexOf("Studio") >= 0, name + " renders");
  assert(html.indexOf("<script") < 0, name + " does not embed a script");
});
eq(sandbox.RosesExpand.pageTitle({ name: "threads" }), "Thread drafts", "page title");
eq(sandbox.RosesExpand.navFor({ name: "show" }), "profile", "studio pages use the profile tab");
eq(sandbox.RosesExpand.pageTitle({ name: "home" }), null, "home is not a studio page");

form(api, "thread-create", { name: "Launch" });
assert(api.state.threadDrafts.length === 1, "thread draft is created");
var draftId = api.state.threadDrafts[0].id;
assert(sandbox.location.hash.indexOf(draftId) >= 0, "new draft opens");
form(api, "part-add", { draft: draftId, text: "First #roses" });
form(api, "part-add", { draft: draftId, text: "Second" });
eq(api.state.threadDrafts[0].parts.length, 2, "parts are added");
act(api, "part-move", { "data-id": draftId, "data-index": "1", "data-dir": "-1" });
eq(api.state.threadDrafts[0].parts[0], "Second", "part moves up");
sandbox.location.hash = "";
act(api, "thread-post", { "data-id": draftId });
eq(api.state.posts.length, 2, "posting writes both notes");
eq(api.state.posts[0].threadId, api.state.posts[1].threadId, "posted notes share a thread");
eq(api.state.threadDrafts.length, 0, "the draft is removed after posting");
assert(api.state.posts.some(function (p) { return (p.tags || []).indexOf("roses") >= 0; }), "posted thread keeps tags");

api.state.posts.unshift({ id: "mine", authorId: "me", text: "Alpha\n\nBeta line", createdAt: 1 });
act(api, "split-thread", { "data-id": "mine" });
eq(api.state.threadDrafts[0].parts.length, 2, "split uses the blank line");

form(api, "phrase", { text: "secret" });
api.state.posts.push({ id: "hid", authorId: "roses", text: "a secret note", createdAt: 2 });
api.state.videos.push({ id: "hv", authorId: "roses", title: "secret clip", caption: "", createdAt: 2 });
api._route = { name: "feed", a: "", b: "" };
assert(sandbox.RosesExpand.keepPost(api.postById("hid")) === false, "phrase hides the note");
api._route = { name: "p", a: "hid", b: "" };
assert(sandbox.RosesExpand.keepPost(api.postById("hid")) === true, "the open note stays available");
api._route = { name: "home", a: "", b: "" };
assert(sandbox.RosesExpand.keepVideo(api.videoById("hv")) === false, "phrase hides the clip");
api._route = { name: "v", a: "hv", b: "" };
assert(sandbox.RosesExpand.keepVideo(api.videoById("hv")) === true, "the open clip stays available");
act(api, "phrase-toggle", { "data-id": api.state.phrases[0].id });
api._route = { name: "feed", a: "", b: "" };
assert(sandbox.RosesExpand.keepPost(api.postById("hid")) === true, "turning a phrase off shows the note");

form(api, "quiet", { on: "1", start: "22", end: "7" });
var realDate = Date;
sandbox.Date = function () { return new realDate(2026, 0, 1, 23, 0); };
sandbox.Date.now = realDate.now;
api._route = { name: "feed", a: "", b: "" };
assert(sandbox.RosesExpand.keepPost({ id: "other", authorId: "roses", text: "hello" }) === false, "quiet hours hide other notes");
assert(sandbox.RosesExpand.keepPost({ id: "own", authorId: "me", text: "hello" }) === true, "quiet hours keep your notes");
sandbox.Date = realDate;

form(api, "remind", { post: "mine", minutes: "1" });
var reminder = api.state.noteReminders[0];
sandbox.RosesExpand.attach(api);
var ticked = S.tick(reminder.at + 1);
eq(ticked.reminders, 1, "tick fires the reminder");
eq(api.state.notices[0].href, "#/p/mine", "the notice points at the note");
eq(S.tick(reminder.at + 5).reminders, 0, "tick does not fire it twice");

api.state.storyDrafts.push({ id: "sd", text: "Tonight", prompt: "Ask", bg: "crimson" });
form(api, "story-when", { draft: "sd", minutes: "1" });
S.tick(Date.now() + 2 * 60000);
assert(api.state.stories.some(function (s) { return s.text === "Tonight" && s.prompt === "Ask"; }), "a scheduled story is added");
eq(api.state.storyDrafts.length, 0, "the draft leaves the queue");
eq(api.state.storySchedule.length, 0, "the schedule is cleared");

form(api, "album", { name: "Sets" });
var albumId = api.state.storyAlbums[0].id;
api.state.archivedStories.push({ id: "arch", authorId: "me", text: "Kept" });
form(api, "album-add", { album: albumId, story: "arch" });
eq(api.state.storyAlbums[0].storyIds[0], "arch", "album stores the story");
form(api, "overlay", { story: "arch", text: "Lower line" });
form(api, "story-link", { story: "arch", url: "example.com/live" });
var chrome = sandbox.RosesExpand.storyChrome({ id: "arch", text: "Kept" });
assert(chrome.indexOf("Lower line") >= 0 && chrome.indexOf("https://example.com/live") >= 0, "story shows the line and link");
form(api, "story-link", { story: "arch", url: "javascript:alert(1)" });
assert(api.toasts[api.toasts.length - 1].indexOf("http") >= 0, "a bad link is refused");

form(api, "idea", { text: "A board idea #live" });
var ideaId = api.state.ideas[0].id;
api.state.boards.push({ id: "b1", name: "One" }, { id: "b2", name: "Two" });
form(api, "idea-note", { idea: ideaId, board: "b1" });
eq(api.state.posts[0].text, "A board idea #live", "an idea becomes a note");
eq(api.state.pins[0].boardId, "b1", "the note is pinned");
eq(api.state.ideas.length, 0, "the idea is removed");
api.state.pins.push({ id: "pin-a", boardId: "b1", kind: "post", refId: api.state.posts[0].id, order: 2 });
api.state.pins.push({ id: "pin-b", boardId: "b2", kind: "video", refId: "nope", order: 1 });
form(api, "compare", { a: "b1", b: "b2" });
var compared = view(api, "compare");
assert(compared.indexOf("Only One") >= 0 && compared.indexOf("Only Two") >= 0, "compare names both boards");
form(api, "board-tag", { board: "b1", tag: "Live!" });
eq(api.state.boardTags.b1[0], "live", "board tag is normalized");
act(api, "pin-mark", { "data-id": "pin-a" });
eq(api.state.pinMarks["pin-a"], "want", "pin mark starts at want");
act(api, "pin-mark", { "data-id": "pin-a" });
eq(api.state.pinMarks["pin-a"], "have", "pin mark moves to have");

api.state.groups.push({ id: "g1", name: "Night" });
api.state.groupMembers.g1 = ["me", "ada"];
api.state.profiles.ada = { id: "ada", name: "Ada", handle: "ada" };
form(api, "role", { group: "g1", person: "ada", label: "Helper" });
eq(api.state.roles.g1.ada, "Helper", "role is a label");
form(api, "unit", { group: "g1", name: "Desk" });
var unitId = api.state.units.g1[0].id;
form(api, "unit-member", { group: "g1", unit: unitId, person: "ada" });
eq(api.state.units.g1[0].memberIds[0], "ada", "unit keeps a stored member");
form(api, "unit-member", { group: "g1", unit: unitId, person: "stranger" });
assert(api.toasts[api.toasts.length - 1].indexOf("not stored") >= 0, "a unit refuses someone outside the group");
form(api, "minute", { group: "g1", title: "Monday", text: "Opened with a clip." });
eq(api.state.minutes.g1[0].title, "Monday", "minutes are saved");
form(api, "welcome", { group: "g1", text: "Grab a headset." });
assert(sandbox.RosesExpand.groupTop({ id: "g1", name: "Night" }).indexOf("Grab a headset.") >= 0, "welcome shows on the group");
api.state.events.push({ id: "e1", name: "Q&A", groupId: "g1", createdBy: "me", createdAt: 1 });
act(api, "roll-toggle", { "data-event": "e1", "data-id": "ada" });
eq(api.state.rolls.e1.ada, true, "roll checks a stored member");

form(api, "clipdraft", { title: "Night take", caption: "A look #live", alt: "Stage", clip: "beats" });
var clipDraft = api.state.clipDrafts[0].id;
act(api, "clipdraft-post", { "data-id": clipDraft });
eq(api.state.videos[0].title, "Night take", "a clip draft posts a drawn clip");
eq(api.state.videos[0].clip, "beats", "the look is kept");
eq(api.state.videos[0].kind, "clip", "it is a page-drawn clip");
form(api, "sound", { video: api.state.videos[0].id, label: "Night bed" });
eq(api.state.sounds[api.state.videos[0].id], "Night bed", "sound name is saved");
form(api, "rating", { video: api.state.videos[0].id, score: "5" });
act(api, "rated-playlist", {});
eq(api.state.playlists[0].name, "Clips I rated", "rated clips get a playlist");
eq(api.state.playlists[0].videoIds.length, 1, "the playlist has the scored clip");
form(api, "goal", { count: "2", hide: "1" });
eq(api.state.settings.watchGoal, 2, "watch goal is saved");
eq(api.state.settings.hideFinished, true, "hide finished is saved");
api.state.history.push({ id: api.state.videos[0].id, at: Date.now(), progress: 0.99 });
api._route = { name: "home", a: "", b: "" };
assert(sandbox.RosesExpand.keepVideo(api.state.videos[0]) === false, "finished clips leave For You when asked");

form(api, "preflight", { text: "Title written" });
act(api, "preflight-toggle", { "data-id": api.state.preflight[0].id });
eq(api.state.preflight[0].done, true, "preflight can be checked");
form(api, "scene", { name: "Desk", note: "Look at the chat" });
act(api, "scene-use", { "data-id": api.state.scenes[0].id });
api.live = { title: "Room", startedAt: Date.now() - 5000 };
var tools = sandbox.RosesExpand.liveTools();
assert(tools.indexOf("Show clock") >= 0 && tools.indexOf("Desk") >= 0, "live tools show the clock and the scene");
form(api, "guest", { name: "Sam", note: "Opener" });
eq(api.state.guests[0].in, false, "a guest starts unchecked");
act(api, "guest-toggle", { "data-id": api.state.guests[0].id });
eq(api.state.guests[0].in, true, "a guest can be marked in");
form(api, "segment", { name: "Intro", seconds: "30" });
act(api, "show-start", {});
eq(api.state.showRun.running, true, "show clock starts");
act(api, "show-pause", {});
eq(api.state.showRun.running, false, "show clock pauses");
form(api, "line", { text: "Welcome in" });
act(api, "line-send", { "data-id": api.state.canned[0].id });
eq(api.chat.text, "Welcome in", "an open room receives the line");
api.live = null;
api.watch = null;
act(api, "line-send", { "data-id": api.state.canned[0].id });
assert(api.toasts[api.toasts.length - 1].indexOf("stays on this device") >= 0, "a line is not sent without a room");
form(api, "mark", { text: "Switch camera" });
eq(api.state.liveMarks[0].text, "Switch camera", "a mark is stored");
form(api, "endcard", { text: "Thanks for watching" });
api.state.transcripts.unshift({ id: "tr", title: "Room", lines: [] });
sandbox.RosesExpand.liveEnded({ title: "Room", startedAt: Date.now() - 10000 });
eq(api.state.transcripts[0].endCard, "Thanks for watching", "the end card is stored with the transcript");

form(api, "note-check", { post: "mine", text: "Read it back" });
var extra = sandbox.RosesExpand.postExtra(api.postById("mine"));
assert(extra.indexOf("Checklist 0/1") >= 0, "a note shows its checklist");
var studio = view(api, "studio");
assert(studio.indexOf("Thread drafts") >= 0 && studio.indexOf("Show clock") >= 0 && studio.indexOf("This device") >= 0, "studio lists the six areas");
assert(studio.indexOf("flower") < 0 && studio.indexOf("garden") < 0, "studio copy stays off botanical themes");

var packed = JSON.stringify(S.slicePack(api.state));
var other = boot();
form(other, "slice-import", { text: packed });
assert(other.state.phrases.length >= 1, "import adds phrases that were not there");
assert(other.state.welcomes.g1 === "Grab a headset.", "import adds welcome text");
form(other, "slice-import", { text: packed });
eq(other.state.phrases.length, 1, "importing twice does not duplicate");

var seen = view(api, "seen");
assert(seen.indexOf("does not store the time") >= 0, "seen stories do not invent a time");
var guests = view(api, "guests");
assert(guests.indexOf("not the people connected") >= 0, "guest list does not pretend to be the room");
var review = view(api, "review");
assert(review.indexOf("stored here") >= 0 || review.indexOf("stored on this device") >= 0, "the week page says where the counts come from");

sandbox.RosesExpand.attach(api);
eq(S.dayKey(new Date(2026, 0, 5, 15, 0).getTime()), "2026-01-05", "day key uses the local date");
var stats = S.chatStats([{ name: "Ada", text: "Hi" }, { name: "Ada", text: "Again" }, { name: "", text: "Yo" }]);
eq(stats.lines, 3, "chat stats count lines");
eq(stats.people[0].name, "Ada", "the person with more lines is first");
eq(stats.people[0].count, 2, "Ada has two lines");
var watch = S.watchHits(
  [{ id: "w1", word: "Raid", since: 100 }],
  [{ id: "p1", authorId: "ada", text: "raid tonight", createdAt: 150 }, { id: "p2", authorId: "me", text: "raid", createdAt: 150 }, { id: "p3", authorId: "ada", text: "raid", createdAt: 50 }],
  {}
);
eq(watch.hits.length, 1, "a word watch finds a newer note from someone else");
eq(watch.hits[0].post.id, "p1", "the matching note is returned");
eq(S.watchHits([{ id: "w1", word: "Raid", since: 100 }], watch.hits.map(function (h) { return h.post; }), watch.seen).hits.length, 0, "a seen note is not reported twice");
var found = S.studioHits({ ideas: [{ id: "i", text: "Headset check" }], canned: [], guests: [] }, "headset");
eq(found.length, 1, "studio search finds an idea");
eq(S.rollSummary({ ada: true }, ["ada", "me"]).here, 1, "roll summary counts checked people");

form(api, "journal", { day: "2026-12-19", text: "Shipped a clip." });
eq(api.state.journal[0].text, "Shipped a clip.", "a daily note is saved");
form(api, "journal", { day: "2026-12-19", text: "Shipped two clips." });
eq(api.state.journal.length, 1, "the same day replaces the note");
form(api, "watch", { word: "Raid" });
api.state.posts.push({ id: "raid", authorId: "ada", text: "Raid queue is open", createdAt: Date.now() + 1000 });
var watchedNow = S.tick(Date.now() + 2000);
eq(watchedNow.watches, 1, "tick writes a word watch to Inbox");
assert(api.state.notices.some(function (n) { return n.href === "#/p/raid"; }), "the notice opens the note");
api.state.groupMembers.g1 = ["me"];
form(api, "announcement", { group: "g1", text: "Stream at 8", share: "1" });
assert(api.state.posts.some(function (p) { return p.announcement && p.shareToFeed && p.text === "Stream at 8"; }), "an announcement is a group note");
api.state.posts.push({ id: "pic", authorId: "me", mediaId: "m1", mediaType: "image", text: "Desk", createdAt: 3 });
assert(view(api, "photos").indexOf("Desk") >= 0, "photo notes lists a note with media");
api.state.transcripts.push({ id: "tr2", title: "Night", lines: [{ name: "Ada", text: "Hello" }] });
assert(view(api, "log", "tr2").indexOf("Ada") >= 0, "a saved chat opens with names");
assert(view(api, "circle").indexOf("Following") >= 0, "people page lists follows");
assert(view(api, "attendance").indexOf("Q&amp;A") >= 0, "attendance lists the event");

S.stop();
console.log(passed + " passed, " + failed + " failed");
if (failed) process.exit(1);
