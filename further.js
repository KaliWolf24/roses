/* Further Roses tools. Everything here is stored in this browser. */
(function () {
  "use strict";

  var prev = window.RosesExpand || {};
  var R = null;
  var loopWatch = 0;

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
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function safeUrl(raw) {
    var v = String(raw || "").trim();
    if (!v) return "";
    if (!/^https?:\/\//i.test(v)) v = "https://" + v;
    if (!/^https?:\/\/[^\s]+$/i.test(v)) return "";
    return v.slice(0, 200);
  }
  function icsStamp(ms) {
    var d = new Date(ms);
    function z(n) { return (n < 10 ? "0" : "") + n; }
    return d.getUTCFullYear() + z(d.getUTCMonth() + 1) + z(d.getUTCDate()) + "T" + z(d.getUTCHours()) + z(d.getUTCMinutes()) + z(d.getUTCSeconds()) + "Z";
  }
  function icsEscape(text) {
    return String(text || "").replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
  }
  function eventIcs(events) {
    var lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Roses//EN"];
    events.forEach(function (ev) {
      lines.push("BEGIN:VEVENT");
      lines.push("UID:" + ev.id + "@roses.local");
      lines.push("DTSTAMP:" + icsStamp(Date.now()));
      lines.push("DTSTART:" + icsStamp(ev.when));
      lines.push("SUMMARY:" + icsEscape(ev.name));
      if (ev.where) lines.push("LOCATION:" + icsEscape(ev.where));
      if (ev.details) lines.push("DESCRIPTION:" + icsEscape(ev.details));
      lines.push("END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    return lines.join("\r\n");
  }
  function downloadText(name, text, type) {
    var blob = new Blob([text], { type: type || "text/plain" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 800);
  }
  function currentPlayer() {
    var cards = document.querySelectorAll(".stage .vcard");
    for (var i = 0; i < cards.length; i++) {
      if (cards[i]._player && cards[i]._player.playing) return cards[i]._player;
    }
    return cards.length && cards[0]._player ? cards[0]._player : null;
  }
  function ensureLoopWatch() {
    if (loopWatch) return;
    loopWatch = setInterval(function () {
      if (!R || R.ui.loopA == null || R.ui.loopB == null) return;
      var player = currentPlayer();
      if (!player || typeof player.p !== "number" || !player.seek) return;
      var a = R.ui.loopA;
      var b = R.ui.loopB;
      if (b <= a) return;
      if (player.p > b || player.p < a) player.seek(a);
    }, 250);
  }
  function tasksOf(eventId) {
    R.state.eventTasks = R.state.eventTasks || {};
    R.state.eventTasks[eventId] = R.state.eventTasks[eventId] || [];
    return R.state.eventTasks[eventId];
  }
  function checksOf(boardId) {
    R.state.checklists = R.state.checklists || {};
    R.state.checklists[boardId] = R.state.checklists[boardId] || [];
    return R.state.checklists[boardId];
  }
  function notesOf(pinId) {
    R.state.pinNotes = R.state.pinNotes || {};
    R.state.pinNotes[pinId] = R.state.pinNotes[pinId] || [];
    return R.state.pinNotes[pinId];
  }

  function seriesHTML() {
    if (R.route().a) return seriesOne(R.route().a);
    var bits = (R.state.series || []).map(function (s) {
      var n = (s.postIds || []).length;
      return '<article class="card"><h3><a href="#/series/' + R.esc(s.id) + '">' + R.esc(s.name) + "</a></h3><p class=\"meta\">" + n + (n === 1 ? " note" : " notes") + '</p><button type="button" class="btn btn-quiet" data-action="delete-series" data-id="' + R.esc(s.id) + '">Delete</button></article>';
    }).join("");
    return page("Series", "A series is a list of notes you already wrote. It stays in this browser.",
      '<button type="button" class="btn btn-primary" data-action="new-series">New series</button>' + (bits || '<p class="empty">No series yet.</p>'));
  }
  function seriesOne(id) {
    var series = findBy(R.state.series || [], id);
    if (!series) return page("Series", "", '<div class="empty-state"><h2>That series is not on Roses.</h2><a class="btn btn-quiet" href="#/series">Back</a></div>');
    var bits = (series.postIds || []).map(function (pid) {
      var post = R.postById(pid);
      if (!post) return "";
      return '<div class="search-row"><a href="#/p/' + R.esc(post.id) + '"><strong>' + R.esc(String(post.text || "Note").slice(0, 100)) + '</strong></a><button type="button" class="btn btn-quiet" data-action="series-remove" data-series="' + R.esc(series.id) + '" data-id="' + R.esc(post.id) + '">Remove</button></div>';
    }).join("");
    return page(series.name, "Notes in the order you added them.",
      '<p class="meta"><a href="#/series">All series</a></p><div class="row"><button type="button" class="btn btn-quiet" data-action="export-series" data-id="' + R.esc(series.id) + '">Download text</button><button type="button" class="btn btn-quiet" data-action="merge-series">Merge into another</button></div>' + (bits || '<p class="empty">Add a note from the note itself.</p>'));
  }
  function templatesHTML() {
    var bits = (R.state.templates || []).map(function (t) {
      return '<article class="card"><h3>' + R.esc(t.name) + "</h3><p>" + R.esc(String(t.text || "").slice(0, 180)) + '</p><div class="row"><button type="button" class="btn btn-primary" data-action="use-template" data-id="' + R.esc(t.id) + '">Use in composer</button><button type="button" class="btn btn-quiet" data-action="delete-template" data-id="' + R.esc(t.id) + '">Delete</button></div></article>';
    }).join("");
    return page("Templates", "Templates are notes you saved so you can start from them again. They stay in this browser.",
      '<button type="button" class="btn btn-primary" data-action="new-template">New template</button>' + (bits || '<p class="empty">No templates yet.</p>'));
  }
  function foldersHTML() {
    if (R.route().a) return folderOne(R.route().a);
    var bits = (R.state.folders || []).map(function (f) {
      var n = ((R.state.folderItems || {})[f.id] || []).length;
      return '<article class="card"><h3><a href="#/folders/' + R.esc(f.id) + '">' + R.esc(f.name) + "</a></h3><p class=\"meta\">" + n + (n === 1 ? " item" : " items") + '</p><button type="button" class="btn btn-quiet" data-action="delete-folder" data-id="' + R.esc(f.id) + '">Delete</button></article>';
    }).join("");
    return page("Folders", "Folders hold bookmarks you choose. They are separate from boards.",
      '<button type="button" class="btn btn-primary" data-action="new-folder">New folder</button><p class="meta"><a href="#/saved">All saved</a></p>' + (bits || '<p class="empty">No folders yet.</p>'));
  }
  function folderOne(id) {
    var folder = findBy(R.state.folders || [], id);
    if (!folder) return page("Folders", "", '<div class="empty-state"><h2>That folder is not on Roses.</h2></div>');
    var items = (R.state.folderItems || {})[id] || [];
    var bits = items.map(function (item) {
      if (item.kind === "video") {
        var v = R.videoById(item.id);
        if (!v) return "";
        return '<div class="search-row"><a href="#/v/' + R.esc(v.id) + '"><strong>' + R.esc(v.title || "Clip") + '</strong></a><button type="button" class="btn btn-quiet" data-action="folder-remove" data-folder="' + R.esc(id) + '" data-kind="video" data-id="' + R.esc(v.id) + '">Remove</button></div>';
      }
      var post = R.postById(item.id);
      if (!post) return "";
      return '<div class="search-row"><a href="#/p/' + R.esc(post.id) + '"><strong>' + R.esc(String(post.text || "Note").slice(0, 80)) + '</strong></a><button type="button" class="btn btn-quiet" data-action="folder-remove" data-folder="' + R.esc(id) + '" data-kind="post" data-id="' + R.esc(post.id) + '">Remove</button></div>';
    }).join("");
    return page(folder.name, "Items you filed here.",
      '<p class="meta"><a href="#/folders">All folders</a></p>' + (bits || '<p class="empty">Nothing filed here yet.</p>'));
  }
  function draftsHTML() {
    var bits = (R.state.storyDrafts || []).map(function (d) {
      return '<article class="card"><p>' + R.esc(d.text || "Story draft") + '</p><p class="meta">' + (d.poll ? "Poll · " : "") + R.esc(R.ago(d.at)) + '</p><div class="row"><button type="button" class="btn btn-primary" data-action="publish-draft" data-id="' + R.esc(d.id) + '">Add to stories</button><button type="button" class="btn btn-quiet" data-action="delete-draft-story" data-id="' + R.esc(d.id) + '">Delete</button></div></article>';
    }).join("");
    return page("Story drafts", "A draft is not on your story row until you add it. Drafts stay in this browser.",
      '<button type="button" class="btn btn-primary" data-action="new-story-draft">New draft</button>' + (bits || '<p class="empty">No story drafts.</p>'));
  }
  function highlightsHTML() {
    if (R.route().a) return highlightFolder(R.route().a);
    var bits = (R.state.highlightFolders || []).map(function (f) {
      return '<article class="card"><h3><a href="#/highlights/' + R.esc(f.id) + '">' + R.esc(f.name) + "</a></h3><p class=\"meta\">" + (f.ids || []).length + ' kept</p><button type="button" class="btn btn-quiet" data-action="delete-hfolder" data-id="' + R.esc(f.id) + '">Delete</button></article>';
    }).join("");
    return page("Highlight folders", "Group stories you already kept. This does not bring an expired story back.",
      '<div class="row"><button type="button" class="btn btn-primary" data-action="new-hfolder">New folder</button><a class="btn btn-quiet" href="#/horder">Change order</a></div>' + (bits || '<p class="empty">No highlight folders yet.</p>'));
  }
  function highlightFolder(id) {
    var folder = findBy(R.state.highlightFolders || [], id);
    if (!folder) return page("Highlight folders", "", '<div class="empty-state"><h2>That folder is not on Roses.</h2></div>');
    var bits = (folder.ids || []).map(function (hid) {
      var item = findBy(R.state.highlights || [], hid);
      if (!item) return "";
      return '<div class="search-row"><span><strong>' + R.esc(String(item.text || "Highlight").slice(0, 80)) + '</strong></span><button type="button" class="btn btn-quiet" data-action="highlight-open" data-id="' + R.esc(item.id) + '">Open</button></div>';
    }).join("");
    var choices = (R.state.highlights || []).map(function (item) {
      return '<option value="' + R.esc(item.id) + '">' + R.esc(String(item.text || "Highlight").slice(0, 60)) + "</option>";
    }).join("");
    return page(folder.name, "Kept stories in this folder.",
      '<p class="meta"><a href="#/highlights">All folders</a></p>' +
      (choices ? '<form class="row" data-form="hfolder-add"><input type="hidden" name="folder" value="' + R.esc(folder.id) + '"><select name="highlight" aria-label="Kept story">' + choices + '</select><button class="btn btn-primary" type="submit">Add</button></form>' : '<p class="empty">Keep a story first. It will be listed in Library.</p>') +
      bits);
  }
  function closeHTML() {
    var friends = (R.state.friendIds || []).map(function (id) { return R.profile(id); }).filter(Boolean);
    var close = R.state.closeFriends || [];
    var bits = friends.map(function (p) {
      var on = close.indexOf(p.id) >= 0;
      return '<article class="person-card"><h3>' + R.esc(p.name) + '</h3><p class="meta">@' + R.esc(p.handle || "") + '</p><button type="button" class="btn btn-quiet" data-action="toggle-close" data-id="' + R.esc(p.id) + '">' + (on ? "Close friend" : "Add close friend") + "</button></article>";
    }).join("");
    return page("Close friends", "This list is a label on this device. Close friends stories stay out of the main row until that filter is on.",
      (bits || '<p class="empty">Add a friend in People first. Friends you add stay in this browser.</p>'));
  }
  function digestHTML() {
    var week = Date.now() - 7 * 24 * 60 * 60 * 1000;
    var posts = (R.state.posts || []).filter(function (p) {
      return p.authorId === "me" && p.groupId && !p.replyTo && p.createdAt >= week;
    }).sort(R.byNewest);
    var bits = posts.map(function (p) {
      var g = R.findGroup(p.groupId);
      return '<a class="search-row" href="#/group/' + R.esc(p.groupId) + '"><strong>' + R.esc(String(p.text || "Note").slice(0, 90)) + "</strong><span>" + R.esc((g ? g.name : "Group") + " · " + R.ago(p.createdAt)) + "</span></a>";
    }).join("");
    return page("Group digest", "Your group notes from the last seven days on this device.",
      bits || '<p class="empty">No group notes in the last seven days.</p>');
  }
  function prepHTML() {
    var id = R.route().a;
    var ev = null;
    (R.state.events || []).forEach(function (item) { if (item.id === id) ev = item; });
    if (!ev) {
      var list = (R.state.events || []).map(function (item) {
        var n = tasksOf(item.id).length;
        var done = 0;
        tasksOf(item.id).forEach(function (t) { if (t.done) done++; });
        return '<a class="search-row" href="#/prep/' + R.esc(item.id) + '"><strong>' + R.esc(item.name) + "</strong><span>" + done + " of " + n + " tasks done</span></a>";
      }).join("");
      return page("Event tasks", "Tasks you add for an event. The counts are the boxes you checked.",
        list || '<p class="empty">Create an event first.</p>');
    }
    var tasks = tasksOf(ev.id);
    var bits = tasks.map(function (t) {
      return '<label class="task-row"><input type="checkbox" data-action="task-toggle" data-event="' + R.esc(ev.id) + '" data-id="' + R.esc(t.id) + '"' + (t.done ? " checked" : "") + "><span>" + R.esc(t.text) + '</span></label>';
    }).join("");
    var lead = R.state.settings.reminderLead || 10;
    return page(ev.name, "Tasks and a reminder lead for this browser. A reminder is an inbox line while Roses is open.",
      '<p class="meta"><a href="#/prep">All events</a> · ' + R.esc(R.formatWhen(ev.when)) + "</p>" +
      '<form class="row" data-form="event-task"><input type="hidden" name="event" value="' + R.esc(ev.id) + '"><input name="text" maxlength="120" aria-label="Task" placeholder="Task"><button class="btn btn-primary" type="submit">Add</button></form>' +
      (bits || '<p class="empty">No tasks yet.</p>') +
      "<h3>Reminder lead</h3><div class=\"row\"><button type=\"button\" class=\"btn " + (lead === 5 ? "btn-primary" : "btn-quiet") + "\" data-action=\"reminder-lead\" data-min=\"5\">5 min</button><button type=\"button\" class=\"btn " + (lead === 10 ? "btn-primary" : "btn-quiet") + "\" data-action=\"reminder-lead\" data-min=\"10\">10 min</button><button type=\"button\" class=\"btn " + (lead === 60 ? "btn-primary" : "btn-quiet") + "\" data-action=\"reminder-lead\" data-min=\"60\">60 min</button></div>");
  }
  function cuesHTML() {
    var bits = (R.state.cues || []).map(function (c) {
      return '<label class="task-row"><input type="checkbox" data-action="cue-toggle" data-id="' + R.esc(c.id) + '"' + (c.done ? " checked" : "") + "><span>" + R.esc(c.text) + '</span> <button type="button" class="btn btn-quiet" data-action="cue-drop" data-id="' + R.esc(c.id) + '">Remove</button></label>';
    }).join("");
    var titles = (R.state.savedTitles || []).map(function (title) {
      return '<button type="button" class="btn btn-quiet" data-action="use-title" data-title="' + R.esc(title) + '">' + R.esc(title) + "</button>";
    }).join("");
    return page("Live desk", "A run of show and titles you saved. They stay on this device. Rename still happens only while you are broadcasting.",
      '<p class="meta"><a href="#/rundown">Reorder and download</a></p>' +
      '<form class="row" data-form="cue-add"><input name="text" maxlength="140" aria-label="Cue" placeholder="Cue"><button class="btn btn-primary" type="submit">Add cue</button></form>' +
      (bits || '<p class="empty">No cues yet.</p>') +
      "<h3>Saved titles</h3>" + (titles || '<p class="empty">Save a title from Go Live or from Rename.</p>'));
  }
  function linksHTML() {
    var me = R.getMe();
    var links = me.links || [];
    var bits = links.map(function (link, i) {
      return '<div class="search-row"><a href="' + R.esc(link.url) + '" target="_blank" rel="noopener noreferrer"><strong>' + R.esc(link.label || link.url) + "</strong><span>" + R.esc(link.url) + '</span></a><button type="button" class="btn btn-quiet" data-action="drop-link" data-index="' + i + '">Remove</button></div>';
    }).join("");
    return page("Links", "These links show on your profile. Roses does not check that the page exists.",
      '<form data-form="add-link"><label>Label<input name="label" maxlength="40" required></label><label>Link<input name="url" maxlength="200" placeholder="https://" required></label><button class="btn btn-primary" type="submit">Add link</button></form>' +
      (bits || '<p class="empty">No extra links yet.</p>'));
  }
  function importHTML(summary) {
    return page("Import", "This replaces the text saved in this browser with the file you choose. Photos and videos already stored here are not inside that file.",
      summary || '<form data-form="import-pick"><input type="file" accept="application/json,.json" required><button class="btn btn-primary" type="submit">Read file</button></form>');
  }

  function myView(route) {
    if (!R || !route) return null;
    if (route.name === "series") return seriesHTML();
    if (route.name === "templates") return templatesHTML();
    if (route.name === "folders") return foldersHTML();
    if (route.name === "drafts") return draftsHTML();
    if (route.name === "highlights") return highlightsHTML();
    if (route.name === "close") return closeHTML();
    if (route.name === "digest") return digestHTML();
    if (route.name === "prep") return prepHTML();
    if (route.name === "desk") return cuesHTML();
    if (route.name === "links") return linksHTML();
    if (route.name === "import") return importHTML(R.ui.importSummary || "");
    if (route.name === "playlists" && !route.a) {
      var base = call("view", route) || "";
      return base + '<div class="page-wrap"><h3>Order</h3><p class="hint">Shuffle changes the order of clips you already put in a playlist. It does not add clips.</p>' +
        (R.state.playlists || []).map(function (pl) {
          var rows = (pl.videoIds || []).map(function (vid, index) {
            var v = R.videoById(vid);
            if (!v) return "";
            return '<div class="search-row"><span>' + R.esc(v.title || "Clip") + '</span><span class="row"><button type="button" class="btn btn-quiet" data-action="pl-move" data-list="' + R.esc(pl.id) + '" data-index="' + index + '" data-dir="-1">Up</button><button type="button" class="btn btn-quiet" data-action="pl-move" data-list="' + R.esc(pl.id) + '" data-index="' + index + '" data-dir="1">Down</button></span></div>';
          }).join("");
          return '<article class="card"><h3>' + R.esc(pl.name) + '</h3><button type="button" class="btn btn-quiet" data-action="pl-shuffle" data-id="' + R.esc(pl.id) + '">Shuffle</button>' + rows + "</article>";
        }).join("") + "</div>";
    }
    return null;
  }

  function myAction(ctx) {
    if (!R || !ctx) return null;
    var name = ctx.action;
    var btn = ctx.btn;
    var id = btn ? (btn.getAttribute("data-id") || "") : "";
    if (name === "new-series") {
      R.openModal(R.modalWrap("New series", '<form data-form="series"><label>Name<input name="name" required maxlength="40"></label><button class="btn btn-primary" type="submit">Create</button></form>'));
      return true;
    }
    if (name === "delete-series") {
      R.state.series = (R.state.series || []).filter(function (s) { return s.id !== id; });
      R.save();
      if (R.route().name === "series" && R.route().a) location.hash = "#/series";
      else R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "series-add") {
      var choices = (R.state.series || []).map(function (s) {
        return '<option value="' + R.esc(s.id) + '">' + R.esc(s.name) + "</option>";
      }).join("");
      if (!choices) { R.toast("Create a series first."); location.hash = "#/series"; return true; }
      R.openModal(R.modalWrap("Add to a series", '<form data-form="series-add"><input type="hidden" name="post" value="' + R.esc(id) + '"><label>Series<select name="series">' + choices + '</select></label><button class="btn btn-primary" type="submit">Add</button></form>'));
      return true;
    }
    if (name === "series-remove") {
      var series = findBy(R.state.series || [], btn.getAttribute("data-series"));
      if (!series) return true;
      series.postIds = (series.postIds || []).filter(function (pid) { return pid !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "new-template") {
      R.openModal(R.modalWrap("New template", '<form data-form="template"><label>Name<input name="name" required maxlength="40"></label><label>Text<textarea name="text" maxlength="2000" required></textarea></label><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "save-template") {
      var post = R.postById(id);
      if (!post || !post.text) { R.toast("That note has no text to save."); return true; }
      R.openModal(R.modalWrap("Save as template", '<form data-form="template"><label>Name<input name="name" required maxlength="40"></label><input type="hidden" name="text" value="' + R.esc(post.text) + '"><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "use-template") {
      var template = findBy(R.state.templates || [], id);
      if (!template) return true;
      R.state.composerDraft = template.text || "";
      R.ui.draft = template.text || "";
      R.save();
      R.toast("Template is in the composer");
      location.hash = "#/feed";
      return true;
    }
    if (name === "delete-template") {
      R.state.templates = (R.state.templates || []).filter(function (t) { return t.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "new-folder") {
      R.openModal(R.modalWrap("New folder", '<form data-form="folder"><label>Name<input name="name" required maxlength="40"></label><button class="btn btn-primary" type="submit">Create</button></form>'));
      return true;
    }
    if (name === "delete-folder") {
      R.state.folders = (R.state.folders || []).filter(function (f) { return f.id !== id; });
      if (R.state.folderItems) delete R.state.folderItems[id];
      R.save();
      if (R.route().a) location.hash = "#/folders";
      else R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "file-folder") {
      var kind = btn.getAttribute("data-kind") || "post";
      var folders = R.state.folders || [];
      if (!folders.length) { R.toast("Create a folder first."); location.hash = "#/folders"; return true; }
      var opts = folders.map(function (f) { return '<option value="' + R.esc(f.id) + '">' + R.esc(f.name) + "</option>"; }).join("");
      R.openModal(R.modalWrap("File in a folder", '<form data-form="folder-add"><input type="hidden" name="kind" value="' + R.esc(kind) + '"><input type="hidden" name="item" value="' + R.esc(id) + '"><label>Folder<select name="folder">' + opts + '</select></label><button class="btn btn-primary" type="submit">File</button></form>'));
      return true;
    }
    if (name === "folder-remove") {
      var fid = btn.getAttribute("data-folder");
      var kind = btn.getAttribute("data-kind");
      var bag = (R.state.folderItems || {})[fid] || [];
      R.state.folderItems[fid] = bag.filter(function (item) { return !(item.kind === kind && item.id === id); });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "share-group") {
      var note = R.postById(id);
      if (!note) return true;
      var groups = (R.state.groups || []).filter(function (g) { return R.isMember(g.id); });
      if (!groups.length) { R.toast("Join a group first."); return true; }
      var gopts = groups.map(function (g) { return '<option value="' + R.esc(g.id) + '">' + R.esc(g.name) + "</option>"; }).join("");
      R.openModal(R.modalWrap("Share into a group", '<form data-form="share-group"><input type="hidden" name="post" value="' + R.esc(id) + '"><p class="hint">This writes a new group note with the same text. It stays in this browser.</p><label>Group<select name="group">' + gopts + '</select></label><button class="btn btn-primary" type="submit">Share</button></form>'));
      return true;
    }
    if (name === "mute-thread") {
      R.state.mutedThreads = R.state.mutedThreads || [];
      var at = R.state.mutedThreads.indexOf(id);
      if (at >= 0) R.state.mutedThreads.splice(at, 1);
      else R.state.mutedThreads.push(id);
      R.save();
      R.toast(at >= 0 ? "Replies shown" : "Replies hidden on this note");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "new-story-draft") {
      R.openModal(R.modalWrap("Story draft", '<form data-form="story-draft"><label>Words<textarea name="text" maxlength="180"></textarea></label><label>Prompt<input name="prompt" maxlength="80" placeholder="Optional question for replies"></label><button class="btn btn-primary" type="submit">Save draft</button></form>'));
      return true;
    }
    if (name === "publish-draft") {
      var draft = findBy(R.state.storyDrafts || [], id);
      if (!draft) return true;
      R.state.stories.unshift({
        id: R.uid("s"),
        authorId: "me",
        text: draft.text || "",
        bg: draft.bg || "crimson",
        prompt: draft.prompt || "",
        poll: draft.poll || null,
        createdAt: Date.now()
      });
      R.state.storyDrafts = R.state.storyDrafts.filter(function (d) { return d.id !== id; });
      R.save();
      R.toast("Added to your story");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "delete-draft-story") {
      R.state.storyDrafts = (R.state.storyDrafts || []).filter(function (d) { return d.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "new-hfolder") {
      R.openModal(R.modalWrap("Highlight folder", '<form data-form="hfolder"><label>Name<input name="name" required maxlength="40"></label><button class="btn btn-primary" type="submit">Create</button></form>'));
      return true;
    }
    if (name === "delete-hfolder") {
      R.state.highlightFolders = (R.state.highlightFolders || []).filter(function (f) { return f.id !== id; });
      R.save();
      if (R.route().a) location.hash = "#/highlights";
      else R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "check-add") {
      R.openModal(R.modalWrap("Checklist item", '<form data-form="check-add"><input type="hidden" name="board" value="' + R.esc(id) + '"><label>Item<input name="text" maxlength="120" required></label><button class="btn btn-primary" type="submit">Add</button></form>'));
      return true;
    }
    if (name === "check-toggle") {
      var boardId = btn.getAttribute("data-board");
      checksOf(boardId).forEach(function (item) { if (item.id === id) item.done = !item.done; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "check-drop") {
      var bid = btn.getAttribute("data-board");
      R.state.checklists[bid] = checksOf(bid).filter(function (item) { return item.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "section-move") {
      var board = R.findBoard(btn.getAttribute("data-board"));
      if (!board || !board.sections) return true;
      var index = -1;
      for (var s = 0; s < board.sections.length; s++) if (board.sections[s].id === id) index = s;
      var dir = parseInt(btn.getAttribute("data-dir") || "1", 10) || 1;
      var swap = index + dir;
      if (index < 0 || swap < 0 || swap >= board.sections.length) return true;
      var tmp = board.sections[index];
      board.sections[index] = board.sections[swap];
      board.sections[swap] = tmp;
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "pin-note") {
      R.openModal(R.modalWrap("Pin note", '<form data-form="pin-note"><input type="hidden" name="pin" value="' + R.esc(id) + '"><label>Note<textarea name="text" maxlength="280" required></textarea></label><p class="hint">Saved on this pin in this browser.</p><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "group-note") {
      var g = R.findGroup(id);
      if (!g) return true;
      R.openModal(R.modalWrap("Private group note", '<form data-form="group-note"><input type="hidden" name="group" value="' + R.esc(id) + '"><label>Note<textarea name="text" maxlength="500">' + R.esc((R.state.groupNotes || {})[id] || "") + '</textarea></label><p class="hint">Only this browser keeps this note. It is not posted in the group.</p><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "accept-rules") {
      var rulesGroup = R.findGroup(id);
      if (!rulesGroup) return true;
      R.state.rulesAccepted = R.state.rulesAccepted || {};
      if (R.state.rulesAccepted[id]) delete R.state.rulesAccepted[id];
      else R.state.rulesAccepted[id] = Date.now();
      R.save();
      R.toast(R.state.rulesAccepted[id] ? "Marked as read on this device" : "Mark removed");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "announce-only") {
      R.ui.announceOnly = !R.ui.announceOnly;
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "task-toggle") {
      var eventId = btn.getAttribute("data-event");
      tasksOf(eventId).forEach(function (t) { if (t.id === id) t.done = !t.done; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "reminder-lead") {
      var min = parseInt(btn.getAttribute("data-min") || "10", 10);
      R.state.settings.reminderLead = min === 5 || min === 60 ? min : 10;
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "event-ics") {
      var one = null;
      (R.state.events || []).forEach(function (ev) { if (ev.id === id) one = ev; });
      if (!one) return true;
      downloadText("roses-event.ics", eventIcs([one]), "text/calendar");
      R.toast("Calendar file downloaded");
      return true;
    }
    if (name === "all-ics") {
      downloadText("roses-events.ics", eventIcs(R.state.events || []), "text/calendar");
      R.toast("Calendar file downloaded");
      return true;
    }
    if (name === "duplicate-event") {
      var src = null;
      (R.state.events || []).forEach(function (ev) { if (ev.id === id) src = ev; });
      if (!src) return true;
      R.state.events.unshift({
        id: R.uid("e"),
        name: src.name,
        details: src.details || "",
        where: src.where || "",
        when: src.when + 7 * 24 * 60 * 60 * 1000,
        createdBy: "me",
        createdAt: Date.now(),
        groupId: src.groupId || "",
        live: !!src.live
      });
      R.save();
      R.toast("Copied to one week later");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "clip-note") {
      var existing = (R.state.clipNotes || {})[id] || "";
      R.openModal(R.modalWrap("Private clip note", '<form data-form="clip-note"><input type="hidden" name="video" value="' + R.esc(id) + '"><label>Note<textarea name="text" maxlength="500">' + R.esc(existing) + '</textarea></label><p class="hint">This is not the caption. It stays on this device.</p><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "clip-mark") {
      var player = currentPlayer();
      var fraction = player && typeof player.p === "number" ? player.p : 0;
      R.openModal(R.modalWrap("Marker", '<form data-form="clip-mark"><input type="hidden" name="video" value="' + R.esc(id) + '"><input type="hidden" name="at" value="' + fraction + '"><p class="meta">At ' + Math.round(fraction * 100) + '% of the clip that is open.</p><label>Name<input name="label" maxlength="40" required></label><button class="btn btn-primary" type="submit">Save marker</button></form>'));
      return true;
    }
    if (name === "jump-mark") {
      var vid = btn.getAttribute("data-video");
      var mark = findBy((R.state.clipMarkers || {})[vid] || [], id);
      var card = document.querySelector('.stage .vcard[data-video="' + vid + '"]');
      if (mark && card && card._player && card._player.seek) card._player.seek(mark.at);
      return true;
    }
    if (name === "drop-mark") {
      var videoId = btn.getAttribute("data-video");
      R.state.clipMarkers[videoId] = ((R.state.clipMarkers || {})[videoId] || []).filter(function (m) { return m.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "sleep-timer") {
      var mins = parseInt(btn.getAttribute("data-min") || "0", 10);
      if (R.ui.sleepTimer) clearTimeout(R.ui.sleepTimer);
      R.ui.sleepTimer = 0;
      if (!mins) { R.toast("Sleep timer off"); return true; }
      R.ui.sleepTimer = setTimeout(function () {
        var cards = document.querySelectorAll(".stage .vcard");
        for (var i = 0; i < cards.length; i++) if (cards[i]._player && cards[i]._player.pause) cards[i]._player.pause();
        R.toast("Sleep timer paused the clip");
      }, mins * 60 * 1000);
      R.toast("Pauses the open clip in " + mins + " min");
      return true;
    }
    if (name === "loop-mark") {
      var which = btn.getAttribute("data-which");
      var playing = currentPlayer();
      var point = playing && typeof playing.p === "number" ? playing.p : 0;
      if (which === "a") R.ui.loopA = point;
      else if (which === "b") R.ui.loopB = point;
      else { R.ui.loopA = null; R.ui.loopB = null; }
      ensureLoopWatch();
      R.toast(which === "clear" ? "A-B loop cleared" : "Marked " + which.toUpperCase() + " at " + Math.round(point * 100) + "%");
      return true;
    }
    if (name === "pl-move") {
      var pl = findBy(R.state.playlists || [], btn.getAttribute("data-list"));
      if (!pl) return true;
      var index = parseInt(btn.getAttribute("data-index") || "0", 10);
      var dir = parseInt(btn.getAttribute("data-dir") || "1", 10);
      var ids = pl.videoIds || [];
      var j = index + dir;
      if (j < 0 || j >= ids.length) return true;
      var swap = ids[index];
      ids[index] = ids[j];
      ids[j] = swap;
      pl.videoIds = ids;
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "pl-shuffle") {
      var list = findBy(R.state.playlists || [], id);
      if (!list || !list.videoIds || list.videoIds.length < 2) { R.toast("Add at least two clips first."); return true; }
      var arr = list.videoIds.slice();
      for (var n = arr.length - 1; n > 0; n--) {
        var k = Math.floor(Math.random() * (n + 1));
        var hold = arr[n];
        arr[n] = arr[k];
        arr[k] = hold;
      }
      list.videoIds = arr;
      R.save();
      R.toast("Playlist order shuffled");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "save-title") {
      var title = (R.live && R.live.title) || btn.getAttribute("data-title") || "";
      title = String(title).trim().slice(0, 80);
      if (!title) { R.toast("There is no title to save."); return true; }
      R.state.savedTitles = R.state.savedTitles || [];
      if (R.state.savedTitles.indexOf(title) < 0) R.state.savedTitles.unshift(title);
      if (R.state.savedTitles.length > 12) R.state.savedTitles.length = 12;
      R.save();
      R.toast("Title saved on this device");
      return true;
    }
    if (name === "use-title") {
      var chosen = btn.getAttribute("data-title") || "";
      if (R.live && chosen) {
        R.live.title = chosen;
        if (window.RosesLiveNet && window.RosesLiveNet.updateHost) window.RosesLiveNet.updateHost({ title: chosen });
        R.toast("Title updated");
      } else R.toast(chosen ? "Saved. It applies when you rename a live." : "No title");
      return true;
    }
    if (name === "cue-toggle") {
      (R.state.cues || []).forEach(function (c) { if (c.id === id) c.done = !c.done; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "cue-drop") {
      R.state.cues = (R.state.cues || []).filter(function (c) { return c.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "add-chapter") {
      if (!R.live) { R.toast("Add a chapter while you are broadcasting."); return true; }
      var elapsed = Date.now() - R.live.startedAt;
      R.openModal(R.modalWrap("Chapter", '<form data-form="chapter"><p class="meta">At ' + R.esc(R.formatDuration(elapsed)) + '</p><input type="hidden" name="at" value="' + elapsed + '"><label>Name<input name="name" maxlength="60" required></label><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "mark-question") {
      var key = btn.getAttribute("data-key") || id;
      R.state.questionState = R.state.questionState || {};
      R.state.questionState[key] = R.state.questionState[key] === "answered" ? "open" : "answered";
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "export-chat") {
      var transcript = findBy(R.state.transcripts || [], id);
      if (!transcript) return true;
      var text = (transcript.lines || []).map(function (line) {
        return (line.name || "Creator") + ": " + (line.text || "");
      }).join("\n");
      downloadText("roses-live-chat.txt", text || "");
      R.toast("Chat file downloaded");
      return true;
    }
    if (name === "countdown") {
      var mins = parseInt(btn.getAttribute("data-min") || "5", 10);
      if (R.ui.countdown) clearInterval(R.ui.countdown);
      var end = Date.now() + mins * 60 * 1000;
      var node = document.getElementById("live-countdown");
      if (!node) {
        var side = document.querySelector(".live-side");
        if (side) {
          node = document.createElement("p");
          node.id = "live-countdown";
          node.className = "live-pin";
          side.insertBefore(node, side.firstChild);
        }
      }
      function tick() {
        var left = end - Date.now();
        if (!node) return;
        if (left <= 0) {
          node.textContent = "Timer done";
          clearInterval(R.ui.countdown);
          return;
        }
        node.textContent = "Timer " + R.formatDuration(left);
      }
      tick();
      R.ui.countdown = setInterval(tick, 1000);
      return true;
    }
    if (name === "friend-note") {
      var current = (R.state.friendNotes || {})[id] || "";
      R.openModal(R.modalWrap("Private note", '<form data-form="friend-note"><input type="hidden" name="person" value="' + R.esc(id) + '"><label>Note<textarea name="text" maxlength="280">' + R.esc(current) + '</textarea></label><p class="hint">Only this browser can read this. It is not sent to them.</p><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "drop-link") {
      var index = parseInt(btn.getAttribute("data-index") || "-1", 10);
      var links = R.getMe().links || [];
      if (index >= 0) links.splice(index, 1);
      R.getMe().links = links;
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "comment-edit") {
      var entity = btn.getAttribute("data-entity");
      var list = (R.state.comments || {})[entity] || [];
      var comment = findBy(list, id);
      if (!comment || comment.authorId !== "me") return true;
      R.openModal(R.modalWrap("Edit comment", '<form data-form="comment-edit"><input type="hidden" name="entity" value="' + R.esc(entity) + '"><input type="hidden" name="id" value="' + R.esc(id) + '"><label>Comment<textarea name="text" maxlength="500" required>' + R.esc(comment.text || "") + '</textarea></label><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "board-copy") {
      var source = R.findBoard(id);
      if (!source) return true;
      var copyId = R.uid("board");
      var sections = (source.sections || []).map(function (sec) { return { id: R.uid("sec"), name: sec.name, from: sec.id }; });
      R.state.boards.unshift({
        id: copyId,
        name: source.name + " copy",
        description: source.description || "",
        secret: !!source.secret,
        sections: sections.map(function (sec) { return { id: sec.id, name: sec.name }; }),
        createdAt: Date.now()
      });
      (R.state.pins || []).slice().forEach(function (pin) {
        if (pin.boardId !== source.id) return;
        var sectionId = "";
        sections.forEach(function (sec) { if (sec.from === pin.sectionId) sectionId = sec.id; });
        R.state.pins.push({
          id: R.uid("pin"),
          boardId: copyId,
          kind: pin.kind,
          refId: pin.refId,
          note: pin.note || "",
          order: pin.order || Date.now(),
          createdAt: Date.now(),
          sectionId: sectionId
        });
      });
      R.save();
      R.toast("Board copied with the same pins");
      location.hash = "#/boards/" + copyId;
      return true;
    }
    if (name === "search-board") {
      R.ui.boardQuery = R.ui.boardQuery ? "" : (btn.getAttribute("data-q") || " ");
      return true;
    }
    return null;
  }

  function myForm(ctx) {
    if (!R || !ctx) return null;
    var kind = ctx.kind;
    var data = ctx.data || {};
    if (kind === "series") {
      var name = (data.name || "").trim();
      if (!name) { R.toast("Name the series."); return true; }
      R.state.series = R.state.series || [];
      R.state.series.unshift({ id: R.uid("series"), name: name.slice(0, 40), postIds: [], createdAt: Date.now() });
      R.save();
      R.closeModal();
      R.toast("Series created");
      if (R.route().name !== "series") location.hash = "#/series";
      else R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "series-add") {
      var series = findBy(R.state.series || [], data.series);
      if (!series || !R.postById(data.post)) { R.toast("Choose a series."); return true; }
      series.postIds = series.postIds || [];
      if (series.postIds.indexOf(data.post) < 0) series.postIds.push(data.post);
      R.save();
      R.closeModal();
      R.toast("Added to " + series.name);
      return true;
    }
    if (kind === "template") {
      var tname = (data.name || "").trim();
      var text = data.text || "";
      if (!tname || !String(text).trim()) { R.toast("Add a name and some text."); return true; }
      R.state.templates = R.state.templates || [];
      R.state.templates.unshift({ id: R.uid("tpl"), name: tname.slice(0, 40), text: String(text).slice(0, 2000), createdAt: Date.now() });
      R.save();
      R.closeModal();
      R.toast("Template saved");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "folder") {
      var fname = (data.name || "").trim();
      if (!fname) { R.toast("Name the folder."); return true; }
      R.state.folders = R.state.folders || [];
      R.state.folders.unshift({ id: R.uid("folder"), name: fname.slice(0, 40), createdAt: Date.now() });
      R.save();
      R.closeModal();
      R.toast("Folder created");
      if (R.route().name !== "folders") location.hash = "#/folders";
      else R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "folder-add") {
      R.state.folderItems = R.state.folderItems || {};
      var items = R.state.folderItems[data.folder] || [];
      var exists = false;
      items.forEach(function (item) { if (item.kind === data.kind && item.id === data.item) exists = true; });
      if (!exists) items.push({ kind: data.kind, id: data.item });
      R.state.folderItems[data.folder] = items;
      R.save();
      R.closeModal();
      R.toast("Filed in the folder");
      return true;
    }
    if (kind === "share-group") {
      var original = R.postById(data.post);
      var group = R.findGroup(data.group);
      if (!original || !group || !R.isMember(group.id)) { R.toast("Join that group first."); return true; }
      R.state.posts.unshift({
        id: R.uid("p"),
        authorId: "me",
        groupId: group.id,
        kind: "note",
        text: original.text || "",
        tags: original.tags || [],
        shareToFeed: false,
        sharedFrom: original.id,
        createdAt: Date.now()
      });
      R.save();
      R.closeModal();
      R.toast("Shared into " + group.name);
      return true;
    }
    if (kind === "story-draft") {
      R.state.storyDrafts = R.state.storyDrafts || [];
      R.state.storyDrafts.unshift({
        id: R.uid("sd"),
        text: (data.text || "").trim().slice(0, 180),
        prompt: (data.prompt || "").trim().slice(0, 80),
        bg: "crimson",
        at: Date.now()
      });
      R.save();
      R.closeModal();
      R.toast("Draft saved");
      if (R.route().name !== "drafts") location.hash = "#/drafts";
      else R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "hfolder") {
      var hname = (data.name || "").trim();
      if (!hname) { R.toast("Name the folder."); return true; }
      R.state.highlightFolders = R.state.highlightFolders || [];
      R.state.highlightFolders.unshift({ id: R.uid("hf"), name: hname.slice(0, 40), ids: [], createdAt: Date.now() });
      R.save();
      R.closeModal();
      R.toast("Folder created");
      if (R.route().name !== "highlights") location.hash = "#/highlights";
      else R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "hfolder-add") {
      var folder = findBy(R.state.highlightFolders || [], data.folder);
      if (!folder || !data.highlight) return true;
      folder.ids = folder.ids || [];
      if (folder.ids.indexOf(data.highlight) < 0) folder.ids.push(data.highlight);
      R.save();
      R.toast("Added");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "check-add") {
      var text = (data.text || "").trim();
      if (!text || !R.findBoard(data.board)) { R.toast("Write an item."); return true; }
      checksOf(data.board).push({ id: R.uid("chk"), text: text.slice(0, 120), done: false });
      R.save();
      R.closeModal();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "pin-note") {
      var note = (data.text || "").trim();
      if (!note) { R.toast("Write a note."); return true; }
      notesOf(data.pin).unshift({ id: R.uid("pn"), text: note.slice(0, 280), at: Date.now() });
      R.save();
      R.closeModal();
      R.toast("Saved on the pin");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "group-note") {
      R.state.groupNotes = R.state.groupNotes || {};
      R.state.groupNotes[data.group] = (data.text || "").trim().slice(0, 500);
      R.save();
      R.closeModal();
      R.toast("Private note saved");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "event-task") {
      var task = (data.text || "").trim();
      if (!task) { R.toast("Write a task."); return true; }
      tasksOf(data.event).push({ id: R.uid("task"), text: task.slice(0, 120), done: false });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "cue-add") {
      var cue = (data.text || "").trim();
      if (!cue) { R.toast("Write a cue."); return true; }
      R.state.cues = R.state.cues || [];
      R.state.cues.push({ id: R.uid("cue"), text: cue.slice(0, 140), done: false });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "chapter") {
      var chapter = (data.name || "").trim();
      if (!chapter) { R.toast("Name the chapter."); return true; }
      R.state.chapterLog = R.state.chapterLog || [];
      R.state.chapterLog.push({ id: R.uid("ch"), name: chapter.slice(0, 60), at: parseInt(data.at, 10) || 0 });
      R.save();
      R.closeModal();
      R.toast("Chapter saved for this live");
      return true;
    }
    if (kind === "clip-note") {
      R.state.clipNotes = R.state.clipNotes || {};
      R.state.clipNotes[data.video] = (data.text || "").trim().slice(0, 500);
      R.save();
      R.closeModal();
      R.toast("Private note saved");
      return true;
    }
    if (kind === "clip-mark") {
      var label = (data.label || "").trim();
      if (!label) { R.toast("Name the marker."); return true; }
      R.state.clipMarkers = R.state.clipMarkers || {};
      var marks = R.state.clipMarkers[data.video] || [];
      marks.push({ id: R.uid("mk"), label: label.slice(0, 40), at: Math.max(0, Math.min(1, Number(data.at) || 0)) });
      R.state.clipMarkers[data.video] = marks;
      R.save();
      R.closeModal();
      R.toast("Marker saved");
      return true;
    }
    if (kind === "add-link") {
      var url = safeUrl(data.url);
      var label = (data.label || "").trim();
      if (!url || !label) { R.toast("Use a name and an http or https link."); return true; }
      var me = R.getMe();
      me.links = me.links || [];
      me.links.push({ label: label.slice(0, 40), url: url });
      if (me.links.length > 8) me.links = me.links.slice(0, 8);
      R.save();
      R.toast("Link added");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "friend-note") {
      R.state.friendNotes = R.state.friendNotes || {};
      R.state.friendNotes[data.person] = (data.text || "").trim().slice(0, 280);
      R.save();
      R.closeModal();
      R.toast("Private note saved");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "comment-edit") {
      var list = (R.state.comments || {})[data.entity] || [];
      var comment = findBy(list, data.id);
      var next = (data.text || "").trim();
      if (!comment || comment.authorId !== "me" || !next) { R.toast("The comment needs text."); return true; }
      comment.text = next.slice(0, 500);
      comment.editedAt = Date.now();
      R.save();
      R.closeModal();
      R.toast("Comment updated");
      var node = document.querySelector('#comment-list [data-comment="' + data.id + '"]');
      if (node) node.textContent = comment.text;
      return true;
    }
    if (kind === "import-pick") {
      var input = ctx.form && ctx.form.querySelector('input[type="file"]');
      var file = input && input.files && input.files[0];
      if (!file) { R.toast("Choose a JSON file."); return true; }
      var reader = new FileReader();
      reader.onload = function () {
        var parsed = null;
        try { parsed = JSON.parse(String(reader.result || "")); } catch (e) { parsed = null; }
        if (!parsed || parsed.version !== 1 || !parsed.profiles || !parsed.profiles.me) {
          R.toast("That file is not a Roses browser copy.");
          return;
        }
        var posts = (parsed.posts || []).length;
        var videos = (parsed.videos || []).length;
        R.ui.importFile = parsed;
        R.ui.importSummary = '<div class="card"><p>This file has ' + posts + ' notes and ' + videos + ' clip records.</p><p class="hint">Replacing will use this text and drop the text currently saved here. Photos already in this browser stay in their own store.</p><button type="button" class="btn btn-primary" data-action="import-apply">Replace text in this browser</button></div>';
        R.fillView({ keepScroll: true });
      };
      reader.readAsText(file);
      return true;
    }
    if (kind === "board-find") {
      R.ui.boardQuery = (data.q || "").trim().slice(0, 80);
      R.fillView({ keepScroll: true });
      return true;
    }
    return null;
  }

  function questionsBlock() {
    var lines = [];
    var session = R.live || R.watch;
    if (session && session.chat) lines = session.chat;
    else if ((R.state.transcripts || [])[0]) lines = R.state.transcripts[0].lines || [];
    var qs = [];
    lines.forEach(function (line) {
      var text = String(line.text || "");
      if (text.indexOf("Q:") === 0 || text.charAt(0) === "?") qs.push(line);
    });
    if (!qs.length) return "";
    return "<h3>Questions</h3>" + qs.map(function (line) {
      var key = (line.id || "") + "|" + (line.at || "") + "|" + String(line.text || "").slice(0, 40);
      var state = (R.state.questionState || {})[key] || "open";
      return '<div class="search-row"><strong>' + R.esc(line.name || "Creator") + "</strong><span>" + R.esc(line.text || "") + '</span><button type="button" class="btn btn-quiet" data-action="mark-question" data-key="' + R.esc(key) + '">' + (state === "answered" ? "Answered" : "Mark answered") + "</button></div>";
    }).join("");
  }

  window.RosesExpand = {
    attach: function (api) {
      if (prev.attach) prev.attach(api);
      R = api;
      ensureLoopWatch();
    },
    afterBoot: function () {
      if (prev.afterBoot) prev.afterBoot();
      ensureLoopWatch();
    },
    view: function (route) {
      var mine = myView(route);
      if (typeof mine === "string") return mine;
      return call("view", route);
    },
    action: function (ctx) {
      var mine = myAction(ctx);
      if (mine === true) return true;
      if (ctx && ctx.action === "import-apply" && R && R.ui.importFile) {
        try {
          localStorage.setItem("roses.app.v1", JSON.stringify(R.ui.importFile));
        } catch (e) {
          R.toast("This browser blocked saving the file.");
          return true;
        }
        R.toast("Replaced. Reloading.");
        location.reload();
        return true;
      }
      var result = call("action", ctx);
      if (ctx && ctx.action === "clip-more" && ctx.btn) {
        var row = document.querySelector("#modal-root .row");
        var vid = ctx.btn.getAttribute("data-id") || "";
        if (row && vid) {
          row.insertAdjacentHTML("beforeend",
            '<button type="button" class="btn btn-quiet" data-action="clip-note" data-id="' + R.esc(vid) + '">Private note</button>' +
            '<button type="button" class="btn btn-quiet" data-action="clip-mark" data-id="' + R.esc(vid) + '">Marker</button>' +
            '<button type="button" class="btn btn-quiet" data-action="loop-mark" data-which="a">Set A</button>' +
            '<button type="button" class="btn btn-quiet" data-action="loop-mark" data-which="b">Set B</button>' +
            '<button type="button" class="btn btn-quiet" data-action="loop-mark" data-which="clear">Clear A-B</button>' +
            '<button type="button" class="btn btn-quiet" data-action="sleep-timer" data-min="15">Sleep 15 min</button>' +
            '<button type="button" class="btn btn-quiet" data-action="sleep-timer" data-min="0">Sleep off</button>');
        }
      }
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
      if (p.sharedFrom) extra += '<p class="meta">Shared from your note into a group.</p>';
      if (p.prompt) extra += '<p class="meta">Prompt · ' + R.esc(p.prompt) + "</p>";
      var marks = (R.state.clipMarkers || {})[p.id];
      if (marks && marks.length) {
        extra += marks.map(function (m) {
          return '<button type="button" class="btn btn-quiet" data-action="jump-mark" data-video="' + R.esc(p.id) + '" data-id="' + R.esc(m.id) + '">' + R.esc(m.label) + " · " + Math.round(m.at * 100) + "%</button>";
        }).join(" ");
      }
      return extra + base;
    },
    postButtons: function (p) {
      var base = call("postButtons", p) || "";
      if (!R || !p || p.replyTo) return base;
      var muted = (R.state.mutedThreads || []).indexOf(p.id) >= 0;
      return base +
        '<button type="button" class="btn btn-quiet" data-action="series-add" data-id="' + R.esc(p.id) + '">Series</button>' +
        '<button type="button" class="btn btn-quiet" data-action="save-template" data-id="' + R.esc(p.id) + '">Template</button>' +
        '<button type="button" class="btn btn-quiet" data-action="file-folder" data-kind="post" data-id="' + R.esc(p.id) + '">Folder</button>' +
        '<button type="button" class="btn btn-quiet" data-action="share-group" data-id="' + R.esc(p.id) + '">To group</button>' +
        '<button type="button" class="btn btn-quiet" data-action="mute-thread" data-id="' + R.esc(p.id) + '">' + (muted ? "Show replies" : "Hide replies") + "</button>";
    },
    hideThread: function (p) {
      if (!R || !p) return false;
      return (R.state.mutedThreads || []).indexOf(p.id) >= 0;
    },
    videoButtons: function (v) {
      return call("videoButtons", v);
    },
    feedChrome: function () {
      var base = call("feedChrome") || "";
      return base + '<div class="row feed-tools"><a class="btn btn-quiet" href="#/series">Series</a><a class="btn btn-quiet" href="#/templates">Templates</a><a class="btn btn-quiet" href="#/folders">Folders</a><a class="btn btn-quiet" href="#/drafts">Story drafts</a><a class="btn btn-quiet" href="#/digest">Group digest</a></div>';
    },
    nowExtra: function () {
      var base = call("nowExtra") || "";
      var cues = (R && R.state.cues) || [];
      var open = 0;
      cues.forEach(function (c) { if (!c.done) open++; });
      return base + '<a class="now-card" href="#/desk"><strong>Live desk</strong><span>' + open + " cues open</span></a>" +
        '<a class="now-card" href="#/prep"><strong>Event tasks</strong><span>Checklists you wrote</span></a>';
    },
    profileHead: function (person) {
      var base = call("profileHead", person) || "";
      if (!R || !person) return base;
      if (person.id === "me") {
        var links = (person.links || []).map(function (link) {
          return '<a href="' + R.esc(link.url) + '" target="_blank" rel="noopener noreferrer">' + R.esc(link.label || link.url) + "</a>";
        }).join(" · ");
        return base + (links ? "<p>" + links + "</p>" : "") + '<p class="meta"><a href="#/links">Links</a> · <a href="#/close">Close friends</a> · <a href="#/series">Series</a></p>';
      }
      var note = (R.state.friendNotes || {})[person.id] || "";
      return base + '<p class="meta">' + (note ? R.esc(note) : "No private note.") + ' <button type="button" class="btn btn-quiet" data-action="friend-note" data-id="' + R.esc(person.id) + '">Private note</button></p>';
    },
    profileBody: function (ctx) { return call("profileBody", ctx); },
    profileTabLinks: function (person) { return call("profileTabLinks", person); },
    profileActions: function (person) { return call("profileActions", person); },
    groupTop: function (g) {
      var base = call("groupTop", g) || "";
      if (!R || !g) return base;
      var accepted = (R.state.rulesAccepted || {})[g.id];
      var note = (R.state.groupNotes || {})[g.id];
      return base + '<div class="row"><button type="button" class="btn btn-quiet" data-action="announce-only">' + (R.ui.announceOnly ? "All posts" : "Announcements") + '</button><button type="button" class="btn btn-quiet" data-action="group-note" data-id="' + R.esc(g.id) + '">Private note</button><button type="button" class="btn btn-quiet" data-action="accept-rules" data-id="' + R.esc(g.id) + '">' + (accepted ? "Rules marked read" : "Mark rules read") + '</button><a class="btn btn-quiet" href="#/digest">Digest</a></div>' +
        (note ? '<p class="hint">Private note: ' + R.esc(note) + "</p>" : "") + questionsBlock();
    },
    keepGroupPost: function (ctx) {
      if (R && R.ui.announceOnly && ctx && ctx.post && !ctx.post.announcement) return false;
      var prior = call("keepGroupPost", ctx);
      if (prior === false) return false;
      return true;
    },
    boardChrome: function (board) {
      var base = call("boardChrome", board) || "";
      if (!R || !board) return base;
      var items = checksOf(board.id);
      var done = 0;
      items.forEach(function (item) { if (item.done) done++; });
      var list = items.map(function (item) {
        return '<label class="task-row"><input type="checkbox" data-action="check-toggle" data-board="' + R.esc(board.id) + '" data-id="' + R.esc(item.id) + '"' + (item.done ? " checked" : "") + "><span>" + R.esc(item.text) + '</span> <button type="button" class="btn btn-quiet" data-action="check-drop" data-board="' + R.esc(board.id) + '" data-id="' + R.esc(item.id) + '">Remove</button></label>';
      }).join("");
      var sections = (board.sections || []).map(function (sec) {
        return '<span class="row"><span>' + R.esc(sec.name) + '</span><button type="button" class="btn btn-quiet" data-action="section-move" data-board="' + R.esc(board.id) + '" data-id="' + R.esc(sec.id) + '" data-dir="-1">Up</button><button type="button" class="btn btn-quiet" data-action="section-move" data-board="' + R.esc(board.id) + '" data-id="' + R.esc(sec.id) + '" data-dir="1">Down</button></span>';
      }).join("");
      var query = R.ui.boardQuery || "";
      return base + '<div class="row"><button type="button" class="btn btn-quiet" data-action="check-add" data-id="' + R.esc(board.id) + '">Add checklist item</button><button type="button" class="btn btn-quiet" data-action="board-copy" data-id="' + R.esc(board.id) + '">Copy board</button></div>' +
        '<form class="row" data-form="board-find"><input name="q" value="' + R.esc(query) + '" maxlength="80" aria-label="Search this board" placeholder="Search pins"><button class="btn btn-quiet" type="submit">Search</button></form>' +
        "<h3>Checklist " + done + " of " + items.length + "</h3>" + (list || '<p class="empty">No checklist items.</p>') +
        (sections ? "<h3>Section order</h3>" + sections : "");
    },
    keepPin: function (ctx) {
      var prior = call("keepPin", ctx);
      if (prior === false) return false;
      if (!R || !R.ui.boardQuery || !ctx || !ctx.pin) return true;
      var q = String(R.ui.boardQuery).toLowerCase();
      var pin = ctx.pin;
      var blob = pin.note || "";
      if (pin.kind === "video") {
        var v = R.videoById(pin.refId);
        if (v) blob += " " + (v.title || "") + " " + (v.caption || "");
      } else {
        var post = R.postById(pin.refId);
        if (post) blob += " " + (post.text || "");
      }
      notesOf(pin.id).forEach(function (n) { blob += " " + n.text; });
      return blob.toLowerCase().indexOf(q) >= 0;
    },
    pinTools: function (entry) {
      var base = call("pinTools", entry) || "";
      if (!R || !entry || !entry.pinId) return base;
      var notes = notesOf(entry.pinId);
      var list = notes.slice(0, 3).map(function (n) { return '<p class="meta">' + R.esc(n.text) + "</p>"; }).join("");
      return base + '<button type="button" class="btn btn-quiet" data-action="pin-note" data-id="' + R.esc(entry.pinId) + '">Note</button>' + list;
    },
    eventExtra: function (ev) {
      var base = call("eventExtra", ev) || "";
      if (!ev) return base;
      var mine = ev.createdBy === "me";
      return base + '<button type="button" class="btn btn-quiet" data-action="event-ics" data-id="' + R.esc(ev.id) + '">Calendar file</button><a class="btn btn-quiet" href="#/prep/' + R.esc(ev.id) + '">Tasks</a>' +
        (mine ? '<button type="button" class="btn btn-quiet" data-action="duplicate-event" data-id="' + R.esc(ev.id) + '">Copy next week</button>' : "");
    },
    storyChrome: function (story) {
      var base = call("storyChrome", story) || "";
      if (!story || !story.prompt) return base;
      return '<p class="meta">Prompt · ' + R.esc(story.prompt) + "</p>" + base;
    },
    liveTools: function () {
      var base = call("liveTools") || "";
      if (!R || !R.live) return base;
      return base +
        '<button type="button" class="btn btn-quiet" data-action="save-title" style="color:white;border-color:rgba(255,255,255,.4)">Save title</button>' +
        '<button type="button" class="btn btn-quiet" data-action="add-chapter" style="color:white;border-color:rgba(255,255,255,.4)">Chapter</button>' +
        '<button type="button" class="btn btn-quiet" data-action="countdown" data-min="5" style="color:white;border-color:rgba(255,255,255,.4)">5 min</button>' +
        '<a class="btn btn-quiet" href="#/desk" style="color:white;border-color:rgba(255,255,255,.4)">Desk</a>';
    },
    liveEnded: function (info) {
      var result = call("liveEnded", info);
      if (R && R.state.transcripts && R.state.transcripts[0]) {
        R.state.transcripts[0].chapters = (R.state.chapterLog || []).slice();
        R.state.chapterLog = [];
        R.save();
      }
      return result;
    },
    libraryExtra: function () {
      var base = call("libraryExtra") || "";
      var latest = (R.state.transcripts || [])[0];
      var chapters = "";
      if (latest && latest.chapters && latest.chapters.length) {
        chapters = "<h3>Chapters on the latest live</h3>" + latest.chapters.map(function (ch) {
          return '<p class="meta">' + R.esc(R.formatDuration(ch.at || 0)) + " · " + R.esc(ch.name) + "</p>";
        }).join("");
      }
      var exportBtn = latest ? '<button type="button" class="btn btn-quiet" data-action="export-chat" data-id="' + R.esc(latest.id) + '">Download latest chat</button>' : "";
      return base + '<div class="row"><a class="btn btn-quiet" href="#/highlights">Highlight folders</a><a class="btn btn-quiet" href="#/drafts">Story drafts</a><a class="btn btn-quiet" href="#/desk">Live desk</a><a class="btn btn-quiet" href="#/import">Import JSON</a><a class="btn btn-quiet" href="#/folders">Folders</a><a class="btn btn-quiet" href="#/prep">Event tasks</a>' + exportBtn + '<button type="button" class="btn btn-quiet" data-action="all-ics">Download events</button></div>' + chapters;
    },
    findChrome: function (q) { return call("findChrome", q); },
    tagTools: function (tag) { return call("tagTools", tag); },
    replyBox: function (p) { return call("replyBox", p); },
    decoratePost: function (ctx) { return call("decoratePost", ctx); },
    keepPost: function (p) { return call("keepPost", p); },
    allowSend: function () { return call("allowSend"); },
    allowChat: function (item) { return call("allowChat", item); },
    onChat: function (item) { return call("onChat", item); },
    paintLivePin: function () { return call("paintLivePin"); },
    key: function (e) { return call("key", e); },
    feedLike: function (route) { return call("feedLike", route); },
    badgeCount: function () { return call("badgeCount"); },
    topbar: function () { return call("topbar"); },
    shareExtra: function (ctx) {
      var base = call("shareExtra", ctx) || "";
      if (!ctx) return base;
      if (ctx.kind === "video") return base + '<button type="button" class="btn btn-quiet" data-action="clip-note" data-id="' + R.esc(ctx.id) + '">Private note</button><button type="button" class="btn btn-quiet" data-action="file-folder" data-kind="video" data-id="' + R.esc(ctx.id) + '">Folder</button>';
      return base;
    }
  };
})();
