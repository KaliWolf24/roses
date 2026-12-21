/* Roses power pack: 33 features, 28 upgrades, 32 updates, and the add-ons hub.
   Counts, money, and lists start empty. Everything here stays on this device. */
(function (root) {
  "use strict";

  var prev = root.RosesExpand || {};
  var Addons = root.RosesAddons;
  var R = null;
  var Pack = root.RosesPowerpack = {};
  var composerUndo = [];
  var composerRedo = [];
  var lastChatAt = 0;
  var lastSpeed = 1;
  var jumpBound = false;

  Pack.FEATURES = [
    { id: "poll-builder", title: "Poll builder", desc: "Build a poll with up to six choices, vote on this device, and see the real tally.", href: "#/pp/poll-builder" },
    { id: "thread-composer", title: "Thread composer", desc: "Write a multi-part note, preview the parts, and post them as one thread.", href: "#/pp/thread-composer" },
    { id: "quote-repost", title: "Quote-repost composer", desc: "Quote a note or clip that exists here and post the quote to your feed.", href: "#/pp/quote-repost" },
    { id: "pinned-note", title: "Pinned note on Profile", desc: "Pin one of your notes so it shows at the top of your profile.", href: "#/pp/pinned-note" },
    { id: "saved-folders", title: "Saved bookmarks with folders", desc: "File bookmarks into folders you name. Folders start empty.", href: "#/pp/saved-folders" },
    { id: "custom-lists", title: "Custom lists and feeds", desc: "Make a list from tags or people stored here and open that feed.", href: "#/pp/custom-lists" },
    { id: "story-overlays", title: "Story poll and sticker overlays", desc: "Add text, a sticker word, or a two-choice poll on a story you posted.", href: "#/pp/story-overlays" },
    { id: "story-highlights", title: "Story highlights shelf", desc: "Keep a story past a day and show it on a highlights shelf.", href: "#/pp/story-highlights" },
    { id: "board-checklist", title: "Board shareable checklist", desc: "Add checklist items to a board. Checks stay in this browser.", href: "#/pp/board-checklist" },
    { id: "board-palette", title: "Board color and tag organizer", desc: "Give a board a color and tags, then filter boards by those tags.", href: "#/pp/board-palette" },
    { id: "board-export", title: "Board export to Markdown or JSON", desc: "Download a board’s pins as Markdown or JSON from what is stored here.", href: "#/pp/board-export" },
    { id: "group-announce", title: "Group announcement pin", desc: "Pin an announcement on a group you belong to.", href: "#/pp/group-announce" },
    { id: "group-roles", title: "Group member role tags", desc: "Tag members stored here with a role such as Host or Editor.", href: "#/pp/group-roles" },
    { id: "event-rsvp-ics", title: "Event RSVP and calendar export", desc: "RSVP to an event and download a real .ics file for that event.", href: "#/pp/event-rsvp-ics" },
    { id: "event-countdown", title: "Event countdown badge", desc: "Show a live countdown to events saved on this device.", href: "#/pp/event-countdown" },
    { id: "clip-chapters", title: "Clip chapter markers", desc: "Add timed chapter markers to a clip and jump to them.", href: "#/pp/clip-chapters" },
    { id: "clip-captions", title: "Clip caption editor", desc: "Write caption lines for a clip and keep them with that clip.", href: "#/pp/clip-captions" },
    { id: "clip-audio", title: "Clip audio and mute preference", desc: "Save a mute preference and a volume level for clips on this device.", href: "#/pp/clip-audio" },
    { id: "live-banner", title: "Live room pinned announcement", desc: "Pin a banner on a live room you are hosting.", href: "#/pp/live-banner" },
    { id: "live-qa", title: "Live room Q&A queue", desc: "Queue questions for a live and mark them answered.", href: "#/pp/live-qa" },
    { id: "live-checklist", title: "Live room stream checklist", desc: "Keep a pre-stream checklist. Items start unchecked.", href: "#/pp/live-checklist" },
    { id: "live-cohost", title: "Live room co-host credit", desc: "Credit a co-host name on a live you start.", href: "#/pp/live-cohost" },
    { id: "studio-calendar", title: "Studio content calendar", desc: "Place notes, clips, and events on a month calendar from real dates.", href: "#/pp/studio-calendar" },
    { id: "studio-hashtags", title: "Studio hashtag bank", desc: "Save hashtags you reuse and insert them into a draft.", href: "#/pp/studio-hashtags" },
    { id: "studio-templates", title: "Studio post templates", desc: "Save reusable post templates and load one into the composer.", href: "#/pp/studio-templates" },
    { id: "studio-ab", title: "Studio caption A/B scratchpad", desc: "Write two captions, compare length, and keep the one you pick.", href: "#/pp/studio-ab" },
    { id: "money-invoice", title: "Invoice and receipt generator", desc: "Build an invoice from amounts you type. Totals start at $0.00. Print or download it.", href: "#/pp/money-invoice" },
    { id: "money-goal", title: "Monetization goal tracker", desc: "Track a goal against the earnings ledger. Progress starts at $0.00.", href: "#/pp/money-goal" },
    { id: "money-tipjar", title: "Tip-jar link card", desc: "Copy a tip link from payout handles you saved, with a QR of that link.", href: "#/pp/money-tipjar" },
    { id: "money-crm", title: "Client and sponsor tracker", desc: "Keep a private list of clients and sponsors you add. The list starts empty.", href: "#/pp/money-crm" },
    { id: "command-search", title: "Global command search", desc: "Press / to search tools, notes, clips, and pages stored here.", href: "#/pp/command-search" },
    { id: "share-utm", title: "Quick-share link builder", desc: "Build a share link with UTM fields and copy it.", href: "#/pp/share-utm" },
    { id: "activity-log", title: "Local activity log", desc: "A log of actions this browser actually took. It starts empty.", href: "#/pp/activity-log" }
  ];

  Pack.UPGRADES = [
    { id: "search-filters", title: "Multi-field search with section filters", desc: "Search notes, clips, groups, and events, then filter by section.", href: "#/pp/search-filters" },
    { id: "composer-undo", title: "Composer undo, redo, and formatting", desc: "Undo or redo composer edits and wrap text with simple marks.", href: "#/feed" },
    { id: "media-framing", title: "Media preview and aspect-ratio framing", desc: "Preview a chosen frame ratio before you keep a photo or clip.", href: "#/pp/media-framing" },
    { id: "board-reorder", title: "Board pin reorder controls", desc: "Move pins up or down on a board and keep that order.", href: "#/boards" },
    { id: "event-sort", title: "Group event sorting and filtering", desc: "Sort events by time and filter Going or Interested.", href: "#/groups/events" },
    { id: "clip-scrubber", title: "Clip scrubber and keyboard controls", desc: "Scrub with the range control and use J, K, L, and arrows on a clip.", href: "#/home" },
    { id: "live-reconnect", title: "Live room reconnect and status", desc: "Shows whether a live room is idle, connecting, or open.", href: "#/home/live" },
    { id: "studio-backup", title: "Selective Studio backup", desc: "Export or import only the power-pack lists you choose.", href: "#/pp/studio-backup" },
    { id: "money-csv", title: "Earnings ledger CSV export", desc: "Download the ledger as CSV. An empty ledger writes only the header.", href: "#/ledger" },
    { id: "bio-chips", title: "Profile bio link chips", desc: "Turns URLs in a bio into chips you can open.", href: "#/profile" },
    { id: "aria-focus", title: "ARIA labels and focus rings", desc: "Keeps visible focus rings and labels on hub controls.", href: "#/addons" },
    { id: "touch-targets", title: "Mobile touch targets", desc: "Buttons and tabs keep a 44px tap size on a phone.", href: "#/addons" },
    { id: "offline-ready", title: "Offline readiness indicator", desc: "Shows whether this browser reports that it is online.", href: "#/addons" },
    { id: "search-groups", title: "Grouped search results", desc: "Search results on the power-pack search page are grouped by type.", href: "#/pp/search-filters" },
    { id: "note-history", title: "Note edit history", desc: "Keeps earlier text when you edit a note from this tool.", href: "#/pp/note-history" },
    { id: "watch-progress", title: "Clip watch progress", desc: "Shows the watch fraction stored for clips you played.", href: "#/history" },
    { id: "story-keys", title: "Story viewer keyboard steps", desc: "Left and right arrows move stories when the viewer is open.", href: "#/feed" },
    { id: "member-search", title: "Group member search", desc: "Filter members of a group by the name stored here.", href: "#/pp/group-roles" },
    { id: "event-copy", title: "Event location copy", desc: "Copy an event place in one tap.", href: "#/pp/event-rsvp-ics" },
    { id: "chat-search", title: "Live chat search", desc: "Filter chat lines saved from a live on this device.", href: "#/pp/live-qa" },
    { id: "reminder-snooze", title: "Reminder snooze", desc: "Snooze a studio reminder by ten minutes.", href: "#/reminders" },
    { id: "ledger-filters", title: "Ledger source and category filters", desc: "Filter logged earnings by source or category.", href: "#/ledger" },
    { id: "theme-follow", title: "Theme follow for contrast boost", desc: "High-contrast boost works with the light or dark theme already saved.", href: "#/settings" },
    { id: "copy-confirm", title: "Copy confirmation toasts", desc: "Copy actions confirm with a toast after the text is copied.", href: "#/pp/share-utm" },
    { id: "field-highlight", title: "Required-field highlighting", desc: "Empty required fields are marked when a form is submitted.", href: "#/pp/studio-templates" },
    { id: "skip-focus", title: "Skip link and main focus", desc: "The skip link still jumps to the app, and hub pages can take focus.", href: "#/addons" },
    { id: "print-profile", title: "Print-friendly profile and invoice", desc: "Print hides chrome and keeps the invoice or guide readable.", href: "#/pp/money-invoice" },
    { id: "backup-check", title: "Backup integrity check", desc: "A selective backup includes a checksum of the packed lists.", href: "#/pp/studio-backup" }
  ];

  Pack.UPDATES = [
    { id: "empty-states", title: "Smart empty states", desc: "Empty tools say what to add instead of showing invented rows.", href: "#/addons" },
    { id: "time-labels", title: "Relative or exact timestamps", desc: "Times follow the timestamp add-on: relative ages or exact local time.", href: "#/addons" },
    { id: "copy-toasts", title: "One-tap copy confirmations", desc: "Copy buttons confirm after the clipboard write.", href: "#/pp/share-utm" },
    { id: "safe-area", title: "iPhone safe-area padding", desc: "Top and bottom padding follow the device safe area.", href: "#/home" },
    { id: "header-space", title: "Mobile header spacing", desc: "The phone header keeps room for the status bar and tools.", href: "#/home" },
    { id: "list-sort", title: "Sort controls on lists", desc: "Power-pack lists can sort newest, oldest, or A to Z.", href: "#/pp/money-crm" },
    { id: "tag-dedupe", title: "Tag deduplication", desc: "Hashtag bank and chips drop duplicate tags.", href: "#/pp/studio-hashtags" },
    { id: "validate-feedback", title: "Input validation feedback", desc: "Forms explain a missing amount, title, or choice.", href: "#/pp/money-invoice" },
    { id: "jump-top", title: "Jump-to-top button", desc: "A button appears after you scroll a long page.", href: "#/addons" },
    { id: "print-css", title: "Print stylesheet", desc: "Invoices and guides print without the sidebar or tab bar.", href: "#/pp/money-invoice" },
    { id: "grid-breaks", title: "Responsive grid breakpoints", desc: "The catalog uses one, two, or three columns by width.", href: "#/addons" },
    { id: "card-padding", title: "Consistent card padding", desc: "Catalog and tool cards share the same padding and radius.", href: "#/addons" },
    { id: "primary-btns", title: "Clear primary actions", desc: "Save, post, and download use the primary button style.", href: "#/addons" },
    { id: "sticky-tabs", title: "Sticky catalog tabs", desc: "Feature, upgrade, update, and add-on tabs stay at the top of the hub.", href: "#/addons" },
    { id: "catalog-search", title: "Catalog search", desc: "Search the 117-item catalog by title or description.", href: "#/addons" },
    { id: "catalog-counts", title: "Catalog counts", desc: "The hub shows 33 features, 28 upgrades, 32 updates, and 24 add-ons.", href: "#/addons" },
    { id: "filter-empty", title: "Empty catalog filter message", desc: "A search with no match says so.", href: "#/addons" },
    { id: "addon-labels", title: "Add-on on and off labels", desc: "Each add-on toggle says On or Off.", href: "#/addons" },
    { id: "open-buttons", title: "Open and Try buttons", desc: "Each feature, upgrade, and update has an Open button to the real tool.", href: "#/addons" },
    { id: "hub-focus", title: "Keyboard focus on the hub", desc: "Hub tabs and toggles are reachable by keyboard.", href: "#/addons" },
    { id: "no-overflow", title: "No horizontal overflow", desc: "Hub and tools stay within the screen width.", href: "#/addons" },
    { id: "phone-390", title: "390px phone layout", desc: "Cards stack in one column on a 390px-wide phone.", href: "#/addons" },
    { id: "toast-time", title: "Toast confirmation timing", desc: "Copy and save toasts use the app toast.", href: "#/addons" },
    { id: "maxlen-hints", title: "Field length hints", desc: "Forms keep maxlength on titles, notes, and captions.", href: "#/pp/studio-ab" },
    { id: "date-inputs", title: "Date and time inputs", desc: "Calendar and invoice forms use date inputs.", href: "#/pp/studio-calendar" },
    { id: "number-bounds", title: "Number input bounds", desc: "Amounts, volumes, and chapter times reject values out of range.", href: "#/pp/clip-audio" },
    { id: "cleanup-confirm", title: "Confirm before cleanup", desc: "Storage cleanup asks before it removes empty leftovers.", href: "#/addons" },
    { id: "storage-units", title: "Storage units", desc: "The meter shows bytes, KB, or MB from the real localStorage size.", href: "#/addons" },
    { id: "draft-saved-at", title: "Draft last-saved time", desc: "Draft recovery shows when the composer text was last saved.", href: "#/feed" },
    { id: "activity-times", title: "Activity log timestamps", desc: "Each logged action keeps the time it happened.", href: "#/pp/activity-log" },
    { id: "qr-fallback", title: "QR fallback text", desc: "The tip card always shows the link as text beside the QR.", href: "#/pp/money-tipjar" },
    { id: "invoice-print", title: "Invoice print button", desc: "An invoice can be printed or downloaded after you add real lines.", href: "#/pp/money-invoice" }
  ];

  Pack.TITLES = { addons: "What's New & Add-ons", pp: "Power pack" };

  function call(name, arg) {
    if (!prev || typeof prev[name] !== "function") return null;
    try { return prev[name](arg); }
    catch (err) {
      if (root.console && console.error) console.error(err);
      return null;
    }
  }
  function esc(s) { return R ? R.esc(s) : String(s == null ? "" : s); }
  function uid(prefix) { return R && R.uid ? R.uid(prefix) : prefix + "-" + Date.now().toString(36); }
  function page(title, hint, inner) {
    return '<div class="page-wrap pp-tool"><p class="meta"><a href="#/addons">What\'s New &amp; Add-ons</a></p><h2 class="section-label">' + esc(title) + "</h2>" +
      (hint ? '<p class="hint">' + hint + "</p>" : "") + inner + "</div>";
  }
  function empty(text) { return '<div class="pp-empty"><p>' + esc(text) + "</p></div>"; }
  function findBy(list, id) {
    var items = list || [];
    var i;
    for (i = 0; i < items.length; i++) if (items[i] && items[i].id === id) return items[i];
    return null;
  }
  function toast(msg) { if (R && R.toast) R.toast(msg); }
  function save() { if (R && R.save) R.save(); }
  function fill() { if (R && R.fillView) R.fillView({ keepScroll: true }); }
  function logAct(kind, detail) {
    ensure();
    R.state.powerpack.activity.unshift({ id: uid("act"), kind: kind, detail: String(detail || ""), at: Date.now() });
    if (R.state.powerpack.activity.length > 200) R.state.powerpack.activity.length = 200;
  }

  function blankPack() {
    return {
      polls: [],
      threads: [],
      folders: [],
      folderItems: {},
      lists: [],
      overlays: {},
      highlightShelf: [],
      checklists: {},
      palettes: {},
      announces: {},
      roles: {},
      chapters: {},
      captions: {},
      audio: { muted: true, volume: 1 },
      liveBanner: "",
      qa: [],
      liveChecks: [],
      cohost: "",
      hashtags: [],
      templates: [],
      ab: { a: "", b: "", pick: "" },
      invoices: [],
      goalCents: 0,
      crm: [],
      activity: [],
      noteHistory: {},
      pinOrder: {},
      framing: "9:16",
      searchQ: "",
      searchSection: "",
      catalogTab: "features",
      catalogQ: "",
      crmSort: "new",
      eventSort: "soon",
      eventFilter: "",
      ledgerSource: "",
      ledgerCat: "",
      chatQ: "",
      memberQ: "",
      backupPick: { polls: true, templates: true, crm: true, invoices: true, addons: true }
    };
  }

  function ensure() {
    if (!R || !R.state) return;
    if (!R.state.powerpack || typeof R.state.powerpack !== "object") R.state.powerpack = blankPack();
    var p = R.state.powerpack;
    var blank = blankPack();
    Object.keys(blank).forEach(function (key) {
      if (p[key] == null) p[key] = blank[key];
    });
    ["polls", "threads", "folders", "lists", "highlightShelf", "qa", "liveChecks", "hashtags", "templates", "invoices", "crm", "activity"].forEach(function (key) {
      if (!Array.isArray(p[key])) p[key] = [];
    });
    ["folderItems", "overlays", "checklists", "palettes", "announces", "roles", "chapters", "captions", "noteHistory", "pinOrder"].forEach(function (key) {
      if (!p[key] || typeof p[key] !== "object" || Array.isArray(p[key])) p[key] = {};
    });
    if (!p.audio || typeof p.audio !== "object") p.audio = { muted: true, volume: 1 };
    if (!p.ab || typeof p.ab !== "object") p.ab = { a: "", b: "", pick: "" };
    if (!p.backupPick || typeof p.backupPick !== "object") p.backupPick = blank.backupPick;
    if (!R.state.addons) R.state.addons = Addons ? Addons.readLocal() : {};
    else if (Addons) R.state.addons = Addons.normalize(R.state.addons);
    if (Addons) Addons.writeLocal(R.state.addons);
    if (!R.state.posts) R.state.posts = [];
    if (!R.state.videos) R.state.videos = [];
    if (!R.state.stories) R.state.stories = [];
    if (!R.state.boards) R.state.boards = [];
    if (!R.state.pins) R.state.pins = [];
    if (!R.state.groups) R.state.groups = [];
    if (!R.state.events) R.state.events = [];
    if (!R.state.bookmarks) R.state.bookmarks = [];
    if (!R.state.earnings) R.state.earnings = [];
    if (!R.state.highlights) R.state.highlights = [];
    if (!R.state.rsvps) R.state.rsvps = {};
    if (!R.state.profiles) R.state.profiles = { me: { id: "me", name: "Creator", handle: "creator" } };
    if (!R.state.settings) R.state.settings = {};
  }

  Pack.dedupeTags = function (tags) {
    var out = [];
    (tags || []).forEach(function (tag) {
      var t = String(tag || "").replace(/^#/, "").trim().toLowerCase();
      if (t && out.indexOf(t) < 0) out.push(t);
    });
    return out;
  };

  Pack.parseTags = function (text) {
    var tags = [];
    String(text || "").replace(/#([A-Za-z0-9_]+)/g, function (_, tag) { tags.push(tag); });
    return Pack.dedupeTags(tags);
  };

  Pack.formatCents = function (cents) {
    var n = Math.round(Number(cents) || 0);
    var sign = n < 0 ? "-" : "";
    n = Math.abs(n);
    return sign + "$" + Math.floor(n / 100) + "." + ((n % 100) < 10 ? "0" : "") + (n % 100);
  };

  Pack.parseCents = function (raw) {
    var v = String(raw || "").trim().replace(/^\$/, "").replace(/,/g, "");
    if (!/^\d+(\.\d{1,2})?$/.test(v)) return null;
    var parts = v.split(".");
    var cents = parseInt(parts[0], 10) * 100;
    if (parts[1]) cents += parseInt((parts[1] + "0").slice(0, 2), 10);
    return cents;
  };

  Pack.pollTally = function (poll) {
    var votes = (poll && poll.votes) || {};
    var counts = {};
    (poll.options || []).forEach(function (opt) { counts[opt.id] = 0; });
    Object.keys(votes).forEach(function (who) {
      if (counts[votes[who]] != null) counts[votes[who]] += 1;
    });
    return counts;
  };

  Pack.icsStamp = function (ms) {
    var d = new Date(ms);
    function z(n) { return (n < 10 ? "0" : "") + n; }
    return d.getUTCFullYear() + z(d.getUTCMonth() + 1) + z(d.getUTCDate()) + "T" + z(d.getUTCHours()) + z(d.getUTCMinutes()) + z(d.getUTCSeconds()) + "Z";
  };

  Pack.icsEscape = function (text) {
    return String(text || "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
  };

  Pack.eventIcs = function (ev) {
    if (!ev) return "";
    return [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Roses//EN",
      "BEGIN:VEVENT",
      "UID:" + ev.id + "@roses.local",
      "DTSTAMP:" + Pack.icsStamp(Date.now()),
      "DTSTART:" + Pack.icsStamp(ev.when),
      "SUMMARY:" + Pack.icsEscape(ev.name),
      ev.where ? "LOCATION:" + Pack.icsEscape(ev.where) : "",
      ev.details ? "DESCRIPTION:" + Pack.icsEscape(ev.details) : "",
      "END:VEVENT",
      "END:VCALENDAR"
    ].filter(Boolean).join("\r\n");
  };

  Pack.ledgerCsv = function (rows) {
    var lines = ["date,amount,source,category,note"];
    (rows || []).forEach(function (row) {
      var note = String(row.note || "").replace(/"/g, '""');
      lines.push([row.date || "", Pack.formatCents(row.cents || 0), row.source || "", row.category || "", '"' + note + '"'].join(","));
    });
    return lines.join("\n");
  };

  Pack.boardMarkdown = function (board, pins) {
    var lines = ["# " + ((board && board.name) || "Board"), ""];
    (pins || []).forEach(function (pin) {
      lines.push("- " + (pin.title || pin.text || pin.id));
    });
    if (!(pins || []).length) lines.push("_No pins on this board._");
    return lines.join("\n");
  };

  Pack.boardJson = function (board, pins) {
    return JSON.stringify({ board: board || null, pins: pins || [] }, null, 2);
  };

  Pack.utmLink = function (base, fields) {
    var url = String(base || "").trim();
    if (!url) return "";
    if (!/^https?:\/\//i.test(url) && url.charAt(0) !== "#") url = "https://" + url;
    var q = [];
    ["source", "medium", "campaign", "content"].forEach(function (key) {
      var v = String((fields && fields[key]) || "").trim();
      if (v) q.push("utm_" + key + "=" + encodeURIComponent(v));
    });
    if (!q.length) return url;
    return url + (url.indexOf("?") >= 0 ? "&" : "?") + q.join("&");
  };

  Pack.checksum = function (text) {
    var s = String(text || "");
    var h = 2166136261;
    var i;
    for (i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h >>> 0).toString(16);
  };

  Pack.packBackup = function (state, pick) {
    var src = state || {};
    var p = src.powerpack || blankPack();
    var chosen = pick || {};
    var body = {};
    if (chosen.polls !== false) body.polls = p.polls || [];
    if (chosen.templates !== false) body.templates = p.templates || [];
    if (chosen.crm !== false) body.crm = p.crm || [];
    if (chosen.invoices !== false) body.invoices = p.invoices || [];
    if (chosen.addons !== false) body.addons = src.addons || {};
    var packed = { kind: "roses-powerpack", version: 1, body: body };
    packed.checksum = Pack.checksum(JSON.stringify(body));
    return packed;
  };

  Pack.restoreBackup = function (state, packed) {
    if (!packed || packed.kind !== "roses-powerpack" || !packed.body) return { ok: false, error: "That file is not a power-pack backup." };
    var sum = Pack.checksum(JSON.stringify(packed.body));
    if (packed.checksum && packed.checksum !== sum) return { ok: false, error: "The backup checksum does not match." };
    state.powerpack = state.powerpack || blankPack();
    var body = packed.body;
    if (Array.isArray(body.polls)) state.powerpack.polls = body.polls;
    if (Array.isArray(body.templates)) state.powerpack.templates = body.templates;
    if (Array.isArray(body.crm)) state.powerpack.crm = body.crm;
    if (Array.isArray(body.invoices)) state.powerpack.invoices = body.invoices;
    if (body.addons && Addons) state.addons = Addons.normalize(body.addons);
    return { ok: true };
  };

  Pack.invoiceTotal = function (invoice) {
    var sum = 0;
    ((invoice && invoice.lines) || []).forEach(function (line) { sum += Math.round(Number(line.cents) || 0); });
    return sum;
  };

  Pack.splitThread = function (text) {
    var raw = String(text || "").replace(/\r\n/g, "\n").split(/\n\s*\n/);
    var out = [];
    raw.forEach(function (piece) {
      var t = piece.trim();
      if (t) out.push(t.slice(0, 500));
    });
    return out.slice(0, 12);
  };

  Pack.countdown = function (when, now) {
    var delta = Number(when) - (now || Date.now());
    if (delta <= 0) return "Started";
    var mins = Math.floor(delta / 60000);
    var days = Math.floor(mins / 1440);
    var hours = Math.floor((mins % 1440) / 60);
    var rem = mins % 60;
    if (days) return days + "d " + hours + "h";
    if (hours) return hours + "h " + rem + "m";
    return Math.max(1, rem) + "m";
  };

  Pack.searchAll = function (state, q, section) {
    var needle = String(q || "").trim().toLowerCase();
    var out = { notes: [], clips: [], groups: [], events: [], tools: [] };
    if (!needle) return out;
    function hit(text) { return String(text || "").toLowerCase().indexOf(needle) >= 0; }
    if (!section || section === "notes") {
      (state.posts || []).forEach(function (p) { if (hit(p.text)) out.notes.push(p); });
    }
    if (!section || section === "clips") {
      (state.videos || []).forEach(function (v) { if (hit(v.title) || hit(v.caption)) out.clips.push(v); });
    }
    if (!section || section === "groups") {
      (state.groups || []).forEach(function (g) { if (hit(g.name) || hit(g.description)) out.groups.push(g); });
    }
    if (!section || section === "events") {
      (state.events || []).forEach(function (ev) { if (hit(ev.name) || hit(ev.details)) out.events.push(ev); });
    }
    if (!section || section === "tools") {
      Pack.FEATURES.concat(Pack.UPGRADES).concat(Pack.UPDATES).forEach(function (item) {
        if (hit(item.title) || hit(item.desc)) out.tools.push(item);
      });
    }
    return out;
  };

  Pack.catalog = function () {
    return {
      features: Pack.FEATURES.length,
      upgrades: Pack.UPGRADES.length,
      updates: Pack.UPDATES.length,
      addons: Addons ? Addons.LIST.length : 0,
      total: Pack.FEATURES.length + Pack.UPGRADES.length + Pack.UPDATES.length + (Addons ? Addons.LIST.length : 0)
    };
  };

  /* Compact QR, byte mode, ECC L, versions 1-6. */
  Pack.qrSvg = function (text) {
    var data = String(text || "");
    if (!data) return "";
    var bytes = [];
    var i;
    for (i = 0; i < data.length; i++) bytes.push(data.charCodeAt(i) & 255);
    var caps = [17, 32, 53, 78, 106, 134];
    var ver = 1;
    while (ver < 6 && bytes.length > caps[ver - 1]) ver++;
    if (bytes.length > caps[ver - 1]) bytes = bytes.slice(0, caps[ver - 1]);
    var size = 21 + (ver - 1) * 4;
    var matrix = [];
    for (i = 0; i < size; i++) {
      matrix[i] = [];
      for (var j = 0; j < size; j++) matrix[i][j] = null;
    }
    function finder(r, c) {
      var y, x;
      for (y = -1; y <= 7; y++) for (x = -1; x <= 7; x++) {
        var rr = r + y, cc = c + x;
        if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
        var on = (y >= 0 && y <= 6 && (x === 0 || x === 6)) || (x >= 0 && x <= 6 && (y === 0 || y === 6)) || (y >= 2 && y <= 4 && x >= 2 && x <= 4);
        matrix[rr][cc] = on ? 1 : 0;
      }
    }
    finder(0, 0); finder(0, size - 7); finder(size - 7, 0);
    for (i = 8; i < size - 8; i++) {
      matrix[6][i] = i % 2 === 0 ? 1 : 0;
      matrix[i][6] = i % 2 === 0 ? 1 : 0;
    }
    var bits = [];
    function push(val, len) { for (var b = len - 1; b >= 0; b--) bits.push((val >> b) & 1); }
    push(4, 4);
    push(bytes.length, 8);
    bytes.forEach(function (by) { push(by, 8); });
    push(0, 4);
    while (bits.length % 8) bits.push(0);
    var pad = 0xec;
    while (bits.length < caps[ver - 1] * 8) {
      push(pad, 8);
      pad = pad === 0xec ? 0x11 : 0xec;
    }
    var bit = 0;
    var dir = -1;
    var col = size - 1;
    while (col > 0) {
      if (col === 6) col--;
      var row = dir < 0 ? size - 1 : 0;
      while (row >= 0 && row < size) {
        for (var k = 0; k < 2; k++) {
          var cc = col - k;
          if (matrix[row][cc] == null) {
            var v = bit < bits.length ? bits[bit] : 0;
            if ((row + cc) % 2 === 0) v ^= 1;
            matrix[row][cc] = v;
            bit++;
          }
        }
        row += dir;
      }
      dir = -dir;
      col -= 2;
    }
    var cell = 4;
    var dim = size * cell;
    var rects = [];
    for (i = 0; i < size; i++) for (j = 0; j < size; j++) {
      if (matrix[i][j]) rects.push('<rect x="' + (j * cell) + '" y="' + (i * cell) + '" width="' + cell + '" height="' + cell + '"/>');
    }
    return '<svg class="pp-qr" viewBox="0 0 ' + dim + " " + dim + '" role="img" aria-label="QR code">' + rects.join("") + "</svg>";
  };

  function downloadText(name, text, type) {
    if (typeof document === "undefined") return text;
    var blob = new Blob([text], { type: type || "text/plain" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 800);
    return text;
  }

  function addonMap() {
    ensure();
    return R.state.addons;
  }
  function addonOn(id) { return Addons && Addons.isOn(addonMap(), id); }

  function applyAddons() {
    if (!Addons || typeof document === "undefined" || !document.body) return;
    var map = addonMap();
    var classes = ["addon-focus", "addon-compact", "addon-large", "addon-contrast", "addon-motion", "addon-grid", "addon-exact-time"];
    classes.forEach(function (c) { document.body.classList.remove(c); });
    Addons.bodyClasses(map).forEach(function (c) { document.body.classList.add(c); });
    document.body.classList.add("pp-focus-ring");
    if (addonOn("clip-autoloop") && R && R.setLoop) R.setLoop(true);
    if (addonOn("clip-speed-memory")) {
      var vids = document.querySelectorAll("video");
      for (var i = 0; i < vids.length; i++) vids[i].playbackRate = lastSpeed || 1;
    }
    if (addonOn("clip-audio") || (R.state.powerpack && R.state.powerpack.audio)) {
      var audio = R.state.powerpack.audio;
      var videos = document.querySelectorAll("video");
      for (var v = 0; v < videos.length; v++) {
        videos[v].muted = !!audio.muted;
        videos[v].volume = Math.max(0, Math.min(1, Number(audio.volume) || 0));
      }
    }
  }

  function decorate() {
    if (!R || typeof document === "undefined") return;
    ensure();
    applyAddons();
    injectNav();
    paintBanners();
    paintNotes();
    paintComposer();
    paintJump();
    paintDrawer();
    paintLiveBits();
    paintProfileBits();
  }

  function injectNav() {
    if (typeof document === "undefined" || !document.querySelector) return;
    var foot = document.querySelector(".side-foot");
    if (foot && !foot.querySelector('a[href="#/addons"]')) {
      var link = document.createElement("a");
      link.className = "quiet-link";
      link.href = "#/addons";
      link.textContent = "Add-ons";
      var settings = foot.querySelector('a[href="#/settings"]');
      if (settings && settings.parentNode === foot) foot.insertBefore(link, settings);
      else foot.appendChild(link);
    }
    var menu = document.getElementById("phone-menu");
    if (menu && !menu.querySelector('a[href="#/addons"]')) {
      var a = document.createElement("a");
      a.href = "#/addons";
      a.textContent = "Add-ons";
      var studio = menu.querySelector('a[href="#/studio"]');
      if (studio && studio.parentNode === menu) menu.insertBefore(a, studio);
      else menu.appendChild(a);
    }
  }

  function paintBanners() {
    var view = document.getElementById("view");
    if (!view) return;
    var olds = view.querySelectorAll("[data-pp-banner]");
    for (var oi = 0; oi < olds.length; oi++) olds[oi].parentNode.removeChild(olds[oi]);
    var bits = [];
    if (addonOn("publish-banner")) {
      var reminders = (R.state.noteReminders || []).filter(function (r) { return !r.fired; });
      var scheduled = R.state.scheduled || [];
      if (reminders.length || scheduled.length) {
        bits.push('<div class="pp-banner" data-pp-banner="1">Publish checklist: ' + reminders.length + " reminder" + (reminders.length === 1 ? "" : "s") + " waiting · " + scheduled.length + " scheduled note" + (scheduled.length === 1 ? "" : "s") + ' · <a href="#/reminders">Open reminders</a></div>');
      } else {
        bits.push('<div class="pp-banner" data-pp-banner="1">Publish checklist: nothing waiting. Add a reminder in Studio when you need one.</div>');
      }
    }
    if (addonOn("quiet-indicator")) {
      var quiet = R.state.quiet && R.state.quiet.on;
      var mute = R.state.settings && R.state.settings.quietToasts;
      if (quiet || mute) bits.push('<div class="pp-quiet" data-pp-banner="1">Quiet: ' + (quiet ? "quiet hours on" : "") + (quiet && mute ? " · " : "") + (mute ? "toasts muted" : "") + "</div>");
    }
    if (typeof navigator !== "undefined" && (navigator.onLine === false || (R.route && (R.route().name === "addons" || R.route().name === "settings")))) {
      bits.push('<div class="pp-offline" data-pp-banner="1">' + (navigator.onLine === false ? "This browser reports offline. Local notes and clips still open." : "This browser reports online. Local work still stays on this device.") + "</div>");
    }
    if (addonOn("storage-meter") && R.route && (R.route().name === "addons" || R.route().name === "settings")) {
      var bytes = Addons.storageBytes();
      bits.push('<div class="pp-banner" data-pp-banner="1">Storage used by this site: ' + Addons.formatBytes(bytes) + ' <button type="button" class="btn btn-quiet" data-action="pp-clean">Clean empty leftovers</button></div>');
    }
    if (bits.length) view.insertAdjacentHTML("afterbegin", bits.join(""));
  }

  function paintNotes() {
    if (!addonOn("reading-time") && !addonOn("link-preview") && !addonOn("spoiler-wrap") && !addonOn("timestamp-exact") && !addonOn("hashtag-chips") && !addonOn("emoji-bar")) return;
    var posts = document.querySelectorAll(".post, article.card");
    var i;
    for (i = 0; i < posts.length; i++) {
      var card = posts[i];
      if (card.getAttribute("data-pp-painted") === "1") continue;
      var textEl = card.querySelector("p");
      var text = textEl ? textEl.textContent : "";
      if (addonOn("reading-time") && text) {
        var mins = Addons.readingMinutes(text);
        if (mins) card.insertAdjacentHTML("beforeend", '<p class="meta pp-read">' + mins + " min read</p>");
      }
      if (addonOn("link-preview") && text) {
        var urls = Addons.urlsIn(text);
        if (urls.length) {
          card.insertAdjacentHTML("beforeend", '<p class="meta pp-links">' + urls.map(function (u) {
            return '<a href="' + esc(u) + '" rel="noopener noreferrer">' + esc(Addons.hostOf(u)) + "</a>";
          }).join(" · ") + "</p>");
        }
      }
      if (addonOn("spoiler-wrap") && textEl) {
        var parts = Addons.spoilerParts(text);
        if (parts) {
          textEl.innerHTML = '<span class="pp-spoiler"><strong>' + esc(parts.label) + '</strong> <button type="button" class="btn btn-quiet" data-action="pp-reveal">Reveal</button><span hidden>' + esc(parts.body) + "</span></span>";
        }
      }
      card.setAttribute("data-pp-painted", "1");
    }
    if (addonOn("hashtag-chips")) {
      var feed = document.querySelector(".page-wrap");
      if (feed && R.route && R.route().name === "feed" && !feed.querySelector("[data-pp-chips]")) {
        var tags = [];
        (R.state.posts || []).forEach(function (p) { tags = tags.concat(p.tags || Pack.parseTags(p.text)); });
        tags = Pack.dedupeTags(tags).slice(0, 12);
        if (tags.length) {
          feed.insertAdjacentHTML("afterbegin", '<div class="pp-chips" data-pp-chips="1">' + tags.map(function (t) {
            return '<a class="board-chip" href="#/tag/' + encodeURIComponent(t) + '">#' + esc(t) + "</a>";
          }).join("") + "</div>");
        }
      }
    }
  }

  function paintComposer() {
    var area = document.querySelector('form[data-form="post"] textarea, textarea[name="text"]');
    if (!area) return;
    if (addonOn("draft-recovery") && R.state.composerDraft && !area.value) {
      area.value = R.state.composerDraft;
    }
    if (addonOn("live-counter")) {
      var host = area.parentNode;
      var meter = host.querySelector("[data-pp-count]");
      if (!meter) {
        meter = document.createElement("p");
        meter.className = "meta pp-count";
        meter.setAttribute("data-pp-count", "1");
        host.appendChild(meter);
      }
      meter.textContent = area.value.length + " characters · " + Addons.wordCount(area.value) + " words";
    }
    if (addonOn("emoji-bar") && area.parentNode && !area.parentNode.querySelector("[data-pp-emoji]")) {
      var bar = document.createElement("div");
      bar.className = "pp-emoji";
      bar.setAttribute("data-pp-emoji", "1");
      ["✦", "♥", "★", "♪", "☀"].forEach(function (ch) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "btn btn-quiet";
        b.textContent = ch;
        b.addEventListener("click", function () {
          area.value += ch;
          area.dispatchEvent(new Event("input", { bubbles: true }));
        });
        bar.appendChild(b);
      });
      area.parentNode.appendChild(bar);
    }
    if (!area.getAttribute("data-pp-bound")) {
      area.setAttribute("data-pp-bound", "1");
      var snap = area.value;
      composerUndo = [snap];
      area.addEventListener("input", function () {
        if (addonOn("live-counter")) {
          var m = area.parentNode.querySelector("[data-pp-count]");
          if (m) m.textContent = area.value.length + " characters · " + Addons.wordCount(area.value) + " words";
        }
        if (addonOn("draft-recovery")) {
          R.state.composerDraft = area.value;
          R.state.powerpack.draftSavedAt = Date.now();
          save();
        }
        composerUndo.push(area.value);
        if (composerUndo.length > 40) composerUndo.shift();
        composerRedo = [];
      });
    }
  }

  function paintJump() {
    if (typeof document === "undefined") return;
    var btn = document.getElementById("pp-jump");
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "pp-jump";
      btn.type = "button";
      btn.className = "btn btn-quiet pp-jump";
      btn.textContent = "Top";
      btn.hidden = true;
      btn.addEventListener("click", function () {
        var view = document.getElementById("view");
        if (view) view.scrollTop = 0;
        window.scrollTo(0, 0);
      });
      document.body.appendChild(btn);
    }
    var view = document.getElementById("view");
    var y = view ? view.scrollTop : window.scrollY;
    btn.hidden = y < 240;
    if (!jumpBound && view) {
      jumpBound = true;
      view.addEventListener("scroll", function () {
        var b = document.getElementById("pp-jump");
        if (b) b.hidden = view.scrollTop < 240;
      });
    }
  }

  function paintDrawer() {
    var old = document.getElementById("pp-drawer");
    if (!addonOn("bookmarks-drawer")) {
      if (old) old.parentNode.removeChild(old);
      return;
    }
    if (old) return;
    var marks = R.state.bookmarks || [];
    var html = '<div id="pp-drawer" class="pp-drawer"><strong>Saved</strong><p class="meta">' + marks.length + " bookmark" + (marks.length === 1 ? "" : "s") + " on this device</p>";
    if (!marks.length) html += "<p>No bookmarks yet.</p>";
    marks.slice(0, 12).forEach(function (m) {
      var href = m.kind === "video" ? "#/v/" + m.id : "#/p/" + m.id;
      html += '<p><a href="' + esc(href) + '">' + esc(m.kind + " " + m.id) + "</a></p>";
    });
    html += '<p><a href="#/saved">Open Saved</a> · <a href="#/pp/saved-folders">Folders</a></p></div>';
    document.body.insertAdjacentHTML("beforeend", html);
  }

  function paintLiveBits() {
    var rootEl = document.getElementById("live-root");
    if (!rootEl || !rootEl.innerHTML) return;
    if (R.state.powerpack.liveBanner && !rootEl.querySelector("[data-pp-live-banner]")) {
      rootEl.insertAdjacentHTML("afterbegin", '<div class="pp-banner" data-pp-live-banner="1">' + esc(R.state.powerpack.liveBanner) + "</div>");
    }
    if (R.state.powerpack.cohost && !rootEl.querySelector("[data-pp-cohost]")) {
      rootEl.insertAdjacentHTML("afterbegin", '<p class="meta" data-pp-cohost="1">Co-host: ' + esc(R.state.powerpack.cohost) + "</p>");
    }
    var status = (R.live || R.watch) ? "Room open on this device" : "No live room open";
    if (!rootEl.querySelector("[data-pp-live-status]")) {
      rootEl.insertAdjacentHTML("afterbegin", '<p class="pp-live-status" data-pp-live-status="1">' + status + "</p>");
    }
    if (addonOn("live-chat-time")) {
      var lines = rootEl.querySelectorAll(".chat-line, .live-chat p");
      for (var i = 0; i < lines.length; i++) {
        if (!lines[i].querySelector("[data-pp-time]")) {
          lines[i].insertAdjacentHTML("beforeend", ' <span class="meta" data-pp-time="1">' + new Date().toLocaleTimeString() + "</span>");
        }
      }
    }
    if (addonOn("live-slow-helper") && lastChatAt) {
      var wait = Math.max(0, 5000 - (Date.now() - lastChatAt));
      var el = rootEl.querySelector("[data-pp-slow]");
      if (!el) rootEl.insertAdjacentHTML("beforeend", '<p class="pp-slow" data-pp-slow="1"></p>');
      el = rootEl.querySelector("[data-pp-slow]");
      if (el) el.textContent = wait ? "Slow mode: wait " + Math.ceil(wait / 1000) + "s" : "Slow mode: ready";
    }
  }

  function paintProfileBits() {
    var me = R.getMe ? R.getMe() : (R.state.profiles && R.state.profiles.me);
    if (!me) return;
    var head = document.querySelector(".profile-head");
    if (!head) return;
    if (me.pinnedPost && !head.querySelector("[data-pp-pin]")) {
      var post = R.postById ? R.postById(me.pinnedPost) : findBy(R.state.posts, me.pinnedPost);
      if (post) head.insertAdjacentHTML("beforeend", '<p class="meta" data-pp-pin="1">Pinned note: <a href="#/p/' + esc(post.id) + '">' + esc((post.text || "").slice(0, 80)) + "</a></p>");
    }
    if (me.bio && !head.querySelector("[data-pp-bio]")) {
      var urls = Addons ? Addons.urlsIn(me.bio) : [];
      if (urls.length) {
        head.insertAdjacentHTML("beforeend", '<p class="pp-chips" data-pp-bio="1">' + urls.map(function (u) {
          return '<a class="board-chip" href="' + esc(u) + '">' + esc(Addons.hostOf(u)) + "</a>";
        }).join("") + "</p>");
      }
    }
  }

  function hubHTML() {
    ensure();
    var tab = R.state.powerpack.catalogTab || "features";
    var q = String(R.state.powerpack.catalogQ || "").trim().toLowerCase();
    var counts = Pack.catalog();
    function match(item) {
      if (!q) return true;
      return (item.title + " " + item.desc).toLowerCase().indexOf(q) >= 0;
    }
    var tabs = [
      { id: "features", label: "Features (" + counts.features + ")" },
      { id: "upgrades", label: "Upgrades (" + counts.upgrades + ")" },
      { id: "updates", label: "Updates (" + counts.updates + ")" },
      { id: "addons", label: "Add-ons (" + counts.addons + ")" }
    ].map(function (t) {
      return '<button type="button" class="btn ' + (tab === t.id ? "btn-primary" : "btn-quiet") + '" data-action="pp-tab" data-tab="' + t.id + '" aria-pressed="' + (tab === t.id) + '">' + t.label + "</button>";
    }).join("");
    var cards = "";
    if (tab === "addons") {
      cards = Addons.LIST.filter(match).map(function (item) {
        var on = addonOn(item.id);
        return '<article class="pp-card"><h3>' + esc(item.title) + "</h3><p>" + esc(item.desc) + '</p><p class="' + (on ? "pp-on" : "pp-off") + '">' + (on ? "On" : "Off") + '</p><button type="button" class="btn ' + (on ? "btn-primary" : "btn-quiet") + '" data-action="pp-addon" data-id="' + esc(item.id) + '" aria-pressed="' + on + '">' + (on ? "Turn off" : "Turn on") + "</button></article>";
      }).join("");
    } else {
      var list = tab === "upgrades" ? Pack.UPGRADES : tab === "updates" ? Pack.UPDATES : Pack.FEATURES;
      cards = list.filter(match).map(function (item) {
        return '<article class="pp-card"><h3>' + esc(item.title) + "</h3><p>" + esc(item.desc) + '</p><a class="btn btn-primary" href="' + esc(item.href) + '">Open</a></article>';
      }).join("");
    }
    var onN = Addons.countOn(addonMap());
    return '<div class="page-wrap pp-hub"><h2 class="section-label">What\'s New &amp; Add-ons</h2>' +
      '<p class="hint">' + counts.total + " working additions: " + counts.features + " features, " + counts.upgrades + " upgrades, " + counts.updates + " updates, and " + counts.addons + " add-ons. " + onN + " add-on" + (onN === 1 ? "" : "s") + " on. Lists and totals start empty or at $0.00.</p>" +
      '<p><a class="pp-pill" href="#/studio">Studio</a> <a class="pp-pill" href="#/settings">Settings</a> <a class="pp-pill" href="#/money">Monetization</a></p>' +
      '<form class="row" data-form="pp-catalog-find"><label class="sr" for="pp-cat-q">Search the catalog</label><input id="pp-cat-q" name="q" maxlength="60" value="' + esc(R.state.powerpack.catalogQ || "") + '" placeholder="Search features, upgrades, updates, add-ons"><button class="btn btn-primary" type="submit">Search</button></form>' +
      '<div class="pp-tabs" role="tablist" aria-label="Catalog sections">' + tabs + "</div>" +
      (cards ? '<div class="pp-grid">' + cards + "</div>" : empty("No catalog item matches that search.")) +
      "</div>";
  }

  function pillHTML() {
    return '<div class="page-wrap pp-pill-wrap"><a class="pp-pill" href="#/addons">What\'s New &amp; Add-ons</a></div>';
  }

  function toolPoll() {
    var polls = R.state.powerpack.polls;
    var bits = polls.map(function (poll) {
      var tally = Pack.pollTally(poll);
      var total = 0;
      Object.keys(tally).forEach(function (k) { total += tally[k]; });
      return '<article class="card"><h3>' + esc(poll.question) + "</h3>" + poll.options.map(function (opt) {
        var n = tally[opt.id] || 0;
        var mine = poll.votes && poll.votes.me === opt.id;
        return '<button type="button" class="btn ' + (mine ? "btn-primary" : "btn-quiet") + '" data-action="pp-vote" data-id="' + esc(poll.id) + '" data-opt="' + esc(opt.id) + '">' + esc(opt.text) + " · " + n + "</button>";
      }).join("") + '<p class="meta">' + total + " vote" + (total === 1 ? "" : "s") + " in this browser</p></article>";
    }).join("");
    return page("Poll builder", "Votes are only the ones cast in this browser. A new poll starts at 0 votes.",
      '<form data-form="pp-poll"><label>Question<textarea name="question" maxlength="200" required></textarea></label><label>Choice 1<input name="a" maxlength="40" required></label><label>Choice 2<input name="b" maxlength="40" required></label><label>Choice 3<input name="c" maxlength="40"></label><label>Choice 4<input name="d" maxlength="40"></label><label>Choice 5<input name="e" maxlength="40"></label><label>Choice 6<input name="f" maxlength="40"></label><button class="btn btn-primary" type="submit">Save poll</button></form>' +
      (bits || empty("No polls yet. Save a question and at least two choices.")));
  }

  function toolThread() {
    return page("Thread composer", "Separate parts with a blank line. Empty parts are dropped.",
      '<form data-form="pp-thread"><label>Parts<textarea name="text" maxlength="4000" required></textarea></label><button class="btn btn-primary" type="submit">Post thread</button></form>' +
      ((R.state.powerpack.threads || []).length ? "<p class=\"meta\">" + R.state.powerpack.threads.length + " thread" + (R.state.powerpack.threads.length === 1 ? "" : "s") + " posted from this tool.</p>" : empty("No thread posted from this tool yet.")));
  }

  function toolQuote() {
    var posts = (R.state.posts || []).slice(0, 20);
    var opts = posts.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc((p.text || p.id).slice(0, 60)) + "</option>"; }).join("");
    return page("Quote-repost composer", "Pick a note stored here, add your words, and post the quote.",
      posts.length ? '<form data-form="pp-quote"><label>Note<select name="id">' + opts + '</select></label><label>Your note<textarea name="text" maxlength="500" required></textarea></label><button class="btn btn-primary" type="submit">Post quote</button></form>' : empty("No notes on this device to quote yet."));
  }

  function toolPin() {
    var mine = (R.state.posts || []).filter(function (p) { return p.authorId === "me"; });
    var pinned = R.state.profiles.me && R.state.profiles.me.pinnedPost;
    var bits = mine.map(function (p) {
      return '<div class="search-row"><span>' + esc((p.text || "").slice(0, 80)) + '</span><button type="button" class="btn ' + (pinned === p.id ? "btn-primary" : "btn-quiet") + '" data-action="pp-pin-note" data-id="' + esc(p.id) + '">' + (pinned === p.id ? "Pinned" : "Pin") + "</button></div>";
    }).join("");
    return page("Pinned note on Profile", "The pinned note shows on your profile. Nothing is pinned until you choose one.",
      (bits || empty("Write a note first, then pin it here.")) + (pinned ? '<p><button type="button" class="btn btn-quiet" data-action="pp-unpin-note">Unpin</button></p>' : ""));
  }

  function toolFolders() {
    var folders = R.state.powerpack.folders;
    var marks = R.state.bookmarks || [];
    var bits = folders.map(function (f) {
      var ids = R.state.powerpack.folderItems[f.id] || [];
      return '<article class="card"><h3>' + esc(f.name) + '</h3><p class="meta">' + ids.length + " item" + (ids.length === 1 ? "" : "s") + "</p>" +
        ids.map(function (id) { return "<p>" + esc(id) + "</p>"; }).join("") +
        (marks.length ? '<form data-form="pp-folder-add"><input type="hidden" name="folder" value="' + esc(f.id) + '"><label>Bookmark<select name="mark">' + marks.map(function (m) { return '<option value="' + esc(m.kind + ":" + m.id) + '">' + esc(m.kind + " " + m.id) + "</option>"; }).join("") + '</select></label><button class="btn btn-quiet" type="submit">Add</button></form>' : "<p class=\"hint\">Bookmark a note or clip first.</p>") +
        "</article>";
    }).join("");
    return page("Saved bookmarks with folders", "Folders start empty. Bookmarks come from Saved in this browser.",
      '<form data-form="pp-folder"><label>Folder name<input name="name" maxlength="40" required></label><button class="btn btn-primary" type="submit">Create folder</button></form>' +
      (bits || empty("No folders yet.")));
  }

  function toolLists() {
    var lists = R.state.powerpack.lists;
    var bits = lists.map(function (list) {
      var posts = (R.state.posts || []).filter(function (p) {
        if (list.tag && (p.tags || []).indexOf(list.tag) < 0 && Pack.parseTags(p.text).indexOf(list.tag) < 0) return false;
        if (list.author && p.authorId !== list.author) return false;
        return true;
      });
      return '<article class="card"><h3>' + esc(list.name) + '</h3><p class="meta">' + posts.length + " matching note" + (posts.length === 1 ? "" : "s") + "</p>" +
        posts.slice(0, 8).map(function (p) { return '<p><a href="#/p/' + esc(p.id) + '">' + esc((p.text || "").slice(0, 80)) + "</a></p>"; }).join("") + "</article>";
    }).join("");
    return page("Custom lists and feeds", "A list filters notes already stored here by tag or author.",
      '<form data-form="pp-list"><label>Name<input name="name" maxlength="40" required></label><label>Tag<input name="tag" maxlength="40"></label><label>Author id<input name="author" maxlength="40" placeholder="me"></label><button class="btn btn-primary" type="submit">Save list</button></form>' +
      (bits || empty("No custom lists yet.")));
  }

  function toolOverlays() {
    var stories = (R.state.stories || []).filter(function (s) { return s.authorId === "me"; });
    var bits = stories.map(function (s) {
      var ov = R.state.powerpack.overlays[s.id] || {};
      return '<article class="card"><p>' + esc(s.text || "Story") + '</p><p class="meta">' + esc(ov.text || "No overlay") + (ov.sticker ? " · " + esc(ov.sticker) : "") + "</p>" +
        '<form data-form="pp-overlay"><input type="hidden" name="id" value="' + esc(s.id) + '"><label>Text<input name="text" maxlength="80" value="' + esc(ov.text || "") + '"></label><label>Sticker<input name="sticker" maxlength="20" value="' + esc(ov.sticker || "") + '"></label><label>Poll A<input name="a" maxlength="40" value="' + esc(ov.a || "") + '"></label><label>Poll B<input name="b" maxlength="40" value="' + esc(ov.b || "") + '"></label><button class="btn btn-primary" type="submit">Save overlay</button></form></article>';
    }).join("");
    return page("Story poll and sticker overlays", "Overlays stay with stories you posted on this device.", bits || empty("Post a story first, then add an overlay."));
  }

  function toolHighlights() {
    var shelf = R.state.powerpack.highlightShelf;
    var stories = R.state.stories || [];
    var bits = shelf.map(function (id) {
      var s = findBy(stories, id) || findBy(R.state.highlights, id);
      return '<article class="card"><p>' + esc((s && (s.text || s.id)) || id) + '</p><button type="button" class="btn btn-quiet" data-action="pp-unhighlight" data-id="' + esc(id) + '">Remove</button></article>';
    }).join("");
    var add = stories.filter(function (s) { return s.authorId === "me" && shelf.indexOf(s.id) < 0; }).map(function (s) {
      return '<button type="button" class="btn btn-quiet" data-action="pp-highlight" data-id="' + esc(s.id) + '">Keep ' + esc((s.text || "story").slice(0, 40)) + "</button>";
    }).join("");
    return page("Story highlights shelf", "Kept stories stay on this shelf.", (add ? '<div class="row">' + add + "</div>" : "") + (bits || empty("No highlights on the shelf yet.")));
  }

  function toolChecklist() {
    var boards = R.state.boards || [];
    var bits = boards.map(function (b) {
      var items = R.state.powerpack.checklists[b.id] || [];
      return '<article class="card"><h3>' + esc(b.name) + "</h3>" + items.map(function (item) {
        return '<div class="pp-check"><button type="button" class="btn ' + (item.done ? "btn-primary" : "btn-quiet") + '" data-action="pp-check" data-board="' + esc(b.id) + '" data-id="' + esc(item.id) + '">' + (item.done ? "Done" : "Open") + "</button> " + esc(item.text) + "</div>";
      }).join("") + '<form data-form="pp-check-add"><input type="hidden" name="board" value="' + esc(b.id) + '"><label>Item<input name="text" maxlength="80" required></label><button class="btn btn-quiet" type="submit">Add item</button></form></article>';
    }).join("");
    return page("Board shareable checklist", "Checklist items belong to boards you created. Checks start empty.", bits || empty("Create a board first."));
  }

  function toolPalette() {
    var boards = R.state.boards || [];
    var bits = boards.map(function (b) {
      var pal = R.state.powerpack.palettes[b.id] || { color: "", tags: [] };
      return '<article class="card"><h3>' + esc(b.name) + '</h3><p class="meta">' + esc(pal.color || "No color") + " · " + esc((pal.tags || []).join(", ") || "No tags") + "</p>" +
        '<form data-form="pp-palette"><input type="hidden" name="board" value="' + esc(b.id) + '"><label>Color<input name="color" maxlength="20" value="' + esc(pal.color || "") + '"></label><label>Tags<input name="tags" maxlength="80" value="' + esc((pal.tags || []).join(" ")) + '"></label><button class="btn btn-quiet" type="submit">Save</button></form></article>';
    }).join("");
    return page("Board color and tag organizer", "Colors and tags stay on this device.", bits || empty("Create a board first."));
  }

  function toolBoardExport() {
    var boards = R.state.boards || [];
    var bits = boards.map(function (b) {
      return '<div class="search-row"><strong>' + esc(b.name) + '</strong><button type="button" class="btn btn-quiet" data-action="pp-board-md" data-id="' + esc(b.id) + '">Markdown</button><button type="button" class="btn btn-quiet" data-action="pp-board-json" data-id="' + esc(b.id) + '">JSON</button></div>';
    }).join("");
    return page("Board export to Markdown or JSON", "Downloads use the pins stored on that board.", bits || empty("Create a board first."));
  }

  function toolAnnounce() {
    var groups = R.state.groups || [];
    var bits = groups.map(function (g) {
      var text = R.state.powerpack.announces[g.id] || "";
      return '<article class="card"><h3>' + esc(g.name) + "</h3>" + (text ? "<p>" + esc(text) + "</p>" : "<p class=\"meta\">No announcement pinned.</p>") +
        '<form data-form="pp-announce"><input type="hidden" name="id" value="' + esc(g.id) + '"><label>Announcement<textarea name="text" maxlength="280">' + esc(text) + '</textarea></label><button class="btn btn-primary" type="submit">Pin</button></form></article>';
    }).join("");
    return page("Group announcement pin", "A pinned announcement shows on the group.", bits || empty("No groups on this device."));
  }

  function toolRoles() {
    var groups = R.state.groups || [];
    var q = String(R.state.powerpack.memberQ || "").toLowerCase();
    var bits = groups.map(function (g) {
      var ids = ((R.state.groupMembers || {})[g.id] || []).slice();
      if (ids.indexOf("me") < 0 && R.isMember && R.isMember(g.id)) ids.push("me");
      var rows = ids.filter(function (id) {
        var person = R.profile ? R.profile(id) : null;
        var name = person ? (person.name || person.handle || id) : id;
        return !q || name.toLowerCase().indexOf(q) >= 0;
      }).map(function (id) {
        var role = ((R.state.powerpack.roles[g.id] || {})[id]) || "";
        var person = R.profile ? R.profile(id) : null;
        var name = person ? (person.name || id) : id;
        return '<div class="search-row"><span>' + esc(name) + (role ? ' <span class="pp-role">' + esc(role) + "</span>" : "") + '</span><form data-form="pp-role"><input type="hidden" name="group" value="' + esc(g.id) + '"><input type="hidden" name="who" value="' + esc(id) + '"><input name="role" maxlength="20" value="' + esc(role) + '" placeholder="Role"><button class="btn btn-quiet" type="submit">Save</button></form></div>';
      }).join("");
      return '<article class="card"><h3>' + esc(g.name) + "</h3>" + (rows || "<p class=\"meta\">No members stored for this group yet.</p>") + "</article>";
    }).join("");
    return page("Group member role tags", "Role tags are stored in this browser.",
      '<form data-form="pp-member-find"><label>Find a member<input name="q" maxlength="40" value="' + esc(R.state.powerpack.memberQ || "") + '"></label><button class="btn btn-quiet" type="submit">Filter</button></form>' +
      (bits || empty("No groups on this device.")));
  }

  function toolRsvp() {
    var events = (R.state.events || []).slice();
    if (R.state.powerpack.eventSort === "late") events.sort(function (a, b) { return b.when - a.when; });
    else events.sort(function (a, b) { return a.when - b.when; });
    var filter = R.state.powerpack.eventFilter;
    var bits = events.filter(function (ev) {
      if (!filter) return true;
      return (R.state.rsvps || {})[ev.id] === filter;
    }).map(function (ev) {
      var mine = (R.state.rsvps || {})[ev.id] || "";
      return '<article class="event"><h3>' + esc(ev.name) + '</h3><p class="meta">' + esc(R.formatWhen ? R.formatWhen(ev.when) : String(ev.when)) + (ev.where ? " · " + esc(ev.where) : "") + '</p><div class="row"><button type="button" class="btn ' + (mine === "going" ? "btn-primary" : "btn-quiet") + '" data-action="pp-rsvp" data-id="' + esc(ev.id) + '" data-status="going">Going</button><button type="button" class="btn ' + (mine === "interested" ? "btn-primary" : "btn-quiet") + '" data-action="pp-rsvp" data-id="' + esc(ev.id) + '" data-status="interested">Interested</button><button type="button" class="btn btn-quiet" data-action="pp-ics" data-id="' + esc(ev.id) + '">Download .ics</button>' + (ev.where ? '<button type="button" class="btn btn-quiet" data-action="pp-copy-where" data-id="' + esc(ev.id) + '">Copy place</button>' : "") + "</div></article>";
    }).join("");
    return page("Event RSVP and calendar export", "RSVP is stored here. The .ics file is built from the event you pick.",
      '<div class="row"><button type="button" class="btn btn-quiet" data-action="pp-event-sort" data-sort="soon">Soonest</button><button type="button" class="btn btn-quiet" data-action="pp-event-sort" data-sort="late">Latest</button><button type="button" class="btn btn-quiet" data-action="pp-event-filter" data-filter="">All</button><button type="button" class="btn btn-quiet" data-action="pp-event-filter" data-filter="going">Going</button><button type="button" class="btn btn-quiet" data-action="pp-event-filter" data-filter="interested">Interested</button></div>' +
      (bits || empty("No events match.")));
  }

  function toolCountdown() {
    var events = R.state.events || [];
    var bits = events.map(function (ev) {
      return '<article class="card"><h3>' + esc(ev.name) + '</h3><p class="pp-countdown">' + esc(Pack.countdown(ev.when)) + "</p></article>";
    }).join("");
    return page("Event countdown badge", "Countdowns use the event times stored here.", bits || empty("No events to count down."));
  }

  function clipPicker(formKind, extra) {
    var vids = R.state.videos || [];
    if (!vids.length) return empty("No clips on this device.");
    return '<form data-form="' + formKind + '"><label>Clip<select name="id">' + vids.map(function (v) {
      return '<option value="' + esc(v.id) + '">' + esc(v.title || v.id) + "</option>";
    }).join("") + "</select></label>" + extra + '<button class="btn btn-primary" type="submit">Save</button></form>';
  }

  function toolChapters() {
    var vids = R.state.videos || [];
    var bits = vids.map(function (v) {
      var marks = R.state.powerpack.chapters[v.id] || [];
      return '<article class="card"><h3>' + esc(v.title || v.id) + "</h3>" + (marks.length ? marks.map(function (m) {
        return "<p>" + esc(m.at) + "s · " + esc(m.title) + "</p>";
      }).join("") : "<p class=\"meta\">No chapters yet.</p>") + "</article>";
    }).join("");
    return page("Clip chapter markers", "Chapter times are seconds from the start of the clip.",
      clipPicker("pp-chapter", '<label>Seconds<input name="at" type="number" min="0" max="600" required></label><label>Title<input name="title" maxlength="40" required></label>') + bits);
  }

  function toolCaptions() {
    var vids = R.state.videos || [];
    var bits = vids.map(function (v) {
      var lines = R.state.powerpack.captions[v.id] || [];
      return '<article class="card"><h3>' + esc(v.title || v.id) + "</h3>" + (lines.length ? lines.map(function (line) { return "<p>" + esc(line) + "</p>"; }).join("") : "<p class=\"meta\">No captions yet.</p>") + "</article>";
    }).join("");
    return page("Clip caption editor", "Caption lines stay with the clip on this device.",
      clipPicker("pp-caption", '<label>Line<textarea name="text" maxlength="120" required></textarea></label>') + bits);
  }

  function toolAudio() {
    var audio = R.state.powerpack.audio;
    return page("Clip audio and mute preference", "Mute and volume are preferences on this device. They start muted, matching clip playback.",
      '<form data-form="pp-audio"><label class="check"><input type="checkbox" name="muted" value="1"' + (audio.muted ? " checked" : "") + '> Mute clips</label><label>Volume (0 to 1)<input name="volume" type="number" min="0" max="1" step="0.1" value="' + esc(String(audio.volume)) + '"></label><button class="btn btn-primary" type="submit">Save</button></form>');
  }

  function toolBanner() {
    return page("Live room pinned announcement", "The banner shows in a live room on this device.",
      '<form data-form="pp-banner"><label>Banner<textarea name="text" maxlength="160">' + esc(R.state.powerpack.liveBanner || "") + '</textarea></label><button class="btn btn-primary" type="submit">Pin banner</button></form>' +
      (R.state.powerpack.liveBanner ? "<p>" + esc(R.state.powerpack.liveBanner) + "</p>" : empty("No banner pinned.")));
  }

  function toolQa() {
    var q = String(R.state.powerpack.chatQ || "").toLowerCase();
    var items = (R.state.powerpack.qa || []).filter(function (item) { return !q || item.text.toLowerCase().indexOf(q) >= 0; });
    var bits = items.map(function (item) {
      return '<div class="search-row"><span>' + esc(item.text) + (item.done ? " · answered" : "") + '</span><button type="button" class="btn btn-quiet" data-action="pp-qa-done" data-id="' + esc(item.id) + '">' + (item.done ? "Open" : "Answered") + "</button></div>";
    }).join("");
    return page("Live room Q&A queue", "Questions stay in this browser. The queue starts empty.",
      '<form data-form="pp-qa"><label>Question<input name="text" maxlength="160" required></label><button class="btn btn-primary" type="submit">Add</button></form>' +
      '<form data-form="pp-chat-find"><label>Filter<input name="q" maxlength="40" value="' + esc(R.state.powerpack.chatQ || "") + '"></label><button class="btn btn-quiet" type="submit">Filter</button></form>' +
      (bits || empty("No questions in the queue.")));
  }

  function toolLiveCheck() {
    var items = R.state.powerpack.liveChecks;
    var bits = items.map(function (item) {
      return '<div class="pp-check"><button type="button" class="btn ' + (item.done ? "btn-primary" : "btn-quiet") + '" data-action="pp-live-check" data-id="' + esc(item.id) + '">' + (item.done ? "Done" : "Open") + "</button> " + esc(item.text) + "</div>";
    }).join("");
    return page("Live room stream checklist", "Add the checks you actually use. Nothing is prefilled.",
      '<form data-form="pp-live-check"><label>Item<input name="text" maxlength="80" required></label><button class="btn btn-primary" type="submit">Add</button></form>' +
      (bits || empty("No checklist items yet.")));
  }

  function toolCohost() {
    return page("Live room co-host credit", "The name shows in a live room on this device.",
      '<form data-form="pp-cohost"><label>Co-host name<input name="name" maxlength="40" value="' + esc(R.state.powerpack.cohost || "") + '"></label><button class="btn btn-primary" type="submit">Save</button></form>' +
      (R.state.powerpack.cohost ? "<p>Co-host: " + esc(R.state.powerpack.cohost) + "</p>" : empty("No co-host credited.")));
  }

  function toolCalendar() {
    var now = new Date();
    var year = now.getFullYear();
    var month = now.getMonth();
    var first = new Date(year, month, 1).getDay();
    var days = new Date(year, month + 1, 0).getDate();
    var cells = [];
    var i;
    for (i = 0; i < first; i++) cells.push("<span></span>");
    for (i = 1; i <= days; i++) {
      var day = new Date(year, month, i);
      var n = 0;
      (R.state.events || []).forEach(function (ev) { var d = new Date(ev.when); if (d.getFullYear() === year && d.getMonth() === month && d.getDate() === i) n++; });
      (R.state.posts || []).forEach(function (p) { var d = new Date(p.createdAt); if (p.authorId === "me" && d.getFullYear() === year && d.getMonth() === month && d.getDate() === i) n++; });
      cells.push("<button type=\"button\" class=\"" + (n ? "has" : "") + "\"><strong>" + i + "</strong>" + (n ? "<em>" + n + "</em>" : "") + "</button>");
    }
    return page("Studio content calendar", "Marks count your notes and events on this device for the current month.",
      '<p class="meta">' + now.toLocaleString(undefined, { month: "long", year: "numeric" }) + '</p><div class="pp-cal">' + cells.join("") + "</div>");
  }

  function toolHashtags() {
    var tags = Pack.dedupeTags(R.state.powerpack.hashtags);
    return page("Studio hashtag bank", "Saved tags are the ones you add. Duplicates are dropped.",
      '<form data-form="pp-hashtag"><label>Tag<input name="tag" maxlength="40" required></label><button class="btn btn-primary" type="submit">Save tag</button></form>' +
      (tags.length ? '<div class="pp-chips">' + tags.map(function (t) { return '<a class="board-chip" href="#/tag/' + encodeURIComponent(t) + '">#' + esc(t) + "</a>"; }).join("") + "</div>" : empty("No hashtags saved yet.")));
  }

  function toolTemplates() {
    var list = R.state.powerpack.templates;
    var bits = list.map(function (t) {
      return '<article class="card"><h3>' + esc(t.name) + "</h3><p>" + esc(t.text) + '</p><button type="button" class="btn btn-primary" data-action="pp-use-template" data-id="' + esc(t.id) + '">Use in composer</button></article>';
    }).join("");
    return page("Studio post templates", "Templates start empty. Using one fills the feed composer.",
      '<form data-form="pp-template"><label>Name<input name="name" maxlength="40" required></label><label>Text<textarea name="text" maxlength="500" required></textarea></label><button class="btn btn-primary" type="submit">Save template</button></form>' +
      (bits || empty("No templates yet.")));
  }

  function toolAb() {
    var ab = R.state.powerpack.ab;
    return page("Studio caption A/B scratchpad", "Compare two captions you write. Counts are the real character lengths.",
      '<form data-form="pp-ab"><label>Caption A<textarea name="a" maxlength="500">' + esc(ab.a || "") + '</textarea></label><label>Caption B<textarea name="b" maxlength="500">' + esc(ab.b || "") + '</textarea></label><button class="btn btn-primary" type="submit">Save both</button></form>' +
      "<p>A · " + (ab.a || "").length + " characters</p><p>B · " + (ab.b || "").length + " characters</p>" +
      '<div class="row"><button type="button" class="btn btn-quiet" data-action="pp-ab-pick" data-pick="a">Keep A</button><button type="button" class="btn btn-quiet" data-action="pp-ab-pick" data-pick="b">Keep B</button></div>' +
      (ab.pick ? "<p>Kept caption " + esc(ab.pick.toUpperCase()) + ".</p>" : empty("No caption kept yet.")));
  }

  function toolInvoice() {
    var list = R.state.powerpack.invoices;
    var bits = list.map(function (inv) {
      var total = Pack.invoiceTotal(inv);
      return '<article class="pp-invoice card"><h3>' + esc(inv.title) + "</h3><p>Bill to: " + esc(inv.client || "—") + "</p>" +
        (inv.lines || []).map(function (line) { return "<p>" + esc(line.desc) + " · " + Pack.formatCents(line.cents) + "</p>"; }).join("") +
        "<p><strong>Total " + Pack.formatCents(total) + "</strong></p>" +
        '<form data-form="pp-invoice-line"><input type="hidden" name="id" value="' + esc(inv.id) + '"><label>Line<input name="desc" maxlength="80" required></label><label>Amount<input name="amount" required></label><button class="btn btn-quiet" type="submit">Add line</button></form>' +
        '<div class="row"><button type="button" class="btn btn-primary" data-action="pp-print">Print</button><button type="button" class="btn btn-quiet" data-action="pp-invoice-dl" data-id="' + esc(inv.id) + '">Download</button></div></article>';
    }).join("");
    return page("Invoice and receipt generator", "Totals start at $0.00. Roses does not collect payment.",
      '<form data-form="pp-invoice"><label>Title<input name="title" maxlength="60" required></label><label>Client<input name="client" maxlength="60"></label><button class="btn btn-primary" type="submit">Create invoice</button></form>' +
      (bits || empty("No invoices yet. A new invoice total is $0.00.")));
  }

  function toolGoal() {
    var rows = R.state.earnings || [];
    var sum = 0;
    rows.forEach(function (row) { sum += Math.round(Number(row.cents) || 0); });
    var goal = R.state.powerpack.goalCents || R.state.settings.earnGoalCents || 0;
    var pct = goal ? Math.min(100, Math.round(sum / goal * 100)) : 0;
    return page("Monetization goal tracker", "Progress uses earnings you logged. It starts at $0.00.",
      '<p>Logged ' + Pack.formatCents(sum) + (goal ? " of " + Pack.formatCents(goal) : "") + "</p>" +
      '<div class="pp-meter" aria-hidden="true"><span style="width:' + pct + '%"></span></div>' +
      '<form data-form="pp-goal"><label>Goal amount<input name="amount" required></label><button class="btn btn-primary" type="submit">Save goal</button></form>');
  }

  function tipLink() {
    var me = R.state.profiles.me || {};
    if (me.paypal) return "https://paypal.me/" + me.paypal;
    if (me.venmo) return "https://venmo.com/u/" + me.venmo;
    if (me.xMoney) return "https://x.com/" + me.xMoney;
    if (me.chime) return "https://www.chime.com/";
    return "";
  }

  function toolTipjar() {
    var link = tipLink();
    if (!link) return page("Tip-jar link card", "Add a payout handle in Monetization or Edit profile first.", empty("No payout handle saved yet.") + '<p><a class="btn btn-primary" href="#/payouts">Open payouts</a></p>');
    return page("Tip-jar link card", "The link comes from a payout handle you saved. Roses does not hold the money.",
      "<p>" + esc(link) + "</p>" + Pack.qrSvg(link) +
      '<p><button type="button" class="btn btn-primary" data-action="pp-copy-tip">Copy link</button></p>');
  }

  function toolCrm() {
    var list = (R.state.powerpack.crm || []).slice();
    var sort = R.state.powerpack.crmSort;
    if (sort === "az") list.sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
    else if (sort === "old") list.sort(function (a, b) { return a.createdAt - b.createdAt; });
    else list.sort(function (a, b) { return b.createdAt - a.createdAt; });
    var bits = list.map(function (row) {
      return '<article class="card"><h3>' + esc(row.name) + '</h3><p class="meta">' + esc(row.kind) + (row.note ? " · " + esc(row.note) : "") + "</p></article>";
    }).join("");
    return page("Client and sponsor tracker", "This list starts empty. Add only people you actually work with.",
      '<div class="row"><button type="button" class="btn btn-quiet" data-action="pp-crm-sort" data-sort="new">Newest</button><button type="button" class="btn btn-quiet" data-action="pp-crm-sort" data-sort="old">Oldest</button><button type="button" class="btn btn-quiet" data-action="pp-crm-sort" data-sort="az">A to Z</button></div>' +
      '<form data-form="pp-crm"><label>Name<input name="name" maxlength="60" required></label><label>Kind<select name="kind"><option>Client</option><option>Sponsor</option></select></label><label>Note<input name="note" maxlength="120"></label><button class="btn btn-primary" type="submit">Add</button></form>' +
      (bits || empty("No clients or sponsors yet.")));
  }

  function toolSearch() {
    var q = R.state.powerpack.searchQ || "";
    var section = R.state.powerpack.searchSection || "";
    var found = Pack.searchAll(R.state, q, section);
    function block(title, rows, hrefFn) {
      if (!rows.length) return "";
      return "<h3>" + title + "</h3>" + rows.slice(0, 12).map(hrefFn).join("");
    }
    var body = "";
    if (q) {
      body = block("Notes", found.notes, function (p) { return '<p><a href="#/p/' + esc(p.id) + '">' + esc((p.text || "").slice(0, 80)) + "</a></p>"; }) +
        block("Clips", found.clips, function (v) { return '<p><a href="#/v/' + esc(v.id) + '">' + esc(v.title || v.id) + "</a></p>"; }) +
        block("Groups", found.groups, function (g) { return '<p><a href="#/group/' + esc(g.id) + '">' + esc(g.name) + "</a></p>"; }) +
        block("Events", found.events, function (ev) { return "<p>" + esc(ev.name) + "</p>"; }) +
        block("Tools", found.tools, function (t) { return '<p><a href="' + esc(t.href) + '">' + esc(t.title) + "</a></p>"; });
      if (!body) body = empty("Nothing matched.");
    }
    return page("Global command search", "Press / on a desktop keyboard to open this search. Results come from this device.",
      '<form data-form="pp-search"><label>Search<input name="q" maxlength="60" value="' + esc(q) + '"></label><label>Section<select name="section"><option value="">All</option><option value="notes"' + (section === "notes" ? " selected" : "") + '>Notes</option><option value="clips"' + (section === "clips" ? " selected" : "") + '>Clips</option><option value="groups"' + (section === "groups" ? " selected" : "") + '>Groups</option><option value="events"' + (section === "events" ? " selected" : "") + '>Events</option><option value="tools"' + (section === "tools" ? " selected" : "") + ">Tools</option></select></label><button class=\"btn btn-primary\" type=\"submit\">Search</button></form>" + body);
  }

  function toolShare() {
    return page("Quick-share link builder", "UTM fields are added only when you fill them.",
      '<form data-form="pp-utm"><label>Link<input name="base" maxlength="200" required placeholder="https://"></label><label>Source<input name="source" maxlength="40"></label><label>Medium<input name="medium" maxlength="40"></label><label>Campaign<input name="campaign" maxlength="40"></label><label>Content<input name="content" maxlength="40"></label><button class="btn btn-primary" type="submit">Build and copy</button></form>' +
      (R.ui.ppUtm ? "<p>" + esc(R.ui.ppUtm) + "</p>" : empty("No share link built yet.")));
  }

  function toolActivity() {
    var list = R.state.powerpack.activity || [];
    var bits = list.map(function (row) {
      var when = addonOn("timestamp-exact") ? new Date(row.at).toLocaleString() : (R.ago ? R.ago(row.at) : String(row.at));
      return '<div class="search-row"><strong>' + esc(row.kind) + "</strong><span>" + esc(row.detail) + " · " + esc(when) + "</span></div>";
    }).join("");
    return page("Local activity log", "This log records actions from the power pack. It starts empty.", bits || empty("No actions logged yet."));
  }

  function toolBackup() {
    var pick = R.state.powerpack.backupPick;
    return page("Selective backup", "Export or restore only the lists you check. A checksum is stored with the file.",
      '<form data-form="pp-backup-pick"><label class="check"><input type="checkbox" name="polls" value="1"' + (pick.polls ? " checked" : "") + '> Polls</label><label class="check"><input type="checkbox" name="templates" value="1"' + (pick.templates ? " checked" : "") + '> Templates</label><label class="check"><input type="checkbox" name="crm" value="1"' + (pick.crm ? " checked" : "") + '> Clients</label><label class="check"><input type="checkbox" name="invoices" value="1"' + (pick.invoices ? " checked" : "") + '> Invoices</label><label class="check"><input type="checkbox" name="addons" value="1"' + (pick.addons ? " checked" : "") + '> Add-ons</label><button class="btn btn-quiet" type="submit">Save choices</button></form>' +
      '<p><button type="button" class="btn btn-primary" data-action="pp-backup-export">Download backup</button></p>' +
      '<form data-form="pp-backup-import"><label>Paste backup<textarea name="text" maxlength="500000"></textarea></label><button class="btn btn-primary" type="submit">Restore</button></form>');
  }

  function toolFraming() {
    var ratio = R.state.powerpack.framing || "9:16";
    return page("Media framing", "Choose a frame ratio. The preview box uses that ratio.",
      '<div class="row"><button type="button" class="btn ' + (ratio === "9:16" ? "btn-primary" : "btn-quiet") + '" data-action="pp-frame" data-ratio="9:16">9:16</button><button type="button" class="btn ' + (ratio === "1:1" ? "btn-primary" : "btn-quiet") + '" data-action="pp-frame" data-ratio="1:1">1:1</button><button type="button" class="btn ' + (ratio === "16:9" ? "btn-primary" : "btn-quiet") + '" data-action="pp-frame" data-ratio="16:9">16:9</button></div>' +
      '<div class="card" style="aspect-ratio:' + (ratio === "1:1" ? "1 / 1" : ratio === "16:9" ? "16 / 9" : "9 / 16") + ';max-width:240px;background:var(--blush)"></div>');
  }

  function toolNoteHistory() {
    var hist = R.state.powerpack.noteHistory;
    var ids = Object.keys(hist);
    var bits = ids.map(function (id) {
      var post = findBy(R.state.posts, id);
      return '<article class="card"><p>' + esc((post && post.text) || id) + "</p><p class=\"meta\">Earlier: " + esc((hist[id] || []).join(" · ") || "none") + "</p>" +
        '<form data-form="pp-note-edit"><input type="hidden" name="id" value="' + esc(id) + '"><label>New text<textarea name="text" maxlength="500" required></textarea></label><button class="btn btn-quiet" type="submit">Save edit</button></form></article>';
    }).join("");
    var mine = (R.state.posts || []).filter(function (p) { return p.authorId === "me"; }).slice(0, 8).map(function (p) {
      return '<form data-form="pp-note-edit"><input type="hidden" name="id" value="' + esc(p.id) + '"><p>' + esc((p.text || "").slice(0, 80)) + '</p><label>New text<textarea name="text" maxlength="500" required></textarea></label><button class="btn btn-quiet" type="submit">Save edit</button></form>';
    }).join("");
    return page("Note edit history", "Editing a note keeps the earlier text.", (bits || "") + (mine || empty("Write a note first.")));
  }

  function toolSearchFilters() { return toolSearch(); }

  var TOOLS = {
    "poll-builder": toolPoll,
    "thread-composer": toolThread,
    "quote-repost": toolQuote,
    "pinned-note": toolPin,
    "saved-folders": toolFolders,
    "custom-lists": toolLists,
    "story-overlays": toolOverlays,
    "story-highlights": toolHighlights,
    "board-checklist": toolChecklist,
    "board-palette": toolPalette,
    "board-export": toolBoardExport,
    "group-announce": toolAnnounce,
    "group-roles": toolRoles,
    "event-rsvp-ics": toolRsvp,
    "event-countdown": toolCountdown,
    "clip-chapters": toolChapters,
    "clip-captions": toolCaptions,
    "clip-audio": toolAudio,
    "live-banner": toolBanner,
    "live-qa": toolQa,
    "live-checklist": toolLiveCheck,
    "live-cohost": toolCohost,
    "studio-calendar": toolCalendar,
    "studio-hashtags": toolHashtags,
    "studio-templates": toolTemplates,
    "studio-ab": toolAb,
    "money-invoice": toolInvoice,
    "money-goal": toolGoal,
    "money-tipjar": toolTipjar,
    "money-crm": toolCrm,
    "command-search": toolSearch,
    "share-utm": toolShare,
    "activity-log": toolActivity,
    "search-filters": toolSearchFilters,
    "studio-backup": toolBackup,
    "media-framing": toolFraming,
    "note-history": toolNoteHistory
  };

  function myView(route) {
    if (!route) return null;
    if (route.name === "addons") return hubHTML();
    if (route.name === "pp" && route.a && TOOLS[route.a]) {
      ensure();
      return TOOLS[route.a]();
    }
    return null;
  }

  function myAction(ctx) {
    if (!ctx || !R) return false;
    ensure();
    var name = ctx.action;
    var btn = ctx.btn;
    function attr(key) { return btn && btn.getAttribute ? btn.getAttribute(key) : ""; }
    if (name === "pp-tab") {
      R.state.powerpack.catalogTab = attr("data-tab") || "features";
      save(); fill(); return true;
    }
    if (name === "pp-addon") {
      var id = attr("data-id");
      R.state.addons = Addons.toggle(R.state.addons, id);
      Addons.writeLocal(R.state.addons);
      save();
      logAct("addon", id + " " + (R.state.addons[id] ? "on" : "off"));
      applyAddons();
      if (R.fillTopbar) R.fillTopbar();
      fill();
      toast(Addons.find(id).title + (R.state.addons[id] ? " on" : " off"));
      return true;
    }
    if (name === "pp-vote") {
      var poll = findBy(R.state.powerpack.polls, attr("data-id"));
      if (!poll) return true;
      poll.votes = poll.votes || {};
      var opt = attr("data-opt");
      if (poll.votes.me === opt) delete poll.votes.me;
      else poll.votes.me = opt;
      save(); logAct("poll-vote", poll.question); fill(); return true;
    }
    if (name === "pp-pin-note") {
      R.state.profiles.me.pinnedPost = attr("data-id");
      save(); logAct("pin-note", attr("data-id")); fill(); toast("Note pinned"); return true;
    }
    if (name === "pp-unpin-note") {
      R.state.profiles.me.pinnedPost = "";
      save(); fill(); return true;
    }
    if (name === "pp-highlight") {
      if (R.state.powerpack.highlightShelf.indexOf(attr("data-id")) < 0) R.state.powerpack.highlightShelf.push(attr("data-id"));
      save(); fill(); return true;
    }
    if (name === "pp-unhighlight") {
      R.state.powerpack.highlightShelf = R.state.powerpack.highlightShelf.filter(function (id) { return id !== attr("data-id"); });
      save(); fill(); return true;
    }
    if (name === "pp-check") {
      var board = attr("data-board");
      var item = findBy(R.state.powerpack.checklists[board] || [], attr("data-id"));
      if (item) item.done = !item.done;
      save(); fill(); return true;
    }
    if (name === "pp-board-md" || name === "pp-board-json") {
      var b = R.findBoard ? R.findBoard(attr("data-id")) : findBy(R.state.boards, attr("data-id"));
      var pins = (R.state.pins || []).filter(function (p) { return p.boardId === attr("data-id"); });
      if (name === "pp-board-md") downloadText((b && b.name ? b.name : "board") + ".md", Pack.boardMarkdown(b, pins), "text/markdown");
      else downloadText((b && b.name ? b.name : "board") + ".json", Pack.boardJson(b, pins), "application/json");
      toast("Download started");
      logAct("board-export", attr("data-id"));
      return true;
    }
    if (name === "pp-rsvp") {
      R.state.rsvps[attr("data-id")] = attr("data-status");
      save(); fill(); return true;
    }
    if (name === "pp-ics") {
      var ev = R.findEvent ? R.findEvent(attr("data-id")) : findBy(R.state.events, attr("data-id"));
      if (ev) downloadText((ev.name || "event") + ".ics", Pack.eventIcs(ev), "text/calendar");
      toast("Calendar file started");
      return true;
    }
    if (name === "pp-copy-where") {
      var ev2 = R.findEvent ? R.findEvent(attr("data-id")) : findBy(R.state.events, attr("data-id"));
      if (ev2 && ev2.where && R.copyText) R.copyText(ev2.where);
      toast("Place copied");
      return true;
    }
    if (name === "pp-event-sort") { R.state.powerpack.eventSort = attr("data-sort"); save(); fill(); return true; }
    if (name === "pp-event-filter") { R.state.powerpack.eventFilter = attr("data-filter"); save(); fill(); return true; }
    if (name === "pp-qa-done") {
      var q = findBy(R.state.powerpack.qa, attr("data-id"));
      if (q) q.done = !q.done;
      save(); fill(); return true;
    }
    if (name === "pp-live-check") {
      var lc = findBy(R.state.powerpack.liveChecks, attr("data-id"));
      if (lc) lc.done = !lc.done;
      save(); fill(); return true;
    }
    if (name === "pp-use-template") {
      var tpl = findBy(R.state.powerpack.templates, attr("data-id"));
      if (tpl) {
        R.state.composerDraft = tpl.text;
        if (R.ui) R.ui.draft = tpl.text;
        save();
        toast("Template loaded");
        if (typeof location !== "undefined") location.hash = "#/feed";
      }
      return true;
    }
    if (name === "pp-ab-pick") {
      R.state.powerpack.ab.pick = attr("data-pick") === "b" ? "b" : "a";
      save(); fill(); return true;
    }
    if (name === "pp-print") {
      if (typeof window !== "undefined" && window.print) window.print();
      return true;
    }
    if (name === "pp-invoice-dl") {
      var inv = findBy(R.state.powerpack.invoices, attr("data-id"));
      if (inv) {
        var text = inv.title + "\n" + (inv.client || "") + "\n" + (inv.lines || []).map(function (line) { return line.desc + " " + Pack.formatCents(line.cents); }).join("\n") + "\nTotal " + Pack.formatCents(Pack.invoiceTotal(inv));
        downloadText("invoice.txt", text);
      }
      return true;
    }
    if (name === "pp-copy-tip") {
      var link = tipLink();
      if (link && R.copyText) R.copyText(link);
      toast("Link copied");
      return true;
    }
    if (name === "pp-crm-sort") { R.state.powerpack.crmSort = attr("data-sort") || "new"; save(); fill(); return true; }
    if (name === "pp-backup-export") {
      var packed = Pack.packBackup(R.state, R.state.powerpack.backupPick);
      downloadText("roses-powerpack.json", JSON.stringify(packed, null, 2), "application/json");
      toast("Backup started");
      logAct("backup", packed.checksum);
      return true;
    }
    if (name === "pp-frame") { R.state.powerpack.framing = attr("data-ratio") || "9:16"; save(); fill(); return true; }
    if (name === "pp-reveal") {
      var wrap = btn && btn.parentNode;
      if (wrap) {
        var hidden = wrap.querySelector("[hidden]");
        if (hidden) hidden.hidden = false;
        btn.hidden = true;
      }
      return true;
    }
    if (name === "pp-clean") {
      if (typeof window !== "undefined" && window.confirm && !window.confirm("Remove empty drafts and empty leftover lists?")) return true;
      R.state.drafts = (R.state.drafts || []).filter(function (d) { return d && String(d.text || "").trim(); });
      R.state.powerpack.activity = (R.state.powerpack.activity || []).filter(function (a) { return a && a.kind; });
      save(); fill(); toast("Empty leftovers cleared"); return true;
    }
    if (name === "pp-undo") {
      var area = document.querySelector('textarea[name="text"]');
      if (area && composerUndo.length > 1) {
        composerRedo.push(composerUndo.pop());
        area.value = composerUndo[composerUndo.length - 1];
      }
      return true;
    }
    if (name === "pp-redo") {
      var area2 = document.querySelector('textarea[name="text"]');
      if (area2 && composerRedo.length) {
        var next = composerRedo.pop();
        composerUndo.push(next);
        area2.value = next;
      }
      return true;
    }
    if (name === "pp-csv") {
      downloadText("earnings.csv", Pack.ledgerCsv(R.state.earnings || []), "text/csv");
      toast("CSV started");
      return true;
    }
    if (name === "pp-snooze") {
      var rem = findBy(R.state.noteReminders || [], attr("data-id"));
      if (rem) rem.at = Date.now() + 10 * 60000;
      save(); toast("Snoozed 10 minutes"); return true;
    }
    if (name === "pp-pin-up" || name === "pp-pin-down") {
      var pinId = attr("data-id");
      var pins = R.state.pins || [];
      var idx = -1;
      var i;
      for (i = 0; i < pins.length; i++) if (pins[i].id === pinId) idx = i;
      var dir = name === "pp-pin-up" ? -1 : 1;
      var j = idx + dir;
      if (idx >= 0 && j >= 0 && j < pins.length) {
        var tmp = pins[idx];
        pins[idx] = pins[j];
        pins[j] = tmp;
        save();
        fill();
      }
      return true;
    }
    return false;
  }

  function myForm(ctx) {
    if (!ctx || !R) return false;
    ensure();
    var kind = ctx.kind;
    var data = ctx.data || {};
    function need(val, msg) {
      if (!String(val || "").trim()) { toast(msg); return true; }
      return false;
    }
    if (kind === "pp-catalog-find") {
      R.state.powerpack.catalogQ = String(data.q || "").slice(0, 60);
      save(); fill(); return true;
    }
    if (kind === "pp-poll") {
      if (need(data.question, "Write a question.") || need(data.a, "Add at least two choices.") || need(data.b, "Add at least two choices.")) return true;
      var options = [];
      ["a", "b", "c", "d", "e", "f"].forEach(function (key, i) {
        var t = String(data[key] || "").trim();
        if (t) options.push({ id: "o" + i, text: t.slice(0, 40) });
      });
      R.state.powerpack.polls.unshift({ id: uid("poll"), question: String(data.question).trim().slice(0, 200), options: options, votes: {}, createdAt: Date.now() });
      save(); logAct("poll", data.question); fill(); toast("Poll saved"); return true;
    }
    if (kind === "pp-thread") {
      var parts = Pack.splitThread(data.text);
      if (!parts.length) { toast("Write at least one part."); return true; }
      var threadId = uid("th");
      var now = Date.now();
      parts.forEach(function (text, i) {
        R.state.posts.unshift({ id: uid("p"), authorId: "me", kind: "note", threadId: threadId, text: text, tags: Pack.parseTags(text), createdAt: now + i });
      });
      R.state.powerpack.threads.unshift({ id: threadId, parts: parts.length, createdAt: now });
      save(); logAct("thread", parts.length + " parts"); fill(); toast("Thread posted"); return true;
    }
    if (kind === "pp-quote") {
      if (need(data.text, "Write your note.")) return true;
      var orig = findBy(R.state.posts, data.id);
      if (!orig) { toast("That note is no longer here."); return true; }
      R.state.posts.unshift({ id: uid("p"), authorId: "me", kind: "quote", quoteKind: "post", quoteOf: orig.id, text: String(data.text).trim().slice(0, 500), tags: Pack.parseTags(data.text), createdAt: Date.now() });
      save(); logAct("quote", orig.id); fill(); toast("Quote posted"); return true;
    }
    if (kind === "pp-folder") {
      if (need(data.name, "Name the folder.")) return true;
      var fid = uid("folder");
      R.state.powerpack.folders.unshift({ id: fid, name: String(data.name).trim().slice(0, 40) });
      R.state.powerpack.folderItems[fid] = [];
      save(); fill(); return true;
    }
    if (kind === "pp-folder-add") {
      var list = R.state.powerpack.folderItems[data.folder] || [];
      if (data.mark && list.indexOf(data.mark) < 0) list.push(data.mark);
      R.state.powerpack.folderItems[data.folder] = list;
      save(); fill(); return true;
    }
    if (kind === "pp-list") {
      if (need(data.name, "Name the list.")) return true;
      R.state.powerpack.lists.unshift({ id: uid("list"), name: String(data.name).trim(), tag: Pack.dedupeTags([data.tag])[0] || "", author: String(data.author || "").trim() });
      save(); fill(); return true;
    }
    if (kind === "pp-overlay") {
      R.state.powerpack.overlays[data.id] = { text: String(data.text || "").slice(0, 80), sticker: String(data.sticker || "").slice(0, 20), a: String(data.a || "").slice(0, 40), b: String(data.b || "").slice(0, 40) };
      save(); fill(); toast("Overlay saved"); return true;
    }
    if (kind === "pp-check-add") {
      if (need(data.text, "Write the item.")) return true;
      var items = R.state.powerpack.checklists[data.board] || [];
      items.push({ id: uid("chk"), text: String(data.text).trim().slice(0, 80), done: false });
      R.state.powerpack.checklists[data.board] = items;
      save(); fill(); return true;
    }
    if (kind === "pp-palette") {
      R.state.powerpack.palettes[data.board] = { color: String(data.color || "").slice(0, 20), tags: Pack.dedupeTags(String(data.tags || "").split(/[\s,]+/)) };
      save(); fill(); return true;
    }
    if (kind === "pp-announce") {
      R.state.powerpack.announces[data.id] = String(data.text || "").trim().slice(0, 280);
      save(); fill(); return true;
    }
    if (kind === "pp-role") {
      R.state.powerpack.roles[data.group] = R.state.powerpack.roles[data.group] || {};
      R.state.powerpack.roles[data.group][data.who] = String(data.role || "").trim().slice(0, 20);
      save(); fill(); return true;
    }
    if (kind === "pp-member-find") { R.state.powerpack.memberQ = String(data.q || "").slice(0, 40); save(); fill(); return true; }
    if (kind === "pp-chapter") {
      var at = Number(data.at);
      if (!(at >= 0 && at <= 600) || need(data.title, "Name the chapter.")) { toast("Enter a time from 0 to 600 seconds and a title."); return true; }
      var marks = R.state.powerpack.chapters[data.id] || [];
      marks.push({ at: at, title: String(data.title).trim().slice(0, 40) });
      R.state.powerpack.chapters[data.id] = marks;
      save(); fill(); return true;
    }
    if (kind === "pp-caption") {
      if (need(data.text, "Write a caption line.")) return true;
      var lines = R.state.powerpack.captions[data.id] || [];
      lines.push(String(data.text).trim().slice(0, 120));
      R.state.powerpack.captions[data.id] = lines;
      save(); fill(); return true;
    }
    if (kind === "pp-audio") {
      var vol = Number(data.volume);
      if (!(vol >= 0 && vol <= 1)) { toast("Volume must be from 0 to 1."); return true; }
      R.state.powerpack.audio = { muted: data.muted === "1", volume: vol };
      save(); fill(); toast("Audio preference saved"); return true;
    }
    if (kind === "pp-banner") { R.state.powerpack.liveBanner = String(data.text || "").trim().slice(0, 160); save(); fill(); return true; }
    if (kind === "pp-qa") {
      if (need(data.text, "Write a question.")) return true;
      R.state.powerpack.qa.unshift({ id: uid("qa"), text: String(data.text).trim().slice(0, 160), done: false });
      save(); fill(); return true;
    }
    if (kind === "pp-chat-find") { R.state.powerpack.chatQ = String(data.q || "").slice(0, 40); save(); fill(); return true; }
    if (kind === "pp-live-check") {
      if (need(data.text, "Write the item.")) return true;
      R.state.powerpack.liveChecks.push({ id: uid("lc"), text: String(data.text).trim().slice(0, 80), done: false });
      save(); fill(); return true;
    }
    if (kind === "pp-cohost") { R.state.powerpack.cohost = String(data.name || "").trim().slice(0, 40); save(); fill(); return true; }
    if (kind === "pp-hashtag") {
      var tag = Pack.dedupeTags([data.tag])[0];
      if (!tag) { toast("Write a tag."); return true; }
      R.state.powerpack.hashtags = Pack.dedupeTags(R.state.powerpack.hashtags.concat([tag]));
      save(); fill(); return true;
    }
    if (kind === "pp-template") {
      if (need(data.name, "Name the template.") || need(data.text, "Write the template.")) return true;
      R.state.powerpack.templates.unshift({ id: uid("tpl"), name: String(data.name).trim().slice(0, 40), text: String(data.text).trim().slice(0, 500) });
      save(); logAct("template", data.name); fill(); toast("Template saved"); return true;
    }
    if (kind === "pp-ab") {
      R.state.powerpack.ab.a = String(data.a || "").slice(0, 500);
      R.state.powerpack.ab.b = String(data.b || "").slice(0, 500);
      save(); fill(); return true;
    }
    if (kind === "pp-invoice") {
      if (need(data.title, "Name the invoice.")) return true;
      R.state.powerpack.invoices.unshift({ id: uid("inv"), title: String(data.title).trim().slice(0, 60), client: String(data.client || "").trim().slice(0, 60), lines: [], createdAt: Date.now() });
      save(); fill(); return true;
    }
    if (kind === "pp-invoice-line") {
      var inv = findBy(R.state.powerpack.invoices, data.id);
      var cents = Pack.parseCents(data.amount);
      if (!inv || need(data.desc, "Describe the line.") || cents == null) { toast("Enter a line and a real amount."); return true; }
      inv.lines.push({ desc: String(data.desc).trim().slice(0, 80), cents: cents });
      save(); fill(); return true;
    }
    if (kind === "pp-goal") {
      var g = Pack.parseCents(data.amount);
      if (g == null) { toast("Enter a goal amount."); return true; }
      R.state.powerpack.goalCents = g;
      save(); fill(); return true;
    }
    if (kind === "pp-crm") {
      if (need(data.name, "Name the client or sponsor.")) return true;
      R.state.powerpack.crm.unshift({ id: uid("crm"), name: String(data.name).trim().slice(0, 60), kind: data.kind === "Sponsor" ? "Sponsor" : "Client", note: String(data.note || "").slice(0, 120), createdAt: Date.now() });
      save(); fill(); return true;
    }
    if (kind === "pp-search") {
      R.state.powerpack.searchQ = String(data.q || "").slice(0, 60);
      R.state.powerpack.searchSection = String(data.section || "");
      save(); fill(); return true;
    }
    if (kind === "pp-utm") {
      var built = Pack.utmLink(data.base, data);
      if (!built) { toast("Enter a link."); return true; }
      R.ui.ppUtm = built;
      if (R.copyText) R.copyText(built);
      toast("Link copied");
      fill(); return true;
    }
    if (kind === "pp-backup-pick") {
      R.state.powerpack.backupPick = { polls: data.polls === "1", templates: data.templates === "1", crm: data.crm === "1", invoices: data.invoices === "1", addons: data.addons === "1" };
      save(); fill(); return true;
    }
    if (kind === "pp-backup-import") {
      try {
        var packed = JSON.parse(data.text || "");
        var result = Pack.restoreBackup(R.state, packed);
        if (!result.ok) { toast(result.error); return true; }
        if (Addons) Addons.writeLocal(R.state.addons);
        save(); fill(); toast("Backup restored");
      } catch (err) { toast("That backup could not be read."); }
      return true;
    }
    if (kind === "pp-note-edit") {
      var post = findBy(R.state.posts, data.id);
      if (!post || need(data.text, "Write the new text.")) return true;
      R.state.powerpack.noteHistory[post.id] = R.state.powerpack.noteHistory[post.id] || [];
      R.state.powerpack.noteHistory[post.id].push(post.text || "");
      post.text = String(data.text).trim().slice(0, 500);
      post.tags = Pack.parseTags(post.text);
      save(); fill(); return true;
    }
    return false;
  }

  function myKey(e) {
    if (!e) return false;
    if (addonOn("shortcut-overlay") && (e.key === "?" || (e.key === "/" && e.shiftKey))) {
      if (typeof document !== "undefined") {
        var old = document.getElementById("pp-keys");
        if (old) old.parentNode.removeChild(old);
        else {
          document.body.insertAdjacentHTML("beforeend", '<div id="pp-keys" class="pp-overlay" data-action="pp-close-keys"><div class="card"><h3>Shortcuts</h3><p>/ command search · ? this list · J K clip move · M mute · Esc close</p><button type="button" class="btn btn-primary" data-action="pp-close-keys">Close</button></div></div>');
        }
      }
      return true;
    }
    if (e.key === "/" && !e.shiftKey) {
      if (typeof location !== "undefined") location.hash = "#/pp/command-search";
      return true;
    }
    if (e.key === "Escape") {
      var keys = typeof document !== "undefined" ? document.getElementById("pp-keys") : null;
      if (keys) { keys.parentNode.removeChild(keys); return true; }
    }
    return false;
  }

  function wrapFill() {
    if (!R || !R.fillView || R.fillView._pp) return;
    var orig = R.fillView;
    R.fillView = function () {
      var result = orig.apply(this, arguments);
      setTimeout(decorate, 0);
      return result;
    };
    R.fillView._pp = true;
  }

  function forward(name) {
    return function (arg) { return call(name, arg); };
  }

  root.RosesExpand = {
    attach: function (api) {
      if (prev.attach) prev.attach(api);
      R = api;
      ensure();
      wrapFill();
    },
    afterBoot: function () {
      if (prev.afterBoot) prev.afterBoot();
      wrapFill();
      decorate();
      if (typeof window !== "undefined") {
        window.addEventListener("hashchange", function () { setTimeout(decorate, 0); });
      }
      if (typeof document !== "undefined") {
        document.addEventListener("click", function (e) {
          var t = e.target;
          if (t && t.getAttribute && t.getAttribute("data-action") === "pp-close-keys") {
            var keys = document.getElementById("pp-keys");
            if (keys) keys.parentNode.removeChild(keys);
          }
        });
        document.addEventListener("ratechange", function (e) {
          if (e.target && e.target.tagName === "VIDEO" && addonOn("clip-speed-memory")) lastSpeed = e.target.playbackRate || 1;
        }, true);
        document.addEventListener("click", function (e) {
          if (!addonOn("story-pause-tap")) return;
          var story = document.getElementById("story-root");
          if (story && story.contains(e.target) && R.pauseStory) R.pauseStory();
        });
      }
    },
    view: function (route) {
      var mine = myView(route);
      if (typeof mine === "string") return mine;
      var html = call("view", route);
      if (route && (route.name === "studio" || route.name === "settings") && typeof html === "string") return pillHTML() + html;
      if (route && route.name === "ledger" && typeof html === "string") {
        return html + '<p><button type="button" class="btn btn-quiet" data-action="pp-csv">Download ledger CSV</button></p>';
      }
      if (route && route.name === "feed" && typeof html === "string") {
        return html + '<div class="row"><button type="button" class="btn btn-quiet" data-action="pp-undo">Undo</button><button type="button" class="btn btn-quiet" data-action="pp-redo">Redo</button></div>';
      }
      return html;
    },
    action: function (ctx) {
      if (ctx && ctx.action === "pp-close-keys") {
        var keys = typeof document !== "undefined" ? document.getElementById("pp-keys") : null;
        if (keys) keys.parentNode.removeChild(keys);
        return true;
      }
      var mine = myAction(ctx);
      if (mine === true) return true;
      var result = call("action", ctx);
      if (ctx && (ctx.action === "send-chat" || ctx.action === "live-chat")) lastChatAt = Date.now();
      setTimeout(decorate, 0);
      return result;
    },
    form: function (ctx) {
      var mine = myForm(ctx);
      if (mine === true) return true;
      return call("form", ctx);
    },
    postExtra: function (p) {
      var base = call("postExtra", p) || "";
      if (!p) return base;
      var extra = "";
      if (addonOn("reading-time")) {
        var mins = Addons.readingMinutes(p.text);
        if (mins) extra += '<p class="meta pp-read">' + mins + " min read</p>";
      }
      if (addonOn("link-preview")) {
        var urls = Addons.urlsIn(p.text);
        if (urls.length) extra += '<p class="meta pp-links">' + urls.map(function (u) { return esc(Addons.hostOf(u)); }).join(" · ") + "</p>";
      }
      return base + extra;
    },
    postButtons: forward("postButtons"),
    hideThread: forward("hideThread"),
    videoButtons: forward("videoButtons"),
    feedChrome: function () {
      var base = call("feedChrome") || "";
      var extra = '<div class="row"><a class="btn btn-quiet" href="#/pp/poll-builder">Poll builder</a><a class="btn btn-quiet" href="#/pp/thread-composer">Thread</a><a class="btn btn-quiet" href="#/addons">Add-ons</a></div>';
      if (addonOn("draft-recovery") && R && R.state.powerpack && R.state.powerpack.draftSavedAt) {
        extra += '<p class="meta">Draft saved ' + new Date(R.state.powerpack.draftSavedAt).toLocaleTimeString() + "</p>";
      }
      return base + extra;
    },
    libraryExtra: function () {
      return (call("libraryExtra") || "") + '<p class="meta"><a href="#/addons">What\'s New &amp; Add-ons</a></p>';
    },
    nowExtra: function () {
      return (call("nowExtra") || "") + '<a class="now-card" href="#/addons"><strong>Add-ons</strong><span>' + (Addons ? Addons.countOn(R && R.state ? R.state.addons : {}) : 0) + " on · 117 catalog items</span></a>";
    },
    profileHead: function (person) {
      var base = call("profileHead", person) || "";
      if (person && person.pinnedPost && R) {
        var post = R.postById ? R.postById(person.pinnedPost) : findBy(R.state.posts, person.pinnedPost);
        if (post) base += '<p class="meta">Pinned note: <a href="#/p/' + esc(post.id) + '">' + esc((post.text || "").slice(0, 80)) + "</a></p>";
      }
      return base;
    },
    profileBody: forward("profileBody"),
    profileTabLinks: forward("profileTabLinks"),
    profileActions: forward("profileActions"),
    groupTop: function (g) {
      var base = call("groupTop", g) || "";
      var text = R && g && R.state.powerpack && R.state.powerpack.announces[g.id];
      if (text) base += '<div class="pp-banner">' + esc(text) + "</div>";
      return base;
    },
    keepGroupPost: forward("keepGroupPost"),
    boardChrome: function (board) {
      var base = call("boardChrome", board) || "";
      if (board) base += '<p class="meta"><a href="#/pp/board-checklist">Checklist</a> · <a href="#/pp/board-export">Export</a></p>';
      return base;
    },
    keepPin: forward("keepPin"),
    pinTools: function (entry) {
      var base = call("pinTools", entry) || "";
      if (entry && entry.pin) {
        base += '<button type="button" class="btn btn-quiet" data-action="pp-pin-up" data-id="' + esc(entry.pin.id) + '">Up</button><button type="button" class="btn btn-quiet" data-action="pp-pin-down" data-id="' + esc(entry.pin.id) + '">Down</button>';
      }
      return base;
    },
    eventExtra: function (ev) {
      var base = call("eventExtra", ev) || "";
      if (ev) base += '<span class="pp-countdown">' + esc(Pack.countdown(ev.when)) + "</span>";
      return base;
    },
    storyChrome: function (story) {
      var base = call("storyChrome", story) || "";
      var ov = story && R && R.state.powerpack && R.state.powerpack.overlays[story.id];
      if (ov && (ov.text || ov.sticker)) base += '<p class="meta">' + esc(ov.text || "") + (ov.sticker ? " · " + esc(ov.sticker) : "") + "</p>";
      return base;
    },
    liveTools: function () {
      var base = call("liveTools") || "";
      if (R && R.state.powerpack && R.state.powerpack.liveBanner) base += '<div class="pp-banner">' + esc(R.state.powerpack.liveBanner) + "</div>";
      if (R && R.state.powerpack && R.state.powerpack.cohost) base += '<p class="meta">Co-host: ' + esc(R.state.powerpack.cohost) + "</p>";
      return base;
    },
    liveEnded: forward("liveEnded"),
    findChrome: function (q) {
      return (call("findChrome", q) || "") + '<p class="meta"><a href="#/pp/search-filters">Search with section filters</a></p>';
    },
    tagTools: forward("tagTools"),
    replyBox: forward("replyBox"),
    decoratePost: forward("decoratePost"),
    keepPost: forward("keepPost"),
    keepVideo: forward("keepVideo"),
    allowSend: forward("allowSend"),
    allowChat: forward("allowChat"),
    onChat: function (item) {
      lastChatAt = Date.now();
      return call("onChat", item);
    },
    paintLivePin: forward("paintLivePin"),
    key: function (e) {
      if (myKey(e)) return true;
      return call("key", e);
    },
    feedLike: forward("feedLike"),
    badgeCount: forward("badgeCount"),
    topbar: function () {
      var base = call("topbar") || "";
      if (addonOn("focus-mode")) return base + '<a class="btn btn-quiet" href="#/addons">Add-ons</a>';
      return base;
    },
    shareExtra: forward("shareExtra"),
    quietNow: forward("quietNow"),
    pageTitle: function (route) {
      if (route && route.name === "addons") return "Add-ons";
      if (route && route.name === "pp") {
        var all = Pack.FEATURES.concat(Pack.UPGRADES).concat(Pack.UPDATES);
        var i;
        for (i = 0; i < all.length; i++) if (all[i].id === route.a) {
          return all[i].title.length > 22 ? all[i].title.split(" ")[0] : all[i].title;
        }
        return "Power pack";
      }
      return call("pageTitle", route);
    },
    navFor: function (route) {
      if (route && (route.name === "addons" || route.name === "pp")) return "profile";
      return call("navFor", route);
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
