/* More Roses tools. Everything here is stored in this browser. */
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
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }
  function downloadText(name, text) {
    var blob = new Blob([text], { type: "text/plain" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 800);
  }
  function storyRecord(id) {
    var lists = [R.state.stories || [], R.state.archivedStories || [], R.state.highlights || []];
    for (var i = 0; i < lists.length; i++) {
      for (var j = 0; j < lists[i].length; j++) {
        if (lists[i][j].id === id || lists[i][j].storyId === id) return lists[i][j];
      }
    }
    return null;
  }
  function filesOf(groupId) {
    R.state.groupFiles = R.state.groupFiles || {};
    R.state.groupFiles[groupId] = R.state.groupFiles[groupId] || [];
    return R.state.groupFiles[groupId];
  }
  function linesOf(videoId) {
    R.state.clipLines = R.state.clipLines || {};
    R.state.clipLines[videoId] = R.state.clipLines[videoId] || [];
    return R.state.clipLines[videoId];
  }
  function agendaOf(eventId) {
    R.state.agendas = R.state.agendas || {};
    R.state.agendas[eventId] = R.state.agendas[eventId] || [];
    return R.state.agendas[eventId];
  }
  function currentPlayer() {
    var cards = document.querySelectorAll(".stage .vcard");
    for (var i = 0; i < cards.length; i++) {
      if (cards[i]._player && cards[i]._player.playing) return cards[i]._player;
    }
    return cards.length && cards[0]._player ? cards[0]._player : null;
  }
  function putComposer(text) {
    R.state.composerDraft = text || "";
    R.ui.draft = text || "";
    R.save();
    if (R.route().name === "feed") R.fillView();
    else location.hash = "#/feed";
  }
  function memberLines(groupId) {
    var ids = (R.state.groupMembers || {})[groupId] || [];
    return ids.map(function (id) {
      var person = R.profile(id);
      var name = person ? (person.name || person.handle || id) : id;
      var nick = (R.state.nicknames || {})[id];
      return nick ? name + " (" + nick + " on this device)" : name;
    });
  }

  function labelsHTML() {
    var bits = (R.state.labeledDrafts || []).map(function (item) {
      return '<article class="card"><h3>' + R.esc(item.name) + "</h3><p>" + R.esc(String(item.text || "").slice(0, 220)) + '</p><p class="meta">' + R.esc(R.ago(item.at)) + '</p><div class="row"><button type="button" class="btn btn-primary" data-action="use-label" data-id="' + R.esc(item.id) + '">Use in composer</button><button type="button" class="btn btn-quiet" data-action="delete-label" data-id="' + R.esc(item.id) + '">Delete</button></div></article>';
    }).join("");
    return page("Labeled drafts", "A labeled draft is a note you named and have not posted. It stays in this browser, separate from the one draft the composer keeps.",
      '<button type="button" class="btn btn-primary" data-action="new-label">New labeled draft</button>' + (bits || '<p class="empty">No labeled drafts yet.</p>'));
  }
  function filesHTML() {
    var id = R.route().a;
    if (id) return fileGroup(id);
    var bits = (R.state.groups || []).filter(function (g) {
      return R.isMember(g.id) || ((R.state.groupFiles || {})[g.id] || []).length;
    }).map(function (g) {
      var n = ((R.state.groupFiles || {})[g.id] || []).length;
      return '<a class="search-row" href="#/files/' + R.esc(g.id) + '"><strong>' + R.esc(g.name) + "</strong><span>" + n + (n === 1 ? " file" : " files") + "</span></a>";
    }).join("");
    return page("Group files", "Text you write for a group. These are not posts, and they stay in this browser.",
      bits || '<p class="empty">Join a group, then add a file from that group.</p>');
  }
  function fileGroup(id) {
    var group = R.findGroup(id);
    if (!group) return page("Group files", "", '<div class="empty-state"><h2>That group is not on Roses.</h2><a class="btn btn-quiet" href="#/files">Back</a></div>');
    var files = filesOf(id);
    var bits = files.map(function (file) {
      return '<article class="card"><h3>' + R.esc(file.title) + '</h3><p>' + R.esc(file.text || "") + '</p><p class="meta">' + R.esc(R.ago(file.at)) + '</p><div class="row"><button type="button" class="btn btn-quiet" data-action="edit-file" data-group="' + R.esc(id) + '" data-id="' + R.esc(file.id) + '">Edit</button><button type="button" class="btn btn-quiet" data-action="delete-file" data-group="' + R.esc(id) + '" data-id="' + R.esc(file.id) + '">Delete</button></div></article>';
    }).join("");
    return page(group.name, "Files for this group on this device.",
      '<p class="meta"><a href="#/files">All groups</a> · <a href="#/group/' + R.esc(id) + '">Group</a></p><div class="row"><button type="button" class="btn btn-primary" data-action="new-file" data-id="' + R.esc(id) + '">New file</button><button type="button" class="btn btn-quiet" data-action="export-files" data-id="' + R.esc(id) + '">Download text</button><button type="button" class="btn btn-quiet" data-action="export-members" data-id="' + R.esc(id) + '">Download members</button></div>' +
      (bits || '<p class="empty">No files yet.</p>'));
  }
  function laterHTML() {
    var ids = R.state.watchLater || [];
    var bits = ids.map(function (vid, index) {
      var v = R.videoById(vid);
      if (!v) return "";
      return '<div class="search-row"><a href="#/v/' + R.esc(v.id) + '"><strong>' + R.esc(v.title || "Clip") + '</strong></a><span class="row"><button type="button" class="btn btn-quiet" data-action="later-move" data-index="' + index + '" data-dir="-1">Up</button><button type="button" class="btn btn-quiet" data-action="later-move" data-index="' + index + '" data-dir="1">Down</button></span></div>';
    }).join("");
    return page("Watch later order", "This is the order Watch later already uses. Moving a row does not add a clip.",
      '<p class="meta"><a href="#/queue">Play watch later</a></p>' + (bits || '<p class="empty">Watch later is empty.</p>'));
  }
  function searchesHTML() {
    var bits = (R.state.savedSearches || []).map(function (item) {
      return '<div class="search-row"><a href="#/find/' + encodeURIComponent(item) + '"><strong>' + R.esc(item) + '</strong></a><button type="button" class="btn btn-quiet" data-action="drop-search" data-id="' + R.esc(item) + '">Remove</button></div>';
    }).join("");
    return page("Saved searches", "Searches you saved from the search page. Opening one runs it on what this browser has.",
      bits || '<p class="empty">Save a search from the search page.</p>');
  }
  function agendaHTML() {
    var id = R.route().a;
    var ev = id ? R.findEvent(id) : null;
    if (!ev) {
      var list = (R.state.events || []).map(function (item) {
        var n = agendaOf(item.id).length;
        return '<a class="search-row" href="#/agenda/' + R.esc(item.id) + '"><strong>' + R.esc(item.name) + "</strong><span>" + n + (n === 1 ? " block" : " blocks") + "</span></a>";
      }).join("");
      return page("Agendas", "Blocks you add, counted in minutes after the event start.",
        list || '<p class="empty">Create an event first.</p>');
    }
    var blocks = agendaOf(ev.id).slice().sort(function (a, b) { return a.minutes - b.minutes; });
    var bits = blocks.map(function (block) {
      return '<div class="task-row"><span>' + block.minutes + " min · " + R.esc(block.text) + '</span><button type="button" class="btn btn-quiet" data-action="agenda-drop" data-event="' + R.esc(ev.id) + '" data-id="' + R.esc(block.id) + '">Remove</button></div>';
    }).join("");
    return page(ev.name, "Times are minutes after " + R.formatWhen(ev.when) + ".",
      '<p class="meta"><a href="#/agenda">All events</a></p>' +
      '<form class="row" data-form="agenda-add"><input type="hidden" name="event" value="' + R.esc(ev.id) + '"><input name="minutes" type="number" min="0" max="1440" value="0" aria-label="Minutes after start"><input name="text" maxlength="120" aria-label="Block" placeholder="Block"><button class="btn btn-primary" type="submit">Add</button></form>' +
      (bits || '<p class="empty">No blocks yet.</p>'));
  }
  function repliesHTML() {
    var bag = R.state.storyReplies || {};
    var rows = [];
    Object.keys(bag).forEach(function (storyId) {
      (bag[storyId] || []).forEach(function (reply) {
        rows.push({ storyId: storyId, reply: reply });
      });
    });
    rows.sort(function (a, b) { return (b.reply.at || 0) - (a.reply.at || 0); });
    var bits = rows.map(function (row) {
      var story = storyRecord(row.storyId);
      var origin = story ? String(story.text || "Story").slice(0, 80) : "That story is no longer on this device";
      return '<article class="card"><p>' + R.esc(row.reply.text || "") + '</p><p class="meta">' + R.esc(origin) + " · " + R.esc(R.ago(row.reply.at)) + '</p><button type="button" class="btn btn-quiet" data-action="drop-reply" data-story="' + R.esc(row.storyId) + '" data-id="' + R.esc(row.reply.id) + '">Delete reply</button></article>';
    }).join("");
    return page("Story replies", "Replies you wrote on this device. They are not sent to another person.",
      bits || '<p class="empty">Reply to a story and it will be listed here.</p>');
  }
  function readHTML() {
    var ids = R.state.readLater || [];
    var bits = ids.map(function (id) {
      var post = R.postById(id);
      if (!post) return "";
      return '<div class="search-row"><a href="#/p/' + R.esc(post.id) + '"><strong>' + R.esc(String(post.text || "Note").slice(0, 120)) + '</strong></a><button type="button" class="btn btn-quiet" data-action="read-toggle" data-id="' + R.esc(post.id) + '">Remove</button></div>';
    }).join("");
    return page("Read later", "Notes you marked. The count is this list.",
      bits || '<p class="empty">Use Tools on a note to put it here.</p>');
  }
  function historyHTML() {
    var bits = (R.state.history || []).map(function (item) {
      var v = R.videoById(item.id);
      if (!v) return "";
      var pct = Math.round((item.progress || 0) * 100);
      return '<div class="search-row"><a href="#/v/' + R.esc(v.id) + '"><strong>' + R.esc(v.title || "Clip") + "</strong><span>" + pct + "% watched</span></a><button type=\"button\" class=\"btn btn-quiet\" data-action=\"drop-history\" data-id=\"" + R.esc(item.id) + "\">Remove</button></div>";
    }).join("");
    return page("Watch history", "Clips this browser has played. Removing one does not delete the clip.",
      '<button type="button" class="btn btn-quiet" data-action="history-finished">Remove clips watched to the end</button>' + (bits || '<p class="empty">Play a clip and it will be listed here.</p>'));
  }
  function statusHTML() {
    var status = (R.state.settings && R.state.settings.status) || "";
    var lower = (R.state.settings && R.state.settings.lowerThird) || "";
    return page("Status", "A status shows on your profile in this browser. A lower third shows on your own live screen and is not sent to the room.",
      '<form data-form="status"><label>Status<input name="status" maxlength="80" value="' + R.esc(status) + '"></label><label>Lower third<input name="lower" maxlength="80" value="' + R.esc(lower) + '"></label><button class="btn btn-primary" type="submit">Save</button></form>');
  }
  function rundownHTML() {
    var bits = (R.state.cues || []).map(function (cue, index) {
      return '<div class="task-row"><span>' + (cue.done ? "Done · " : "") + R.esc(cue.text) + '</span><button type="button" class="btn btn-quiet" data-action="cue-move" data-index="' + index + '" data-dir="-1">Up</button><button type="button" class="btn btn-quiet" data-action="cue-move" data-index="' + index + '" data-dir="1">Down</button></div>';
    }).join("");
    return page("Rundown", "The same cues as the live desk. Order is the order saved on this device.",
      '<p class="meta"><a href="#/desk">Live desk</a></p><button type="button" class="btn btn-quiet" data-action="export-cues">Download cues</button>' + (bits || '<p class="empty">Add a cue on the live desk first.</p>'));
  }
  function horderHTML() {
    var id = R.route().a;
    if (!id) {
      var list = (R.state.highlightFolders || []).map(function (folder) {
        return '<a class="search-row" href="#/horder/' + R.esc(folder.id) + '"><strong>' + R.esc(folder.name) + "</strong><span>" + (folder.ids || []).length + " kept</span></a>";
      }).join("");
      return page("Highlight order", "Change the order inside a folder you already made.",
        list || '<p class="empty">Make a highlight folder first.</p>');
    }
    var folder = findBy(R.state.highlightFolders || [], id);
    if (!folder) return page("Highlight order", "", '<div class="empty-state"><h2>That folder is not on Roses.</h2></div>');
    var bits = (folder.ids || []).map(function (hid, index) {
      var item = findBy(R.state.highlights || [], hid);
      var label = item ? String(item.text || "Highlight").slice(0, 80) : "Missing highlight";
      return '<div class="task-row"><span>' + R.esc(label) + '</span><button type="button" class="btn btn-quiet" data-action="horder-move" data-folder="' + R.esc(folder.id) + '" data-index="' + index + '" data-dir="-1">Up</button><button type="button" class="btn btn-quiet" data-action="horder-move" data-folder="' + R.esc(folder.id) + '" data-index="' + index + '" data-dir="1">Down</button></div>';
    }).join("");
    return page(folder.name, "Order of kept stories in this folder.",
      '<p class="meta"><a href="#/horder">All folders</a></p>' + (bits || '<p class="empty">This folder is empty.</p>'));
  }

  function myView(route) {
    if (!R || !route) return null;
    if (route.name === "labels") return labelsHTML();
    if (route.name === "files") return filesHTML();
    if (route.name === "later") return laterHTML();
    if (route.name === "searches") return searchesHTML();
    if (route.name === "agenda") return agendaHTML();
    if (route.name === "replies") return repliesHTML();
    if (route.name === "read") return readHTML();
    if (route.name === "history") return historyHTML();
    if (route.name === "status") return statusHTML();
    if (route.name === "rundown") return rundownHTML();
    if (route.name === "horder") return horderHTML();
    return null;
  }

  function moveList(list, index, dir) {
    var j = index + dir;
    if (!list || index < 0 || j < 0 || j >= list.length) return false;
    var hold = list[index];
    list[index] = list[j];
    list[j] = hold;
    return true;
  }

  function myAction(ctx) {
    if (!R || !ctx) return null;
    var name = ctx.action;
    var btn = ctx.btn;
    var id = btn ? (btn.getAttribute("data-id") || "") : "";
    if (name === "new-label") {
      R.openModal(R.modalWrap("Labeled draft", '<form data-form="label"><label>Name<input name="name" required maxlength="40"></label><label>Text<textarea name="text" maxlength="4000" required></textarea></label><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "use-label") {
      var labeled = findBy(R.state.labeledDrafts || [], id);
      if (!labeled) return true;
      putComposer(labeled.text || "");
      R.toast("Draft is in the composer");
      return true;
    }
    if (name === "delete-label") {
      R.state.labeledDrafts = (R.state.labeledDrafts || []).filter(function (item) { return item.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "label-from-post") {
      var source = R.postById(id);
      if (!source || !source.text) { R.toast("That note has no text to save."); return true; }
      R.openModal(R.modalWrap("Labeled draft", '<form data-form="label"><label>Name<input name="name" required maxlength="40"></label><input type="hidden" name="text" value="' + R.esc(source.text) + '"><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "note-tools") {
      var post = R.postById(id);
      if (!post) return true;
      var reading = (R.state.readLater || []).indexOf(id) >= 0;
      var altBtn = post.authorId === "me" ? '<button type="button" class="btn btn-quiet" data-action="edit-alt" data-id="' + R.esc(id) + '">Edit alt text</button>' : "";
      R.openModal(R.modalWrap("Note tools", '<div class="row"><button type="button" class="btn btn-quiet" data-action="label-from-post" data-id="' + R.esc(id) + '">Labeled draft</button><button type="button" class="btn btn-quiet" data-action="read-toggle" data-id="' + R.esc(id) + '">' + (reading ? "Remove from read later" : "Read later") + "</button>" + altBtn + '<button type="button" class="btn btn-quiet" data-action="copy-note" data-id="' + R.esc(id) + '">Copy text</button></div>'));
      return true;
    }
    if (name === "read-toggle") {
      R.state.readLater = R.state.readLater || [];
      var at = R.state.readLater.indexOf(id);
      if (at >= 0) R.state.readLater.splice(at, 1);
      else R.state.readLater.unshift(id);
      R.save();
      R.toast(at >= 0 ? "Removed from read later" : "Saved to read later");
      R.closeModal();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "copy-note") {
      var note = R.postById(id);
      if (!note) return true;
      R.copyText(note.text || "");
      R.toast("Copied");
      return true;
    }
    if (name === "edit-alt") {
      var owned = R.postById(id);
      if (!owned || owned.authorId !== "me") return true;
      R.openModal(R.modalWrap("Alt text", '<form data-form="alt-save"><input type="hidden" name="id" value="' + R.esc(id) + '"><label>Alt text<input name="alt" maxlength="180" value="' + R.esc(owned.alt || "") + '"></label><p class="hint">Shown with the photo on this device.</p><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "note-filter") {
      var mode = btn.getAttribute("data-mode") || "all";
      R.state.settings.noteFilter = mode === "media" || mode === "text" ? mode : "all";
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "new-file") {
      R.openModal(R.modalWrap("Group file", '<form data-form="group-file"><input type="hidden" name="group" value="' + R.esc(id) + '"><label>Title<input name="title" required maxlength="60"></label><label>Text<textarea name="text" maxlength="4000" required></textarea></label><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "edit-file") {
      var gid = btn.getAttribute("data-group");
      var file = findBy(filesOf(gid), id);
      if (!file) return true;
      R.openModal(R.modalWrap("Edit file", '<form data-form="group-file"><input type="hidden" name="group" value="' + R.esc(gid) + '"><input type="hidden" name="id" value="' + R.esc(file.id) + '"><label>Title<input name="title" required maxlength="60" value="' + R.esc(file.title || "") + '"></label><label>Text<textarea name="text" maxlength="4000" required>' + R.esc(file.text || "") + '</textarea></label><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "delete-file") {
      var groupId = btn.getAttribute("data-group");
      R.state.groupFiles[groupId] = filesOf(groupId).filter(function (file) { return file.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "export-files") {
      var docs = filesOf(id);
      var body = docs.map(function (file) { return file.title + "\n" + (file.text || ""); }).join("\n\n");
      downloadText("roses-group-files.txt", body);
      R.toast(docs.length ? "File downloaded" : "That group has no files yet");
      return true;
    }
    if (name === "export-members") {
      var names = memberLines(id);
      downloadText("roses-members.txt", names.join("\n"));
      R.toast(names.length ? "Member list downloaded" : "No members stored for that group");
      return true;
    }
    if (name === "group-clear") {
      R.ui.groupQuery = "";
      R.ui.groupQueryId = "";
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "later-move") {
      var list = R.state.watchLater || [];
      if (moveList(list, parseInt(btn.getAttribute("data-index") || "0", 10), parseInt(btn.getAttribute("data-dir") || "1", 10))) {
        R.state.watchLater = list;
        R.save();
        R.fillView({ keepScroll: true });
      }
      return true;
    }
    if (name === "cue-move") {
      if (moveList(R.state.cues || [], parseInt(btn.getAttribute("data-index") || "0", 10), parseInt(btn.getAttribute("data-dir") || "1", 10))) {
        R.save();
        R.fillView({ keepScroll: true });
      }
      return true;
    }
    if (name === "horder-move") {
      var folder = findBy(R.state.highlightFolders || [], btn.getAttribute("data-folder"));
      if (folder && moveList(folder.ids || [], parseInt(btn.getAttribute("data-index") || "0", 10), parseInt(btn.getAttribute("data-dir") || "1", 10))) {
        R.save();
        R.fillView({ keepScroll: true });
      }
      return true;
    }
    if (name === "export-cues") {
      var text = (R.state.cues || []).map(function (cue, index) {
        return (index + 1) + ". " + (cue.done ? "[done] " : "") + cue.text;
      }).join("\n");
      downloadText("roses-cues.txt", text);
      R.toast(text ? "Cues downloaded" : "No cues to download");
      return true;
    }
    if (name === "export-series") {
      var series = findBy(R.state.series || [], id);
      if (!series) return true;
      var lines = (series.postIds || []).map(function (pid) {
        var item = R.postById(pid);
        return item ? (item.text || "") : "";
      }).filter(Boolean);
      downloadText("roses-series.txt", lines.join("\n\n"));
      R.toast(lines.length ? "Series downloaded" : "That series has no notes");
      return true;
    }
    if (name === "merge-series") {
      var options = (R.state.series || []).map(function (item) {
        return '<option value="' + R.esc(item.id) + '">' + R.esc(item.name) + "</option>";
      }).join("");
      if ((R.state.series || []).length < 2) { R.toast("Make two series first."); return true; }
      R.openModal(R.modalWrap("Merge series", '<form data-form="merge-series"><p class="hint">Notes from the second series are added to the first. The second series is then deleted. Nothing new is written.</p><label>Keep<select name="keep">' + options + '</select></label><label>Add from<select name="from">' + options + '</select></label><button class="btn btn-primary" type="submit">Merge</button></form>'));
      return true;
    }
    if (name === "export-checks") {
      var items = (R.state.checklists || {})[id] || [];
      var checkText = items.map(function (item) { return (item.done ? "[done] " : "[ ] ") + item.text; }).join("\n");
      downloadText("roses-checklist.txt", checkText);
      R.toast(items.length ? "Checklist downloaded" : "No checklist items");
      return true;
    }
    if (name === "section-rename") {
      var board = R.findBoard(btn.getAttribute("data-board"));
      var section = board ? findBy(board.sections || [], id) : null;
      if (!section) return true;
      R.openModal(R.modalWrap("Rename section", '<form data-form="section-rename"><input type="hidden" name="board" value="' + R.esc(board.id) + '"><input type="hidden" name="id" value="' + R.esc(section.id) + '"><label>Name<input name="name" required maxlength="40" value="' + R.esc(section.name || "") + '"></label><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "agenda-drop") {
      var eventId = btn.getAttribute("data-event");
      R.state.agendas[eventId] = agendaOf(eventId).filter(function (block) { return block.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "copy-tasks") {
      var choices = (R.state.events || []).filter(function (ev) { return ev.id !== id; }).map(function (ev) {
        return '<option value="' + R.esc(ev.id) + '">' + R.esc(ev.name) + "</option>";
      }).join("");
      if (!choices) { R.toast("Make another event first."); return true; }
      R.openModal(R.modalWrap("Copy tasks", '<form data-form="copy-tasks"><input type="hidden" name="from" value="' + R.esc(id) + '"><p class="hint">Copies the tasks you already wrote onto another event.</p><label>Onto<select name="onto">' + choices + '</select></label><button class="btn btn-primary" type="submit">Copy</button></form>'));
      return true;
    }
    if (name === "edit-caption") {
      var video = R.videoById(id);
      if (!video || video.authorId !== "me") { R.toast("You can edit captions on clips you posted."); return true; }
      R.openModal(R.modalWrap("Edit clip", '<form data-form="caption-save"><input type="hidden" name="id" value="' + R.esc(id) + '"><label>Title<input name="title" maxlength="80" value="' + R.esc(video.title || "") + '"></label><label>Caption<textarea name="caption" maxlength="300">' + R.esc(video.caption || "") + '</textarea></label><label>Alt text<input name="alt" maxlength="180" value="' + R.esc(video.alt || "") + '"></label><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "clip-line") {
      var player = currentPlayer();
      var fraction = player && typeof player.p === "number" ? player.p : 0;
      R.openModal(R.modalWrap("Transcript line", '<form data-form="clip-line"><input type="hidden" name="video" value="' + R.esc(id) + '"><input type="hidden" name="at" value="' + fraction + '"><p class="meta">At ' + Math.round(fraction * 100) + '% of the clip that is open. This line stays on this device.</p><label>Line<input name="text" maxlength="180" required></label><button class="btn btn-primary" type="submit">Save line</button></form>'));
      return true;
    }
    if (name === "jump-line") {
      var vid = btn.getAttribute("data-video");
      var line = findBy(linesOf(vid), id);
      var card = document.querySelector('.stage .vcard[data-video="' + vid + '"]');
      if (line && card && card._player && card._player.seek) card._player.seek(line.at);
      return true;
    }
    if (name === "drop-line") {
      var videoId = btn.getAttribute("data-video");
      R.state.clipLines[videoId] = linesOf(videoId).filter(function (line) { return line.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "history-finished") {
      var before = (R.state.history || []).length;
      R.state.history = (R.state.history || []).filter(function (item) { return (item.progress || 0) < 0.95; });
      var removed = before - R.state.history.length;
      R.save();
      R.toast(removed ? removed + " finished clips removed from history" : "No finished clips in history");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "drop-reply") {
      var storyId = btn.getAttribute("data-story");
      var replies = (R.state.storyReplies && R.state.storyReplies[storyId]) || [];
      replies = replies.filter(function (reply) { return reply.id !== id; });
      if (replies.length) R.state.storyReplies[storyId] = replies;
      else delete R.state.storyReplies[storyId];
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "nick-edit") {
      var current = (R.state.nicknames || {})[id] || "";
      R.openModal(R.modalWrap("Nickname", '<form data-form="nickname"><input type="hidden" name="person" value="' + R.esc(id) + '"><label>Name on this device<input name="nick" maxlength="40" value="' + R.esc(current) + '"></label><p class="hint">This does not change their profile name, and it is not sent to them.</p><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "tag-note") {
      var tag = btn.getAttribute("data-tag") || "";
      var existing = (R.state.tagNotes || {})[tag] || "";
      R.openModal(R.modalWrap("Tag note", '<form data-form="tag-note"><input type="hidden" name="tag" value="' + R.esc(tag) + '"><label>Note<textarea name="text" maxlength="200">' + R.esc(existing) + '</textarea></label><p class="hint">Saved with this tag on this device.</p><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "lower-ask") {
      var line = (R.state.settings && R.state.settings.lowerThird) || "";
      R.openModal(R.modalWrap("Lower third", '<form data-form="lower"><label>Line<input name="text" maxlength="80" value="' + R.esc(line) + '"></label><p class="hint">Shown on your live screen only. It is not sent to the room.</p><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    return null;
  }

  function myForm(ctx) {
    if (!R || !ctx) return null;
    var kind = ctx.kind;
    var data = ctx.data || {};
    if (kind === "label") {
      var labelName = (data.name || "").trim();
      var labelText = (data.text || "").trim();
      if (!labelName || !labelText) { R.toast("Name the draft and write the text."); return true; }
      R.state.labeledDrafts = R.state.labeledDrafts || [];
      R.state.labeledDrafts.unshift({ id: R.uid("label"), name: labelName.slice(0, 40), text: labelText.slice(0, 4000), at: Date.now() });
      if (R.state.labeledDrafts.length > 40) R.state.labeledDrafts.length = 40;
      R.save();
      R.closeModal();
      R.toast("Labeled draft saved");
      if (R.route().name !== "labels") location.hash = "#/labels";
      else R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "alt-save") {
      var post = R.postById(data.id);
      if (!post || post.authorId !== "me") return true;
      post.alt = String(data.alt || "").trim().slice(0, 180);
      R.save();
      R.closeModal();
      R.toast(post.alt ? "Alt text saved" : "Alt text cleared");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "group-file") {
      var group = R.findGroup(data.group);
      if (!group) return true;
      var title = String(data.title || "").trim().slice(0, 60);
      var body = String(data.text || "").trim().slice(0, 4000);
      if (!title || !body) { R.toast("Add a title and some text."); return true; }
      var files = filesOf(group.id);
      var existing = data.id ? findBy(files, data.id) : null;
      if (existing) {
        existing.title = title;
        existing.text = body;
        existing.at = Date.now();
      } else files.unshift({ id: R.uid("file"), title: title, text: body, at: Date.now() });
      R.save();
      R.closeModal();
      R.toast("File saved in this browser");
      if (R.route().name !== "files") location.hash = "#/files/" + group.id;
      else R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "group-find") {
      R.ui.groupQuery = String(data.q || "").trim().slice(0, 80);
      R.ui.groupQueryId = data.group || "";
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "agenda-add") {
      var ev = R.findEvent(data.event);
      if (!ev) return true;
      var minutes = parseInt(data.minutes || "0", 10);
      if (isNaN(minutes) || minutes < 0) minutes = 0;
      if (minutes > 1440) minutes = 1440;
      var block = String(data.text || "").trim().slice(0, 120);
      if (!block) { R.toast("Name the block."); return true; }
      agendaOf(ev.id).push({ id: R.uid("ag"), minutes: minutes, text: block });
      R.save();
      R.toast("Block added");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "merge-series") {
      var keep = findBy(R.state.series || [], data.keep);
      var from = findBy(R.state.series || [], data.from);
      if (!keep || !from) return true;
      if (keep.id === from.id) { R.toast("Choose two different series."); return true; }
      var seen = {};
      keep.postIds = keep.postIds || [];
      keep.postIds.forEach(function (pid) { seen[pid] = true; });
      (from.postIds || []).forEach(function (pid) {
        if (!seen[pid]) { keep.postIds.push(pid); seen[pid] = true; }
      });
      R.state.series = R.state.series.filter(function (item) { return item.id !== from.id; });
      R.save();
      R.closeModal();
      R.toast("Series merged");
      location.hash = "#/series/" + keep.id;
      return true;
    }
    if (kind === "section-rename") {
      var board = R.findBoard(data.board);
      var section = board ? findBy(board.sections || [], data.id) : null;
      var next = String(data.name || "").trim().slice(0, 40);
      if (!section || !next) { R.toast("Name the section."); return true; }
      section.name = next;
      R.save();
      R.closeModal();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "copy-tasks") {
      var sourceTasks = (R.state.eventTasks || {})[data.from] || [];
      if (!sourceTasks.length) { R.toast("That event has no tasks."); return true; }
      R.state.eventTasks = R.state.eventTasks || {};
      var dest = R.state.eventTasks;
      dest[data.onto] = dest[data.onto] || [];
      sourceTasks.forEach(function (task) {
        dest[data.onto].push({ id: R.uid("task"), text: task.text, done: !!task.done });
      });
      R.save();
      R.closeModal();
      R.toast("Tasks copied");
      location.hash = "#/prep/" + data.onto;
      return true;
    }
    if (kind === "caption-save") {
      var video = R.videoById(data.id);
      if (!video || video.authorId !== "me") return true;
      video.title = String(data.title || "").trim().slice(0, 80) || video.title || "Clip";
      video.caption = String(data.caption || "").trim().slice(0, 300);
      video.alt = String(data.alt || "").trim().slice(0, 180);
      if (R.parseTags) video.tags = R.parseTags(video.caption);
      R.save();
      R.closeModal();
      R.toast("Clip updated");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "clip-line") {
      var words = String(data.text || "").trim().slice(0, 180);
      if (!words || !data.video) { R.toast("Write the line."); return true; }
      var at = parseFloat(data.at || "0");
      if (isNaN(at) || at < 0) at = 0;
      if (at > 1) at = 1;
      linesOf(data.video).push({ id: R.uid("line"), at: at, text: words });
      R.save();
      R.closeModal();
      R.toast("Line saved on this device");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "status") {
      R.state.settings.status = String(data.status || "").trim().slice(0, 80);
      R.state.settings.lowerThird = String(data.lower || "").trim().slice(0, 80);
      R.save();
      R.toast("Saved on this device");
      location.hash = "#/profile";
      return true;
    }
    if (kind === "nickname") {
      var nick = String(data.nick || "").trim().slice(0, 40);
      R.state.nicknames = R.state.nicknames || {};
      if (nick) R.state.nicknames[data.person] = nick;
      else delete R.state.nicknames[data.person];
      R.save();
      R.closeModal();
      R.toast(nick ? "Nickname saved on this device" : "Nickname removed");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "tag-note") {
      var tag = String(data.tag || "").toLowerCase();
      var note = String(data.text || "").trim().slice(0, 200);
      R.state.tagNotes = R.state.tagNotes || {};
      if (note) R.state.tagNotes[tag] = note;
      else delete R.state.tagNotes[tag];
      R.save();
      R.closeModal();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "lower") {
      R.state.settings.lowerThird = String(data.text || "").trim().slice(0, 80);
      R.save();
      R.closeModal();
      R.toast(R.state.settings.lowerThird ? "Lower third saved on this screen" : "Lower third cleared");
      R.fillView({ keepScroll: true });
      return true;
    }
    return null;
  }

  function filterButtons() {
    var mode = (R.state.settings && R.state.settings.noteFilter) || "all";
    function btn(value, label) {
      return '<button type="button" class="btn ' + (mode === value ? "btn-primary" : "btn-quiet") + '" data-action="note-filter" data-mode="' + value + '">' + label + "</button>";
    }
    return '<div class="row feed-tools">' + btn("all", "All notes") + btn("media", "With media") + btn("text", "Text only") + '<a class="btn btn-quiet" href="#/labels">Labeled drafts</a><a class="btn btn-quiet" href="#/read">Read later</a></div>';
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
      var result = call("action", ctx);
      if (ctx && ctx.action === "clip-more" && ctx.btn && R) {
        var row = document.querySelector("#modal-root .row");
        var vid = ctx.btn.getAttribute("data-id") || "";
        var video = R.videoById(vid);
        if (row && vid) {
          var extra = '<button type="button" class="btn btn-quiet" data-action="clip-line" data-id="' + R.esc(vid) + '">Transcript line</button>';
          if (video && video.authorId === "me") extra = '<button type="button" class="btn btn-quiet" data-action="edit-caption" data-id="' + R.esc(vid) + '">Edit caption</button>' + extra;
          linesOf(vid).forEach(function (line) {
            extra += '<button type="button" class="btn btn-quiet" data-action="jump-line" data-video="' + R.esc(vid) + '" data-id="' + R.esc(line.id) + '">' + R.esc(line.text) + " · " + Math.round(line.at * 100) + "%</button>";
          });
          row.insertAdjacentHTML("beforeend", extra);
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
      if (p.alt) extra += '<p class="meta">Alt · ' + R.esc(p.alt) + "</p>";
      if ((R.state.readLater || []).indexOf(p.id) >= 0) extra += '<p class="meta">In read later</p>';
      return extra + base;
    },
    postButtons: function (p) {
      var base = call("postButtons", p) || "";
      if (!R || !p || p.replyTo) return base;
      return base + '<button type="button" class="btn btn-quiet" data-action="note-tools" data-id="' + R.esc(p.id) + '">Tools</button>';
    },
    hideThread: function (p) { return call("hideThread", p); },
    videoButtons: function (v) { return call("videoButtons", v); },
    feedChrome: function () {
      var base = call("feedChrome") || "";
      if (!R) return base;
      return base + filterButtons();
    },
    libraryExtra: function () {
      var base = call("libraryExtra") || "";
      return base + '<div class="row"><a class="btn btn-quiet" href="#/labels">Labeled drafts</a><a class="btn btn-quiet" href="#/files">Group files</a><a class="btn btn-quiet" href="#/later">Watch later order</a><a class="btn btn-quiet" href="#/history">Watch history</a><a class="btn btn-quiet" href="#/replies">Story replies</a><a class="btn btn-quiet" href="#/searches">Saved searches</a></div>';
    },
    nowExtra: function () {
      var base = call("nowExtra") || "";
      var n = (R && R.state.readLater && R.state.readLater.length) || 0;
      return base + '<a class="now-card" href="#/read"><strong>Read later</strong><span>' + n + (n === 1 ? " note" : " notes") + "</span></a>";
    },
    profileHead: function (person) {
      var base = call("profileHead", person) || "";
      if (!R || !person) return base;
      if (person.id === "me") {
        var status = (R.state.settings && R.state.settings.status) || "";
        return base + "<p class=\"meta\">" + (status ? R.esc(status) : "No status.") + ' <a href="#/status">Status</a></p>';
      }
      var nick = (R.state.nicknames || {})[person.id] || "";
      return base + '<p class="meta">' + (nick ? "On this device: " + R.esc(nick) : "No nickname on this device.") + ' <button type="button" class="btn btn-quiet" data-action="nick-edit" data-id="' + R.esc(person.id) + '">Nickname</button></p>';
    },
    profileBody: function (ctx) { return call("profileBody", ctx); },
    profileTabLinks: function (person) { return call("profileTabLinks", person); },
    profileActions: function (person) { return call("profileActions", person); },
    groupTop: function (g) {
      var base = call("groupTop", g) || "";
      if (!R || !g) return base;
      var q = R.ui.groupQueryId === g.id ? (R.ui.groupQuery || "") : "";
      return base + '<form class="row" data-form="group-find"><input type="hidden" name="group" value="' + R.esc(g.id) + '"><input name="q" value="' + R.esc(q) + '" maxlength="80" aria-label="Search this group" placeholder="Search notes"><button class="btn btn-quiet" type="submit">Search</button></form>' +
        (q ? '<button type="button" class="btn btn-quiet" data-action="group-clear">Clear search</button>' : "") +
        '<div class="row"><a class="btn btn-quiet" href="#/files/' + R.esc(g.id) + '">Files</a><button type="button" class="btn btn-quiet" data-action="export-members" data-id="' + R.esc(g.id) + '">Download members</button></div>';
    },
    keepGroupPost: function (ctx) {
      var prior = call("keepGroupPost", ctx);
      if (prior === false) return false;
      if (!R || !ctx || !ctx.group || !ctx.post) return true;
      if (R.ui.groupQueryId !== ctx.group.id || !R.ui.groupQuery) return true;
      return String(ctx.post.text || "").toLowerCase().indexOf(String(R.ui.groupQuery).toLowerCase()) >= 0;
    },
    boardChrome: function (board) {
      var base = call("boardChrome", board) || "";
      if (!R || !board) return base;
      var renames = (board.sections || []).map(function (sec) {
        return '<button type="button" class="btn btn-quiet" data-action="section-rename" data-board="' + R.esc(board.id) + '" data-id="' + R.esc(sec.id) + '">Rename ' + R.esc(sec.name) + "</button>";
      }).join("");
      return base + '<div class="row"><button type="button" class="btn btn-quiet" data-action="export-checks" data-id="' + R.esc(board.id) + '">Download checklist</button><a class="btn btn-quiet" href="#/agenda">Agendas</a></div>' + (renames ? '<div class="row">' + renames + "</div>" : "");
    },
    keepPin: function (ctx) { return call("keepPin", ctx); },
    pinTools: function (entry) { return call("pinTools", entry); },
    eventExtra: function (ev) {
      var base = call("eventExtra", ev) || "";
      if (!ev) return base;
      return base + '<a class="btn btn-quiet" href="#/agenda/' + R.esc(ev.id) + '">Agenda</a><button type="button" class="btn btn-quiet" data-action="copy-tasks" data-id="' + R.esc(ev.id) + '">Copy tasks</button>';
    },
    storyChrome: function (story) { return call("storyChrome", story); },
    liveTools: function () {
      var base = call("liveTools") || "";
      if (!R || !R.live) return base;
      var line = (R.state.settings && R.state.settings.lowerThird) || "";
      return base + '<button type="button" class="btn btn-quiet" data-action="lower-ask" style="color:white;border-color:rgba(255,255,255,.4)">Lower third</button>' +
        (line ? '<p class="live-pin">On this screen · ' + R.esc(line) + "</p>" : "");
    },
    liveEnded: function (info) { return call("liveEnded", info); },
    findChrome: function (q) { return call("findChrome", q); },
    tagTools: function (tag) {
      var base = call("tagTools", tag) || "";
      if (!R || !tag) return base;
      var note = (R.state.tagNotes || {})[tag] || "";
      return base + '<button type="button" class="btn btn-quiet" data-action="tag-note" data-tag="' + R.esc(tag) + '">Tag note</button>' + (note ? '<p class="hint">' + R.esc(note) + "</p>" : "");
    },
    replyBox: function (p) { return call("replyBox", p); },
    decoratePost: function (ctx) { return call("decoratePost", ctx); },
    keepPost: function (p) {
      var prior = call("keepPost", p);
      if (prior === false) return false;
      if (!R || !p || R.route().name !== "feed") return true;
      var mode = (R.state.settings && R.state.settings.noteFilter) || "all";
      var hasMedia = !!(p.mediaId || (p.album && p.album.length));
      if (mode === "media" && !hasMedia) return false;
      if (mode === "text" && hasMedia) return false;
      return true;
    },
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
      if (!R || !ctx || ctx.kind !== "video") return base;
      var video = R.videoById(ctx.id);
      var edit = video && video.authorId === "me" ? '<button type="button" class="btn btn-quiet" data-action="edit-caption" data-id="' + R.esc(ctx.id) + '">Edit caption</button>' : "";
      return base + edit + '<button type="button" class="btn btn-quiet" data-action="clip-line" data-id="' + R.esc(ctx.id) + '">Transcript line</button>';
    }
  };
})();
