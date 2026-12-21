/* Studio tools for notes, stories, boards, groups, clips, and live.
   Lists and timers stay in this browser. A saved line is sent only when a room is already open. */
(function (root) {
  "use strict";

  var prev = root.RosesExpand || {};
  var R = null;
  var timers = [];
  var Studio = root.RosesStudio = {};

  Studio.TITLES = {
    studio: "Studio",
    threads: "Thread drafts",
    reminders: "Reminders",
    phrases: "Phrases",
    mentions: "Mentions",
    said: "Replies you wrote",
    quiet: "Quiet hours",
    revisions: "Revisions",
    notelog: "Your notes",
    checks: "Note checklist",
    storyqueue: "Story queue",
    storyalbums: "Story albums",
    seen: "Stories you opened",
    overlays: "Story text",
    ideas: "Ideas",
    compare: "Compare boards",
    boardtags: "Board tags",
    pinmarks: "Pin marks",
    layout: "Pin order",
    btools: "Board tools",
    gtools: "Group tools",
    roles: "Roles",
    units: "Units",
    minutes: "Minutes",
    welcome: "Welcome",
    roll: "Roll",
    clipdrafts: "Clip drafts",
    sounds: "Sounds",
    ratings: "Ratings",
    pairs: "Duets and stitches",
    goal: "Watch goal",
    finished: "Finished clips",
    preflight: "Preflight",
    scenes: "Scenes",
    guests: "Guest list",
    show: "Show clock",
    lines: "Saved lines",
    log: "Saved chat",
    endcard: "End card",
    marks: "On-air marks",
    review: "This week",
    slice: "Studio file",
    hunt: "Studio search",
    journal: "Daily notes",
    announcements: "Announcements",
    photos: "Photo notes",
    attendance: "Attendance",
    circle: "People on this device",
    watches: "Word watch"
  };

  function call(name, arg) {
    if (!prev || typeof prev[name] !== "function") return null;
    try { return prev[name](arg); }
    catch (err) {
      if (root.console && console.error) console.error(err);
      return null;
    }
  }

  Studio.moveItem = function (list, index, dir) {
    var next = (list || []).slice();
    var j = index + dir;
    if (index < 0 || j < 0 || index >= next.length || j >= next.length) return next;
    var tmp = next[index];
    next[index] = next[j];
    next[j] = tmp;
    return next;
  };

  Studio.splitParts = function (text) {
    var raw = String(text || "").replace(/\r\n/g, "\n").split(/\n\s*\n/);
    var out = [];
    var i;
    for (i = 0; i < raw.length; i++) {
      var piece = raw[i].replace(/[ \t]+\n/g, "\n").trim();
      if (!piece) continue;
      while (piece.length > 500 && out.length < 12) {
        var cut = piece.lastIndexOf(" ", 500);
        if (cut < 80) cut = 500;
        out.push(piece.slice(0, cut).trim());
        piece = piece.slice(cut).trim();
      }
      if (piece && out.length < 12) out.push(piece.slice(0, 500));
    }
    return out;
  };

  Studio.buildThreadPosts = function (parts, now, makeId, parseTags) {
    var clean = [];
    var i;
    for (i = 0; i < (parts || []).length && clean.length < 12; i++) {
      var text = String(parts[i] || "").trim();
      if (text) clean.push(text.slice(0, 500));
    }
    if (!clean.length) return [];
    var threadId = makeId("th");
    var posts = [];
    for (i = 0; i < clean.length; i++) {
      posts.push({
        id: makeId("p"),
        authorId: "me",
        kind: "note",
        threadId: threadId,
        text: clean[i],
        tags: parseTags ? parseTags(clean[i]) : [],
        audience: "all",
        replyMode: "all",
        createdAt: now + i
      });
    }
    return posts;
  };

  Studio.fireReminders = function (reminders, now) {
    var due = [];
    var next = (reminders || []).map(function (item) {
      if (!item || item.fired || !(item.at <= now)) return item;
      var copy = {};
      var key;
      for (key in item) if (Object.prototype.hasOwnProperty.call(item, key)) copy[key] = item[key];
      copy.fired = true;
      copy.firedAt = now;
      due.push(copy);
      return copy;
    });
    return { reminders: next, due: due };
  };

  Studio.phraseHit = function (text, phrases) {
    var blob = String(text || "").toLowerCase();
    var list = phrases || [];
    var i;
    for (i = 0; i < list.length; i++) {
      var item = list[i];
      if (!item || item.off) continue;
      var needle = String(item.text || "").trim().toLowerCase();
      if (needle && blob.indexOf(needle) >= 0) return needle;
    }
    return "";
  };

  Studio.phraseAdd = function (phrases, text, makeId) {
    var clean = String(text || "").trim().replace(/\s+/g, " ").slice(0, 40);
    if (!clean) return { phrases: phrases || [], error: "Write a phrase." };
    var list = (phrases || []).slice();
    var low = clean.toLowerCase();
    var i;
    for (i = 0; i < list.length; i++) {
      if (String(list[i].text || "").toLowerCase() === low) return { phrases: list, error: "That phrase is already listed." };
    }
    if (list.length >= 40) return { phrases: list, error: "40 phrases is the limit on this device." };
    list.unshift({ id: makeId("ph"), text: clean, off: false });
    return { phrases: list, added: clean };
  };

  Studio.hourClamp = function (value, fallback) {
    var n = parseInt(value, 10);
    if (isNaN(n)) return fallback;
    if (n < 0) return 0;
    if (n > 23) return 23;
    return n;
  };

  Studio.quietOn = function (quiet, date) {
    if (!quiet || !quiet.on) return false;
    var start = Studio.hourClamp(quiet.start, 22);
    var end = Studio.hourClamp(quiet.end, 7);
    if (start === end) return false;
    var hour = date.getHours();
    if (start < end) return hour >= start && hour < end;
    return hour >= start || hour < end;
  };

  Studio.quietHides = function (post, quiet, date, meId) {
    if (!post || !Studio.quietOn(quiet, date)) return false;
    return post.authorId !== meId;
  };

  Studio.mentionsHandle = function (text, handle) {
    var name = String(handle || "").trim();
    if (!name) return false;
    var escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    var re = new RegExp("(^|[^A-Za-z0-9._-])@" + escaped + "([^A-Za-z0-9._-]|$)", "i");
    return re.test(String(text || ""));
  };

  Studio.noteExport = function (posts, authorId) {
    var lines = ["Roses notes from this device", ""];
    var list = (posts || []).filter(function (p) { return p && p.authorId === authorId && !p.replyTo; });
    list.sort(function (a, b) { return (a.createdAt || 0) - (b.createdAt || 0); });
    list.forEach(function (p) {
      var when = p.createdAt ? new Date(p.createdAt).toISOString() : "";
      lines.push(when);
      lines.push(String(p.text || ""));
      lines.push("");
    });
    if (list.length === 0) lines.push("No notes yet.");
    return lines.join("\n");
  };

  Studio.checklistProgress = function (items) {
    var list = items || [];
    var done = 0;
    var i;
    for (i = 0; i < list.length; i++) if (list[i] && list[i].done) done++;
    return { done: done, total: list.length };
  };

  Studio.dueStories = function (schedules, drafts, now) {
    var due = [];
    var keep = [];
    (schedules || []).forEach(function (item) {
      if (!item || item.at > now) { if (item) keep.push(item); return; }
      var draft = null;
      var i;
      for (i = 0; i < (drafts || []).length; i++) if (drafts[i].id === item.draftId) draft = drafts[i];
      if (draft) due.push({ schedule: item, draft: draft });
    });
    return { keep: keep, due: due };
  };

  Studio.safeUrl = function (raw) {
    var v = String(raw || "").trim();
    if (!v || /^(javascript|data|file):/i.test(v)) return "";
    if (!/^https?:\/\//i.test(v)) v = "https://" + v;
    if (!/^https?:\/\/[a-z0-9.-]+(?::\d+)?(?:\/[^\s<>]*)?$/i.test(v)) return "";
    return v.slice(0, 200);
  };

  Studio.tagsInText = function (text) {
    var tags = [];
    String(text || "").replace(/#([A-Za-z0-9_]+)/g, function (_, tag) {
      var low = tag.toLowerCase();
      if (tags.indexOf(low) < 0) tags.push(low);
    });
    return tags;
  };

  Studio.comparePins = function (leftPins, rightPins) {
    function key(pin) { return (pin.kind || "post") + ":" + (pin.refId || ""); }
    var right = {};
    var left = {};
    (rightPins || []).forEach(function (pin) { if (pin && pin.refId) right[key(pin)] = pin; });
    (leftPins || []).forEach(function (pin) { if (pin && pin.refId) left[key(pin)] = pin; });
    var onlyLeft = [];
    var onlyRight = [];
    var both = [];
    Object.keys(left).forEach(function (k) {
      if (right[k]) both.push(left[k]);
      else onlyLeft.push(left[k]);
    });
    Object.keys(right).forEach(function (k) { if (!left[k]) onlyRight.push(right[k]); });
    return { onlyLeft: onlyLeft, onlyRight: onlyRight, both: both };
  };

  Studio.pinMarkCycle = function (current) {
    if (current === "want") return "have";
    if (current === "have") return "";
    return "want";
  };

  Studio.swapOrder = function (items, id, dir) {
    var list = (items || []).slice().sort(function (a, b) { return (b.order || 0) - (a.order || 0); });
    var index = -1;
    var i;
    for (i = 0; i < list.length; i++) if (list[i].id === id) index = i;
    var other = list[index + dir];
    if (index < 0 || !other) return null;
    var a = list[index];
    var b = other;
    var ao = a.order || 0;
    var bo = b.order || 0;
    if (ao === bo) ao = ao + (dir < 0 ? 1 : -1);
    return { a: a.id, aOrder: bo, b: b.id, bOrder: ao };
  };

  Studio.vttStamp = function (sec) {
    var safe = Math.max(0, Number(sec) || 0);
    var ms = Math.floor((safe % 1) * 1000);
    var whole = Math.floor(safe);
    var s = whole % 60;
    var m = Math.floor(whole / 60) % 60;
    var h = Math.floor(whole / 3600);
    function z(n, w) {
      var text = String(n);
      while (text.length < w) text = "0" + text;
      return text;
    }
    return z(h, 2) + ":" + z(m, 2) + ":" + z(s, 2) + "." + z(ms, 3);
  };

  Studio.vttDocument = function (lines, duration) {
    var dur = Math.max(1, Number(duration) || 12);
    var sorted = (lines || []).slice().sort(function (a, b) { return (a.at || 0) - (b.at || 0); });
    var out = ["WEBVTT", ""];
    var i;
    for (i = 0; i < sorted.length; i++) {
      var start = Math.max(0, Math.min(0.98, Number(sorted[i].at) || 0)) * dur;
      var end = i + 1 < sorted.length ? Math.max(0, Number(sorted[i + 1].at) || 0) * dur : dur;
      if (end <= start) end = Math.min(dur, start + 1);
      out.push(String(i + 1));
      out.push(Studio.vttStamp(start) + " --> " + Studio.vttStamp(end));
      out.push(String(sorted[i].text || "").replace(/\n/g, " "));
      out.push("");
    }
    if (!sorted.length) out.push("NOTE No transcript lines on this device");
    return out.join("\n");
  };

  Studio.showSnapshot = function (segments, run, now) {
    var segs = segments || [];
    var state = run || {};
    var index = state.index || 0;
    if (!segs.length || index >= segs.length || index < 0) {
      return { index: segs.length, name: "", left: 0, done: true, running: false };
    }
    if (!state.running) {
      var held = typeof state.left === "number" ? state.left : (segs[index].seconds || 0);
      if (held < 0) held = 0;
      return { index: index, name: segs[index].name || "", left: held, done: false, running: false };
    }
    var started = typeof state.startedAt === "number" ? state.startedAt : now;
    var elapsed = Math.max(0, Math.floor((now - started) / 1000));
    var remain = (typeof state.left === "number" ? state.left : (segs[index].seconds || 0)) - elapsed;
    var i = index;
    while (remain <= 0 && i < segs.length - 1) {
      i += 1;
      remain += segs[i].seconds || 0;
    }
    if (remain <= 0) return { index: segs.length, name: "", left: 0, done: true, running: false };
    return { index: i, name: segs[i].name || "", left: remain, done: false, running: true };
  };

  Studio.pauseRun = function (segments, run, now) {
    var snap = Studio.showSnapshot(segments, run, now);
    return { running: false, index: snap.done ? (segments || []).length : snap.index, startedAt: 0, left: snap.left };
  };

  Studio.resumeRun = function (segments, run, now) {
    var snap = Studio.showSnapshot(segments, run || {}, now);
    if (snap.done || !(segments || []).length) return { running: false, index: (segments || []).length, startedAt: 0, left: 0 };
    return { running: true, index: snap.index, startedAt: now, left: snap.left };
  };

  Studio.resetRun = function (segments) {
    var first = (segments || [])[0];
    return { running: false, index: 0, startedAt: 0, left: first ? first.seconds || 0 : 0 };
  };

  Studio.startOfDay = function (now) {
    var d = new Date(now);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  };

  Studio.goalProgress = function (history, now, goal) {
    var start = Studio.startOfDay(now);
    var seen = {};
    var n = 0;
    (history || []).forEach(function (item) {
      if (!item || !item.id || item.at < start) return;
      if (seen[item.id]) return;
      seen[item.id] = true;
      n++;
    });
    var target = goal >= 1 ? goal : 0;
    return { count: n, goal: target, left: target ? Math.max(0, target - n) : 0, met: target ? n >= target : false };
  };

  Studio.finishedIds = function (history) {
    var out = [];
    (history || []).forEach(function (item) {
      if (item && item.id && (item.progress || 0) >= 0.95 && out.indexOf(item.id) < 0) out.push(item.id);
    });
    return out;
  };

  Studio.ratedIds = function (ratings, minimum) {
    var min = minimum || 4;
    return Object.keys(ratings || {}).filter(function (id) {
      return (ratings[id] || 0) >= min;
    }).sort(function (a, b) {
      var diff = (ratings[b] || 0) - (ratings[a] || 0);
      if (diff) return diff;
      return a < b ? -1 : a > b ? 1 : 0;
    });
  };

  Studio.speedValue = function (value) {
    var n = Number(value);
    if (n === 1.5 || n === 2) return n;
    return 1;
  };

  Studio.groupSounds = function (sounds) {
    var groups = {};
    Object.keys(sounds || {}).forEach(function (id) {
      var label = String(sounds[id] || "").trim();
      if (!label) return;
      var key = label.toLowerCase();
      if (!groups[key]) groups[key] = { label: label, ids: [] };
      groups[key].ids.push(id);
    });
    return Object.keys(groups).sort().map(function (key) { return groups[key]; });
  };

  Studio.searchTranscripts = function (transcripts, query) {
    var q = String(query || "").trim().toLowerCase();
    var hits = [];
    (transcripts || []).forEach(function (item) {
      if (!item) return;
      (item.lines || []).forEach(function (line) {
        var text = String(line.text || "");
        if (!q || text.toLowerCase().indexOf(q) >= 0) {
          hits.push({ title: item.title || "Live", at: line.at || item.at || 0, name: line.name || "", text: text, id: item.id });
        }
      });
    });
    return hits;
  };

  Studio.reviewCounts = function (state, now) {
    var start = now - 7 * 24 * 3600 * 1000;
    function inWeek(t) { return typeof t === "number" && t >= start && t <= now; }
    var notes = [];
    var replies = [];
    var groupNotes = [];
    (state.posts || []).forEach(function (p) {
      if (!p || p.authorId !== "me" || !inWeek(p.createdAt)) return;
      if (p.replyTo) replies.push(p);
      else if (p.groupId && !p.shareToFeed) groupNotes.push(p);
      else notes.push(p);
    });
    var clips = (state.videos || []).filter(function (v) { return v && v.authorId === "me" && inWeek(v.createdAt); });
    var stories = (state.stories || []).filter(function (s) { return s && s.authorId === "me" && inWeek(s.createdAt); });
    var pins = (state.pins || []).filter(function (p) { return p && inWeek(p.createdAt); });
    var events = (state.events || []).filter(function (ev) { return ev && ev.createdBy === "me" && inWeek(ev.createdAt); });
    var lives = (state.savedLives || []).filter(function (item) { return item && inWeek(item.endedAt || item.startedAt); });
    var messages = 0;
    var threads = state.messages || {};
    Object.keys(threads).forEach(function (id) {
      ((threads[id] && threads[id].lines) || []).forEach(function (line) { if (inWeek(line.at)) messages++; });
    });
    var reminders = (state.noteReminders || []).filter(function (item) { return item && item.fired && inWeek(item.firedAt); });
    return {
      start: start,
      notes: notes,
      replies: replies,
      groupNotes: groupNotes,
      clips: clips,
      stories: stories,
      pins: pins,
      events: events,
      lives: lives,
      messages: messages,
      reminders: reminders
    };
  };

  Studio.mergeById = function (current, incoming, limit) {
    var cap = limit || 200;
    var out = [];
    var seen = {};
    function take(item) {
      if (!item || typeof item !== "object" || Array.isArray(item)) return;
      if (typeof item.id !== "string" || !item.id || item.id.length > 80) return;
      if (seen[item.id] || out.length >= cap) return;
      seen[item.id] = true;
      out.push(item);
    }
    (current || []).forEach(take);
    (incoming || []).forEach(take);
    return out;
  };

  Studio.mergeMap = function (current, incoming) {
    var out = {};
    var key;
    var a = current && typeof current === "object" && !Array.isArray(current) ? current : {};
    var b = incoming && typeof incoming === "object" && !Array.isArray(incoming) ? incoming : {};
    for (key in a) if (Object.prototype.hasOwnProperty.call(a, key)) out[key] = a[key];
    for (key in b) if (Object.prototype.hasOwnProperty.call(b, key) && out[key] == null) out[key] = b[key];
    return out;
  };

  Studio.dayKey = function (now) {
    var d = new Date(now);
    function z(n) { return (n < 10 ? "0" : "") + n; }
    return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate());
  };

  Studio.chatStats = function (lines) {
    var names = {};
    (lines || []).forEach(function (line) {
      if (!line) return;
      var name = String(line.name || "Someone");
      names[name] = (names[name] || 0) + 1;
    });
    var people = Object.keys(names).map(function (name) { return { name: name, count: names[name] }; });
    people.sort(function (a, b) { return b.count - a.count || (a.name < b.name ? -1 : 1); });
    return { lines: (lines || []).length, people: people };
  };

  Studio.watchHits = function (watches, posts, seen) {
    var hits = [];
    var seenNext = {};
    var key;
    var current = seen && typeof seen === "object" ? seen : {};
    for (key in current) if (Object.prototype.hasOwnProperty.call(current, key)) seenNext[key] = true;
    (watches || []).forEach(function (watch) {
      var word = String(watch && watch.word || "").trim().toLowerCase();
      if (!word) return;
      (posts || []).forEach(function (post) {
        if (!post || post.authorId === "me" || post.replyTo) return;
        if ((post.createdAt || 0) < (watch.since || 0)) return;
        var mark = watch.id + ":" + post.id;
        if (seenNext[mark]) return;
        if (String(post.text || "").toLowerCase().indexOf(word) < 0) return;
        seenNext[mark] = true;
        hits.push({ watch: watch, post: post });
      });
    });
    return { hits: hits, seen: seenNext };
  };

  Studio.studioHits = function (state, query) {
    var q = String(query || "").trim().toLowerCase();
    var hits = [];
    if (!q) return hits;
    function add(kind, href, title, text) {
      var blob = String(title || "") + " " + String(text || "");
      if (blob.toLowerCase().indexOf(q) >= 0) hits.push({ kind: kind, href: href, title: title || kind, text: String(text || "").slice(0, 140) });
    }
    (state.threadDrafts || []).forEach(function (draft) {
      add("Thread draft", "#/threads/" + draft.id, draft.name, (draft.parts || []).join(" "));
    });
    (state.ideas || []).forEach(function (idea) { add("Idea", "#/ideas", "Idea", idea.text); });
    (state.clipDrafts || []).forEach(function (draft) { add("Clip draft", "#/clipdrafts", draft.title, draft.caption); });
    (state.canned || []).forEach(function (line) { add("Saved line", "#/lines", "Saved line", line.text); });
    (state.guests || []).forEach(function (guest) { add("Guest", "#/guests", guest.name, guest.note); });
    (state.journal || []).forEach(function (entry) { add("Daily note", "#/journal", entry.day, entry.text); });
    (state.preflight || []).forEach(function (item) { add("Preflight", "#/preflight", "Preflight", item.text); });
    var minutes = state.minutes || {};
    Object.keys(minutes).forEach(function (groupId) {
      (minutes[groupId] || []).forEach(function (note) {
        add("Minutes", "#/minutes/" + groupId, note.title, note.text);
      });
    });
    return hits.slice(0, 40);
  };

  Studio.rollSummary = function (marks, people) {
    var here = 0;
    (people || []).forEach(function (id) { if (marks && marks[id]) here++; });
    return { here: here, total: (people || []).length };
  };

  Studio.slicePack = function (state) {
    return {
      studio: 1,
      threadDrafts: state.threadDrafts || [],
      noteReminders: state.noteReminders || [],
      phrases: state.phrases || [],
      quiet: state.quiet || { on: false, start: 22, end: 7 },
      noteChecks: state.noteChecks || {},
      storySchedule: state.storySchedule || [],
      storyAlbums: state.storyAlbums || [],
      storyOverlays: state.storyOverlays || {},
      storyLinks: state.storyLinks || {},
      ideas: state.ideas || [],
      boardTags: state.boardTags || {},
      pinMarks: state.pinMarks || {},
      roles: state.roles || {},
      units: state.units || {},
      minutes: state.minutes || {},
      welcomes: state.welcomes || {},
      rolls: state.rolls || {},
      clipDrafts: state.clipDrafts || [],
      sounds: state.sounds || {},
      ratings: state.ratings || {},
      clipSpeeds: state.clipSpeeds || {},
      preflight: state.preflight || [],
      scenes: state.scenes || [],
      guests: state.guests || [],
      showSegments: state.showSegments || [],
      canned: state.canned || [],
      liveMarks: state.liveMarks || [],
      endCard: state.endCard || "",
      journal: state.journal || [],
      watches: state.watches || [],
      username: packUsername(state)
    };
  };

  function packUsername(state) {
    var U = root.RosesUsername;
    var handle = state && state.profiles && state.profiles.me ? state.profiles.me.handle : "";
    if (U && U.pack) return U.pack(state && state.username, handle);
    var raw = state && state.username && typeof state.username === "object" ? state.username : {};
    return {
      claimed: !!raw.claimed,
      handle: String(raw.handle || handle || "creator"),
      claimedAt: Number(raw.claimedAt) || 0,
      changedAt: Number(raw.changedAt) || 0,
      history: Array.isArray(raw.history) ? raw.history : []
    };
  }

  Studio.applySlice = function (state, raw) {
    var data = raw;
    if (typeof raw === "string") {
      try { data = JSON.parse(raw); }
      catch (e) { return { error: "That text is not a studio file." }; }
    }
    if (!data || data.studio !== 1) return { error: "That file is not a Roses studio file." };
    var next = Studio.slicePack(state);
    function asList(value) { return Array.isArray(value) ? value : []; }
    next.threadDrafts = Studio.mergeById(state.threadDrafts, asList(data.threadDrafts));
    next.noteReminders = Studio.mergeById(state.noteReminders, asList(data.noteReminders));
    next.phrases = Studio.mergeById(state.phrases, asList(data.phrases));
    next.storySchedule = Studio.mergeById(state.storySchedule, asList(data.storySchedule));
    next.storyAlbums = Studio.mergeById(state.storyAlbums, asList(data.storyAlbums));
    next.ideas = Studio.mergeById(state.ideas, asList(data.ideas));
    next.clipDrafts = Studio.mergeById(state.clipDrafts, asList(data.clipDrafts));
    next.preflight = Studio.mergeById(state.preflight, asList(data.preflight));
    next.scenes = Studio.mergeById(state.scenes, asList(data.scenes));
    next.guests = Studio.mergeById(state.guests, asList(data.guests));
    next.showSegments = Studio.mergeById(state.showSegments, asList(data.showSegments));
    next.canned = Studio.mergeById(state.canned, asList(data.canned));
    next.liveMarks = Studio.mergeById(state.liveMarks, asList(data.liveMarks));
    next.journal = Studio.mergeById(state.journal, asList(data.journal));
    next.watches = Studio.mergeById(state.watches, asList(data.watches));
    ["noteChecks", "storyOverlays", "storyLinks", "boardTags", "pinMarks", "roles", "units", "minutes", "welcomes", "rolls", "sounds", "ratings", "clipSpeeds"].forEach(function (key) {
      next[key] = Studio.mergeMap(state[key], data[key]);
    });
    if (data.quiet && typeof data.quiet === "object" && !state.quiet) next.quiet = data.quiet;
    else next.quiet = state.quiet || { on: false, start: 22, end: 7 };
    if (!state.endCard && typeof data.endCard === "string") next.endCard = data.endCard.slice(0, 180);
    else next.endCard = state.endCard || "";
    if (data.username && typeof data.username === "object" && !Array.isArray(data.username)) {
      var U = root.RosesUsername;
      next.username = U && U.restore ? U.restore(data.username, data.username.handle) : packUsername({ username: data.username, profiles: { me: { handle: data.username.handle } } });
    } else next.username = packUsername(state);
    return { ok: true, patch: next };
  };

  function ensureState() {
    if (!R || !R.state) return;
    var s = R.state;
    function arr(key) { if (!Array.isArray(s[key])) s[key] = []; }
    function obj(key) { if (!s[key] || typeof s[key] !== "object" || Array.isArray(s[key])) s[key] = {}; }
    ["threadDrafts", "noteReminders", "phrases", "storySchedule", "storyAlbums", "ideas", "clipDrafts", "preflight", "scenes", "guests", "showSegments", "canned", "liveMarks", "journal", "watches"].forEach(arr);
    if (!s.watchSeen || typeof s.watchSeen !== "object" || Array.isArray(s.watchSeen)) s.watchSeen = {};
    ["noteChecks", "storyOverlays", "storyLinks", "boardTags", "pinMarks", "roles", "units", "minutes", "welcomes", "rolls", "sounds", "ratings", "clipSpeeds"].forEach(obj);
    if (!s.quiet || typeof s.quiet !== "object" || Array.isArray(s.quiet)) s.quiet = { on: false, start: 22, end: 7 };
    s.quiet.start = Studio.hourClamp(s.quiet.start, 22);
    s.quiet.end = Studio.hourClamp(s.quiet.end, 7);
    s.quiet.on = !!s.quiet.on;
    if (typeof s.endCard !== "string") s.endCard = "";
    if (!s.showRun || typeof s.showRun !== "object" || Array.isArray(s.showRun)) s.showRun = { running: false, index: 0, startedAt: 0, left: null };
    if (typeof s.activeScene !== "string") s.activeScene = "";
    if (!s.settings || typeof s.settings !== "object") s.settings = {};
    if (typeof s.settings.hideFinished !== "boolean") s.settings.hideFinished = false;
    var goal = Number(s.settings.watchGoal);
    s.settings.watchGoal = goal >= 1 && goal <= 30 ? Math.round(goal) : 0;
    if (!s.posts) s.posts = [];
    if (!s.videos) s.videos = [];
    if (!s.stories) s.stories = [];
    if (!s.storyDrafts) s.storyDrafts = [];
    if (!s.archivedStories) s.archivedStories = [];
    if (!s.notices) s.notices = [];
    if (!s.playlists) s.playlists = [];
  }

  function page(title, hint, inner) {
    return '<div class="page-wrap"><h2 class="section-label">' + R.esc(title) + "</h2>" +
      (hint ? '<p class="hint">' + hint + "</p>" : "") +
      '<p class="meta"><a href="#/studio">Studio</a></p>' + inner + "</div>";
  }
  function empty(text) { return '<p class="empty">' + text + "</p>"; }
  function findBy(list, id) {
    var items = list || [];
    var i;
    for (i = 0; i < items.length; i++) if (items[i] && items[i].id === id) return items[i];
    return null;
  }
  function refresh() {
    R.save();
    if (R.fillView) R.fillView({ keepScroll: true });
  }
  function go(hash) {
    if (typeof location !== "undefined" && location) location.hash = hash;
  }
  function chip(href, title, meta) {
    return '<a class="board-chip" href="' + href + '"><strong>' + R.esc(title) + '</strong><span class="meta">' + R.esc(meta) + "</span></a>";
  }
  function countLabel(n, one, many) { return n + " " + (n === 1 ? one : many); }
  function personName(id) {
    var person = R.profile ? R.profile(id) : null;
    if (!person) return "Saved member";
    var nick = (R.state.nicknames || {})[id];
    var name = person.name || person.handle || "Saved member";
    return nick ? name + " (" + nick + ")" : name;
  }
  function postSnippet(id) {
    var post = R.postById(id);
    if (!post) return "That note is no longer on this device";
    return String(post.text || "Note").slice(0, 120);
  }
  function clipName(id) {
    var video = R.videoById(id);
    if (!video) return "That clip is no longer on this device";
    return video.title || "Clip";
  }
  function downloadText(name, text, type) {
    if (typeof document === "undefined" || !document.createElement || typeof URL === "undefined" || !URL.createObjectURL) return false;
    var blob = new Blob([text], { type: type || "text/plain" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 800);
    return true;
  }
  function memberIds(groupId) {
    return ((R.state.groupMembers || {})[groupId] || []).slice();
  }
  function builtInClips() {
    var clips = (root.RosesClips && root.RosesClips.CLIPS) || [];
    if (clips.length) return clips;
    return [
      { id: "beats", title: "Late-night 808s" },
      { id: "gaming", title: "Open-world run" },
      { id: "print", title: "3D print timelapse" },
      { id: "studio", title: "Creator stage" }
    ];
  }
  function noteChoices(selected) {
    var posts = (R.state.posts || []).filter(function (p) { return p && !p.replyTo; }).slice().sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); }).slice(0, 40);
    if (!posts.length) return "";
    return posts.map(function (p) {
      var sel = p.id === selected ? " selected" : "";
      return '<option value="' + R.esc(p.id) + '"' + sel + ">" + R.esc(String(p.text || "Note").slice(0, 70)) + "</option>";
    }).join("");
  }
  function boardChoices(selected) {
    var boards = R.state.boards || [];
    if (!boards.length) return "";
    return '<option value="">No board</option>' + boards.map(function (b) {
      return '<option value="' + R.esc(b.id) + '"' + (b.id === selected ? " selected" : "") + ">" + R.esc(b.name) + "</option>";
    }).join("");
  }
  function videoChoices(selected) {
    var videos = (R.state.videos || []).slice(0, 40);
    if (!videos.length) return "";
    return videos.map(function (v) {
      return '<option value="' + R.esc(v.id) + '"' + (v.id === selected ? " selected" : "") + ">" + R.esc(v.title || "Clip") + "</option>";
    }).join("");
  }
  function pinsFor(boardId) {
    return (R.state.pins || []).filter(function (pin) { return pin.boardId === boardId; }).slice().sort(function (a, b) {
      return (b.order || 0) - (a.order || 0);
    });
  }
  function pinLabel(pin) {
    if (!pin) return "Pin";
    if (pin.kind === "video") return clipName(pin.refId);
    return postSnippet(pin.refId);
  }
  function tagsFromBoard(boardId) {
    var tags = [];
    pinsFor(boardId).forEach(function (pin) {
      var text = "";
      if (pin.kind === "video") {
        var video = R.videoById(pin.refId);
        text = video ? ((video.caption || "") + " " + (video.title || "")) : "";
      } else {
        var post = R.postById(pin.refId);
        text = post ? (post.text || "") : "";
      }
      Studio.tagsInText(text).forEach(function (tag) { if (tags.indexOf(tag) < 0) tags.push(tag); });
    });
    return tags;
  }
  function storyRecord(id) {
    var lists = [R.state.stories || [], R.state.archivedStories || [], R.state.highlights || []];
    var i;
    var j;
    for (i = 0; i < lists.length; i++) {
      for (j = 0; j < lists[i].length; j++) if (lists[i][j].id === id) return lists[i][j];
    }
    return null;
  }
  function myStories() {
    return (R.state.stories || []).concat(R.state.archivedStories || []).filter(function (s) { return s && s.authorId === "me"; });
  }

  function studioHTML() {
    var s = R.state;
    var reminders = (s.noteReminders || []).filter(function (item) { return item && !item.fired; }).length;
    var phrases = (s.phrases || []).filter(function (item) { return item && !item.off; }).length;
    var sections = [
      ["Notes", [
        ["#/threads", "Thread drafts", countLabel((s.threadDrafts || []).length, "draft", "drafts")],
        ["#/reminders", "Reminders", countLabel(reminders, "waiting", "waiting")],
        ["#/phrases", "Phrases", countLabel(phrases, "phrase hiding text", "phrases hiding text")],
        ["#/mentions", "Mentions", "Notes that @ you"],
        ["#/said", "Replies you wrote", "From this device"],
        ["#/quiet", "Quiet hours", s.quiet && s.quiet.on ? "On for other people's notes" : "Off"],
        ["#/notelog", "Your notes", "Read and download"],
        ["#/announcements", "Announcements", "Group notes you marked"],
        ["#/photos", "Photo notes", "Notes with a photo or video"]
      ]],
      ["Stories", [
        ["#/storyqueue", "Story queue", countLabel((s.storyDrafts || []).length, "draft", "drafts")],
        ["#/storyalbums", "Story albums", countLabel((s.storyAlbums || []).length, "album", "albums")],
        ["#/seen", "Stories you opened", countLabel((s.seenStories || []).length, "story", "stories")],
        ["#/overlays", "Story text", "Lines and links you add"]
      ]],
      ["Boards", [
        ["#/ideas", "Ideas", countLabel((s.ideas || []).length, "idea", "ideas")],
        ["#/compare", "Compare boards", "Pins on one board or both"],
        ["#/boardtags", "Board tags", "Labels you add"],
        ["#/pinmarks", "Pin marks", "Want and have"]
      ]],
      ["Groups", [
        ["#/gtools", "Group tools", "Roles, units, minutes, welcome, roll"],
        ["#/attendance", "Attendance", "Rolls you checked"]
      ]],
      ["Clips", [
        ["#/clipdrafts", "Clip drafts", countLabel((s.clipDrafts || []).length, "draft", "drafts")],
        ["#/sounds", "Sounds", countLabel(Studio.groupSounds(s.sounds).length, "name", "names")],
        ["#/ratings", "Ratings", "Scores you set"],
        ["#/pairs", "Duets and stitches", "Clips already saved here"],
        ["#/goal", "Watch goal", s.settings.watchGoal ? (s.settings.watchGoal + " clips today") : "Not set"],
        ["#/finished", "Finished clips", "Watched to the end here"]
      ]],
      ["Live", [
        ["#/show", "Show clock", countLabel((s.showSegments || []).length, "segment", "segments")],
        ["#/scenes", "Scenes", countLabel((s.scenes || []).length, "scene", "scenes")],
        ["#/guests", "Guest list", countLabel((s.guests || []).length, "name you typed", "names you typed")],
        ["#/lines", "Saved lines", countLabel((s.canned || []).length, "line", "lines")],
        ["#/preflight", "Preflight", countLabel((s.preflight || []).filter(function (item) { return !item.done; }).length, "open check", "open checks")],
        ["#/endcard", "End card", s.endCard ? "Saved on this screen" : "Empty"],
        ["#/marks", "On-air marks", countLabel((s.liveMarks || []).length, "mark", "marks")],
        ["#/log", "Saved chat", countLabel((s.transcripts || []).length, "transcript", "transcripts")]
      ]],
      ["This device", [
        ["#/review", "This week", "Counts from what is stored here"],
        ["#/hunt", "Studio search", "Search lists on this device"],
        ["#/journal", "Daily notes", countLabel((s.journal || []).length, "day", "days")],
        ["#/watches", "Word watch", countLabel((s.watches || []).length, "word", "words")],
        ["#/circle", "People on this device", "Follows, friends, and close friends"],
        ["#/slice", "Studio file", "Download or add a file you saved"]
      ]]
    ];
    var body = sections.map(function (section) {
      return "<h3>" + R.esc(section[0]) + '</h3><div class="studio-grid">' + section[1].map(function (item) {
        return chip(item[0], item[1], item[2]);
      }).join("") + "</div>";
    }).join("");
    return page("Studio", "These tools stay on this device. Counts are the items stored in this browser. A saved line is sent only when you send it into a room that is already open.", body);
  }

  function threadsHTML() {
    var id = R.route().a;
    if (id) return threadOne(id);
    var bits = (R.state.threadDrafts || []).map(function (draft) {
      var n = (draft.parts || []).length;
      return '<article class="card"><h3><a href="#/threads/' + R.esc(draft.id) + '">' + R.esc(draft.name || "Thread") + "</a></h3><p class=\"meta\">" + countLabel(n, "part", "parts") + " · " + R.esc(R.ago(draft.at)) + '</p><div class="row"><a class="btn btn-quiet" href="#/threads/' + R.esc(draft.id) + '">Open</a><button type="button" class="btn btn-quiet" data-action="thread-delete" data-id="' + R.esc(draft.id) + '">Delete</button></div></article>';
    }).join("");
    return page("Thread drafts", "A thread draft is a sequence of notes you have not posted. Posting writes them into this browser as one thread. It does not send them to another device.",
      '<form class="row" data-form="thread-create"><input name="name" maxlength="60" aria-label="Draft name" placeholder="Name"><button class="btn btn-primary" type="submit">New thread draft</button></form>' +
      (bits || empty("No thread drafts yet.")));
  }
  function threadOne(id) {
    var draft = findBy(R.state.threadDrafts, id);
    if (!draft) return page("Thread drafts", "", '<div class="empty-state"><h2>That draft is not on this device.</h2><a class="btn btn-quiet" href="#/threads">Back</a></div>');
    var parts = draft.parts || [];
    var bits = parts.map(function (text, index) {
      return '<article class="card"><p>' + R.esc(text) + '</p><p class="meta">' + (index + 1) + " of " + parts.length + " · " + text.length + ' characters</p><div class="row"><button type="button" class="btn btn-quiet" data-action="part-move" data-id="' + R.esc(id) + '" data-index="' + index + '" data-dir="-1">Up</button><button type="button" class="btn btn-quiet" data-action="part-move" data-id="' + R.esc(id) + '" data-index="' + index + '" data-dir="1">Down</button><button type="button" class="btn btn-quiet" data-action="part-edit" data-id="' + R.esc(id) + '" data-index="' + index + '">Edit</button><button type="button" class="btn btn-quiet" data-action="part-drop" data-id="' + R.esc(id) + '" data-index="' + index + '">Remove</button></div></article>';
    }).join("");
    return page(draft.name || "Thread", "Up to 12 parts. Each part is posted at 500 characters or fewer.",
      '<p class="meta"><a href="#/threads">All thread drafts</a></p>' +
      '<form data-form="part-add"><input type="hidden" name="draft" value="' + R.esc(id) + '"><label>Part<textarea name="text" maxlength="500" required></textarea></label><button class="btn btn-primary" type="submit">Add part</button></form>' +
      '<div class="row"><button type="button" class="btn btn-primary" data-action="thread-post" data-id="' + R.esc(id) + '">Post thread</button><button type="button" class="btn btn-quiet" data-action="thread-rename" data-id="' + R.esc(id) + '">Rename</button><button type="button" class="btn btn-quiet" data-action="thread-export" data-id="' + R.esc(id) + '">Download text</button></div>' +
      (bits || empty("Add the first part.")));
  }
  function remindersHTML() {
    var options = noteChoices("");
    var bits = (R.state.noteReminders || []).map(function (item) {
      var state = item.fired ? "Saved to Inbox " + R.esc(R.ago(item.firedAt)) : "Waiting until " + R.esc(R.formatWhen(item.at));
      return '<article class="card"><p>' + R.esc(postSnippet(item.postId)) + '</p><p class="meta">' + state + '</p><button type="button" class="btn btn-quiet" data-action="remind-drop" data-id="' + R.esc(item.id) + '">Delete</button></article>';
    }).join("");
    var form = options
      ? '<form data-form="remind"><label>Note<select name="post">' + options + '</select></label><label>Minutes from now<input name="minutes" type="number" min="1" max="10080" value="30"></label><p class="hint">The reminder is written to Inbox while this tab stays open. Closing the tab does not deliver it later.</p><button class="btn btn-primary" type="submit">Set reminder</button></form>'
      : empty("Write a note first, then set a reminder.");
    return page("Reminders", "A reminder points at a note already stored here.", form + (bits || ""));
  }
  function phrasesHTML() {
    var bits = (R.state.phrases || []).map(function (item) {
      var notes = 0;
      var clips = 0;
      (R.state.posts || []).forEach(function (p) { if (Studio.phraseHit(p.text, [item])) notes++; });
      (R.state.videos || []).forEach(function (v) { if (Studio.phraseHit((v.title || "") + " " + (v.caption || ""), [item])) clips++; });
      return '<div class="search-row"><strong>' + R.esc(item.text) + '</strong><span>' + (item.off ? "Off" : "Hiding") + " · " + notes + " notes · " + clips + ' clips</span><span class="row"><button type="button" class="btn btn-quiet" data-action="phrase-toggle" data-id="' + R.esc(item.id) + '">' + (item.off ? "Turn on" : "Turn off") + '</button><button type="button" class="btn btn-quiet" data-action="phrase-drop" data-id="' + R.esc(item.id) + '">Delete</button></span></div>';
    }).join("");
    return page("Phrases", "When a phrase is on, the feed and group notes hide text that contains it, and For You hides matching clips. Your notes file still lists those notes. Nothing is deleted.",
      '<form class="row" data-form="phrase"><input name="text" maxlength="40" aria-label="Phrase" placeholder="Phrase"><button class="btn btn-primary" type="submit">Hide this phrase</button></form>' +
      (bits || empty("No phrases yet.")));
  }
  function mentionsHTML() {
    var me = R.getMe() || {};
    var handle = me.handle || "";
    var bits = (R.state.posts || []).filter(function (p) { return Studio.mentionsHandle(p.text, handle); }).sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); }).map(function (p) {
      var who = p.authorId === "me" ? "You wrote this" : personName(p.authorId);
      return '<a class="search-row" href="#/p/' + R.esc(p.id) + '"><strong>' + R.esc(String(p.text || "").slice(0, 140)) + "</strong><span>" + R.esc(who) + " · " + R.esc(R.ago(p.createdAt)) + "</span></a>";
    }).join("");
    return page("Mentions", handle ? "Notes on this device that include @" + handle + ". A phrase can still hide one of these in the feed." : "Set a handle on your profile to look for @mentions.",
      bits || empty("No notes here mention you."));
  }
  function saidHTML() {
    var bits = (R.state.posts || []).filter(function (p) { return p.authorId === "me" && p.replyTo; }).sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); }).map(function (p) {
      return '<article class="card"><p>' + R.esc(p.text || "") + '</p><p class="meta">Reply to · ' + R.esc(postSnippet(p.replyTo)) + " · " + R.esc(R.ago(p.createdAt)) + '</p><a href="#/p/' + R.esc(p.replyTo) + '">Open the note</a></article>';
    }).join("");
    return page("Replies you wrote", "These are replies stored in this browser. They were not delivered to another device by this list.",
      bits || empty("Reply to a note and it will be listed here."));
  }
  function quietHTML() {
    var quiet = R.state.quiet || { on: false, start: 22, end: 7 };
    var activeNow = Studio.quietOn(quiet, new Date());
    var status = !quiet.on ? "Quiet hours are off." : (activeNow ? "Quiet hours are active at this hour." : "Quiet hours are on, and this hour is outside them.");
    return page("Quiet hours", "While this is on, the note feed hides other people's notes during these hours. Your notes stay visible. Group notes are not filtered by quiet hours. The clock is this device's local time. " + status,
      '<form data-form="quiet"><label class="check"><input type="checkbox" name="on" value="1"' + (quiet.on ? " checked" : "") + "> Use quiet hours</label>" +
      '<label>Start hour<input name="start" type="number" min="0" max="23" value="' + quiet.start + '"></label>' +
      '<label>End hour<input name="end" type="number" min="0" max="23" value="' + quiet.end + '"></label>' +
      '<p class="hint">Hours are 0 to 23. If the start hour is later than the end hour, the window crosses midnight. The same start and end does nothing.</p>' +
      '<button class="btn btn-primary" type="submit">Save</button></form>');
  }
  function revisionsHTML() {
    var id = R.route().a;
    var post = id ? R.postById(id) : null;
    if (!post) return page("Revisions", "Open a note you wrote and choose Tools, then Revisions.", empty("Pick a note from your notes."));
    if (post.authorId !== "me") return page("Revisions", "", empty("Revisions are kept for notes you wrote."));
    var bits = (post.history || []).slice().reverse().map(function (item) {
      return '<article class="card"><p>' + R.esc(item.text || "") + '</p><p class="meta">' + R.esc(R.formatWhen(item.at)) + "</p></article>";
    }).join("");
    return page("Revisions", "Earlier text kept when you edited this note. The current text is the note itself.",
      '<p class="meta"><a href="#/p/' + R.esc(post.id) + '">Open the note</a></p><article class="card"><h3>Current</h3><p>' + R.esc(post.text || "") + "</p></article>" +
      (bits || empty("This note has not been edited on this device.")));
  }
  function notelogHTML() {
    var posts = (R.state.posts || []).filter(function (p) { return p.authorId === "me" && !p.replyTo; }).slice().sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
    var bits = posts.map(function (p) {
      var where = p.groupId ? "Group note" : (p.pageId ? "Page note" : "Feed note");
      return '<div class="search-row"><a href="#/p/' + R.esc(p.id) + '"><strong>' + R.esc(String(p.text || "Note").slice(0, 140)) + "</strong><span>" + where + " · " + R.esc(R.ago(p.createdAt)) + '</span></a><a class="btn btn-quiet" href="#/checks/' + R.esc(p.id) + '">Checklist</a></div>';
    }).join("");
    return page("Your notes", posts.length + " notes you wrote are stored here. Downloading makes a text file on this device. It is not uploaded.",
      '<button type="button" class="btn btn-quiet" data-action="export-notes">Download text</button>' + (bits || empty("You have not written a note yet.")));
  }
  function checksHTML() {
    var id = R.route().a;
    var post = id ? R.postById(id) : null;
    if (!post) {
      var links = (R.state.posts || []).filter(function (p) { return ((R.state.noteChecks || {})[p.id] || []).length; }).map(function (p) {
        var progress = Studio.checklistProgress((R.state.noteChecks || {})[p.id]);
        return '<a class="search-row" href="#/checks/' + R.esc(p.id) + '"><strong>' + R.esc(String(p.text || "Note").slice(0, 80)) + "</strong><span>" + progress.done + "/" + progress.total + "</span></a>";
      }).join("");
      return page("Note checklist", "A checklist hangs off a note you choose. Checked items stay on this device.",
        links || empty("Open a note's tools and choose Checklist."));
    }
    var items = (R.state.noteChecks || {})[id] || [];
    var progress = Studio.checklistProgress(items);
    var bits = items.map(function (item) {
      return '<div class="task-row"><button type="button" class="btn btn-quiet" data-action="note-check-toggle" data-post="' + R.esc(id) + '" data-id="' + R.esc(item.id) + '">' + (item.done ? "Done" : "Open") + "</button><span>" + R.esc(item.text) + '</span><button type="button" class="btn btn-quiet" data-action="note-check-drop" data-post="' + R.esc(id) + '" data-id="' + R.esc(item.id) + '">Remove</button></div>';
    }).join("");
    return page("Checklist", progress.done + " of " + progress.total + " checked on this device.",
      '<p>' + R.esc(String(post.text || "").slice(0, 180)) + '</p><p class="meta"><a href="#/p/' + R.esc(id) + '">Note</a> · <a href="#/checks">All checklists</a></p>' +
      '<form class="row" data-form="note-check"><input type="hidden" name="post" value="' + R.esc(id) + '"><input name="text" maxlength="120" aria-label="Item" placeholder="Item"><button class="btn btn-primary" type="submit">Add</button></form>' +
      (bits || empty("No items yet.")));
  }

  function storyQueueHTML() {
    var drafts = R.state.storyDrafts || [];
    var waiting = R.state.storySchedule || [];
    var bits = drafts.map(function (draft, index) {
      return '<article class="card"><p>' + R.esc(draft.text || "") + '</p><p class="meta">' + R.esc(draft.prompt ? "Prompt · " + draft.prompt : "No prompt") + '</p><div class="row"><button type="button" class="btn btn-quiet" data-action="story-draft-move" data-index="' + index + '" data-dir="-1">Up</button><button type="button" class="btn btn-quiet" data-action="story-draft-move" data-index="' + index + '" data-dir="1">Down</button></div><form class="row" data-form="story-when"><input type="hidden" name="draft" value="' + R.esc(draft.id) + '"><label>Minutes<input name="minutes" type="number" min="1" max="1440" value="60"></label><button class="btn btn-primary" type="submit">Schedule</button></form></article>';
    }).join("");
    var scheduled = waiting.map(function (item) {
      var draft = findBy(drafts, item.draftId);
      return '<div class="search-row"><strong>' + R.esc(draft ? String(draft.text || "").slice(0, 80) : "Draft removed") + "</strong><span>" + R.esc(R.formatWhen(item.at)) + '</span><button type="button" class="btn btn-quiet" data-action="story-schedule-drop" data-id="' + R.esc(item.id) + '">Cancel</button></div>';
    }).join("");
    return page("Story queue", "Order is the order of story drafts already on this device. A scheduled draft is added to your story while this tab is open. It is not sent to followers.",
      '<p class="meta"><a href="#/drafts">Story drafts</a></p>' +
      (bits || empty("Save a story draft first.")) +
      "<h3>Scheduled</h3>" + (scheduled || empty("Nothing is scheduled.")));
  }
  function albumsHTML() {
    var id = R.route().a;
    if (id) return albumOne(id);
    var bits = (R.state.storyAlbums || []).map(function (album) {
      var n = (album.storyIds || []).length;
      return '<article class="card"><h3><a href="#/storyalbums/' + R.esc(album.id) + '">' + R.esc(album.name) + "</a></h3><p class=\"meta\">" + countLabel(n, "story", "stories") + '</p><button type="button" class="btn btn-quiet" data-action="album-delete" data-id="' + R.esc(album.id) + '">Delete album</button></article>';
    }).join("");
    return page("Story albums", "An album lists archived stories and stories you added. Deleting an album does not delete the story.",
      '<form class="row" data-form="album"><input name="name" maxlength="40" aria-label="Album name" placeholder="Name"><button class="btn btn-primary" type="submit">New album</button></form>' +
      (bits || empty("No albums yet.")));
  }
  function albumOne(id) {
    var album = findBy(R.state.storyAlbums, id);
    if (!album) return page("Story albums", "", empty("That album is not on this device."));
    var ids = album.storyIds || [];
    var bits = ids.map(function (storyId) {
      var story = storyRecord(storyId);
      return '<div class="search-row"><strong>' + R.esc(story ? String(story.text || "Story").slice(0, 100) : "That story is no longer on this device") + '</strong><button type="button" class="btn btn-quiet" data-action="album-drop-story" data-album="' + R.esc(id) + '" data-id="' + R.esc(storyId) + '">Remove</button></div>';
    }).join("");
    var options = myStories().filter(function (s) { return ids.indexOf(s.id) < 0; }).map(function (s) {
      return '<option value="' + R.esc(s.id) + '">' + R.esc(String(s.text || "Story").slice(0, 60)) + "</option>";
    }).join("");
    var form = options
      ? '<form class="row" data-form="album-add"><input type="hidden" name="album" value="' + R.esc(id) + '"><select name="story">' + options + '</select><button class="btn btn-primary" type="submit">Add</button></form>'
      : empty("No other stories of yours are available to add.");
    return page(album.name, "Stories you put in this album.",
      '<p class="meta"><a href="#/storyalbums">All albums</a></p>' + form + (bits || empty("This album is empty.")));
  }
  function seenHTML() {
    var ids = R.state.seenStories || [];
    var bits = ids.map(function (id) {
      var story = storyRecord(id);
      var text = story ? String(story.text || "Story").slice(0, 120) : "That story is no longer on this device";
      var who = story ? personName(story.authorId) : "";
      return '<article class="card"><p>' + R.esc(text) + '</p><p class="meta">' + R.esc(who) + "</p></article>";
    }).join("");
    return page("Stories you opened", "This is the list this browser keeps after you open a story. It does not store the time, and it is not a view count from anyone else.",
      bits || empty("Open a story and it will be listed here."));
  }
  function overlaysHTML() {
    var id = R.route().a;
    var options = myStories().map(function (s) {
      return '<option value="' + R.esc(s.id) + '"' + (s.id === id ? " selected" : "") + ">" + R.esc(String(s.text || "Story").slice(0, 60)) + "</option>";
    }).join("");
    var story = id ? storyRecord(id) : null;
    var lines = ((R.state.storyOverlays || {})[id] || []).map(function (line) {
      return '<div class="task-row"><span>' + R.esc(line.text) + '</span><button type="button" class="btn btn-quiet" data-action="overlay-drop" data-story="' + R.esc(id) + '" data-id="' + R.esc(line.id) + '">Remove</button></div>';
    }).join("");
    var link = id ? ((R.state.storyLinks || {})[id] || "") : "";
    var editor = id && story
      ? "<h3>Lines</h3>" + (lines || empty("No extra lines yet.")) +
        '<form data-form="overlay"><input type="hidden" name="story" value="' + R.esc(id) + '"><label>Line<input name="text" maxlength="80" required></label><button class="btn btn-primary" type="submit">Add line</button></form>' +
        '<form data-form="story-link"><input type="hidden" name="story" value="' + R.esc(id) + '"><label>Link<input name="url" maxlength="200" value="' + R.esc(link) + '" placeholder="https://"></label><button class="btn btn-primary" type="submit">Save link</button><button type="button" class="btn btn-quiet" data-action="story-link-clear" data-id="' + R.esc(id) + '">Clear link</button></form>'
      : empty("Choose one of your stories.");
    return page("Story text", "Extra lines and one link show on that story on this device. They are not sent to anyone else.",
      (options ? '<form class="row" data-form="overlay-pick"><label>Story<select name="story">' + options + '</select></label><button class="btn btn-quiet" type="submit">Open</button></form>' : empty("Add a story first.")) +
      editor);
  }

  function ideasHTML() {
    var q = (R.ui && R.ui.ideaQ) || "";
    var bits = (R.state.ideas || []).filter(function (idea) {
      if (!q) return true;
      return String(idea.text || "").toLowerCase().indexOf(q.toLowerCase()) >= 0;
    }).map(function (idea) {
      var boards = boardChoices("");
      var pin = boards
        ? '<form class="row" data-form="idea-note"><input type="hidden" name="idea" value="' + R.esc(idea.id) + '"><select name="board" aria-label="Board">' + boards + '</select><button class="btn btn-primary" type="submit">Make a note</button></form>'
        : '<button type="button" class="btn btn-primary" data-action="idea-note" data-id="' + R.esc(idea.id) + '">Make a note</button>';
      return '<article class="card"><p>' + R.esc(idea.text || "") + '</p><p class="meta">' + R.esc(R.ago(idea.at)) + "</p>" + pin + '<button type="button" class="btn btn-quiet" data-action="idea-drop" data-id="' + R.esc(idea.id) + '">Delete</button></article>';
    }).join("");
    return page("Ideas", "An idea is text you have not posted. Making a note writes it into this browser. If you pick a board, that note is also pinned there.",
      '<form data-form="idea"><label>Idea<textarea name="text" maxlength="280" required></textarea></label><button class="btn btn-primary" type="submit">Save idea</button></form>' +
      '<form class="row" data-form="idea-search"><input name="q" value="' + R.esc(q) + '" maxlength="60" aria-label="Search ideas" placeholder="Search ideas"><button class="btn btn-quiet" type="submit">Search</button></form>' +
      (bits || empty("No ideas yet.")));
  }
  function compareHTML() {
    var boards = R.state.boards || [];
    if (boards.length < 2) return page("Compare boards", "Create two boards and pin something on them.", empty("Two boards are needed."));
    var pair = R.state.comparePair || {};
    var options = boards.map(function (b) {
      return '<option value="' + R.esc(b.id) + '">' + R.esc(b.name) + "</option>";
    }).join("");
    function select(name, current) {
      return '<label>' + name + '<select name="' + (name === "First" ? "a" : "b") + '">' + boards.map(function (b) {
        return '<option value="' + R.esc(b.id) + '"' + (b.id === current ? " selected" : "") + ">" + R.esc(b.name) + "</option>";
      }).join("") + "</select></label>";
    }
    var left = R.findBoard(pair.a);
    var right = R.findBoard(pair.b);
    var body = "";
    if (left && right && left.id !== right.id) {
      var diff = Studio.comparePins(pinsFor(left.id), pinsFor(right.id));
      function col(title, pins) {
        var rows = pins.map(function (pin) { return "<p>" + R.esc(pinLabel(pin)) + "</p>"; }).join("");
        return "<div><h3>" + R.esc(title) + "</h3>" + (rows || empty("None.")) + "</div>";
      }
      body = '<div class="compare-grid">' + col("Only " + left.name, diff.onlyLeft) + col("On both", diff.both) + col("Only " + right.name, diff.onlyRight) + "</div>";
    }
    return page("Compare boards", "A pin matches when it points at the same clip or note. Counts are pins stored here.",
      '<form data-form="compare">' + select("First", pair.a || boards[0].id) + select("Second", pair.b || boards[1].id) + '<button class="btn btn-primary" type="submit">Compare</button></form>' + body);
  }
  function boardTagsHTML() {
    var boards = R.state.boards || [];
    if (!boards.length) return page("Board tags", "", empty("Create a board first."));
    var bits = boards.map(function (board) {
      var tags = ((R.state.boardTags || {})[board.id] || []).slice();
      var fromPins = tagsFromBoard(board.id).filter(function (tag) { return tags.indexOf(tag) < 0; });
      var tagBits = tags.map(function (tag) {
        return '<button type="button" class="btn btn-quiet" data-action="board-tag-drop" data-board="' + R.esc(board.id) + '" data-id="' + R.esc(tag) + '">#' + R.esc(tag) + "</button>";
      }).join(" ");
      var pinBits = fromPins.map(function (tag) {
        return '<button type="button" class="btn btn-quiet" data-action="board-tag-pin" data-board="' + R.esc(board.id) + '" data-id="' + R.esc(tag) + '">Add #' + R.esc(tag) + "</button>";
      }).join(" ");
      return '<article class="card"><h3><a href="#/boards/' + R.esc(board.id) + '">' + R.esc(board.name) + '</a></h3><div class="row">' + (tagBits || "<span>No tags yet.</span>") + '</div>' +
        (pinBits ? '<p class="meta">From pins</p><div class="row">' + pinBits + "</div>" : "") +
        '<form class="row" data-form="board-tag"><input type="hidden" name="board" value="' + R.esc(board.id) + '"><input name="tag" maxlength="24" aria-label="Tag for ' + R.esc(board.name) + '" placeholder="Tag"><button class="btn btn-primary" type="submit">Add tag</button></form></article>';
    }).join("");
    return page("Board tags", "A board tag is a label you add. Tags offered from pins are hashtags already written on those pins. Removing a tag does not change the pin.",
      bits);
  }
  function pinMarksHTML() {
    var filter = R.route().a;
    var bits = (R.state.pins || []).filter(function (pin) {
      var mark = (R.state.pinMarks || {})[pin.id] || "";
      if (!mark) return false;
      if (filter === "want" || filter === "have") return mark === filter;
      return true;
    }).map(function (pin) {
      var mark = (R.state.pinMarks || {})[pin.id] || "";
      var board = R.findBoard(pin.boardId);
      return '<div class="search-row"><strong>' + R.esc(pinLabel(pin)) + "</strong><span>" + (mark === "want" ? "Want" : "Have") + (board ? " · " + R.esc(board.name) : "") + '</span><button type="button" class="btn btn-quiet" data-action="pin-mark" data-id="' + R.esc(pin.id) + '">Change</button></div>';
    }).join("");
    return page("Pin marks", "Want and have are labels you set on a pin. They stay on this device and do not order a product.",
      '<div class="row"><a class="btn btn-quiet" href="#/pinmarks">All</a><a class="btn btn-quiet" href="#/pinmarks/want">Want</a><a class="btn btn-quiet" href="#/pinmarks/have">Have</a></div>' +
      (bits || empty("Mark a pin from the board. The button cycles through Want, Have, and no mark.")));
  }
  function layoutHTML() {
    var id = R.route().a;
    var board = id ? R.findBoard(id) : null;
    if (!board) {
      var links = (R.state.boards || []).map(function (item) {
        return chip("#/layout/" + R.esc(item.id), item.name, countLabel(pinsFor(item.id).length, "pin", "pins"));
      }).join("");
      return page("Pin order", "This list uses the same order as the board. Up and Down swap that order.",
        '<div class="studio-grid">' + (links || empty("Create a board first.")) + "</div>");
    }
    var pins = pinsFor(board.id);
    var bits = pins.map(function (pin) {
      var mark = (R.state.pinMarks || {})[pin.id] || "";
      return '<div class="search-row"><strong>' + R.esc(pinLabel(pin)) + "</strong><span>" + R.esc(mark === "want" ? "Want" : mark === "have" ? "Have" : "") + '</span><span class="row"><button type="button" class="btn btn-quiet" data-action="pin-up" data-id="' + R.esc(pin.id) + '">Up</button><button type="button" class="btn btn-quiet" data-action="pin-down" data-id="' + R.esc(pin.id) + '">Down</button><button type="button" class="btn btn-quiet" data-action="pin-mark" data-id="' + R.esc(pin.id) + '">Mark</button></span></div>';
    }).join("");
    return page(board.name, "The first row is the first pin on the board.",
      '<p class="meta"><a href="#/boards/' + R.esc(board.id) + '">Board</a> · <a href="#/btools/' + R.esc(board.id) + '">Board tools</a></p>' +
      (bits || empty("Nothing is pinned here yet.")));
  }
  function btoolsHTML() {
    var id = R.route().a;
    var board = id ? R.findBoard(id) : null;
    if (!board) {
      var links = (R.state.boards || []).map(function (item) { return chip("#/btools/" + R.esc(item.id), item.name, "Tools"); }).join("");
      return page("Board tools", "Open a board's tools.", '<div class="studio-grid">' + (links || empty("Create a board first.")) + "</div>");
    }
    return page(board.name, "Pin order, tags, and marks stay on this device. The checklist on the board is unchanged.",
      '<div class="studio-grid">' +
      chip("#/layout/" + R.esc(board.id), "Pin order", "Move pins") +
      chip("#/boardtags", "Board tags", "Labels") +
      chip("#/compare", "Compare", "Two boards") +
      chip("#/pinmarks", "Pin marks", "Want and have") +
      chip("#/ideas", "Ideas", "Text before a pin") +
      chip("#/boards/" + R.esc(board.id), "Board", "Back to pins") +
      "</div>");
  }

  function gtoolsHTML() {
    var id = R.route().a;
    if (!id) {
      var links = (R.state.groups || []).map(function (g) {
        return chip("#/gtools/" + R.esc(g.id), g.name, R.isMember(g.id) ? "You joined" : "Not a member");
      }).join("");
      return page("Group tools", "Roles, units, minutes, and welcome text stay on this device.",
        '<div class="studio-grid">' + (links || empty("No groups yet.")) + "</div>");
    }
    var group = R.findGroup(id);
    if (!group) return page("Group tools", "", empty("That group is not on Roses."));
    var events = (R.state.events || []).filter(function (ev) { return !ev.groupId || ev.groupId === id; });
    var rolls = events.map(function (ev) {
      return chip("#/roll/" + R.esc(ev.id), ev.name, "Roll");
    }).join("");
    return page(group.name, "A role is a label. It does not change what a person can open. Units are lists of members already stored for this group.",
      '<p class="meta"><a href="#/group/' + R.esc(id) + '">Group</a></p><div class="studio-grid">' +
      chip("#/roles/" + R.esc(id), "Roles", "Labels on members") +
      chip("#/units/" + R.esc(id), "Units", "Member lists") +
      chip("#/minutes/" + R.esc(id), "Minutes", "Notes you write") +
      chip("#/welcome/" + R.esc(id), "Welcome", "Text on the group page") +
      chip("#/files/" + R.esc(id), "Files", "Group files") +
      chip("#/digest", "Digest", "Seven days of notes") +
      "</div><h3>Roll</h3><div class=\"studio-grid\">" + (rolls || empty("Create an event, then open its roll.")) + "</div>");
  }
  function rolesHTML() {
    var id = R.route().a || "";
    var group = R.findGroup(id);
    if (!group) return page("Roles", "", empty("Open roles from a group."));
    var labels = (R.state.roles || {})[id] || {};
    var ids = memberIds(id);
    var bits = ids.map(function (person) {
      var label = labels[person] || "";
      return '<div class="search-row"><strong>' + R.esc(personName(person)) + "</strong><span>" + R.esc(label || "No role") + '</span><button type="button" class="btn btn-quiet" data-action="role-clear" data-group="' + R.esc(id) + '" data-id="' + R.esc(person) + '">Clear</button></div>';
    }).join("");
    var options = ids.map(function (person) {
      return '<option value="' + R.esc(person) + '">' + R.esc(personName(person)) + "</option>";
    }).join("");
    var form = options
      ? '<form data-form="role"><input type="hidden" name="group" value="' + R.esc(id) + '"><label>Member<select name="person">' + options + '</select></label><label>Role<input name="label" maxlength="24" placeholder="Host, Helper, Member"></label><button class="btn btn-primary" type="submit">Save role</button></form>'
      : empty("Join the group or add a member before setting a role.");
    return page(group.name + " roles", "Labels stay on this device.",
      '<p class="meta"><a href="#/gtools/' + R.esc(id) + '">Group tools</a></p>' + form + (bits || ""));
  }
  function unitsHTML() {
    var id = R.route().a || "";
    var group = R.findGroup(id);
    if (!group) return page("Units", "", empty("Open units from a group."));
    var units = (R.state.units || {})[id] || [];
    var ids = memberIds(id);
    var options = ids.map(function (person) {
      return '<option value="' + R.esc(person) + '">' + R.esc(personName(person)) + "</option>";
    }).join("");
    var bits = units.map(function (unit) {
      var people = (unit.memberIds || []).map(function (person) {
        return '<button type="button" class="btn btn-quiet" data-action="unit-remove" data-group="' + R.esc(id) + '" data-unit="' + R.esc(unit.id) + '" data-id="' + R.esc(person) + '">' + R.esc(personName(person)) + "</button>";
      }).join(" ");
      var add = options
        ? '<form class="row" data-form="unit-member"><input type="hidden" name="group" value="' + R.esc(id) + '"><input type="hidden" name="unit" value="' + R.esc(unit.id) + '"><select name="person">' + options + '</select><button class="btn btn-quiet" type="submit">Add</button></form>'
        : "";
      return '<article class="card"><h3>' + R.esc(unit.name) + '</h3><div class="row">' + (people || "<span>No members in this unit.</span>") + "</div>" + add + '<button type="button" class="btn btn-quiet" data-action="unit-delete" data-group="' + R.esc(id) + '" data-id="' + R.esc(unit.id) + '">Delete unit</button></article>';
    }).join("");
    return page(group.name + " units", "A unit is a list of members already stored for this group.",
      '<p class="meta"><a href="#/gtools/' + R.esc(id) + '">Group tools</a></p>' +
      '<form class="row" data-form="unit"><input type="hidden" name="group" value="' + R.esc(id) + '"><input name="name" maxlength="40" aria-label="Unit name" placeholder="Name"><button class="btn btn-primary" type="submit">New unit</button></form>' +
      (bits || empty("No units yet.")));
  }
  function minutesHTML() {
    var id = R.route().a || "";
    var group = R.findGroup(id);
    if (!group) return page("Minutes", "", empty("Open minutes from a group."));
    var notes = ((R.state.minutes || {})[id] || []).slice().sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
    var bits = notes.map(function (note) {
      return '<article class="card"><h3>' + R.esc(note.title) + '</h3><p>' + R.esc(note.text || "") + '</p><p class="meta">' + R.esc(R.ago(note.at)) + '</p><button type="button" class="btn btn-quiet" data-action="minute-drop" data-group="' + R.esc(id) + '" data-id="' + R.esc(note.id) + '">Delete</button></article>';
    }).join("");
    return page(group.name + " minutes", "Meeting notes you type. They are not posted to the group and they are not sent to members.",
      '<p class="meta"><a href="#/gtools/' + R.esc(id) + '">Group tools</a></p>' +
      '<form data-form="minute"><input type="hidden" name="group" value="' + R.esc(id) + '"><label>Title<input name="title" maxlength="80" required></label><label>Notes<textarea name="text" maxlength="4000"></textarea></label><button class="btn btn-primary" type="submit">Save minutes</button></form>' +
      '<button type="button" class="btn btn-quiet" data-action="minute-export" data-id="' + R.esc(id) + '">Download text</button>' +
      (bits || empty("No minutes yet.")));
  }
  function welcomeHTML() {
    var id = R.route().a || "";
    var group = R.findGroup(id);
    if (!group) return page("Welcome", "", empty("Open welcome from a group."));
    var text = (R.state.welcomes || {})[id] || "";
    return page(group.name + " welcome", "This text shows on the group page in this browser. It is not sent to members.",
      '<p class="meta"><a href="#/group/' + R.esc(id) + '">Group</a></p>' +
      '<form data-form="welcome"><input type="hidden" name="group" value="' + R.esc(id) + '"><label>Welcome<textarea name="text" maxlength="280">' + R.esc(text) + '</textarea></label><button class="btn btn-primary" type="submit">Save</button></form>');
  }
  function rollHTML() {
    var id = R.route().a || "";
    var ev = id ? R.findEvent(id) : null;
    if (!ev) {
      var links = (R.state.events || []).map(function (item) { return chip("#/roll/" + R.esc(item.id), item.name, "Roll"); }).join("");
      return page("Roll", "Check off people already stored for the event's group.", '<div class="studio-grid">' + (links || empty("Create an event first.")) + "</div>");
    }
    var ids = ev.groupId ? memberIds(ev.groupId) : (R.state.friendIds || []).slice();
    var marks = (R.state.rolls || {})[id] || {};
    var checked = 0;
    var bits = ids.map(function (person) {
      var on = !!marks[person];
      if (on) checked++;
      return '<div class="task-row"><button type="button" class="btn ' + (on ? "btn-primary" : "btn-quiet") + '" data-action="roll-toggle" data-event="' + R.esc(id) + '" data-id="' + R.esc(person) + '">' + (on ? "Here" : "Not checked") + "</button><span>" + R.esc(personName(person)) + "</span></div>";
    }).join("");
    var source = ev.groupId ? "members stored for the group" : "friends stored on this device";
    return page(ev.name, checked + " of " + ids.length + " checked. The list is " + source + ". Checking a name does not notify them.",
      '<p class="meta"><a href="#/groups/events">Events</a></p><button type="button" class="btn btn-quiet" data-action="roll-export" data-id="' + R.esc(id) + '">Download text</button>' +
      (bits || empty("There is nobody stored to check off yet.")));
  }

  function clipDraftsHTML() {
    var looks = builtInClips().map(function (clip) {
      return '<option value="' + R.esc(clip.id) + '">' + R.esc(clip.title) + "</option>";
    }).join("");
    var bits = (R.state.clipDrafts || []).map(function (draft) {
      return '<article class="card"><h3>' + R.esc(draft.title || "Clip") + "</h3><p>" + R.esc(draft.caption || "") + '</p><p class="meta">' + R.esc(R.ago(draft.at)) + '</p><div class="row"><button type="button" class="btn btn-primary" data-action="clipdraft-post" data-id="' + R.esc(draft.id) + '">Post</button><button type="button" class="btn btn-quiet" data-action="clipdraft-drop" data-id="' + R.esc(draft.id) + '">Delete</button></div></article>';
    }).join("");
    return page("Clip drafts", "Posting uses a look drawn in the page, with your title and caption, and saves that clip in this browser. To post a file from the device, use Post on Home.",
      '<form data-form="clipdraft"><label>Title<input name="title" maxlength="80" required></label><label>Caption<textarea name="caption" maxlength="300"></textarea></label><label>Alt text<input name="alt" maxlength="180"></label><label>Look<select name="clip">' + looks + '</select></label><button class="btn btn-primary" type="submit">Save draft</button></form>' +
      (bits || empty("No clip drafts yet.")));
  }
  function soundsHTML() {
    var groups = Studio.groupSounds(R.state.sounds);
    var bits = groups.map(function (group) {
      var rows = group.ids.map(function (id) {
        return '<div class="search-row"><a href="#/v/' + R.esc(id) + '"><strong>' + R.esc(clipName(id)) + '</strong></a><button type="button" class="btn btn-quiet" data-action="sound-clear" data-id="' + R.esc(id) + '">Clear</button></div>';
      }).join("");
      return "<h3>" + R.esc(group.label) + "</h3>" + rows;
    }).join("");
    var options = videoChoices("");
    var form = options
      ? '<form class="row" data-form="sound"><select name="video">' + options + '</select><input name="label" maxlength="40" aria-label="Sound name" placeholder="Sound name"><button class="btn btn-primary" type="submit">Save</button></form>'
      : empty("Post a clip first.");
    return page("Sounds", "A sound name is a label you type for a clip. Clips with the same name are grouped here. The label is not detected from the audio.",
      form + (bits || empty("No sound names yet.")));
  }
  function ratingsHTML() {
    var ratings = R.state.ratings || {};
    var ids = Object.keys(ratings).sort(function (a, b) { return (ratings[b] || 0) - (ratings[a] || 0); });
    var bits = ids.map(function (id) {
      return '<div class="search-row"><a href="#/v/' + R.esc(id) + '"><strong>' + R.esc(clipName(id)) + "</strong><span>" + ratings[id] + " of 5</span></a></div>";
    }).join("");
    var options = videoChoices("");
    var form = options
      ? '<form class="row" data-form="rating"><select name="video">' + options + '</select><label>Score<select name="score"><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option></select></label><button class="btn btn-primary" type="submit">Save</button></form>'
      : "";
    var high = Studio.ratedIds(ratings, 4).length;
    return page("Ratings", "Scores are the ones you set, from 1 to 5. They are not an average from other people.",
      form + '<button type="button" class="btn btn-quiet" data-action="rated-playlist">Put ' + high + ' clips scored 4 or 5 into a playlist</button>' +
      (bits || empty("No scores yet. Rate a clip from its menu.")));
  }
  function pairsHTML() {
    var bits = (R.state.videos || []).filter(function (v) {
      return v && (v.kind === "duet" || v.kind === "stitch" || v.duetOf || v.stitchOf);
    }).map(function (v) {
      var original = v.duetOf || v.stitchOf || "";
      var kind = v.kind === "stitch" || v.stitchOf ? "Stitch" : "Duet";
      return '<a class="search-row" href="#/v/' + R.esc(v.id) + '"><strong>' + R.esc(v.title || kind) + "</strong><span>" + kind + (original ? " · original " + R.esc(clipName(original)) : "") + "</span></a>";
    }).join("");
    return page("Duets and stitches", "Clips on this device that point at another clip.",
      bits || empty("Make a duet or a stitch and it will be listed here."));
  }
  function goalHTML() {
    var goal = R.state.settings.watchGoal || 0;
    var progress = Studio.goalProgress(R.state.history || [], Date.now(), goal);
    var hide = !!R.state.settings.hideFinished;
    var summary = goal
      ? progress.count + " distinct clips played today. " + (progress.met ? "The goal is met." : progress.left + " still to go.")
      : "Set a number and today is counted from clips this browser has played since local midnight.";
    return page("Watch goal", summary + " Playing the same clip again does not add a second count. Hide finished removes clips watched to the end from For You. Opening that clip directly still shows it.",
      '<form data-form="goal"><label>Clips today<input name="count" type="number" min="0" max="30" value="' + goal + '"></label><label class="check"><input type="checkbox" name="hide" value="1"' + (hide ? " checked" : "") + "> Hide finished clips on For You</label><button class=\"btn btn-primary\" type=\"submit\">Save</button></form>" +
      '<p class="meta"><a href="#/finished">Finished clips</a></p>');
  }
  function finishedHTML() {
    var ids = Studio.finishedIds(R.state.history || []);
    var bits = ids.map(function (id) {
      return '<a class="search-row" href="#/v/' + R.esc(id) + '"><strong>' + R.esc(clipName(id)) + "</strong><span>Watched to the end on this device</span></a>";
    }).join("");
    return page("Finished clips", "A clip is listed when watch history on this device reached the end. Removing it from history takes it off this list.",
      '<p class="meta"><a href="#/history">Watch history</a></p>' + (bits || empty("No clip has been watched to the end yet.")));
  }

  function preflightHTML() {
    var items = R.state.preflight || [];
    var open = items.filter(function (item) { return !item.done; }).length;
    var bits = items.map(function (item, index) {
      return '<div class="task-row"><button type="button" class="btn ' + (item.done ? "btn-primary" : "btn-quiet") + '" data-action="preflight-toggle" data-id="' + R.esc(item.id) + '">' + (item.done ? "Done" : "Open") + '</button><span>' + R.esc(item.text) + '</span><button type="button" class="btn btn-quiet" data-action="preflight-move" data-index="' + index + '" data-dir="-1">Up</button><button type="button" class="btn btn-quiet" data-action="preflight-drop" data-id="' + R.esc(item.id) + '">Remove</button></div>';
    }).join("");
    return page("Preflight", open + " open. These checks are the ones you add. Roses does not know whether a camera or microphone is ready until you go live.",
      '<form class="row" data-form="preflight"><input name="text" maxlength="80" aria-label="Check" placeholder="Check"><button class="btn btn-primary" type="submit">Add</button></form>' +
      (bits || empty("Add the checks you want before a live.")));
  }
  function scenesHTML() {
    var active = R.state.activeScene || "";
    var bits = (R.state.scenes || []).map(function (scene) {
      var on = scene.id === active;
      return '<article class="card"><h3>' + R.esc(scene.name) + (on ? " · on this screen" : "") + "</h3><p>" + R.esc(scene.note || "") + '</p><div class="row"><button type="button" class="btn btn-primary" data-action="scene-use" data-id="' + R.esc(scene.id) + '">' + (on ? "Showing" : "Show on my screen") + '</button><button type="button" class="btn btn-quiet" data-action="scene-drop" data-id="' + R.esc(scene.id) + '">Delete</button></div></article>';
    }).join("");
    return page("Scenes", "The scene you show is drawn on your live screen only. It is not sent to the room.",
      '<form data-form="scene"><label>Name<input name="name" maxlength="40" required></label><label>Note<input name="note" maxlength="120"></label><button class="btn btn-primary" type="submit">Add scene</button></form>' +
      '<button type="button" class="btn btn-quiet" data-action="scene-clear">Clear the scene on this screen</button>' +
      (bits || empty("No scenes yet.")));
  }
  function guestsHTML() {
    var guests = R.state.guests || [];
    var here = guests.filter(function (g) { return g.in; }).length;
    var bits = guests.map(function (guest) {
      return '<div class="task-row"><button type="button" class="btn ' + (guest.in ? "btn-primary" : "btn-quiet") + '" data-action="guest-toggle" data-id="' + R.esc(guest.id) + '">' + (guest.in ? "In" : "Not in") + "</button><span>" + R.esc(guest.name) + (guest.note ? " · " + R.esc(guest.note) : "") + '</span><button type="button" class="btn btn-quiet" data-action="guest-drop" data-id="' + R.esc(guest.id) + '">Remove</button></div>';
    }).join("");
    return page("Guest list", here + " of " + guests.length + " marked in. These are names you type. They are not the people connected to a room.",
      '<form data-form="guest"><label>Name<input name="name" maxlength="40" required></label><label>Note<input name="note" maxlength="80"></label><button class="btn btn-primary" type="submit">Add</button></form>' +
      '<button type="button" class="btn btn-quiet" data-action="guest-export">Download text</button>' +
      (bits || empty("No names yet.")));
  }
  function showHTML() {
    var segments = R.state.showSegments || [];
    var snap = Studio.showSnapshot(segments, R.state.showRun, Date.now());
    var clock = snap.done ? "Done" : (snap.name ? snap.name + " · " + (R.formatDuration ? R.formatDuration(snap.left * 1000) : snap.left + "s") : "Add a segment");
    var bits = segments.map(function (segment, index) {
      var on = !snap.done && snap.index === index;
      return '<div class="task-row"><span>' + (on ? "Now · " : "") + R.esc(segment.name) + " · " + segment.seconds + 's</span><button type="button" class="btn btn-quiet" data-action="segment-move" data-index="' + index + '" data-dir="-1">Up</button><button type="button" class="btn btn-quiet" data-action="segment-drop" data-id="' + R.esc(segment.id) + '">Remove</button></div>';
    }).join("");
    return page("Show clock", "The clock runs in this tab. Leaving the page does not keep counting unless you come back before the time is up, because the start time is saved here. It is not a broadcast timer for viewers.",
      '<p class="show-clock" id="show-clock">' + R.esc(clock) + "</p>" +
      '<div class="row"><button type="button" class="btn btn-primary" data-action="show-start">Start</button><button type="button" class="btn btn-quiet" data-action="show-pause">Pause</button><button type="button" class="btn btn-quiet" data-action="show-reset">Reset</button><button type="button" class="btn btn-quiet" data-action="show-export">Download text</button></div>' +
      '<form class="row" data-form="segment"><input name="name" maxlength="40" aria-label="Segment" placeholder="Segment"><input name="seconds" type="number" min="5" max="7200" value="60" aria-label="Seconds"><button class="btn btn-primary" type="submit">Add</button></form>' +
      (bits || empty("Add the segments for this show.")) +
      '<div class="studio-grid">' +
      chip("#/scenes", "Scenes", "On your screen") +
      chip("#/guests", "Guest list", "Names you type") +
      chip("#/lines", "Saved lines", "Send into an open room") +
      chip("#/preflight", "Preflight", "Checks you add") +
      chip("#/endcard", "End card", "On your screen") +
      chip("#/marks", "On-air marks", "Times you note") +
      "</div>");
  }
  function linesHTML() {
    var bits = (R.state.canned || []).map(function (line, index) {
      return '<article class="card"><p>' + R.esc(line.text) + '</p><div class="row"><button type="button" class="btn btn-primary" data-action="line-send" data-id="' + R.esc(line.id) + '">Send if a room is open</button><button type="button" class="btn btn-quiet" data-action="line-move" data-index="' + index + '" data-dir="-1">Up</button><button type="button" class="btn btn-quiet" data-action="line-drop" data-id="' + R.esc(line.id) + '">Delete</button></div></article>';
    }).join("");
    return page("Saved lines", "Sending uses the chat of a room that is already open on this screen. If no room is open, the line stays here and is not sent.",
      '<form class="row" data-form="line"><input name="text" maxlength="180" aria-label="Line" placeholder="Line"><button class="btn btn-primary" type="submit">Save line</button></form>' +
      (bits || empty("No saved lines yet.")));
  }
  function logHTML() {
    var picked = R.route().a;
    if (picked) {
      var transcript = findBy(R.state.transcripts || [], picked);
      if (!transcript) return page("Saved chat", "", empty("That transcript is not on this device."));
      var stats = Studio.chatStats(transcript.lines || []);
      var people = stats.people.map(function (person) {
        return "<p>" + R.esc(person.name) + " · " + person.count + (person.count === 1 ? " line" : " lines") + "</p>";
      }).join("");
      var lines = (transcript.lines || []).map(function (line) {
        return '<p><strong>' + R.esc(line.name || "Someone") + "</strong> " + R.esc(line.text || "") + "</p>";
      }).join("");
      var marks = (transcript.marks || []).map(function (mark) {
        return "<p>" + R.esc(mark.text || "") + "</p>";
      }).join("");
      return page(transcript.title || "Live", stats.lines + " lines saved from this broadcast. Names are whatever that room sent. They are not verified accounts.",
        '<p class="meta"><a href="#/log">All saved chats</a></p>' +
        (transcript.endCard ? '<p class="hint">End card · ' + R.esc(transcript.endCard) + "</p>" : "") +
        "<h3>Who spoke</h3>" + (people || empty("No names were stored.")) +
        "<h3>Lines</h3>" + (lines || empty("No lines were stored.")) +
        (marks ? "<h3>Marks</h3>" + marks : ""));
    }
    var q = (R.ui && R.ui.logQ) || "";
    var hits = q ? Studio.searchTranscripts(R.state.transcripts || [], q).slice(0, 80) : [];
    var bits = hits.map(function (hit) {
      return '<article class="card"><p>' + R.esc(hit.text) + '</p><p class="meta">' + R.esc((hit.name ? hit.name + " · " : "") + (hit.title || "Live")) + "</p></article>";
    }).join("");
    var saved = R.state.transcripts || [];
    var index = saved.map(function (item) {
      var stats = Studio.chatStats(item.lines || []);
      return '<a class="search-row" href="#/log/' + R.esc(item.id) + '"><strong>' + R.esc(item.title || "Live") + "</strong><span>" + stats.lines + " lines · " + stats.people.length + " names</span></a>";
    }).join("");
    return page("Saved chat", saved.length + " transcripts saved when a live ended on this device. Search reads those lines. It does not ask the network.",
      '<form class="row" data-form="log-search"><input name="q" value="' + R.esc(q) + '" maxlength="80" aria-label="Search saved chat" placeholder="Search"><button class="btn btn-primary" type="submit">Search</button></form>' +
      index +
      (q ? (bits || empty("No saved line contains that.")) : ""));
  }
  function endcardHTML() {
    return page("End card", "This text shows on your live screen. When the room ends, it is stored with the chat transcript on this device. It is not sent as a chat line.",
      '<form data-form="endcard"><label>End card<textarea name="text" maxlength="180">' + R.esc(R.state.endCard || "") + '</textarea></label><button class="btn btn-primary" type="submit">Save</button></form>');
  }
  function marksHTML() {
    var bits = (R.state.liveMarks || []).slice().sort(function (a, b) { return (b.at || 0) - (a.at || 0); }).map(function (mark) {
      var when = typeof mark.offset === "number" && R.formatDuration ? R.formatDuration(mark.offset) : R.ago(mark.at);
      return '<article class="card"><p>' + R.esc(mark.text) + '</p><p class="meta">' + R.esc((mark.title || "Live") + " · " + when) + '</p><button type="button" class="btn btn-quiet" data-action="mark-drop" data-id="' + R.esc(mark.id) + '">Delete</button></article>';
    }).join("");
    return page("On-air marks", "A mark is a note you write, with the time on this device. Marks made during a live are copied onto that live's saved transcript when it ends.",
      '<form class="row" data-form="mark"><input name="text" maxlength="140" aria-label="Mark" placeholder="Mark"><button class="btn btn-primary" type="submit">Add mark</button></form>' +
      (bits || empty("No marks yet.")));
  }
  function reviewHTML() {
    var report = Studio.reviewCounts(R.state, Date.now());
    function block(title, items, label) {
      var rows = (items || []).slice(0, 8).map(function (item) { return "<p>" + R.esc(label(item)) + "</p>"; }).join("");
      return "<h3>" + title + " · " + (items ? items.length : 0) + "</h3>" + (rows || empty("None in the last seven days."));
    }
    var body = "<p>From " + R.esc(R.formatWhen(report.start)) + " until now, using times stored on this device.</p>" +
      block("Notes", report.notes, function (p) { return String(p.text || "Note").slice(0, 100); }) +
      block("Replies", report.replies, function (p) { return String(p.text || "Reply").slice(0, 100); }) +
      block("Group notes", report.groupNotes, function (p) { return String(p.text || "Note").slice(0, 100); }) +
      block("Clips", report.clips, function (v) { return v.title || "Clip"; }) +
      block("Stories", report.stories, function (s) { return String(s.text || "Story").slice(0, 80); }) +
      block("Pins", report.pins, function (p) { return pinLabel(p); }) +
      block("Events", report.events, function (ev) { return ev.name || "Event"; }) +
      block("Lives that ended here", report.lives, function (item) { return item.title || "Live"; }) +
      "<h3>Messages saved · " + report.messages + "</h3><p class=\"meta\">Lines saved in this browser during the week. They were not delivered to another device.</p>" +
      block("Reminders that fired", report.reminders, function (item) { return postSnippet(item.postId); }) +
      '<button type="button" class="btn btn-quiet" data-action="review-export">Download text</button>';
    return page("This week", "Every number is a count of items stored here. Nothing is added to fill a gap.", body);
  }
  function sliceHTML() {
    return page("Studio file", "The file is the studio lists from this browser: drafts, phrases, roles, clip labels, the show clock, your @username, the username cooldown timestamp, and the rest of this page. Importing adds items that are not already here. It does not post them, and it does not replace your notes, clips, or messages.",
      '<button type="button" class="btn btn-primary" data-action="slice-export">Download studio file</button>' +
      '<form data-form="slice-import"><label>Paste a studio file<textarea name="text" maxlength="500000"></textarea></label><button class="btn btn-primary" type="submit">Add from file</button></form>');
  }

  function huntHTML() {
    var q = (R.ui && R.ui.huntQ) || "";
    var hits = Studio.studioHits(R.state, q);
    var bits = hits.map(function (hit) {
      return '<a class="search-row" href="' + R.esc(hit.href) + '"><strong>' + R.esc(hit.title) + "</strong><span>" + R.esc(hit.kind + (hit.text ? " · " + hit.text : "")) + "</span></a>";
    }).join("");
    return page("Studio search", "This searches thread drafts, ideas, clip drafts, saved lines, guests, daily notes, preflight checks, and minutes stored here. It does not search the network.",
      '<form class="row" data-form="hunt"><input name="q" value="' + R.esc(q) + '" maxlength="60" aria-label="Search studio" placeholder="Search"><button class="btn btn-primary" type="submit">Search</button></form>' +
      (q ? (bits || empty("Nothing stored here matches.")) : empty("Type a word.")));
  }
  function journalHTML() {
    var today = Studio.dayKey(Date.now());
    var current = findByDay(today);
    var bits = (R.state.journal || []).slice().sort(function (a, b) { return String(b.day).localeCompare(String(a.day)); }).map(function (entry) {
      return '<article class="card"><h3>' + R.esc(entry.day) + '</h3><p>' + R.esc(entry.text || "") + '</p><button type="button" class="btn btn-quiet" data-action="journal-drop" data-id="' + R.esc(entry.id) + '">Delete</button></article>';
    }).join("");
    return page("Daily notes", "One note per day, stored on this device. Saving the same day replaces that day's note. It is not posted.",
      '<form data-form="journal"><label>Day<input name="day" type="date" value="' + R.esc(today) + '" required></label><label>Note<textarea name="text" maxlength="2000">' + R.esc(current ? current.text || "" : "") + '</textarea></label><button class="btn btn-primary" type="submit">Save this day</button></form>' +
      (bits || empty("No daily notes yet.")));
  }
  function findByDay(day) {
    var list = R.state.journal || [];
    var i;
    for (i = 0; i < list.length; i++) if (list[i].day === day) return list[i];
    return null;
  }
  function announcementsHTML() {
    var groups = (R.state.groups || []).filter(function (g) { return R.isMember(g.id); });
    var options = groups.map(function (g) {
      return '<option value="' + R.esc(g.id) + '">' + R.esc(g.name) + "</option>";
    }).join("");
    var posts = (R.state.posts || []).filter(function (p) { return p && p.announcement && !p.replyTo; }).slice().sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
    var bits = posts.map(function (p) {
      var group = p.groupId ? R.findGroup(p.groupId) : null;
      return '<a class="search-row" href="#/p/' + R.esc(p.id) + '"><strong>' + R.esc(String(p.text || "").slice(0, 140)) + "</strong><span>" + R.esc((group ? group.name + " · " : "") + R.ago(p.createdAt)) + "</span></a>";
    }).join("");
    var form = options
      ? '<form data-form="announcement"><label>Group<select name="group">' + options + '</select></label><label>Announcement<textarea name="text" maxlength="1000" required></textarea></label><label class="check"><input type="checkbox" name="share" value="1"> Also show on your feed</label><button class="btn btn-primary" type="submit">Post in the group</button></form>'
      : empty("Join a group before posting an announcement.");
    return page("Announcements", "These are group notes already marked Announcement on this device. Posting writes another one here. It is not sent to members' other devices.",
      form + (bits || empty("No announcements yet.")));
  }
  function photosHTML() {
    var posts = (R.state.posts || []).filter(function (p) {
      return p && !p.replyTo && (p.mediaId || (p.album && p.album.length));
    }).slice().sort(function (a, b) { return (b.createdAt || 0) - (a.createdAt || 0); });
    var bits = posts.map(function (p) {
      var kind = p.mediaType === "video" ? "Video" : "Photo";
      if (p.album && p.album.length > 1) kind = p.album.length + " files";
      return '<a class="search-row" href="#/p/' + R.esc(p.id) + '"><strong>' + R.esc(String(p.text || "Note").slice(0, 120)) + "</strong><span>" + kind + (p.alt ? " · alt saved" : "") + " · " + R.esc(R.ago(p.createdAt)) + "</span></a>";
    }).join("");
    return page("Photo notes", "Notes on this device that have a photo or video attached. The count is this list.",
      bits || empty("Add a photo or video to a note and it will be listed here."));
  }
  function attendanceHTML() {
    var events = R.state.events || [];
    var bits = events.map(function (ev) {
      var people = ev.groupId ? memberIds(ev.groupId) : (R.state.friendIds || []);
      var summary = Studio.rollSummary((R.state.rolls || {})[ev.id], people);
      return '<a class="search-row" href="#/roll/' + R.esc(ev.id) + '"><strong>' + R.esc(ev.name) + "</strong><span>" + summary.here + " of " + summary.total + " checked</span></a>";
    }).join("");
    return page("Attendance", "Checked names are the roll you kept for each event. People who are not stored here are not counted.",
      bits || empty("Create an event to keep a roll."));
  }
  function circleHTML() {
    function rows(ids, emptyText) {
      var bits = (ids || []).map(function (id) {
        var person = R.profile(id);
        if (!person && id !== "me") return '<div class="search-row"><strong>Saved member</strong><span>' + R.esc(id) + "</span></div>";
        var who = person || { name: "You", handle: "" };
        return '<a class="search-row" href="' + (R.personHref ? R.esc(R.personHref(who)) : "#/u/" + R.esc(id)) + '"><strong>' + R.esc(who.name || "Creator") + "</strong><span>@" + R.esc(who.handle || "") + "</span></a>";
      }).join("");
      return bits || empty(emptyText);
    }
    var follows = R.state.follows || [];
    var friends = R.state.friendIds || [];
    var close = R.state.closeFriends || [];
    return page("People on this device", "Follows, friends, and close friends are the lists stored in this browser. Downloading writes a text file here. It is not a contact sync.",
      '<button type="button" class="btn btn-quiet" data-action="circle-export">Download text</button>' +
      "<h3>Following · " + follows.length + "</h3>" + rows(follows, "You are not following anyone here.") +
      "<h3>Friends · " + friends.length + "</h3>" + rows(friends, "No friends are stored here.") +
      "<h3>Close friends · " + close.length + "</h3>" + rows(close, "No close friends are stored here."));
  }
  function watchesHTML() {
    var bits = (R.state.watches || []).map(function (watch) {
      return '<div class="search-row"><strong>' + R.esc(watch.word) + '</strong><span>From ' + R.esc(R.formatWhen(watch.since)) + '</span><button type="button" class="btn btn-quiet" data-action="watch-drop" data-id="' + R.esc(watch.id) + '">Remove</button></div>';
    }).join("");
    return page("Word watch", "While this tab is open, a note stored here after you add the word is written to Inbox when it contains that word. Your own notes are skipped. This does not watch anyone else's device.",
      '<form class="row" data-form="watch"><input name="word" maxlength="40" aria-label="Word" placeholder="Word"><button class="btn btn-primary" type="submit">Watch</button></form>' +
      (bits || empty("No words yet.")));
  }

  function myView(route) {
    if (!R || !route) return null;
    ensureState();
    var name = route.name;
    if (name === "studio") return studioHTML();
    if (name === "threads") return threadsHTML();
    if (name === "reminders") return remindersHTML();
    if (name === "phrases") return phrasesHTML();
    if (name === "mentions") return mentionsHTML();
    if (name === "said") return saidHTML();
    if (name === "quiet") return quietHTML();
    if (name === "revisions") return revisionsHTML();
    if (name === "notelog") return notelogHTML();
    if (name === "checks") return checksHTML();
    if (name === "storyqueue") return storyQueueHTML();
    if (name === "storyalbums") return albumsHTML();
    if (name === "seen") return seenHTML();
    if (name === "overlays") return overlaysHTML();
    if (name === "ideas") return ideasHTML();
    if (name === "compare") return compareHTML();
    if (name === "boardtags") return boardTagsHTML();
    if (name === "pinmarks") return pinMarksHTML();
    if (name === "layout") return layoutHTML();
    if (name === "btools") return btoolsHTML();
    if (name === "gtools") return gtoolsHTML();
    if (name === "roles") return rolesHTML();
    if (name === "units") return unitsHTML();
    if (name === "minutes") return minutesHTML();
    if (name === "welcome") return welcomeHTML();
    if (name === "roll") return rollHTML();
    if (name === "clipdrafts") return clipDraftsHTML();
    if (name === "sounds") return soundsHTML();
    if (name === "ratings") return ratingsHTML();
    if (name === "pairs") return pairsHTML();
    if (name === "goal") return goalHTML();
    if (name === "finished") return finishedHTML();
    if (name === "preflight") return preflightHTML();
    if (name === "scenes") return scenesHTML();
    if (name === "guests") return guestsHTML();
    if (name === "show") return showHTML();
    if (name === "lines") return linesHTML();
    if (name === "log") return logHTML();
    if (name === "endcard") return endcardHTML();
    if (name === "marks") return marksHTML();
    if (name === "review") return reviewHTML();
    if (name === "slice") return sliceHTML();
    if (name === "hunt") return huntHTML();
    if (name === "journal") return journalHTML();
    if (name === "announcements") return announcementsHTML();
    if (name === "photos") return photosHTML();
    if (name === "attendance") return attendanceHTML();
    if (name === "circle") return circleHTML();
    if (name === "watches") return watchesHTML();
    return null;
  }

  function attr(ctx, name) {
    if (!ctx || !ctx.btn || !ctx.btn.getAttribute) return "";
    return ctx.btn.getAttribute(name) || "";
  }
  function checksOf(postId) {
    R.state.noteChecks[postId] = R.state.noteChecks[postId] || [];
    return R.state.noteChecks[postId];
  }
  function unitsOf(groupId) {
    R.state.units[groupId] = R.state.units[groupId] || [];
    return R.state.units[groupId];
  }
  function minutesOf(groupId) {
    R.state.minutes[groupId] = R.state.minutes[groupId] || [];
    return R.state.minutes[groupId];
  }

  function myAction(ctx) {
    if (!R || !ctx || !ctx.action) return null;
    ensureState();
    var name = ctx.action;
    var id = attr(ctx, "data-id");
    if (name === "thread-delete") {
      R.state.threadDrafts = (R.state.threadDrafts || []).filter(function (draft) { return draft.id !== id; });
      refresh();
      if (R.route().a === id) go("#/threads");
      return true;
    }
    if (name === "thread-rename") {
      var draft = findBy(R.state.threadDrafts, id);
      if (!draft || !R.openModal) return true;
      R.openModal(R.modalWrap("Rename thread", '<form data-form="thread-rename"><input type="hidden" name="draft" value="' + R.esc(id) + '"><label>Name<input name="name" maxlength="60" value="' + R.esc(draft.name || "") + '" required></label><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "thread-post") {
      var item = findBy(R.state.threadDrafts, id);
      if (!item || !(item.parts || []).length) { R.toast("Add a part before posting."); return true; }
      var posts = Studio.buildThreadPosts(item.parts, Date.now(), R.uid, R.parseTags);
      var i;
      for (i = posts.length - 1; i >= 0; i--) R.state.posts.unshift(posts[i]);
      R.state.threadDrafts = R.state.threadDrafts.filter(function (row) { return row.id !== id; });
      R.save();
      R.toast("Thread posted on this device");
      go("#/feed");
      return true;
    }
    if (name === "part-move" || name === "part-drop") {
      var holder = findBy(R.state.threadDrafts, id);
      if (!holder) return true;
      var index = parseInt(attr(ctx, "data-index"), 10);
      if (name === "part-drop") holder.parts.splice(index, 1);
      else holder.parts = Studio.moveItem(holder.parts, index, parseInt(attr(ctx, "data-dir"), 10) || 0);
      refresh();
      return true;
    }
    if (name === "part-edit") {
      var source = findBy(R.state.threadDrafts, id);
      var partIndex = parseInt(attr(ctx, "data-index"), 10);
      if (!source || !source.parts || !source.parts[partIndex] || !R.openModal) return true;
      R.openModal(R.modalWrap("Edit part", '<form data-form="part-edit"><input type="hidden" name="draft" value="' + R.esc(id) + '"><input type="hidden" name="index" value="' + partIndex + '"><label>Part<textarea name="text" maxlength="500" required>' + R.esc(source.parts[partIndex]) + '</textarea></label><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "split-thread") {
      var post = R.postById(id);
      if (!post || post.authorId !== "me") { R.toast("Split a note you wrote."); return true; }
      var parts = Studio.splitParts(post.text);
      if (!parts.length) { R.toast("That note has no text to split."); return true; }
      var made = { id: R.uid("td"), name: "Split note", parts: parts, at: Date.now() };
      R.state.threadDrafts.unshift(made);
      R.save();
      R.toast("Saved as a thread draft on this device");
      if (R.closeModal) R.closeModal();
      go("#/threads/" + made.id);
      return true;
    }
    if (name === "remind-drop") {
      R.state.noteReminders = (R.state.noteReminders || []).filter(function (item) { return item.id !== id; });
      refresh();
      return true;
    }
    if (name === "remind-ask") {
      if (!R.openModal) return true;
      var choices = noteChoices(id);
      if (!choices) { R.toast("Write a note first."); return true; }
      R.openModal(R.modalWrap("Reminder", '<form data-form="remind"><p class="hint">Inbox gets the reminder while this tab is open.</p><label>Note<select name="post">' + choices + '</select></label><label>Minutes<input name="minutes" type="number" min="1" max="10080" value="30"></label><button class="btn btn-primary" type="submit">Set reminder</button></form>'));
      return true;
    }
    if (name === "phrase-toggle") {
      (R.state.phrases || []).forEach(function (item) { if (item.id === id) item.off = !item.off; });
      refresh();
      return true;
    }
    if (name === "phrase-drop") {
      R.state.phrases = (R.state.phrases || []).filter(function (item) { return item.id !== id; });
      refresh();
      return true;
    }
    if (name === "export-notes") {
      downloadText("roses-notes.txt", Studio.noteExport(R.state.posts, "me"));
      R.toast("Notes file downloaded");
      return true;
    }
    if (name === "note-check-toggle" || name === "note-check-drop") {
      var postId = attr(ctx, "data-post");
      var list = checksOf(postId);
      if (name === "note-check-drop") R.state.noteChecks[postId] = list.filter(function (item) { return item.id !== id; });
      else list.forEach(function (item) { if (item.id === id) item.done = !item.done; });
      refresh();
      return true;
    }
    if (name === "story-draft-move") {
      var at = parseInt(attr(ctx, "data-index"), 10);
      R.state.storyDrafts = Studio.moveItem(R.state.storyDrafts, at, parseInt(attr(ctx, "data-dir"), 10) || 0);
      refresh();
      return true;
    }
    if (name === "story-schedule-drop") {
      R.state.storySchedule = (R.state.storySchedule || []).filter(function (item) { return item.id !== id; });
      refresh();
      return true;
    }
    if (name === "album-delete") {
      R.state.storyAlbums = (R.state.storyAlbums || []).filter(function (album) { return album.id !== id; });
      refresh();
      if (R.route().a === id) go("#/storyalbums");
      return true;
    }
    if (name === "album-drop-story") {
      var album = findBy(R.state.storyAlbums, attr(ctx, "data-album"));
      if (album) album.storyIds = (album.storyIds || []).filter(function (storyId) { return storyId !== id; });
      refresh();
      return true;
    }
    if (name === "overlay-drop") {
      var storyId = attr(ctx, "data-story");
      R.state.storyOverlays[storyId] = ((R.state.storyOverlays || {})[storyId] || []).filter(function (line) { return line.id !== id; });
      refresh();
      return true;
    }
    if (name === "story-link-clear") {
      delete R.state.storyLinks[id];
      refresh();
      return true;
    }
    if (name === "idea-drop") {
      R.state.ideas = (R.state.ideas || []).filter(function (idea) { return idea.id !== id; });
      refresh();
      return true;
    }
    if (name === "idea-note") {
      publishIdea(id, "");
      return true;
    }
    if (name === "board-tag-drop" || name === "board-tag-pin") {
      var boardId = attr(ctx, "data-board");
      var tags = ((R.state.boardTags || {})[boardId] || []).slice();
      var tag = String(id || "").toLowerCase();
      if (name === "board-tag-drop") tags = tags.filter(function (item) { return item !== tag; });
      else if (tag && tags.indexOf(tag) < 0) tags.push(tag);
      R.state.boardTags[boardId] = tags;
      refresh();
      return true;
    }
    if (name === "pin-mark") {
      var current = (R.state.pinMarks || {})[id] || "";
      var next = Studio.pinMarkCycle(current);
      if (next) R.state.pinMarks[id] = next;
      else delete R.state.pinMarks[id];
      refresh();
      return true;
    }
    if (name === "role-clear") {
      var groupId = attr(ctx, "data-group");
      var bag = (R.state.roles || {})[groupId] || {};
      delete bag[id];
      R.state.roles[groupId] = bag;
      refresh();
      return true;
    }
    if (name === "unit-remove") {
      var unit = findBy(unitsOf(attr(ctx, "data-group")), attr(ctx, "data-unit"));
      if (unit) unit.memberIds = (unit.memberIds || []).filter(function (person) { return person !== id; });
      refresh();
      return true;
    }
    if (name === "unit-delete") {
      var gid = attr(ctx, "data-group");
      R.state.units[gid] = unitsOf(gid).filter(function (unit) { return unit.id !== id; });
      refresh();
      return true;
    }
    if (name === "minute-drop") {
      var mg = attr(ctx, "data-group");
      R.state.minutes[mg] = minutesOf(mg).filter(function (note) { return note.id !== id; });
      refresh();
      return true;
    }
    if (name === "minute-export") {
      var group = R.findGroup(id);
      var notes = minutesOf(id);
      var lines = [(group ? group.name : "Group") + " minutes", ""];
      notes.forEach(function (note) {
        lines.push(note.title || "Minutes");
        lines.push(note.text || "");
        lines.push("");
      });
      downloadText("roses-minutes.txt", lines.join("\n"));
      R.toast("Minutes downloaded");
      return true;
    }
    if (name === "roll-toggle") {
      var eventId = attr(ctx, "data-event");
      R.state.rolls[eventId] = R.state.rolls[eventId] || {};
      R.state.rolls[eventId][id] = !R.state.rolls[eventId][id];
      refresh();
      return true;
    }
    if (name === "roll-export") {
      var ev = R.findEvent(id);
      var people = ev && ev.groupId ? memberIds(ev.groupId) : ((R.state.friendIds || []).slice());
      var marks = (R.state.rolls || {})[id] || {};
      var text = [(ev ? ev.name : "Roll"), ""].concat(people.map(function (person) {
        return (marks[person] ? "Here" : "Not checked") + " · " + personName(person);
      })).join("\n");
      downloadText("roses-roll.txt", text);
      R.toast("Roll downloaded");
      return true;
    }
    if (name === "clipdraft-drop") {
      R.state.clipDrafts = (R.state.clipDrafts || []).filter(function (draft) { return draft.id !== id; });
      refresh();
      return true;
    }
    if (name === "clipdraft-post") {
      postClipDraft(id);
      return true;
    }
    if (name === "clipdraft-from") {
      var video = R.videoById(id);
      if (!video) return true;
      R.state.clipDrafts.unshift({
        id: R.uid("cd"),
        title: video.title || "Clip",
        caption: video.caption || "",
        alt: video.alt || "",
        clip: video.clip || "beats",
        at: Date.now()
      });
      R.save();
      R.toast("Caption saved as a clip draft");
      if (R.closeModal) R.closeModal();
      go("#/clipdrafts");
      return true;
    }
    if (name === "sound-clear") {
      delete R.state.sounds[id];
      refresh();
      return true;
    }
    if (name === "sound-ask" || name === "rate-ask" || name === "speed-ask") {
      openClipForm(name, id);
      return true;
    }
    if (name === "vtt-download") {
      var clip = R.videoById(id);
      var linesFor = ((R.state.clipLines || {})[id] || []);
      if (!linesFor.length) { R.toast("Add a transcript line on this clip first."); return true; }
      downloadText((clip && clip.title ? clip.title : "clip") + ".vtt", Studio.vttDocument(linesFor, clip && clip.duration), "text/vtt");
      R.toast("Captions file downloaded");
      return true;
    }
    if (name === "rated-playlist") {
      var ids = Studio.ratedIds(R.state.ratings, 4).filter(function (vid) { return !!R.videoById(vid); });
      var playlist = null;
      (R.state.playlists || []).forEach(function (pl) { if (pl.name === "Clips I rated") playlist = pl; });
      if (!playlist) {
        playlist = { id: R.uid("pl"), name: "Clips I rated", videoIds: ids, createdAt: Date.now() };
        R.state.playlists.unshift(playlist);
      } else playlist.videoIds = ids;
      R.save();
      R.toast(ids.length ? "Playlist updated on this device" : "No clips scored 4 or 5 yet");
      go("#/playlists");
      return true;
    }
    if (name === "preflight-toggle") {
      (R.state.preflight || []).forEach(function (item) { if (item.id === id) item.done = !item.done; });
      refresh();
      return true;
    }
    if (name === "preflight-drop") {
      R.state.preflight = (R.state.preflight || []).filter(function (item) { return item.id !== id; });
      refresh();
      return true;
    }
    if (name === "preflight-move") {
      R.state.preflight = Studio.moveItem(R.state.preflight, parseInt(attr(ctx, "data-index"), 10), parseInt(attr(ctx, "data-dir"), 10) || 0);
      refresh();
      return true;
    }
    if (name === "scene-use") {
      R.state.activeScene = id;
      refresh();
      R.toast("Scene shows on your screen only");
      return true;
    }
    if (name === "scene-clear") {
      R.state.activeScene = "";
      refresh();
      return true;
    }
    if (name === "scene-drop") {
      R.state.scenes = (R.state.scenes || []).filter(function (scene) { return scene.id !== id; });
      if (R.state.activeScene === id) R.state.activeScene = "";
      refresh();
      return true;
    }
    if (name === "guest-toggle") {
      (R.state.guests || []).forEach(function (guest) { if (guest.id === id) guest.in = !guest.in; });
      refresh();
      return true;
    }
    if (name === "guest-drop") {
      R.state.guests = (R.state.guests || []).filter(function (guest) { return guest.id !== id; });
      refresh();
      return true;
    }
    if (name === "guest-export") {
      var guestText = (R.state.guests || []).map(function (guest) {
        return (guest.in ? "In" : "Not in") + " · " + guest.name + (guest.note ? " · " + guest.note : "");
      }).join("\n");
      downloadText("roses-guests.txt", guestText || "No names yet.");
      R.toast("Guest list downloaded");
      return true;
    }
    if (name === "segment-drop") {
      R.state.showSegments = (R.state.showSegments || []).filter(function (segment) { return segment.id !== id; });
      refresh();
      return true;
    }
    if (name === "segment-move") {
      R.state.showSegments = Studio.moveItem(R.state.showSegments, parseInt(attr(ctx, "data-index"), 10), parseInt(attr(ctx, "data-dir"), 10) || 0);
      refresh();
      return true;
    }
    if (name === "show-start") {
      if (!(R.state.showSegments || []).length) { R.toast("Add a segment first."); return true; }
      R.state.showRun = Studio.resumeRun(R.state.showSegments, R.state.showRun, Date.now());
      refresh();
      return true;
    }
    if (name === "show-pause") {
      R.state.showRun = Studio.pauseRun(R.state.showSegments, R.state.showRun, Date.now());
      refresh();
      return true;
    }
    if (name === "show-reset") {
      R.state.showRun = Studio.resetRun(R.state.showSegments);
      refresh();
      return true;
    }
    if (name === "line-drop") {
      R.state.canned = (R.state.canned || []).filter(function (line) { return line.id !== id; });
      refresh();
      return true;
    }
    if (name === "line-move") {
      R.state.canned = Studio.moveItem(R.state.canned, parseInt(attr(ctx, "data-index"), 10), parseInt(attr(ctx, "data-dir"), 10) || 0);
      refresh();
      return true;
    }
    if (name === "line-send") {
      sendLine(id);
      return true;
    }
    if (name === "mark-drop") {
      R.state.liveMarks = (R.state.liveMarks || []).filter(function (mark) { return mark.id !== id; });
      refresh();
      return true;
    }
    if (name === "mark-ask") {
      if (!R.openModal) return true;
      R.openModal(R.modalWrap("On-air mark", '<form data-form="mark"><p class="hint">Saved on this device with the current time.</p><label>Mark<input name="text" maxlength="140" required></label><button class="btn btn-primary" type="submit">Add mark</button></form>'));
      return true;
    }
    if (name === "review-export") {
      downloadText("roses-week.txt", reviewText(Studio.reviewCounts(R.state, Date.now())));
      R.toast("Week file downloaded");
      return true;
    }
    if (name === "slice-export") {
      downloadText("roses-studio.json", JSON.stringify(Studio.slicePack(R.state), null, 2), "application/json");
      R.toast("Studio file downloaded");
      return true;
    }
    if (name === "journal-drop") {
      R.state.journal = (R.state.journal || []).filter(function (entry) { return entry.id !== id; });
      refresh();
      return true;
    }
    if (name === "watch-drop") {
      R.state.watches = (R.state.watches || []).filter(function (watch) { return watch.id !== id; });
      refresh();
      return true;
    }
    if (name === "circle-export") {
      downloadText("roses-people.txt", circleText());
      R.toast("People file downloaded");
      return true;
    }
    if (name === "thread-export") {
      var draft = findBy(R.state.threadDrafts, id);
      if (!draft) return true;
      var body = [draft.name || "Thread", ""].concat(draft.parts || []).join("\n\n");
      downloadText("roses-thread.txt", body);
      R.toast("Thread draft downloaded");
      return true;
    }
    if (name === "show-export") {
      var text = (R.state.showSegments || []).map(function (segment, index) {
        return (index + 1) + ". " + segment.name + " · " + segment.seconds + "s";
      }).join("\n");
      downloadText("roses-show.txt", text || "No segments.");
      R.toast("Show clock downloaded");
      return true;
    }
    return null;
  }

  function publishIdea(id, boardId) {
    var idea = findBy(R.state.ideas, id);
    if (!idea || !String(idea.text || "").trim()) { R.toast("That idea is empty."); return; }
    var post = {
      id: R.uid("p"),
      authorId: "me",
      kind: "note",
      text: String(idea.text).trim().slice(0, 500),
      tags: R.parseTags ? R.parseTags(idea.text) : [],
      audience: "all",
      replyMode: "all",
      createdAt: Date.now()
    };
    R.state.posts.unshift(post);
    if (boardId && R.findBoard(boardId)) {
      R.state.pins = R.state.pins || [];
      R.state.pins.unshift({
        id: R.uid("pin"),
        boardId: boardId,
        kind: "post",
        refId: post.id,
        note: "",
        order: Date.now(),
        createdAt: Date.now(),
        sectionId: ""
      });
    }
    R.state.ideas = R.state.ideas.filter(function (item) { return item.id !== id; });
    R.save();
    R.toast(boardId ? "Note posted and pinned on this device" : "Note posted on this device");
    go("#/p/" + post.id);
  }
  function postClipDraft(id) {
    var draft = findBy(R.state.clipDrafts, id);
    if (!draft) return;
    var look = draft.clip || "beats";
    var known = false;
    builtInClips().forEach(function (clip) { if (clip.id === look) known = true; });
    if (!known) look = "beats";
    R.state.videos.unshift({
      id: R.uid("v"),
      authorId: "me",
      kind: "clip",
      title: String(draft.title || "Clip").slice(0, 80),
      caption: String(draft.caption || "").slice(0, 300),
      alt: String(draft.alt || "").slice(0, 180),
      clip: look,
      mediaId: "",
      mediaType: "",
      createdAt: Date.now(),
      duration: 12,
      tags: R.parseTags ? R.parseTags(draft.caption || "") : []
    });
    R.state.clipDrafts = R.state.clipDrafts.filter(function (item) { return item.id !== id; });
    R.save();
    R.toast("Clip posted on this device");
    go("#/home");
  }
  function openClipForm(kind, id) {
    if (!R.openModal || !R.videoById(id)) return;
    if (kind === "sound-ask") {
      var current = (R.state.sounds || {})[id] || "";
      R.openModal(R.modalWrap("Sound name", '<form data-form="sound"><input type="hidden" name="video" value="' + R.esc(id) + '"><p class="hint">A label you type. It is not read from the audio.</p><label>Name<input name="label" maxlength="40" value="' + R.esc(current) + '"></label><button class="btn btn-primary" type="submit">Save</button></form>'));
    } else if (kind === "rate-ask") {
      var score = (R.state.ratings || {})[id] || 3;
      R.openModal(R.modalWrap("Rating", '<form data-form="rating"><input type="hidden" name="video" value="' + R.esc(id) + '"><label>Score<select name="score">' + [1, 2, 3, 4, 5].map(function (n) {
        return '<option' + (n === score ? " selected" : "") + ">" + n + "</option>";
      }).join("") + '</select></label><button class="btn btn-primary" type="submit">Save</button></form>'));
    } else {
      var speed = (R.state.clipSpeeds || {})[id] || 1;
      R.openModal(R.modalWrap("Saved speed", '<form data-form="speed"><input type="hidden" name="video" value="' + R.esc(id) + '"><p class="hint">This sets playback speed for clips on this device and remembers it for this clip.</p><label>Speed<select name="rate"><option value="1"' + (speed === 1 ? " selected" : "") + '>1×</option><option value="1.5"' + (speed === 1.5 ? " selected" : "") + '>1.5×</option><option value="2"' + (speed === 2 ? " selected" : "") + '>2×</option></select></label><button class="btn btn-primary" type="submit">Use this speed</button></form>'));
    }
  }
  function sendLine(id) {
    var line = findBy(R.state.canned, id);
    if (!line || !String(line.text || "").trim()) return;
    var session = R.live || R.watch;
    if (!session) { R.toast("No room is open. The line stays on this device."); return; }
    var me = R.getMe ? R.getMe() : { name: "Creator" };
    var item = { id: R.uid("chat"), name: me.name || "Creator", text: String(line.text).slice(0, 180), at: Date.now(), from: "me" };
    var ok = R.pushChat ? R.pushChat(item) : false;
    if (ok === false) return;
    if (root.RosesLiveNet && root.RosesLiveNet.sendChat) root.RosesLiveNet.sendChat(item);
    R.toast(root.RosesLiveNet && root.RosesLiveNet.sendChat ? "Sent into the open room" : "Added to the open room on this screen");
  }
  function addMark(text) {
    var words = String(text || "").trim().slice(0, 140);
    if (!words) { R.toast("Write the mark."); return false; }
    var live = R.live;
    var offset = live && live.startedAt ? Date.now() - live.startedAt : 0;
    R.state.liveMarks.unshift({
      id: R.uid("mark"),
      text: words,
      at: Date.now(),
      offset: offset,
      title: live && live.title ? live.title : ""
    });
    if (R.state.liveMarks.length > 200) R.state.liveMarks.length = 200;
    R.save();
    R.toast("Mark saved on this device");
    return true;
  }
  function circleText() {
    function lines(title, ids) {
      var out = [title];
      (ids || []).forEach(function (id) {
        var person = R.profile(id);
        out.push(person ? (person.name || id) + " @" + (person.handle || "") : id);
      });
      if (!(ids || []).length) out.push("None");
      out.push("");
      return out;
    }
    return ["People stored on this device", ""].concat(
      lines("Following", R.state.follows || []),
      lines("Friends", R.state.friendIds || []),
      lines("Close friends", R.state.closeFriends || [])
    ).join("\n");
  }
  function reviewText(report) {
    function lines(title, items, label) {
      var out = [title + ": " + items.length];
      items.forEach(function (item) { out.push("- " + label(item)); });
      out.push("");
      return out;
    }
    return ["Roses this week on this device", ""].concat(
      lines("Notes", report.notes, function (p) { return p.text || ""; }),
      lines("Replies", report.replies, function (p) { return p.text || ""; }),
      lines("Group notes", report.groupNotes, function (p) { return p.text || ""; }),
      lines("Clips", report.clips, function (v) { return v.title || "Clip"; }),
      lines("Stories", report.stories, function (s) { return s.text || ""; }),
      ["Messages saved: " + report.messages, ""]
    ).join("\n");
  }

  function myForm(ctx) {
    if (!R || !ctx) return null;
    ensureState();
    var kind = ctx.kind;
    var data = ctx.data || {};
    if (kind === "thread-create") {
      var name = String(data.name || "").trim().slice(0, 60) || "Thread";
      var draft = { id: R.uid("td"), name: name, parts: [], at: Date.now() };
      R.state.threadDrafts.unshift(draft);
      R.save();
      go("#/threads/" + draft.id);
      return true;
    }
    if (kind === "thread-rename") {
      var named = findBy(R.state.threadDrafts, data.draft);
      if (!named) return true;
      named.name = String(data.name || "").trim().slice(0, 60) || "Thread";
      if (R.closeModal) R.closeModal();
      refresh();
      return true;
    }
    if (kind === "part-add" || kind === "part-edit") {
      var holder = findBy(R.state.threadDrafts, data.draft);
      if (!holder) return true;
      var text = String(data.text || "").trim().slice(0, 500);
      if (!text) { R.toast("Write the part."); return true; }
      holder.parts = holder.parts || [];
      if (kind === "part-edit") {
        var index = parseInt(data.index, 10);
        if (holder.parts[index] != null) holder.parts[index] = text;
      } else if (holder.parts.length >= 12) {
        R.toast("A thread draft holds 12 parts.");
        return true;
      } else holder.parts.push(text);
      if (R.closeModal) R.closeModal();
      refresh();
      return true;
    }
    if (kind === "remind") {
      var minutes = parseInt(data.minutes, 10);
      if (!data.post || !R.postById(data.post)) { R.toast("Choose a note."); return true; }
      if (isNaN(minutes) || minutes < 1) minutes = 1;
      if (minutes > 10080) minutes = 10080;
      R.state.noteReminders.unshift({ id: R.uid("rem"), postId: data.post, at: Date.now() + minutes * 60000, fired: false });
      if (R.closeModal) R.closeModal();
      R.save();
      R.toast("Reminder set on this device");
      if (R.route().name === "reminders") refresh();
      return true;
    }
    if (kind === "phrase") {
      var added = Studio.phraseAdd(R.state.phrases, data.text, R.uid);
      R.state.phrases = added.phrases;
      if (added.error) { R.toast(added.error); return true; }
      R.save();
      R.toast("Phrase will hide matching notes and clips");
      refresh();
      return true;
    }
    if (kind === "quiet") {
      R.state.quiet = {
        on: data.on === "1" || data.on === "on" || data.on === "true",
        start: Studio.hourClamp(data.start, 22),
        end: Studio.hourClamp(data.end, 7)
      };
      R.save();
      R.toast(R.state.quiet.on ? "Quiet hours are on for this device" : "Quiet hours are off");
      refresh();
      return true;
    }
    if (kind === "note-check") {
      var itemText = String(data.text || "").trim().slice(0, 120);
      if (!itemText || !data.post) { R.toast("Write the item."); return true; }
      checksOf(data.post).push({ id: R.uid("ck"), text: itemText, done: false });
      refresh();
      return true;
    }
    if (kind === "story-when") {
      var draftId = data.draft;
      if (!findBy(R.state.storyDrafts, draftId)) { R.toast("That draft is gone."); return true; }
      var wait = parseInt(data.minutes, 10);
      if (isNaN(wait) || wait < 1) wait = 1;
      if (wait > 1440) wait = 1440;
      R.state.storySchedule.unshift({ id: R.uid("ss"), draftId: draftId, at: Date.now() + wait * 60000 });
      R.save();
      R.toast("Story will be added while this tab is open");
      refresh();
      return true;
    }
    if (kind === "album") {
      var albumName = String(data.name || "").trim().slice(0, 40);
      if (!albumName) { R.toast("Name the album."); return true; }
      var album = { id: R.uid("al"), name: albumName, storyIds: [] };
      R.state.storyAlbums.unshift(album);
      R.save();
      go("#/storyalbums/" + album.id);
      return true;
    }
    if (kind === "album-add") {
      var target = findBy(R.state.storyAlbums, data.album);
      if (!target || !data.story) return true;
      target.storyIds = target.storyIds || [];
      if (target.storyIds.indexOf(data.story) < 0) target.storyIds.push(data.story);
      refresh();
      return true;
    }
    if (kind === "overlay-pick") {
      if (data.story) go("#/overlays/" + data.story);
      return true;
    }
    if (kind === "overlay") {
      var line = String(data.text || "").trim().slice(0, 80);
      if (!line || !data.story) { R.toast("Write the line."); return true; }
      R.state.storyOverlays[data.story] = R.state.storyOverlays[data.story] || [];
      if (R.state.storyOverlays[data.story].length >= 8) { R.toast("Eight lines is the limit for one story."); return true; }
      R.state.storyOverlays[data.story].push({ id: R.uid("ov"), text: line });
      refresh();
      return true;
    }
    if (kind === "story-link") {
      var url = Studio.safeUrl(data.url);
      if (data.url && !url) { R.toast("Use an http or https link."); return true; }
      if (url) R.state.storyLinks[data.story] = url;
      else delete R.state.storyLinks[data.story];
      refresh();
      return true;
    }
    if (kind === "idea") {
      var ideaText = String(data.text || "").trim().slice(0, 280);
      if (!ideaText) { R.toast("Write the idea."); return true; }
      R.state.ideas.unshift({ id: R.uid("idea"), text: ideaText, at: Date.now() });
      refresh();
      return true;
    }
    if (kind === "idea-search") {
      R.ui.ideaQ = String(data.q || "").trim().slice(0, 60);
      refresh();
      return true;
    }
    if (kind === "idea-note") {
      publishIdea(data.idea, data.board || "");
      return true;
    }
    if (kind === "compare") {
      if (!data.a || !data.b || data.a === data.b) { R.toast("Choose two different boards."); return true; }
      R.state.comparePair = { a: data.a, b: data.b };
      refresh();
      return true;
    }
    if (kind === "board-tag") {
      var tag = String(data.tag || "").toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 24);
      if (!tag || !data.board) { R.toast("Use letters or numbers."); return true; }
      var bag = ((R.state.boardTags || {})[data.board] || []).slice();
      if (bag.indexOf(tag) < 0) bag.push(tag);
      R.state.boardTags[data.board] = bag;
      refresh();
      return true;
    }
    if (kind === "role") {
      var label = String(data.label || "").trim().slice(0, 24);
      if (!label || !data.person || !data.group) { R.toast("Write a role."); return true; }
      R.state.roles[data.group] = R.state.roles[data.group] || {};
      R.state.roles[data.group][data.person] = label;
      refresh();
      return true;
    }
    if (kind === "unit") {
      var unitName = String(data.name || "").trim().slice(0, 40);
      if (!unitName || !data.group) { R.toast("Name the unit."); return true; }
      unitsOf(data.group).unshift({ id: R.uid("unit"), name: unitName, memberIds: [] });
      refresh();
      return true;
    }
    if (kind === "unit-member") {
      var unitRow = findBy(unitsOf(data.group), data.unit);
      if (!unitRow || !data.person) return true;
      unitRow.memberIds = unitRow.memberIds || [];
      if (memberIds(data.group).indexOf(data.person) < 0) { R.toast("That person is not stored in this group."); return true; }
      if (unitRow.memberIds.indexOf(data.person) < 0) unitRow.memberIds.push(data.person);
      refresh();
      return true;
    }
    if (kind === "minute") {
      var title = String(data.title || "").trim().slice(0, 80);
      if (!title || !data.group) { R.toast("Add a title."); return true; }
      minutesOf(data.group).unshift({ id: R.uid("min"), title: title, text: String(data.text || "").slice(0, 4000), at: Date.now() });
      refresh();
      return true;
    }
    if (kind === "welcome") {
      var welcome = String(data.text || "").trim().slice(0, 280);
      if (welcome) R.state.welcomes[data.group] = welcome;
      else delete R.state.welcomes[data.group];
      R.save();
      R.toast("Welcome text saved on this device");
      go("#/group/" + data.group);
      return true;
    }
    if (kind === "clipdraft") {
      var titleText = String(data.title || "").trim().slice(0, 80);
      if (!titleText) { R.toast("Add a title."); return true; }
      R.state.clipDrafts.unshift({
        id: R.uid("cd"),
        title: titleText,
        caption: String(data.caption || "").trim().slice(0, 300),
        alt: String(data.alt || "").trim().slice(0, 180),
        clip: data.clip || "beats",
        at: Date.now()
      });
      refresh();
      return true;
    }
    if (kind === "sound") {
      var sound = String(data.label || "").trim().slice(0, 40);
      if (!data.video) return true;
      if (sound) R.state.sounds[data.video] = sound;
      else delete R.state.sounds[data.video];
      if (R.closeModal) R.closeModal();
      R.save();
      R.toast(sound ? "Sound name saved on this device" : "Sound name cleared");
      if (R.route().name === "sounds") refresh();
      return true;
    }
    if (kind === "rating") {
      var score = parseInt(data.score, 10);
      if (!data.video || score < 1 || score > 5) { R.toast("Choose a score from 1 to 5."); return true; }
      R.state.ratings[data.video] = score;
      if (R.closeModal) R.closeModal();
      R.save();
      R.toast("Rating saved on this device");
      if (R.route().name === "ratings") refresh();
      return true;
    }
    if (kind === "speed") {
      var rate = Studio.speedValue(data.rate);
      if (data.video) R.state.clipSpeeds[data.video] = rate;
      if (R.state.settings) R.state.settings.rate = rate;
      if (R.closeModal) R.closeModal();
      R.save();
      R.toast("Playback speed is " + rate + "× on this device");
      if (R.fillView) R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "goal") {
      var count = parseInt(data.count, 10);
      R.state.settings.watchGoal = !isNaN(count) && count >= 1 && count <= 30 ? count : 0;
      R.state.settings.hideFinished = data.hide === "1" || data.hide === "on" || data.hide === "true";
      R.save();
      R.toast("Watch goal saved on this device");
      refresh();
      return true;
    }
    if (kind === "preflight") {
      var check = String(data.text || "").trim().slice(0, 80);
      if (!check) { R.toast("Write the check."); return true; }
      R.state.preflight.push({ id: R.uid("pf"), text: check, done: false });
      refresh();
      return true;
    }
    if (kind === "scene") {
      var sceneName = String(data.name || "").trim().slice(0, 40);
      if (!sceneName) { R.toast("Name the scene."); return true; }
      R.state.scenes.unshift({ id: R.uid("sc"), name: sceneName, note: String(data.note || "").trim().slice(0, 120) });
      refresh();
      return true;
    }
    if (kind === "guest") {
      var guestName = String(data.name || "").trim().slice(0, 40);
      if (!guestName) { R.toast("Write a name."); return true; }
      R.state.guests.push({ id: R.uid("gu"), name: guestName, note: String(data.note || "").trim().slice(0, 80), in: false });
      refresh();
      return true;
    }
    if (kind === "segment") {
      var segName = String(data.name || "").trim().slice(0, 40);
      var seconds = parseInt(data.seconds, 10);
      if (!segName) { R.toast("Name the segment."); return true; }
      if (isNaN(seconds) || seconds < 5) seconds = 5;
      if (seconds > 7200) seconds = 7200;
      R.state.showSegments.push({ id: R.uid("seg"), name: segName, seconds: seconds });
      refresh();
      return true;
    }
    if (kind === "line") {
      var lineText = String(data.text || "").trim().slice(0, 180);
      if (!lineText) { R.toast("Write the line."); return true; }
      R.state.canned.push({ id: R.uid("line"), text: lineText });
      refresh();
      return true;
    }
    if (kind === "log-search") {
      R.ui.logQ = String(data.q || "").trim().slice(0, 80);
      refresh();
      return true;
    }
    if (kind === "endcard") {
      R.state.endCard = String(data.text || "").trim().slice(0, 180);
      R.save();
      R.toast(R.state.endCard ? "End card saved on this screen" : "End card cleared");
      refresh();
      return true;
    }
    if (kind === "mark") {
      if (addMark(data.text) && R.closeModal) R.closeModal();
      if (R.route().name === "marks") refresh();
      return true;
    }
    if (kind === "hunt") {
      R.ui.huntQ = String(data.q || "").trim().slice(0, 60);
      refresh();
      return true;
    }
    if (kind === "journal") {
      var day = String(data.day || "").trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) day = Studio.dayKey(Date.now());
      var text = String(data.text || "").trim().slice(0, 2000);
      var existing = null;
      (R.state.journal || []).forEach(function (entry) { if (entry.day === day) existing = entry; });
      if (!text) {
        if (existing) R.state.journal = R.state.journal.filter(function (entry) { return entry.id !== existing.id; });
        refresh();
        return true;
      }
      if (existing) existing.text = text;
      else R.state.journal.unshift({ id: R.uid("day"), day: day, text: text, at: Date.now() });
      refresh();
      R.toast("Daily note saved on this device");
      return true;
    }
    if (kind === "announcement") {
      var words = String(data.text || "").trim().slice(0, 1000);
      var group = R.findGroup(data.group);
      if (!words || !group) { R.toast("Write the announcement."); return true; }
      if (!R.isMember(group.id)) { R.toast("Join the group before posting."); return true; }
      R.state.posts.unshift({
        id: R.uid("p"),
        authorId: "me",
        groupId: group.id,
        shareToFeed: data.share === "1",
        kind: "note",
        text: words,
        tags: R.parseTags ? R.parseTags(words) : [],
        announcement: true,
        createdAt: Date.now()
      });
      R.save();
      R.toast("Announcement posted on this device");
      go("#/group/" + group.id);
      return true;
    }
    if (kind === "watch") {
      var word = String(data.word || "").trim().replace(/\s+/g, " ").slice(0, 40);
      if (!word) { R.toast("Write a word."); return true; }
      var low = word.toLowerCase();
      var dup = (R.state.watches || []).some(function (watch) { return String(watch.word || "").toLowerCase() === low; });
      if (dup) { R.toast("That word is already watched."); return true; }
      R.state.watches.unshift({ id: R.uid("w"), word: word, since: Date.now() });
      refresh();
      R.toast("Word watch saved on this device");
      return true;
    }
    if (kind === "slice-import") {
      var applied = Studio.applySlice(R.state, data.text || "");
      if (applied.error) { R.toast(applied.error); return true; }
      var patch = applied.patch;
      Object.keys(patch).forEach(function (key) {
        if (key === "studio") return;
        R.state[key] = patch[key];
      });
      if (patch.username && R.state.profiles && R.state.profiles.me && patch.username.handle) {
        R.state.profiles.me.handle = patch.username.handle;
      }
      ensureState();
      R.save();
      R.toast("Studio lists added on this device");
      refresh();
      return true;
    }
    return null;
  }

  function injectMenus(ctx) {
    if (!R || !ctx || typeof document === "undefined" || !document.querySelector) return;
    var row = document.querySelector("#modal-root .row");
    if (!row || !ctx.btn) return;
    var id = ctx.btn.getAttribute("data-id") || "";
    if (!id) return;
    if (ctx.action === "note-tools") {
      var post = R.postById(id);
      var extra = '<a class="btn btn-quiet" href="#/checks/' + R.esc(id) + '">Checklist</a><button type="button" class="btn btn-quiet" data-action="remind-ask" data-id="' + R.esc(id) + '">Reminder</button>';
      if (post && post.authorId === "me") {
        extra += '<a class="btn btn-quiet" href="#/revisions/' + R.esc(id) + '">Revisions</a><button type="button" class="btn btn-quiet" data-action="split-thread" data-id="' + R.esc(id) + '">Split into thread</button>';
      }
      row.insertAdjacentHTML("beforeend", extra);
    }
    if (ctx.action === "clip-more") {
      var speed = (R.state.clipSpeeds || {})[id];
      row.insertAdjacentHTML("beforeend",
        '<button type="button" class="btn btn-quiet" data-action="sound-ask" data-id="' + R.esc(id) + '">Sound name</button>' +
        '<button type="button" class="btn btn-quiet" data-action="rate-ask" data-id="' + R.esc(id) + '">Rate</button>' +
        '<button type="button" class="btn btn-quiet" data-action="speed-ask" data-id="' + R.esc(id) + '">Speed' + (speed ? " " + speed + "×" : "") + "</button>" +
        '<button type="button" class="btn btn-quiet" data-action="vtt-download" data-id="' + R.esc(id) + '">Captions file</button>' +
        '<button type="button" class="btn btn-quiet" data-action="clipdraft-from" data-id="' + R.esc(id) + '">Caption draft</button>');
    }
  }

  function activeScene() {
    return findBy(R.state.scenes || [], R.state.activeScene || "");
  }
  function paintClock(now) {
    if (!R || typeof document === "undefined" || !document.getElementById) return;
    var el = document.getElementById("show-clock");
    if (!el) return;
    var snap = Studio.showSnapshot(R.state.showSegments || [], R.state.showRun, now);
    var text = snap.done || !snap.name ? (snap.done && (R.state.showSegments || []).length ? "Done" : el.textContent) : snap.name + " · " + (R.formatDuration ? R.formatDuration(Math.max(0, Math.round(snap.left)) * 1000) : Math.ceil(snap.left) + "s");
    if (snap.name || snap.done) el.textContent = snap.done ? "Done" : text;
    if (snap.done && R.state.showRun && R.state.showRun.running) {
      R.state.showRun = { running: false, index: (R.state.showSegments || []).length, startedAt: 0, left: 0 };
      R.save();
    }
  }
  Studio.tick = function (now) {
    if (!R) return { reminders: 0, stories: 0 };
    ensureState();
    var fired = Studio.fireReminders(R.state.noteReminders, now);
    var storiesDue = Studio.dueStories(R.state.storySchedule, R.state.storyDrafts, now);
    var watched = Studio.watchHits(R.state.watches, R.state.posts, R.state.watchSeen);
    var scheduleChanged = storiesDue.due.length || storiesDue.keep.length !== (R.state.storySchedule || []).length;
    if (!fired.due.length && !scheduleChanged && !watched.hits.length) {
      return { reminders: 0, stories: 0, watches: 0 };
    }
    if (fired.due.length) {
      R.state.noteReminders = fired.reminders;
      fired.due.forEach(function (item) {
        var post = R.postById(item.postId);
        var snippet = post ? String(post.text || "Note").slice(0, 80) : "A note";
        R.state.notices.unshift({
          id: R.uid("n"),
          text: "Reminder · " + snippet,
          at: now,
          href: post ? "#/p/" + post.id : "#/reminders",
          read: false
        });
      });
      R.toast(fired.due.length === 1 ? "Reminder saved to Inbox on this device" : fired.due.length + " reminders saved to Inbox on this device");
    }
    if (storiesDue.due.length || storiesDue.keep.length !== (R.state.storySchedule || []).length) {
      storiesDue.due.forEach(function (item) {
        var draft = item.draft;
        R.state.stories.unshift({
          id: R.uid("s"),
          authorId: "me",
          text: draft.text || "",
          bg: draft.bg || "crimson",
          prompt: draft.prompt || "",
          createdAt: now
        });
        R.state.storyDrafts = (R.state.storyDrafts || []).filter(function (row) { return row.id !== draft.id; });
      });
      R.state.storySchedule = storiesDue.keep;
      if (storiesDue.due.length) R.toast(storiesDue.due.length === 1 ? "A scheduled story was added on this device" : storiesDue.due.length + " scheduled stories were added on this device");
    }
    if (watched.hits.length) {
      R.state.watchSeen = watched.seen;
      watched.hits.forEach(function (hit) {
        R.state.notices.unshift({
          id: R.uid("n"),
          text: "Word watch · " + hit.watch.word + " · " + String(hit.post.text || "Note").slice(0, 80),
          at: now,
          href: "#/p/" + hit.post.id,
          read: false
        });
      });
      R.toast(watched.hits.length === 1 ? "A word watch was saved to Inbox" : watched.hits.length + " word watches were saved to Inbox");
    }
    R.save();
    var routeName = R.route().name;
    if (routeName === "inbox" || routeName === "reminders" || routeName === "storyqueue" || routeName === "feed") {
      if (R.fillView) R.fillView({ keepScroll: true });
    }
    return { reminders: fired.due.length, stories: storiesDue.due.length, watches: watched.hits.length };
  };
  function startTimers() {
    if (Studio._started) return;
    Studio._started = true;
    function every(ms, fn) {
      var id = setInterval(fn, ms);
      if (id && id.unref) id.unref();
      timers.push(id);
    }
    every(1000, function () { paintClock(Date.now()); });
    every(15000, function () { Studio.tick(Date.now()); });
  }
  Studio.stop = function () {
    timers.forEach(function (id) { clearInterval(id); });
    timers = [];
    Studio._started = false;
  };
  function ensureStudioLink() {
    if (typeof document === "undefined" || !document.querySelector || !document.createElement) return;
    var foot = document.querySelector(".side-foot");
    if (!foot || foot.querySelector("[data-studio-link]")) return;
    var link = document.createElement("a");
    link.className = "quiet-link";
    link.href = "#/studio";
    link.setAttribute("data-studio-link", "1");
    link.textContent = "Studio";
    var library = foot.querySelector('a[href="#/library"]');
    if (library && library.parentNode === foot) foot.insertBefore(link, library);
    else foot.appendChild(link);
  }
  function forward(name) {
    return function (arg) { return call(name, arg); };
  }

  root.RosesExpand = {
    attach: function (api) {
      if (prev.attach) prev.attach(api);
      R = api;
      ensureState();
    },
    afterBoot: function () {
      if (prev.afterBoot) prev.afterBoot();
      ensureStudioLink();
      startTimers();
    },
    view: function (route) {
      var mine = myView(route);
      if (typeof mine === "string") return mine;
      return call("view", route);
    },
    action: function (ctx) {
      var mine = myAction(ctx);
      if (mine === true) return true;
      var result = call("action", ctx);
      injectMenus(ctx);
      return result;
    },
    form: function (ctx) {
      var mine = myForm(ctx);
      if (mine === true) return true;
      return call("form", ctx);
    },
    postExtra: function (p) {
      var base = call("postExtra", p) || "";
      if (!R || !p) return base;
      var extra = "";
      var progress = Studio.checklistProgress((R.state.noteChecks || {})[p.id]);
      if (progress.total) extra += '<p class="meta">Checklist ' + progress.done + "/" + progress.total + " on this device</p>";
      var pending = (R.state.noteReminders || []).filter(function (item) { return item.postId === p.id && !item.fired; })[0];
      if (pending) extra += '<p class="meta">Reminder ' + R.esc(R.formatWhen(pending.at)) + " · this device, while the tab is open</p>";
      return extra + base;
    },
    postButtons: forward("postButtons"),
    hideThread: forward("hideThread"),
    videoButtons: forward("videoButtons"),
    feedChrome: forward("feedChrome"),
    libraryExtra: function () {
      var base = call("libraryExtra") || "";
      return base + '<p class="meta"><a href="#/studio">Studio</a> keeps drafts, phrases, boards, groups, clips, and live tools on this device.</p>';
    },
    nowExtra: function () {
      var base = call("nowExtra") || "";
      if (!R) return base;
      var waiting = (R.state.noteReminders || []).filter(function (item) { return item && !item.fired; }).length;
      var openChecks = (R.state.preflight || []).filter(function (item) { return item && !item.done; }).length;
      return base + '<a class="now-card" href="#/studio"><strong>Studio</strong><span>' + waiting + " reminders waiting · " + openChecks + " preflight checks open</span></a>";
    },
    profileHead: forward("profileHead"),
    profileBody: forward("profileBody"),
    profileTabLinks: forward("profileTabLinks"),
    profileActions: forward("profileActions"),
    groupTop: function (g) {
      var base = call("groupTop", g) || "";
      if (!R || !g) return base;
      var welcome = (R.state.welcomes || {})[g.id] || "";
      return base + '<div class="row"><a class="btn btn-quiet" href="#/gtools/' + R.esc(g.id) + '">Group tools</a></div>' +
        (welcome ? '<p class="hint">' + R.esc(welcome) + '</p><p class="meta">Welcome text saved on this device.</p>' : "");
    },
    keepGroupPost: function (ctx) {
      var prior = call("keepGroupPost", ctx);
      if (prior === false) return false;
      if (!R || !ctx || !ctx.post) return prior !== false;
      if (Studio.phraseHit(ctx.post.text, R.state.phrases || [])) return false;
      return true;
    },
    boardChrome: function (board) {
      var base = call("boardChrome", board) || "";
      if (!R || !board) return base;
      var tags = ((R.state.boardTags || {})[board.id] || []).join(", ");
      return base + '<div class="row"><a class="btn btn-quiet" href="#/btools/' + R.esc(board.id) + '">Board tools</a></div>' +
        (tags ? '<p class="meta">Tags on this device · ' + R.esc(tags) + "</p>" : "");
    },
    keepPin: forward("keepPin"),
    pinTools: function (entry) {
      var base = call("pinTools", entry) || "";
      if (!R || !entry || !entry.pinId) return base;
      var mark = (R.state.pinMarks || {})[entry.pinId] || "";
      var label = mark === "want" ? "Want" : mark === "have" ? "Have" : "Mark";
      return base + '<button type="button" data-action="pin-mark" data-id="' + R.esc(entry.pinId) + '">' + label + "</button>";
    },
    eventExtra: function (ev) {
      var base = call("eventExtra", ev) || "";
      if (!R || !ev) return base;
      return base + '<a class="btn btn-quiet" href="#/roll/' + R.esc(ev.id) + '">Roll</a>';
    },
    storyChrome: function (story) {
      var base = call("storyChrome", story) || "";
      if (!R || !story) return base;
      var lines = ((R.state.storyOverlays || {})[story.id] || []).map(function (line) {
        return '<p class="meta">' + R.esc(line.text) + "</p>";
      }).join("");
      var link = (R.state.storyLinks || {})[story.id] || "";
      var anchor = link ? '<p><a href="' + R.esc(link) + '" target="_blank" rel="noopener">Link on this story</a></p>' : "";
      return base + lines + anchor;
    },
    liveTools: function () {
      var base = call("liveTools") || "";
      if (!R || !R.live) return base;
      var scene = activeScene();
      var sceneLine = scene ? '<p class="live-pin">On this screen · ' + R.esc(scene.name) + (scene.note ? " · " + R.esc(scene.note) : "") + "</p>" : "";
      var card = R.state.endCard ? '<p class="live-pin">End card · ' + R.esc(R.state.endCard) + "</p>" : "";
      return base +
        '<a class="btn btn-quiet" href="#/show" style="color:white;border-color:rgba(255,255,255,.4)">Show clock</a>' +
        '<button type="button" class="btn btn-quiet" data-action="mark-ask" style="color:white;border-color:rgba(255,255,255,.4)">Mark</button>' +
        sceneLine + card;
    },
    liveEnded: function (info) {
      var result = call("liveEnded", info);
      if (R && R.state.transcripts && R.state.transcripts[0]) {
        if (R.state.endCard) R.state.transcripts[0].endCard = R.state.endCard;
        var started = info && info.startedAt ? info.startedAt : 0;
        var marks = (R.state.liveMarks || []).filter(function (mark) { return started && mark.at >= started; });
        if (marks.length) {
          R.state.transcripts[0].marks = marks.map(function (mark) {
            return { text: mark.text, at: mark.at, offset: mark.offset };
          });
        }
        R.save();
      }
      return result;
    },
    findChrome: forward("findChrome"),
    tagTools: forward("tagTools"),
    replyBox: forward("replyBox"),
    decoratePost: forward("decoratePost"),
    keepPost: function (p) {
      var prior = call("keepPost", p);
      if (prior === false) return false;
      if (!R || !p) return prior !== false;
      var route = R.route();
      if (route.name === "p" && route.a === p.id) return true;
      if (route.name !== "feed" && route.name !== "p") return true;
      if (Studio.quietHides(p, R.state.quiet, new Date(), "me")) return false;
      if (Studio.phraseHit(p.text, R.state.phrases || [])) return false;
      return true;
    },
    keepVideo: function (v) {
      var prior = call("keepVideo", v);
      if (prior === false) return false;
      if (!R || !v) return prior !== false;
      var route = R.route();
      if (route.name === "v" && route.a === v.id) return true;
      if (R.state.settings && R.state.settings.hideFinished && route.name === "home" && route.a !== "following" && route.a !== "live") {
        if (R.watchedFraction && R.watchedFraction(v.id) >= 0.95) return false;
      }
      if (Studio.phraseHit((v.title || "") + " " + (v.caption || ""), R.state.phrases || [])) return false;
      return true;
    },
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
      if (!route || !Studio.TITLES[route.name]) return null;
      return Studio.TITLES[route.name];
    },
    navFor: function (route) {
      if (!route || !Studio.TITLES[route.name]) return null;
      return "profile";
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
