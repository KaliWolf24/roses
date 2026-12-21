/* Further local tools for Roses. Nothing here is delivered to another device. */
(function () {
  "use strict";

  var prev = window.RosesExpand || {};
  var R = null;
  var timer = 0;

  function call(name, arg) {
    if (!prev || typeof prev[name] !== "function") return null;
    try { return prev[name](arg); }
    catch (err) {
      if (window.console && console.error) console.error(err);
      return null;
    }
  }
  function page(title, hint, inner) {
    return '<div class="page-wrap"><h2 class="section-label">' + R.esc(title) + "</h2>" + (hint ? '<p class="hint">' + hint + "</p>" : "") + inner + "</div>";
  }
  function findBy(list, id) {
    for (var i = 0; i < (list || []).length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function downloadText(name, text) {
    var blob = new Blob([text || ""], { type: "text/plain" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 800);
  }
  function moveList(list, index, dir) {
    var j = index + dir;
    if (!list || index < 0 || j < 0 || j >= list.length) return false;
    var hold = list[index];
    list[index] = list[j];
    list[j] = hold;
    return true;
  }
  function cleanTag(raw) {
    return String(raw || "").toLowerCase().replace(/^#/, "").replace(/[^a-z0-9_]/g, "").slice(0, 40);
  }
  function normText(text) {
    return String(text || "").toLowerCase().replace(/\s+/g, " ").trim();
  }
  function dayKey(ms) {
    var d = new Date(ms);
    function z(n) { return (n < 10 ? "0" : "") + n; }
    return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate());
  }
  function notice(text, href) {
    R.state.notices = R.state.notices || [];
    R.state.notices.unshift({ id: R.uid("n"), text: String(text || "").slice(0, 180), href: href || "#/inbox", at: Date.now(), read: false });
    if (R.state.notices.length > 80) R.state.notices.length = 80;
  }
  function activeSet() {
    var id = R.ui && R.ui.activeTagSet;
    if (!id) return null;
    return findBy(R.state.tagSets || [], id);
  }
  function postTagsHit(post, tags) {
    var mine = (post && post.tags) || [];
    for (var i = 0; i < mine.length; i++) if (tags.indexOf(mine[i]) >= 0) return true;
    return false;
  }
  function ensurePin(boardId, kind, refId) {
    var pins = R.state.pins || [];
    for (var i = 0; i < pins.length; i++) {
      if (pins[i].boardId === boardId && pins[i].kind === kind && pins[i].refId === refId) return false;
    }
    R.state.pins = pins;
    pins.push({
      id: R.uid("pin"),
      boardId: boardId,
      kind: kind,
      refId: refId,
      note: "",
      order: Date.now(),
      createdAt: Date.now(),
      sectionId: ""
    });
    return true;
  }
  function dueReminders() {
    if (!R) return;
    var now = Date.now();
    var keep = [];
    var fired = 0;
    (R.state.clipReminders || []).forEach(function (item) {
      if (item.at && item.at <= now) {
        var video = R.videoById(item.videoId);
        var title = video ? (video.title || "Clip") : "A clip";
        notice("Reminder: " + title, video ? "#/v/" + video.id : "#/reminders");
        fired++;
      } else keep.push(item);
    });
    if (!fired) return;
    R.state.clipReminders = keep;
    R.save();
    R.toast(fired === 1 ? "A clip reminder is in the inbox" : fired + " clip reminders are in the inbox");
  }

  function snippetsHTML() {
    var bits = (R.state.snippets || []).map(function (item, index) {
      return '<article class="card"><h3>' + R.esc(item.name) + "</h3><p>" + R.esc(item.text || "") + '</p><div class="row"><button type="button" class="btn btn-quiet" data-action="snippet-edit" data-id="' + R.esc(item.id) + '">Edit</button><button type="button" class="btn btn-quiet" data-action="snippet-move" data-index="' + index + '" data-dir="-1">Up</button><button type="button" class="btn btn-quiet" data-action="snippet-drop" data-id="' + R.esc(item.id) + '">Delete</button></div></article>';
    }).join("");
    return page("Reply snippets", "A snippet is text you reuse. Putting it on a note saves a reply draft on this device. It does not post.",
      '<button type="button" class="btn btn-primary" data-action="snippet-new">New snippet</button>' +
      (bits || '<p class="empty">No snippets yet.</p>'));
  }

  function dupesHTML() {
    var groups = {};
    (R.state.posts || []).forEach(function (p) {
      if (p.replyTo || p.authorId !== "me") return;
      var key = normText(p.text);
      if (!key) return;
      groups[key] = groups[key] || [];
      groups[key].push(p);
    });
    var bits = "";
    Object.keys(groups).forEach(function (key) {
      if (groups[key].length < 2) return;
      var links = groups[key].map(function (p) {
        return '<a href="#/p/' + R.esc(p.id) + '">' + R.esc(R.ago(p.createdAt)) + "</a>";
      }).join(" · ");
      bits += '<article class="card"><p>' + R.esc(key.slice(0, 180)) + '</p><p class="meta">' + groups[key].length + " notes · " + links + "</p></article>";
    });
    return page("Repeated notes", "Notes you wrote whose text matches after spaces are collapsed. The count is those notes.",
      bits || '<p class="empty">No repeated notes.</p>');
  }

  function overlapHTML() {
    var boards = R.state.boards || [];
    function opts(current) {
      return boards.map(function (b) {
        return '<option value="' + R.esc(b.id) + '"' + (b.id === current ? " selected" : "") + ">" + R.esc(b.name) + "</option>";
      }).join("");
    }
    var leftId = R.ui.overlapA || (boards[0] && boards[0].id) || "";
    var rightId = R.ui.overlapB || (boards[1] && boards[1].id) || leftId;
    var left = R.findBoard(leftId);
    var right = R.findBoard(rightId);
    var body = "";
    if (left && right && left.id !== right.id) {
      var mapL = {};
      var mapR = {};
      (R.state.pins || []).forEach(function (pin) {
        var key = pin.kind + ":" + pin.refId;
        if (pin.boardId === left.id) mapL[key] = pin;
        if (pin.boardId === right.id) mapR[key] = pin;
      });
      function label(pin) {
        if (!pin) return "";
        if (pin.kind === "video") return (R.videoById(pin.refId) || {}).title || "Clip";
        return String((R.postById(pin.refId) || {}).text || "Note").slice(0, 80);
      }
      var both = [];
      var onlyL = [];
      var onlyR = [];
      Object.keys(mapL).forEach(function (key) {
        if (mapR[key]) both.push(label(mapL[key]));
        else onlyL.push(label(mapL[key]));
      });
      Object.keys(mapR).forEach(function (key) { if (!mapL[key]) onlyR.push(label(mapR[key])); });
      function block(title, rows) {
        return "<h3>" + title + " · " + rows.length + "</h3>" + (rows.map(function (row) { return '<p class="meta">' + R.esc(row) + "</p>"; }).join("") || '<p class="empty">None.</p>');
      }
      body = block("On both boards", both) + block("Only " + left.name, onlyL) + block("Only " + right.name, onlyR);
    } else if (boards.length < 2) body = '<p class="empty">Make two boards first.</p>';
    else body = '<p class="empty">Choose two different boards.</p>';
    return page("Board overlap", "Compares pins already saved on two boards. It does not copy them.",
      (boards.length ? '<form class="row" data-form="overlap"><label>First<select name="a">' + opts(leftId) + '</select></label><label>Second<select name="b">' + opts(rightId) + '</select></label><button class="btn btn-primary" type="submit">Compare</button></form>' : "") +
      body);
  }

  function clashesHTML() {
    var events = (R.state.events || []).slice().sort(function (a, b) { return a.when - b.when; });
    var hits = [];
    for (var i = 0; i < events.length; i++) {
      for (var j = i + 1; j < events.length; j++) {
        var gap = Math.abs(events[j].when - events[i].when);
        if (gap <= 60 * 60 * 1000) hits.push({ a: events[i], b: events[j], gap: gap });
      }
    }
    var bits = hits.map(function (hit) {
      var mins = Math.round(hit.gap / 60000);
      return '<article class="card"><p><strong>' + R.esc(hit.a.name) + "</strong> and <strong>" + R.esc(hit.b.name) + "</strong></p><p class=\"meta\">" + mins + " min apart · " + R.esc(R.formatWhen(hit.a.when)) + "</p></article>";
    }).join("");
    return page("Event clashes", "Two events clash when their start times are an hour apart or closer. Times are the ones stored here.",
      bits || '<p class="empty">No events start within an hour of each other.</p>');
  }

  function tagsetsHTML() {
    var active = activeSet();
    var bits = (R.state.tagSets || []).map(function (set) {
      var on = active && active.id === set.id;
      return '<article class="card"><h3>' + R.esc(set.name) + "</h3><p class=\"meta\">" + R.esc((set.tags || []).map(function (tag) { return "#" + tag; }).join(" ")) + '</p><div class="row"><button type="button" class="btn ' + (on ? "btn-primary" : "btn-quiet") + '" data-action="tagset-use" data-id="' + R.esc(set.id) + '">' + (on ? "Showing in the feed" : "Show in the feed") + '</button><button type="button" class="btn btn-quiet" data-action="tagset-edit" data-id="' + R.esc(set.id) + '">Edit</button><button type="button" class="btn btn-quiet" data-action="tagset-drop" data-id="' + R.esc(set.id) + '">Delete</button></div></article>';
    }).join("");
    return page("Tag sets", "A set is tags you group. Showing it filters the feed to notes that use one of those tags. Clear it from the feed hint.",
      '<button type="button" class="btn btn-primary" data-action="tagset-new">New tag set</button>' +
      (bits || '<p class="empty">No tag sets yet.</p>'));
  }

  function remindersHTML() {
    var bits = (R.state.clipReminders || []).map(function (item) {
      var video = R.videoById(item.videoId);
      return '<article class="card"><h3>' + R.esc(video ? (video.title || "Clip") : "Missing clip") + "</h3><p class=\"meta\">" + R.esc(R.formatWhen(item.at)) + '</p><button type="button" class="btn btn-quiet" data-action="reminder-drop" data-id="' + R.esc(item.id) + '">Remove</button></article>';
    }).join("");
    var opts = (R.state.videos || []).map(function (v) {
      return '<option value="' + R.esc(v.id) + '">' + R.esc(v.title || "Clip") + "</option>";
    }).join("");
    return page("Clip reminders", "When the time arrives and Roses is open, an inbox line is added. It is not sent anywhere.",
      (opts ? '<form data-form="reminder"><label>Clip<select name="video">' + opts + '</select></label><label>When<input type="datetime-local" name="when" required></label><button class="btn btn-primary" type="submit">Remind me</button></form>' : '<p class="empty">No clips to remind you about.</p>') +
      (bits || '<p class="empty">No reminders waiting.</p>'));
  }

  function weekHTML() {
    var now = new Date();
    var start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    var end = start + 7 * 24 * 60 * 60 * 1000;
    var buckets = {};
    (R.state.events || []).forEach(function (ev) {
      if (ev.when < start || ev.when >= end) return;
      var key = dayKey(ev.when);
      buckets[key] = buckets[key] || [];
      buckets[key].push(ev);
    });
    var keys = Object.keys(buckets).sort();
    var bits = keys.map(function (key) {
      var rows = buckets[key].map(function (ev) {
        return '<p><a href="#/meets/' + R.esc(ev.id) + '">' + R.esc(ev.name) + "</a> <span class=\"meta\">" + R.esc(R.formatWhen(ev.when)) + "</span></p>";
      }).join("");
      return '<article class="card"><h3>' + R.esc(key) + "</h3>" + rows + "</article>";
    }).join("");
    return page("This week", "Events stored here whose start is in the next seven days.",
      bits || '<p class="empty">No events in the next seven days.</p>');
  }

  function questionsHTML() {
    var posts = (R.state.posts || []).filter(function (p) { return p.question && !p.replyTo; });
    var bits = posts.map(function (p) {
      var group = p.groupId ? R.findGroup(p.groupId) : null;
      return '<a class="search-row" href="#/p/' + R.esc(p.id) + '"><strong>' + R.esc(String(p.text || "Question").slice(0, 100)) + "</strong><span>" + R.esc((group ? group.name + " · " : "") + R.ago(p.createdAt)) + "</span></a>";
    }).join("");
    return page("Questions", "Notes already marked as questions on this device.",
      bits || '<p class="empty">No questions yet.</p>');
  }

  function seenHTML() {
    var bits = (R.state.readLog || []).map(function (item) {
      var post = R.postById(item.postId);
      var title = post ? String(post.text || "Note").slice(0, 90) : "That note is gone";
      return '<div class="search-row"><span><strong>' + R.esc(title) + "</strong><span>" + R.esc(R.formatWhen(item.at)) + '</span></span><button type="button" class="btn btn-quiet" data-action="seen-drop" data-id="' + R.esc(item.id) + '">Remove</button></div>';
    }).join("");
    return page("Read log", "Times you marked a note read. This is not an automatic view count.",
      bits || '<p class="empty">Use Tools on a note and choose Mark read.</p>');
  }

  function intakeHTML() {
    return page("Text intake", "A text file or the box below becomes a labeled draft on this device. It is not posted.",
      '<form data-form="intake-file"><input type="file" accept="text/plain,.txt" required><button class="btn btn-primary" type="submit">Read file</button></form>' +
      '<form data-form="intake-text"><label>Name<input name="name" maxlength="40" required></label><label>Text<textarea name="text" maxlength="4000" required></textarea></label><button class="btn btn-primary" type="submit">Save as labeled draft</button></form>');
  }

  function lengthsHTML() {
    var bits = (R.state.playlists || []).map(function (pl) {
      var seconds = 0;
      var missing = 0;
      (pl.videoIds || []).forEach(function (id) {
        var video = R.videoById(id);
        if (!video) { missing++; return; }
        seconds += Number(video.duration) || 0;
      });
      var mins = Math.round(seconds / 60);
      return '<article class="card"><h3><a href="#/playlist/' + R.esc(pl.id) + '">' + R.esc(pl.name) + "</a></h3><p class=\"meta\">" + (pl.videoIds || []).length + " clips · " + seconds + " seconds stored on them" + (missing ? " · " + missing + " missing" : "") + " · about " + mins + " min</p></article>";
    }).join("");
    return page("Playlist length", "Seconds come from the duration stored on each clip. Nothing is added to the number.",
      bits || '<p class="empty">No playlists yet.</p>');
  }

  function circlesHTML() {
    var follows = R.state.follows || [];
    var friends = R.state.friendIds || [];
    function personLine(id) {
      var person = R.profile(id);
      var name = person ? ((person.name || "Creator") + " @" + (person.handle || "")) : id;
      return '<p class="meta">' + R.esc(name) + "</p>";
    }
    var followOnly = follows.filter(function (id) { return friends.indexOf(id) < 0; });
    var friendOnly = friends.filter(function (id) { return follows.indexOf(id) < 0; });
    var both = follows.filter(function (id) { return friends.indexOf(id) >= 0; });
    function block(title, ids) {
      return "<h3>" + title + " · " + ids.length + "</h3>" + (ids.map(personLine).join("") || '<p class="empty">None.</p>');
    }
    return page("Follows and friends", "These are the ids stored on this device. Following and friendship are separate lists.",
      block("Both", both) + block("Followed, not a friend", followOnly) + block("Friend, not followed", friendOnly));
  }

  function mineHTML() {
    var q = (R.ui && R.ui.mineQ) || "";
    var needle = q.toLowerCase();
    var videos = (R.state.videos || []).filter(function (v) {
      if (v.authorId !== "me") return false;
      if (!needle) return true;
      return ((v.title || "") + " " + (v.caption || "")).toLowerCase().indexOf(needle) >= 0;
    });
    var bits = videos.map(function (v) {
      return '<a class="search-row" href="#/v/' + R.esc(v.id) + '"><strong>' + R.esc(v.title || "Clip") + "</strong><span>" + R.esc(v.caption || "") + "</span></a>";
    }).join("");
    return page("Your clips", "Clips you posted on this device.",
      '<form class="row" data-form="mine-find"><input name="q" value="' + R.esc(q) + '" maxlength="80" aria-label="Search your clips" placeholder="Search your captions"><button class="btn btn-quiet" type="submit">Search</button></form>' +
      '<p class="meta">' + videos.length + (videos.length === 1 ? " clip" : " clips") + "</p>" +
      (bits || '<p class="empty">No matching clips.</p>'));
  }

  function unfinishedHTML() {
    var bits = (R.state.videos || []).map(function (v) {
      var progress = 0;
      (R.state.history || []).forEach(function (item) { if (item.id === v.id) progress = item.progress || 0; });
      if (progress <= 0.02 || progress >= 0.9) return "";
      return '<a class="search-row" href="#/v/' + R.esc(v.id) + '"><strong>' + R.esc(v.title || "Clip") + "</strong><span>" + Math.round(progress * 100) + "% watched</span></a>";
    }).join("");
    return page("Unfinished clips", "Clips whose saved watch progress is between 2% and 90%.",
      bits || '<p class="empty">No clip is partly watched.</p>');
  }

  function exportsHTML() {
    var groups = (R.state.groups || []).map(function (g) {
      return '<button type="button" class="btn btn-quiet" data-action="export-group-notes" data-id="' + R.esc(g.id) + '">' + R.esc(g.name) + "</button>";
    }).join("");
    return page("Downloads", "These files are text already stored in this browser.",
      '<div class="row"><button type="button" class="btn btn-quiet" data-action="export-history">Watch history</button><button type="button" class="btn btn-quiet" data-action="export-close">Close friends</button><button type="button" class="btn btn-quiet" data-action="export-readlog">Read log</button></div>' +
      "<h3>Group notes you wrote</h3><div class=\"row\">" + (groups || '<p class="empty">No groups.</p>') + "</div>");
  }

  function moreTools() {
    function link(href, title, meta) {
      return '<a class="search-row" href="' + href + '"><strong>' + R.esc(title) + "</strong><span>" + R.esc(meta) + "</span></a>";
    }
    var snippets = (R.state.snippets || []).length;
    var sets = (R.state.tagSets || []).length;
    var waits = (R.state.clipReminders || []).length;
    return '<div class="page-wrap"><h3>More tools</h3><p class="hint">Still stored on this device.</p><div class="cards"><article class="card">' +
      link("#/snippets", "Reply snippets", snippets + " saved") +
      link("#/dupes", "Repeated notes", "Matching text you wrote") +
      link("#/overlap", "Board overlap", "Pins shared by two boards") +
      link("#/clashes", "Event clashes", "Starts within an hour") +
      link("#/tagsets", "Tag sets", sets + " sets") +
      link("#/reminders", "Clip reminders", waits + " waiting") +
      link("#/week", "This week", "Events in seven days") +
      link("#/questions", "Questions", "Notes marked as questions") +
      link("#/seenotes", "Read log", ((R.state.readLog || []).length) + " marked") +
      link("#/intake", "Text intake", "Make a labeled draft") +
      link("#/lengths", "Playlist length", "Seconds stored on clips") +
      link("#/circles", "Follows and friends", "The two lists compared") +
      link("#/mine", "Your clips", "Search captions you posted") +
      link("#/unfinished", "Unfinished clips", "Partly watched") +
      link("#/exports", "Downloads", "History, friends, group notes") +
      "</article></div></div>";
  }

  function myView(route) {
    if (!R || !route) return null;
    if (route.name === "tools") {
      var base = call("view", route) || "";
      return base + moreTools();
    }
    if (route.name === "snippets") return snippetsHTML();
    if (route.name === "dupes") return dupesHTML();
    if (route.name === "overlap") return overlapHTML();
    if (route.name === "clashes") return clashesHTML();
    if (route.name === "tagsets") return tagsetsHTML();
    if (route.name === "reminders") return remindersHTML();
    if (route.name === "week") return weekHTML();
    if (route.name === "questions") return questionsHTML();
    if (route.name === "seenotes") return seenHTML();
    if (route.name === "intake") return intakeHTML();
    if (route.name === "lengths") return lengthsHTML();
    if (route.name === "circles") return circlesHTML();
    if (route.name === "mine") return mineHTML();
    if (route.name === "unfinished") return unfinishedHTML();
    if (route.name === "exports") return exportsHTML();
    return null;
  }

  function saveSnippet(id, name, text) {
    var title = String(name || "").trim().slice(0, 40);
    var body = String(text || "").trim().slice(0, 500);
    if (!title || !body) { R.toast("Name the snippet and write the text."); return false; }
    R.state.snippets = R.state.snippets || [];
    var existing = id ? findBy(R.state.snippets, id) : null;
    if (existing) { existing.name = title; existing.text = body; }
    else R.state.snippets.unshift({ id: R.uid("snip"), name: title, text: body, at: Date.now() });
    if (R.state.snippets.length > 40) R.state.snippets.length = 40;
    R.save();
    return true;
  }

  function saveDraft(name, text) {
    var title = String(name || "").trim().slice(0, 40) || "Imported text";
    var body = String(text || "").trim().slice(0, 4000);
    if (!body) { R.toast("That file has no text."); return; }
    R.state.labeledDrafts = R.state.labeledDrafts || [];
    R.state.labeledDrafts.unshift({ id: R.uid("label"), name: title, text: body, at: Date.now() });
    if (R.state.labeledDrafts.length > 40) R.state.labeledDrafts.length = 40;
    R.save();
    R.toast("Labeled draft saved on this device");
    location.hash = "#/labels";
  }

  function myAction(ctx) {
    if (!R || !ctx) return null;
    var name = ctx.action;
    var btn = ctx.btn;
    var id = btn ? (btn.getAttribute("data-id") || "") : "";
    if (name === "snippet-new" || name === "snippet-edit") {
      var item = name === "snippet-edit" ? findBy(R.state.snippets || [], id) : null;
      R.openModal(R.modalWrap(item ? "Edit snippet" : "New snippet",
        '<form data-form="snippet">' + (item ? '<input type="hidden" name="id" value="' + R.esc(item.id) + '">' : "") +
        '<label>Name<input name="name" maxlength="40" required value="' + R.esc(item ? item.name : "") + '"></label>' +
        '<label>Text<textarea name="text" maxlength="500" required>' + R.esc(item ? item.text : "") + '</textarea></label>' +
        '<button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "snippet-drop") {
      R.state.snippets = (R.state.snippets || []).filter(function (item) { return item.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "snippet-move") {
      if (moveList(R.state.snippets || [], parseInt(btn.getAttribute("data-index") || "0", 10), parseInt(btn.getAttribute("data-dir") || "1", 10))) {
        R.save();
        R.fillView({ keepScroll: true });
      }
      return true;
    }
    if (name === "snippet-apply") {
      var post = R.postById(id);
      if (!post) return true;
      var choices = (R.state.snippets || []).map(function (item) {
        return '<option value="' + R.esc(item.id) + '">' + R.esc(item.name) + "</option>";
      }).join("");
      if (!choices) { R.toast("Make a snippet first."); location.hash = "#/snippets"; return true; }
      R.openModal(R.modalWrap("Use a snippet", '<form data-form="snippet-apply"><input type="hidden" name="post" value="' + R.esc(id) + '"><label>Snippet<select name="snippet">' + choices + '</select></label><p class="hint">This saves a reply draft. It does not post.</p><button class="btn btn-primary" type="submit">Save draft</button></form>'));
      return true;
    }
    if (name === "tagset-new" || name === "tagset-edit") {
      var set = name === "tagset-edit" ? findBy(R.state.tagSets || [], id) : null;
      R.openModal(R.modalWrap(set ? "Edit tag set" : "New tag set",
        '<form data-form="tagset">' + (set ? '<input type="hidden" name="id" value="' + R.esc(set.id) + '">' : "") +
        '<label>Name<input name="name" maxlength="40" required value="' + R.esc(set ? set.name : "") + '"></label>' +
        '<label>Tags<input name="tags" maxlength="200" placeholder="roses live" value="' + R.esc(set ? (set.tags || []).join(" ") : "") + '"></label>' +
        '<p class="hint">Separate tags with spaces. The # is optional.</p><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "tagset-drop") {
      R.state.tagSets = (R.state.tagSets || []).filter(function (set) { return set.id !== id; });
      if (R.ui.activeTagSet === id) R.ui.activeTagSet = "";
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "tagset-use") {
      R.ui.activeTagSet = R.ui.activeTagSet === id ? "" : id;
      R.toast(R.ui.activeTagSet ? "Feed is filtered to that tag set" : "Tag set filter cleared");
      location.hash = "#/feed";
      return true;
    }
    if (name === "tagset-clear") {
      R.ui.activeTagSet = "";
      R.toast("Tag set filter cleared");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "reminder-drop") {
      R.state.clipReminders = (R.state.clipReminders || []).filter(function (item) { return item.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "seen-drop") {
      R.state.readLog = (R.state.readLog || []).filter(function (item) { return item.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "mark-read") {
      var post = R.postById(id);
      if (!post) return true;
      R.state.readLog = R.state.readLog || [];
      R.state.readLog.unshift({ id: R.uid("read"), postId: post.id, at: Date.now() });
      if (R.state.readLog.length > 80) R.state.readLog.length = 80;
      R.save();
      R.closeModal();
      R.toast("Marked read on this device");
      return true;
    }
    if (name === "pin-many") {
      var boards = R.state.boards || [];
      if (!boards.length) { R.toast("Make a board first."); return true; }
      var boxes = boards.map(function (board) {
        return '<label class="check"><input type="checkbox" name="board" value="' + R.esc(board.id) + '"> ' + R.esc(board.name) + "</label>";
      }).join("");
      R.openModal(R.modalWrap("Pin to boards", '<form data-form="pin-many"><input type="hidden" name="post" value="' + R.esc(id) + '">' + boxes + '<p class="hint">Pins the note on each board you check, if it is not already there.</p><button class="btn btn-primary" type="submit">Pin</button></form>'));
      return true;
    }
    if (name === "export-history") {
      var lines = (R.state.history || []).map(function (item) {
        var video = R.videoById(item.id);
        return (video ? (video.title || "Clip") : item.id) + " · " + Math.round((item.progress || 0) * 100) + "%";
      });
      downloadText("roses-history.txt", lines.join("\n"));
      R.toast(lines.length ? "History downloaded" : "No watch history");
      return true;
    }
    if (name === "export-close") {
      var names = (R.state.closeFriends || []).map(function (pid) {
        var person = R.profile(pid);
        return person ? ((person.name || "") + " @" + (person.handle || "")) : pid;
      });
      downloadText("roses-close-friends.txt", names.join("\n"));
      R.toast(names.length ? "Close friends downloaded" : "No close friends saved");
      return true;
    }
    if (name === "export-readlog") {
      var rows = (R.state.readLog || []).map(function (item) {
        var post = R.postById(item.postId);
        return (post ? String(post.text || "").slice(0, 80) : item.postId) + " · " + new Date(item.at).toISOString();
      });
      downloadText("roses-read-log.txt", rows.join("\n"));
      R.toast(rows.length ? "Read log downloaded" : "Read log is empty");
      return true;
    }
    if (name === "export-group-notes") {
      var group = R.findGroup(id);
      if (!group) return true;
      var notes = (R.state.posts || []).filter(function (p) { return p.groupId === group.id && p.authorId === "me" && !p.replyTo; });
      var text = notes.map(function (p) { return p.text || ""; }).join("\n\n");
      downloadText("roses-group-notes.txt", text);
      R.toast(notes.length ? "Downloaded " + notes.length + " notes" : "You have no notes in that group");
      return true;
    }
    return null;
  }

  function myForm(ctx) {
    if (!R || !ctx) return null;
    var kind = ctx.kind;
    var data = ctx.data || {};
    if (kind === "snippet") {
      if (!saveSnippet(data.id, data.name, data.text)) return true;
      R.closeModal();
      R.toast("Snippet saved on this device");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "snippet-apply") {
      var snippet = findBy(R.state.snippets || [], data.snippet);
      var post = R.postById(data.post);
      if (!snippet || !post) return true;
      R.state.replyDrafts = R.state.replyDrafts || [];
      var existing = null;
      for (var i = 0; i < R.state.replyDrafts.length; i++) if (R.state.replyDrafts[i].postId === post.id) existing = R.state.replyDrafts[i];
      if (existing) { existing.text = snippet.text; existing.at = Date.now(); }
      else R.state.replyDrafts.unshift({ id: R.uid("rd"), postId: post.id, text: snippet.text, at: Date.now() });
      R.save();
      R.closeModal();
      R.toast("Reply draft saved from the snippet");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "tagset") {
      var title = String(data.name || "").trim().slice(0, 40);
      var tags = [];
      String(data.tags || "").split(/[\s,]+/).forEach(function (part) {
        var tag = cleanTag(part);
        if (tag && tags.indexOf(tag) < 0) tags.push(tag);
      });
      if (!title || !tags.length) { R.toast("Name the set and add at least one tag."); return true; }
      R.state.tagSets = R.state.tagSets || [];
      var set = data.id ? findBy(R.state.tagSets, data.id) : null;
      if (set) { set.name = title; set.tags = tags; }
      else R.state.tagSets.unshift({ id: R.uid("tset"), name: title, tags: tags });
      R.save();
      R.closeModal();
      R.toast("Tag set saved");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "overlap") {
      R.ui.overlapA = data.a || "";
      R.ui.overlapB = data.b || "";
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "reminder") {
      var when = data.when ? new Date(data.when).getTime() : 0;
      if (!when || when < Date.now() - 60000) { R.toast("Pick a time that has not already passed."); return true; }
      if (!R.videoById(data.video)) { R.toast("Choose a clip."); return true; }
      R.state.clipReminders = R.state.clipReminders || [];
      R.state.clipReminders.unshift({ id: R.uid("rem"), videoId: data.video, at: when });
      R.save();
      R.toast("Reminder saved. It lands in the inbox while Roses is open.");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "intake-text") {
      saveDraft(data.name, data.text);
      return true;
    }
    if (kind === "intake-file") {
      var input = ctx.form ? ctx.form.querySelector('input[type="file"]') : null;
      var file = input && input.files && input.files[0];
      if (!file) { R.toast("Choose a text file."); return true; }
      var reader = new FileReader();
      reader.onload = function () {
        saveDraft(file.name.replace(/\.txt$/i, ""), String(reader.result || "").slice(0, 4000));
      };
      reader.onerror = function () { R.toast("That file could not be read."); };
      reader.readAsText(file);
      return true;
    }
    if (kind === "mine-find") {
      R.ui.mineQ = String(data.q || "").trim().slice(0, 80);
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "pin-many") {
      var post = R.postById(data.post);
      if (!post) return true;
      var chosen = [];
      if (ctx.form) {
        var boxes = ctx.form.querySelectorAll('input[name="board"]');
        for (var b = 0; b < boxes.length; b++) if (boxes[b].checked) chosen.push(boxes[b].value);
      }
      if (!chosen.length && data.board) chosen = [data.board];
      var added = 0;
      chosen.forEach(function (boardId) {
        if (R.findBoard(boardId) && ensurePin(boardId, "post", post.id)) added++;
      });
      R.save();
      R.closeModal();
      R.toast(added ? "Pinned on " + added + (added === 1 ? " board" : " boards") : "Already on those boards");
      R.fillView({ keepScroll: true });
      return true;
    }
    return null;
  }

  window.RosesExpand = {
    attach: function (api) {
      if (prev.attach) prev.attach(api);
      R = api;
    },
    afterBoot: function () {
      if (prev.afterBoot) prev.afterBoot();
      dueReminders();
      if (timer) clearInterval(timer);
      timer = setInterval(dueReminders, 15000);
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
      if (ctx && ctx.action === "note-tools" && ctx.btn && R) {
        var row = document.querySelector("#modal-root .row");
        var id = ctx.btn.getAttribute("data-id") || "";
        if (row && id) {
          row.insertAdjacentHTML("beforeend",
            '<button type="button" class="btn btn-quiet" data-action="snippet-apply" data-id="' + R.esc(id) + '">Snippet</button>' +
            '<button type="button" class="btn btn-quiet" data-action="pin-many" data-id="' + R.esc(id) + '">Pin to boards</button>' +
            '<button type="button" class="btn btn-quiet" data-action="mark-read" data-id="' + R.esc(id) + '">Mark read</button>');
        }
      }
      return result;
    },
    form: function (ctx) {
      var mine = myForm(ctx);
      if (mine === true) return true;
      return call("form", ctx);
    },
    postExtra: function (p) { return call("postExtra", p); },
    postButtons: function (p) { return call("postButtons", p); },
    hideThread: function (p) { return call("hideThread", p); },
    videoButtons: function (v) { return call("videoButtons", v); },
    feedChrome: function () {
      var base = call("feedChrome") || "";
      var set = activeSet();
      if (!set) return base;
      return base + '<p class="hint">Feed filtered to tag set ' + R.esc(set.name) + '. <button type="button" class="btn btn-quiet" data-action="tagset-clear">Clear</button></p>';
    },
    libraryExtra: function () { return call("libraryExtra"); },
    nowExtra: function () { return call("nowExtra"); },
    profileHead: function (person) { return call("profileHead", person); },
    profileBody: function (ctx) { return call("profileBody", ctx); },
    profileTabLinks: function (person) { return call("profileTabLinks", person); },
    profileActions: function (person) { return call("profileActions", person); },
    groupTop: function (g) { return call("groupTop", g); },
    keepGroupPost: function (ctx) { return call("keepGroupPost", ctx); },
    boardChrome: function (board) { return call("boardChrome", board); },
    keepPin: function (ctx) { return call("keepPin", ctx); },
    pinTools: function (entry) { return call("pinTools", entry); },
    eventExtra: function (ev) { return call("eventExtra", ev); },
    storyChrome: function (story) { return call("storyChrome", story); },
    liveTools: function () { return call("liveTools"); },
    liveEnded: function (info) { return call("liveEnded", info); },
    findChrome: function (q) { return call("findChrome", q); },
    tagTools: function (tag) { return call("tagTools", tag); },
    replyBox: function (p) { return call("replyBox", p); },
    decoratePost: function (ctx) { return call("decoratePost", ctx); },
    keepPost: function (p) {
      var prior = call("keepPost", p);
      if (prior === false) return false;
      var set = activeSet();
      if (!set || !p || !R || R.route().name !== "feed") return true;
      return postTagsHit(p, set.tags || []);
    },
    keepVideo: function (v) { return call("keepVideo", v); },
    quietNow: function () { return call("quietNow"); },
    allowSend: function () { return call("allowSend"); },
    allowChat: function (item) { return call("allowChat", item); },
    onChat: function (item) { return call("onChat", item); },
    paintLivePin: function () { return call("paintLivePin"); },
    key: function (e) { return call("key", e); },
    feedLike: function (route) { return call("feedLike", route); },
    badgeCount: function () { return call("badgeCount"); },
    topbar: function () { return call("topbar"); },
    shareExtra: function (ctx) { return call("shareExtra", ctx); }
  };
})();
