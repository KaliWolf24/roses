/* Roses — clips, live rooms, notes, stories, boards, groups, and support links. */
(function () {
  "use strict";

  var KEY = "roses.app.v1";
  var Clips = window.RosesClips || {
    CLIPS: [{ id: "beats", title: "Late-night 808s" }],
    drawClipFrame: function () {},
    drawStudio: function () {},
    drawImageFrame: function () {}
  };

  var ACCENTS = {
    crimson: { a: "#8e2f45", b: "#f3c1cb", c: "#5c1a2c" },
    blush: { a: "#c45b6e", b: "#f8e0e4", c: "#7a3040" },
    neon: { a: "#5b2bd6", b: "#d9ccff", c: "#2a1166" },
    wine: { a: "#6d2140", b: "#e7c3cf", c: "#3d1022" },
    gold: { a: "#8a5a2a", b: "#f3e1c2", c: "#4a2e12" },
    dusk: { a: "#5c4a6e", b: "#e4d8ef", c: "#2c2238" }
  };
  var ACCENT_IDS = ["crimson", "blush", "neon", "wine", "gold", "dusk"];
  var REACTIONS = [
    { id: "rose", label: "Rose", icon: "rose" },
    { id: "love", label: "Love", icon: "heart" },
    { id: "haha", label: "Haha", icon: "smile" },
    { id: "wow", label: "Wow", icon: "wow" },
    { id: "fire", label: "Fire", icon: "fire" },
    { id: "support", label: "Support", icon: "gift" }
  ];
  var NAV = [
    { href: "#/home", id: "home", label: "Home", icon: "home" },
    { href: "#/feed", id: "feed", label: "Feed", icon: "feed" },
    { href: "#/boards", id: "boards", label: "Boards", icon: "boards" },
    { href: "#/groups", id: "groups", label: "Groups", icon: "groups" },
    { href: "#/people", id: "people", label: "People", icon: "people" },
    { href: "#/profile", id: "profile", label: "Profile", icon: "profile" }
  ];
  var ICONS = {
    home: '<path d="M4 11.5 12 4l8 7.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"/>',
    feed: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 12h8M8 15h5"/>',
    boards: '<path d="M12 3 9 10H3l5 4-2 7 6-4 6 4-2-7 5-4h-6z"/>',
    groups: '<path d="M8 11a3 3 0 1 0-3-3 3 3 0 0 0 3 3zM16.5 11a2.5 2.5 0 1 0-2.5-2.5A2.5 2.5 0 0 0 16.5 11z"/><path d="M2.5 19c.4-2.4 2.4-4 5.5-4s5.1 1.6 5.5 4M14 15c1.8-.3 3.4.2 4.5 1.4 1 1.1 1.4 2.2 1.5 2.6"/>',
    people: '<circle cx="12" cy="8" r="3"/><path d="M5 19c.6-3 3-5 7-5s6.4 2 7 5"/>',
    profile: '<circle cx="12" cy="8" r="3"/><path d="M5 19c.6-3 3-5 7-5s6.4 2 7 5"/>',
    comment: '<path d="M6 17.5 4 20V6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8A2.5 2.5 0 0 1 17.5 17H8z"/>',
    share: '<path d="M12 4v10"/><path d="m8 8 4-4 4 4"/><path d="M6 13v5a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-5"/>',
    duet: '<rect x="3" y="5" width="8" height="14" rx="1.5"/><rect x="13" y="5" width="8" height="14" rx="1.5"/>',
    stitch: '<path d="M8 7h8M8 12h8M8 17h5"/><rect x="4" y="4" width="16" height="16" rx="2"/>',
    play: '<path d="M9 7.5v9l8-4.5z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8 6h3v12H8zM13 6h3v12h-3z" fill="currentColor" stroke="none"/>',
    mute: '<path d="M4 10v4h3l4 3V7L7 10z"/><path d="m16 10 4 4M20 10l-4 4"/>',
    sound: '<path d="M4 10v4h3l4 3V7L7 10z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 7a7 7 0 0 1 0 10"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="m16 16 4 4"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    heart: '<path d="M12 19s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z"/>',
    smile: '<circle cx="12" cy="12" r="8"/><path d="M8.5 13.5a4 4 0 0 0 7 0"/><path d="M9 10h.01M15 10h.01"/>',
    wow: '<path d="M12 3.5 13.8 8h4.7l-3.8 2.8 1.5 4.7L12 13.2 7.8 15.5 9.3 10.8 5.5 8h4.7z"/>',
    fire: '<path d="M12 3s2 3.2 2 5.2c0 1-.5 1.7-1.1 2.2.8.3 2.1 1.3 2.1 3.1A3 3 0 1 1 9 13.2C9.8 12.2 10.2 11.4 10.2 10.6 10.2 9.4 9.6 8.2 9 7.2 9.4 6 10.2 4.6 12 3z"/>',
    gift: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M4 13h16M12 9v11"/><path d="M12 9c-1.5-4-6-4-6-1.5C6 9 9.5 9 12 9zm0 0c1.5-4 6-4 6-1.5C18 9 14.5 9 12 9z"/>',
    more: '<path d="M6 12h.01M12 12h.01M18 12h.01"/>',
    rose: ""
  };

  var state = null;
  var ui = { q: "", tag: "", draft: "", navKey: "", fileHost: null, focusComposer: false, liveSort: "new", holdStoryRefresh: false, storyFilter: "", findType: "", videoSort: "", boardSection: "", groupTopic: "", boardFor: "" };
  var pending = { file: null };
  var playerList = [];
  var progressMap = {};
  var imageCache = {};
  var urlCache = {};
  var dbPromise = null;
  var paintGen = 0;
  var searchTimer = 0;
  var draftTimer = 0;
  var scrollTick = 0;
  var toastTimer = 0;
  var undoFn = null;
  var liveSession = null;
  var watchSession = null;
  var publicRooms = [];
  var liveNetStatus = "idle";
  var dirUnsub = null;
  var liveListSig = "";
  var shellReady = false;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }
  function xcall(name, arg) {
    var ext = window.RosesExpand;
    if (!ext || typeof ext[name] !== "function") return null;
    try { return ext[name](arg); }
    catch (err) {
      if (window.console && console.error) console.error(err);
      return null;
    }
  }
  function uid(prefix) {
    return prefix + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }
  function motionOK() {
    return !window.matchMedia || !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  function ago(ts) {
    var s = Math.max(0, Date.now() - ts) / 1000;
    if (s < 45) return "Just now";
    if (s < 3600) return Math.floor(s / 60) + "m";
    if (s < 86400) return Math.floor(s / 3600) + "h";
    if (s < 604800) return Math.floor(s / 86400) + "d";
    try {
      return new Date(ts).toLocaleDateString(undefined, { month: "short", day: "numeric" });
    } catch (e) {
      return "";
    }
  }
  function formatWhen(ts) {
    try {
      return new Date(ts).toLocaleString(undefined, { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
    } catch (e) {
      return "";
    }
  }
  function untilLabel(ts) {
    var delta = Number(ts) - Date.now();
    if (delta < 0) return "Started";
    var mins = Math.round(delta / 60000);
    if (mins < 90) return "In " + Math.max(1, mins) + " min";
    var hours = Math.round(mins / 60);
    if (hours < 36) return "In " + hours + " hr";
    return "In " + Math.round(hours / 24) + " days";
  }
  function formatDuration(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    var m = Math.floor(s / 60);
    var h = Math.floor(m / 60);
    m = m % 60;
    s = s % 60;
    function z(n) { return (n < 10 ? "0" : "") + n; }
    if (h > 0) return h + ":" + z(m) + ":" + z(s);
    return z(m) + ":" + z(s);
  }
  function nextSundayAtTen() {
    var d = new Date();
    var add = (7 - d.getDay()) % 7;
    if (add === 0) add = 7;
    d.setDate(d.getDate() + add);
    d.setHours(10, 0, 0, 0);
    return d.getTime();
  }
  function icon(name) {
    if (name === "rose") {
      return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>';
    }
    var body = ICONS[name] || ICONS.plus;
    return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + body + "</svg>";
  }
  function avatarSVG(person, size) {
    var accent = ACCENTS[(person && person.accent) || "crimson"] || ACCENTS.crimson;
    var n = person && typeof person.avatar === "number" ? person.avatar : 0;
    var bars = "";
    var count = 5;
    var heights = [10, 18, 26, 16, 22, 12, 20];
    var i;
    for (i = 0; i < count; i++) {
      var bh = heights[(i + n) % heights.length];
      var x = 6 + i * 6;
      bars += '<rect x="' + x + '" y="' + (20 - bh / 2).toFixed(1) + '" width="3.4" height="' + bh + '" rx="1.7" fill="' + accent.b + '"/>';
    }
    return '<svg class="avatar-svg" viewBox="0 0 40 40" width="' + (size || 40) + '" height="' + (size || 40) + '" aria-hidden="true"><rect width="40" height="40" fill="' + accent.a + '"/>' + bars + "</svg>";
  }
  function linkify(text) {
    return esc(text).replace(/#([A-Za-z0-9_]+)/g, function (_, tag) {
      var low = tag.toLowerCase();
      return '<a class="tag" href="#/tag/' + esc(low) + '">#' + esc(low) + "</a>";
    }).replace(/@([A-Za-z0-9][A-Za-z0-9._-]{1,23})/g, function (_, handle) {
      var low = handle.toLowerCase();
      var ids = Object.keys(state.profiles || {});
      var i;
      for (i = 0; i < ids.length; i++) {
        var person = state.profiles[ids[i]];
        if (person && person.handle === low) return '<a class="mention" href="' + personHref(person) + '">@' + esc(low) + "</a>";
      }
      for (i = 0; i < (state.pages || []).length; i++) {
        if (state.pages[i].handle === low) return '<a class="mention" href="#/page/' + esc(state.pages[i].id) + '">@' + esc(low) + "</a>";
      }
      return "@" + esc(low);
    }).replace(/\n/g, "<br>");
  }
  function parseTags(text) {
    var tags = [];
    String(text || "").replace(/#([A-Za-z0-9_]+)/g, function (_, t) {
      var low = t.toLowerCase();
      if (tags.indexOf(low) < 0) tags.push(low);
    });
    return tags;
  }
  function textHas(q, blob) {
    if (!q) return true;
    var needle = String(q).toLowerCase().replace(/^#/, "");
    return String(blob || "").toLowerCase().indexOf(needle) >= 0;
  }
  function haptic(style) {
    try {
      var h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.rosesHaptic;
      if (h) h.postMessage({ style: style || "light" });
    } catch (e) {}
  }
  function iosApp() {
    return window.ROSES_IOS_APP === true || window.ROSES_IOS_APP === "true";
  }
  function allowExternalSupport() {
    if (!iosApp()) return true;
    return !!(state && state.settings && state.settings.showExternalSupport);
  }
  function syncBodyClass() {
    document.body.classList.toggle("is-ios", iosApp());
    document.body.classList.toggle("show-support", allowExternalSupport());
    var dark = !!(state && state.settings && state.settings.theme === "dark");
    document.body.classList.toggle("theme-dark", dark);
    var scale = state && state.settings ? state.settings.textScale : 100;
    document.body.classList.toggle("text-md", scale === 115);
    document.body.classList.toggle("text-lg", scale === 130);
    var themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) themeMeta.setAttribute("content", dark ? "#140c10" : "#fbf6f1");
  }

  function readStore() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function initialState() {
    var now = Date.now();
    return {
      version: 1,
      settings: { muted: true, showExternalSupport: false, rate: 1 },
      profiles: {
        me: { id: "me", name: "Creator", handle: "creator", bio: "", accent: "crimson", avatar: 0, kind: "self", xMoney: "", paypal: "", venmo: "", chime: "", donateNote: "", pinnedVideo: "" },
        roses: { id: "roses", name: "Roses", handle: "roses", bio: "Short-form video, live streams, notes, boards, and creators you follow.", accent: "crimson", avatar: 1, kind: "house", xMoney: "", paypal: "", venmo: "", chime: "", donateNote: "" }
      },
      follows: [],
      friendIds: [],
      pageFollows: [],
      videos: [
        { id: "v-welcome", authorId: "roses", kind: "clip", clip: "beats", title: "Welcome to Roses", caption: "Short videos, live streams, notes, boards, and groups, all in one app. #roses", tags: ["roses"], createdAt: now, duration: 12 },
        { id: "v-rose", authorId: "roses", kind: "clip", clip: "gaming", title: "Duet and stitch", caption: "Put your clip side by side with another, or add your ending to theirs. #gaming", tags: ["gaming"], createdAt: now - 1000, duration: 12 },
        { id: "v-boards", authorId: "roses", kind: "clip", clip: "print", title: "Open a board", caption: "Pin the clips and notes you want to keep. #3dprinting", tags: ["3dprinting"], createdAt: now - 2000, duration: 12 },
        { id: "v-live", authorId: "roses", kind: "clip", clip: "studio", title: "When you go live", caption: "Go Live lists the room on the LIVE tab so other people can watch and chat. The Roses Live Studio is used when the camera stays off. #live", tags: ["live"], createdAt: now - 3000, duration: 12 }
      ],
      posts: [
        { id: "p-welcome", authorId: "roses", kind: "note", text: "Welcome to Roses. Short videos, live rooms, notes, stories, boards, and groups, saved right in your browser. #roses", tags: ["roses"], createdAt: now }
      ],
      stories: [
        { id: "s-welcome", authorId: "roses", text: "Roses Live is ready when you are.", bg: "crimson", createdAt: now }
      ],
      groups: [
        { id: "g-beats", name: "Beat Makers", description: "Share beats, 808s, and studio sessions.", accent: "crimson", createdBy: "roses", createdAt: now },
        { id: "g-night", name: "Late Night Gaming", description: "Clips, loadouts, and open-world runs.", accent: "wine", createdBy: "roses", createdAt: now },
        { id: "g-prints", name: "3D Print Lab", description: "Timelapses, printer setups, and print tips.", accent: "neon", createdBy: "roses", createdAt: now }
      ],
      groupMembers: {},
      events: [
        { id: "e-creator-qa", name: "Creator Q&A live", details: "A live Q&A for creators to share setups, clips, and streaming tips.", where: "Wherever you are", when: nextSundayAtTen(), createdBy: "roses", createdAt: now }
      ],
      rsvps: {},
      pages: [],
      boards: [],
      pins: [],
      comments: {},
      reactions: {},
      seenStories: [],
      hiddenVideos: [],
      history: [],
      drafts: [],
      highlights: [],
      composerDraft: "",
      recentSearches: [],
      username: { claimed: false, handle: "creator", claimedAt: 0, changedAt: 0, history: [] }
    };
  }
  function hydrate(data) {
    data.settings = data.settings || {};
    if (typeof data.settings.muted !== "boolean") data.settings.muted = true;
    if (typeof data.settings.showExternalSupport !== "boolean") data.settings.showExternalSupport = false;
    if (data.settings.rate !== 1.5 && data.settings.rate !== 2) data.settings.rate = 1;
    data.profiles = data.profiles || {};
    data.follows = data.follows || [];
    data.friendIds = data.friendIds || [];
    data.pageFollows = data.pageFollows || [];
    data.videos = data.videos || [];
    data.posts = data.posts || [];
    data.stories = data.stories || [];
    data.groups = data.groups || [];
    data.groupMembers = data.groupMembers || {};
    data.events = data.events || [];
    data.rsvps = data.rsvps || {};
    data.pages = data.pages || [];
    data.boards = data.boards || [];
    data.pins = data.pins || [];
    data.comments = data.comments || {};
    data.reactions = data.reactions || {};
    data.seenStories = Array.isArray(data.seenStories) ? data.seenStories : [];
    data.hiddenVideos = Array.isArray(data.hiddenVideos) ? data.hiddenVideos : [];
    data.history = Array.isArray(data.history) ? data.history : [];
    data.drafts = Array.isArray(data.drafts) ? data.drafts : [];
    data.highlights = Array.isArray(data.highlights) ? data.highlights : [];
    data.recentSearches = Array.isArray(data.recentSearches) ? data.recentSearches : [];
    if (typeof data.composerDraft !== "string") data.composerDraft = "";
    if (data.profiles.me && typeof data.profiles.me.pinnedVideo !== "string") data.profiles.me.pinnedVideo = "";
    if (data.settings.theme !== "dark") data.settings.theme = "light";
    if (typeof data.settings.loop !== "boolean") data.settings.loop = true;
    data.bookmarks = Array.isArray(data.bookmarks) ? data.bookmarks : [];
    data.watchLater = Array.isArray(data.watchLater) ? data.watchLater : [];
    data.playlists = Array.isArray(data.playlists) ? data.playlists : [];
    data.lists = Array.isArray(data.lists) ? data.lists : [];
    data.listMembers = data.listMembers && typeof data.listMembers === "object" ? data.listMembers : {};
    data.mutedWords = Array.isArray(data.mutedWords) ? data.mutedWords : [];
    data.fewerTags = Array.isArray(data.fewerTags) ? data.fewerTags : [];
    data.blocks = Array.isArray(data.blocks) ? data.blocks : [];
    data.mutes = Array.isArray(data.mutes) ? data.mutes : [];
    data.messages = data.messages && typeof data.messages === "object" ? data.messages : {};
    data.notices = Array.isArray(data.notices) ? data.notices : [];
    data.scheduled = Array.isArray(data.scheduled) ? data.scheduled : [];
    data.closeFriends = Array.isArray(data.closeFriends) ? data.closeFriends : [];
    data.storyReplies = data.storyReplies && typeof data.storyReplies === "object" ? data.storyReplies : {};
    data.archivedStories = Array.isArray(data.archivedStories) ? data.archivedStories : [];
    data.groupTopics = data.groupTopics && typeof data.groupTopics === "object" ? data.groupTopics : {};
    data.savedLives = Array.isArray(data.savedLives) ? data.savedLives : [];
    data.modWords = Array.isArray(data.modWords) ? data.modWords : [];
    data.liveNotes = typeof data.liveNotes === "string" ? data.liveNotes : "";
    data.followedTags = Array.isArray(data.followedTags) ? data.followedTags : [];
    data.followedBoards = Array.isArray(data.followedBoards) ? data.followedBoards : [];
    data.savedSearches = Array.isArray(data.savedSearches) ? data.savedSearches : [];
    data.groupAnswers = data.groupAnswers && typeof data.groupAnswers === "object" ? data.groupAnswers : {};
    data.transcripts = Array.isArray(data.transcripts) ? data.transcripts : [];
    data.reminded = data.reminded && typeof data.reminded === "object" ? data.reminded : {};
    data.series = Array.isArray(data.series) ? data.series : [];
    data.templates = Array.isArray(data.templates) ? data.templates : [];
    data.folders = Array.isArray(data.folders) ? data.folders : [];
    data.folderItems = data.folderItems && typeof data.folderItems === "object" ? data.folderItems : {};
    data.storyDrafts = Array.isArray(data.storyDrafts) ? data.storyDrafts : [];
    data.highlightFolders = Array.isArray(data.highlightFolders) ? data.highlightFolders : [];
    data.checklists = data.checklists && typeof data.checklists === "object" ? data.checklists : {};
    data.pinNotes = data.pinNotes && typeof data.pinNotes === "object" ? data.pinNotes : {};
    data.groupNotes = data.groupNotes && typeof data.groupNotes === "object" ? data.groupNotes : {};
    data.rulesAccepted = data.rulesAccepted && typeof data.rulesAccepted === "object" ? data.rulesAccepted : {};
    data.eventTasks = data.eventTasks && typeof data.eventTasks === "object" ? data.eventTasks : {};
    data.clipNotes = data.clipNotes && typeof data.clipNotes === "object" ? data.clipNotes : {};
    data.clipMarkers = data.clipMarkers && typeof data.clipMarkers === "object" ? data.clipMarkers : {};
    data.savedTitles = Array.isArray(data.savedTitles) ? data.savedTitles : [];
    data.cues = Array.isArray(data.cues) ? data.cues : [];
    data.chapterLog = Array.isArray(data.chapterLog) ? data.chapterLog : [];
    data.questionState = data.questionState && typeof data.questionState === "object" ? data.questionState : {};
    data.friendNotes = data.friendNotes && typeof data.friendNotes === "object" ? data.friendNotes : {};
    data.mutedThreads = Array.isArray(data.mutedThreads) ? data.mutedThreads : [];
    data.labeledDrafts = Array.isArray(data.labeledDrafts) ? data.labeledDrafts : [];
    data.groupFiles = data.groupFiles && typeof data.groupFiles === "object" ? data.groupFiles : {};
    data.clipLines = data.clipLines && typeof data.clipLines === "object" ? data.clipLines : {};
    data.agendas = data.agendas && typeof data.agendas === "object" ? data.agendas : {};
    data.tagNotes = data.tagNotes && typeof data.tagNotes === "object" ? data.tagNotes : {};
    data.nicknames = data.nicknames && typeof data.nicknames === "object" ? data.nicknames : {};
    data.readLater = Array.isArray(data.readLater) ? data.readLater : [];
    if (data.settings.noteFilter !== "media" && data.settings.noteFilter !== "text") data.settings.noteFilter = "all";
    if (typeof data.settings.status !== "string") data.settings.status = "";
    if (typeof data.settings.lowerThird !== "string") data.settings.lowerThird = "";
    data.replyDrafts = Array.isArray(data.replyDrafts) ? data.replyDrafts : [];
    data.commentDrafts = Array.isArray(data.commentDrafts) ? data.commentDrafts : [];
    data.storyQueue = Array.isArray(data.storyQueue) ? data.storyQueue : [];
    data.bookmarkNotes = data.bookmarkNotes && typeof data.bookmarkNotes === "object" ? data.bookmarkNotes : {};
    data.tagMutes = Array.isArray(data.tagMutes) ? data.tagMutes : [];
    data.rulesHistory = data.rulesHistory && typeof data.rulesHistory === "object" ? data.rulesHistory : {};
    data.guides = data.guides && typeof data.guides === "object" ? data.guides : {};
    data.meetings = data.meetings && typeof data.meetings === "object" ? data.meetings : {};
    data.cuts = Array.isArray(data.cuts) ? data.cuts : [];
    data.captionVersions = data.captionVersions && typeof data.captionVersions === "object" ? data.captionVersions : {};
    data.rehearsalLogs = Array.isArray(data.rehearsalLogs) ? data.rehearsalLogs : [];
    data.chatMarks = Array.isArray(data.chatMarks) ? data.chatMarks : [];
    data.lowerPresets = Array.isArray(data.lowerPresets) ? data.lowerPresets : [];
    data.profileSections = Array.isArray(data.profileSections) ? data.profileSections : [];
    data.pinLabels = data.pinLabels && typeof data.pinLabels === "object" ? data.pinLabels : {};
    data.snippets = Array.isArray(data.snippets) ? data.snippets : [];
    data.tagSets = Array.isArray(data.tagSets) ? data.tagSets : [];
    data.clipReminders = Array.isArray(data.clipReminders) ? data.clipReminders : [];
    data.readLog = Array.isArray(data.readLog) ? data.readLog : [];
    data.outlines = Array.isArray(data.outlines) ? data.outlines : [];
    data.planScenes = Array.isArray(data.planScenes) ? data.planScenes : [];
    data.attendance = data.attendance && typeof data.attendance === "object" ? data.attendance : {};
    data.composerHistory = Array.isArray(data.composerHistory) ? data.composerHistory : [];
    data.reading = Array.isArray(data.reading) ? data.reading : [];
    data.boardStacks = Array.isArray(data.boardStacks) ? data.boardStacks : [];
    if (!data.watchGoal || typeof data.watchGoal !== "object") data.watchGoal = null;
    if (!data.rehearsal || typeof data.rehearsal !== "object") data.rehearsal = null;
    if (typeof data.settings.quietAll !== "boolean") data.settings.quietAll = false;
    if (typeof data.settings.quietFrom !== "number") data.settings.quietFrom = null;
    if (typeof data.settings.quietTo !== "number") data.settings.quietTo = null;
    if (typeof data.settings.hideFinished !== "boolean") data.settings.hideFinished = false;
    var watchGoal = Number(data.settings.watchGoal);
    data.settings.watchGoal = watchGoal >= 1 && watchGoal <= 30 ? Math.round(watchGoal) : 0;
    data.threadDrafts = Array.isArray(data.threadDrafts) ? data.threadDrafts : [];
    data.noteReminders = Array.isArray(data.noteReminders) ? data.noteReminders : [];
    data.phrases = Array.isArray(data.phrases) ? data.phrases : [];
    data.storySchedule = Array.isArray(data.storySchedule) ? data.storySchedule : [];
    data.storyAlbums = Array.isArray(data.storyAlbums) ? data.storyAlbums : [];
    data.ideas = Array.isArray(data.ideas) ? data.ideas : [];
    data.clipDrafts = Array.isArray(data.clipDrafts) ? data.clipDrafts : [];
    data.preflight = Array.isArray(data.preflight) ? data.preflight : [];
    data.scenes = Array.isArray(data.scenes) ? data.scenes : [];
    data.guests = Array.isArray(data.guests) ? data.guests : [];
    data.showSegments = Array.isArray(data.showSegments) ? data.showSegments : [];
    data.canned = Array.isArray(data.canned) ? data.canned : [];
    data.liveMarks = Array.isArray(data.liveMarks) ? data.liveMarks : [];
    data.journal = Array.isArray(data.journal) ? data.journal : [];
    data.watches = Array.isArray(data.watches) ? data.watches : [];
    data.watchSeen = data.watchSeen && typeof data.watchSeen === "object" && !Array.isArray(data.watchSeen) ? data.watchSeen : {};
    data.offers = Array.isArray(data.offers) ? data.offers : [];
    data.splitSheets = Array.isArray(data.splitSheets) ? data.splitSheets : [];
    data.earnings = Array.isArray(data.earnings) ? data.earnings : [];
    var earnGoal = Number(data.settings.earnGoalCents);
    data.settings.earnGoalCents = earnGoal > 0 && earnGoal < 1000000000 ? Math.round(earnGoal) : 0;
    data.noteChecks = data.noteChecks && typeof data.noteChecks === "object" && !Array.isArray(data.noteChecks) ? data.noteChecks : {};
    data.storyOverlays = data.storyOverlays && typeof data.storyOverlays === "object" && !Array.isArray(data.storyOverlays) ? data.storyOverlays : {};
    data.storyLinks = data.storyLinks && typeof data.storyLinks === "object" && !Array.isArray(data.storyLinks) ? data.storyLinks : {};
    data.boardTags = data.boardTags && typeof data.boardTags === "object" && !Array.isArray(data.boardTags) ? data.boardTags : {};
    data.pinMarks = data.pinMarks && typeof data.pinMarks === "object" && !Array.isArray(data.pinMarks) ? data.pinMarks : {};
    data.roles = data.roles && typeof data.roles === "object" && !Array.isArray(data.roles) ? data.roles : {};
    data.units = data.units && typeof data.units === "object" && !Array.isArray(data.units) ? data.units : {};
    data.minutes = data.minutes && typeof data.minutes === "object" && !Array.isArray(data.minutes) ? data.minutes : {};
    data.welcomes = data.welcomes && typeof data.welcomes === "object" && !Array.isArray(data.welcomes) ? data.welcomes : {};
    data.rolls = data.rolls && typeof data.rolls === "object" && !Array.isArray(data.rolls) ? data.rolls : {};
    data.sounds = data.sounds && typeof data.sounds === "object" && !Array.isArray(data.sounds) ? data.sounds : {};
    data.ratings = data.ratings && typeof data.ratings === "object" && !Array.isArray(data.ratings) ? data.ratings : {};
    data.clipSpeeds = data.clipSpeeds && typeof data.clipSpeeds === "object" && !Array.isArray(data.clipSpeeds) ? data.clipSpeeds : {};
    if (!data.quiet || typeof data.quiet !== "object" || Array.isArray(data.quiet)) data.quiet = { on: false, start: 22, end: 7 };
    if (typeof data.endCard !== "string") data.endCard = "";
    if (typeof data.activeScene !== "string") data.activeScene = "";
    if (!data.showRun || typeof data.showRun !== "object" || Array.isArray(data.showRun)) data.showRun = { running: false, index: 0, startedAt: 0, left: null };
    if (data.settings.reminderLead !== 5 && data.settings.reminderLead !== 60) data.settings.reminderLead = 10;
    if (data.profiles.me && !Array.isArray(data.profiles.me.links)) data.profiles.me.links = [];
    if (data.settings.textScale !== 115 && data.settings.textScale !== 130) data.settings.textScale = 100;
    if (typeof data.settings.quietToasts !== "boolean") data.settings.quietToasts = false;
    if (data.settings.slowSeconds !== 5 && data.settings.slowSeconds !== 15) data.settings.slowSeconds = 0;
    if (typeof data.settings.captions !== "boolean") data.settings.captions = false;
    if (data.profiles.me) {
      if (typeof data.profiles.me.pronouns !== "string") data.profiles.me.pronouns = "";
      if (typeof data.profiles.me.location !== "string") data.profiles.me.location = "";
      if (typeof data.profiles.me.link !== "string") data.profiles.me.link = "";
      if (typeof data.profiles.me.pinnedPost !== "string") data.profiles.me.pinnedPost = "";
    }
    if (window.RosesUsername) {
      data.username = window.RosesUsername.hydrate(data.username, data.profiles.me && data.profiles.me.handle);
      if (data.username.claimed && data.profiles.me) data.profiles.me.handle = data.username.handle;
    } else if (!data.username || typeof data.username !== "object") {
      data.username = { claimed: false, handle: (data.profiles.me && data.profiles.me.handle) || "creator", claimedAt: 0, changedAt: 0, history: [] };
    }
    return data;
  }
  function load() {
    var raw = readStore();
    if (!raw) return initialState();
    try {
      var data = JSON.parse(raw);
      if (!data || data.version !== 1 || !data.profiles || !data.profiles.me) return initialState();
      return hydrate(data);
    } catch (e) {
      return initialState();
    }
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      toast("This browser blocked saving. The latest change may not stay after a refresh.");
    }
  }
  function idb() {
    if (dbPromise) return dbPromise;
    if (!window.indexedDB) return Promise.reject(new Error("no-idb"));
    dbPromise = new Promise(function (resolve, reject) {
      var req = indexedDB.open("roses-media", 1);
      req.onupgradeneeded = function () {
        var db = req.result;
        if (!db.objectStoreNames.contains("media")) db.createObjectStore("media");
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
    return dbPromise;
  }
  function idbPut(id, blob) {
    return idb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction("media", "readwrite");
        tx.objectStore("media").put(blob, id);
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  }
  function idbGet(id) {
    return idb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction("media", "readonly");
        var r = tx.objectStore("media").get(id);
        r.onsuccess = function () { resolve(r.result || null); };
        r.onerror = function () { reject(r.error); };
      });
    });
  }
  function idbClear() {
    Object.keys(urlCache).forEach(function (k) { URL.revokeObjectURL(urlCache[k]); });
    urlCache = {};
    if (!window.indexedDB) return Promise.resolve();
    return idb().then(function (db) {
      return new Promise(function (resolve) {
        var tx = db.transaction("media", "readwrite");
        tx.objectStore("media").clear();
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { resolve(); };
      });
    }).catch(function () {});
  }
  function mediaURL(id) {
    if (!id) return Promise.resolve("");
    if (urlCache[id]) return Promise.resolve(urlCache[id]);
    return idbGet(id).then(function (blob) {
      if (!blob) return "";
      var url = URL.createObjectURL(blob);
      urlCache[id] = url;
      return url;
    }).catch(function () { return ""; });
  }

  function getMe() { return state.profiles.me; }
  function profile(id) {
    if (!id) return null;
    if (id === "me") return state.profiles.me;
    return state.profiles[id] || null;
  }
  function videoById(id) {
    for (var i = 0; i < state.videos.length; i++) if (state.videos[i].id === id) return state.videos[i];
    return null;
  }
  function postById(id) {
    for (var i = 0; i < state.posts.length; i++) if (state.posts[i].id === id) return state.posts[i];
    return null;
  }
  function findGroup(id) {
    for (var i = 0; i < state.groups.length; i++) if (state.groups[i].id === id) return state.groups[i];
    return null;
  }
  function findPage(id) {
    for (var i = 0; i < state.pages.length; i++) if (state.pages[i].id === id) return state.pages[i];
    return null;
  }
  function findEvent(id) {
    for (var i = 0; i < state.events.length; i++) if (state.events[i].id === id) return state.events[i];
    return null;
  }
  function findBoard(id) {
    for (var i = 0; i < state.boards.length; i++) if (state.boards[i].id === id) return state.boards[i];
    return null;
  }
  function byNewest(a, b) { return b.createdAt - a.createdAt; }
  function followerCount(id) {
    if (id === "me") return 0;
    return state.follows.indexOf(id) >= 0 ? 1 : 0;
  }
  function followingCount(id) {
    if (id !== "me") return 0;
    return state.follows.length;
  }
  function memberCount(gid) { return (state.groupMembers[gid] || []).length; }
  function isMember(gid) { return (state.groupMembers[gid] || []).indexOf("me") >= 0; }
  function pageFollowerCount(id) { return state.pageFollows.indexOf(id) >= 0 ? 1 : 0; }
  function rsvpCount(id, status) {
    var n = 0;
    if (state.rsvps[id] === status) n = 1;
    return n;
  }
  function myReaction(entity) {
    var bag = state.reactions[entity] || {};
    return bag.me || "";
  }
  function reactionTotal(entity) { return myReaction(entity) ? 1 : 0; }
  function reactionMeta(id) {
    for (var i = 0; i < REACTIONS.length; i++) if (REACTIONS[i].id === id) return REACTIONS[i];
    return REACTIONS[0];
  }
  function commentCount(entity) { return (state.comments[entity] || []).length; }
  function repostCount(kind, id) {
    var n = 0;
    for (var i = 0; i < state.posts.length; i++) {
      var p = state.posts[i];
      if (p.kind === "repost" && p.repostKind === kind && p.repostOf === id) n++;
    }
    return n;
  }
  function isSaved(kind, id) {
    for (var i = 0; i < state.pins.length; i++) if (state.pins[i].kind === kind && state.pins[i].refId === id) return true;
    return false;
  }
  function handleTaken(handle, exceptId) {
    var h = handle.toLowerCase();
    var ids = Object.keys(state.profiles);
    for (var i = 0; i < ids.length; i++) {
      var p = state.profiles[ids[i]];
      if (p && p.handle === h && p.id !== exceptId) return true;
    }
    for (var j = 0; j < state.pages.length; j++) {
      if (state.pages[j].handle === h && state.pages[j].id !== exceptId) return true;
    }
    return false;
  }
  function cleanHandle(raw) {
    return String(raw || "").trim().replace(/^@+/, "").toLowerCase().replace(/[^a-z0-9_]/g, "");
  }
  function usernameApi() {
    return window.RosesUsername || null;
  }
  function usernameRecord() {
    var U = usernameApi();
    var me = getMe();
    if (!U) {
      state.username = state.username && typeof state.username === "object" ? state.username : { claimed: false, handle: me.handle || "creator", claimedAt: 0, changedAt: 0, history: [] };
      return state.username;
    }
    state.username = U.hydrate(state.username, me.handle);
    if (state.username.claimed) me.handle = state.username.handle;
    return state.username;
  }
  function applyUsername(raw) {
    var U = usernameApi();
    if (!U) return { ok: false, error: "Username tools did not load.", record: usernameRecord() };
    var result = U.apply(usernameRecord(), raw, Date.now(), function (handle) { return handleTaken(handle, "me"); });
    if (!result.ok) return result;
    state.username = result.record;
    getMe().handle = result.record.handle;
    return result;
  }
  function usernameStatus() {
    var U = usernameApi();
    var rec = usernameRecord();
    if (!U) return { claimed: !!rec.claimed, locked: false, text: "", handle: rec.handle };
    return U.status(rec, Date.now());
  }
  function usernameHistoryHTML(rec) {
    var list = (rec && rec.history) || [];
    if (!list.length) return "";
    return '<div class="username-history"><p class="hint">Previous usernames on this device</p><ul>' + list.map(function (item) {
      var when = item.at && window.RosesUsername ? " · " + window.RosesUsername.formatDate(item.at) : "";
      return "<li>@" + esc(item.handle) + esc(when) + "</li>";
    }).join("") + "</ul></div>";
  }
  function usernameFeedbackText(raw) {
    var U = usernameApi();
    if (!U) return "";
    var check = U.validate(raw);
    if (!String(raw || "").trim()) return "3–24 characters. Letters, numbers, dots, hyphens, or underscores.";
    if (!check.ok) return check.error;
    if (handleTaken(check.handle, "me")) return "That username is already used on this device.";
    return "@" + check.handle + " is available on this device.";
  }
  function paintUsernameFeedback(input) {
    if (!input) return;
    var box = input.form ? input.form.querySelector("[data-username-feedback]") : null;
    if (!box) return;
    var text = usernameFeedbackText(input.value);
    var U = usernameApi();
    var check = U ? U.validate(input.value) : { ok: false };
    box.textContent = text;
    box.classList.toggle("is-ok", !!(check.ok && !handleTaken(check.handle, "me")));
    box.classList.toggle("is-bad", !check.ok && !!String(input.value || "").trim());
  }
  function usernameFieldsHTML(kind) {
    var rec = usernameRecord();
    var info = usernameStatus();
    var me = getMe();
    var locked = !!info.locked;
    var actionLabel = !info.claimed ? "Claim username" : "Change username";
    var disabled = locked ? " disabled" : "";
    var value = me.handle || rec.handle || "creator";
    return '<section class="username-card card">' +
      "<h3>Username</h3>" +
      '<p class="hint">No account or login. This @username stays on this device. After you save one, you can change it every 20 days.</p>' +
      '<p class="username-now">@' + esc(value) + (info.claimed ? "" : " · not claimed yet") + "</p>" +
      '<p class="username-status' + (locked ? " is-locked" : "") + '">' + esc(info.text) + "</p>" +
      '<form data-form="' + kind + '">' +
      '<label>Username<span class="username-field"><span aria-hidden="true">@</span><input name="handle" maxlength="26" value="' + esc(value) + '" autocomplete="username" spellcheck="false"' + disabled + "></span></label>" +
      '<p class="username-feedback" data-username-feedback>' + esc(locked ? "This username is locked." : usernameFeedbackText(value)) + "</p>" +
      (locked ? "" : '<button class="btn btn-primary" type="submit">' + actionLabel + "</button>") +
      "</form>" +
      usernameHistoryHTML(rec) +
      "</section>";
  }
  function safeHttp(raw) {
    var v = String(raw || "").trim();
    if (!v) return "";
    if (!/^https?:\/\//i.test(v)) v = "https://" + v;
    if (!/^https?:\/\/[^\s]+$/i.test(v)) return "";
    if (v.length > 200) v = v.slice(0, 200);
    return v;
  }
  function personHref(p) {
    if (!p || p.id === "me") return "#/profile";
    return "#/u/" + p.id;
  }
  function personLink(p) {
    if (!p) return "Someone";
    return '<a href="' + personHref(p) + '">' + esc(p.name || "Creator") + "</a>";
  }
  function activeStories() {
    var now = Date.now();
    var day = 24 * 60 * 60 * 1000;
    return state.stories.filter(function (s) {
      if (now - s.createdAt >= day) return false;
      if (s.audience === "close" && ui.storyFilter !== "close") return false;
      if (s.audience === "close" && s.authorId !== "me") return false;
      return true;
    }).sort(function (a, b) { return a.createdAt - b.createdAt; });
  }
  function storiesByAuthor(id) {
    return activeStories().filter(function (s) { return s.authorId === id; });
  }
  function storyAuthors() {
    var ids = [];
    activeStories().forEach(function (s) { if (ids.indexOf(s.authorId) < 0) ids.push(s.authorId); });
    ids.sort(function (a, b) {
      if (a === "me") return -1;
      if (b === "me") return 1;
      if (a === "roses") return -1;
      if (b === "roses") return 1;
      return 0;
    });
    return ids;
  }

  function xMoneyParts(raw) {
    var v = String(raw || "").trim().replace(/\s+/g, "");
    if (!v) return null;
    var handle = v.replace(/^@+/, "").replace(/[^A-Za-z0-9_]/g, "");
    if (!handle) return null;
    return { link: "https://x.com/i/money", label: "@" + handle, copy: "@" + handle };
  }
  function paypalParts(raw) {
    var v = String(raw || "").trim();
    if (!v) return null;
    if (/^https?:\/\//i.test(v)) return { link: v, label: v.replace(/^https?:\/\//i, ""), copy: v };
    var slug = v.replace(/^@/, "").replace(/^paypal\.me\//i, "").replace(/\/.*$/, "").replace(/[^A-Za-z0-9._-]/g, "");
    if (!slug) return null;
    return { link: "https://paypal.me/" + slug, label: "paypal.me/" + slug, copy: slug };
  }
  function venmoParts(raw) {
    var v = String(raw || "").trim();
    if (!v) return null;
    if (/^https?:\/\//i.test(v)) return { link: v, label: v.replace(/^https?:\/\//i, ""), copy: v };
    var slug = v.replace(/^@/, "").replace(/[^A-Za-z0-9._-]/g, "");
    if (!slug) return null;
    return { link: "https://venmo.com/u/" + slug, label: "@" + slug, copy: "@" + slug };
  }
  function chimeParts(raw) {
    var v = String(raw || "").trim();
    if (!v) return null;
    if (/^https?:\/\//i.test(v)) return { link: v, label: v, copy: v };
    var tag = v.replace(/^\$/, "").replace(/^@/, "").replace(/[^A-Za-z0-9_]/g, "");
    if (!tag) return null;
    return { link: "https://www.chime.com/", label: "$" + tag, copy: "$" + tag };
  }
  function hasSupport(p) {
    if (!p) return false;
    return !!(xMoneyParts(p.xMoney) || paypalParts(p.paypal) || venmoParts(p.venmo) || chimeParts(p.chime));
  }
  function supportFields(p) {
    return {
      x: xMoneyParts(p.xMoney),
      paypal: paypalParts(p.paypal),
      venmo: venmoParts(p.venmo),
      chime: chimeParts(p.chime),
      note: p.donateNote || p.note || ""
    };
  }

  function route() {
    var raw = (location.hash || "#/home").replace(/^#/, "");
    var parts = raw.split("/").filter(Boolean);
    return { name: parts[0] || "home", a: parts[1] || "", b: parts[2] || "" };
  }
  function homeTab() {
    var r = route();
    if (r.name === "watch") return "live";
    if (r.name === "v") return "foryou";
    if (r.name === "home" && r.a === "following") return "following";
    if (r.name === "home" && r.a === "live") return "live";
    return "foryou";
  }
  function navId() {
    var r = route();
    if (r.name === "home" || r.name === "v" || r.name === "watch") return "home";
    if (r.name === "feed" || r.name === "p") return "feed";
    if (r.name === "boards") return "boards";
    if (r.name === "groups" || r.name === "group") return "groups";
    if (r.name === "people" || r.name === "page") return "people";
    if (r.name === "profile" || r.name === "library") return "profile";
    if (r.name === "u" && (!r.a || r.a === "me")) return "profile";
    if (r.name === "explore" || r.name === "find" || r.name === "tag" || r.name === "playlist" || r.name === "playlists" || r.name === "queue") return "home";
    if (r.name === "inbox" || r.name === "messages" || r.name === "saved" || r.name === "lists" || r.name === "list" || r.name === "settings") return "profile";
    var navExtra = xcall("navFor", r);
    if (navExtra) return navExtra;
    return "";
  }
  function isVideoFeed() {
    var r = route();
    if ((r.name === "playlist" && r.a) || r.name === "queue") return xcall("feedLike", r) === true;
    return (r.name === "home" || r.name === "v") && homeTab() !== "live";
  }
  function profileRoute() {
    var r = route();
    if (r.name === "profile") return { id: "me", tab: r.a || "videos" };
    if (r.name === "u") return { id: r.a || "me", tab: r.b || "videos" };
    return null;
  }

  function toast(msg, keepUndo) {
    var el = document.getElementById("toast");
    var text = document.getElementById("toast-msg");
    var undo = document.getElementById("toast-undo");
    if (!el || !text) return;
    if (state && state.settings && state.settings.quietToasts && !keepUndo) return;
    if (!keepUndo && xcall("quietNow") === true) return;
    if (!keepUndo) {
      undoFn = null;
      if (undo) undo.hidden = true;
    } else if (undo) undo.hidden = false;
    text.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 3200);
  }
  function offerUndo(msg, fn) {
    undoFn = fn;
    toast(msg, true);
  }

  function buildShell() {
    var links = NAV.map(function (item) {
      return '<a data-nav="' + item.id + '" href="' + item.href + '">' + icon(item.icon) + "<span>" + item.label + "</span></a>";
    }).join("");
    document.getElementById("app").innerHTML =
      '<div class="app">' +
        '<aside class="sidebar">' +
          '<a class="brand" href="#/home"><span class="brand-mark">' + icon("rose") + '</span><span><strong>Roses</strong><em>Video · Live · Social</em></span></a>' +
          '<nav class="nav" aria-label="Primary">' + links + "</nav>" +
          '<div class="side-foot">' +
            '<button type="button" class="support-nav" data-action="support-open" data-who="site" data-external-support="1">Support / Donate</button>' +
            '<a class="quiet-link" href="#/explore">Explore</a>' +
            '<a class="quiet-link" href="#/inbox">Inbox</a>' +
            '<a class="quiet-link" href="#/messages">Messages</a>' +
            '<a class="quiet-link" href="#/queue">Watch later</a>' +
            '<a class="quiet-link" href="#/saved">Saved</a>' +
            '<a class="quiet-link" href="#/library">Library</a>' +
            '<a class="quiet-link" href="#/tools">Tools</a>' +
            '<a class="quiet-link" href="#/settings">Settings</a>' +
            '<a class="quiet-link" href="#/addons">Add-ons</a>' +
            '<a class="quiet-link" href="#/guide">How to use</a>' +
            '<a class="quiet-link" href="#/money">Monetization</a>' +
            '<a class="quiet-link" href="./privacy.html">Privacy</a>' +
            '<a class="me-card" href="#/profile"><span class="avatar" id="side-avatar"></span><span><strong id="side-name">Creator</strong><span id="side-handle">@creator</span></span></a>' +
          "</div>" +
        "</aside>" +
        '<div class="main"><header class="topbar" id="topbar"></header><div id="view" tabindex="-1"></div></div>' +
        '<aside id="now-rail" class="now-rail" aria-label="Now"></aside>' +
        '<nav class="tabbar" aria-label="Primary">' + links + "</nav>" +
      "</div>" +
      '<div id="modal-root"></div><div id="story-root"></div><div id="live-root"></div>' +
      '<div id="live-chip" class="live-chip" hidden><button type="button" data-action="resume-live">Live · <span data-live-clock>00:00</span> <span id="chip-cam" hidden>· Camera on</span></button><button type="button" class="end" data-action="end-live">End</button></div>' +
      '<div id="toast" class="toast" role="status" aria-live="polite"><span id="toast-msg"></span><button type="button" id="toast-undo" hidden>Undo</button></div>' +
      '<input id="pick-file" type="file" accept="image/*,video/*" hidden>';
    shellReady = true;
  }
  function updateNav() {
    var id = navId();
    var links = document.querySelectorAll("[data-nav]");
    for (var i = 0; i < links.length; i++) {
      var on = links[i].getAttribute("data-nav") === id;
      links[i].classList.toggle("active", on);
      if (on) links[i].setAttribute("aria-current", "page");
      else links[i].removeAttribute("aria-current");
    }
  }
  function updateIdentity() {
    var me = getMe();
    var nameEl = document.getElementById("side-name");
    var handleEl = document.getElementById("side-handle");
    var av = document.getElementById("side-avatar");
    if (nameEl) nameEl.textContent = me.name || "Creator";
    if (handleEl) handleEl.textContent = "@" + (me.handle || "creator");
    if (av) av.innerHTML = avatarSVG(me, 42);
  }
  function fillTopbar() {
    var r = route();
    var left = "";
    if (r.name === "home" || r.name === "v" || r.name === "watch") {
      var tab = homeTab();
      left = '<div class="seg" role="tablist">' +
        '<a role="tab" href="#/home" aria-selected="' + (tab === "foryou" ? "true" : "false") + '">For You</a>' +
        '<a role="tab" href="#/home/following" aria-selected="' + (tab === "following" ? "true" : "false") + '">Following</a>' +
        '<a role="tab" href="#/home/live" aria-selected="' + (tab === "live" ? "true" : "false") + '"><span class="live-dot" aria-hidden="true"></span>LIVE</a></div>';
    } else {
      var title = "Roses";
      if (r.name === "feed" || r.name === "p") title = "Feed";
      else if (r.name === "boards") title = "Boards";
      else if (r.name === "groups" || r.name === "group") title = "Groups & Events";
      else if (r.name === "people" || r.name === "page") title = "Pages & Friends";
      else if (r.name === "profile" || r.name === "u") title = "Profile";
      else if (r.name === "library") title = "Library";
      else if (r.name === "find") title = "Search";
      else if (r.name === "tag") title = "#" + (r.a || "tag");
      else if (r.name === "explore") title = "Explore";
      else if (r.name === "inbox") title = "Inbox";
      else if (r.name === "messages") title = "Messages";
      else if (r.name === "saved") title = "Saved";
      else if (r.name === "lists" || r.name === "list") title = "Lists";
      else if (r.name === "playlists" || r.name === "playlist") title = "Playlists";
      else if (r.name === "queue") title = "Watch later";
      else if (r.name === "settings") title = "Settings";
      else if (r.name === "insights") title = "Insights";
      else if (r.name === "calendar") title = "Calendar";
      else if (r.name === "family") title = "Related clips";
      else if (r.name === "gallery") title = "Group media";
      else if (r.name === "series") title = "Series";
      else if (r.name === "templates") title = "Templates";
      else if (r.name === "folders") title = "Folders";
      else if (r.name === "drafts") title = "Story drafts";
      else if (r.name === "highlights") title = "Highlight folders";
      else if (r.name === "close") title = "Close friends";
      else if (r.name === "digest") title = "Group digest";
      else if (r.name === "prep") title = "Event tasks";
      else if (r.name === "desk") title = "Live desk";
      else if (r.name === "links") title = "Links";
      else if (r.name === "import") title = "Import";
      else if (r.name === "labels") title = "Labeled drafts";
      else if (r.name === "files") title = "Group files";
      else if (r.name === "later") title = "Watch later";
      else if (r.name === "searches") title = "Saved searches";
      else if (r.name === "agenda") title = "Agendas";
      else if (r.name === "replies") title = "Story replies";
      else if (r.name === "read") title = "Read later";
      else if (r.name === "history") title = "Watch history";
      else if (r.name === "status") title = "Status";
      else if (r.name === "rundown") title = "Rundown";
      else if (r.name === "horder") title = "Highlight order";
      else if (r.name === "tools") title = "Tools";
      else if (r.name === "rdrafts") title = "Reply drafts";
      else if (r.name === "hold") title = "Notes on hold";
      else if (r.name === "tagbox") title = "Tags";
      else if (r.name === "bnotes") title = "Bookmark notes";
      else if (r.name === "squeue") title = "Story schedule";
      else if (r.name === "collage") title = "Collage";
      else if (r.name === "albums") title = "Album order";
      else if (r.name === "blabels") title = "Board labels";
      else if (r.name === "groupdesk") title = "Group tools";
      else if (r.name === "announces") title = "Announcements";
      else if (r.name === "meets") title = "Meeting notes";
      else if (r.name === "cuts") title = "Cut lists";
      else if (r.name === "watchgoal") title = "Watch goal";
      else if (r.name === "caps") title = "Caption history";
      else if (r.name === "rehearse") title = "Rehearsal";
      else if (r.name === "chatmarks") title = "Saved chat lines";
      else if (r.name === "lowers") title = "Lower thirds";
      else if (r.name === "storage") title = "Storage";
      else if (r.name === "mex") title = "Message export";
      else if (r.name === "words") title = "Word check";
      else if (r.name === "follows") title = "Follows";
      else if (r.name === "psections") title = "Profile sections";
      else if (r.name === "hush") title = "Quiet toasts";
      else if (r.name === "keys") title = "Keys";
      else if (r.name === "snippets") title = "Reply snippets";
      else if (r.name === "dupes") title = "Repeated notes";
      else if (r.name === "overlap") title = "Board overlap";
      else if (r.name === "clashes") title = "Event clashes";
      else if (r.name === "tagsets") title = "Tag sets";
      else if (r.name === "reminders") title = "Clip reminders";
      else if (r.name === "week") title = "This week";
      else if (r.name === "questions") title = "Questions";
      else if (r.name === "seenotes") title = "Read log";
      else if (r.name === "intake") title = "Text intake";
      else if (r.name === "lengths") title = "Playlist length";
      else if (r.name === "circles") title = "Follows and friends";
      else if (r.name === "mine") title = "Your clips";
      else if (r.name === "unfinished") title = "Unfinished clips";
      else if (r.name === "exports") title = "Downloads";
      else if (r.name === "outlines") title = "Outlines";
      else if (r.name === "plans") title = "Scene plan";
      else if (r.name === "myratings") title = "Your ratings";
      else if (r.name === "attend") title = "Attendance";
      else if (r.name === "chistory") title = "Composer history";
      else if (r.name === "reading") title = "Reading list";
      else if (r.name === "allchecks") title = "Checklists";
      else if (r.name === "findfiles") title = "Group files";
      else if (r.name === "bstacks") title = "Board stacks";
      else if (r.name === "muted") title = "Hidden replies";
      else if (r.name === "schedules") title = "Scheduled notes";
      else {
        var pageTitle = xcall("pageTitle", r);
        if (pageTitle) title = pageTitle;
      }
      left = '<h1 class="top-title">' + esc(title) + "</h1>";
    }
    var hideSearch = r.name === "profile" && r.a === "edit";
    var search = hideSearch ? "" : '<label class="search">' + icon("search") + '<input id="search" type="search" value="' + esc(ui.q || "") + '" aria-label="Search Roses" placeholder="Search clips, notes, groups, lives"></label>';
    var postBtn = (r.name === "home" || r.name === "v") ? '<button type="button" class="btn btn-quiet phone-defer" data-action="new-video">Post</button>' : "";
    var badgeN = xcall("badgeCount");
    if (typeof badgeN !== "number" || badgeN < 0) badgeN = 0;
    var badge = badgeN ? '<span class="dot-count">' + badgeN + "</span>" : "";
    var onVideo = (r.name === "home" || r.name === "v") && r.a !== "live";
    var sortLabel = ui.videoSort === "latest" ? "Latest" : "Unfinished first";
    var menu = '<div id="phone-menu" class="phone-menu" hidden>' +
      (onVideo ? '<button type="button" data-action="new-video">Post a video</button>' : "") +
      '<a href="#/explore">Explore</a>' +
      '<a href="#/tools">Tools</a>' +
      '<a href="#/inbox">Inbox' + badge + "</a>" +
      '<a href="#/insights">Insights</a>' +
      '<a href="#/calendar">Calendar</a>' +
      '<a href="#/feed/tags">Followed tags</a>' +
      '<a href="#/series">Series</a>' +
      '<a href="#/folders">Folders</a>' +
      '<a href="#/desk">Live desk</a>' +
      '<a href="#/prep">Event tasks</a>' +
      '<a href="#/labels">Labeled drafts</a>' +
      '<a href="#/files">Group files</a>' +
      '<a href="#/read">Read later</a>' +
      '<a href="#/rundown">Rundown</a>' +
      '<a href="#/studio">Studio</a>' +
      '<a href="#/addons">Add-ons</a>' +
      '<a href="#/guide">How to use</a>' +
      '<a href="#/money">Monetization</a>' +
      (onVideo ? '<button type="button" data-action="video-sort">' + esc(sortLabel) + "</button>" : "") +
      '<button type="button" data-action="open-now">Now</button>' +
      '<a href="./privacy.html">Privacy</a>' +
      '<button type="button" data-action="support-open" data-who="site" data-external-support="1">Support</button>' +
      "</div>";
    var searchBtn = hideSearch ? "" : '<button type="button" class="top-icon top-search-btn" data-action="toggle-search" aria-label="Search" aria-expanded="false">' + icon("search") + "</button>";
    var helpBtn = '<a class="top-help-btn" href="#/guide" aria-label="How it works" title="How it works"><span class="top-help-mark" aria-hidden="true">?</span><span class="top-help-label">How it works</span></a>';
    var moreBtn = '<button type="button" class="top-icon top-more-btn" data-action="phone-menu" aria-label="More actions" aria-expanded="false">' + icon("more") + badge + "</button>";
    document.getElementById("topbar").innerHTML = '<div class="top-row">' + left + search + '<span class="spacer"></span>' + postBtn +
      (xcall("topbar") || "") +
      '<button type="button" class="btn btn-quiet now-toggle phone-defer" data-action="open-now">Now</button>' +
      '<span class="mobile-tools phone-defer"><a class="quiet-link" href="./privacy.html">Privacy</a><button type="button" class="btn btn-quiet" data-action="support-open" data-who="site" data-external-support="1">Support</button></span>' +
      searchBtn + helpBtn + moreBtn +
      '<button type="button" class="btn btn-live" data-action="go-live" aria-label="Go Live"><span class="live-dot" aria-hidden="true"></span><span class="go-live-label">Go Live</span></button></div>' + menu;
    var bar = document.getElementById("topbar");
    if (bar && ui.searchOpen) bar.classList.add("search-open");
    requestAnimationFrame(placeToast);
  }
  function placeToast() {
    var bar = document.getElementById("topbar");
    if (!bar) return;
    var below = Math.round(bar.getBoundingClientRect().bottom + 8);
    document.documentElement.style.setProperty("--toast-top", below + "px");
  }
  function hideToast() {
    clearTimeout(toastTimer);
    var el = document.getElementById("toast");
    if (el) el.classList.remove("show");
  }

  function videoMatches(v) {
    if (ui.tag) {
      var tags = v.tags || [];
      if (tags.indexOf(ui.tag) < 0 && String(v.caption || "").toLowerCase().indexOf("#" + ui.tag) < 0) return false;
    }
    if (ui.q && ui.q.charAt(0) !== "#") {
      var p = profile(v.authorId);
      var blob = (v.caption || "") + " " + (v.title || "") + " " + (p ? p.name + " " + p.handle : "");
      if (!textHas(ui.q, blob)) return false;
    }
    return true;
  }
  function watchedFraction(id) {
    var list = state.history || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].progress || 0;
    return 0;
  }
  function clipHidden(id) {
    return (state.hiddenVideos || []).indexOf(id) >= 0;
  }
  function personHidden(id) {
    if (!id || id === "me") return false;
    if ((state.blocks || []).indexOf(id) >= 0) return true;
    if ((state.mutes || []).indexOf(id) >= 0) return true;
    return false;
  }
  function textMuted(text) {
    var words = state.mutedWords || [];
    var blob = String(text || "").toLowerCase();
    for (var i = 0; i < words.length; i++) {
      var word = String(words[i] || "").trim().toLowerCase();
      if (word && blob.indexOf(word) >= 0) return true;
    }
    return false;
  }
  function tagHidden(tags) {
    var fewer = state.fewerTags || [];
    if (!fewer.length || !tags) return false;
    for (var i = 0; i < tags.length; i++) if (fewer.indexOf(tags[i]) >= 0) return true;
    return false;
  }
  function rememberWatch(id, progress) {
    if (!id) return;
    var p = Math.max(0, Math.min(0.999, Number(progress) || 0));
    state.history = (state.history || []).filter(function (item) { return item.id !== id; });
    state.history.unshift({ id: id, at: Date.now(), progress: p });
    if (state.history.length > 80) state.history.length = 80;
    save();
  }
  function visibleVideos() {
    var tab = homeTab();
    var list = state.videos.filter(function (v) {
      if (clipHidden(v.id)) return false;
      if (personHidden(v.authorId)) return false;
      if (textMuted((v.title || "") + " " + (v.caption || ""))) return false;
      if (tagHidden(v.tags)) return false;
      if (xcall("keepVideo", v) === false) return false;
      if (tab === "following" && state.follows.indexOf(v.authorId) < 0) return false;
      return videoMatches(v);
    });
    if (tab === "foryou") {
      list.sort(function (a, b) {
        if (ui.videoSort === "latest") return b.createdAt - a.createdAt;
        var af = watchedFraction(a.id) >= 0.9 ? 1 : 0;
        var bf = watchedFraction(b.id) >= 0.9 ? 1 : 0;
        if (af !== bf) return af - bf;
        return b.createdAt - a.createdAt;
      });
      return list;
    }
    return list.sort(byNewest);
  }
  function paneHTML(pane, source) {
    if (source.mediaType === "video" && source.mediaId) {
      var loopAttr = state.settings.loop === false ? "" : " loop";
      return '<video class="clip-video" data-pane="' + pane + '" data-media-id="' + esc(source.mediaId) + '" playsinline' + loopAttr + ' muted></video>';
    }
    if (source.mediaType === "image" && source.mediaId) {
      return '<canvas data-pane="' + pane + '" data-media-id="' + esc(source.mediaId) + '" data-image="1"></canvas>';
    }
    return '<canvas data-pane="' + pane + '"></canvas>';
  }
  function baseSource(v) {
    return { clip: v.clip || "", mediaId: v.mediaId || "", mediaType: v.mediaType || "" };
  }
  function responseSource(v) {
    return { clip: v.responseClip || "gaming", mediaId: v.responseMediaId || "", mediaType: v.responseMediaType || "" };
  }
  function videoMediaHTML(v) {
    if (v.kind === "duet") {
      var orig = videoById(v.duetOf);
      var left = orig && profile(orig.authorId) ? "@" + profile(orig.authorId).handle : "Original";
      var right = "@" + ((profile(v.authorId) || {}).handle || "you");
      return '<div class="vmedia duet"><div class="pane">' + paneHTML("base", baseSource(v)) + "<em>" + esc(left) + "</em></div><div class=\"pane\">" + paneHTML("response", responseSource(v)) + "<em>" + esc(right) + "</em></div></div>";
    }
    if (v.kind === "stitch") {
      return '<div class="vmedia stitch"><div class="layer" data-layer="base">' + paneHTML("base", baseSource(v)) + '</div><div class="layer" data-layer="response">' + paneHTML("response", responseSource(v)) + '</div><div class="phase-label">Their ending</div></div>';
    }
    return '<div class="vmedia">' + paneHTML("base", baseSource(v)) + "</div>";
  }
  function reactionControl(entity, variant) {
    var mine = myReaction(entity);
    var meta = reactionMeta(mine || "rose");
    var total = reactionTotal(entity);
    var pop = REACTIONS.map(function (r) {
      return '<button type="button" data-action="react-set" data-entity="' + esc(entity) + '" data-type="' + r.id + '" aria-label="' + esc(r.label) + '">' + icon(r.icon) + "</button>";
    }).join("");
    var count = total ? '<span class="count">' + total + "</span>" : '<span class="count"></span>';
    var label = mine ? meta.label : "Rose";
    return '<div class="react-wrap ' + (variant || "") + '" data-react-for="' + esc(entity) + '">' +
      '<button type="button" class="react-main" data-action="react-set" data-entity="' + esc(entity) + '" data-type="' + esc(mine || "rose") + '" aria-pressed="' + (mine ? "true" : "false") + '" aria-label="' + esc(label) + '">' + icon(mine ? meta.icon : "rose") + "<span>" + esc(label) + "</span>" + count + "</button>" +
      '<button type="button" class="react-more" data-action="react-open" aria-label="More reactions">' + icon("more") + "</button>" +
      '<div class="react-pop" role="menu">' + pop + "</div></div>";
  }
  function supportButton(who, label) {
    if (!allowExternalSupport()) return "";
    var person = who === "site" ? null : (who === "me" ? getMe() : profile(who));
    if (who !== "site" && !hasSupport(person)) return "";
    if (who === "site" && !hasSupport(window.ROSES_SITE_SUPPORT || {}) && !hasSupport(getMe())) return "";
    return '<button type="button" class="rail-btn" data-action="support-open" data-who="' + esc(who) + '" data-external-support="1" aria-label="Donate or support">' + icon("gift") + "<span>" + esc(label || "Support") + "</span></button>";
  }
  function videoCard(v) {
    var author = profile(v.authorId) || getMe();
    var entity = "video:" + v.id;
    var kindBit = "";
    if (v.kind === "duet") kindBit = "Duet · ";
    else if (v.kind === "stitch") kindBit = "Stitch · ";
    else if (v.kind === "highlight") kindBit = "Highlight · ";
    var follow = author.id === "me" ? "" : '<button type="button" class="follow" data-action="follow" data-follow="' + esc(author.id) + '" data-id="' + esc(author.id) + '" aria-pressed="' + (state.follows.indexOf(author.id) >= 0 ? "true" : "false") + '">' + (state.follows.indexOf(author.id) >= 0 ? "Following" : "Follow") + "</button>";
    var remove = author.id === "me" ? '<button type="button" class="follow" data-action="delete-video" data-id="' + esc(v.id) + '">Remove</button>' : "";
    var shareN = repostCount("video", v.id);
    var commentN = commentCount(entity);
    var support = "";
    if (allowExternalSupport() && hasSupport(author)) {
      support = '<button type="button" class="rail-btn" data-action="support-open" data-who="' + esc(author.id) + '" data-external-support="1" aria-label="Donate or support">' + icon("gift") + "<span>Support</span></button>";
    }
    var watched = watchedFraction(v.id);
    var resume = watched > 0.02 && watched < 0.9 ? '<span class="resume-pill">' + Math.round(watched * 100) + "% watched</span>" : "";
    return '<article class="vcard" data-video="' + esc(v.id) + '" aria-label="Clip by ' + esc(author.name || "Roses") + '">' +
      videoMediaHTML(v) +
      '<div class="vshade"></div>' +
      '<button type="button" class="big-play" data-action="play-toggle" aria-label="Play">' + icon("play") + "</button>" +
      '<div class="vmeta"><div class="vauthor"><span class="avatar sm">' + avatarSVG(author, 32) + '</span><span class="who"><a class="name" href="' + personHref(author) + '">' + esc(author.name || "Roses") + '</a><span class="at">' + kindBit + "@" + esc(author.handle || "") + " · " + ago(v.createdAt) + "</span></span>" + follow + remove + "</div>" +
      '<h2 class="vtitle">' + esc(v.title || "Clip") + "</h2>" + resume +
      '<p class="vcap">' + linkify(v.caption || "") + "</p>" +
      (state.settings.captions && v.caption ? '<p class="on-caption">' + esc(v.caption) + "</p>" : "") +
      '<div class="vcontrols"><button type="button" class="round-btn" data-action="play-toggle" aria-label="Play">' + icon("play") + '</button><input class="scrub" type="range" min="0" max="1000" value="350" aria-label="Clip progress"><button type="button" class="round-btn speed-btn" data-action="cycle-speed" aria-label="Playback speed">' + esc(String(state.settings.rate || 1)) + '×</button><button type="button" class="round-btn" data-action="mute-toggle" aria-pressed="' + (state.settings.muted ? "true" : "false") + '" aria-label="' + (state.settings.muted ? "Unmute" : "Mute") + '">' + icon(state.settings.muted ? "mute" : "sound") + '</button><button type="button" class="round-btn" data-action="hide-video" data-id="' + esc(v.id) + '" aria-label="Hide this clip">Hide</button></div></div>' +
      '<div class="rail">' +
        reactionControl(entity, "rail") +
        '<button type="button" class="rail-btn" data-action="comments" data-entity="' + esc(entity) + '" aria-label="Comments">' + icon("comment") + "<span>Comment</span><span class=\"count\" data-comment-count=\"" + esc(entity) + "\">" + (commentN ? commentN : "") + "</span></button>" +
        '<button type="button" class="rail-btn" data-action="share" data-kind="video" data-id="' + esc(v.id) + '" aria-label="Share">' + icon("share") + "<span>Share</span>" + (shareN ? '<span class="count">' + shareN + "</span>" : "") + "</button>" +
        '<button type="button" class="rail-btn" data-action="duet" data-id="' + esc(v.id) + '" aria-label="Duet">' + icon("duet") + "<span>Duet</span></button>" +
        '<button type="button" class="rail-btn" data-action="stitch" data-id="' + esc(v.id) + '" aria-label="Stitch">' + icon("stitch") + "<span>Stitch</span></button>" +
        (xcall("videoButtons", v) || "") +
        support +
      "</div></article>";
  }
  function whoLine(name, handle) {
    var text = name || "Creator";
    if (handle) text += " · @" + handle;
    return text;
  }
  function mineStatusLine(reach, viewers) {
    if (reach === "public") return ((viewers || 0) + 1) + " watching";
    if (reach === "offline") return "Only this device";
    if (reach === "listing") return "Listing…";
    return "Starting…";
  }
  function listedRooms() {
    var out = [];
    var index = {};
    if (liveSession) {
      var me = getMe();
      var local = {
        id: liveSession.roomId || "local-room",
        title: liveSession.title || "Roses live",
        name: me.name || "Creator",
        handle: me.handle || "",
        accent: me.accent || "crimson",
        avatar: me.avatar || 0,
        viewers: liveSession.viewers || 0,
        roses: liveSession.roses || 0,
        goal: liveSession.goal || 0,
        startedAt: liveSession.startedAt,
        hostId: liveSession.hostId || "",
        mode: liveSession.mode === "camera" ? "camera" : "studio",
        reach: liveSession.reach || "starting",
        mine: true
      };
      index[local.id] = local;
      out.push(local);
    }
    for (var i = 0; i < publicRooms.length; i++) {
      var room = publicRooms[i];
      if (!room || !room.id) continue;
      if (index[room.id]) {
        index[room.id].viewers = Math.max(index[room.id].viewers || 0, room.viewers || 0);
        if (room.hostId) index[room.id].hostId = room.hostId;
        if (room.mode) index[room.id].mode = room.mode;
        index[room.id].reach = "public";
        continue;
      }
      if (liveSession && liveSession.hostId && room.hostId === liveSession.hostId) continue;
      out.push(room);
    }
    return out;
  }
  function roomsForList() {
    var out = listedRooms();
    var q = String(ui.q || "").replace(/^#/, "").trim().toLowerCase();
    if (q) {
      out = out.filter(function (room) {
        var blob = (room.title || "") + " " + (room.name || "") + " " + (room.handle || "") + " " + (room.mode || "");
        return blob.toLowerCase().indexOf(q) >= 0;
      });
    }
    if (ui.liveSort === "viewers") {
      out.sort(function (a, b) {
        var av = (a.viewers || 0) + 1;
        var bv = (b.viewers || 0) + 1;
        if (bv !== av) return bv - av;
        return (b.startedAt || 0) - (a.startedAt || 0);
      });
    } else {
      out.sort(function (a, b) { return (b.startedAt || 0) - (a.startedAt || 0); });
    }
    return out;
  }
  function liveCardHTML(room) {
    var mine = !!(room.mine || (liveSession && room.id === liveSession.roomId));
    var action = mine ? "resume-live" : "watch-live";
    var person = { name: room.name, handle: room.handle, accent: room.accent || "crimson", avatar: room.avatar || 0 };
    var cap = viewerCap();
    var watching = (room.viewers || 0) + 1;
    var picture = (room.viewers || 0) >= cap ? "Picture full · chat open" : "Picture open";
    var status = mine ? mineStatusLine(room.reach, room.viewers) : (watching + " watching · " + picture);
    var clock = mine && liveSession ? '<span data-live-clock>' + formatDuration(Date.now() - liveSession.startedAt) + "</span> · " : (room.startedAt ? ago(room.startedAt) + " · " : "");
    var mode = room.mode === "camera" ? "Camera" : "Live Studio";
    var goalBit = room.goal ? " · Goal " + (room.roses || 0) + "/" + room.goal : "";
    var label = (mine ? "Your live, " : "Watch ") + (room.name || "Creator");
    var share = room.id && room.id !== "local-room"
      ? '<button type="button" class="btn btn-quiet live-share" data-action="copy-link" data-url="' + esc(linkFor("#/watch/" + room.id)) + '">Copy link</button>'
      : "";
    return '<article class="live-card"><button type="button" class="live-card-open" data-action="' + action + '" data-room="' + esc(room.id) + '" aria-label="' + esc(label) + '">' +
      '<span class="live-card-face">' + avatarSVG(person, 72) + "</span>" +
      '<span class="pad"><span class="badge"><span class="live-dot"></span> LIVE</span><span class="live-title">' + esc(room.title || "Roses live") + "</span>" +
      '<span class="live-who">' + esc(whoLine(room.name, room.handle)) + '</span><span class="live-stat">' + clock + esc(mode) + " · " + esc(status) + esc(goalBit) + "</span></span></button>" + share + "</article>";
  }
  function liveLimitsHTML() {
    var sort = ui.liveSort === "viewers" ? "viewers" : "new";
    var all = listedRooms();
    var shown = roomsForList();
    var count = all.length
      ? (shown.length === all.length ? (all.length === 1 ? "1 live" : all.length + " lives") : (shown.length + " of " + all.length + " lives"))
      : "";
    return '<div class="live-limits"><p>Public live is free, and these limits stay: ' + viewerCap() + ' viewers can receive the picture, there is no relay, and some networks can chat without video. Display names are not verified accounts.</p>' +
      '<div class="row"><button type="button" class="btn ' + (sort === "new" ? "btn-primary" : "btn-quiet") + '" data-action="live-sort" data-sort="new" aria-pressed="' + (sort === "new" ? "true" : "false") + '">Newest</button>' +
      '<button type="button" class="btn ' + (sort === "viewers" ? "btn-primary" : "btn-quiet") + '" data-action="live-sort" data-sort="viewers" aria-pressed="' + (sort === "viewers" ? "true" : "false") + '">Most watching</button>' +
      (count ? '<span class="meta">' + esc(count) + "</span>" : "") + "</div></div>";
  }
  function liveTabHTML() {
    var all = listedRooms();
    var rooms = roomsForList();
    var banner = liveLimitsHTML();
    var routed = route();
    var waiting = "";
    if (routed.name === "watch" && routed.a && !(watchSession && watchSession.room && watchSession.room.id === routed.a)) {
      waiting = '<p class="hint live-dir-note">Opening that live if it is still in the directory. If it ended, it leaves this list.</p>';
    }
    if (!all.length) {
      if (liveNetStatus === "connecting") {
        return banner + waiting + '<div class="page-wrap"><div class="empty-state"><h2>Looking for live rooms…</h2><p>The LIVE tab checks the public directory.</p><button type="button" class="btn btn-live" data-action="go-live"><span class="live-dot"></span>Go Live</button></div></div>';
      }
      if (liveNetStatus === "offline") {
        return banner + waiting + '<div class="page-wrap"><div class="empty-state"><h2>Public lives could not be reached.</h2><p>This network could not open the public live directory. A room started here would stay on this device.</p><button type="button" class="btn btn-live" data-action="go-live"><span class="live-dot"></span>Go Live</button></div></div>';
      }
      return banner + waiting + '<div class="page-wrap"><div class="empty-state"><h2>No one is live right now.</h2><p>Go Live lists you on this tab for anyone who opens Roses.</p><button type="button" class="btn btn-live" data-action="go-live"><span class="live-dot"></span>Go Live</button></div></div>';
    }
    var note = waiting;
    if (liveNetStatus === "offline") note += '<p class="hint live-dir-note">The public live directory could not be reached from this network. Rooms already open can still be listed until they expire.</p>';
    else if (liveNetStatus === "connecting") note += '<p class="hint live-dir-note">Checking the public live directory…</p>';
    if (!rooms.length) {
      return banner + note + '<div class="page-wrap"><div class="empty-state"><h2>No live matches that search.</h2><button type="button" class="btn btn-quiet" data-action="clear-search">Clear search</button></div></div>';
    }
    return banner + note + '<div class="live-list">' + rooms.map(liveCardHTML).join("") + "</div>";
  }
  function homeHTML() {
    if (homeTab() === "live") return liveTabHTML();
    var list = visibleVideos();
    if (!list.length && homeTab() === "following") {
      var followingRoses = state.follows.indexOf("roses") >= 0;
      return '<div class="page-wrap"><div class="empty-state"><h2>Your Following feed is quiet.</h2><p>Follow a creator to see their clips here.</p>' +
        (followingRoses ? "" : '<button type="button" class="btn btn-primary" data-action="follow" data-id="roses" data-follow="roses">Follow Roses</button>') +
        "</div></div>";
    }
    if (!list.length) {
      return '<div class="page-wrap"><div class="empty-state"><h2>Nothing on Roses matches that search.</h2><button type="button" class="btn btn-quiet" data-action="clear-search">Clear search</button></div></div>';
    }
    return '<div class="stage">' + list.map(videoCard).join("") + "</div>";
  }

  function feedPosts() {
    var followingOnly = route().name === "feed" && route().a === "following";
    var friendsOnly = route().name === "feed" && route().a === "friends";
    return state.posts.filter(function (p) {
      if (p.replyTo) return false;
      if (personHidden(p.authorId)) return false;
      if (textMuted(p.text)) return false;
      if (xcall("keepPost", p) === false) return false;
      if (friendsOnly && p.audience !== "friends") return false;
      if (p.groupId && !p.shareToFeed) return false;
      if (p.pageId) {
        var page = findPage(p.pageId);
        var own = page && page.ownerId === "me";
        if (!own && state.pageFollows.indexOf(p.pageId) < 0) return false;
      }
      if (followingOnly) {
        var authorOk = p.authorId === "me" || state.follows.indexOf(p.authorId) >= 0;
        var pageOk = p.pageId && state.pageFollows.indexOf(p.pageId) >= 0;
        if (!authorOk && !pageOk) return false;
      }
      if (ui.tag) {
        var tags = p.tags || [];
        if (tags.indexOf(ui.tag) < 0 && String(p.text || "").toLowerCase().indexOf("#" + ui.tag) < 0) return false;
      } else if (ui.q) {
        if (!textHas(ui.q, (p.text || "") + " " + (p.tags || []).join(" "))) return false;
      }
      return true;
    }).sort(byNewest);
  }
  function repliesOf(id) {
    return state.posts.filter(function (p) { return p.replyTo === id; }).sort(function (a, b) { return a.createdAt - b.createdAt; });
  }
  function postAuthorView(p) {
    if (p.pageId) {
      var page = findPage(p.pageId);
      if (page) return { name: page.name, href: "#/page/" + page.id, avatar: avatarSVG({ accent: page.accent || "neon", avatar: 2 }, 40), handle: page.handle };
    }
    var person = profile(p.authorId) || getMe();
    return { name: person.name || "Creator", href: personHref(person), avatar: avatarSVG(person, 40), handle: person.handle };
  }
  function miniVideo(id) {
    var v = videoById(id);
    if (!v) return '<p class="meta">This clip is no longer on Roses.</p>';
    return '<a class="repost-embed" href="#/v/' + esc(v.id) + '"><canvas data-still="' + esc(v.clip || "beats") + '" width="120" height="160"></canvas><span><strong>' + esc(v.title || "Clip") + "</strong><br><span class=\"meta\">" + esc(v.caption || "") + "</span></span></a>";
  }
  function postCard(p) {
    var author = postAuthorView(p);
    var entity = "post:" + p.id;
    var body = "";
    if (p.kind === "repost") {
      body += '<p class="meta">Reposted</p>';
      if (p.text) body += '<div class="post-body">' + linkify(p.text) + "</div>";
      if (p.repostKind === "video") body += miniVideo(p.repostOf);
      else {
        var orig = postById(p.repostOf);
        body += orig ? '<div class="repost-embed"><span><strong>' + esc(postAuthorView(orig).name) + "</strong><br>" + linkify(orig.text || "") + "</span></div>" : '<p class="meta">This note is no longer on Roses.</p>';
      }
    } else {
      body += '<div class="post-body' + (p.kind === "long" ? "" : "") + '">' + linkify(p.text || "") + "</div>";
    }
    var media = "";
    if (p.mediaId && !(p.album && p.album.length > 1)) {
      media = '<div class="post-media">' + (p.mediaType === "video"
        ? '<video controls playsinline data-media-id="' + esc(p.mediaId) + '"></video>'
        : '<img alt="' + esc(p.alt || "") + '" data-media-id="' + esc(p.mediaId) + '">') + "</div>";
    }
    var replies = repliesOf(p.id).map(function (r) {
      var rp = profile(r.authorId) || getMe();
      return '<div class="reply"><strong>' + personLink(rp) + '</strong> <span class="meta">' + ago(r.createdAt) + "</span><div>" + linkify(r.text || "") + "</div></div>";
    }).join("");
    var saved = isSaved("post", p.id);
    var remove = p.authorId === "me" ? '<button type="button" class="btn btn-quiet" data-action="delete-post" data-id="' + esc(p.id) + '">Remove</button>' : "";
    return '<article class="post' + (p.kind === "long" ? " long" : "") + '" id="post-' + esc(p.id) + '">' +
      '<header class="post-head"><span class="avatar">' + author.avatar + '</span><div><a class="name" href="' + author.href + '">' + esc(author.name) + '</a><div class="meta">' + (p.audience === "friends" ? "Friends · " : "") + (p.announcement ? "Announcement · " : "") + ((profile(p.authorId) && profile(p.authorId).pinnedPost === p.id) ? "Pinned · " : "") + "@" + esc(author.handle || "") + " · " + ago(p.createdAt) + (p.editedAt ? " · edited" : "") + "</div></div></header>" +
      body + media + (xcall("postExtra", p) || "") +
      '<footer class="post-actions">' + reactionControl(entity, "feed") +
      '<button type="button" class="btn btn-quiet" data-action="comments" data-entity="' + esc(entity) + '">Comment <span data-comment-count="' + esc(entity) + '">' + (commentCount(entity) || "") + "</span></button>" +
      '<button type="button" class="btn btn-quiet" data-action="repost-post" data-id="' + esc(p.id) + '">Repost</button>' +
      '<button type="button" class="btn btn-quiet" data-action="pin" data-kind="post" data-id="' + esc(p.id) + '">' + (saved ? "Saved" : "Save") + "</button>" +
      (xcall("postButtons", p) || "") +
      (p.authorId === "me" && p.kind !== "repost" ? '<button type="button" class="btn btn-quiet" data-action="edit-post" data-id="' + esc(p.id) + '">Edit</button>' : "") +
      remove + "</footer>" +
      (xcall("hideThread", p) === true ? "" : (replies ? '<div class="replies">' + replies + "</div>" : "")) +
      (function () {
        var custom = xcall("replyBox", p);
        if (typeof custom === "string") return custom;
        return '<form class="reply-form" data-form="reply"><input type="hidden" name="replyTo" value="' + esc(p.id) + '"><input name="text" maxlength="500" aria-label="Reply" placeholder="Write a reply"><button class="btn btn-quiet" type="submit">Reply</button></form>';
      })() + "</article>";
  }
  function authorStoriesSeen(id) {
    var stories = storiesByAuthor(id);
    if (!stories.length) return false;
    var seen = state.seenStories || [];
    for (var i = 0; i < stories.length; i++) if (seen.indexOf(stories[i].id) < 0) return false;
    return true;
  }
  function storiesBar() {
    var mine = storiesByAuthor("me");
    var mineSeen = authorStoriesSeen("me") ? " seen" : "";
    var yours = '<div class="story"><button type="button" data-action="story-add" aria-label="Add your story"><span class="story-ring add">' + icon("plus") + '</span></button><span>Your story</span></div>';
    if (mine.length) {
      yours = '<div class="story"><button type="button" data-action="story-open" data-author="me" aria-label="Open your story"><span class="story-ring' + mineSeen + '"><span class="avatar">' + avatarSVG(getMe(), 64) + '</span></span></button><button type="button" data-action="story-add">Add</button></div>';
    }
    var rest = storyAuthors().filter(function (id) { return id !== "me"; }).map(function (id) {
      var p = profile(id);
      if (!p) return "";
      var seen = authorStoriesSeen(id) ? " seen" : "";
      return '<button type="button" class="story" data-action="story-open" data-author="' + esc(id) + '"><span class="story-ring' + seen + '"><span class="avatar">' + avatarSVG(p, 64) + "</span></span><span>" + esc(p.name || "Roses") + "</span></button>";
    }).join("");
    var filter = '<button type="button" class="story-filter" data-action="story-filter">' + (ui.storyFilter === "close" ? "All stories" : "Close friends") + "</button>";
    return '<div class="stories" aria-label="Stories">' + filter + yours + rest + "</div>";
  }
  function feedHTML() {
    var following = route().name === "feed" && route().a === "following";
    var friends = route().name === "feed" && route().a === "friends";
    var posts = feedPosts();
    var list = "";
    if (!posts.length && following && !ui.q) {
      var followingRoses = state.follows.indexOf("roses") >= 0;
      list = '<div class="empty-state"><h2>No notes from people you follow.</h2><p>Follow a creator, or write a note here. Your own notes stay in Following.</p>' +
        (followingRoses ? "" : '<button type="button" class="btn btn-primary" data-action="follow" data-id="roses" data-follow="roses">Follow Roses</button>') + "</div>";
    } else if (!posts.length && friends && !ui.q) {
      list = '<div class="empty-state"><h2>No friends notes yet.</h2><p>Mark a note Friends when you post it. Those notes stay in this browser.</p></div>';
    } else if (!posts.length) {
      list = '<div class="empty-state"><h2>No notes match.</h2><p>Write the first line, or clear the search.</p></div>';
    } else list = posts.map(postCard).join("");
    var tabs = '<div class="subtabs"><a class="' + (!following && !friends ? "active" : "") + '" href="#/feed">All notes</a><a class="' + (following ? "active" : "") + '" href="#/feed/following">Following</a><a class="' + (friends ? "active" : "") + '" href="#/feed/friends">Friends</a></div>';
    return '<div class="page-wrap">' + storiesBar() + tabs + (xcall("feedChrome") || "") +
      '<form class="composer" data-form="post"><span class="avatar">' + avatarSVG(getMe(), 40) + '</span><div style="flex:1;min-width:0"><label class="sr" for="composer">Write a note</label><textarea id="composer" name="text" maxlength="4000" placeholder="What&#39;s happening?">' + esc(ui.draft || state.composerDraft || "") + '</textarea><div class="composer-row"><button type="button" class="btn btn-quiet" data-action="file-pick" data-intent="post">Photo or video</button><label class="check"><input type="checkbox" name="long" value="1"> Long note</label><label class="check"><input type="checkbox" name="friends" value="1"> Friends</label><label class="replies-label">Replies <select name="replies" aria-label="Who can reply"><option value="all">Anyone</option><option value="friends">Friends</option><option value="off">Off</option></select></label><input name="alt" maxlength="180" placeholder="Alt text" aria-label="Alt text"><button type="button" class="btn btn-quiet" data-action="save-draft">Save draft</button><button class="btn btn-primary" type="submit">Post</button><span id="composer-count" class="meta"></span></div><p class="file-chosen hint"></p><div class="file-preview"></div></div></form>' +
      ((state.drafts && state.drafts.length) ? '<p class="hint">' + state.drafts.length + ' draft' + (state.drafts.length === 1 ? "" : "s") + ' in <a href="#/library">Library</a>.</p>' : "") +
      list + "</div>";
  }

  function stillCanvas(clip, className) {
    return '<canvas class="' + (className || "") + '" data-still="' + esc(clip || "beats") + '" width="360" height="480"></canvas>';
  }
  function pinTile(entry, index, boardMode) {
    var cls = index % 3 === 1 ? "tall" : (index % 3 === 2 ? "wide" : "");
    var visual = "";
    var caption = "";
    var href = "#/home";
    if (entry.kind === "video") {
      var v = videoById(entry.refId || entry.id);
      if (!v && entry.item) v = entry.item;
      if (!v) return "";
      href = "#/v/" + v.id;
      caption = v.title || v.caption || "Clip";
      if (v.mediaType === "image" && v.mediaId) visual = '<img alt="" data-media-id="' + esc(v.mediaId) + '">';
      else visual = stillCanvas(v.clip || v.responseClip || "beats");
      var id = v.id;
      var saved = isSaved("video", id);
      return '<article class="pin ' + cls + '"><a href="' + href + '">' + visual + "<p>" + esc(caption) + '</p></a><button type="button" class="pin-btn" data-action="pin" data-kind="video" data-id="' + esc(id) + '">' + (saved ? "Pinned" : "Pin") + "</button>" +
        (boardMode ? '<button type="button" class="pin-btn pin-lower" data-action="unpin" data-id="' + esc(entry.pinId) + '">Remove</button>' : "") +
        (boardMode ? (xcall("pinTools", entry) || "") : "") +
        "</article>";
    }
    var post = postById(entry.refId || entry.id);
    if (!post) return "";
    href = "#/p/" + post.id;
    caption = (post.text || "Note").slice(0, 140);
    visual = post.mediaId && post.mediaType !== "video" ? '<img alt="" data-media-id="' + esc(post.mediaId) + '">' : stillCanvas("studio");
    return '<article class="pin ' + cls + '"><a href="' + href + '">' + visual + "<p>" + esc(caption) + '</p></a><button type="button" class="pin-btn" data-action="pin" data-kind="post" data-id="' + esc(post.id) + '">' + (isSaved("post", post.id) ? "Pinned" : "Pin") + "</button>" +
      (boardMode ? '<button type="button" class="pin-btn pin-lower" data-action="unpin" data-id="' + esc(entry.pinId) + '">Remove</button>' : "") +
      (boardMode ? (xcall("pinTools", entry) || "") : "") +
      "</article>";
  }
  function boardsHTML() {
    var r = route();
    var selected = r.a && r.a !== "events" ? findBoard(r.a) : null;
    var chips = '<a class="board-chip' + (!selected ? " active" : "") + '" href="#/boards"><strong>Discovery</strong><span class="meta">Clips and photos</span></a>' +
      state.boards.map(function (b) {
        var n = state.pins.filter(function (p) { return p.boardId === b.id; }).length;
        var about = b.description ? " · " + esc(String(b.description).slice(0, 48)) : "";
        var flags = (b.secret ? " · Hidden from search" : "") + (b.coverPin ? " · Cover set" : "");
      return '<a class="board-chip' + (selected && selected.id === b.id ? " active" : "") + '" href="#/boards/' + esc(b.id) + '"><strong>' + esc(b.name) + "</strong><span class=\"meta\">" + n + (n === 1 ? " pin" : " pins") + about + flags + "</span></a>";
      }).join("");
    var chrome = xcall("boardChrome", selected) || "";
    var tiles = "";
    if (selected) {
      var pins = state.pins.filter(function (p) { return p.boardId === selected.id; });
      pins = pins.filter(function (p) { return xcall("keepPin", { pin: p, board: selected }) !== false; });
      pins.sort(function (a, b) {
        var ao = typeof a.order === "number" ? a.order : a.createdAt || 0;
        var bo = typeof b.order === "number" ? b.order : b.createdAt || 0;
        return bo - ao;
      });
      if (!pins.length) tiles = '<div class="empty-state"><h2>Nothing pinned here yet.</h2><p>Pin a clip from Discovery or from Home.</p></div>';
      else tiles = '<div class="masonry">' + pins.map(function (p, i) { return pinTile({ kind: p.kind, refId: p.refId, pinId: p.id }, i, true); }).join("") + "</div>";
    } else {
      var items = [];
      state.videos.forEach(function (v) { items.push({ kind: "video", item: v, id: v.id }); });
      state.posts.forEach(function (p) { if (p.mediaId && !p.replyTo) items.push({ kind: "post", item: p, id: p.id }); });
      items = items.filter(function (entry) {
        if (!ui.q) return true;
        var text = entry.kind === "video" ? ((entry.item.title || "") + " " + (entry.item.caption || "")) : (entry.item.text || "");
        return textHas(ui.q, text);
      });
      tiles = items.length ? '<div class="masonry">' + items.map(function (entry, i) { return pinTile(entry, i, false); }).join("") + "</div>" : '<div class="empty-state"><h2>Nothing to pin yet.</h2></div>';
    }
    var tools = selected && selected ? '<button type="button" class="btn btn-quiet danger" data-action="delete-board" data-id="' + esc(selected.id) + '">Delete board</button>' : "";
    var boardWho = selected ? '<p class="meta">Board by @' + esc((getMe().handle || "creator")) + "</p>" : "";
    return '<div class="wide-wrap"><div class="row" style="justify-content:space-between"><h2 style="font-family:var(--serif);margin:0">Boards</h2><button type="button" class="btn btn-primary" data-action="new-board">New board</button></div><div class="board-row">' + chips + "</div>" + boardWho + tools + chrome + tiles + "</div>";
  }

  function groupCardHTML(g) {
      var n = memberCount(g.id);
      var joined = isMember(g.id);
      var members = n === 0 ? "No members yet" : (n === 1 ? "1 member" : n + " members");
      return '<article class="group-card"><div class="accent-bar accent-' + esc(g.accent || "crimson") + '"></div><h3><a href="#/group/' + esc(g.id) + '">' + esc(g.name) + "</a></h3><p>" + esc(g.description || "") + '</p><p class="meta">' + members + '</p><button type="button" class="btn ' + (joined ? "btn-quiet" : "btn-primary") + '" data-action="join-group" data-id="' + esc(g.id) + '">' + (joined ? "Leave" : "Join") + "</button></article>";
  }
  function groupsHTML() {
    var groups = state.groups.filter(function (g) { return textHas(ui.q, g.name + " " + g.description); });
    var joined = [];
    var rest = [];
    groups.forEach(function (g) { (isMember(g.id) ? joined : rest).push(g); });
    var yours = joined.length ? '<h3 class="section-label">Your groups</h3><div class="cards">' + joined.map(groupCardHTML).join("") + "</div>" : "";
    var discover = rest.length ? '<h3 class="section-label">Discover</h3><div class="cards">' + rest.map(groupCardHTML).join("") + "</div>" : "";
    var empty = !groups.length ? '<p class="empty">No groups match.</p>' : "";
    return '<div class="wide-wrap"><div class="subtabs"><a class="active" href="#/groups">Groups</a><a href="#/groups/events">Events</a><a href="#/calendar">Calendar</a></div><div class="row" style="justify-content:space-between"><h2 style="font-family:var(--serif);margin:0">Groups</h2><button type="button" class="btn btn-primary" data-action="new-group">New group</button></div>' + yours + discover + empty + "</div>";
  }
  function eventsHTML() {
    var events = state.events.filter(function (ev) { return textHas(ui.q, ev.name + " " + (ev.details || "") + " " + (ev.where || "")); }).sort(function (a, b) { return a.when - b.when; });
    var cards = events.map(function (ev) {
      var going = rsvpCount(ev.id, "going");
      var interested = rsvpCount(ev.id, "interested");
      var mine = state.rsvps[ev.id] || "";
      var del = ev.createdBy === "me" ? '<button type="button" class="btn btn-quiet" data-action="delete-event" data-id="' + esc(ev.id) + '">Remove</button>' : "";
      var evGroup = ev.groupId ? findGroup(ev.groupId) : null;
      var host = profile(ev.createdBy) || (ev.createdBy === "me" ? getMe() : null);
      var evExtra = (ev.live ? '<p class="meta">Live</p>' : "") + (evGroup ? '<p class="meta"><a href="#/group/' + esc(evGroup.id) + '">' + esc(evGroup.name) + "</a></p>" : "") + (host && host.handle ? '<p class="meta">Hosted by @' + esc(host.handle) + "</p>" : "");
      return '<article class="event"><h3>' + esc(ev.name) + "</h3><p class=\"meta\">" + esc(untilLabel(ev.when)) + " · " + esc(formatWhen(ev.when)) + (ev.where ? " · " + esc(ev.where) : "") + "</p><p>" + esc(ev.details || "") + "</p>" + evExtra + '<p class="meta">Going · ' + going + " · Interested · " + interested + '</p><div class="row"><button type="button" class="btn ' + (mine === "going" ? "btn-primary" : "btn-quiet") + '" data-action="rsvp" data-id="' + esc(ev.id) + '" data-status="going" aria-pressed="' + (mine === "going") + '">Going</button><button type="button" class="btn ' + (mine === "interested" ? "btn-primary" : "btn-quiet") + '" data-action="rsvp" data-id="' + esc(ev.id) + '" data-status="interested" aria-pressed="' + (mine === "interested") + '">Interested</button>' + (xcall("eventExtra", ev) || "") + del + "</div></article>";
    }).join("");
    return '<div class="wide-wrap"><div class="subtabs"><a href="#/groups">Groups</a><a class="active" href="#/groups/events">Events</a><a href="#/calendar">Calendar</a></div><div class="row" style="justify-content:space-between"><h2 style="font-family:var(--serif);margin:0">Events</h2><button type="button" class="btn btn-primary" data-action="new-event">New event</button></div><div class="cards">' + cards + "</div></div>";
  }
  function groupHTML(id) {
    var g = findGroup(id);
    if (!g) return '<div class="page-wrap"><div class="empty-state"><h2>That group is not on Roses.</h2><a class="btn btn-quiet" href="#/groups">Back to groups</a></div></div>';
    var joined = isMember(g.id);
    var n = memberCount(g.id);
    var posts = state.posts.filter(function (p) { return p.groupId === g.id && !p.replyTo; }).filter(function (p) {
      return xcall("keepGroupPost", { post: p, group: g }) !== false;
    }).sort(function (a, b) {
      var ap = a.id === g.pinnedPost ? 1 : 0;
      var bp = b.id === g.pinnedPost ? 1 : 0;
      if (ap !== bp) return bp - ap;
      var aa = a.announcement ? 1 : 0;
      var bb = b.announcement ? 1 : 0;
      if (aa !== bb) return bb - aa;
      return b.createdAt - a.createdAt;
    });
    var composer = joined
      ? '<form class="composer" data-form="group-post"><input type="hidden" name="group" value="' + esc(g.id) + '"><div style="flex:1"><label>Share with ' + esc(g.name) + '<textarea name="text" maxlength="1000" required></textarea></label><label class="check"><input type="checkbox" name="share" value="1"> Also show on your feed</label><label class="check"><input type="checkbox" name="announce" value="1"> Announcement</label><label class="check"><input type="checkbox" name="question" value="1"> Question</label><label class="check"><input type="checkbox" name="resource" value="1"> Resource</label><button class="btn btn-primary" type="submit">Post</button></div></form>'
      : '<p class="hint">Join this group to post.</p>';
    var rulesBtn = g.createdBy === "me" ? '<button type="button" class="btn btn-quiet" data-action="edit-rules" data-id="' + esc(g.id) + '">Edit rules</button>' : "";
    var del = g.createdBy === "me" ? '<button type="button" class="btn btn-quiet" data-action="delete-group" data-id="' + esc(g.id) + '">Delete group</button>' : "";
    var rules = '<section class="card"><h3>Rules</h3><p>' + (g.rules ? esc(g.rules) : "No rules yet.") + "</p><p class=\"hint\">Rules are stored in this browser.</p></section>";
    var groupTop = xcall("groupTop", g) || "";
    var memberLine = joined ? "You are a member. " : "";
    var maker = profile(g.createdBy) || (g.createdBy === "me" ? getMe() : null);
    var makerLine = maker && maker.handle ? '<p class="meta">Created by @' + esc(maker.handle) + "</p>" : "";
    return '<div class="page-wrap"><p class="meta"><a href="#/groups">Groups</a></p><h2 style="font-family:var(--serif)">' + esc(g.name) + "</h2><p>" + esc(g.description || "") + '</p>' + makerLine + '<p class="meta">' + memberLine + (n === 0 ? "No members yet" : (n === 1 ? "1 member in this browser" : n + " members in this browser")) + '</p><div class="row"><button type="button" class="btn ' + (joined ? "btn-quiet" : "btn-primary") + '" data-action="join-group" data-id="' + esc(g.id) + '">' + (joined ? "Leave" : "Join") + "</button>" + rulesBtn + del + "</div>" + groupTop + rules + composer + posts.map(postCard).join("") + "</div>";
  }

  function pagesHTML() {
    var cats = ["All"];
    state.pages.forEach(function (p) { if (p.category && cats.indexOf(p.category) < 0) cats.push(p.category); });
    var cat = ui.pageCat && cats.indexOf(ui.pageCat) >= 0 ? ui.pageCat : "All";
    var catRow = '<div class="subtabs">' + cats.map(function (name) {
      return '<button type="button" class="' + (name === cat ? "active" : "") + '" data-action="page-cat" data-cat="' + esc(name) + '">' + esc(name) + "</button>";
    }).join("") + "</div>";
    var pages = state.pages.filter(function (p) {
      if (cat !== "All" && p.category !== cat) return false;
      return textHas(ui.q, p.name + " " + p.about + " " + p.category);
    });
    var cards = pages.map(function (p) {
      var on = state.pageFollows.indexOf(p.id) >= 0;
      return '<article class="page-card"><h3><a href="#/page/' + esc(p.id) + '">' + esc(p.name) + "</a></h3><p class=\"meta\">@" + esc(p.handle) + " · " + esc(p.category || "Page") + "</p><p>" + esc(p.about || "") + '</p><p class="meta">' + pageFollowerCount(p.id) + (pageFollowerCount(p.id) === 1 ? " follower" : " followers") + '</p><button type="button" class="btn ' + (on ? "btn-quiet" : "btn-primary") + '" data-action="page-follow" data-id="' + esc(p.id) + '" aria-pressed="' + on + '">' + (on ? "Following" : "Follow") + "</button></article>";
    }).join("");
    return '<div class="wide-wrap"><div class="subtabs"><a class="active" href="#/people">Pages</a><a href="#/people/friends">Friends</a></div><div class="row" style="justify-content:space-between"><h2 style="font-family:var(--serif);margin:0">Pages</h2><button type="button" class="btn btn-primary" data-action="new-page">New page</button></div>' + catRow +
      (cards ? '<div class="cards">' + cards + "</div>" : '<div class="empty-state"><h2>No pages yet.</h2><p>Create a page for your channel, studio, brand, or community.</p></div>') +
      "</div>";
  }
  function pageHTML(id) {
    var page = findPage(id);
    if (!page) return '<div class="page-wrap"><div class="empty-state"><h2>That page is not on Roses.</h2></div></div>';
    var on = state.pageFollows.indexOf(page.id) >= 0;
    var posts = state.posts.filter(function (p) { return p.pageId === page.id && !p.replyTo; }).sort(byNewest);
    var composer = page.ownerId === "me"
      ? '<form class="composer" data-form="page-post"><input type="hidden" name="page" value="' + esc(page.id) + '"><div style="flex:1"><label>Post as ' + esc(page.name) + '<textarea name="text" maxlength="1000" required></textarea></label><button class="btn btn-primary" type="submit">Post</button></div></form>'
      : "";
    var del = page.ownerId === "me" ? '<button type="button" class="btn btn-quiet" data-action="delete-page" data-id="' + esc(page.id) + '">Delete page</button>' : "";
    return '<div class="page-wrap"><p class="meta"><a href="#/people">Pages</a></p><h2 style="font-family:var(--serif)">' + esc(page.name) + "</h2><p class=\"meta\">@" + esc(page.handle) + " · " + esc(page.category || "") + "</p><p>" + esc(page.about || "") + '</p><p class="meta">' + pageFollowerCount(page.id) + " followers</p><div class=\"row\"><button type=\"button\" class=\"btn " + (on ? "btn-quiet" : "btn-primary") + "\" data-action=\"page-follow\" data-id=\"" + esc(page.id) + "\">" + (on ? "Following" : "Follow") + "</button>" + del + "</div>" + composer + (posts.length ? posts.map(postCard).join("") : '<p class="empty">No posts on this page yet.</p>') + "</div>";
  }
  function friendsHTML() {
    var people = state.friendIds.map(profile).filter(Boolean).filter(function (p) {
      return textHas(ui.q, (p.name || "") + " " + (p.handle || ""));
    });
    var cards = people.map(function (p) {
      var on = state.follows.indexOf(p.id) >= 0;
      return '<article class="person-card"><div class="row"><span class="avatar">' + avatarSVG(p, 40) + '</span><div><h3><a href="' + personHref(p) + '">' + esc(p.name) + "</a></h3><p class=\"meta\">@" + esc(p.handle) + '</p></div></div><div class="row"><button type="button" class="btn ' + (on ? "btn-quiet" : "btn-primary") + '" data-action="follow" data-id="' + esc(p.id) + '">' + (on ? "Following" : "Follow") + '</button><button type="button" class="btn btn-quiet" data-action="remove-friend" data-id="' + esc(p.id) + '">Remove</button></div></article>';
    }).join("");
    return '<div class="wide-wrap"><div class="subtabs"><a href="#/people">Pages</a><a class="active" href="#/people/friends">Friends</a></div><div class="row" style="justify-content:space-between"><h2 style="font-family:var(--serif);margin:0">Friends</h2><button type="button" class="btn btn-primary" data-action="new-friend">Add a friend</button></div><p class="hint">Friends you add are saved in this browser.</p>' +
      (cards ? '<div class="cards">' + cards + "</div>" : '<div class="empty-state"><h2>No friends added yet.</h2><p>Add someone you know.</p></div>') + "</div>";
  }

  function profileTabHref(id, tab) {
    if (id === "me") return tab === "videos" ? "#/profile" : "#/profile/" + tab;
    return "#/u/" + id + (tab === "videos" ? "" : "/" + tab);
  }
  function videoTile(v) {
    var visual = (v.mediaType === "image" && v.mediaId) ? '<img alt="" data-media-id="' + esc(v.mediaId) + '">' : stillCanvas(v.clip || "beats");
    var remove = v.authorId === "me" ? '<button type="button" class="pin-btn" data-action="delete-video" data-id="' + esc(v.id) + '">Remove</button><button type="button" class="pin-btn pin-lower" data-action="pin-profile" data-id="' + esc(v.id) + '">Pin</button>' : "";
    return '<a href="#/v/' + esc(v.id) + '">' + visual + "<span>" + esc(v.title || "Clip") + "</span></a>" + remove;
  }
  function profileHTML() {
    var pr = profileRoute();
    var person = profile(pr.id);
    if (!person) return '<div class="page-wrap"><div class="empty-state"><h2>That profile is not on Roses.</h2></div></div>';
    if (person.id === "me") usernameRecord();
    if (pr.tab === "edit" && person.id === "me") return editorHTML();
    var tab = pr.tab || "videos";
    var customBody = null;
    if (["videos", "posts", "media", "boards"].indexOf(tab) < 0) {
      customBody = xcall("profileBody", { person: person, tab: tab });
      if (customBody == null) tab = "videos";
    }
    var followers = followerCount(person.id);
    var following = followingCount(person.id);
    var friends = person.id === "me" ? state.friendIds.length : 0;
    var actions = "";
    var profileUrl = linkFor(personHref(person));
    if (person.id === "me") {
      actions = '<a class="btn btn-primary" href="#/profile/edit">Edit profile</a><button type="button" class="btn btn-live" data-action="go-live"><span class="live-dot"></span>Go Live</button>';
      if (allowExternalSupport() && hasSupport(person)) actions += '<button type="button" class="btn btn-neon" data-action="support-open" data-who="me" data-external-support="1">Donate / Support</button>';
    } else {
      var on = state.follows.indexOf(person.id) >= 0;
      actions = '<button type="button" class="btn ' + (on ? "btn-quiet" : "btn-primary") + '" data-action="follow" data-id="' + esc(person.id) + '" data-follow="' + esc(person.id) + '">' + (on ? "Following" : "Follow") + "</button>";
      if (allowExternalSupport() && hasSupport(person)) actions += '<button type="button" class="btn btn-neon" data-action="support-open" data-who="' + esc(person.id) + '" data-external-support="1">Donate / Support</button>';
    }
    actions += '<button type="button" class="btn btn-quiet" data-action="system-share" data-url="' + esc(profileUrl) + '">Share profile</button>';
    actions += xcall("profileActions", person) || "";
    if (person.id === "me") actions += '<a class="btn btn-quiet" href="#/library">Library</a>';
    var tabs = ["videos", "posts", "media", "boards"].map(function (name) {
      var label = name === "videos" ? "Videos" : name.charAt(0).toUpperCase() + name.slice(1);
      if (name === "videos") label = "Videos";
      return '<a class="' + (tab === name ? "active" : "") + '" href="' + profileTabHref(person.id, name) + '">' + (name === "videos" ? "Videos" : name === "posts" ? "Posts" : name === "media" ? "Media" : "Boards") + "</a>";
    }).join("") + (xcall("profileTabLinks", person) || "");
    var body = "";
    if (customBody != null) body = customBody;
    else if (tab === "posts") {
      var posts = state.posts.filter(function (p) { return !p.replyTo && !p.pageId && p.authorId === person.id; });
      posts.sort(function (a, b) {
        var ap = a.id === person.pinnedPost ? 1 : 0;
        var bp = b.id === person.pinnedPost ? 1 : 0;
        if (ap !== bp) return bp - ap;
        return b.createdAt - a.createdAt;
      });
      body = posts.length ? posts.map(postCard).join("") : '<p class="empty">No notes yet.</p>';
    } else if (tab === "media") {
      var media = [];
      state.videos.forEach(function (v) { if (v.authorId === person.id && v.mediaId) media.push(v); });
      state.posts.forEach(function (p) { if (p.authorId === person.id && p.mediaId && !p.pageId) media.push(p); });
      body = media.length ? '<div class="media-grid">' + media.map(function (item) {
        if (item.caption || item.kind === "clip" || item.kind === "upload" || item.kind === "highlight" || item.kind === "duet" || item.kind === "stitch" || item.title) {
          if (item.duration || item.clip || item.kind === "highlight" || item.kind === "upload" || item.kind === "duet") {
            return '<a href="#/v/' + esc(item.id) + '">' + (item.mediaType === "video" ? stillCanvas("beats") : '<img alt="" data-media-id="' + esc(item.mediaId) + '">') + "</a>";
          }
        }
        return '<a href="#/p/' + esc(item.id) + '">' + (item.mediaType === "video" ? '<video data-media-id="' + esc(item.mediaId) + '" muted></video>' : '<img alt="" data-media-id="' + esc(item.mediaId) + '">') + "</a>";
      }).join("") + "</div>" : '<p class="empty">No photos or videos yet.</p>';
    } else if (tab === "boards") {
      if (person.id !== "me") body = '<p class="empty">No boards to show.</p>';
      else if (!state.boards.length) body = '<p class="empty">No boards yet. Create one from Boards.</p>';
      else body = '<div class="cards">' + state.boards.map(function (b) {
        var n = state.pins.filter(function (p) { return p.boardId === b.id; }).length;
        return '<a class="board-chip" href="#/boards/' + esc(b.id) + '"><strong>' + esc(b.name) + "</strong><span class=\"meta\">" + n + " pins</span></a>";
      }).join("") + "</div>";
    } else {
      var vids = state.videos.filter(function (v) { return v.authorId === person.id; }).sort(byNewest);
      if (person.pinnedVideo) {
        vids.sort(function (a, b) { return (a.id === person.pinnedVideo ? -1 : 0) - (b.id === person.pinnedVideo ? -1 : 0); });
      }
      var kept = (state.highlights || []).filter(function (item) { return item.authorId === person.id; });
      var keptRow = kept.length ? '<div class="board-row">' + kept.map(function (item) {
        return '<article class="board-chip"><strong>Highlight</strong><span class="meta">' + esc((item.text || "Kept story").slice(0, 60)) + "</span></article>";
      }).join("") + "</div>" : "";
      body = keptRow + (vids.length ? '<div class="video-grid">' + vids.map(function (v) {
        return '<div style="position:relative">' + videoTile(v) + "</div>";
      }).join("") + "</div>" : '<p class="empty">No videos yet.</p>');
    }
    var followingLine = "";
    if (person.id === "me" && state.follows.length) {
      followingLine = '<p class="meta">Following ' + state.follows.map(function (id) {
        var fp = profile(id);
        return fp ? '<a href="' + personHref(fp) + '">@' + esc(fp.handle) + "</a>" : "";
      }).filter(Boolean).join(", ") + "</p>";
    }
    var groupsLine = "";
    if (person.id === "me") {
      var joined = state.groups.filter(function (g) { return isMember(g.id); });
      if (joined.length) {
        groupsLine = '<p class="meta">Groups · ' + joined.map(function (g) { return '<a href="#/group/' + esc(g.id) + '">' + esc(g.name) + "</a>"; }).join(", ") + "</p>";
      }
    }
    var whoBits = [person.pronouns, person.location].filter(Boolean);
    var whoMeta = whoBits.length ? '<p class="meta">' + esc(whoBits.join(" · ")) + "</p>" : "";
    var linkLine = "";
    if (person.link && /^https?:\/\//i.test(person.link)) linkLine = '<p><a href="' + esc(person.link) + '" target="_blank" rel="noopener noreferrer">' + esc(String(person.link).replace(/^https?:\/\//, "").slice(0, 48)) + "</a></p>";
    var headExtra = whoMeta + linkLine + (xcall("profileHead", person) || "");
    var videoN = state.videos.filter(function (v) { return v.authorId === person.id; }).length;
    var noteN = state.posts.filter(function (p) { return p.authorId === person.id && !p.replyTo; }).length;
    var watchedMin = 0;
    if (person.id === "me") {
      (state.history || []).forEach(function (item) {
        var clip = videoById(item.id);
        watchedMin += ((clip && clip.duration) || 12) * (item.progress || 0) / 60;
      });
    }
    var friendStat = person.id === "me" ? '<div><strong>' + friends + '</strong><span>Friends</span></div>' : "";
    var videoStat = '<div><strong>' + videoN + '</strong><span>Videos</span></div><div><strong>' + noteN + '</strong><span>Notes</span></div>' +
      (person.id === "me" ? '<div><strong>' + Math.round(watchedMin) + '</strong><span>Min watched</span></div>' : "");
    var usernameBlock = person.id === "me" ? usernameFieldsHTML("username") : "";
    return '<div class="page-wrap"><div class="profile-head"><span class="avatar lg">' + avatarSVG(person, 84) + '</span><div><h2>' + esc(person.name || "Creator") + '</h2><p class="meta">@' + esc(person.handle || "") + "</p><p>" + (person.bio ? linkify(person.bio) : "") + "</p>" + headExtra + '<div class="stats"><div><strong>' + followers + '</strong><span>Followers</span></div><div><strong>' + following + '</strong><span>Following</span></div>' + videoStat + friendStat + "</div>" + followingLine + groupsLine + '<div class="row">' + actions + "</div></div></div>" + usernameBlock + '<div class="tabs">' + tabs + "</div>" + body + "</div>";
  }
  function editorHTML() {
    var me = getMe();
    var accents = ACCENT_IDS.map(function (id) {
      var c = ACCENTS[id];
      return '<label class="swatch"><input type="radio" name="accent" value="' + id + '"' + (me.accent === id ? " checked" : "") + '><i style="background:' + c.a + '"></i>' + id + "</label>";
    }).join("");
    var avatars = "";
    for (var i = 0; i < 6; i++) {
      avatars += '<label class="choice"><input type="radio" name="avatar" value="' + i + '"' + (me.avatar === i ? " checked" : "") + "><span class=\"avatar sm\">" + avatarSVG({ accent: me.accent, avatar: i }, 32) + "</span></label>";
    }
    var ios = "";
    if (iosApp()) {
      ios = '<label class="check"><input type="checkbox" name="showExternalSupport"' + (state.settings.showExternalSupport ? " checked" : "") + "> Show external support links</label><p class=\"hint\">External support links stay off in the iOS app unless you turn them on. App Store rules may still require an Apple entitlement before a build ships with them visible. Roses does not take a payment inside the app.</p>";
    }
    var uname = usernameStatus();
    var handleLock = uname.locked ? " disabled" : "";
    return '<div class="page-wrap"><form class="editor" data-form="profile"><h2 style="font-family:var(--serif);margin-top:0">Edit profile</h2>' +
      '<label>Display name<input name="name" required maxlength="40" value="' + esc(me.name) + '" autocomplete="nickname"></label>' +
      '<label>Username<span class="username-field"><span aria-hidden="true">@</span><input name="handle" required maxlength="26" value="' + esc(me.handle) + '" autocomplete="username" spellcheck="false"' + handleLock + "></span></label>" +
      '<p class="username-feedback" data-username-feedback>' + esc(uname.locked ? "This username is locked." : usernameFeedbackText(me.handle)) + "</p>" +
      '<p class="hint">' + esc(uname.text) + " No account or login is required.</p>" +
      usernameHistoryHTML(usernameRecord()) +
      '<label>Bio<textarea name="bio" maxlength="280">' + esc(me.bio || "") + "</textarea></label>" +
      "<p class=\"hint\">Accent</p><div class=\"swatches\">" + accents + "</div>" +
      "<p class=\"hint\">Avatar</p><div class=\"choices\">" + avatars + "</div>" +
      '<label>Pronouns<input name="pronouns" maxlength="40" value="' + esc(me.pronouns || "") + '" placeholder="Optional" autocomplete="off"></label>' +
      '<label>Location<input name="location" maxlength="60" value="' + esc(me.location || "") + '" placeholder="Optional" autocomplete="off"></label>' +
      '<label>Link<input name="link" maxlength="200" value="' + esc(me.link || "") + '" placeholder="https://" inputmode="url" autocomplete="off"></label>' +
      '<label class="check"><input type="checkbox" name="loop"' + (state.settings.loop !== false ? " checked" : "") + "> Loop clips</label>" +
      '<p class="hint">Appearance</p><div class="choices"><label class="choice"><input type="radio" name="theme" value="light"' + (state.settings.theme !== "dark" ? " checked" : "") + "><span>Light</span></label><label class=\"choice\"><input type=\"radio\" name=\"theme\" value=\"dark\"" + (state.settings.theme === "dark" ? " checked" : "") + "><span>Dark</span></label></div>" +
      "<h3>Support links</h3><p class=\"hint\">Saved in this browser only. Roses never asks for a card number, password, or passkey, and it does not take the payment.</p>" +
      '<label>X Money handle<input name="xMoney" maxlength="16" value="' + esc(me.xMoney || "") + '" placeholder="@yourname" autocomplete="off"><span class="hint">The @name you use on X, such as @yourname</span></label>' +
      '<label>PayPal<input name="paypal" maxlength="80" value="' + esc(me.paypal || "") + '" placeholder="PayPal.me name" autocomplete="off"></label>' +
      '<label>Venmo<input name="venmo" maxlength="40" value="' + esc(me.venmo || "") + '" placeholder="Venmo username" autocomplete="off"></label>' +
      '<label>Chime<input name="chime" maxlength="40" value="' + esc(me.chime || "") + '" placeholder="$Cashtag" autocomplete="off"></label>' +
      '<label>Note<textarea name="donateNote" maxlength="140" placeholder="What this support is for">' + esc(me.donateNote || "") + "</textarea></label>" +
      ios +
      '<div class="row"><button class="btn btn-primary" type="submit">Save profile</button><a class="btn btn-quiet" href="#/profile">Cancel</a><button type="button" class="btn btn-quiet danger" data-action="reset-ask">Reset this browser</button></div></form></div>';
  }

  function nowRailHTML() {
    var rooms = listedRooms().slice(0, 3);
    var roomBits = rooms.length ? rooms.map(function (room) {
      var action = room.mine ? "resume-live" : "watch-live";
      var goal = room.goal ? " · " + (room.roses || 0) + "/" + room.goal : "";
      return '<button type="button" class="now-live" data-action="' + action + '" data-room="' + esc(room.id) + '"><span class="live-dot"></span><span><strong>' + esc(room.title || "Live") + "</strong><span>" + esc(whoLine(room.name, room.handle)) + esc(goal) + "</span></span></button>";
    }).join("") : '<p class="meta">No one is live right now.</p>';
    var upcoming = state.events.slice().sort(function (a, b) { return a.when - b.when; });
    var next = null;
    for (var i = 0; i < upcoming.length; i++) if (upcoming[i].when >= Date.now() - 3600000) { next = upcoming[i]; break; }
    if (!next && upcoming.length) next = upcoming[upcoming.length - 1];
    var eventBit = next ? '<a class="now-card" href="#/groups/events"><strong>' + esc(next.name) + "</strong><span>" + esc(untilLabel(next.when)) + "</span></a>" : '<p class="meta">No events yet.</p>';
    var drafts = (state.drafts || []).length;
    var historyN = (state.history || []).length;
    var saved = (state.pins || []).length;
    return '<div class="now-head"><h2>Now</h2><button type="button" class="icon-btn" data-action="close-now" aria-label="Close">' + icon("close") + "</button></div>" +
      '<p class="hint">For You puts clips you have not finished first. Counts on this device are only the ones stored here.</p>' +
      "<h3>Live</h3>" + roomBits +
      "<h3>Next event</h3>" + eventBit +
      '<h3>Library</h3><a class="now-card" href="#/library"><strong>Saved, history, drafts</strong><span>' + saved + " saved · " + historyN + " watched · " + drafts + " drafts</span></a>" + (xcall("nowExtra") || "");
  }
  function paintRail() {
    var rail = document.getElementById("now-rail");
    if (!rail) return;
    var html = nowRailHTML();
    if (rail.getAttribute("data-sig") === html) return;
    rail.setAttribute("data-sig", html);
    rail.innerHTML = html;
  }
  function rememberSearch(q) {
    var text = String(q || "").trim();
    if (!text) return;
    state.recentSearches = (state.recentSearches || []).filter(function (item) { return item.toLowerCase() !== text.toLowerCase(); });
    state.recentSearches.unshift(text.slice(0, 80));
    if (state.recentSearches.length > 8) state.recentSearches.length = 8;
    save();
  }
  function findHTML() {
    var q = "";
    try { q = decodeURIComponent(route().a || ""); } catch (e) { q = route().a || ""; }
    q = q.replace(/\+/g, " ").trim();
    if (!q) {
      var recent = (state.recentSearches || []).map(function (item) {
        return '<a class="board-chip" href="#/find/' + encodeURIComponent(item) + '">' + esc(item) + "</a>";
      }).join("");
      return '<div class="page-wrap">' + (xcall("findChrome", "") || "") + '<h2 class="section-label">Search Roses</h2><p class="hint">Search looks through clips, notes, people, groups, pages, boards, events, and lives in this browser, plus public rooms the directory can see.</p>' +
        (recent ? '<div class="board-row">' + recent + "</div>" : '<p class="empty">Recent searches show up here.</p>') + "</div>";
    }
    var needle = q.toLowerCase();
    function hit(blob) { return String(blob || "").toLowerCase().indexOf(needle) >= 0; }
    var lives = listedRooms().filter(function (room) { return hit((room.title || "") + " " + (room.name || "") + " " + (room.handle || "")); });
    var clips = state.videos.filter(function (v) { return !clipHidden(v.id) && !personHidden(v.authorId) && !textMuted((v.title || "") + " " + (v.caption || "")) && hit((v.title || "") + " " + (v.caption || "") + " " + ((profile(v.authorId) || {}).name || "") + " " + ((profile(v.authorId) || {}).handle || "")); });
    var notes = state.posts.filter(function (p) { return !p.replyTo && !personHidden(p.authorId) && !textMuted(p.text) && hit(p.text || ""); });
    var people = Object.keys(state.profiles).map(function (id) { return state.profiles[id]; }).filter(function (p) { return p && !personHidden(p.id) && hit((p.name || "") + " " + (p.handle || "") + " " + (p.bio || "")); });
    var groups = state.groups.filter(function (g) { return hit(g.name + " " + (g.description || "") + " " + (g.rules || "")); });
    var pages = state.pages.filter(function (p) { return hit(p.name + " " + p.handle + " " + (p.about || "")); });
    var boards = state.boards.filter(function (b) { return !b.secret && hit(b.name + " " + (b.description || "")); });
    var events = state.events.filter(function (ev) { return hit(ev.name + " " + (ev.details || "")); });
    function block(title, inner) { return inner ? '<section class="search-block"><h3>' + esc(title) + "</h3>" + inner + "</section>" : ""; }
    var liveInner = lives.map(function (room) {
      var action = room.mine ? "resume-live" : "watch-live";
      return '<button type="button" class="search-row" data-action="' + action + '" data-room="' + esc(room.id) + '"><strong>' + esc(room.title || "Live") + "</strong><span>" + esc(whoLine(room.name, room.handle)) + "</span></button>";
    }).join("");
    var clipInner = clips.map(function (v) {
      return '<a class="search-row" href="#/v/' + esc(v.id) + '"><strong>' + esc(v.title || "Clip") + "</strong><span>" + esc(v.caption || "") + "</span></a>";
    }).join("");
    var noteInner = notes.map(function (p) {
      return '<a class="search-row" href="#/p/' + esc(p.id) + '"><strong>' + esc((p.text || "").slice(0, 80)) + "</strong></a>";
    }).join("");
    var peopleInner = people.map(function (p) {
      return '<a class="search-row" href="' + personHref(p) + '"><strong>' + esc(p.name || "Creator") + "</strong><span>@" + esc(p.handle || "") + "</span></a>";
    }).join("");
    var groupInner = groups.map(function (g) { return '<a class="search-row" href="#/group/' + esc(g.id) + '"><strong>' + esc(g.name) + "</strong></a>"; }).join("");
    var pageInner = pages.map(function (p) { return '<a class="search-row" href="#/page/' + esc(p.id) + '"><strong>' + esc(p.name) + "</strong><span>@" + esc(p.handle) + "</span></a>"; }).join("");
    var boardInner = boards.map(function (b) { return '<a class="search-row" href="#/boards/' + esc(b.id) + '"><strong>' + esc(b.name) + "</strong></a>"; }).join("");
    var eventInner = events.map(function (ev) { return '<a class="search-row" href="#/groups/events"><strong>' + esc(ev.name) + "</strong><span>" + esc(untilLabel(ev.when)) + "</span></a>"; }).join("");
    var type = ui.findType || "";
    function use(name) { return !type || type === name; }
    var body = (use("live") ? block("Live", liveInner) : "") + (use("clips") ? block("Clips", clipInner) : "") + (use("notes") ? block("Notes", noteInner) : "") + (use("people") ? block("People", peopleInner) : "") + (use("groups") ? block("Groups", groupInner) : "") + (use("pages") ? block("Pages", pageInner) : "") + (use("boards") ? block("Boards", boardInner) : "") + (use("events") ? block("Events", eventInner) : "");
    return '<div class="page-wrap">' + (xcall("findChrome", q) || "") + '<h2 class="section-label">Results for “' + esc(q) + '”</h2>' + (body || '<div class="empty-state"><h2>Nothing matched.</h2></div>') + "</div>";
  }
  function tagHTML() {
    var tag = String(route().a || "").toLowerCase().replace(/[^a-z0-9_]/g, "");
    if (!tag) return '<div class="page-wrap"><div class="empty-state"><h2>That tag is empty.</h2></div></div>';
    var clips = state.videos.filter(function (v) { return !clipHidden(v.id) && ((v.tags || []).indexOf(tag) >= 0 || String(v.caption || "").toLowerCase().indexOf("#" + tag) >= 0); });
    var notes = state.posts.filter(function (p) { return !p.replyTo && ((p.tags || []).indexOf(tag) >= 0 || String(p.text || "").toLowerCase().indexOf("#" + tag) >= 0); });
    var clipBits = clips.map(function (v) { return '<a class="search-row" href="#/v/' + esc(v.id) + '"><strong>' + esc(v.title || "Clip") + "</strong><span>" + esc(v.caption || "") + "</span></a>"; }).join("");
    var noteBits = notes.map(function (p) { return '<a class="search-row" href="#/p/' + esc(p.id) + '"><strong>' + esc((p.text || "").slice(0, 120)) + "</strong></a>"; }).join("");
    return '<div class="page-wrap"><h2 class="section-label">#' + esc(tag) + "</h2><p class=\"hint\">Clips and notes on this device that use this tag.</p><div class=\"row\">" + (xcall("tagTools", tag) || "") + "</div>" +
      (clipBits ? "<h3>Clips</h3>" + clipBits : "") + (noteBits ? "<h3>Notes</h3>" + noteBits : "") +
      (!clipBits && !noteBits ? '<div class="empty-state"><h2>No clips or notes use that tag yet.</h2></div>' : "") + "</div>";
  }
  function libraryHTML() {
    var pins = state.pins || [];
    var pinBits = pins.map(function (pin) {
      if (pin.kind === "video") {
        var v = videoById(pin.refId);
        if (!v) return "";
        return '<a class="search-row" href="#/v/' + esc(v.id) + '"><strong>' + esc(v.title || "Clip") + "</strong><span>" + esc(pin.note || "Saved to a board") + "</span></a>";
      }
      var post = postById(pin.refId);
      if (!post) return "";
      return '<a class="search-row" href="#/p/' + esc(post.id) + '"><strong>' + esc((post.text || "Note").slice(0, 80)) + "</strong><span>" + esc(pin.note || "Saved to a board") + "</span></a>";
    }).join("");
    var historyBits = (state.history || []).map(function (item) {
      var v = videoById(item.id);
      if (!v) return "";
      var pct = Math.round((item.progress || 0) * 100);
      return '<div class="search-row"><a href="#/v/' + esc(v.id) + '"><strong>' + esc(v.title || "Clip") + "</strong><span>" + pct + "% watched · " + esc(ago(item.at)) + '</span></a><button type="button" class="btn btn-quiet" data-action="drop-history" data-id="' + esc(item.id) + '">Remove</button></div>';
    }).join("");
    var highlightBits = (state.highlights || []).map(function (item) {
      return '<article class="card"><strong>' + esc((profile(item.authorId) || {}).name || "Story") + "</strong><p>" + esc(item.text || "Highlight") + '</p><p class="meta">Kept ' + esc(ago(item.keptAt || item.createdAt)) + '</p><div class="row"><button type="button" class="btn btn-quiet" data-action="highlight-open" data-id="' + esc(item.id) + '">Open</button><button type="button" class="btn btn-quiet" data-action="drop-highlight" data-id="' + esc(item.id) + '">Remove</button></div></article>';
    }).join("");
    var draftBits = (state.drafts || []).map(function (item) {
      return '<article class="card"><p>' + esc(item.text || "") + '</p><div class="row"><button type="button" class="btn btn-primary" data-action="use-draft" data-id="' + esc(item.id) + '">Use in composer</button><button type="button" class="btn btn-quiet" data-action="drop-draft" data-id="' + esc(item.id) + '">Delete</button></div></article>';
    }).join("");
    var hiddenBits = (state.hiddenVideos || []).map(function (id) {
      var v = videoById(id);
      if (!v) return "";
      return '<div class="search-row"><strong>' + esc(v.title || "Clip") + '</strong><button type="button" class="btn btn-quiet" data-action="restore-video" data-id="' + esc(id) + '">Show again</button></div>';
    }).join("");
    function section(title, inner, empty) {
      return "<h3>" + title + "</h3>" + (inner || '<p class="empty">' + empty + "</p>");
    }
    return '<div class="page-wrap"><h2 class="section-label">Library</h2><p class="hint">Saved pins, watch history, story highlights, drafts, and hidden clips stay in this browser.</p>' +
      section("Saved", pinBits, "Pin a clip or note to see it here.") +
      section("Watch history", historyBits, "Clips you play are listed here.") +
      section("Story highlights", highlightBits, "Open a story and keep it to save it past a day.") +
      section("Drafts", draftBits, "Save a note from the feed composer.") +
      section("Hidden clips", hiddenBits, "Hidden clips leave For You until you show them again.") +
      (xcall("libraryExtra") || "") +
      "</div>";
  }
  function viewHTML() {
    var r = route();
    var custom = xcall("view", r);
    if (typeof custom === "string") return custom;
    if (r.name === "home" || r.name === "v" || r.name === "watch") return homeHTML();
    if (r.name === "feed" || r.name === "p") return feedHTML();
    if (r.name === "boards") return boardsHTML();
    if (r.name === "find") return findHTML();
    if (r.name === "tag") return tagHTML();
    if (r.name === "library") return libraryHTML();
    if (r.name === "group") return groupHTML(r.a);
    if (r.name === "groups") return r.a === "events" ? eventsHTML() : groupsHTML();
    if (r.name === "page") return pageHTML(r.a);
    if (r.name === "people") return r.a === "friends" ? friendsHTML() : pagesHTML();
    if (r.name === "profile" || r.name === "u") return profileHTML();
    return homeHTML();
  }

  function destroyPlayers() {
    for (var i = 0; i < playerList.length; i++) playerList[i].destroy();
    playerList = [];
  }
  function paintTransport(card, playing) {
    var buttons = card.querySelectorAll('[data-action="play-toggle"]');
    for (var i = 0; i < buttons.length; i++) {
      var big = buttons[i].classList.contains("big-play");
      if (big) buttons[i].hidden = !!playing;
      buttons[i].setAttribute("aria-label", playing ? "Pause" : "Play");
      if (!big || !playing) buttons[i].innerHTML = icon(playing ? "pause" : "play");
    }
    var rounds = card.querySelectorAll(".vcontrols [data-action='play-toggle']");
    for (var j = 0; j < rounds.length; j++) rounds[j].innerHTML = icon(playing ? "pause" : "play");
  }
  function makePlayer(card, rec) {
    var api = {
      card: card,
      rec: rec,
      p: 0.35,
      acc: 0,
      t0: 0,
      playing: false,
      played: false,
      raf: 0,
      phase: ""
    };
    var saved = progressMap[rec.id];
    var durMs = (rec.duration || 12) * 1000;
    api.acc = typeof saved === "number" ? saved : 0.35 * durMs;
    api.frameBound = function (now) { api.frame(now); };
    api.clockVideo = function () {
      if (rec.mediaType !== "video") return null;
      if (rec.kind === "stitch" || rec.kind === "duet") return null;
      return card.querySelector("video[data-pane='base']");
    };
    api.syncVideos = function () {
      var videos = card.querySelectorAll("video");
      for (var i = 0; i < videos.length; i++) {
        var v = videos[i];
        var layer = v.closest("[data-layer]");
        var active = !layer || !layer.classList.contains("off");
        if (!v.hasAttribute("data-keep-muted")) v.muted = !!state.settings.muted;
        try { v.playbackRate = state.settings.rate || 1; } catch (eRate) {}
        if (active && api.playing) {
          var pr = v.play();
          if (pr && pr.catch) pr.catch(function () {});
        } else v.pause();
      }
    };
    api.paintPane = function (pane, p) {
      var src = pane === "response" ? responseSource(rec) : baseSource(rec);
      var canvas = card.querySelector('canvas[data-pane="' + pane + '"]');
      if (!canvas) return;
      if (src.mediaType === "video") return;
      if (src.mediaType === "image") Clips.drawImageFrame(canvas, imageCache[src.mediaId], p, src.clip || "beats");
      else Clips.drawClipFrame(canvas, src.clip || "beats", p);
    };
    api.draw = function (p) {
      api.p = p;
      if (rec.kind === "stitch") {
        var phase = p < 0.5 ? "base" : "response";
        var local = phase === "base" ? (0.5 + p) : ((p - 0.5) * 2);
        if (api.phase !== phase) {
          api.phase = phase;
          var label = card.querySelector(".phase-label");
          if (label) label.textContent = phase === "base" ? "Their ending" : "Your stitch";
          var layers = card.querySelectorAll("[data-layer]");
          for (var i = 0; i < layers.length; i++) layers[i].classList.toggle("off", layers[i].getAttribute("data-layer") !== phase);
          api.syncVideos();
        }
        api.paintPane(phase, local);
        return;
      }
      if (rec.kind === "duet") {
        api.paintPane("base", p);
        api.paintPane("response", p);
        return;
      }
      api.paintPane("base", p);
    };
    api.frame = function (now) {
      if (!api.playing) return;
      var clock = api.clockVideo();
      if (clock && clock.duration && isFinite(clock.duration) && clock.currentTime >= 0) {
        api.p = Math.min(0.999, clock.currentTime / clock.duration);
      } else {
        var elapsed = api.acc + (now - api.t0);
        api.p = (elapsed % durMs) / durMs;
      }
      api.draw(api.p);
      var range = card.querySelector(".scrub");
      if (range && document.activeElement !== range) range.value = String(Math.round(api.p * 1000));
      api.raf = requestAnimationFrame(api.frameBound);
    };
    api.play = function () {
      if (api.playing) return;
      if (!motionOK()) {
        api.draw(typeof api.p === "number" ? api.p : 0.42);
        paintTransport(card, false);
        return;
      }
      api.playing = true;
      api.played = true;
      api.t0 = performance.now();
      api.syncVideos();
      paintTransport(card, true);
      api.raf = requestAnimationFrame(api.frameBound);
    };
    api.pause = function () {
      if (!api.playing) {
        paintTransport(card, false);
        return;
      }
      api.playing = false;
      if (api.raf) cancelAnimationFrame(api.raf);
      api.acc = (api.acc + (performance.now() - api.t0)) % durMs;
      api.syncVideos();
      paintTransport(card, false);
    };
    api.toggle = function () { if (api.playing) api.pause(); else api.play(); };
    api.seek = function (fraction) {
      api.acc = fraction * durMs;
      api.t0 = performance.now();
      api.phase = "";
      api.draw(fraction);
      var videos = card.querySelectorAll("video");
      for (var i = 0; i < videos.length; i++) {
        var v = videos[i];
        if (v.duration && isFinite(v.duration)) {
          try { v.currentTime = fraction * v.duration; } catch (e) {}
        }
      }
    };
    api.resize = function () { api.draw(api.p || 0.35); };
    api.destroy = function () {
      if (api.playing) api.acc = (api.acc + (performance.now() - api.t0)) % durMs;
      api.playing = false;
      if (api.raf) cancelAnimationFrame(api.raf);
      progressMap[rec.id] = api.acc;
      if (api.played) rememberWatch(rec.id, api.p || (api.acc / durMs));
      var videos = card.querySelectorAll("video");
      for (var i = 0; i < videos.length; i++) videos[i].pause();
    };
    api.draw(api.acc / durMs);
    paintTransport(card, false);
    card._player = api;
    return api;
  }
  function sizeCards() {
    var stage = document.querySelector(".stage");
    if (!stage) return;
    var h = stage.clientHeight;
    if (h < 80) h = Math.max(240, window.innerHeight - 80);
    var cards = stage.querySelectorAll(".vcard");
    for (var i = 0; i < cards.length; i++) cards[i].style.height = h + "px";
  }
  function drawStills(root) {
    if (!root) return;
    var list = root.querySelectorAll("canvas[data-still]");
    for (var i = 0; i < list.length; i++) {
      if (list[i].width < 2) { list[i].width = 360; list[i].height = 480; }
      Clips.drawClipFrame(list[i], list[i].getAttribute("data-still") || "beats", 0.42);
    }
  }
  function mountPlayers() {
    destroyPlayers();
    var cards = document.querySelectorAll(".stage .vcard");
    for (var i = 0; i < cards.length; i++) {
      var rec = videoById(cards[i].getAttribute("data-video"));
      if (!rec) continue;
      playerList.push(makePlayer(cards[i], rec));
    }
  }
  function syncPlayback() {
    if ((liveSession && !liveSession.min) || watchSession) {
      for (var n = 0; n < playerList.length; n++) if (playerList[n].playing) playerList[n].pause();
      return;
    }
    var stage = document.querySelector(".stage");
    if (!stage) return;
    var cards = stage.querySelectorAll(".vcard");
    var best = null;
    var bestRatio = 0;
    var stageRect = stage.getBoundingClientRect();
    for (var i = 0; i < cards.length; i++) {
      var r = cards[i].getBoundingClientRect();
      var vis = Math.min(r.bottom, stageRect.bottom) - Math.max(r.top, stageRect.top);
      var ratio = r.height ? vis / r.height : 0;
      if (ratio > bestRatio) { bestRatio = ratio; best = cards[i]; }
    }
    for (var j = 0; j < playerList.length; j++) {
      var p = playerList[j];
      if (p.card === best && bestRatio > 0.55) { if (!p.playing) p.play(); }
      else if (p.playing) p.pause();
    }
  }
  function hydrateMedia(root) {
    if (!root) return;
    var nodes = root.querySelectorAll("[data-media-id]");
    Array.prototype.forEach.call(nodes, function (node) {
      var id = node.getAttribute("data-media-id");
      if (!id) return;
      mediaURL(id).then(function (url) {
        if (!url || !node.isConnected) return;
        if (node.tagName === "IMG" || node.tagName === "VIDEO") {
          node.src = url;
          if (node.tagName === "VIDEO" && node.hasAttribute("data-autoplay")) {
            node.muted = true;
            var pr = node.play();
            if (pr && pr.catch) pr.catch(function () {});
          }
          return;
        }
        if (node.tagName === "CANVAS") {
          if (imageCache[id]) return;
          var image = new Image();
          image.onload = function () {
            imageCache[id] = image;
            var card = node.closest(".vcard");
            if (card && card._player) card._player.resize();
          };
          image.src = url;
        }
      }).catch(function () {});
    });
  }
  function afterPaint(gen, keep, sv, ss) {
    var view = document.getElementById("view");
    requestAnimationFrame(function () {
      if (gen !== paintGen) return;
      sizeCards();
      drawStills(view);
      drawStills(document.getElementById("live-root"));
      mountPlayers();
      if (keep) {
        if (view) view.scrollTop = sv || 0;
        var stage = document.querySelector(".stage");
        if (stage) stage.scrollTop = ss || 0;
      }
      var r = route();
      if (r.name === "v" && r.a) {
        var el = document.querySelector('.vcard[data-video="' + r.a + '"]');
        if (el) el.scrollIntoView();
      }
      if (r.name === "p" && r.a) {
        var post = document.getElementById("post-" + r.a);
        if (post && post.scrollIntoView) post.scrollIntoView({ block: "center" });
      }
      hydrateMedia(view);
      var stageEl = document.querySelector(".stage");
      if (stageEl) {
        stageEl.addEventListener("scroll", function () {
          if (scrollTick) return;
          scrollTick = requestAnimationFrame(function () {
            scrollTick = 0;
            syncPlayback();
          });
        }, { passive: true });
      }
      syncPlayback();
      if (ui.focusComposer) {
        var composer = document.getElementById("composer");
        if (composer) composer.focus();
        ui.focusComposer = false;
      }
    });
  }
  function fillView(opts) {
    var gen = ++paintGen;
    var keep = !!(opts && opts.keepScroll);
    var view = document.getElementById("view");
    var stage = document.querySelector(".stage");
    var sv = keep && view ? view.scrollTop : 0;
    var ss = keep && stage ? stage.scrollTop : 0;
    destroyPlayers();
    view.className = isVideoFeed() ? "view view-home" : "view";
    view.innerHTML = viewHTML();
    if (homeTab() === "live") liveListSig = liveSig();
    afterPaint(gen, keep, sv, ss);
    updateComposerCount();
  }
  function renderAll() {
    clearTimeout(searchTimer);
    if (!shellReady) buildShell();
    var r = route();
    var key = r.name + "/" + r.a + "/" + r.b;
    if (key !== ui.navKey) {
      ui.q = "";
      ui.tag = "";
      ui.navKey = key;
      ui.draft = state.composerDraft || "";
    }
    syncDirectory();
    updateNav();
    fillTopbar();
    fillView({ keepScroll: false });
    paintRail();
    syncBodyClass();
    updateIdentity();
    document.title = r.name === "home" || r.name === "v" ? "Roses" : "Roses";
    if (r.name === "feed" || r.name === "p") document.title = "Feed · Roses";
    else if (r.name === "boards") document.title = "Boards · Roses";
    else if (r.name === "groups" || r.name === "group") document.title = "Groups · Roses";
    else if (r.name === "people" || r.name === "page") document.title = "People · Roses";
    else if (r.name === "profile" || r.name === "u") document.title = "Profile · Roses";
    else if (r.name === "watch") document.title = "Live · Roses";
    else if (r.name === "library") document.title = "Library · Roses";
    else if (r.name === "find") document.title = "Search · Roses";
    else if (r.name === "tag") document.title = "#" + (r.a || "tag") + " · Roses";
    else if (r.name === "explore") document.title = "Explore · Roses";
    else if (r.name === "inbox") document.title = "Inbox · Roses";
    else if (r.name === "messages") document.title = "Messages · Roses";
    else if (r.name === "saved") document.title = "Saved · Roses";
    else if (r.name === "lists" || r.name === "list") document.title = "Lists · Roses";
    else if (r.name === "playlists" || r.name === "playlist" || r.name === "queue") document.title = "Watch · Roses";
    else if (r.name === "settings") document.title = "Settings · Roses";
    else if (r.name === "insights") document.title = "Insights · Roses";
    else if (r.name === "calendar") document.title = "Calendar · Roses";
    else if (r.name === "family") document.title = "Related · Roses";
    else if (r.name === "gallery") document.title = "Group media · Roses";
    else if (r.name === "series") document.title = "Series · Roses";
    else if (r.name === "templates") document.title = "Templates · Roses";
    else if (r.name === "folders") document.title = "Folders · Roses";
    else if (r.name === "desk") document.title = "Live desk · Roses";
    else if (r.name === "prep") document.title = "Event tasks · Roses";
    else if (r.name === "drafts") document.title = "Story drafts · Roses";
    else if (r.name === "highlights") document.title = "Highlights · Roses";
    else if (r.name === "close") document.title = "Close friends · Roses";
    else if (r.name === "digest") document.title = "Group digest · Roses";
    else if (r.name === "links") document.title = "Links · Roses";
    else if (r.name === "import") document.title = "Import · Roses";
    else if (r.name === "labels") document.title = "Labeled drafts · Roses";
    else if (r.name === "files") document.title = "Group files · Roses";
    else if (r.name === "later") document.title = "Watch later · Roses";
    else if (r.name === "searches") document.title = "Saved searches · Roses";
    else if (r.name === "agenda") document.title = "Agendas · Roses";
    else if (r.name === "replies") document.title = "Story replies · Roses";
    else if (r.name === "read") document.title = "Read later · Roses";
    else if (r.name === "history") document.title = "Watch history · Roses";
    else if (r.name === "status") document.title = "Status · Roses";
    else if (r.name === "rundown") document.title = "Rundown · Roses";
    else if (r.name === "horder") document.title = "Highlight order · Roses";
    else if (r.name === "tools") document.title = "Tools · Roses";
    else if (r.name === "rehearse") document.title = "Rehearsal · Roses";
    else if (r.name === "collage") document.title = "Collage · Roses";
    else if (r.name === "cuts") document.title = "Cut lists · Roses";
    else {
      var pageTitle = xcall("pageTitle", r);
      if (pageTitle) document.title = pageTitle + " · Roses";
    }
    maybeOpenRoutedWatch();
  }
  function goHome() {
    ui.scrollWant = 0;
    if ((location.hash || "#/home") === "#/home") renderAll();
    else location.hash = "#/home";
  }

  function modalWrap(title, body, drawer) {
    return '<div class="modal-back' + (drawer ? " drawer-back" : "") + '" data-action="modal-close"><div class="modal' + (drawer ? " drawer" : "") + '" role="dialog" aria-modal="true" aria-labelledby="modal-title" tabindex="-1"><div class="modal-head"><h2 id="modal-title">' + esc(title) + '</h2><button type="button" class="icon-btn" data-action="close-modal" aria-label="Close">' + icon("close") + "</button></div>" + body + "</div></div>";
  }
  function openModal(html) {
    var root = document.getElementById("modal-root");
    root.innerHTML = html;
    var dialog = root.querySelector("[role='dialog']");
    if (dialog) dialog.focus();
  }
  function closeModal() {
    clearPendingFile();
    var root = document.getElementById("modal-root");
    if (root) root.innerHTML = "";
  }
  function clearPendingFile() {
    if (pending.file && pending.file.previewURL) URL.revokeObjectURL(pending.file.previewURL);
    pending.file = null;
  }
  function clipChoices() {
    return '<div class="choices">' + Clips.CLIPS.map(function (c, i) {
      return '<label class="choice"><input type="radio" name="clip" value="' + c.id + '"' + (i === 0 ? " checked" : "") + "><span>" + esc(c.title) + "</span></label>";
    }).join("") + "</div>";
  }
  function openNewVideo() {
    clearPendingFile();
    openModal(modalWrap("New video", '<form data-form="video"><p class="hint">Choose a built-in clip, or add a photo or video from this device.</p>' + clipChoices() + '<button type="button" class="btn btn-quiet" data-action="file-pick" data-intent="video">Add a photo or video</button><p class="file-chosen hint"></p><div class="file-preview"></div><label>Caption<textarea name="caption" maxlength="300"></textarea></label><label>Alt text<input name="alt" maxlength="180" placeholder="Optional"></label><button class="btn btn-primary" type="submit">Post to videos</button></form>'));
  }
  function openPair(kind, id) {
    var v = videoById(id);
    if (!v) return;
    clearPendingFile();
    pending.pairOf = id;
    pending.pairKind = kind;
    var author = profile(v.authorId);
    var blurb = kind === "duet"
      ? "Your side plays beside @" + ((author && author.handle) || "roses") + "."
      : "Their ending plays, then your clip.";
    openModal(modalWrap(kind === "duet" ? "Duet" : "Stitch", '<form data-form="pair"><p>' + esc(blurb) + "</p>" + clipChoices() + '<button type="button" class="btn btn-quiet" data-action="file-pick" data-intent="pair">Add a photo or video</button><p class="file-chosen hint"></p><div class="file-preview"></div><label>Caption<textarea name="caption" maxlength="300"></textarea></label><button class="btn btn-primary" type="submit">Save ' + (kind === "duet" ? "duet" : "stitch") + "</button></form>"));
  }
  function openShare(kind, id) {
    var url = linkFor(kind === "video" ? "#/v/" + id : "#/p/" + id);
    var sys = (navigator.share || (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.rosesShare))
      ? '<button type="button" class="btn btn-quiet" data-action="system-share" data-url="' + esc(url) + '">Share sheet</button>' : "";
    openModal(modalWrap("Share", '<div class="row"><button type="button" class="btn btn-primary" data-action="copy-link" data-url="' + esc(url) + '">Copy link</button>' + sys +
      (kind === "video" ? '<button type="button" class="btn btn-quiet" data-action="repost-video" data-id="' + esc(id) + '">Repost to feed</button>' : '<button type="button" class="btn btn-quiet" data-action="repost-post" data-id="' + esc(id) + '">Repost</button>') +
      (xcall("shareExtra", { kind: kind, id: id }) || "") +
      '<button type="button" class="btn btn-quiet" data-action="pin" data-kind="' + esc(kind) + '" data-id="' + esc(id) + '">Pin to a board</button></div>'));
  }
  function openPin(kind, id) {
    pending.pin = { kind: kind, id: id };
    var boards = state.boards.map(function (b) {
      var on = state.pins.some(function (p) { return p.boardId === b.id && p.kind === kind && p.refId === id; });
      return '<label class="choice"><input type="radio" name="board" value="' + esc(b.id) + '"><span>' + esc(b.name) + (on ? " · pinned" : "") + "</span></label>";
    }).join("");
    openModal(modalWrap("Pin to a board", '<form data-form="pin">' + (boards || '<p class="empty">No boards yet. Name one below.</p>') + '<label>New board<input name="newBoard" maxlength="40"></label><label>Note<input name="note" maxlength="140" placeholder="Why you are keeping this"></label><button class="btn btn-primary" type="submit">Pin</button></form>'));
  }
  function openComments(entity) {
    var list = (state.comments[entity] || []).map(function (c) {
      var p = profile(c.authorId) || getMe();
      return '<article class="comment"><span class="avatar sm">' + avatarSVG(p, 32) + '</span><div><strong>' + personLink(p) + '</strong> <span class="meta">' + ago(c.createdAt) + "</span><p>" + linkify(c.text) + "</p></div></article>";
    }).join("");
    openModal(modalWrap("Comments", '<div class="comments" id="comment-list">' + (list || '<p class="empty">No comments yet.</p>') + '</div><form data-form="comment"><input type="hidden" name="entity" value="' + esc(entity) + '"><label>Comment<textarea name="text" maxlength="500" required></textarea></label><button class="btn btn-primary" type="submit">Comment</button></form>', true));
  }
  function methodBlock(title, parts, copyLabel, openLabel) {
    if (!parts) return "";
    return '<section class="method"><h3>' + esc(title) + '</h3><p class="method-handle">' + esc(parts.label) + '</p><div class="row"><button type="button" class="btn btn-quiet" data-action="copy-text" data-copy="' + esc(parts.copy) + '">' + esc(copyLabel) + '</button><a class="btn btn-primary" href="' + esc(parts.link) + '" target="_blank" rel="noopener noreferrer">' + esc(openLabel) + "</a></div></section>";
  }
  function openSupport(who) {
    if (!allowExternalSupport()) return;
    var pack = null;
    var source = "";
    if (who === "site") {
      var site = window.ROSES_SITE_SUPPORT || {};
      if (hasSupport(site)) {
        pack = { title: site.name || "Roses", note: site.note || "", xMoney: site.xMoney, paypal: site.paypal, venmo: site.venmo, chime: site.chime };
        source = "Published with this site.";
      } else if (hasSupport(getMe())) {
        var me = getMe();
        pack = me;
        source = "From your profile on this device.";
      }
    } else {
      var person = who === "me" ? getMe() : profile(who);
      if (person && hasSupport(person)) pack = person;
    }
    if (!pack) {
      openModal(modalWrap("Donate / Support", '<p>Add your X Money, PayPal, Venmo, or Chime in Profile. A Support button then appears on your videos and in your live room.</p><p class="fine">Roses does not process payments or hold funds.</p><a class="btn btn-primary" href="#/profile/edit">Edit profile</a>'));
      return;
    }
    var fields = supportFields(pack);
    var note = fields.note ? '<p>' + esc(fields.note) + "</p>" : "";
    var blocks = methodBlock("Pay / Tip via X Money", fields.x, "Copy @handle", "Open X Money") +
      methodBlock("PayPal", fields.paypal, "Copy handle", "Open PayPal") +
      methodBlock("Venmo", fields.venmo, "Copy handle", "Open Venmo") +
      methodBlock("Chime", fields.chime, "Copy $Cashtag", "Open Chime");
    openModal(modalWrap("Donate / Support", '<p class="meta">' + esc(pack.name || pack.title || "") + "</p>" + note + (source ? '<p class="hint">' + esc(source) + "</p>" : "") + blocks + '<p class="fine">Roses does not process payments, hold funds, or see your balance. It never asks for card numbers, passwords, or passkeys. You pay this person directly in their own service.</p>'));
  }
  function linkFor(hash) {
    return location.href.split("#")[0] + hash;
  }
  function copyText(text) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { fallback(); });
    }
    fallback();
    return Promise.resolve();
  }
  function systemShare(url, text) {
    try {
      var h = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.rosesShare;
      if (h) {
        h.postMessage({ url: url, text: text || "Roses" });
        toast("Opening the share sheet");
        return;
      }
    } catch (e) {}
    if (navigator.share) {
      navigator.share({ title: "Roses", text: text || "", url: url }).catch(function () {});
      return;
    }
    copyText(url).then(function () { toast("Link copied"); });
  }

  function setReaction(entity, type, forceOn) {
    var bag = state.reactions[entity] || {};
    if (bag.me === type && !forceOn) delete bag.me;
    else bag.me = type;
    if (!bag.me) delete state.reactions[entity];
    else state.reactions[entity] = bag;
    save();
    haptic("light");
    var nodes = document.querySelectorAll('[data-react-for="' + entity + '"]');
    var variant = "feed";
    if (nodes.length && nodes[0].classList.contains("rail")) variant = "rail";
    for (var i = 0; i < nodes.length; i++) {
      var use = nodes[i].className.indexOf("rail") >= 0 ? "rail" : "feed";
      nodes[i].outerHTML = reactionControl(entity, use);
    }
  }
  function refreshCommentCount(entity) {
    var n = commentCount(entity);
    var nodes = document.querySelectorAll('[data-comment-count="' + entity + '"]');
    for (var i = 0; i < nodes.length; i++) nodes[i].textContent = n ? String(n) : "";
  }
  function toggleFollow(id) {
    if (!profile(id)) return;
    var i = state.follows.indexOf(id);
    if (i >= 0) state.follows.splice(i, 1);
    else state.follows.push(id);
    save();
    var on = state.follows.indexOf(id) >= 0;
    var buttons = document.querySelectorAll('[data-follow="' + id + '"]');
    for (var b = 0; b < buttons.length; b++) {
      buttons[b].setAttribute("aria-pressed", on ? "true" : "false");
      buttons[b].textContent = on ? "Following" : "Follow";
    }
    var r = route();
    if (homeTab() === "following" || r.name === "profile" || r.name === "u" || r.name === "people") fillView({ keepScroll: true });
  }
  function goLive() {
    if (watchSession) closeWatch();
    if (liveSession) {
      if (liveSession.min) resumeLive();
      return;
    }
    var root = document.getElementById("live-root");
    root.className = "live-open";
    var camNote = canUseCamera()
      ? "If you allow it, this browser can use your camera and microphone. If you decline, or none is available, the Roses Live Studio is used instead."
      : "This page is not allowed to open a camera. It needs localhost or HTTPS. The Roses Live Studio will be used.";
    root.innerHTML = '<div class="live-ready" data-action="close-live-ready"><div class="live-ready-card"><h2 id="live-ready-title">Go Live</h2><p>' + camNote + ' Starting lists this room on the LIVE tab so anyone can watch and chat. The name they see is the display name in this browser. It is not a verified account. Up to ' + viewerCap() + ' viewers can receive the picture, and there is no relay.</p><form data-form="live-start"><label>Title<input name="title" maxlength="80" value="Roses live"></label><label>Topic<input name="topic" maxlength="40" placeholder="Optional"></label><label>Rose goal <span class="hint">Optional. Leave empty for none. The count is roses people actually send.</span><input name="goal" inputmode="numeric" maxlength="7" placeholder="0"></label><div class="row"><button type="button" class="btn btn-quiet" data-action="close-live-ready">Cancel</button><button class="btn btn-live" type="submit">Start room</button></div></form></div></div>';
  }
  function canUseCamera() {
    if (location.protocol === "file:") return false;
    var host = location.hostname;
    var secure = window.isSecureContext || location.protocol === "https:" || host === "localhost" || host === "127.0.0.1";
    return !!(secure && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  }
  function requestCapture() {
    if (!canUseCamera()) return Promise.reject(new Error("insecure"));
    var attempts = [
      { video: { facingMode: "user" }, audio: true },
      { video: true, audio: true },
      { video: { facingMode: "user" }, audio: false },
      { video: true, audio: false }
    ];
    function next(i) {
      if (i >= attempts.length) return Promise.reject(new Error("denied"));
      return navigator.mediaDevices.getUserMedia(attempts[i]).catch(function () { return next(i + 1); });
    }
    return next(0);
  }
  function releaseStudio(session) {
    if (!session) return;
    if (session.paintTimer) clearInterval(session.paintTimer);
    session.paintTimer = 0;
    if (session.studioStream && session.studioStream !== session.stream) stopTracks(session.studioStream);
    session.studioStream = null;
  }
  function roomShellHTML(opts) {
    var support = "";
    if (opts.host && allowExternalSupport() && hasSupport(getMe())) {
      support = '<button type="button" class="btn btn-neon" data-action="support-open" data-who="me" data-external-support="1">Donate / Support</button>';
    }
    var media = opts.host
      ? '<video id="live-preview" data-keep-muted playsinline webkit-playsinline autoplay muted hidden></video><canvas id="live-canvas" width="540" height="960"></canvas>'
      : '<video id="watch-video" playsinline webkit-playsinline autoplay></video>';
    var link = opts.roomId
      ? '<button type="button" class="btn btn-quiet" data-action="copy-link" data-url="' + esc(linkFor("#/watch/" + opts.roomId)) + '" style="color:white;border-color:rgba(255,255,255,.4)">Copy link</button>'
      : "";
    var tools = opts.host
      ? '<button type="button" class="btn btn-quiet" data-action="min-live" style="color:white;border-color:rgba(255,255,255,.4)">Minimize</button><button type="button" class="btn btn-end" data-action="end-live">End</button>'
      : '<button type="button" class="btn btn-end" data-action="leave-live">Leave</button>';
    var extra = opts.host
      ? '<button type="button" class="btn btn-primary" id="save-highlight" data-action="save-highlight">Save highlight</button><button type="button" class="btn btn-quiet" id="mic-btn" data-action="toggle-mic" hidden style="color:white;border-color:rgba(255,255,255,.4)">Mic on</button>'
      : '<button type="button" class="btn btn-quiet" id="watch-sound" data-action="watch-sound" hidden style="color:white;border-color:rgba(255,255,255,.4)">Turn sound on</button><button type="button" class="btn btn-quiet" id="watch-retry" data-action="watch-retry" hidden style="color:white;border-color:rgba(255,255,255,.4)">Try picture again</button>';
    var frames = opts.host ? "" : '<p id="watch-frames" class="live-note">No picture frames yet. Chat still works if the direct connection is blocked.</p>';
    var pip = opts.host ? "" : '<button type="button" class="btn btn-quiet" data-action="live-pip" style="color:white;border-color:rgba(255,255,255,.4)">Picture in picture</button>';
    return '<section class="live-studio" role="dialog" aria-label="Live room"><div class="live-stage">' + media +
      '<div id="burst-layer"></div>' +
      '<div class="live-top"><span class="badge"><span class="live-dot"></span> LIVE</span><span id="live-who"></span><span data-live-clock>' + formatDuration(opts.elapsed || 0) + '</span><span id="live-watching">1 watching</span>' + tools + '</div>' +
      '<p id="live-mode-label" class="live-mode">' + esc(opts.label || "") + '</p></div>' +
      '<aside class="live-side"><div id="live-goal" class="live-goal" hidden></div><div id="live-people" class="live-people"></div>' +
      '<div id="live-pin" class="live-pin" hidden></div>' +
      '<div id="live-chat" class="live-chat" aria-live="polite">' + (opts.chat || "") + '</div>' +
      '<form class="chat-form" data-form="chat"><label class="sr" for="chat-text">Message</label><input id="chat-text" name="text" maxlength="280" placeholder="Say something. Names are not verified."><button class="btn btn-primary" type="submit">Send</button></form>' +
      '<div class="live-actions"><button type="button" class="btn btn-quiet" data-action="live-rose" style="color:white;border-color:rgba(255,255,255,.4)">Rose <span id="live-rose-count">' + (opts.roses || 0) + '</span></button>' +
      '<button type="button" class="btn btn-quiet" data-action="live-react" data-react="heart" style="color:white;border-color:rgba(255,255,255,.4)">Heart</button>' +
      '<button type="button" class="btn btn-quiet" data-action="live-react" data-react="fire" style="color:white;border-color:rgba(255,255,255,.4)">Fire</button>' +
      '<button type="button" class="btn btn-quiet" data-action="live-fullscreen" style="color:white;border-color:rgba(255,255,255,.4)">Full screen</button>' +
      pip + (xcall("liveTools") || "") + extra + link + support + "</div>" +
      frames +
      '<p id="live-note" class="live-note">' + esc(opts.note || "") + "</p></aside></section>";
  }
  function chatItemHTML(item) {
    var name = item && item.name;
    if (!name) {
      var p = profile(item && item.authorId) || getMe();
      name = (p && p.name) || "Creator";
    }
    var from = item && item.from || "";
    var mine = from === "me";
    var isHost = false;
    if (liveSession && !watchSession) isHost = mine || !!(liveSession.hostId && from === liveSession.hostId);
    else if (watchSession && watchSession.room && watchSession.room.hostId) isHost = from === watchSession.room.hostId;
    var when = item && item.at ? ago(item.at) : "";
    var cls = "chat-line" + (mine ? " mine" : "") + (isHost ? " host" : "");
    var hide = (liveSession && !watchSession && item && item.id)
      ? '<button type="button" class="chat-hide" data-action="hide-chat" data-id="' + esc(item.id) + '" aria-label="Remove message">Remove</button>'
      : "";
    return '<p class="' + cls + '" data-chat-id="' + esc(item && item.id || "") + '"><strong>' + esc(name) + "</strong>" +
      (isHost ? ' <span class="chat-role">Host</span>' : "") +
      (when ? ' <span class="chat-time">' + esc(when) + "</span>" : "") +
      " " + esc(item && item.text || "") + hide + "</p>";
  }
  function paintGoal() {
    var el = document.getElementById("live-goal");
    var session = liveSession || watchSession;
    if (!el || !session) return;
    var goal = liveSession ? (liveSession.goal || 0) : ((watchSession.room && watchSession.room.goal) || 0);
    if (!goal) { el.hidden = true; el.innerHTML = ""; return; }
    var roses = session.roses || 0;
    var pct = Math.max(0, Math.min(100, Math.round((roses / goal) * 100)));
    el.hidden = false;
    el.innerHTML = "<span>Rose goal " + roses + " / " + goal + "</span><span class=\"goal-bar\"><span style=\"width:" + pct + "%\"></span></span>";
  }
  function renderPresence() {
    var el = document.getElementById("live-people");
    var session = liveSession || watchSession;
    if (!el || !session) return;
    var people = session.people || {};
    var names = [];
    Object.keys(people).forEach(function (id) {
      if (people[id] && people[id].name) names.push(people[id].name);
    });
    el.textContent = names.length ? ("Here: " + names.join(", ") + ". Names are not verified.") : "";
  }
  function applyPresence(msg) {
    var session = liveSession || watchSession;
    if (!session || !msg || !msg.from) return;
    session.people = session.people || {};
    if (msg.kind === "gone") delete session.people[msg.from];
    else session.people[msg.from] = { name: msg.name || "Creator", handle: msg.handle || "" };
    renderPresence();
  }
  function hideChatLine(id) {
    var session = liveSession || watchSession;
    if (!session || !id) return;
    session.chat = (session.chat || []).filter(function (item) { return item.id !== id; });
    var node = document.querySelector('[data-chat-id="' + id + '"]');
    if (node && node.parentNode) node.parentNode.removeChild(node);
  }
  function applyLiveReact(msg) {
    if (!msg) return;
    var layer = document.getElementById("burst-layer");
    if (!layer || !motionOK()) return;
    var glyph = msg.react === "heart" ? "heart" : (msg.react === "fire" ? "fire" : "rose");
    for (var i = 0; i < 5; i++) {
      var s = document.createElement("span");
      s.className = "burst react-" + glyph;
      s.style.left = (18 + Math.random() * 64) + "%";
      s.style.animationDelay = (i * 40) + "ms";
      s.innerHTML = icon(glyph);
      layer.appendChild(s);
      (function (el) {
        setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1200);
      })(s);
    }
  }
  function setLiveLabel(text) {
    var el = document.getElementById("live-mode-label");
    if (!el) return;
    if (liveSession && liveSession.topic) text = text + " · " + liveSession.topic;
    el.textContent = text;
  }
  function setLiveNote(text) {
    var el = document.getElementById("live-note");
    if (el) el.textContent = text;
  }
  function setWatchingText(remote) {
    var el = document.getElementById("live-watching");
    if (el) el.textContent = (Math.max(0, remote || 0) + 1) + " watching";
  }
  function viewerCap() {
    return (window.RosesLiveNet && window.RosesLiveNet.MAX_VIEWERS) || 5;
  }
  function applyHostChrome() {
    if (!liveSession) return;
    var me = getMe();
    var who = document.getElementById("live-who");
    if (who) who.textContent = whoLine(me.name, me.handle);
    setWatchingText(liveSession.viewers || 0);
    var roses = document.getElementById("live-rose-count");
    if (roses) roses.textContent = String(liveSession.roses || 0);
    if (!liveSession.publicStarted) {
      setLiveLabel("Opening the room…");
      setLiveNote("The room is still opening.");
      return;
    }
    var cap = viewerCap();
    if (liveSession.reach === "public") {
      var picture = liveSession.mode === "camera" ? liveSession.stream : liveSession.studioStream;
      var hasPicture = !!(picture && picture.getVideoTracks && picture.getVideoTracks().length);
      setLiveLabel(liveSession.mode === "camera" ? "Camera is on. This live is public." : "Roses Live Studio is on. This live is public.");
      setLiveNote(hasPicture
        ? "Anyone on the LIVE tab can watch and chat. The picture is sent from this browser to each viewer, up to " + cap + " at a time."
        : "Anyone on the LIVE tab can chat. This browser could not send a picture.");
    } else if (liveSession.reach === "offline") {
      setLiveLabel(liveSession.mode === "camera" ? "Camera is on. This room is only on this device." : "Roses Live Studio is on. This room is only on this device.");
      setLiveNote("The public live directory could not be reached, so other devices cannot see this room.");
    } else {
      setLiveLabel("Listing this room…");
      setLiveNote("Connecting to the public live directory.");
    }
  }
  function showLiveStudio() {
    var root = document.getElementById("live-root");
    root.className = "live-open";
    root.innerHTML = roomShellHTML({
      host: true,
      roomId: liveSession.roomId,
      elapsed: Date.now() - liveSession.startedAt,
      roses: liveSession.roses || 0,
      chat: (liveSession.chat || []).map(chatItemHTML).join(""),
      label: "Opening the room…",
      note: "The room is still opening."
    });
    var chip = document.getElementById("live-chip");
    if (chip) chip.hidden = true;
    applyHostChrome();
    xcall("paintLivePin");
  }
  function stopTracks(stream) {
    if (!stream) return;
    try { stream.getTracks().forEach(function (track) { track.stop(); }); } catch (e) {}
  }
  function startStudioPaint(session) {
    if (!session.studioCanvas) {
      var canvas = document.createElement("canvas");
      canvas.width = 540;
      canvas.height = 960;
      session.studioCanvas = canvas;
    }
    if (!session.studioStream && session.studioCanvas.captureStream) {
      try { session.studioStream = session.studioCanvas.captureStream(12); } catch (e) { session.studioStream = null; }
    }
    function tick() {
      if (!liveSession || liveSession !== session || session.mode !== "canvas") return;
      var t = ((Date.now() - session.startedAt) % 12000) / 12000;
      Clips.drawStudio(session.studioCanvas, t);
      var visible = document.getElementById("live-canvas");
      if (visible && !session.min && !visible.hidden) {
        var ctx = visible.getContext("2d");
        if (ctx) ctx.drawImage(session.studioCanvas, 0, 0, visible.width, visible.height);
      }
    }
    tick();
    if (session.paintTimer) clearInterval(session.paintTimer);
    session.paintTimer = setInterval(tick, 80);
  }
  function restartCanvasLoop() {
    if (!liveSession || liveSession.mode === "camera") return;
    var canvas = document.getElementById("live-canvas");
    var video = document.getElementById("live-preview");
    if (video) video.hidden = true;
    if (canvas) canvas.hidden = false;
    startStudioPaint(liveSession);
  }
  function attachCamera(stream) {
    if (!liveSession) {
      stopTracks(stream);
      return;
    }
    liveSession.mode = "camera";
    liveSession.stream = stream;
    liveSession.visualReady = true;
    var video = document.getElementById("live-preview");
    var canvas = document.getElementById("live-canvas");
    if (canvas) canvas.hidden = true;
    if (video) {
      video.hidden = false;
      video.srcObject = stream;
      video.muted = true;
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    }
    var mic = document.getElementById("mic-btn");
    if (mic && stream.getAudioTracks().length) mic.hidden = false;
    var cam = document.getElementById("chip-cam");
    if (cam) cam.hidden = false;
    if (!liveSession.publicStarted) onVisualReady(liveSession);
    else applyHostChrome();
  }
  function beginCanvas(session) {
    if (!liveSession || liveSession !== session || session.visualReady) return;
    session.visualReady = true;
    session.mode = "canvas";
    startStudioPaint(session);
    onVisualReady(session);
  }
  function onVisualReady(session) {
    if (!liveSession || liveSession !== session || session.publicStarted) return;
    session.publicStarted = true;
    var stream = session.mode === "camera" ? session.stream : session.studioStream;
    var net = window.RosesLiveNet;
    var me = getMe();
    if (!net) {
      session.reach = "offline";
      applyHostChrome();
      refreshLiveTab();
      return;
    }
    var started = null;
    try {
      started = net.beginHost({
        roomId: session.roomId,
        title: session.title,
        name: me.name || "Creator",
        handle: me.handle || "creator",
        accent: me.accent || "crimson",
        avatar: me.avatar || 0,
        mode: session.mode === "camera" ? "camera" : "studio",
        roses: session.roses || 0,
        goal: session.goal || 0,
        startedAt: session.startedAt,
        stream: stream || null
      }, {
        onViewers: function (n) {
          if (liveSession !== session) return;
          session.viewers = n;
          session.peak = Math.max(session.peak || 0, n);
          setWatchingText(n);
          refreshLiveTab();
        },
        onChat: function (msg) { if (liveSession === session) pushChat(msg); },
        onRose: function (msg) { if (liveSession === session) applyRose(msg); },
        onReact: function (msg) { if (liveSession === session) applyLiveReact(msg); },
        onHide: function (msg) { if (liveSession === session) hideChatLine(msg && msg.id); },
        onPresence: function (msg) { if (liveSession === session) applyPresence(msg); },
        onStatus: function (state) {
          if (liveSession !== session) return;
          session.reach = state;
          applyHostChrome();
          refreshLiveTab();
        }
      });
    } catch (e) {
      session.reach = "offline";
      applyHostChrome();
      refreshLiveTab();
      return;
    }
    if (started) {
      session.roomId = started.roomId;
      session.hostId = started.hostId;
    }
    if (!session.reach) session.reach = "listing";
    applyHostChrome();
    paintGoal();
    refreshLiveTab();
    syncDirectory();
  }
  function startClock() {
    if (liveSession.clock) clearInterval(liveSession.clock);
    liveSession.clock = setInterval(function () {
      if (!liveSession) return;
      var text = formatDuration(Date.now() - liveSession.startedAt);
      var nodes = document.querySelectorAll("[data-live-clock]");
      for (var i = 0; i < nodes.length; i++) nodes[i].textContent = text;
    }, 1000);
  }
  function startLive(title, goal, topic) {
    var session = {
      title: title || "Roses live",
      topic: String(topic || "").trim().slice(0, 40),
      peak: 0,
      roomId: uid("live"),
      hostId: "",
      startedAt: Date.now(),
      chat: [],
      chatIds: {},
      roseIds: {},
      roses: 0,
      goal: Math.max(0, Math.min(1000000, parseInt(goal, 10) || 0)),
      viewers: 0,
      people: {},
      reach: "starting",
      publicStarted: false,
      mode: "canvas",
      stream: null,
      studioStream: null,
      studioCanvas: null,
      min: false,
      visualReady: false,
      clipToken: 0,
      clipping: false,
      paintTimer: 0,
      clock: 0
    };
    liveSession = session;
    showLiveStudio();
    startClock();
    syncPlayback();
    syncDirectory();
    if (homeTab() === "live") fillView({ keepScroll: true });
    if (!canUseCamera()) {
      beginCanvas(session);
      return;
    }
    var timer = setTimeout(function () {
      if (!liveSession || liveSession !== session || session.mode === "camera") return;
      if (!session.visualReady) beginCanvas(session);
    }, 8000);
    requestCapture().then(function (stream) {
      clearTimeout(timer);
      if (!liveSession || liveSession !== session) {
        stopTracks(stream);
        return;
      }
      if (session.mode === "camera" && session.stream) {
        stopTracks(stream);
        return;
      }
      var late = session.publicStarted && session.mode !== "camera";
      var swapped = null;
      if (late && window.RosesLiveNet && window.RosesLiveNet.replaceHostStream) {
        swapped = window.RosesLiveNet.replaceHostStream(stream, "camera");
      }
      releaseStudio(session);
      attachCamera(stream);
      if (late && swapped && swapped.rejoin) {
        setLiveNote("The camera is on. Viewers who joined on Live Studio may reconnect for a moment to hear you.");
      }
      refreshLiveTab();
    }).catch(function () {
      clearTimeout(timer);
      if (!liveSession || liveSession !== session || session.visualReady) return;
      beginCanvas(session);
    });
  }
  function minLive() {
    if (!liveSession) return;
    liveSession.min = true;
    if (liveSession.raf) cancelAnimationFrame(liveSession.raf);
    var root = document.getElementById("live-root");
    root.innerHTML = "";
    root.className = "";
    var chip = document.getElementById("live-chip");
    chip.hidden = false;
    var cam = document.getElementById("chip-cam");
    if (cam) cam.hidden = liveSession.mode !== "camera";
    syncPlayback();
  }
  function resumeLive() {
    if (!liveSession) { goLive(); return; }
    liveSession.min = false;
    showLiveStudio();
    if (liveSession.mode === "camera" && liveSession.stream) attachCamera(liveSession.stream);
    else {
      liveSession.visualReady = true;
      restartCanvasLoop();
      applyHostChrome();
    }
    syncPlayback();
  }
  function haltLiveMedia(session) {
    if (!session) return;
    if (session.paintTimer) clearInterval(session.paintTimer);
    session.paintTimer = 0;
    if (session.clock) clearInterval(session.clock);
    session.clock = 0;
    stopTracks(session.stream);
    if (session.studioStream && session.studioStream !== session.stream) stopTracks(session.studioStream);
  }
  function endLive() {
    var ending = liveSession;
    if (window.RosesLiveNet) {
      try { window.RosesLiveNet.endHost(); } catch (e) {}
    }
    if (ending) haltLiveMedia(ending);
    if (ending && ending.roomId) {
      publicRooms = publicRooms.filter(function (room) { return room.id !== ending.roomId; });
    }
    liveSession = null;
    syncDirectory();
    var root = document.getElementById("live-root");
    if (root) { root.innerHTML = ""; root.className = ""; }
    var chip = document.getElementById("live-chip");
    if (chip) chip.hidden = true;
    fillView({ keepScroll: true });
    syncPlayback();
    if (ending) {
      xcall("liveEnded", {
        title: ending.title || "Roses live",
        startedAt: ending.startedAt,
        roses: ending.roses || 0,
        chat: (ending.chat || []).length,
        lines: (ending.chat || []).map(function (line) { return { name: line.name || "", text: line.text || "", at: line.at || 0 }; }),
        viewers: ending.viewers || 0,
        peak: ending.peak || ending.viewers || 0,
        topic: ending.topic || ""
      });
    }
  }
  function burstRoses() {
    var session = liveSession || watchSession;
    if (!session || session.netState === "ended") return;
    var me = getMe();
    var msg = { id: uid("rose"), name: me.name || "Creator" };
    applyRose(msg);
    if (window.RosesLiveNet) window.RosesLiveNet.sendRose(msg);
  }
  function applyRose(msg) {
    var session = liveSession || watchSession;
    if (!session || !msg) return;
    session.roseIds = session.roseIds || {};
    if (msg.id && session.roseIds[msg.id]) return;
    if (msg.id) session.roseIds[msg.id] = 1;
    session.roses = (session.roses || 0) + 1;
    var n = document.getElementById("live-rose-count");
    if (n) n.textContent = String(session.roses);
    if (liveSession && session === liveSession && window.RosesLiveNet) window.RosesLiveNet.updateHost({ roses: liveSession.roses });
    paintGoal();
    haptic("light");
    var layer = document.getElementById("burst-layer");
    if (!layer || !motionOK()) return;
    for (var i = 0; i < 6; i++) {
      var s = document.createElement("span");
      s.className = "burst";
      s.style.left = (18 + Math.random() * 64) + "%";
      s.style.animationDelay = (i * 40) + "ms";
      s.innerHTML = icon("rose");
      layer.appendChild(s);
      (function (el) {
        setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 1200);
      })(s);
    }
  }
  function pushChat(item) {
    var session = liveSession || watchSession;
    if (!session || !item || !item.text) return;
    session.chat = session.chat || [];
    session.chatIds = session.chatIds || {};
    if (item.id && session.chatIds[item.id]) return;
    if (xcall("allowChat", item) === false) {
      if (item.from === "me") toast("Hidden on this device by a word you set. It was not sent.");
      return false;
    }
    if (item.id) session.chatIds[item.id] = 1;
    session.chat.push(item);
    xcall("onChat", item);
    var chat = document.getElementById("live-chat");
    if (chat) {
      var near = chat.scrollHeight - chat.scrollTop - chat.clientHeight < 64;
      chat.insertAdjacentHTML("beforeend", chatItemHTML(item));
      if (near || chat.childElementCount < 3) chat.scrollTop = chat.scrollHeight;
    }
    return true;
  }
  function liveSig() {
    var parts = [liveNetStatus];
    var rooms = roomsForList();
    for (var i = 0; i < rooms.length; i++) {
      var room = rooms[i];
      parts.push(room.id, room.title, room.name, room.handle, room.viewers, room.reach || "", room.mine ? "1" : "0", room.mode || "");
    }
    return parts.join("\n");
  }
  function refreshLiveTab() {
    if (homeTab() !== "live") return;
    var sig = liveSig();
    if (sig === liveListSig) return;
    liveListSig = sig;
    fillView({ keepScroll: true });
  }
  function syncDirectory() {
    var net = window.RosesLiveNet;
    var need = shellReady || homeTab() === "live" || !!liveSession || !!watchSession;
    if (need && net && !dirUnsub) {
      if (liveNetStatus === "idle") liveNetStatus = "connecting";
      dirUnsub = net.openDirectory(function (rooms, status) {
        publicRooms = rooms || [];
        liveNetStatus = status || "offline";
        if (watchSession && watchSession.room && watchSession.netState !== "ended") {
          var still = null;
          for (var i = 0; i < publicRooms.length; i++) {
            if (publicRooms[i].id === watchSession.room.id) still = publicRooms[i];
          }
          if (!still) {
            if (status === "online") markWatchEnded();
          } else {
            watchSession.room = still;
            watchSession.viewers = still.viewers || 0;
            setWatchingText(watchSession.viewers);
            if ((still.roses || 0) > (watchSession.roses || 0)) {
              watchSession.roses = still.roses;
              var roseEl = document.getElementById("live-rose-count");
              if (roseEl) roseEl.textContent = String(watchSession.roses);
            }
          }
        }
        refreshLiveTab();
        paintGoal();
        paintRail();
        maybeOpenRoutedWatch();
      });
    } else if (!need && dirUnsub) {
      dirUnsub();
      dirUnsub = null;
      liveNetStatus = "idle";
      publicRooms = [];
      liveListSig = "";
    }
  }
  function applyWatchStatus(state) {
    if (!watchSession || watchSession.netState === "ended") return;
    watchSession.netState = state;
    if (state === "playing") {
      setLiveLabel("Watching a public live.");
      setLiveNote("You are in this room. Chat goes through the public directory, and the picture comes directly from the broadcaster.");
    } else if (state === "dropped" || state === "novideo") {
      setLiveLabel(state === "dropped" ? "The picture dropped." : "The picture has not arrived.");
      setLiveNote("Chat can still go through. Some networks block the direct picture connection.");
    } else if (state === "full") {
      setLiveLabel("This live is full.");
      setLiveNote("The picture is limited to " + viewerCap() + " viewers. Chat can still go through.");
    } else if (state === "offline") {
      setLiveLabel("The public live directory could not be reached.");
      setLiveNote("This network cannot join the room right now.");
    } else {
      setLiveLabel("Connecting to the picture…");
      setLiveNote("Joining this public live.");
    }
    var retry = document.getElementById("watch-retry");
    if (retry) retry.hidden = !(state === "dropped" || state === "novideo" || state === "full");
  }
  function attachWatchStream() {
    var video = document.getElementById("watch-video");
    if (!video || !watchSession || !watchSession.stream) return;
    if (video.srcObject !== watchSession.stream) video.srcObject = watchSession.stream;
    video.playsInline = true;
    video.muted = false;
    var play = video.play();
    if (play && play.catch) {
      play.catch(function () {
        video.muted = true;
        var btn = document.getElementById("watch-sound");
        if (btn) btn.hidden = false;
        var again = video.play();
        if (again && again.catch) again.catch(function () {});
      });
    }
  }
  function showWatch() {
    var room = watchSession.room;
    var root = document.getElementById("live-root");
    root.className = "live-open";
    root.innerHTML = roomShellHTML({
      host: false,
      roomId: room.id,
      elapsed: Math.max(0, Date.now() - (room.startedAt || Date.now())),
      roses: watchSession.roses || 0,
      chat: (watchSession.chat || []).map(chatItemHTML).join(""),
      label: "Connecting to the picture…",
      note: "Joining this public live."
    });
    var who = document.getElementById("live-who");
    if (who) who.textContent = whoLine(room.name, room.handle);
    setWatchingText(room.viewers || 0);
    var chip = document.getElementById("live-chip");
    if (chip) chip.hidden = true;
    if (watchSession.clock) clearInterval(watchSession.clock);
    watchSession.clock = setInterval(function () {
      if (!watchSession || !watchSession.room) return;
      var text = formatDuration(Date.now() - (watchSession.room.startedAt || Date.now()));
      var nodes = document.querySelectorAll("#live-root [data-live-clock]");
      for (var i = 0; i < nodes.length; i++) nodes[i].textContent = text;
    }, 1000);
    attachWatchStream();
  }
  function markWatchEnded() {
    if (!watchSession || watchSession.netState === "ended") return;
    watchSession.netState = "ended";
    if (window.RosesLiveNet) {
      try { window.RosesLiveNet.endWatch(); } catch (e) {}
    }
    setLiveLabel("This live has ended.");
    setLiveNote("The broadcaster ended the room.");
    var btn = document.querySelector("#live-root [data-action='leave-live']");
    if (btn) btn.textContent = "Close";
    var form = document.querySelector("#live-root [data-form='chat']");
    if (form) form.hidden = true;
  }
  function closeWatch(skipNav) {
    if (watchSession && watchSession.clock) clearInterval(watchSession.clock);
    if (window.RosesLiveNet) {
      try { window.RosesLiveNet.endWatch(); } catch (e) {}
    }
    watchSession = null;
    var root = document.getElementById("live-root");
    if (root) { root.innerHTML = ""; root.className = ""; }
    if (!skipNav && route().name === "watch") {
      location.hash = "#/home/live";
      return;
    }
    syncDirectory();
    syncPlayback();
  }
  function maybeOpenRoutedWatch() {
    var r = route();
    if (r.name !== "watch" || !r.a || liveSession) return;
    if (watchSession && watchSession.room && watchSession.room.id === r.a) return;
    openWatch(r.a, true);
  }
  function openWatch(roomId, quiet) {
    if (liveSession) {
      toast("End your live before watching another.");
      return;
    }
    var room = null;
    for (var i = 0; i < publicRooms.length; i++) if (publicRooms[i].id === roomId) room = publicRooms[i];
    if (!room) {
      if (!quiet) toast("That live has ended.");
      return;
    }
    if (watchSession && watchSession.room && watchSession.room.id === room.id && watchSession.netState !== "ended") return;
    if (watchSession) closeWatch();
    watchSession = {
      room: room,
      chat: [],
      chatIds: {},
      roseIds: {},
      roses: room.roses || 0,
      viewers: room.viewers || 0,
      people: {},
      stream: null,
      netState: "joining",
      clock: 0
    };
    showWatch();
    syncPlayback();
    syncDirectory();
    var net = window.RosesLiveNet;
    if (!net) {
      applyWatchStatus("offline");
      return;
    }
    net.beginWatch(room, {
      onStream: function (stream) {
        if (!watchSession) return;
        watchSession.stream = stream;
        attachWatchStream();
      },
      onChat: function (msg) { if (watchSession) pushChat(msg); },
      onRose: function (msg) { if (watchSession) applyRose(msg); },
      onReact: function (msg) { if (watchSession) applyLiveReact(msg); },
      onHide: function (msg) { if (watchSession) hideChatLine(msg && msg.id); },
      onPresence: function (msg) { if (watchSession) applyPresence(msg); },
      onMeta: function (info) {
        if (!watchSession || watchSession.netState === "ended") return;
        watchSession.room = info;
        watchSession.viewers = info.viewers || 0;
        setWatchingText(watchSession.viewers);
        var who = document.getElementById("live-who");
        if (who) who.textContent = whoLine(info.name, info.handle);
        if ((info.roses || 0) > (watchSession.roses || 0)) {
          watchSession.roses = info.roses;
          var roseEl = document.getElementById("live-rose-count");
          if (roseEl) roseEl.textContent = String(watchSession.roses);
        }
        watchSession.room.goal = info.goal || 0;
        paintGoal();
      },
      onEnded: function () { markWatchEnded(); },
      onFull: function () { applyWatchStatus("full"); },
      onStatus: function (state) { applyWatchStatus(state); },
      onFrames: function (n) {
        if (!watchSession) return;
        watchSession.frames = n;
        var el = document.getElementById("watch-frames");
        if (!el) return;
        if (n > 0) el.textContent = "Picture frames: " + n;
        else el.textContent = "No picture frames yet. Chat still works if the direct connection is blocked.";
      }
    });
    var meNow = getMe();
    if (net.setWatchProfile) net.setWatchProfile(meNow.name || "Creator", meNow.handle || "");
    if (net.sendPresence) net.sendPresence("here");
    paintGoal();
  }
  function pickMime() {
    if (!window.MediaRecorder || !MediaRecorder.isTypeSupported) return "";
    var types = ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm", "video/mp4"];
    for (var i = 0; i < types.length; i++) if (MediaRecorder.isTypeSupported(types[i])) return types[i];
    return "";
  }
  function drawCover(ctx, source, w, h) {
    var sw = source.videoWidth || source.width;
    var sh = source.videoHeight || source.height;
    if (!sw || !sh) return false;
    var scale = Math.max(w / sw, h / sh);
    var dw = sw * scale;
    var dh = sh * scale;
    ctx.drawImage(source, (w - dw) / 2, (h - dh) / 2, dw, dh);
    return true;
  }
  function storeHighlight(blob, type) {
    var id = uid("media");
    return idbPut(id, blob).then(function () {
      state.videos.unshift({
        id: uid("v"),
        authorId: "me",
        kind: "highlight",
        title: (liveSession && liveSession.title) || "Live highlight",
        caption: "Highlight from " + ((liveSession && liveSession.title) || "a live room"),
        clip: "beats",
        mediaId: id,
        mediaType: type,
        createdAt: Date.now(),
        duration: type === "video" ? 4 : 8,
        tags: ["live", "highlight"]
      });
      save();
      toast("Highlight saved to your videos");
      var btn = document.getElementById("save-highlight");
      if (btn) { btn.disabled = false; btn.textContent = "Save highlight"; }
      if (liveSession) liveSession.clipping = false;
      fillView({ keepScroll: true });
    }).catch(function () {
      if (liveSession) liveSession.clipping = false;
      var btn = document.getElementById("save-highlight");
      if (btn) { btn.disabled = false; btn.textContent = "Save highlight"; }
      toast("The highlight could not be saved on this device.");
    });
  }
  function snapshotHighlight(token) {
    if (!liveSession || token !== liveSession.clipToken) return;
    liveSession.clipToken += 1;
    var c = document.createElement("canvas");
    c.width = 540;
    c.height = 960;
    var ctx = c.getContext("2d");
    var video = document.getElementById("live-preview");
    var canvas = document.getElementById("live-canvas");
    var drew = false;
    try {
      if (liveSession.mode === "camera" && video && video.videoWidth) drew = drawCover(ctx, video, 540, 960);
      else if (canvas && canvas.width) drew = drawCover(ctx, canvas, 540, 960);
    } catch (e) { drew = false; }
    if (!drew) Clips.drawStudio(c, 0.4);
    c.toBlob(function (blob) {
      if (!blob) {
        if (liveSession) liveSession.clipping = false;
        toast("The highlight could not be saved.");
        var btn = document.getElementById("save-highlight");
        if (btn) { btn.disabled = false; btn.textContent = "Save highlight"; }
        return;
      }
      storeHighlight(blob, "image");
    }, "image/jpeg", 0.85);
  }
  function saveHighlight() {
    if (!liveSession || liveSession.clipping) return;
    liveSession.clipping = true;
    var token = ++liveSession.clipToken;
    var btn = document.getElementById("save-highlight");
    if (btn) { btn.disabled = true; btn.textContent = "Saving highlight…"; }
    var mime = pickMime();
    var stream = null;
    try {
      if (window.MediaRecorder && mime) {
        if (liveSession.mode === "camera" && liveSession.stream) stream = liveSession.stream;
        else {
          var canvas = document.getElementById("live-canvas");
          if (canvas && canvas.captureStream) stream = canvas.captureStream(20);
        }
      }
    } catch (e) { stream = null; }
    if (!stream) { snapshotHighlight(token); return; }
    var chunks = [];
    var rec;
    try { rec = new MediaRecorder(stream, { mimeType: mime }); }
    catch (err) { snapshotHighlight(token); return; }
    rec.ondataavailable = function (ev) { if (ev.data && ev.data.size) chunks.push(ev.data); };
    rec.onstop = function () {
      if (!liveSession || token !== liveSession.clipToken) return;
      var blob = new Blob(chunks, { type: rec.mimeType || mime });
      if (!blob || blob.size < 800) snapshotHighlight(token);
      else storeHighlight(blob, "video");
    };
    rec.onerror = function () { snapshotHighlight(token); };
    try { rec.start(); } catch (e2) { snapshotHighlight(token); return; }
    setTimeout(function () {
      try { if (rec.state === "recording") rec.stop(); } catch (e3) { snapshotHighlight(token); }
    }, 4000);
  }

  function markStorySeen(id) {
    if (!id || !state) return;
    state.seenStories = state.seenStories || [];
    if (state.seenStories.indexOf(id) >= 0) return;
    state.seenStories.push(id);
    if (state.seenStories.length > 400) state.seenStories = state.seenStories.slice(-300);
    save();
  }
  function closeStory() {
    if (ui.story && ui.story.raf) cancelAnimationFrame(ui.story.raf);
    var had = !!ui.story;
    ui.story = null;
    var root = document.getElementById("story-root");
    if (root) root.innerHTML = "";
    if (!had || ui.holdStoryRefresh) return;
    var r = route();
    if (r.name === "feed" || r.name === "p") fillView({ keepScroll: true });
  }
  function paintStory() {
    if (!ui.story) return;
    var stories = storiesByAuthor(ui.story.authorId);
    var story = stories[ui.story.index];
    if (!story) { closeStory(); return; }
    markStorySeen(story.id);
    var author = profile(story.authorId) || getMe();
    var bars = stories.map(function (s, i) {
      var w = i < ui.story.index || (!motionOK() && i === ui.story.index) ? 100 : 0;
      return '<div class="story-bar" data-i="' + i + '"><span style="width:' + w + '%"></span></div>';
    }).join("");
    var accent = ACCENTS[story.bg] || ACCENTS.crimson;
    var inner = "";
    if (story.mediaId && story.mediaType === "video") inner += '<video data-media-id="' + esc(story.mediaId) + '" data-autoplay playsinline muted></video>';
    else if (story.mediaId) inner += '<img alt="" data-media-id="' + esc(story.mediaId) + '">';
    if (story.text) inner += "<p>" + esc(story.text) + "</p>";
    var mineStory = story.authorId === "me" ? '<button type="button" class="btn btn-quiet" data-action="archive-story" data-id="' + esc(story.id) + '">Archive</button>' : "";
    var storyExtra = xcall("storyChrome", story) || "";
    document.getElementById("story-root").innerHTML =
      '<div class="story-screen" role="dialog" aria-modal="true" aria-label="Story"><div class="story-card' + (storyExtra ? " has-extra" : "") + '" style="background:linear-gradient(180deg,' + accent.c + "," + accent.a + ')">' +
      '<div class="story-bars">' + bars + '</div><div class="story-top"><span class="avatar sm">' + avatarSVG(author, 32) + '</span><span class="story-who"><strong>' + esc(author.name || "") + '</strong><div class="meta" style="color:white">@' + esc(author.handle || "") + " · " + ago(story.createdAt) + (story.audience === "close" ? " · Close friends" : "") + '</div></span><button type="button" class="btn btn-quiet" data-action="keep-story" data-id="' + esc(story.id) + '">Keep</button>' + mineStory + '<button type="button" class="round-btn" data-action="story-pause" aria-label="Pause story">' + icon("pause") + '</button><button type="button" class="round-btn" data-action="story-close" aria-label="Close story">' + icon("close") + '</button></div>' +
      '<div class="story-body">' + inner + "</div>" + (storyExtra ? '<div class="story-extra">' + storyExtra + "</div>" : "") + '<button type="button" class="zone left" data-action="story-prev" aria-label="Previous story"></button><button type="button" class="zone right" data-action="story-next" aria-label="Next story"></button></div></div>';
    hydrateMedia(document.getElementById("story-root"));
  }
  function openStory(authorId, index) {
    var stories = storiesByAuthor(authorId);
    if (!stories.length) return;
    if (ui.story && ui.story.raf) cancelAnimationFrame(ui.story.raf);
    ui.story = { authorId: authorId, index: index || 0, t0: performance.now(), dur: 5000, paused: false, raf: 0, elapsed: 0 };
    paintStory();
    if (motionOK()) ui.story.raf = requestAnimationFrame(storyTick);
  }
  function storyTick(now) {
    if (!ui.story || ui.story.paused) return;
    var p = (now - ui.story.t0) / ui.story.dur;
    var bar = document.querySelector('.story-bar[data-i="' + ui.story.index + '"] > span');
    if (bar) bar.style.width = Math.min(100, p * 100) + "%";
    if (p >= 1) { nextStory(); return; }
    ui.story.raf = requestAnimationFrame(storyTick);
  }
  function nextStory() {
    if (!ui.story) return;
    var stories = storiesByAuthor(ui.story.authorId);
    if (ui.story.index + 1 < stories.length) { openStory(ui.story.authorId, ui.story.index + 1); return; }
    var authors = storyAuthors();
    var i = authors.indexOf(ui.story.authorId);
    if (i >= 0 && i + 1 < authors.length) openStory(authors[i + 1], 0);
    else closeStory();
  }
  function prevStory() {
    if (!ui.story) return;
    if (ui.story.index > 0) { openStory(ui.story.authorId, ui.story.index - 1); return; }
    var authors = storyAuthors();
    var i = authors.indexOf(ui.story.authorId);
    if (i > 0) {
      var prev = storiesByAuthor(authors[i - 1]);
      openStory(authors[i - 1], Math.max(0, prev.length - 1));
    }
  }

  function prepareFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file) { reject(new Error("Choose a photo or a video.")); return; }
      if (file.size > 40 * 1024 * 1024) {
        reject(new Error("Choose a file under 40 MB so this browser can keep it on this device."));
        return;
      }
      if (file.type.indexOf("image/") === 0) {
        var url = URL.createObjectURL(file);
        var img = new Image();
        img.onload = function () {
          var max = 1600;
          var scale = Math.min(1, max / Math.max(img.width, img.height));
          var c = document.createElement("canvas");
          c.width = Math.max(1, Math.round(img.width * scale));
          c.height = Math.max(1, Math.round(img.height * scale));
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          URL.revokeObjectURL(url);
          c.toBlob(function (blob) {
            if (!blob) { reject(new Error("This photo could not be opened. Try a JPEG or PNG.")); return; }
            resolve({ blob: blob, type: "image", name: file.name, previewURL: URL.createObjectURL(blob) });
          }, "image/jpeg", 0.82);
        };
        img.onerror = function () {
          URL.revokeObjectURL(url);
          reject(new Error("This photo could not be opened. Try a JPEG or PNG."));
        };
        img.src = url;
        return;
      }
      if (file.type.indexOf("video/") === 0) {
        var vurl = URL.createObjectURL(file);
        var v = document.createElement("video");
        v.preload = "metadata";
        v.onloadedmetadata = function () {
          URL.revokeObjectURL(vurl);
          resolve({ blob: file, type: "video", name: file.name, previewURL: URL.createObjectURL(file) });
        };
        v.onerror = function () {
          URL.revokeObjectURL(vurl);
          reject(new Error("This video could not be opened. Try an MP4 or WebM file."));
        };
        v.src = vurl;
        return;
      }
      reject(new Error("Choose a photo or a video."));
    });
  }
  function showFileInHost() {
    var host = ui.fileHost || document;
    var label = host.querySelector && host.querySelector(".file-chosen");
    var preview = host.querySelector && host.querySelector(".file-preview");
    if (label) label.textContent = pending.file ? pending.file.name : "";
    if (preview) {
      preview.innerHTML = "";
      if (!pending.file) return;
      if (pending.file.type === "image") {
        var img = document.createElement("img");
        img.alt = "";
        img.src = pending.file.previewURL;
        preview.appendChild(img);
      } else {
        var v = document.createElement("video");
        v.muted = true;
        v.playsInline = true;
        v.controls = true;
        v.src = pending.file.previewURL;
        preview.appendChild(v);
      }
    }
  }
  function onPickFile(e) {
    var file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    prepareFile(file).then(function (stored) {
      clearPendingFile();
      pending.file = stored;
      showFileInHost();
    }).catch(function (err) {
      toast(err && err.message ? err.message : "That file could not be opened.");
    });
  }
  function storePendingMedia() {
    if (!pending.file) return Promise.resolve(null);
    var file = pending.file;
    var id = uid("media");
    return idbPut(id, file.blob).then(function () {
      return { id: id, type: file.type };
    });
  }

  function addVideoRecord(fields) {
    state.videos.unshift(fields);
    save();
  }
  function saveOwnClip(data) {
    var caption = (data.caption || "").trim();
    var clipId = data.clip || "beats";
    var clip = null;
    for (var i = 0; i < Clips.CLIPS.length; i++) if (Clips.CLIPS[i].id === clipId) clip = Clips.CLIPS[i];
    function finish(media) {
      addVideoRecord({
        id: uid("v"),
        authorId: "me",
        kind: media ? "upload" : "clip",
        title: media ? "Your clip" : (clip ? clip.title : "Late-night 808s"),
        caption: caption,
        clip: media ? "" : clipId,
        mediaId: media ? media.id : "",
        mediaType: media ? media.type : "",
        createdAt: Date.now(),
        duration: media && media.type === "video" ? 12 : 12,
        tags: parseTags(caption),
        alt: (data.alt || "").trim().slice(0, 180)
      });
      closeModal();
      toast("Posted to your videos");
      goHome();
    }
    if (pending.file) {
      storePendingMedia().then(finish).catch(function () { toast("Could not save that file on this device."); });
    } else finish(null);
  }
  function savePair(data) {
    var original = videoById(pending.pairOf);
    if (!original) { closeModal(); return; }
    var kind = pending.pairKind === "stitch" ? "stitch" : "duet";
    var caption = (data.caption || "").trim();
    var author = profile(original.authorId);
    if (!caption) caption = (kind === "duet" ? "Duet with @" : "Stitch with @") + ((author && author.handle) || "roses");
    function finish(media) {
      var record = {
        id: uid("v"),
        authorId: "me",
        kind: kind,
        title: kind === "duet" ? "Duet" : "Stitch",
        caption: caption,
        clip: original.clip || "beats",
        mediaId: original.mediaId || "",
        mediaType: original.mediaType || "",
        responseClip: media ? "" : (data.clip || "gaming"),
        responseMediaId: media ? media.id : "",
        responseMediaType: media ? media.type : "",
        createdAt: Date.now(),
        duration: original.duration || 12,
        tags: [kind]
      };
      if (kind === "duet") record.duetOf = original.id;
      else record.stitchOf = original.id;
      addVideoRecord(record);
      closeModal();
      toast(kind === "duet" ? "Duet saved" : "Stitch saved");
      goHome();
    }
    if (pending.file) storePendingMedia().then(finish).catch(function () { toast("Could not save that file on this device."); });
    else finish(null);
  }
  function normalizeSupport(kind, raw) {
    var original = String(raw || "").trim();
    if (!original) return "";
    var parts = kind === "x" ? xMoneyParts(original) : kind === "paypal" ? paypalParts(original) : kind === "venmo" ? venmoParts(original) : chimeParts(original);
    if (!parts) return { error: true };
    if (kind === "x") return parts.label;
    if (kind === "chime") return parts.label;
    if (kind === "venmo") return parts.label;
    if (/^https?:\/\//i.test(original)) return original;
    return parts.label.replace(/^paypal\.me\//, "");
  }

  function formValues(form) {
    var data = {};
    var fd = new FormData(form);
    fd.forEach(function (value, key) { data[key] = String(value); });
    return data;
  }
  function handleForm(kind, form) {
    var data = formValues(form);
    if (xcall("form", { kind: kind, data: data, form: form }) === true) return;
    if (kind === "post") {
      var text = (data.text || "").trim();
      var isLong = !!(form.querySelector('[name="long"]') && form.querySelector('[name="long"]').checked);
      if (!text && !pending.file) { toast("Write a note or add a photo."); return; }
      if (!isLong && text.length > 500) { toast("Short notes stay under 500 characters, or mark it as a long note."); return; }
      var draftFile = pending.file;
      function commitPost(media) {
        var friendsOn = !!(form.querySelector('[name="friends"]') && form.querySelector('[name="friends"]').checked);
        state.posts.unshift({
          id: uid("p"),
          authorId: "me",
          kind: isLong ? "long" : "note",
          text: text,
          tags: parseTags(text),
          mediaId: media ? media.id : "",
          mediaType: media ? media.type : "",
          alt: (data.alt || "").trim().slice(0, 180),
          audience: friendsOn ? "friends" : "all",
          replyMode: data.replies === "friends" || data.replies === "off" ? data.replies : "all",
          createdAt: Date.now()
        });
        xcall("decoratePost", { data: data, form: form, post: state.posts[0] });
        ui.draft = "";
        state.composerDraft = "";
        save();
        clearPendingFile();
        toast("Posted");
        ui.focusComposer = false;
        fillView({ keepScroll: false });
      }
      if (draftFile) {
        storePendingMedia().then(commitPost).catch(function () { toast("Could not save that file on this device."); });
      } else commitPost(null);
      return;
    }
    if (kind === "reply") {
      var reply = (data.text || "").trim();
      if (!reply) return;
      var replyParent = postById(data.replyTo);
      if (replyParent && replyParent.replyMode === "off") { toast("Replies are off on that note."); return; }
      if (replyParent && replyParent.replyMode === "friends" && replyParent.authorId !== "me" && (state.friendIds || []).indexOf(replyParent.authorId) < 0 && state.follows.indexOf(replyParent.authorId) < 0) {
        toast("Replies on that note are limited to friends saved here.");
        return;
      }
      state.posts.push({ id: uid("p"), authorId: "me", replyTo: data.replyTo, kind: "reply", text: reply, tags: parseTags(reply), createdAt: Date.now() });
      save();
      fillView({ keepScroll: true });
      return;
    }
    if (kind === "comment") {
      var comment = (data.text || "").trim();
      if (!comment) return;
      var entity = data.entity;
      var list = state.comments[entity] || [];
      list.push({ id: uid("c"), authorId: "me", text: comment, createdAt: Date.now() });
      state.comments[entity] = list;
      save();
      var box = document.getElementById("comment-list");
      if (box) {
        box.innerHTML = list.map(function (c) {
          var p = profile(c.authorId) || getMe();
          return '<article class="comment"><span class="avatar sm">' + avatarSVG(p, 32) + '</span><div><strong>' + personLink(p) + '</strong> <span class="meta">' + ago(c.createdAt) + "</span><p>" + linkify(c.text) + "</p></div></article>";
        }).join("");
      }
      form.reset();
      refreshCommentCount(entity);
      return;
    }
    if (kind === "video") { saveOwnClip(data); return; }
    if (kind === "pair") { savePair(data); return; }
    if (kind === "edit-post") {
      var edited = postById(data.id);
      if (!edited || edited.authorId !== "me") return;
      var nextText = (data.text || "").trim();
      if (!nextText) { toast("The note needs text."); return; }
      if (edited.text !== nextText) {
        edited.history = edited.history || [];
        edited.history.push({ text: edited.text, at: Date.now() });
        if (edited.history.length > 20) edited.history.shift();
      }
      edited.text = nextText.slice(0, 4000);
      edited.tags = parseTags(edited.text);
      edited.editedAt = Date.now();
      save();
      closeModal();
      toast("Note updated");
      fillView({ keepScroll: true });
      return;
    }
    if (kind === "rules") {
      var ruled = findGroup(data.id);
      if (!ruled || ruled.createdBy !== "me") return;
      ruled.rules = (data.rules || "").trim().slice(0, 600);
      save();
      closeModal();
      toast("Rules saved");
      fillView({ keepScroll: true });
      return;
    }
    if (kind === "live-start") {
      startLive((data.title || "").trim() || "Roses live", data.goal, data.topic);
      return;
    }
    if (kind === "chat") {
      var msg = (data.text || "").trim();
      var session = liveSession || watchSession;
      if (!msg || !session || session.netState === "ended") return;
      var speaker = getMe();
      var item = {
        id: uid("chat"),
        name: speaker.name || "Creator",
        handle: speaker.handle || "",
        text: msg.slice(0, 280),
        at: Date.now(),
        from: "me"
      };
      if (xcall("allowSend") === false) return;
      if (pushChat(item) === false) {
        form.reset();
        return;
      }
      if (window.RosesLiveNet) window.RosesLiveNet.sendChat(item);
      form.reset();
      return;
    }
    if (kind === "username") {
      var claimed = applyUsername(data.handle);
      if (!claimed.ok) { toast(claimed.error); paintUsernameFeedback(form.querySelector('[name="handle"]')); return; }
      save();
      toast(claimed.claimedNow ? "Username claimed on this device" : (claimed.changed ? "Username changed on this device" : "Username saved"));
      fillView({ keepScroll: true });
      updateIdentity();
      return;
    }
    if (kind === "profile") {
      var name = (data.name || "").trim();
      var handleRaw = data.handle != null && data.handle !== "" ? data.handle : getMe().handle;
      if (!name) { toast("Add a display name."); return; }
      var U = usernameApi();
      var preview = U ? U.apply(usernameRecord(), handleRaw, Date.now(), function (handle) { return handleTaken(handle, "me"); }) : { ok: false, error: "Username tools did not load." };
      if (!preview.ok) { toast(preview.error); return; }
      var x = normalizeSupport("x", data.xMoney);
      var paypal = normalizeSupport("paypal", data.paypal);
      var venmo = normalizeSupport("venmo", data.venmo);
      var chime = normalizeSupport("chime", data.chime);
      if (x && x.error) { toast("Use an X handle with letters, numbers, or underscores."); return; }
      if (paypal && paypal.error) { toast("That PayPal name could not be read."); return; }
      if (venmo && venmo.error) { toast("That Venmo name could not be read."); return; }
      if (chime && chime.error) { toast("That Chime tag could not be read."); return; }
      var applied = applyUsername(handleRaw);
      if (!applied.ok) { toast(applied.error); return; }
      var me = getMe();
      me.name = name.slice(0, 40);
      me.handle = applied.record.handle;
      me.bio = (data.bio || "").trim().slice(0, 280);
      me.accent = ACCENTS[data.accent] ? data.accent : me.accent;
      me.avatar = Math.max(0, Math.min(5, parseInt(data.avatar || "0", 10) || 0));
      me.xMoney = x || "";
      me.paypal = paypal || "";
      me.venmo = venmo || "";
      me.chime = chime || "";
      me.donateNote = (data.donateNote || "").trim().slice(0, 140);
      me.pronouns = (data.pronouns || "").trim().slice(0, 40);
      me.location = (data.location || "").trim().slice(0, 60);
      var linkRaw = (data.link || "").trim();
      var link = safeHttp(linkRaw);
      if (linkRaw && !link) { toast("Use a full http or https link."); return; }
      me.link = link;
      state.settings.theme = data.theme === "dark" ? "dark" : "light";
      var loopBox = form.querySelector('[name="loop"]');
      if (loopBox) state.settings.loop = !!loopBox.checked;
      var box = form.querySelector('[name="showExternalSupport"]');
      if (box) state.settings.showExternalSupport = !!box.checked;
      save();
      toast("Profile saved");
      if (location.hash === "#/profile") renderAll();
      else location.hash = "#/profile";
      return;
    }
    if (kind === "group") {
      var gname = (data.name || "").trim();
      if (!gname) { toast("Name the group."); return; }
      var newGroupId = uid("g");
      state.groups.unshift({ id: newGroupId, name: gname.slice(0, 60), description: (data.description || "").trim().slice(0, 280), accent: data.accent || "crimson", createdBy: "me", createdAt: Date.now() });
      state.groupMembers[newGroupId] = ["me"];
      save();
      closeModal();
      toast("Group created");
      fillView({ keepScroll: true });
      return;
    }
    if (kind === "group-post") {
      var g = findGroup(data.group);
      if (!g || !isMember(g.id)) { toast("Join the group before posting."); return; }
      var gt = (data.text || "").trim();
      if (!gt) return;
      state.posts.unshift({
        id: uid("p"), authorId: "me", groupId: g.id, shareToFeed: data.share === "1" || !!(form.querySelector('[name="share"]') && form.querySelector('[name="share"]').checked),
        kind: "note", text: gt, tags: parseTags(gt), announcement: !!(form.querySelector('[name="announce"]') && form.querySelector('[name="announce"]').checked), question: !!(form.querySelector('[name="question"]') && form.querySelector('[name="question"]').checked), resource: !!(form.querySelector('[name="resource"]') && form.querySelector('[name="resource"]').checked), topicId: ui.groupTopic || "", createdAt: Date.now()
      });
      save();
      toast("Posted in " + g.name);
      fillView({ keepScroll: true });
      return;
    }
    if (kind === "event") {
      var ename = (data.name || "").trim();
      var when = data.when ? new Date(data.when).getTime() : 0;
      if (!ename || !when) { toast("Add a name and a time."); return; }
      state.events.unshift({ id: uid("e"), name: ename.slice(0, 80), details: (data.details || "").trim().slice(0, 400), where: (data.where || "").trim().slice(0, 80), when: when, createdBy: "me", createdAt: Date.now(), groupId: data.group && findGroup(data.group) ? data.group : "", live: data.live === "1" });
      save();
      closeModal();
      toast("Event created");
      if (location.hash !== "#/groups/events") location.hash = "#/groups/events";
      else fillView({ keepScroll: true });
      return;
    }
    if (kind === "page") {
      var pname = (data.name || "").trim();
      var ph = cleanHandle(data.handle);
      if (!pname || ph.length < 2) { toast("Add a page name and handle."); return; }
      if (handleTaken(ph, "")) { toast("That handle is already taken on Roses."); return; }
      state.pages.unshift({ id: uid("page"), name: pname.slice(0, 60), handle: ph, category: data.category || "Creator", about: (data.about || "").trim().slice(0, 400), accent: "neon", ownerId: "me", createdAt: Date.now() });
      save();
      closeModal();
      toast("Page created");
      fillView({ keepScroll: true });
      return;
    }
    if (kind === "page-post") {
      var page = findPage(data.page);
      if (!page || page.ownerId !== "me") return;
      var pt = (data.text || "").trim();
      if (!pt) return;
      state.posts.unshift({ id: uid("p"), authorId: "me", pageId: page.id, kind: "note", text: pt, tags: parseTags(pt), createdAt: Date.now() });
      save();
      toast("Posted");
      fillView({ keepScroll: true });
      return;
    }
    if (kind === "friend") {
      var fname = (data.name || "").trim();
      var fh = cleanHandle(data.handle);
      if (!fname || fh.length < 2) { toast("Add a name and a handle."); return; }
      if (handleTaken(fh, "")) { toast("That handle is already taken on Roses."); return; }
      var id = uid("friend");
      state.profiles[id] = { id: id, name: fname.slice(0, 40), handle: fh, bio: "", accent: "neon", avatar: 2, kind: "person", xMoney: "", paypal: "", venmo: "", chime: "", donateNote: "" };
      state.friendIds.push(id);
      save();
      closeModal();
      toast("Friend added");
      fillView({ keepScroll: true });
      return;
    }
    if (kind === "board") {
      var bname = (data.name || "").trim();
      if (!bname) { toast("Name the board."); return; }
      state.boards.unshift({ id: uid("board"), name: bname.slice(0, 40), description: (data.description || "").trim().slice(0, 160), createdAt: Date.now() });
      save();
      closeModal();
      toast("Board created");
      fillView({ keepScroll: true });
      return;
    }
    if (kind === "pin") {
      var newName = (data.newBoard || "").trim();
      var boardId = data.board || "";
      if (newName) {
        var existing = null;
        for (var bi = 0; bi < state.boards.length; bi++) if (state.boards[bi].name.toLowerCase() === newName.toLowerCase()) existing = state.boards[bi];
        if (existing) boardId = existing.id;
        else {
          boardId = uid("board");
          state.boards.unshift({ id: boardId, name: newName.slice(0, 40), description: "", createdAt: Date.now() });
        }
      }
      if (!boardId || !pending.pin) { toast("Choose a board or name a new one."); return; }
      var pin = pending.pin;
      for (var pi = 0; pi < state.pins.length; pi++) {
        if (state.pins[pi].boardId === boardId && state.pins[pi].kind === pin.kind && state.pins[pi].refId === pin.id) {
          toast("Already on that board");
          closeModal();
          return;
        }
      }
      state.pins.unshift({ id: uid("pin"), boardId: boardId, kind: pin.kind, refId: pin.id, note: (data.note || "").trim().slice(0, 140), order: Date.now(), createdAt: Date.now(), sectionId: (ui.boardFor === boardId ? (ui.boardSection || "") : "") });
      save();
      closeModal();
      toast("Pinned");
      fillView({ keepScroll: true });
      return;
    }
    if (kind === "story") {
      var stext = (data.text || "").trim();
      if (!stext && !pending.file) { toast("Add a few words or a photo."); return; }
      function commitStory(media) {
        state.stories.unshift({
          id: uid("s"),
          authorId: "me",
          text: stext.slice(0, 180),
          bg: data.bg || "crimson",
          mediaId: media ? media.id : "",
          mediaType: media ? media.type : "",
          audience: data.audience === "close" ? "close" : "all",
          createdAt: Date.now()
        });
        save();
        closeModal();
        toast("Story added");
        fillView({ keepScroll: true });
      }
      if (pending.file) storePendingMedia().then(commitStory).catch(function () { toast("Could not save that file on this device."); });
      else commitStory(null);
    }
  }

  function repostVideo(id) {
    if (!videoById(id)) return;
    for (var i = 0; i < state.posts.length; i++) {
      var p = state.posts[i];
      if (p.kind === "repost" && p.repostKind === "video" && p.repostOf === id && p.authorId === "me") {
        toast("Already on your feed");
        closeModal();
        return;
      }
    }
    state.posts.unshift({ id: uid("p"), authorId: "me", kind: "repost", repostKind: "video", repostOf: id, text: "", tags: [], createdAt: Date.now() });
    save();
    closeModal();
    toast("Reposted to your feed");
  }
  function repostPost(id) {
    var post = postById(id);
    if (!post || post.kind === "repost") { toast("That note cannot be reposted."); return; }
    state.posts.unshift({ id: uid("p"), authorId: "me", kind: "repost", repostKind: "post", repostOf: id, text: "", tags: [], createdAt: Date.now() });
    save();
    closeModal();
    toast("Reposted");
    fillView({ keepScroll: true });
  }
  function deletePost(id) {
    var idx = -1;
    for (var i = 0; i < state.posts.length; i++) if (state.posts[i].id === id) idx = i;
    if (idx < 0) return;
    var item = state.posts[idx];
    if (item.authorId !== "me") return;
    state.posts.splice(idx, 1);
    save();
    fillView({ keepScroll: true });
    offerUndo("Removed", function () {
      state.posts.splice(idx, 0, item);
      save();
      fillView({ keepScroll: true });
    });
  }
  function deleteVideo(id) {
    var idx = -1;
    for (var i = 0; i < state.videos.length; i++) if (state.videos[i].id === id) idx = i;
    if (idx < 0) return;
    var item = state.videos[idx];
    if (item.authorId !== "me") return;
    state.videos.splice(idx, 1);
    save();
    fillView({ keepScroll: true });
    offerUndo("Removed", function () {
      state.videos.splice(idx, 0, item);
      save();
      fillView({ keepScroll: true });
    });
  }
  function closePops() {
    var open = document.querySelectorAll(".react-wrap.open");
    for (var i = 0; i < open.length; i++) open[i].classList.remove("open");
  }
  function applyMuteButtons() {
    var muted = !!state.settings.muted;
    var buttons = document.querySelectorAll('[data-action="mute-toggle"]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-pressed", muted ? "true" : "false");
      buttons[i].setAttribute("aria-label", muted ? "Unmute" : "Mute");
      buttons[i].innerHTML = icon(muted ? "mute" : "sound");
    }
    var videos = document.querySelectorAll("video.clip-video");
    for (var j = 0; j < videos.length; j++) videos[j].muted = muted;
  }

  function onClick(e) {
    var btn = e.target.closest("[data-action]");
    if (!btn) {
      var openMenu = document.getElementById("phone-menu");
      if (openMenu && !openMenu.hidden && !(e.target.closest && e.target.closest("#phone-menu"))) openMenu.hidden = true;
      var media = e.target.closest(".vmedia");
      if (media && media.closest(".vcard")) {
        var card = media.closest(".vcard");
        var nowTap = Date.now();
        if (nowTap - (card._tapAt || 0) < 320) {
          if (card._tapTimer) clearTimeout(card._tapTimer);
          card._tapTimer = 0;
          card._tapAt = 0;
          var vid = card.getAttribute("data-video");
          if (vid) setReaction("video:" + vid, "rose", true);
          var burst = document.createElement("span");
          burst.className = "tap-rose";
          burst.innerHTML = icon("rose");
          card.appendChild(burst);
          setTimeout(function () { if (burst.parentNode) burst.parentNode.removeChild(burst); }, 700);
          return;
        }
        if (card._held) { card._held = false; return; }
        card._tapAt = nowTap;
        if (card._tapTimer) clearTimeout(card._tapTimer);
        card._tapTimer = setTimeout(function () {
          card._tapTimer = 0;
          if (card._player) card._player.toggle();
        }, 280);
      } else closePops();
      return;
    }
    var action = btn.getAttribute("data-action");
    if (action === "phone-menu") {
      var menuEl = document.getElementById("phone-menu");
      if (!menuEl) return;
      menuEl.hidden = !menuEl.hidden;
      btn.setAttribute("aria-expanded", menuEl.hidden ? "false" : "true");
      return;
    }
    if (action === "toggle-search") {
      var bar = document.getElementById("topbar");
      if (!bar) return;
      ui.searchOpen = !bar.classList.contains("search-open");
      bar.classList.toggle("search-open", ui.searchOpen);
      btn.setAttribute("aria-expanded", ui.searchOpen ? "true" : "false");
      var field = document.getElementById("search");
      if (ui.searchOpen && field) field.focus();
      requestAnimationFrame(placeToast);
      return;
    }
    var phoneMenu = document.getElementById("phone-menu");
    if (phoneMenu) phoneMenu.hidden = true;
    if (xcall("action", { action: action, btn: btn, event: e }) === true) return;
    if (action === "modal-close") {
      if (e.target.closest(".modal")) return;
      closeModal();
      return;
    }
    if (action === "close-live-ready") {
      if (e.target.closest(".live-ready-card") && btn.getAttribute("data-action") === "close-live-ready" && e.target !== btn && !e.target.closest("button")) return;
      if (btn.classList.contains("live-ready") && e.target.closest(".live-ready-card")) return;
      if (!liveSession) {
        var root = document.getElementById("live-root");
        root.innerHTML = "";
        root.className = "";
      }
      return;
    }
    if (action === "react-open") {
      e.preventDefault();
      var wrap = btn.closest(".react-wrap");
      var was = wrap.classList.contains("open");
      closePops();
      if (!was) wrap.classList.add("open");
      return;
    }
    closePops();
    if (action === "react-set") { setReaction(btn.getAttribute("data-entity"), btn.getAttribute("data-type")); return; }
    if (action === "comments") { openComments(btn.getAttribute("data-entity")); return; }
    if (action === "share") { openShare(btn.getAttribute("data-kind") || "video", btn.getAttribute("data-id")); return; }
    if (action === "duet") { openPair("duet", btn.getAttribute("data-id")); return; }
    if (action === "stitch") { openPair("stitch", btn.getAttribute("data-id")); return; }
    if (action === "follow") { toggleFollow(btn.getAttribute("data-id")); return; }
    if (action === "play-toggle") {
      var vcard = btn.closest(".vcard");
      if (vcard && vcard._player) vcard._player.toggle();
      return;
    }
    if (action === "mute-toggle") {
      state.settings.muted = !state.settings.muted;
      save();
      applyMuteButtons();
      if (!state.settings.muted) {
        var active = null;
        for (var i = 0; i < playerList.length; i++) if (playerList[i].playing) active = playerList[i];
        if (active && active.clockVideo && !active.clockVideo()) toast("This built-in clip is silent. Sound applies when a video has audio.");
      }
      return;
    }
    if (action === "go-live") { goLive(); return; }
    if (action === "open-now") { document.body.classList.add("show-now"); return; }
    if (action === "close-now") { document.body.classList.remove("show-now"); return; }
    if (action === "cycle-speed") {
      state.settings.rate = state.settings.rate === 1 ? 1.5 : (state.settings.rate === 1.5 ? 2 : 1);
      save();
      var speeds = document.querySelectorAll('[data-action="cycle-speed"]');
      for (var sp = 0; sp < speeds.length; sp++) speeds[sp].textContent = state.settings.rate + "×";
      var rateVideos = document.querySelectorAll("video.clip-video");
      for (var rv = 0; rv < rateVideos.length; rv++) { try { rateVideos[rv].playbackRate = state.settings.rate; } catch (eRate) {} }
      return;
    }
    if (action === "hide-video") {
      var hideId = btn.getAttribute("data-id");
      if (!hideId || clipHidden(hideId)) return;
      state.hiddenVideos.push(hideId);
      save();
      offerUndo("Clip hidden on this device", function () {
        state.hiddenVideos = state.hiddenVideos.filter(function (id) { return id !== hideId; });
        save();
        fillView({ keepScroll: true });
      });
      fillView({ keepScroll: true });
      return;
    }
    if (action === "restore-video") {
      var showId = btn.getAttribute("data-id");
      state.hiddenVideos = (state.hiddenVideos || []).filter(function (id) { return id !== showId; });
      save();
      fillView({ keepScroll: true });
      return;
    }
    if (action === "save-draft") {
      var box = document.getElementById("composer");
      var draftText = box ? box.value.trim() : "";
      if (!draftText) { toast("Write a note before saving a draft."); return; }
      state.drafts = state.drafts || [];
      state.drafts.unshift({ id: uid("d"), text: draftText.slice(0, 4000), at: Date.now() });
      if (state.drafts.length > 30) state.drafts.length = 30;
      save();
      toast("Draft saved in Library");
      paintRail();
      return;
    }
    if (action === "use-draft") {
      var draft = null;
      for (var di = 0; di < state.drafts.length; di++) if (state.drafts[di].id === btn.getAttribute("data-id")) draft = state.drafts[di];
      if (!draft) return;
      ui.draft = draft.text;
      state.composerDraft = draft.text;
      save();
      location.hash = "#/feed";
      return;
    }
    if (action === "drop-draft") {
      state.drafts = (state.drafts || []).filter(function (item) { return item.id !== btn.getAttribute("data-id"); });
      save();
      fillView({ keepScroll: true });
      paintRail();
      return;
    }
    if (action === "keep-story") {
      var storyId = btn.getAttribute("data-id");
      var story = null;
      for (var si = 0; si < state.stories.length; si++) if (state.stories[si].id === storyId) story = state.stories[si];
      if (!story) return;
      state.highlights = state.highlights || [];
      for (var hi = 0; hi < state.highlights.length; hi++) if (state.highlights[hi].storyId === story.id) { toast("Already in your highlights"); return; }
      state.highlights.unshift({ id: uid("h"), storyId: story.id, authorId: story.authorId, text: story.text || "", bg: story.bg || "crimson", mediaId: story.mediaId || "", mediaType: story.mediaType || "", createdAt: story.createdAt, keptAt: Date.now() });
      save();
      toast("Kept in Library");
      return;
    }
    if (action === "drop-highlight") {
      state.highlights = (state.highlights || []).filter(function (item) { return item.id !== btn.getAttribute("data-id"); });
      save();
      fillView({ keepScroll: true });
      return;
    }
    if (action === "pin-profile") {
      getMe().pinnedVideo = btn.getAttribute("data-id") || "";
      save();
      toast("Pinned on your profile");
      fillView({ keepScroll: true });
      return;
    }
    if (action === "edit-post") {
      var editPost = postById(btn.getAttribute("data-id"));
      if (!editPost || editPost.authorId !== "me") return;
      openModal(modalWrap("Edit note", '<form data-form="edit-post"><input type="hidden" name="id" value="' + esc(editPost.id) + '"><label>Note<textarea name="text" maxlength="4000" required>' + esc(editPost.text || "") + '</textarea></label><button class="btn btn-primary" type="submit">Save</button></form>'));
      return;
    }
    if (action === "edit-rules") {
      var rulesGroup = findGroup(btn.getAttribute("data-id"));
      if (!rulesGroup || rulesGroup.createdBy !== "me") return;
      openModal(modalWrap("Group rules", '<form data-form="rules"><input type="hidden" name="id" value="' + esc(rulesGroup.id) + '"><label>Rules<textarea name="rules" maxlength="600">' + esc(rulesGroup.rules || "") + '</textarea></label><p class="hint">Saved in this browser.</p><button class="btn btn-primary" type="submit">Save rules</button></form>'));
      return;
    }
    if (action === "page-cat") {
      ui.pageCat = btn.getAttribute("data-cat") || "All";
      fillView({ keepScroll: true });
      return;
    }
    if (action === "hide-chat") {
      var chatId = btn.getAttribute("data-id");
      hideChatLine(chatId);
      if (window.RosesLiveNet && window.RosesLiveNet.sendHide) window.RosesLiveNet.sendHide(chatId);
      return;
    }
    if (action === "live-react") {
      var react = btn.getAttribute("data-react") || "heart";
      var reactor = getMe();
      var reactMsg = { id: uid("react"), name: reactor.name || "Creator", react: react };
      applyLiveReact(reactMsg);
      if (window.RosesLiveNet && window.RosesLiveNet.sendReact) window.RosesLiveNet.sendReact(reactMsg);
      return;
    }
    if (action === "live-pip") {
      var pipVideo = document.getElementById("watch-video");
      if (pipVideo && pipVideo.requestPictureInPicture) {
        var pipAsk = pipVideo.requestPictureInPicture();
        if (pipAsk && pipAsk.catch) pipAsk.catch(function () { toast("Picture in picture did not open."); });
      } else toast("Picture in picture is not available in this browser.");
      return;
    }
    if (action === "watch-live") {
      var watchId = btn.getAttribute("data-room") || "";
      if (location.hash !== "#/watch/" + watchId) location.hash = "#/watch/" + watchId;
      else openWatch(watchId);
      return;
    }
    if (action === "live-sort") {
      ui.liveSort = btn.getAttribute("data-sort") === "viewers" ? "viewers" : "new";
      fillView({ keepScroll: true });
      return;
    }
    if (action === "watch-retry") {
      if (window.RosesLiveNet && window.RosesLiveNet.retryWatch) window.RosesLiveNet.retryWatch();
      applyWatchStatus("joining");
      return;
    }
    if (action === "live-fullscreen") {
      var stage = document.querySelector(".live-stage");
      var fsVideo = document.getElementById("watch-video") || document.getElementById("live-preview");
      if (stage && stage.requestFullscreen) {
        var asked = stage.requestFullscreen();
        if (asked && asked.catch) asked.catch(function () {
          if (fsVideo && fsVideo.webkitEnterFullscreen) fsVideo.webkitEnterFullscreen();
        });
      } else if (fsVideo && fsVideo.webkitEnterFullscreen) fsVideo.webkitEnterFullscreen();
      return;
    }
    if (action === "leave-live") { closeWatch(); return; }
    if (action === "watch-sound") {
      var watchVideo = document.getElementById("watch-video");
      if (watchVideo) {
        watchVideo.muted = false;
        var watchPlay = watchVideo.play();
        if (watchPlay && watchPlay.catch) watchPlay.catch(function () {});
      }
      btn.hidden = true;
      return;
    }
    if (action === "new-video") { openNewVideo(); return; }
    if (action === "close-modal") { closeModal(); return; }
    if (action === "support-open") { openSupport(btn.getAttribute("data-who") || "site"); return; }
    if (action === "copy-text") {
      copyText(btn.getAttribute("data-copy") || "").then(function () { toast("Copied"); });
      return;
    }
    if (action === "copy-link") {
      copyText(btn.getAttribute("data-url") || linkFor("#/home")).then(function () { toast("Link copied"); });
      return;
    }
    if (action === "system-share") { systemShare(btn.getAttribute("data-url") || linkFor("#/home"), "Roses"); return; }
    if (action === "repost-video") { repostVideo(btn.getAttribute("data-id")); return; }
    if (action === "repost-post") { repostPost(btn.getAttribute("data-id")); closeModal(); return; }
    if (action === "pin") { openPin(btn.getAttribute("data-kind"), btn.getAttribute("data-id")); return; }
    if (action === "unpin") {
      var pinId = btn.getAttribute("data-id");
      state.pins = state.pins.filter(function (p) { return p.id !== pinId; });
      save();
      toast("Removed from the board");
      fillView({ keepScroll: true });
      return;
    }
    if (action === "file-pick") {
      ui.fileHost = btn.closest("form") || btn.closest(".modal") || document.getElementById("view");
      document.getElementById("pick-file").click();
      return;
    }
    if (action === "tag") {
      ui.tag = btn.getAttribute("data-tag") || "";
      ui.q = "#" + ui.tag;
      var search = document.getElementById("search");
      if (search) search.value = ui.q;
      fillView({ keepScroll: false });
      return;
    }
    if (action === "clear-search") {
      ui.q = "";
      ui.tag = "";
      var s = document.getElementById("search");
      if (s) s.value = "";
      fillView({ keepScroll: false });
      return;
    }
    if (action === "join-group") {
      var gid = btn.getAttribute("data-id");
      var members = state.groupMembers[gid] || [];
      var at = members.indexOf("me");
      if (at >= 0) members.splice(at, 1);
      else members.push("me");
      state.groupMembers[gid] = members;
      save();
      fillView({ keepScroll: true });
      return;
    }
    if (action === "rsvp") {
      var eid = btn.getAttribute("data-id");
      var status = btn.getAttribute("data-status");
      if (state.rsvps[eid] === status) delete state.rsvps[eid];
      else state.rsvps[eid] = status;
      save();
      fillView({ keepScroll: true });
      return;
    }
    if (action === "page-follow") {
      var pid = btn.getAttribute("data-id");
      var ix = state.pageFollows.indexOf(pid);
      if (ix >= 0) state.pageFollows.splice(ix, 1);
      else state.pageFollows.push(pid);
      save();
      fillView({ keepScroll: true });
      return;
    }
    if (action === "remove-friend") {
      var fid = btn.getAttribute("data-id");
      state.friendIds = state.friendIds.filter(function (id) { return id !== fid; });
      state.follows = state.follows.filter(function (id) { return id !== fid; });
      if (state.profiles[fid] && state.profiles[fid].kind === "person") delete state.profiles[fid];
      save();
      fillView({ keepScroll: true });
      return;
    }
    if (action === "delete-post") { deletePost(btn.getAttribute("data-id")); return; }
    if (action === "delete-video") { deleteVideo(btn.getAttribute("data-id")); return; }
    if (action === "delete-board") {
      var bid = btn.getAttribute("data-id");
      state.boards = state.boards.filter(function (b) { return b.id !== bid; });
      state.pins = state.pins.filter(function (p) { return p.boardId !== bid; });
      save();
      location.hash = "#/boards";
      return;
    }
    if (action === "delete-group") {
      var dg = btn.getAttribute("data-id");
      var group = findGroup(dg);
      if (!group || group.createdBy !== "me") return;
      state.groups = state.groups.filter(function (g) { return g.id !== dg; });
      state.posts = state.posts.filter(function (p) { return p.groupId !== dg; });
      delete state.groupMembers[dg];
      save();
      location.hash = "#/groups";
      return;
    }
    if (action === "delete-event") {
      var de = btn.getAttribute("data-id");
      var ev = findEvent(de);
      if (!ev || ev.createdBy !== "me") return;
      state.events = state.events.filter(function (item) { return item.id !== de; });
      delete state.rsvps[de];
      save();
      fillView({ keepScroll: true });
      return;
    }
    if (action === "delete-page") {
      var dp = btn.getAttribute("data-id");
      var pg = findPage(dp);
      if (!pg || pg.ownerId !== "me") return;
      state.pages = state.pages.filter(function (p) { return p.id !== dp; });
      state.posts = state.posts.filter(function (p) { return p.pageId !== dp; });
      state.pageFollows = state.pageFollows.filter(function (id) { return id !== dp; });
      save();
      location.hash = "#/people";
      return;
    }
    if (action === "new-group") {
      openModal(modalWrap("New group", '<form data-form="group"><label>Name<input name="name" required maxlength="60"></label><label>Description<textarea name="description" maxlength="280"></textarea></label><label>Accent<select name="accent"><option value="crimson">Crimson</option><option value="blush">Blush</option><option value="neon">Neon</option><option value="wine">Wine</option></select></label><button class="btn btn-primary" type="submit">Create group</button></form>'));
      return;
    }
    if (action === "new-event") {
      var eventGroups = '<option value="">No group</option>' + state.groups.map(function (g) { return '<option value="' + esc(g.id) + '">' + esc(g.name) + "</option>"; }).join("");
      openModal(modalWrap("New event", '<form data-form="event"><label>Name<input name="name" required maxlength="80"></label><label>When<input type="datetime-local" name="when" required></label><label>Where<input name="where" maxlength="80"></label><label>Group<select name="group">' + eventGroups + '</select></label><label class="check"><input type="checkbox" name="live" value="1"> This event is a live</label><label>Details<textarea name="details" maxlength="400"></textarea></label><button class="btn btn-primary" type="submit">Create event</button></form>'));
      return;
    }
    if (action === "new-page") {
      openModal(modalWrap("New page", '<form data-form="page"><label>Name<input name="name" required maxlength="60"></label><label>Handle<input name="handle" required maxlength="20" pattern="[A-Za-z0-9_]{2,20}"></label><label>Category<select name="category"><option>Creator</option><option>Gaming</option><option>Live</option><option>Music</option><option>Studio</option><option>Shop</option><option>Community</option></select></label><label>About<textarea name="about" maxlength="400"></textarea></label><button class="btn btn-primary" type="submit">Create page</button></form>'));
      return;
    }
    if (action === "new-friend") {
      openModal(modalWrap("Add a friend", '<form data-form="friend"><p class="hint">Saved in this browser.</p><label>Name<input name="name" required maxlength="40"></label><label>Handle<input name="handle" required maxlength="20" pattern="[A-Za-z0-9_]{2,20}"></label><button class="btn btn-primary" type="submit">Add friend</button></form>'));
      return;
    }
    if (action === "new-board") {
      openModal(modalWrap("New board", '<form data-form="board"><label>Name<input name="name" required maxlength="40"></label><label>Description<textarea name="description" maxlength="160"></textarea></label><button class="btn btn-primary" type="submit">Create board</button></form>'));
      return;
    }
    if (action === "story-add") {
      clearPendingFile();
      var bgs = ACCENT_IDS.map(function (id, idx) {
        return '<label class="swatch"><input type="radio" name="bg" value="' + id + '"' + (idx === 0 ? " checked" : "") + "><i style=\"background:" + ACCENTS[id].a + '"></i></label>';
      }).join("");
      openModal(modalWrap("Add your story", '<form data-form="story"><label>Words<textarea name="text" maxlength="180"></textarea></label><p class="hint">Color</p><div class="swatches">' + bgs + '</div><button type="button" class="btn btn-quiet" data-action="file-pick" data-intent="story">Add a photo or video</button><p class="file-chosen hint"></p><div class="file-preview"></div><label class="check"><input type="checkbox" name="audience" value="close"> Close friends</label><p class="hint">Close friends stories stay out of the main row until that filter is on. They stay on this device.</p><button class="btn btn-primary" type="submit">Add story</button></form>'));
      return;
    }
    if (action === "story-open") { openStory(btn.getAttribute("data-author"), 0); return; }
    if (action === "story-close") { closeStory(); return; }
    if (action === "story-next") { nextStory(); return; }
    if (action === "story-prev") { prevStory(); return; }
    if (action === "story-pause") {
      if (!ui.story) return;
      if (!ui.story.paused) {
        ui.story.paused = true;
        ui.story.elapsed = performance.now() - ui.story.t0;
        if (ui.story.raf) cancelAnimationFrame(ui.story.raf);
      } else {
        ui.story.paused = false;
        ui.story.t0 = performance.now() - (ui.story.elapsed || 0);
        if (motionOK()) ui.story.raf = requestAnimationFrame(storyTick);
      }
      return;
    }
    if (action === "min-live") { minLive(); return; }
    if (action === "resume-live") { resumeLive(); return; }
    if (action === "end-live") { endLive(); return; }
    if (action === "live-rose") { burstRoses(); return; }
    if (action === "save-highlight") { saveHighlight(); return; }
    if (action === "toggle-mic") {
      if (!liveSession || !liveSession.stream) return;
      var tracks = liveSession.stream.getAudioTracks();
      if (!tracks.length) return;
      var enabled = !tracks[0].enabled;
      for (var t = 0; t < tracks.length; t++) tracks[t].enabled = enabled;
      btn.textContent = enabled ? "Mic on" : "Mic off";
      return;
    }
    if (action === "reset-ask") {
      openModal(modalWrap("Reset this browser", '<p>This removes posts, videos, profile details, and support links stored in this browser.</p><div class="row"><button type="button" class="btn btn-primary" data-action="reset-yes">Reset</button><button type="button" class="btn btn-quiet" data-action="close-modal">Cancel</button></div>'));
      return;
    }
    if (action === "reset-yes") {
      try { localStorage.removeItem(KEY); } catch (err) {}
      idbClear().then(function () { location.reload(); });
    }
  }
  function onSubmit(e) {
    var form = e.target;
    if (!form || !form.getAttribute) return;
    var kind = form.getAttribute("data-form");
    if (!kind) return;
    e.preventDefault();
    handleForm(kind, form);
  }
  function onInput(e) {
    if (e.target.id === "search") {
      ui.q = e.target.value;
      if (ui.q.charAt(0) === "#") ui.tag = ui.q.slice(1).toLowerCase();
      else ui.tag = "";
      clearTimeout(searchTimer);
      searchTimer = setTimeout(function () { fillView({ keepScroll: true }); }, 120);
      return;
    }
    if (e.target.id === "composer") {
      ui.draft = e.target.value;
      state.composerDraft = ui.draft;
      updateComposerCount();
      clearTimeout(draftTimer);
      draftTimer = setTimeout(function () { save(); }, 400);
    }
    if (e.target.classList && e.target.classList.contains("scrub")) {
      var card = e.target.closest(".vcard");
      if (card && card._player) card._player.seek(Number(e.target.value) / 1000);
    }
    if (e.target.name === "handle" && e.target.form && (e.target.form.getAttribute("data-form") === "profile" || e.target.form.getAttribute("data-form") === "username")) {
      paintUsernameFeedback(e.target);
    }
  }
  function onKey(e) {
    var tag = document.activeElement ? document.activeElement.tagName : "";
    var typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    if (e.key === "Enter" && document.activeElement && document.activeElement.id === "search") {
      e.preventDefault();
      var query = String(document.activeElement.value || "").trim();
      if (!query) location.hash = "#/find";
      else {
        rememberSearch(query);
        location.hash = "#/find/" + encodeURIComponent(query);
      }
      return;
    }
    if (e.key === "Escape") {
      if (typing) { document.activeElement.blur(); return; }
      var modal = document.getElementById("modal-root");
      if (modal && modal.innerHTML) { closeModal(); return; }
      if (ui.story) { closeStory(); return; }
      return;
    }
    if (typing) return;
    if (xcall("key", e) === true) return;
    var r = route();
    if ((r.name === "home" || r.name === "v") && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      var stage = document.querySelector(".stage");
      if (stage) {
        var h = stage.clientHeight || 1;
        stage.scrollBy({ top: e.key === "ArrowDown" ? h : -h, behavior: "auto" });
        e.preventDefault();
      }
    }
    if (e.key === " " && (r.name === "home" || r.name === "v") && homeTab() !== "live") {
      var player = null;
      for (var i = 0; i < playerList.length; i++) if (playerList[i].playing) player = playerList[i];
      if (!player && playerList.length) player = playerList[0];
      if (player) {
        e.preventDefault();
        player.toggle();
      }
    }
  }
  function onResize() {
    sizeCards();
    for (var i = 0; i < playerList.length; i++) playerList[i].resize();
    placeToast();
  }
  function onVis() {
    if (document.hidden) {
      for (var i = 0; i < playerList.length; i++) playerList[i].pause();
    } else {
      syncPlayback();
      if (liveSession && !liveSession.min && liveSession.mode === "canvas") restartCanvasLoop();
    }
  }
  function onLeave() {
    if (window.RosesLiveNet) {
      try {
        window.RosesLiveNet.endHost();
        window.RosesLiveNet.endWatch();
      } catch (e) {}
    }
    if (liveSession) haltLiveMedia(liveSession);
  }
  function onHash() {
    document.body.classList.remove("show-now");
    ui.searchOpen = false;
    var bar = document.getElementById("topbar");
    if (bar) bar.classList.remove("search-open");
    hideToast();
    ui.holdStoryRefresh = true;
    closeModal();
    closeStory();
    ui.holdStoryRefresh = false;
    var r = route();
    if (watchSession && watchSession.room && (r.name !== "watch" || r.a !== watchSession.room.id)) closeWatch(true);
    renderAll();
  }
  function updateComposerCount() {
    var box = document.getElementById("composer");
    var out = document.getElementById("composer-count");
    if (!box || !out) return;
    var form = box.closest("form");
    var check = form && form.querySelector('[name="long"]');
    var longOn = !!(check && check.checked);
    var max = longOn ? 4000 : 500;
    out.textContent = box.value.length + " / " + max;
    out.classList.toggle("over", !longOn && box.value.length > 500);
  }
  function bindKeyboardInset() {
    function apply() {
      var kb = 0;
      if (window.visualViewport) {
        kb = Math.max(0, window.innerHeight - window.visualViewport.height - window.visualViewport.offsetTop);
      }
      document.documentElement.style.setProperty("--kb", Math.round(kb) + "px");
    }
    apply();
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", apply);
      window.visualViewport.addEventListener("scroll", apply);
    }
    window.addEventListener("resize", apply);
  }
  function bind() {
    var app = document.getElementById("app");
    app.addEventListener("pointerdown", function (ev) {
      var media = ev.target.closest && ev.target.closest(".vmedia");
      if (!media) return;
      var card = media.closest(".vcard");
      if (!card || !card._player) return;
      clearTimeout(card._hold);
      card._hold = setTimeout(function () {
        card._held = true;
        if (card._player) card._player.pause();
      }, 420);
    });
    app.addEventListener("pointerup", function (ev) {
      var card = ev.target.closest && ev.target.closest(".vcard");
      if (!card) return;
      clearTimeout(card._hold);
    });
    app.addEventListener("pointercancel", function (ev) {
      var card = ev.target.closest && ev.target.closest(".vcard");
      if (!card) return;
      clearTimeout(card._hold);
    });
    app.addEventListener("click", onClick);
    app.addEventListener("submit", onSubmit);
    app.addEventListener("input", onInput);
    app.addEventListener("change", function (ev) {
      if (ev.target && ev.target.name === "long") updateComposerCount();
    });
    document.addEventListener("keydown", onKey);
    document.getElementById("pick-file").addEventListener("change", onPickFile);
    document.getElementById("toast-undo").addEventListener("click", function () {
      if (undoFn) { var fn = undoFn; undoFn = null; fn(); }
      var el = document.getElementById("toast");
      if (el) el.classList.remove("show");
    });
    window.addEventListener("hashchange", onHash);
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("beforeunload", onLeave);
  }
  function coreApi() {
    return {
      get state() { return state; },
      get ui() { return ui; },
      get live() { return liveSession; },
      get watch() { return watchSession; },
      esc: esc,
      uid: uid,
      ago: ago,
      save: save,
      toast: toast,
      icon: icon,
      avatarSVG: avatarSVG,
      linkify: linkify,
      parseTags: parseTags,
      textHas: textHas,
      profile: profile,
      getMe: getMe,
      videoById: videoById,
      postById: postById,
      findGroup: findGroup,
      findBoard: findBoard,
      findEvent: findEvent,
      findPage: findPage,
      route: route,
      fillView: fillView,
      fillTopbar: fillTopbar,
      renderAll: renderAll,
      openModal: openModal,
      closeModal: closeModal,
      modalWrap: modalWrap,
      personHref: personHref,
      personLink: personLink,
      formatWhen: formatWhen,
      untilLabel: untilLabel,
      formatDuration: formatDuration,
      isMember: isMember,
      memberCount: memberCount,
      byNewest: byNewest,
      isSaved: isSaved,
      commentCount: commentCount,
      reactionControl: reactionControl,
      setReaction: setReaction,
      refreshCommentCount: refreshCommentCount,
      stillCanvas: stillCanvas,
      videoCard: videoCard,
      postCard: postCard,
      listedRooms: listedRooms,
      linkFor: linkFor,
      copyText: copyText,
      systemShare: systemShare,
      haptic: haptic,
      storiesByAuthor: storiesByAuthor,
      activeStories: activeStories,
      allowExternalSupport: allowExternalSupport,
      hasSupport: hasSupport,
      cleanHandle: cleanHandle,
      handleTaken: handleTaken,
      usernameRecord: usernameRecord,
      applyUsername: applyUsername,
      paintRail: paintRail,
      clipHidden: clipHidden,
      watchedFraction: watchedFraction,
      mediaURL: mediaURL,
      syncBodyClass: syncBodyClass,
      formValues: formValues,
      pushChat: pushChat,
      offerUndo: offerUndo,
      currentVideo: function () {
        for (var i = 0; i < playerList.length; i++) if (playerList[i].playing) return playerList[i].rec;
        return playerList.length ? playerList[0].rec : null;
      },
      fullscreenCurrent: function () {
        var card = null;
        for (var i = 0; i < playerList.length; i++) if (playerList[i].playing) card = playerList[i].card;
        if (!card && playerList.length) card = playerList[0].card;
        if (!card) return;
        var video = card.querySelector("video");
        if (card.requestFullscreen) {
          var asked = card.requestFullscreen();
          if (asked && asked.catch) asked.catch(function () {
            if (video && video.webkitEnterFullscreen) video.webkitEnterFullscreen();
          });
        } else if (video && video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      },
      toggleMute: function () {
        state.settings.muted = !state.settings.muted;
        save();
        applyMuteButtons();
      },
      setLoop: function (on) {
        state.settings.loop = !!on;
        save();
        var vids = document.querySelectorAll("video.clip-video");
        for (var i = 0; i < vids.length; i++) vids[i].loop = !!on;
      },
      pauseStory: function () {
        if (!ui.story || ui.story.paused) return;
        ui.story.paused = true;
        ui.story.elapsed = performance.now() - ui.story.t0;
        if (ui.story.raf) cancelAnimationFrame(ui.story.raf);
      },
      resumeStory: function () {
        if (!ui.story || !ui.story.paused) return;
        ui.story.paused = false;
        ui.story.t0 = performance.now() - (ui.story.elapsed || 0);
        if (motionOK()) ui.story.raf = requestAnimationFrame(storyTick);
      },
      prepareFile: prepareFile,
      storeBlob: function (blob) {
        var id = uid("media");
        return idbPut(id, blob).then(function () { return id; });
      }
    };
  }
  function boot() {
    var splash = document.getElementById("boot");
    if (splash && splash.parentNode) splash.parentNode.removeChild(splash);
    state = hydrate(load());
    try {
      if (window.RosesExpand && window.RosesExpand.attach) window.RosesExpand.attach(coreApi());
    } catch (err) {
      if (window.console && console.error) console.error(err);
    }
    save();
    syncBodyClass();
    buildShell();
    bind();
    bindKeyboardInset();
    renderAll();
    updateComposerCount();
    try {
      if (window.RosesExpand && window.RosesExpand.afterBoot) window.RosesExpand.afterBoot();
    } catch (err2) {
      if (window.console && console.error) console.error(err2);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
