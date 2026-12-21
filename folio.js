/* Local outlines, scenes, ratings, and lists. Stored in this browser. */
(function () {
  "use strict";

  var prev = window.RosesExpand || {};
  var R = null;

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
  function linesOf(outline) {
    outline.lines = outline.lines || [];
    return outline.lines;
  }
  function attendOf(eventId) {
    R.state.attendance = R.state.attendance || {};
    R.state.attendance[eventId] = R.state.attendance[eventId] || [];
    return R.state.attendance[eventId];
  }

  function outlinesHTML() {
    var id = R.route().a;
    if (!id) {
      var list = (R.state.outlines || []).map(function (item) {
        var done = 0;
        (item.lines || []).forEach(function (line) { if (line.done) done++; });
        return '<article class="card"><h3><a href="#/outlines/' + R.esc(item.id) + '">' + R.esc(item.name) + "</a></h3><p class=\"meta\">" + done + " of " + (item.lines || []).length + ' lines done</p><button type="button" class="btn btn-quiet" data-action="outline-drop" data-id="' + R.esc(item.id) + '">Delete</button></article>';
      }).join("");
      return page("Outlines", "A line you check stays checked on this device. Posting makes a thread from the lines that still have text.",
        '<button type="button" class="btn btn-primary" data-action="outline-new">New outline</button>' +
        (list || '<p class="empty">No outlines yet.</p>'));
    }
    var outline = findBy(R.state.outlines || [], id);
    if (!outline) return page("Outlines", "", '<div class="empty-state"><h2>That outline is not on Roses.</h2></div>');
    var bits = linesOf(outline).map(function (line, index) {
      return '<div class="task-row"><label><input type="checkbox" data-action="outline-toggle" data-outline="' + R.esc(outline.id) + '" data-id="' + R.esc(line.id) + '"' + (line.done ? " checked" : "") + "><span>" + R.esc(line.text) + '</span></label><button type="button" class="btn btn-quiet" data-action="outline-line-move" data-outline="' + R.esc(outline.id) + '" data-index="' + index + '" data-dir="-1">Up</button><button type="button" class="btn btn-quiet" data-action="outline-line-drop" data-outline="' + R.esc(outline.id) + '" data-id="' + R.esc(line.id) + '">Remove</button></div>';
    }).join("");
    return page(outline.name, "Checked lines are the ones you marked.",
      '<p class="meta"><a href="#/outlines">All outlines</a></p>' +
      '<form class="row" data-form="outline-line"><input type="hidden" name="outline" value="' + R.esc(outline.id) + '"><input name="text" maxlength="200" aria-label="Line" placeholder="Line"><button class="btn btn-primary" type="submit">Add</button></form>' +
      (bits || '<p class="empty">No lines yet.</p>') +
      '<div class="row"><button type="button" class="btn btn-quiet" data-action="outline-export" data-id="' + R.esc(outline.id) + '">Download</button><button type="button" class="btn btn-quiet" data-action="outline-post" data-id="' + R.esc(outline.id) + '">Post as a thread</button></div>');
  }

  function scenesHTML() {
    var bits = (R.state.planScenes || []).map(function (scene, index) {
      return '<div class="task-row"><span><strong>' + scene.minutes + " min</strong> · " + R.esc(scene.name) + (scene.note ? " · " + R.esc(scene.note) : "") + '</span><button type="button" class="btn btn-quiet" data-action="plan-move" data-index="' + index + '" data-dir="-1">Up</button><button type="button" class="btn btn-quiet" data-action="plan-drop" data-id="' + R.esc(scene.id) + '">Remove</button></div>';
    }).join("");
    var total = 0;
    (R.state.planScenes || []).forEach(function (scene) { total += scene.minutes || 0; });
    return page("Scene plan", "A planned length for a live or a set. The total is the minutes you entered. This is not a public live.",
      '<form class="row" data-form="plan-add"><input name="name" maxlength="60" aria-label="Scene" placeholder="Scene" required><input name="minutes" type="number" min="1" max="180" value="5" aria-label="Minutes"><input name="note" maxlength="80" aria-label="Note" placeholder="Note"><button class="btn btn-primary" type="submit">Add</button></form>' +
      '<p class="meta">Total ' + total + " min</p>" +
      (bits || '<p class="empty">No scenes yet.</p>') +
      '<button type="button" class="btn btn-quiet" data-action="plan-export">Download</button>');
  }

  function ratingsHTML() {
    var videos = (R.state.videos || []).filter(function (v) { return v.authorId === "me"; });
    videos.sort(function (a, b) { return (b.myRating || 0) - (a.myRating || 0); });
    var bits = videos.map(function (v) {
      var stars = "";
      for (var n = 1; n <= 5; n++) {
        stars += '<button type="button" class="btn ' + ((v.myRating || 0) === n ? "btn-primary" : "btn-quiet") + '" data-action="my-rate" data-id="' + R.esc(v.id) + '" data-score="' + n + '">' + n + "</button>";
      }
      return '<article class="card"><h3><a href="#/v/' + R.esc(v.id) + '">' + R.esc(v.title || "Clip") + "</a></h3><div class=\"row\">" + stars + "</div></article>";
    }).join("");
    return page("Your ratings", "A number you set on a clip you posted. It is not a count of other people.",
      bits || '<p class="empty">Post a clip first.</p>');
  }

  function attendHTML() {
    var id = R.route().a;
    if (!id) {
      var list = (R.state.events || []).map(function (ev) {
        var n = attendOf(ev.id).length;
        return '<a class="search-row" href="#/attend/' + R.esc(ev.id) + '"><strong>' + R.esc(ev.name) + "</strong><span>" + n + " marked present</span></a>";
      }).join("");
      return page("Attendance", "You mark people who are already stored as group members or friends. The count is the boxes you checked.",
        list || '<p class="empty">Create an event first.</p>');
    }
    var ev = R.findEvent(id);
    if (!ev) return page("Attendance", "", '<div class="empty-state"><h2>That event is not on Roses.</h2></div>');
    var ids = [];
    var members = ev.groupId ? ((R.state.groupMembers || {})[ev.groupId] || []) : [];
    members.forEach(function (pid) { if (ids.indexOf(pid) < 0) ids.push(pid); });
    (R.state.friendIds || []).forEach(function (pid) { if (ids.indexOf(pid) < 0) ids.push(pid); });
    if (ids.indexOf("me") < 0) ids.unshift("me");
    var present = attendOf(ev.id);
    var bits = ids.map(function (pid) {
      var person = R.profile(pid);
      var name = person ? (person.name || person.handle || pid) : pid;
      var on = present.indexOf(pid) >= 0;
      return '<label class="task-row"><input type="checkbox" data-action="attend-toggle" data-event="' + R.esc(ev.id) + '" data-id="' + R.esc(pid) + '"' + (on ? " checked" : "") + "><span>" + R.esc(name) + "</span></label>";
    }).join("");
    return page(ev.name, present.length + " marked present on this device.",
      '<p class="meta"><a href="#/attend">All events</a> · ' + R.esc(R.formatWhen(ev.when)) + "</p>" + bits);
  }

  function historyHTML() {
    var bits = (R.state.composerHistory || []).map(function (item) {
      return '<article class="card"><p>' + R.esc(String(item.text || "").slice(0, 280)) + '</p><p class="meta">' + R.esc(R.ago(item.at)) + '</p><div class="row"><button type="button" class="btn btn-primary" data-action="composer-use" data-id="' + R.esc(item.id) + '">Use in composer</button><button type="button" class="btn btn-quiet" data-action="composer-drop" data-id="' + R.esc(item.id) + '">Delete</button></div></article>';
    }).join("");
    return page("Composer history", "Copies kept when you use Save draft on the feed. They stay on this device.",
      bits || '<p class="empty">Save a draft from the feed composer and a copy will be listed here.</p>');
  }

  function readingHTML() {
    var bits = (R.state.reading || []).map(function (item, index) {
      return '<div class="search-row"><a href="' + R.esc(item.url) + '" target="_blank" rel="noopener noreferrer"><strong>' + R.esc(item.title || item.url) + "</strong><span>" + R.esc(item.url) + '</span></a><span class="row"><button type="button" class="btn btn-quiet" data-action="reading-move" data-index="' + index + '" data-dir="-1">Up</button><button type="button" class="btn btn-quiet" data-action="reading-drop" data-id="' + R.esc(item.id) + '">Remove</button></span></div>';
    }).join("");
    return page("Reading list", "Links you save. Roses does not open them until you do, and it does not check that the page exists.",
      '<form data-form="reading-add"><label>Title<input name="title" maxlength="80" required></label><label>Link<input name="url" maxlength="200" placeholder="https://" required></label><button class="btn btn-primary" type="submit">Save link</button></form>' +
      (bits || '<p class="empty">No links saved.</p>'));
  }

  function checksHTML() {
    var boards = R.state.boards || [];
    var bits = boards.map(function (board) {
      var items = (R.state.checklists || {})[board.id] || [];
      if (!items.length) return "";
      var done = 0;
      items.forEach(function (item) { if (item.done) done++; });
      var rows = items.map(function (item) {
        return '<label class="task-row"><input type="checkbox" data-action="check-toggle" data-board="' + R.esc(board.id) + '" data-id="' + R.esc(item.id) + '"' + (item.done ? " checked" : "") + "><span>" + R.esc(item.text) + "</span></label>";
      }).join("");
      return '<article class="card"><h3><a href="#/boards/' + R.esc(board.id) + '">' + R.esc(board.name) + "</a></h3><p class=\"meta\">" + done + " of " + items.length + "</p>" + rows + "</article>";
    }).join("");
    return page("All checklists", "The same checklist items as on each board. Checking one updates that board.",
      bits || '<p class="empty">No board has a checklist yet.</p>');
  }

  function findfilesHTML() {
    var q = (R.ui && R.ui.fileQ) || "";
    var needle = q.toLowerCase();
    var hits = [];
    var files = R.state.groupFiles || {};
    Object.keys(files).forEach(function (gid) {
      (files[gid] || []).forEach(function (file) {
        var blob = (file.title || "") + " " + (file.text || "");
        if (!needle || blob.toLowerCase().indexOf(needle) >= 0) {
          var group = R.findGroup(gid);
          hits.push({ group: group ? group.name : "Group", file: file, gid: gid });
        }
      });
    });
    var bits = hits.map(function (hit) {
      return '<a class="search-row" href="#/files/' + R.esc(hit.gid) + '"><strong>' + R.esc(hit.file.title || "File") + "</strong><span>" + R.esc(hit.group) + "</span></a>";
    }).join("");
    return page("Find group files", "Searches titles and text of group files stored here.",
      '<form class="row" data-form="file-find"><input name="q" value="' + R.esc(q) + '" maxlength="80" aria-label="Search files"><button class="btn btn-quiet" type="submit">Search</button></form>' +
      '<p class="meta">' + hits.length + (hits.length === 1 ? " file" : " files") + "</p>" +
      (bits || '<p class="empty">No files matched.</p>'));
  }

  function bstacksHTML() {
    var id = R.route().a;
    if (!id) {
      var list = (R.state.boardStacks || []).map(function (stack) {
        return '<article class="card"><h3><a href="#/bstacks/' + R.esc(stack.id) + '">' + R.esc(stack.name) + "</a></h3><p class=\"meta\">" + (stack.boardIds || []).length + ' boards</p><button type="button" class="btn btn-quiet" data-action="bstack-drop" data-id="' + R.esc(stack.id) + '">Delete</button></article>';
      }).join("");
      return page("Board stacks", "A stack is a list of boards you already made. Deleting the stack does not delete the boards.",
        '<button type="button" class="btn btn-primary" data-action="bstack-new">New stack</button>' +
        (list || '<p class="empty">No stacks yet.</p>'));
    }
    var stack = findBy(R.state.boardStacks || [], id);
    if (!stack) return page("Board stacks", "", '<div class="empty-state"><h2>That stack is not on Roses.</h2></div>');
    var bits = (stack.boardIds || []).map(function (bid, index) {
      var board = R.findBoard(bid);
      return '<div class="task-row"><span>' + R.esc(board ? board.name : "Missing board") + '</span><button type="button" class="btn btn-quiet" data-action="bstack-move" data-stack="' + R.esc(stack.id) + '" data-index="' + index + '" data-dir="-1">Up</button><button type="button" class="btn btn-quiet" data-action="bstack-remove" data-stack="' + R.esc(stack.id) + '" data-id="' + R.esc(bid) + '">Remove</button></div>';
    }).join("");
    var opts = (R.state.boards || []).map(function (board) {
      return '<option value="' + R.esc(board.id) + '">' + R.esc(board.name) + "</option>";
    }).join("");
    return page(stack.name, "Boards in the order you put them.",
      '<p class="meta"><a href="#/bstacks">All stacks</a></p>' +
      (opts ? '<form class="row" data-form="bstack-add"><input type="hidden" name="stack" value="' + R.esc(stack.id) + '"><select name="board" aria-label="Board">' + opts + '</select><button class="btn btn-primary" type="submit">Add</button></form>' : "") +
      (bits || '<p class="empty">No boards in this stack.</p>'));
  }

  function mutedHTML() {
    var bits = (R.state.mutedThreads || []).map(function (id) {
      var post = R.postById(id);
      var title = post ? String(post.text || "Note").slice(0, 90) : "That note is gone";
      return '<div class="search-row"><span>' + R.esc(title) + '</span><button type="button" class="btn btn-quiet" data-action="mute-thread" data-id="' + R.esc(id) + '">Show replies</button></div>';
    }).join("");
    return page("Hidden replies", "Notes where you hid the replies. Showing them uses the same control as on the note.",
      bits || '<p class="empty">No note has its replies hidden.</p>');
  }

  function scheduleHTML() {
    var bits = (R.state.scheduled || []).map(function (item) {
      return '<article class="card"><p>' + R.esc(item.text || "") + '</p><p class="meta">Posts ' + R.esc(R.formatWhen(item.at)) + '</p><div class="row"><button type="button" class="btn btn-quiet" data-action="sched-edit" data-id="' + R.esc(item.id) + '">Edit text</button><button type="button" class="btn btn-quiet" data-action="drop-scheduled" data-id="' + R.esc(item.id) + '">Cancel</button></div></article>';
    }).join("");
    return page("Scheduled notes", "These post while Roses is open. Editing changes the text before that happens.",
      bits || '<p class="empty">Nothing is scheduled.</p>');
  }

  function extraTools() {
    function link(href, title, meta) {
      return '<a class="search-row" href="' + href + '"><strong>' + R.esc(title) + "</strong><span>" + R.esc(meta) + "</span></a>";
    }
    var outlines = (R.state.outlines || []).length;
    var scenes = (R.state.planScenes || []).length;
    return '<div class="page-wrap"><h3>Planning</h3><div class="cards"><article class="card">' +
      link("#/outlines", "Outlines", outlines + " outlines") +
      link("#/plans", "Scene plan", scenes + " scenes") +
      link("#/myratings", "Your ratings", "Numbers you set on your clips") +
      link("#/attend", "Attendance", "People you mark present") +
      link("#/chistory", "Composer history", ((R.state.composerHistory || []).length) + " copies") +
      link("#/reading", "Reading list", ((R.state.reading || []).length) + " links") +
      link("#/allchecks", "All checklists", "Every board checklist") +
      link("#/findfiles", "Find group files", "Search file text") +
      link("#/bstacks", "Board stacks", ((R.state.boardStacks || []).length) + " stacks") +
      link("#/muted", "Hidden replies", ((R.state.mutedThreads || []).length) + " notes") +
      link("#/schedules", "Scheduled notes", ((R.state.scheduled || []).length) + " waiting") +
      "</article></div></div>";
  }

  function myView(route) {
    if (!R || !route) return null;
    if (route.name === "tools") {
      var base = call("view", route) || "";
      return base + extraTools();
    }
    if (route.name === "outlines") return outlinesHTML();
    if (route.name === "plans") return scenesHTML();
    if (route.name === "myratings") return ratingsHTML();
    if (route.name === "attend") return attendHTML();
    if (route.name === "chistory") return historyHTML();
    if (route.name === "reading") return readingHTML();
    if (route.name === "allchecks") return checksHTML();
    if (route.name === "findfiles") return findfilesHTML();
    if (route.name === "bstacks") return bstacksHTML();
    if (route.name === "muted") return mutedHTML();
    if (route.name === "schedules") return scheduleHTML();
    return null;
  }

  function safeUrl(raw) {
    var v = String(raw || "").trim();
    if (!v) return "";
    if (!/^https?:\/\//i.test(v)) v = "https://" + v;
    if (!/^https?:\/\/[^\s]+$/i.test(v)) return "";
    return v.slice(0, 200);
  }

  function myAction(ctx) {
    if (!R || !ctx) return null;
    var name = ctx.action;
    var btn = ctx.btn;
    var id = btn ? (btn.getAttribute("data-id") || "") : "";
    if (name === "outline-new") {
      R.openModal(R.modalWrap("New outline", '<form data-form="outline-new"><label>Name<input name="name" maxlength="40" required></label><button class="btn btn-primary" type="submit">Create</button></form>'));
      return true;
    }
    if (name === "outline-drop") {
      R.state.outlines = (R.state.outlines || []).filter(function (item) { return item.id !== id; });
      R.save();
      if (R.route().a) location.hash = "#/outlines";
      else R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "outline-toggle") {
      var outline = findBy(R.state.outlines || [], btn.getAttribute("data-outline"));
      var line = outline ? findBy(linesOf(outline), id) : null;
      if (line) line.done = !line.done;
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "outline-line-move") {
      var host = findBy(R.state.outlines || [], btn.getAttribute("data-outline"));
      if (host && moveList(linesOf(host), parseInt(btn.getAttribute("data-index") || "0", 10), parseInt(btn.getAttribute("data-dir") || "1", 10))) {
        R.save();
        R.fillView({ keepScroll: true });
      }
      return true;
    }
    if (name === "outline-line-drop") {
      var owner = findBy(R.state.outlines || [], btn.getAttribute("data-outline"));
      if (owner) owner.lines = linesOf(owner).filter(function (line) { return line.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "outline-export") {
      var item = findBy(R.state.outlines || [], id);
      if (!item) return true;
      var text = item.name + "\n" + linesOf(item).map(function (line) { return (line.done ? "[done] " : "[ ] ") + line.text; }).join("\n");
      downloadText("roses-outline.txt", text);
      R.toast("Outline downloaded");
      return true;
    }
    if (name === "outline-post") {
      var source = findBy(R.state.outlines || [], id);
      if (!source) return true;
      var parts = linesOf(source).map(function (line) { return String(line.text || "").trim(); }).filter(Boolean);
      if (!parts.length) { R.toast("Add a line first."); return true; }
      var threadId = R.uid("th");
      var first = {
        id: R.uid("p"),
        authorId: "me",
        kind: "note",
        threadId: threadId,
        text: parts[0].slice(0, 500),
        tags: R.parseTags ? R.parseTags(parts[0]) : [],
        audience: "all",
        createdAt: Date.now()
      };
      R.state.posts.unshift(first);
      for (var i = 1; i < parts.length; i++) {
        R.state.posts.unshift({
          id: R.uid("p"),
          authorId: "me",
          kind: "note",
          threadId: threadId,
          text: parts[i].slice(0, 500),
          tags: R.parseTags ? R.parseTags(parts[i]) : [],
          audience: "all",
          createdAt: Date.now() + i
        });
      }
      R.save();
      R.toast("Posted " + parts.length + " notes in one thread");
      location.hash = "#/feed";
      return true;
    }
    if (name === "plan-move") {
      if (moveList(R.state.planScenes || [], parseInt(btn.getAttribute("data-index") || "0", 10), parseInt(btn.getAttribute("data-dir") || "1", 10))) {
        R.save();
        R.fillView({ keepScroll: true });
      }
      return true;
    }
    if (name === "plan-drop") {
      R.state.planScenes = (R.state.planScenes || []).filter(function (scene) { return scene.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "plan-export") {
      var total = 0;
      var lines = (R.state.planScenes || []).map(function (scene) {
        total += scene.minutes || 0;
        return scene.minutes + " min · " + scene.name + (scene.note ? " · " + scene.note : "");
      });
      lines.push("Total " + total + " min");
      downloadText("roses-scenes.txt", lines.join("\n"));
      R.toast("Scenes downloaded");
      return true;
    }
    if (name === "my-rate") {
      var video = R.videoById(id);
      var score = parseInt(btn.getAttribute("data-score") || "0", 10);
      if (!video || video.authorId !== "me" || score < 1 || score > 5) return true;
      video.myRating = video.myRating === score ? 0 : score;
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "attend-toggle") {
      var eventId = btn.getAttribute("data-event");
      var list = attendOf(eventId);
      var at = list.indexOf(id);
      if (at >= 0) list.splice(at, 1);
      else list.push(id);
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "composer-use") {
      var copy = findBy(R.state.composerHistory || [], id);
      if (!copy) return true;
      R.state.composerDraft = copy.text || "";
      R.ui.draft = copy.text || "";
      R.save();
      R.toast("Copy is in the composer");
      location.hash = "#/feed";
      return true;
    }
    if (name === "composer-drop") {
      R.state.composerHistory = (R.state.composerHistory || []).filter(function (item) { return item.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "reading-drop") {
      R.state.reading = (R.state.reading || []).filter(function (item) { return item.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "reading-move") {
      if (moveList(R.state.reading || [], parseInt(btn.getAttribute("data-index") || "0", 10), parseInt(btn.getAttribute("data-dir") || "1", 10))) {
        R.save();
        R.fillView({ keepScroll: true });
      }
      return true;
    }
    if (name === "bstack-new") {
      R.openModal(R.modalWrap("New stack", '<form data-form="bstack-new"><label>Name<input name="name" maxlength="40" required></label><button class="btn btn-primary" type="submit">Create</button></form>'));
      return true;
    }
    if (name === "bstack-drop") {
      R.state.boardStacks = (R.state.boardStacks || []).filter(function (stack) { return stack.id !== id; });
      R.save();
      if (R.route().a) location.hash = "#/bstacks";
      else R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "bstack-move") {
      var stack = findBy(R.state.boardStacks || [], btn.getAttribute("data-stack"));
      if (stack && moveList(stack.boardIds || [], parseInt(btn.getAttribute("data-index") || "0", 10), parseInt(btn.getAttribute("data-dir") || "1", 10))) {
        R.save();
        R.fillView({ keepScroll: true });
      }
      return true;
    }
    if (name === "bstack-remove") {
      var host = findBy(R.state.boardStacks || [], btn.getAttribute("data-stack"));
      if (host) host.boardIds = (host.boardIds || []).filter(function (bid) { return bid !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "sched-edit") {
      var item = findBy(R.state.scheduled || [], id);
      if (!item) return true;
      R.openModal(R.modalWrap("Edit scheduled note", '<form data-form="sched-edit"><input type="hidden" name="id" value="' + R.esc(item.id) + '"><label>Text<textarea name="text" maxlength="4000" required>' + R.esc(item.text || "") + '</textarea></label><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "save-draft") {
      var box = document.getElementById("composer");
      var text = box ? String(box.value || "").trim() : "";
      if (text) {
        R.state.composerHistory = R.state.composerHistory || [];
        R.state.composerHistory.unshift({ id: R.uid("ch"), text: text.slice(0, 4000), at: Date.now() });
        if (R.state.composerHistory.length > 20) R.state.composerHistory.length = 20;
        R.save();
      }
      return null;
    }
    return null;
  }

  function myForm(ctx) {
    if (!R || !ctx) return null;
    var kind = ctx.kind;
    var data = ctx.data || {};
    if (kind === "outline-new") {
      var name = String(data.name || "").trim().slice(0, 40);
      if (!name) { R.toast("Name the outline."); return true; }
      R.state.outlines = R.state.outlines || [];
      var outline = { id: R.uid("out"), name: name, lines: [], createdAt: Date.now() };
      R.state.outlines.unshift(outline);
      R.save();
      R.closeModal();
      location.hash = "#/outlines/" + outline.id;
      return true;
    }
    if (kind === "outline-line") {
      var host = findBy(R.state.outlines || [], data.outline);
      var text = String(data.text || "").trim().slice(0, 200);
      if (!host || !text) { R.toast("Write the line."); return true; }
      linesOf(host).push({ id: R.uid("ol"), text: text, done: false });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "plan-add") {
      var title = String(data.name || "").trim().slice(0, 60);
      var minutes = parseInt(data.minutes || "5", 10);
      if (!title) { R.toast("Name the scene."); return true; }
      if (!minutes || minutes < 1) minutes = 1;
      if (minutes > 180) minutes = 180;
      R.state.planScenes = R.state.planScenes || [];
      R.state.planScenes.push({ id: R.uid("scene"), name: title, minutes: minutes, note: String(data.note || "").trim().slice(0, 80) });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "reading-add") {
      var url = safeUrl(data.url);
      var label = String(data.title || "").trim().slice(0, 80);
      if (!url || !label) { R.toast("Add a title and an http link."); return true; }
      R.state.reading = R.state.reading || [];
      R.state.reading.unshift({ id: R.uid("read"), title: label, url: url, at: Date.now() });
      R.save();
      R.toast("Link saved on this device");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "file-find") {
      R.ui.fileQ = String(data.q || "").trim().slice(0, 80);
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "bstack-new") {
      var stackName = String(data.name || "").trim().slice(0, 40);
      if (!stackName) { R.toast("Name the stack."); return true; }
      R.state.boardStacks = R.state.boardStacks || [];
      var stack = { id: R.uid("stack"), name: stackName, boardIds: [] };
      R.state.boardStacks.unshift(stack);
      R.save();
      R.closeModal();
      location.hash = "#/bstacks/" + stack.id;
      return true;
    }
    if (kind === "bstack-add") {
      var dest = findBy(R.state.boardStacks || [], data.stack);
      if (!dest || !R.findBoard(data.board)) return true;
      dest.boardIds = dest.boardIds || [];
      if (dest.boardIds.indexOf(data.board) < 0) dest.boardIds.push(data.board);
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "sched-edit") {
      var item = findBy(R.state.scheduled || [], data.id);
      var next = String(data.text || "").trim();
      if (!item || !next) { R.toast("Write the note."); return true; }
      var limit = item.long ? 4000 : 500;
      if (next.length > limit) { R.toast("That note is longer than the scheduled limit."); return true; }
      item.text = next.slice(0, limit);
      R.save();
      R.closeModal();
      R.toast("Scheduled note updated");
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
    afterBoot: function () { if (prev.afterBoot) prev.afterBoot(); },
    view: function (route) {
      var mine = myView(route);
      if (typeof mine === "string") return mine;
      return call("view", route);
    },
    action: function (ctx) {
      var mine = myAction(ctx);
      if (mine === true) return true;
      return call("action", ctx);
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
    feedChrome: function () { return call("feedChrome"); },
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
    eventExtra: function (ev) {
      var base = call("eventExtra", ev) || "";
      if (!ev) return base;
      return base + '<a class="btn btn-quiet" href="#/attend/' + R.esc(ev.id) + '">Attendance</a>';
    },
    storyChrome: function (story) { return call("storyChrome", story); },
    liveTools: function () { return call("liveTools"); },
    liveEnded: function (info) { return call("liveEnded", info); },
    findChrome: function (q) { return call("findChrome", q); },
    tagTools: function (tag) { return call("tagTools", tag); },
    replyBox: function (p) { return call("replyBox", p); },
    decoratePost: function (ctx) { return call("decoratePost", ctx); },
    keepPost: function (p) { return call("keepPost", p); },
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
