/* Wider Roses tools. Stored in this browser unless a live room is actually started with Go Live. */
(function () {
  "use strict";

  var prev = window.RosesExpand || {};
  var R = null;
  var tick = 0;
  var seekWatch = 0;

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
  function activeMutes() {
    var now = Date.now();
    return (R.state.tagMutes || []).filter(function (item) { return item && item.until > now; });
  }
  function tagMuted(tags) {
    var mutes = activeMutes();
    if (!mutes.length || !tags) return false;
    for (var i = 0; i < tags.length; i++) {
      for (var j = 0; j < mutes.length; j++) if (mutes[j].tag === tags[i]) return true;
    }
    return false;
  }
  function inQuiet() {
    var s = R && R.state && R.state.settings;
    if (!s) return false;
    if (s.quietAll) return true;
    if (typeof s.quietFrom !== "number" || typeof s.quietTo !== "number") return false;
    if (s.quietFrom === s.quietTo) return false;
    var hour = new Date().getHours();
    if (s.quietFrom < s.quietTo) return hour >= s.quietFrom && hour < s.quietTo;
    return hour >= s.quietFrom || hour < s.quietTo;
  }
  function hourSelect(name, current) {
    var html = '<select name="' + name + '" aria-label="' + name + '"><option value="">No hour</option>';
    for (var h = 0; h < 24; h++) {
      var label = (h < 10 ? "0" : "") + h + ":00";
      html += '<option value="' + h + '"' + (current === h ? " selected" : "") + ">" + label + "</option>";
    }
    return html + "</select>";
  }
  function replyDraftFor(postId) {
    var list = R.state.replyDrafts || [];
    for (var i = 0; i < list.length; i++) if (list[i].postId === postId) return list[i];
    return null;
  }
  function dropReplyDraft(postId) {
    R.state.replyDrafts = (R.state.replyDrafts || []).filter(function (item) { return item.postId !== postId; });
  }
  function heldPosts() {
    var now = Date.now();
    return (R.state.posts || []).filter(function (p) { return p && p.hideUntil && p.hideUntil > now && !p.replyTo; });
  }
  function tagUses() {
    var map = {};
    function add(tag) {
      if (!tag) return;
      map[tag] = (map[tag] || 0) + 1;
    }
    (R.state.posts || []).forEach(function (p) { (p.tags || []).forEach(add); });
    (R.state.videos || []).forEach(function (v) { (v.tags || []).forEach(add); });
    var rows = [];
    Object.keys(map).forEach(function (tag) { rows.push({ tag: tag, n: map[tag] }); });
    rows.sort(function (a, b) { return b.n - a.n || (a.tag < b.tag ? -1 : 1); });
    return rows;
  }
  function bookmarkKey(kind, id) { return kind + ":" + id; }
  function guidesOf(groupId) {
    R.state.guides = R.state.guides || {};
    R.state.guides[groupId] = R.state.guides[groupId] || [];
    return R.state.guides[groupId];
  }
  function rolesOf(groupId) {
    R.state.roles = R.state.roles || {};
    R.state.roles[groupId] = R.state.roles[groupId] || {};
    return R.state.roles[groupId];
  }
  function meetingsOf(eventId) {
    R.state.meetings = R.state.meetings || {};
    R.state.meetings[eventId] = R.state.meetings[eventId] || [];
    return R.state.meetings[eventId];
  }
  function historyOf(groupId) {
    R.state.rulesHistory = R.state.rulesHistory || {};
    R.state.rulesHistory[groupId] = R.state.rulesHistory[groupId] || [];
    return R.state.rulesHistory[groupId];
  }
  function versionsOf(videoId) {
    R.state.captionVersions = R.state.captionVersions || {};
    R.state.captionVersions[videoId] = R.state.captionVersions[videoId] || [];
    return R.state.captionVersions[videoId];
  }
  function currentPlayer() {
    var cards = document.querySelectorAll(".stage .vcard");
    for (var i = 0; i < cards.length; i++) {
      if (cards[i]._player && cards[i]._player.playing) return cards[i]._player;
    }
    return cards.length && cards[0]._player ? cards[0]._player : null;
  }
  function findStory(id) {
    var lists = [R.state.stories || [], R.state.archivedStories || []];
    for (var i = 0; i < lists.length; i++) {
      for (var j = 0; j < lists[i].length; j++) if (lists[i][j].id === id) return lists[i][j];
    }
    return null;
  }
  function linkRow(href, title, meta) {
    return '<a class="search-row" href="' + href + '"><strong>' + R.esc(title) + "</strong><span>" + R.esc(meta || "") + "</span></a>";
  }

  function publishDue() {
    if (!R) return;
    var now = Date.now();
    var due = [];
    var keep = [];
    (R.state.storyQueue || []).forEach(function (item) {
      if (item.at && item.at <= now) due.push(item);
      else keep.push(item);
    });
    if (due.length) {
      due.forEach(function (item) {
        R.state.stories = R.state.stories || [];
        R.state.stories.unshift({
          id: R.uid("s"),
          authorId: "me",
          text: item.text || "",
          bg: item.bg || "crimson",
          audience: item.audience === "close" ? "close" : "all",
          stickers: item.stickers || [],
          createdAt: Date.now()
        });
      });
      R.state.storyQueue = keep;
      R.save();
      R.toast(due.length === 1 ? "A scheduled story is on your row" : due.length + " scheduled stories are on your row");
    }
    var before = (R.state.tagMutes || []).length;
    R.state.tagMutes = activeMutes();
    if (R.state.tagMutes.length !== before) R.save();
  }
  function ensureSeek() {
    if (seekWatch) return;
    seekWatch = setInterval(function () {
      if (!R || !R.ui || !R.ui.pendingSeek) return;
      var want = R.ui.pendingSeek;
      var card = document.querySelector('.stage .vcard[data-video="' + want.id + '"]');
      if (card && card._player && card._player.seek) {
        card._player.seek(want.at || 0);
        R.ui.pendingSeek = null;
      }
    }, 300);
  }
  function drawCover(ctx, img, x, y, w, h) {
    if (!img) return;
    var ir = img.width / img.height;
    var cr = w / h;
    var dw = w;
    var dh = h;
    var dx = x;
    var dy = y;
    if (ir > cr) { dh = h; dw = h * ir; dx = x - (dw - w) / 2; }
    else { dw = w; dh = w / ir; dy = y - (dh - h) / 2; }
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  }
  function collageCells(n) {
    if (n <= 2) return [{ x: 0, y: 0, w: 536, h: 1080 }, { x: 544, y: 0, w: 536, h: 1080 }];
    if (n === 3) return [{ x: 0, y: 0, w: 536, h: 536 }, { x: 544, y: 0, w: 536, h: 536 }, { x: 0, y: 544, w: 1080, h: 536 }];
    return [{ x: 0, y: 0, w: 536, h: 536 }, { x: 544, y: 0, w: 536, h: 536 }, { x: 0, y: 544, w: 536, h: 536 }, { x: 544, y: 544, w: 536, h: 536 }];
  }

  function toolsHTML() {
    var held = heldPosts().length;
    var queued = (R.state.storyQueue || []).length;
    var drafts = (R.state.replyDrafts || []).length;
    return page("Tools", "These tools read and write only what this browser has stored.",
      '<div class="cards">' +
      '<article class="card"><h3>Notes</h3>' +
      linkRow("#/rdrafts", "Reply drafts", drafts + " saved") +
      linkRow("#/hold", "Notes on hold", held + " hidden until their time") +
      linkRow("#/tagbox", "Tags", tagUses().length + " tags on this device") +
      linkRow("#/bnotes", "Bookmark notes", "Notes on bookmarks") +
      "</article>" +
      '<article class="card"><h3>Stories and photos</h3>' +
      linkRow("#/squeue", "Story schedule", queued + " waiting") +
      linkRow("#/collage", "Collage", "Combine images on this device") +
      linkRow("#/albums", "Album order", "Reorder photos you posted") +
      "</article>" +
      '<article class="card"><h3>Boards and groups</h3>' +
      linkRow("#/blabels", "Board labels", "Labels you assign to pins") +
      linkRow("#/groupdesk", "Group tools", "Guides, roles, and rules history") +
      linkRow("#/meets", "Meeting notes", "Notes on events you have") +
      "</article>" +
      '<article class="card"><h3>Clips and live</h3>' +
      linkRow("#/cuts", "Cut lists", "An order of moments in clips") +
      linkRow("#/watchgoal", "Watch goal", "A count of clips played after you start it") +
      linkRow("#/caps", "Caption history", "Earlier captions of your clips") +
      linkRow("#/rehearse", "Rehearsal", "A practice room that is not public") +
      linkRow("#/chatmarks", "Saved chat lines", "Lines you kept from a saved live") +
      linkRow("#/lowers", "Lower thirds", "Lines for your own live screen") +
      "</article>" +
      '<article class="card"><h3>This device</h3>' +
      linkRow("#/storage", "Storage", "Counts of what is saved here") +
      linkRow("#/mex", "Message export", "Download a thread saved here") +
      linkRow("#/words", "Word check", "Test your muted and live words") +
      linkRow("#/follows", "Follows", "Handles you follow here") +
      linkRow("#/psections", "Profile sections", "Text blocks on your profile") +
      linkRow("#/hush", "Quiet toasts", "Hold toasts on this device") +
      linkRow("#/keys", "Keys", "Keys that already move the clip feed") +
      "</article></div>");
  }

  function rdraftsHTML() {
    var bits = (R.state.replyDrafts || []).map(function (item) {
      var post = R.postById(item.postId);
      var title = post ? String(post.text || "Note").slice(0, 80) : "That note is gone";
      return '<article class="card"><p>' + R.esc(item.text || "") + '</p><p class="meta">' + R.esc(title) + " · " + R.esc(R.ago(item.at)) + '</p><div class="row">' +
        (post ? '<a class="btn btn-primary" href="#/p/' + R.esc(post.id) + '">Open note</a>' : "") +
        '<button type="button" class="btn btn-quiet" data-action="drop-rdraft" data-id="' + R.esc(item.id) + '">Delete</button></div></article>';
    }).join("");
    var comments = (R.state.commentDrafts || []).map(function (item) {
      return '<article class="card"><p>' + R.esc(item.text || "") + '</p><p class="meta">' + R.esc(item.entity || "") + " · " + R.esc(R.ago(item.at)) + '</p><div class="row"><button type="button" class="btn btn-quiet" data-action="copy-cdraft" data-id="' + R.esc(item.id) + '">Copy</button><button type="button" class="btn btn-quiet" data-action="drop-cdraft" data-id="' + R.esc(item.id) + '">Delete</button></div></article>';
    }).join("");
    return page("Reply drafts", "A draft reply is not posted. It stays on this device.",
      (bits || '<p class="empty">Save a reply draft from Tools on a note.</p>') +
      "<h3>Comment drafts</h3><p class=\"hint\">Copy puts the text on the clipboard. It does not post the comment.</p>" +
      (comments || '<p class="empty">No comment drafts.</p>'));
  }

  function holdHTML() {
    var bits = heldPosts().map(function (p) {
      return '<article class="card"><p>' + R.esc(String(p.text || "Note").slice(0, 180)) + '</p><p class="meta">Hidden until ' + R.esc(R.formatWhen(p.hideUntil)) + '</p><button type="button" class="btn btn-primary" data-action="hold-clear" data-id="' + R.esc(p.id) + '">Show now</button></article>';
    }).join("");
    return page("Notes on hold", "These notes stay out of the feed until the time you set. They are still on this device.",
      bits || '<p class="empty">No notes are on hold.</p>');
  }

  function tagboxHTML() {
    var rows = tagUses();
    var bits = rows.map(function (row) {
      return '<div class="search-row"><a href="#/tag/' + R.esc(row.tag) + '"><strong>#' + R.esc(row.tag) + "</strong><span>" + row.n + (row.n === 1 ? " use" : " uses") + '</span></a><span class="row">' +
        '<button type="button" class="btn btn-quiet" data-action="tag-mute" data-tag="' + R.esc(row.tag) + '" data-hours="1">Mute 1h</button>' +
        '<button type="button" class="btn btn-quiet" data-action="tag-mute" data-tag="' + R.esc(row.tag) + '" data-hours="24">Mute 24h</button>' +
        '<button type="button" class="btn btn-quiet" data-action="tag-hide-clips" data-tag="' + R.esc(row.tag) + '">Hide clips</button></span></div>';
    }).join("");
    var mutes = activeMutes().map(function (item) {
      return '<div class="search-row"><strong>#' + R.esc(item.tag) + '</strong><span>Until ' + R.esc(R.formatWhen(item.until)) + '</span><button type="button" class="btn btn-quiet" data-action="tag-unmute" data-tag="' + R.esc(item.tag) + '">Clear</button></div>';
    }).join("");
    return page("Tags", "Counts are uses on notes and clips stored here. Rename changes only notes and clips you posted.",
      '<form class="row" data-form="tag-rename"><input name="from" maxlength="40" aria-label="Tag to rename" placeholder="old tag" required><input name="to" maxlength="40" aria-label="New tag" placeholder="new tag" required><button class="btn btn-primary" type="submit">Rename yours</button></form>' +
      (mutes ? "<h3>Muted until a time</h3>" + mutes : "") +
      (bits || '<p class="empty">No tags yet.</p>'));
  }

  function bnotesHTML() {
    var bits = (R.state.bookmarks || []).map(function (mark) {
      var key = bookmarkKey(mark.kind, mark.id);
      var note = (R.state.bookmarkNotes || {})[key] || "";
      var label = mark.kind === "video" ? ((R.videoById(mark.id) || {}).title || "Clip") : String((R.postById(mark.id) || {}).text || "Note").slice(0, 80);
      var href = mark.kind === "video" ? "#/v/" + mark.id : "#/p/" + mark.id;
      return '<article class="card"><p><a href="' + href + '"><strong>' + R.esc(label) + "</strong></a></p><p>" + (note ? R.esc(note) : '<span class="meta">No note yet.</span>') + '</p><button type="button" class="btn btn-quiet" data-action="bnote-edit" data-kind="' + R.esc(mark.kind) + '" data-id="' + R.esc(mark.id) + '">Edit note</button></article>';
    }).join("");
    return page("Bookmark notes", "A note on a bookmark stays on this device. It is not the caption.",
      bits || '<p class="empty">Bookmark a clip from the clip feed first. Press B on a clip, or use the bookmark control.</p>');
  }

  function squeueHTML() {
    var bits = (R.state.storyQueue || []).map(function (item) {
      return '<article class="card"><p>' + R.esc(item.text || "Story") + '</p><p class="meta">' + (item.audience === "close" ? "Close friends · " : "") + R.esc(R.formatWhen(item.at)) + '</p><button type="button" class="btn btn-quiet" data-action="squeue-drop" data-id="' + R.esc(item.id) + '">Remove</button></article>';
    }).join("");
    var mine = (R.state.stories || []).filter(function (s) { return s.authorId === "me"; }).map(function (s) {
      var n = (s.stickers || []).length;
      return '<div class="search-row"><span>' + R.esc(String(s.text || "Story").slice(0, 60)) + '</span><span>' + n + ' lines</span><button type="button" class="btn btn-quiet" data-action="add-sticker" data-id="' + R.esc(s.id) + '">Add a line</button></div>';
    }).join("");
    return page("Story schedule", "A scheduled story is added to your row while Roses is open. It is not sent to another device.",
      '<form data-form="squeue"><label>Words<textarea name="text" maxlength="180"></textarea></label><label>When<input type="datetime-local" name="when" required></label><label>Line<input name="sticker" maxlength="60" placeholder="Optional line on the story"></label><label class="check"><input type="checkbox" name="close" value="1"> Close friends</label><button class="btn btn-primary" type="submit">Schedule</button></form>' +
      (bits || '<p class="empty">Nothing is scheduled.</p>') +
      "<h3>Lines on your current stories</h3>" + (mine || '<p class="empty">No story of yours is on the row.</p>'));
  }

  function collageHTML() {
    return page("Collage", "Pick two to four images. Roses draws them into one photo and stores it on this device.",
      '<form data-form="collage"><input type="file" accept="image/*" multiple required><label>Note<textarea name="text" maxlength="500"></textarea></label><label>Alt text<input name="alt" maxlength="180"></label><button class="btn btn-primary" type="submit">Make collage</button></form>');
  }

  function albumsHTML() {
    var posts = (R.state.posts || []).filter(function (p) { return p.authorId === "me" && p.album && p.album.length > 1; });
    var bits = posts.map(function (p) {
      var rows = p.album.map(function (item, index) {
        return '<div class="task-row"><span>' + (index + 1) + " · " + R.esc(item.type || "file") + '</span><button type="button" class="btn btn-quiet" data-action="album-move" data-post="' + R.esc(p.id) + '" data-index="' + index + '" data-dir="-1">Up</button><button type="button" class="btn btn-quiet" data-action="album-move" data-post="' + R.esc(p.id) + '" data-index="' + index + '" data-dir="1">Down</button></div>';
      }).join("");
      return '<article class="card"><h3><a href="#/p/' + R.esc(p.id) + '">' + R.esc(String(p.text || "Album").slice(0, 80)) + "</a></h3><p class=\"meta\">" + p.album.length + " items. The first one is the cover.</p>" + rows + "</article>";
    }).join("");
    return page("Album order", "Reorder photos and videos already in a set you posted.",
      bits || '<p class="empty">Post a photo set of two or more files first.</p>');
  }

  function blabelsHTML() {
    var id = R.route().a;
    if (!id) {
      var list = (R.state.boards || []).map(function (board) {
        return linkRow("#/blabels/" + board.id, board.name, (board.sections || []).length + " sections");
      }).join("");
      return page("Board labels", "A label is a short word you put on a pin. It stays on this device.",
        list || '<p class="empty">Make a board first.</p>');
    }
    var board = R.findBoard(id);
    if (!board) return page("Board labels", "", '<div class="empty-state"><h2>That board is not on Roses.</h2></div>');
    var pins = (R.state.pins || []).filter(function (pin) { return pin.boardId === board.id; });
    var bits = pins.map(function (pin) {
      var label = (R.state.pinLabels || {})[pin.id] || "";
      var title = pin.kind === "video" ? ((R.videoById(pin.refId) || {}).title || "Clip") : String((R.postById(pin.refId) || {}).text || "Note").slice(0, 60);
      return '<div class="search-row"><span><strong>' + R.esc(title) + "</strong><span>" + (label ? R.esc(label) : "No label") + '</span></span><button type="button" class="btn btn-quiet" data-action="pin-label" data-id="' + R.esc(pin.id) + '">Label</button></div>';
    }).join("");
    var filter = R.ui.pinLabel && R.ui.pinLabelBoard === board.id ? R.ui.pinLabel : "";
    var seen = [];
    pins.forEach(function (pin) {
      var name = (R.state.pinLabels || {})[pin.id];
      if (name && seen.indexOf(name) < 0) seen.push(name);
    });
    var chips = seen.map(function (name) {
      return '<button type="button" class="btn btn-quiet" data-action="pin-label-filter" data-id="' + R.esc(board.id) + '" data-label="' + R.esc(name) + '">' + R.esc(name) + "</button>";
    }).join("");
    return page(board.name, "Labels filter the board while you are looking at it.",
      '<p class="meta"><a href="#/boards/' + R.esc(board.id) + '">Open board</a></p>' +
      '<div class="row"><button type="button" class="btn btn-quiet" data-action="pin-label-filter" data-id="' + R.esc(board.id) + '" data-label="">All labels</button>' + chips + "</div>" +
      '<div class="row">' +
      '<button type="button" class="btn btn-quiet" data-action="checks-sink" data-id="' + R.esc(board.id) + '">Move done checklist items down</button>' +
      '<button type="button" class="btn btn-quiet" data-action="board-text" data-id="' + R.esc(board.id) + '">Download board text</button></div>' +
      (filter ? '<p class="hint">Showing label ' + R.esc(filter) + ".</p>" : "") +
      (bits || '<p class="empty">Nothing is pinned here.</p>'));
  }

  function gtoolsHTML() {
    var id = R.route().a;
    if (!id) {
      var list = (R.state.groups || []).map(function (g) {
        return linkRow("#/groupdesk/" + g.id, g.name, R.isMember(g.id) ? "You are a member" : "Not a member");
      }).join("");
      return page("Group tools", "Guides, roles, and earlier rules stay on this device.",
        list || '<p class="empty">No groups yet.</p>');
    }
    var group = R.findGroup(id);
    if (!group) return page("Group tools", "", '<div class="empty-state"><h2>That group is not on Roses.</h2></div>');
    var guides = guidesOf(id).map(function (guide, index) {
      return '<article class="card"><h3>' + R.esc(guide.title) + "</h3><p>" + R.esc(guide.summary || "") + '</p><p class="meta">' + R.esc(R.ago(guide.at)) + '</p><div class="row"><button type="button" class="btn btn-quiet" data-action="guide-open" data-group="' + R.esc(id) + '" data-id="' + R.esc(guide.id) + '">Edit</button><button type="button" class="btn btn-quiet" data-action="guide-move" data-group="' + R.esc(id) + '" data-index="' + index + '" data-dir="-1">Up</button><button type="button" class="btn btn-quiet" data-action="guide-drop" data-group="' + R.esc(id) + '" data-id="' + R.esc(guide.id) + '">Delete</button></div></article>';
    }).join("");
    var members = ((R.state.groupMembers || {})[id] || []).map(function (pid) {
      var person = R.profile(pid);
      var name = person ? (person.name || person.handle || pid) : pid;
      var role = rolesOf(id)[pid] || "";
      return '<div class="search-row"><strong>' + R.esc(name) + "</strong><span>" + (role ? R.esc(role) : "No role on this device") + "</span></div>";
    }).join("");
    var people = ((R.state.groupMembers || {})[id] || []).map(function (pid) {
      var person = R.profile(pid);
      return '<option value="' + R.esc(pid) + '">' + R.esc(person ? (person.name || pid) : pid) + "</option>";
    }).join("");
    var rules = historyOf(id).map(function (item) {
      return '<article class="card"><p>' + R.esc(item.text || "Empty rules") + '</p><p class="meta">' + R.esc(R.formatWhen(item.at)) + '</p><button type="button" class="btn btn-quiet" data-action="rules-restore" data-group="' + R.esc(id) + '" data-id="' + R.esc(item.id) + '">Use this text</button></article>';
    }).join("");
    return page(group.name, "Roles are labels you type. They are not sent to anyone.",
      '<p class="meta"><a href="#/group/' + R.esc(id) + '">Group</a> · <a href="#/announces/' + R.esc(id) + '">Announcements</a> · <a href="#/files/' + R.esc(id) + '">Files</a></p>' +
      "<h3>Guides</h3>" +
      '<button type="button" class="btn btn-primary" data-action="guide-new" data-id="' + R.esc(id) + '">New guide</button>' +
      (guides || '<p class="empty">No guides yet.</p>') +
      "<h3>Roles on this device</h3>" +
      (people ? '<form class="row" data-form="role-set"><input type="hidden" name="group" value="' + R.esc(id) + '"><select name="person" aria-label="Member">' + people + '</select><input name="role" maxlength="24" aria-label="Role" placeholder="Role"><button class="btn btn-primary" type="submit">Save role</button></form>' : '<p class="empty">No members stored for this group.</p>') +
      members +
      "<h3>Earlier rules</h3><p class=\"hint\">Saved when you change the rules. The current rules stay on the group page.</p>" +
      (rules || '<p class="empty">No earlier rules yet.</p>'));
  }

  function announcesHTML() {
    var id = R.route().a;
    var posts = (R.state.posts || []).filter(function (p) {
      return p.announcement && !p.replyTo && (!id || p.groupId === id);
    });
    var bits = posts.map(function (p) {
      var group = p.groupId ? R.findGroup(p.groupId) : null;
      return '<a class="search-row" href="#/p/' + R.esc(p.id) + '"><strong>' + R.esc(String(p.text || "Announcement").slice(0, 90)) + "</strong><span>" + R.esc((group ? group.name + " · " : "") + R.ago(p.createdAt)) + "</span></a>";
    }).join("");
    return page("Announcements", "Notes already marked as announcements on this device.",
      bits || '<p class="empty">No announcements yet.</p>');
  }

  function meetsHTML() {
    var id = R.route().a;
    if (!id) {
      var list = (R.state.events || []).map(function (ev) {
        return linkRow("#/meets/" + ev.id, ev.name, meetingsOf(ev.id).length + " notes");
      }).join("");
      return page("Meeting notes", "Notes you write for an event. They stay on this device.",
        list || '<p class="empty">Create an event first.</p>');
    }
    var ev = R.findEvent(id);
    if (!ev) return page("Meeting notes", "", '<div class="empty-state"><h2>That event is not on Roses.</h2></div>');
    var bits = meetingsOf(id).map(function (note) {
      return '<article class="card"><p>' + R.esc(note.text || "") + '</p><p class="meta">' + R.esc(R.ago(note.at)) + '</p><button type="button" class="btn btn-quiet" data-action="meet-drop" data-event="' + R.esc(id) + '" data-id="' + R.esc(note.id) + '">Delete</button></article>';
    }).join("");
    return page(ev.name, "Separate from the agenda and the task list.",
      '<p class="meta"><a href="#/meets">All events</a> · ' + R.esc(R.formatWhen(ev.when)) + "</p>" +
      '<form data-form="meet-add"><input type="hidden" name="event" value="' + R.esc(id) + '"><label>Note<textarea name="text" maxlength="1000" required></textarea></label><button class="btn btn-primary" type="submit">Save note</button></form>' +
      (bits || '<p class="empty">No meeting notes yet.</p>'));
  }

  function cutsHTML() {
    var id = R.route().a;
    if (!id) {
      var list = (R.state.cuts || []).map(function (cut) {
        return '<article class="card"><h3><a href="#/cuts/' + R.esc(cut.id) + '">' + R.esc(cut.name) + "</a></h3><p class=\"meta\">" + (cut.steps || []).length + ' steps</p><button type="button" class="btn btn-quiet" data-action="cut-drop" data-id="' + R.esc(cut.id) + '">Delete</button></article>';
      }).join("");
      return page("Cut lists", "A step is a moment in a clip you already have, plus a note. Playing it seeks that clip when it is on screen.",
        '<button type="button" class="btn btn-primary" data-action="cut-new">New cut list</button>' + (list || '<p class="empty">No cut lists yet.</p>'));
    }
    var cut = findBy(R.state.cuts || [], id);
    if (!cut) return page("Cut lists", "", '<div class="empty-state"><h2>That cut list is not on Roses.</h2></div>');
    var steps = (cut.steps || []).map(function (step, index) {
      var video = R.videoById(step.videoId);
      return '<div class="task-row"><span><strong>' + R.esc(video ? (video.title || "Clip") : "Missing clip") + "</strong> · " + Math.round((step.at || 0) * 100) + "% · " + R.esc(step.note || "") + '</span><button type="button" class="btn btn-quiet" data-action="cut-play" data-video="' + R.esc(step.videoId) + '" data-at="' + (step.at || 0) + '">Play</button><button type="button" class="btn btn-quiet" data-action="cut-step-move" data-cut="' + R.esc(cut.id) + '" data-index="' + index + '" data-dir="-1">Up</button><button type="button" class="btn btn-quiet" data-action="cut-step-drop" data-cut="' + R.esc(cut.id) + '" data-id="' + R.esc(step.id) + '">Remove</button></div>';
    }).join("");
    var choices = (R.state.videos || []).map(function (v) {
      return '<option value="' + R.esc(v.id) + '">' + R.esc(v.title || "Clip") + "</option>";
    }).join("");
    return page(cut.name, "The percent is how far through that clip the step sits.",
      '<p class="meta"><a href="#/cuts">All cut lists</a></p>' +
      (choices ? '<form class="row" data-form="cut-step"><input type="hidden" name="cut" value="' + R.esc(cut.id) + '"><select name="video" aria-label="Clip">' + choices + '</select><input name="at" type="number" min="0" max="100" value="0" aria-label="Percent"><input name="note" maxlength="80" aria-label="Note" placeholder="Note"><button class="btn btn-primary" type="submit">Add step</button></form>' : '<p class="empty">No clips to add.</p>') +
      (steps || '<p class="empty">No steps yet.</p>'));
  }

  function goalHTML() {
    var goal = R.state.watchGoal;
    var count = 0;
    if (goal && goal.since) {
      (R.state.history || []).forEach(function (item) { if (item.at >= goal.since) count++; });
    }
    var target = goal && goal.target ? goal.target : 0;
    return page("Watch goal", "The count is clips whose watch history was saved after you started the goal. It is not a streak from anywhere else.",
      (target ? '<p><strong>' + count + " of " + target + "</strong> since " + R.esc(R.formatWhen(goal.since)) + ".</p>" : '<p class="empty">No goal yet.</p>') +
      '<form class="row" data-form="watchgoal"><label>Clips<input name="target" type="number" min="1" max="50" value="' + (target || 3) + '" required></label><button class="btn btn-primary" type="submit">Start from now</button></form>' +
      (target ? '<button type="button" class="btn btn-quiet" data-action="watchgoal-clear">Clear goal</button>' : ""));
  }

  function capsHTML() {
    var videos = (R.state.videos || []).filter(function (v) { return v.authorId === "me"; });
    var bits = videos.map(function (v) {
      var versions = versionsOf(v.id);
      var older = versions.map(function (item) {
        return '<div class="search-row"><span>' + R.esc(String(item.text || "").slice(0, 80)) + '</span><button type="button" class="btn btn-quiet" data-action="caption-restore" data-video="' + R.esc(v.id) + '" data-id="' + R.esc(item.id) + '">Use again</button></div>';
      }).join("");
      return '<article class="card"><h3>' + R.esc(v.title || "Clip") + "</h3><p>" + R.esc(v.caption || "") + "</p>" +
        (v.endCard ? '<p class="meta">End card · ' + R.esc(v.endCard) + "</p>" : "") +
        '<div class="row"><button type="button" class="btn btn-quiet" data-action="endcard-edit" data-id="' + R.esc(v.id) + '">End card</button></div>' +
        (older || '<p class="empty">No earlier caption yet. Edit the caption and the previous text is kept here.</p>') +
        "</article>";
    }).join("");
    return page("Caption history", "Earlier captions are kept on this device when you edit a clip you posted.",
      bits || '<p class="empty">Post a clip first.</p>');
  }

  function rehearseHTML() {
    var session = R.state.rehearsal;
    var chat = session && session.chat ? session.chat : [];
    var lines = chat.map(function (line) {
      return '<div class="bubble"><p>' + R.esc(line.text || "") + '</p><p class="meta">' + R.esc(R.ago(line.at)) + "</p></div>";
    }).join("");
    var cues = (R.state.cues || []).map(function (cue) {
      return '<p class="meta">' + (cue.done ? "Done · " : "") + R.esc(cue.text) + "</p>";
    }).join("");
    var logs = (R.state.rehearsalLogs || []).map(function (log) {
      return '<article class="card"><h3>' + R.esc(log.title || "Rehearsal") + "</h3><p class=\"meta\">" + (log.chat || []).length + " lines · " + R.esc(R.formatWhen(log.endedAt || log.startedAt)) + '</p><button type="button" class="btn btn-quiet" data-action="rehearse-download" data-id="' + R.esc(log.id) + '">Download</button></article>';
    }).join("");
    var live = session && session.startedAt;
    return page("Rehearsal", "This practice room stays on this device. It is not listed as a public live, and the chat is not sent to a room.",
      (live ? '<p><strong>' + R.esc(session.title || "Rehearsal") + "</strong> · started " + R.esc(R.ago(session.startedAt)) + "</p>" : '<form class="row" data-form="rehearse-start"><input name="title" maxlength="80" aria-label="Title" placeholder="Title" required><button class="btn btn-primary" type="submit">Start rehearsal</button></form>') +
      (live ? '<form data-form="rehearse-line"><label>Line<textarea name="text" maxlength="200" required></textarea></label><button class="btn btn-primary" type="submit">Save line</button></form><div class="thread">' + (lines || '<p class="empty">No lines yet.</p>') + '</div><button type="button" class="btn btn-quiet" data-action="rehearse-stop">End and keep the log</button>' : "") +
      "<h3>Cues already on the desk</h3>" + (cues || '<p class="empty">No cues yet.</p>') +
      "<h3>Saved rehearsals</h3>" + (logs || '<p class="empty">Ended rehearsals show up here.</p>'));
  }

  function marksHTML() {
    var saved = (R.state.chatMarks || []).map(function (mark) {
      return '<article class="card"><p><strong>' + R.esc(mark.name || "Creator") + "</strong> " + R.esc(mark.text || "") + '</p><button type="button" class="btn btn-quiet" data-action="chatmark-drop" data-id="' + R.esc(mark.id) + '">Remove</button></article>';
    }).join("");
    var transcripts = (R.state.transcripts || []).map(function (item) {
      var lines = (item.lines || []).slice(0, 30).map(function (line, index) {
        return '<div class="search-row"><span>' + R.esc((line.name || "Creator") + ": " + (line.text || "")) + '</span><button type="button" class="btn btn-quiet" data-action="chatmark-save" data-transcript="' + R.esc(item.id) + '" data-index="' + index + '">Keep</button></div>';
      }).join("");
      return '<article class="card"><h3>' + R.esc(item.title || "Live") + "</h3>" + (lines || '<p class="empty">No lines saved for that live.</p>') + "</article>";
    }).join("");
    return page("Saved chat lines", "Lines copied out of a live chat that was already saved on this device.",
      "<h3>Kept</h3>" + (saved || '<p class="empty">None kept yet.</p>') +
      "<h3>From saved lives</h3>" + (transcripts || '<p class="empty">End a live to keep its chat here first.</p>'));
  }

  function lowersHTML() {
    var current = (R.state.settings && R.state.settings.lowerThird) || "";
    var bits = (R.state.lowerPresets || []).map(function (line, index) {
      return '<div class="search-row"><span>' + R.esc(line) + '</span><button type="button" class="btn btn-primary" data-action="lower-apply" data-index="' + index + '">Use</button><button type="button" class="btn btn-quiet" data-action="lower-drop" data-index="' + index + '">Remove</button></div>';
    }).join("");
    return page("Lower thirds", "Using a line sets the lower third on your own live screen. It is not sent to the room.",
      '<p class="meta">Current · ' + (current ? R.esc(current) : "none") + "</p>" +
      '<form class="row" data-form="lower-add"><input name="text" maxlength="80" aria-label="Line" required><button class="btn btn-primary" type="submit">Save line</button></form>' +
      (bits || '<p class="empty">No saved lines.</p>'));
  }

  function storageHTML() {
    var bytes = 0;
    try { bytes = JSON.stringify(R.state).length; } catch (e) { bytes = 0; }
    function row(label, n) {
      return '<div class="search-row"><strong>' + R.esc(label) + "</strong><span>" + n + "</span></div>";
    }
    var messages = R.state.messages ? Object.keys(R.state.messages).length : 0;
    return page("Storage", "These counts are records in this browser. Photos and videos sit in a separate store and are not part of the character count.",
      row("Notes", (R.state.posts || []).length) +
      row("Clips", (R.state.videos || []).length) +
      row("Stories", (R.state.stories || []).length) +
      row("Groups", (R.state.groups || []).length) +
      row("Boards", (R.state.boards || []).length) +
      row("Pins", (R.state.pins || []).length) +
      row("Events", (R.state.events || []).length) +
      row("Message threads", messages) +
      row("Labeled drafts", (R.state.labeledDrafts || []).length) +
      row("Reply drafts", (R.state.replyDrafts || []).length) +
      '<p class="meta">About ' + bytes + " characters of text in the saved app data.</p>");
  }

  function mexHTML() {
    var threads = R.state.messages || {};
    var bits = Object.keys(threads).map(function (id) {
      var lines = (threads[id].lines || []).length;
      var title = id === "saved" ? "Saved messages" : ((R.profile(id) || {}).name || id);
      return '<div class="search-row"><span><strong>' + R.esc(title) + "</strong><span>" + lines + " saved</span></span><button type=\"button\" class=\"btn btn-quiet\" data-action=\"export-thread\" data-id=\"" + R.esc(id) + "\">Download</button></div>";
    }).join("");
    return page("Message export", "Downloads text that is already saved in this browser. A message is not delivered to another device.",
      bits || '<p class="empty">No message threads yet.</p>');
  }

  function wordsHTML(report) {
    return page("Word check", "Checks the text against muted words and live filter words saved on this device. Nothing is posted.",
      '<form data-form="word-check"><label>Text<textarea name="text" maxlength="500" required></textarea></label><button class="btn btn-primary" type="submit">Check</button></form>' +
      (report || ""));
  }

  function followsHTML() {
    var ids = R.state.follows || [];
    var bits = ids.map(function (id) {
      var person = R.profile(id);
      if (!person) return '<div class="search-row"><strong>' + R.esc(id) + "</strong><span>No profile stored</span></div>";
      return '<a class="search-row" href="#/u/' + R.esc(person.handle || person.id) + '"><strong>' + R.esc(person.name || person.handle) + "</strong><span>@" + R.esc(person.handle || "") + "</span></a>";
    }).join("");
    return page("Follows", "People you follow on this device. The list is not a suggestion.",
      '<button type="button" class="btn btn-quiet" data-action="export-follows">Download handles</button>' +
      (bits || '<p class="empty">You are not following anyone here.</p>'));
  }

  function psectionsHTML() {
    var bits = (R.state.profileSections || []).map(function (section, index) {
      return '<article class="card"><h3>' + R.esc(section.title) + "</h3><p>" + R.esc(section.text || "") + '</p><div class="row"><button type="button" class="btn btn-quiet" data-action="psection-edit" data-id="' + R.esc(section.id) + '">Edit</button><button type="button" class="btn btn-quiet" data-action="psection-move" data-index="' + index + '" data-dir="-1">Up</button><button type="button" class="btn btn-quiet" data-action="psection-drop" data-id="' + R.esc(section.id) + '">Delete</button></div></article>';
    }).join("");
    return page("Profile sections", "Shown on your profile in this browser, under your status.",
      '<button type="button" class="btn btn-primary" data-action="psection-new">New section</button>' +
      (bits || '<p class="empty">No sections yet.</p>'));
  }

  function quietHTML() {
    var s = R.state.settings || {};
    return page("Quiet toasts", "While this is on, ordinary toasts stay hidden. Undo still shows. Notices in the inbox are unchanged.",
      '<form data-form="hush"><label class="check"><input type="checkbox" name="all" value="1"' + (s.quietAll ? " checked" : "") + "> Hold toasts</label><div class=\"row\"><label>From " + hourSelect("from", typeof s.quietFrom === "number" ? s.quietFrom : null) + "</label><label>Until " + hourSelect("to", typeof s.quietTo === "number" ? s.quietTo : null) + '</label></div><p class="hint">Hours use the clock on this device. Leave both hours empty to skip the window.</p><button class="btn btn-primary" type="submit">Save</button></form>');
  }

  function keysHTML() {
    function row(key, what) { return '<div class="search-row"><strong>' + R.esc(key) + "</strong><span>" + R.esc(what) + "</span></div>"; }
    return page("Keys", "These keys work on the clip feed when a text field is not focused.",
      row("J", "Next clip") +
      row("K", "Previous clip") +
      row("Space", "Play or pause") +
      row("M", "Mute") +
      row("F", "Full screen") +
      row("L", "Rose the clip that is playing") +
      row("B", "Bookmark the clip that is playing") +
      row("W", "Watch later") +
      row("Arrow down / up", "Next or previous clip") +
      row("Escape", "Close what is open") +
      '<p class="hint">On a phone, the same actions are on the clip.</p>');
  }

  function myView(route) {
    if (!R || !route) return null;
    if (route.name === "tools") return toolsHTML();
    if (route.name === "rdrafts") return rdraftsHTML();
    if (route.name === "hold") return holdHTML();
    if (route.name === "tagbox") return tagboxHTML();
    if (route.name === "bnotes") return bnotesHTML();
    if (route.name === "squeue") return squeueHTML();
    if (route.name === "collage") return collageHTML();
    if (route.name === "albums") return albumsHTML();
    if (route.name === "blabels") return blabelsHTML();
    if (route.name === "groupdesk") return gtoolsHTML();
    if (route.name === "announces") return announcesHTML();
    if (route.name === "meets") return meetsHTML();
    if (route.name === "cuts") return cutsHTML();
    if (route.name === "watchgoal") return goalHTML();
    if (route.name === "caps") return capsHTML();
    if (route.name === "rehearse") return rehearseHTML();
    if (route.name === "chatmarks") return marksHTML();
    if (route.name === "lowers") return lowersHTML();
    if (route.name === "storage") return storageHTML();
    if (route.name === "mex") return mexHTML();
    if (route.name === "words") return wordsHTML(R.ui.wordReport || "");
    if (route.name === "follows") return followsHTML();
    if (route.name === "psections") return psectionsHTML();
    if (route.name === "hush") return quietHTML();
    if (route.name === "keys") return keysHTML();
    return null;
  }

  function saveReplyDraft(postId, text) {
    var clean = String(text || "").trim().slice(0, 500);
    if (!clean) { R.toast("Write the reply first."); return; }
    R.state.replyDrafts = R.state.replyDrafts || [];
    var existing = replyDraftFor(postId);
    if (existing) { existing.text = clean; existing.at = Date.now(); }
    else R.state.replyDrafts.unshift({ id: R.uid("rd"), postId: postId, text: clean, at: Date.now() });
    if (R.state.replyDrafts.length > 40) R.state.replyDrafts.length = 40;
    R.save();
    R.toast("Reply draft saved on this device");
  }

  function renameOwnTag(from, to) {
    var notes = 0;
    var clips = 0;
    var re = new RegExp("#" + from + "\\b", "ig");
    (R.state.posts || []).forEach(function (p) {
      if (p.authorId !== "me") return;
      var before = p.text || "";
      var after = before.replace(re, "#" + to);
      var tags = p.tags || [];
      var changed = after !== before;
      if (tags.indexOf(from) >= 0) {
        p.tags = tags.map(function (tag) { return tag === from ? to : tag; });
        changed = true;
      }
      if (changed) { p.text = after; if (R.parseTags) p.tags = R.parseTags(after); notes++; }
    });
    (R.state.videos || []).forEach(function (v) {
      if (v.authorId !== "me") return;
      var before = v.caption || "";
      var after = before.replace(re, "#" + to);
      var tags = v.tags || [];
      var changed = after !== before;
      if (tags.indexOf(from) >= 0) changed = true;
      if (!changed) return;
      v.caption = after;
      if (R.parseTags) v.tags = R.parseTags(after);
      clips++;
    });
    return { notes: notes, clips: clips };
  }

  function boardText(board) {
    var lines = [board.name];
    if (board.description) lines.push(board.description);
    (R.state.pins || []).forEach(function (pin) {
      if (pin.boardId !== board.id) return;
      var title = pin.kind === "video" ? ((R.videoById(pin.refId) || {}).title || "Clip") : String((R.postById(pin.refId) || {}).text || "Note");
      var label = (R.state.pinLabels || {})[pin.id] || "";
      lines.push("- " + title + (label ? " [" + label + "]" : "") + (pin.note ? " — " + pin.note : ""));
    });
    var checks = (R.state.checklists || {})[board.id] || [];
    if (checks.length) {
      lines.push("Checklist");
      checks.forEach(function (item) { lines.push((item.done ? "[done] " : "[ ] ") + item.text); });
    }
    return lines.join("\n");
  }

  function makeCollage(files, text, alt) {
    var images = [];
    for (var i = 0; i < files.length && images.length < 4; i++) {
      if (files[i] && String(files[i].type || "").indexOf("image/") === 0) images.push(files[i]);
    }
    if (images.length < 2) { R.toast("Choose at least two images."); return; }
    var loaded = [];
    var left = images.length;
    var failed = false;
    images.forEach(function (file, index) {
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          loaded[index] = img;
          left--;
          if (left === 0 && !failed) paint();
        };
        img.onerror = function () { failed = true; R.toast("One image could not be opened."); };
        img.src = String(reader.result || "");
      };
      reader.onerror = function () { failed = true; R.toast("One image could not be read."); };
      reader.readAsDataURL(file);
    });
    function paint() {
      var canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1080;
      var ctx = canvas.getContext("2d");
      if (!ctx) { R.toast("This browser could not draw the collage."); return; }
      ctx.fillStyle = "#1c1214";
      ctx.fillRect(0, 0, 1080, 1080);
      var cells = collageCells(loaded.length);
      for (var n = 0; n < loaded.length && n < cells.length; n++) {
        var cell = cells[n];
        drawCover(ctx, loaded[n], cell.x, cell.y, cell.w, cell.h);
      }
      canvas.toBlob(function (blob) {
        if (!blob) { R.toast("Could not save the collage."); return; }
        R.storeBlob(blob).then(function (id) {
          R.state.posts.unshift({
            id: R.uid("p"),
            authorId: "me",
            kind: "note",
            text: String(text || "").slice(0, 500),
            tags: R.parseTags ? R.parseTags(text || "") : [],
            mediaId: id,
            mediaType: "image",
            collage: true,
            alt: String(alt || "").slice(0, 180),
            audience: "all",
            replyMode: "all",
            createdAt: Date.now()
          });
          R.save();
          R.closeModal();
          R.toast("Collage posted. The photo stays on this device.");
          location.hash = "#/feed";
        }).catch(function () { R.toast("This browser blocked saving the photo."); });
      }, "image/jpeg", 0.86);
    }
  }

  function myAction(ctx) {
    if (!R || !ctx) return null;
    var name = ctx.action;
    var btn = ctx.btn;
    var id = btn ? (btn.getAttribute("data-id") || "") : "";
    if (name === "drop-rdraft") {
      R.state.replyDrafts = (R.state.replyDrafts || []).filter(function (item) { return item.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "save-rdraft") {
      var post = R.postById(id);
      if (!post) return true;
      var existing = replyDraftFor(id);
      R.openModal(R.modalWrap("Reply draft", '<form data-form="rdraft"><input type="hidden" name="post" value="' + R.esc(id) + '"><label>Reply<textarea name="text" maxlength="500" required>' + R.esc(existing ? existing.text : "") + '</textarea></label><p class="hint">Saved on this device. It is not posted until you send it from the note.</p><button class="btn btn-primary" type="submit">Save draft</button></form>'));
      return true;
    }
    if (name === "save-cdraft") {
      R.openModal(R.modalWrap("Comment draft", '<form data-form="cdraft"><input type="hidden" name="entity" value="post:' + R.esc(id) + '"><label>Comment<textarea name="text" maxlength="500" required></textarea></label><p class="hint">Kept on this device. Copy it when you want to post it.</p><button class="btn btn-primary" type="submit">Save draft</button></form>'));
      return true;
    }
    if (name === "copy-cdraft") {
      var draft = findBy(R.state.commentDrafts || [], id);
      if (draft) R.copyText(draft.text || "");
      R.toast(draft ? "Copied" : "That draft is gone");
      return true;
    }
    if (name === "drop-cdraft") {
      R.state.commentDrafts = (R.state.commentDrafts || []).filter(function (item) { return item.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "split-thread") {
      var source = R.postById(id);
      if (!source || source.authorId !== "me") { R.toast("You can split a note you wrote."); return true; }
      var parts = String(source.text || "").split(/\n\s*\n/).map(function (part) { return part.trim(); }).filter(Boolean);
      if (parts.length < 2) { R.toast("Add a blank line between the parts first."); return true; }
      var threadId = source.threadId || R.uid("th");
      source.threadId = threadId;
      source.text = parts[0].slice(0, source.kind === "long" ? 4000 : 500);
      if (R.parseTags) source.tags = R.parseTags(source.text);
      for (var i = 1; i < parts.length; i++) {
        R.state.posts.unshift({
          id: R.uid("p"),
          authorId: "me",
          kind: "note",
          threadId: threadId,
          text: parts[i].slice(0, 500),
          tags: R.parseTags ? R.parseTags(parts[i]) : [],
          audience: source.audience === "friends" ? "friends" : "all",
          createdAt: Date.now() + i
        });
      }
      R.save();
      R.closeModal();
      R.toast("Split into " + parts.length + " notes in one thread");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "hold-ask") {
      R.openModal(R.modalWrap("Hold this note", '<p class="hint">The note leaves the feed until then. It stays on this device.</p><div class="row"><button type="button" class="btn btn-quiet" data-action="hold-for" data-id="' + R.esc(id) + '" data-hours="1">1 hour</button><button type="button" class="btn btn-quiet" data-action="hold-for" data-id="' + R.esc(id) + '" data-hours="6">6 hours</button><button type="button" class="btn btn-quiet" data-action="hold-for" data-id="' + R.esc(id) + '" data-hours="24">24 hours</button></div>'));
      return true;
    }
    if (name === "hold-for") {
      var held = R.postById(id);
      var hours = parseInt(btn.getAttribute("data-hours") || "1", 10);
      if (!held || (hours !== 1 && hours !== 6 && hours !== 24)) return true;
      held.hideUntil = Date.now() + hours * 60 * 60 * 1000;
      R.save();
      R.closeModal();
      R.toast("Hidden from the feed until " + R.formatWhen(held.hideUntil));
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "hold-clear") {
      var back = R.postById(id);
      if (back) delete back.hideUntil;
      R.save();
      R.toast("Back on the feed");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "tag-mute") {
      var tag = cleanTag(btn.getAttribute("data-tag"));
      var span = parseInt(btn.getAttribute("data-hours") || "1", 10);
      if (!tag) return true;
      if (span !== 1 && span !== 24) span = 1;
      R.state.tagMutes = activeMutes().filter(function (item) { return item.tag !== tag; });
      R.state.tagMutes.unshift({ tag: tag, until: Date.now() + span * 60 * 60 * 1000 });
      R.save();
      R.toast("#" + tag + " is hidden until " + R.formatWhen(R.state.tagMutes[0].until));
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "tag-unmute") {
      var unmute = cleanTag(btn.getAttribute("data-tag"));
      R.state.tagMutes = (R.state.tagMutes || []).filter(function (item) { return item.tag !== unmute; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "tag-hide-clips") {
      var hideTag = cleanTag(btn.getAttribute("data-tag"));
      var ids = [];
      R.state.hiddenVideos = R.state.hiddenVideos || [];
      (R.state.videos || []).forEach(function (v) {
        if ((v.tags || []).indexOf(hideTag) < 0) return;
        if (R.state.hiddenVideos.indexOf(v.id) >= 0) return;
        R.state.hiddenVideos.push(v.id);
        ids.push(v.id);
      });
      R.save();
      if (!ids.length) { R.toast("No visible clips use that tag."); return true; }
      R.offerUndo("Hid " + ids.length + (ids.length === 1 ? " clip" : " clips"), function () {
        R.state.hiddenVideos = (R.state.hiddenVideos || []).filter(function (vid) { return ids.indexOf(vid) < 0; });
        R.save();
        R.fillView({ keepScroll: true });
      });
      return true;
    }
    if (name === "bnote-edit") {
      var kind = btn.getAttribute("data-kind") || "post";
      var key = bookmarkKey(kind, id);
      var note = (R.state.bookmarkNotes || {})[key] || "";
      R.openModal(R.modalWrap("Bookmark note", '<form data-form="bnote"><input type="hidden" name="kind" value="' + R.esc(kind) + '"><input type="hidden" name="id" value="' + R.esc(id) + '"><label>Note<textarea name="text" maxlength="280">' + R.esc(note) + '</textarea></label><p class="hint">Only this browser keeps this note.</p><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "squeue-drop") {
      R.state.storyQueue = (R.state.storyQueue || []).filter(function (item) { return item.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "add-sticker") {
      var story = findStory(id);
      if (!story || story.authorId !== "me") { R.toast("Add a line to a story you posted."); return true; }
      if ((story.stickers || []).length >= 3) { R.toast("That story already has three lines."); return true; }
      R.openModal(R.modalWrap("Story line", '<form data-form="sticker"><input type="hidden" name="story" value="' + R.esc(id) + '"><label>Line<input name="text" maxlength="60" required></label><label>Place<select name="slot"><option value="top">Top</option><option value="middle">Middle</option><option value="bottom">Bottom</option></select></label><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "album-move") {
      var albumPost = R.postById(btn.getAttribute("data-post"));
      if (!albumPost || !albumPost.album) return true;
      var index = parseInt(btn.getAttribute("data-index") || "0", 10);
      var dir = parseInt(btn.getAttribute("data-dir") || "1", 10);
      if (moveList(albumPost.album, index, dir)) {
        albumPost.mediaId = albumPost.album[0].id;
        albumPost.mediaType = albumPost.album[0].type;
        R.save();
        R.fillView({ keepScroll: true });
      }
      return true;
    }
    if (name === "pin-label") {
      var current = (R.state.pinLabels || {})[id] || "";
      R.openModal(R.modalWrap("Pin label", '<form data-form="pin-label"><input type="hidden" name="pin" value="' + R.esc(id) + '"><label>Label<input name="label" maxlength="24" value="' + R.esc(current) + '"></label><p class="hint">Leave it empty to clear the label.</p><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "pin-label-filter") {
      var label = btn.getAttribute("data-label") || "";
      if (!label) { R.ui.pinLabel = ""; R.ui.pinLabelBoard = ""; }
      else { R.ui.pinLabel = label; R.ui.pinLabelBoard = id; }
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "checks-sink") {
      var items = (R.state.checklists || {})[id] || [];
      var open = [];
      var done = [];
      items.forEach(function (item) { (item.done ? done : open).push(item); });
      if (!R.state.checklists) R.state.checklists = {};
      R.state.checklists[id] = open.concat(done);
      R.save();
      R.toast(done.length ? "Moved " + done.length + " done items down" : "Nothing is checked");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "board-text") {
      var board = R.findBoard(id);
      if (!board) return true;
      downloadText("roses-board.txt", boardText(board));
      R.toast("Board text downloaded");
      return true;
    }
    if (name === "guide-new" || name === "guide-open") {
      var groupId = name === "guide-new" ? id : (btn.getAttribute("data-group") || "");
      var guide = name === "guide-open" ? findBy(guidesOf(groupId), id) : null;
      R.openModal(R.modalWrap(guide ? "Edit guide" : "New guide",
        '<form data-form="guide"><input type="hidden" name="group" value="' + R.esc(groupId) + '">' +
        (guide ? '<input type="hidden" name="id" value="' + R.esc(guide.id) + '">' : "") +
        '<label>Title<input name="title" maxlength="60" required value="' + R.esc(guide ? guide.title : "") + '"></label>' +
        '<label>Summary<input name="summary" maxlength="120" value="' + R.esc(guide ? (guide.summary || "") : "") + '"></label>' +
        '<label>Text<textarea name="text" maxlength="4000">' + R.esc(guide ? (guide.text || "") : "") + '</textarea></label>' +
        '<p class="hint">Saved with the group on this device. It is not a post.</p><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "guide-drop") {
      var gid = btn.getAttribute("data-group");
      R.state.guides[gid] = guidesOf(gid).filter(function (guide) { return guide.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "guide-move") {
      var list = guidesOf(btn.getAttribute("data-group"));
      if (moveList(list, parseInt(btn.getAttribute("data-index") || "0", 10), parseInt(btn.getAttribute("data-dir") || "1", 10))) {
        R.save();
        R.fillView({ keepScroll: true });
      }
      return true;
    }
    if (name === "rules-restore") {
      var rulesGroup = R.findGroup(btn.getAttribute("data-group"));
      var prior = rulesGroup ? findBy(historyOf(rulesGroup.id), id) : null;
      if (!rulesGroup || !prior || rulesGroup.createdBy !== "me") { R.toast("You can restore rules on a group you created."); return true; }
      var nowText = rulesGroup.rules || "";
      rulesGroup.rules = prior.text || "";
      historyOf(rulesGroup.id).unshift({ id: R.uid("rh"), text: nowText, at: Date.now() });
      if (historyOf(rulesGroup.id).length > 12) historyOf(rulesGroup.id).length = 12;
      R.save();
      R.toast("Rules replaced with the earlier text");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "meet-drop") {
      var eventId = btn.getAttribute("data-event");
      R.state.meetings[eventId] = meetingsOf(eventId).filter(function (note) { return note.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "cut-new") {
      R.openModal(R.modalWrap("New cut list", '<form data-form="cut-new"><label>Name<input name="name" maxlength="40" required></label><button class="btn btn-primary" type="submit">Create</button></form>'));
      return true;
    }
    if (name === "cut-drop") {
      R.state.cuts = (R.state.cuts || []).filter(function (cut) { return cut.id !== id; });
      R.save();
      if (R.route().a) location.hash = "#/cuts";
      else R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "cut-step-move") {
      var cut = findBy(R.state.cuts || [], btn.getAttribute("data-cut"));
      if (cut && moveList(cut.steps || [], parseInt(btn.getAttribute("data-index") || "0", 10), parseInt(btn.getAttribute("data-dir") || "1", 10))) {
        R.save();
        R.fillView({ keepScroll: true });
      }
      return true;
    }
    if (name === "cut-step-drop") {
      var host = findBy(R.state.cuts || [], btn.getAttribute("data-cut"));
      if (host) host.steps = (host.steps || []).filter(function (step) { return step.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "cut-play") {
      var videoId = btn.getAttribute("data-video") || "";
      var at = parseFloat(btn.getAttribute("data-at") || "0");
      if (isNaN(at)) at = 0;
      R.ui.pendingSeek = { id: videoId, at: at };
      ensureSeek();
      var card = document.querySelector('.stage .vcard[data-video="' + videoId + '"]');
      if (card && card._player && card._player.seek) {
        card._player.seek(at);
        R.ui.pendingSeek = null;
        return true;
      }
      location.hash = "#/v/" + videoId;
      return true;
    }
    if (name === "cut-add-current") {
      var playing = R.currentVideo();
      if (!playing) { R.toast("Open a clip first."); return true; }
      var lists = R.state.cuts || [];
      if (!lists.length) { R.toast("Make a cut list first."); location.hash = "#/cuts"; return true; }
      var opts = lists.map(function (cut) { return '<option value="' + R.esc(cut.id) + '">' + R.esc(cut.name) + "</option>"; }).join("");
      var player = currentPlayer();
      var fraction = player && typeof player.p === "number" ? player.p : 0;
      R.openModal(R.modalWrap("Add this moment", '<form data-form="cut-current"><input type="hidden" name="video" value="' + R.esc(playing.id) + '"><input type="hidden" name="at" value="' + fraction + '"><p class="meta">' + R.esc(playing.title || "Clip") + " · " + Math.round(fraction * 100) + '%</p><label>Cut list<select name="cut">' + opts + '</select></label><label>Note<input name="note" maxlength="80"></label><button class="btn btn-primary" type="submit">Add</button></form>'));
      return true;
    }
    if (name === "watchgoal-clear") {
      R.state.watchGoal = null;
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "caption-restore") {
      var video = R.videoById(btn.getAttribute("data-video"));
      var version = video ? findBy(versionsOf(video.id), id) : null;
      if (!video || !version || video.authorId !== "me") return true;
      versionsOf(video.id).unshift({ id: R.uid("cap"), text: video.caption || "", at: Date.now() });
      if (versionsOf(video.id).length > 8) versionsOf(video.id).length = 8;
      video.caption = version.text || "";
      if (R.parseTags) video.tags = R.parseTags(video.caption);
      R.save();
      R.toast("Caption restored");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "endcard-edit") {
      var clip = R.videoById(id);
      if (!clip || clip.authorId !== "me") { R.toast("End cards are for clips you posted."); return true; }
      R.openModal(R.modalWrap("End card", '<form data-form="endcard"><input type="hidden" name="id" value="' + R.esc(id) + '"><label>Line<input name="text" maxlength="80" value="' + R.esc(clip.endCard || "") + '"></label><p class="hint">Shown from the clip menu. It stays on this device.</p><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "rehearse-stop") {
      var session = R.state.rehearsal;
      if (!session) return true;
      R.state.rehearsalLogs = R.state.rehearsalLogs || [];
      R.state.rehearsalLogs.unshift({
        id: R.uid("reh"),
        title: session.title || "Rehearsal",
        startedAt: session.startedAt,
        endedAt: Date.now(),
        chat: session.chat || []
      });
      if (R.state.rehearsalLogs.length > 20) R.state.rehearsalLogs.length = 20;
      R.state.rehearsal = null;
      R.save();
      R.toast("Rehearsal saved on this device");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "rehearse-download") {
      var log = findBy(R.state.rehearsalLogs || [], id);
      if (!log) return true;
      var body = (log.title || "Rehearsal") + "\n" + (log.chat || []).map(function (line) { return line.text || ""; }).join("\n");
      downloadText("roses-rehearsal.txt", body);
      R.toast("Rehearsal downloaded");
      return true;
    }
    if (name === "chatmark-save") {
      var transcript = findBy(R.state.transcripts || [], btn.getAttribute("data-transcript"));
      var index = parseInt(btn.getAttribute("data-index") || "-1", 10);
      var line = transcript && transcript.lines ? transcript.lines[index] : null;
      if (!line) return true;
      R.state.chatMarks = R.state.chatMarks || [];
      R.state.chatMarks.unshift({ id: R.uid("mark"), transcriptId: transcript.id, name: line.name || "", text: line.text || "", at: Date.now() });
      if (R.state.chatMarks.length > 40) R.state.chatMarks.length = 40;
      R.save();
      R.toast("Line kept on this device");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "chatmark-drop") {
      R.state.chatMarks = (R.state.chatMarks || []).filter(function (mark) { return mark.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "lower-apply") {
      var index = parseInt(btn.getAttribute("data-index") || "-1", 10);
      var line = (R.state.lowerPresets || [])[index];
      if (!line) return true;
      R.state.settings.lowerThird = line;
      R.save();
      R.toast("Lower third set on this screen");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "lower-drop") {
      var at = parseInt(btn.getAttribute("data-index") || "-1", 10);
      if (at >= 0) (R.state.lowerPresets || []).splice(at, 1);
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "export-thread") {
      var thread = (R.state.messages || {})[id];
      if (!thread) return true;
      var text = (thread.lines || []).map(function (line) { return line.text || ""; }).join("\n");
      downloadText("roses-messages.txt", text);
      R.toast(text ? "Thread downloaded" : "That thread has no lines");
      return true;
    }
    if (name === "export-follows") {
      var handles = (R.state.follows || []).map(function (pid) {
        var person = R.profile(pid);
        return person && person.handle ? "@" + person.handle : pid;
      });
      downloadText("roses-follows.txt", handles.join("\n"));
      R.toast(handles.length ? "Handles downloaded" : "No follows to download");
      return true;
    }
    if (name === "psection-new" || name === "psection-edit") {
      var section = name === "psection-edit" ? findBy(R.state.profileSections || [], id) : null;
      R.openModal(R.modalWrap(section ? "Edit section" : "Profile section",
        '<form data-form="psection">' + (section ? '<input type="hidden" name="id" value="' + R.esc(section.id) + '">' : "") +
        '<label>Title<input name="title" maxlength="40" required value="' + R.esc(section ? section.title : "") + '"></label>' +
        '<label>Text<textarea name="text" maxlength="600" required>' + R.esc(section ? (section.text || "") : "") + '</textarea></label>' +
        '<button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "psection-drop") {
      R.state.profileSections = (R.state.profileSections || []).filter(function (section) { return section.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "psection-move") {
      if (moveList(R.state.profileSections || [], parseInt(btn.getAttribute("data-index") || "0", 10), parseInt(btn.getAttribute("data-dir") || "1", 10))) {
        R.save();
        R.fillView({ keepScroll: true });
      }
      return true;
    }
    return null;
  }

  function myForm(ctx) {
    if (!R || !ctx) return null;
    var kind = ctx.kind;
    var data = ctx.data || {};
    if (kind === "rules") {
      var group = R.findGroup(data.id);
      var next = String(data.rules || "").trim();
      if (group && group.createdBy === "me" && (group.rules || "") !== next) {
        historyOf(group.id).unshift({ id: R.uid("rh"), text: group.rules || "", at: Date.now() });
        if (historyOf(group.id).length > 12) historyOf(group.id).length = 12;
        R.save();
      }
      return null;
    }
    if (kind === "caption-save") {
      var video = R.videoById(data.id);
      var nextCap = String(data.caption || "").trim();
      if (video && video.authorId === "me" && (video.caption || "") !== nextCap) {
        versionsOf(video.id).unshift({ id: R.uid("cap"), text: video.caption || "", at: Date.now() });
        if (versionsOf(video.id).length > 8) versionsOf(video.id).length = 8;
        R.save();
      }
      return null;
    }
    if (kind === "reply") {
      if (String(data.text || "").trim() && data.replyTo) {
        dropReplyDraft(data.replyTo);
        R.save();
      }
      return null;
    }
    if (kind === "rdraft") {
      saveReplyDraft(data.post, data.text);
      R.closeModal();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "cdraft") {
      var text = String(data.text || "").trim().slice(0, 500);
      if (!text) { R.toast("Write the comment."); return true; }
      R.state.commentDrafts = R.state.commentDrafts || [];
      R.state.commentDrafts.unshift({ id: R.uid("cd"), entity: data.entity || "", text: text, at: Date.now() });
      if (R.state.commentDrafts.length > 30) R.state.commentDrafts.length = 30;
      R.save();
      R.closeModal();
      R.toast("Comment draft saved on this device");
      return true;
    }
    if (kind === "tag-rename") {
      var from = cleanTag(data.from);
      var to = cleanTag(data.to);
      if (!from || !to) { R.toast("Use letters and numbers."); return true; }
      if (from === to) { R.toast("Those are the same tag."); return true; }
      var changed = renameOwnTag(from, to);
      R.save();
      R.toast("Updated " + changed.notes + " notes and " + changed.clips + " clips you posted");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "bnote") {
      var key = bookmarkKey(data.kind || "post", data.id);
      var note = String(data.text || "").trim().slice(0, 280);
      R.state.bookmarkNotes = R.state.bookmarkNotes || {};
      if (note) R.state.bookmarkNotes[key] = note;
      else delete R.state.bookmarkNotes[key];
      R.save();
      R.closeModal();
      R.toast(note ? "Bookmark note saved" : "Bookmark note cleared");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "squeue") {
      var when = data.when ? new Date(data.when).getTime() : 0;
      if (!when || when < Date.now() - 60000) { R.toast("Pick a time that has not already passed."); return true; }
      var sticker = String(data.sticker || "").trim().slice(0, 60);
      R.state.storyQueue = R.state.storyQueue || [];
      R.state.storyQueue.unshift({
        id: R.uid("sq"),
        text: String(data.text || "").trim().slice(0, 180),
        at: when,
        audience: data.close === "1" ? "close" : "all",
        bg: "crimson",
        stickers: sticker ? [{ text: sticker, slot: "middle" }] : []
      });
      R.save();
      R.toast("Scheduled. It is added while Roses is open.");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "sticker") {
      var story = findStory(data.story);
      var line = String(data.text || "").trim().slice(0, 60);
      if (!story || !line) { R.toast("Write the line."); return true; }
      story.stickers = story.stickers || [];
      if (story.stickers.length >= 3) { R.toast("That story already has three lines."); return true; }
      var slot = data.slot === "top" || data.slot === "bottom" ? data.slot : "middle";
      story.stickers.push({ text: line, slot: slot });
      R.save();
      R.closeModal();
      R.toast("Line saved on the story");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "collage") {
      var input = ctx.form ? ctx.form.querySelector('input[type="file"]') : null;
      var files = input && input.files;
      if (!files || files.length < 2) { R.toast("Choose at least two images."); return true; }
      makeCollage(files, data.text, data.alt);
      return true;
    }
    if (kind === "pin-label") {
      var label = String(data.label || "").trim().slice(0, 24);
      R.state.pinLabels = R.state.pinLabels || {};
      if (label) R.state.pinLabels[data.pin] = label;
      else delete R.state.pinLabels[data.pin];
      R.save();
      R.closeModal();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "guide") {
      var title = String(data.title || "").trim().slice(0, 60);
      if (!title || !R.findGroup(data.group)) { R.toast("Name the guide."); return true; }
      var guides = guidesOf(data.group);
      var guide = data.id ? findBy(guides, data.id) : null;
      if (guide) {
        guide.title = title;
        guide.summary = String(data.summary || "").trim().slice(0, 120);
        guide.text = String(data.text || "").slice(0, 4000);
        guide.at = Date.now();
      } else {
        guides.unshift({ id: R.uid("guide"), title: title, summary: String(data.summary || "").trim().slice(0, 120), text: String(data.text || "").slice(0, 4000), at: Date.now() });
      }
      R.save();
      R.closeModal();
      R.toast("Guide saved on this device");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "role-set") {
      var role = String(data.role || "").trim().slice(0, 24);
      var roles = rolesOf(data.group);
      if (role) roles[data.person] = role;
      else delete roles[data.person];
      R.save();
      R.toast(role ? "Role saved on this device" : "Role cleared");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "meet-add") {
      var ev = R.findEvent(data.event);
      var note = String(data.text || "").trim().slice(0, 1000);
      if (!ev || !note) { R.toast("Write the note."); return true; }
      meetingsOf(ev.id).unshift({ id: R.uid("meet"), text: note, at: Date.now() });
      R.save();
      R.toast("Meeting note saved");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "cut-new") {
      var name = String(data.name || "").trim().slice(0, 40);
      if (!name) { R.toast("Name the cut list."); return true; }
      R.state.cuts = R.state.cuts || [];
      var cut = { id: R.uid("cut"), name: name, steps: [], createdAt: Date.now() };
      R.state.cuts.unshift(cut);
      R.save();
      R.closeModal();
      location.hash = "#/cuts/" + cut.id;
      return true;
    }
    if (kind === "cut-step" || kind === "cut-current") {
      var host = findBy(R.state.cuts || [], data.cut);
      if (!host || !R.videoById(data.video)) { R.toast("Choose a clip."); return true; }
      var pct = parseFloat(data.at || "0");
      if (kind === "cut-step") pct = pct / 100;
      if (isNaN(pct) || pct < 0) pct = 0;
      if (pct > 1) pct = 1;
      host.steps = host.steps || [];
      host.steps.push({ id: R.uid("step"), videoId: data.video, at: pct, note: String(data.note || "").trim().slice(0, 80) });
      R.save();
      R.closeModal();
      R.toast("Step added");
      if (R.route().name !== "cuts") location.hash = "#/cuts/" + host.id;
      else R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "watchgoal") {
      var target = parseInt(data.target || "0", 10);
      if (!target || target < 1) target = 1;
      if (target > 50) target = 50;
      R.state.watchGoal = { target: target, since: Date.now() };
      R.save();
      R.toast("Goal started. The count is clips watched after this moment.");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "endcard") {
      var owned = R.videoById(data.id);
      if (!owned || owned.authorId !== "me") return true;
      owned.endCard = String(data.text || "").trim().slice(0, 80);
      R.save();
      R.closeModal();
      R.toast(owned.endCard ? "End card saved" : "End card cleared");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "rehearse-start") {
      var title = String(data.title || "").trim().slice(0, 80);
      if (!title) { R.toast("Name the rehearsal."); return true; }
      R.state.rehearsal = { title: title, startedAt: Date.now(), chat: [] };
      R.save();
      R.toast("Rehearsal started on this device");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "rehearse-line") {
      if (!R.state.rehearsal) return true;
      var said = String(data.text || "").trim().slice(0, 200);
      if (!said) return true;
      R.state.rehearsal.chat = R.state.rehearsal.chat || [];
      R.state.rehearsal.chat.push({ text: said, at: Date.now() });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "lower-add") {
      var preset = String(data.text || "").trim().slice(0, 80);
      if (!preset) { R.toast("Write the line."); return true; }
      R.state.lowerPresets = R.state.lowerPresets || [];
      if (R.state.lowerPresets.indexOf(preset) < 0) R.state.lowerPresets.unshift(preset);
      if (R.state.lowerPresets.length > 12) R.state.lowerPresets.length = 12;
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "word-check") {
      var sample = String(data.text || "");
      var low = sample.toLowerCase();
      var muted = [];
      var mod = [];
      (R.state.mutedWords || []).forEach(function (word) {
        var w = String(word || "").trim().toLowerCase();
        if (w && low.indexOf(w) >= 0) muted.push(w);
      });
      (R.state.modWords || []).forEach(function (word) {
        var w = String(word || "").trim().toLowerCase();
        if (w && low.indexOf(w) >= 0) mod.push(w);
      });
      R.ui.wordReport = '<div class="card"><p>Muted words found: ' + (muted.length ? R.esc(muted.join(", ")) : "none") + "</p><p>Live filter words found: " + (mod.length ? R.esc(mod.join(", ")) : "none") + "</p></div>";
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "psection") {
      var heading = String(data.title || "").trim().slice(0, 40);
      var body = String(data.text || "").trim().slice(0, 600);
      if (!heading || !body) { R.toast("Add a title and some text."); return true; }
      R.state.profileSections = R.state.profileSections || [];
      var section = data.id ? findBy(R.state.profileSections, data.id) : null;
      if (section) { section.title = heading; section.text = body; }
      else R.state.profileSections.unshift({ id: R.uid("sec"), title: heading, text: body });
      if (R.state.profileSections.length > 8) R.state.profileSections.length = 8;
      R.save();
      R.closeModal();
      R.toast("Section saved on your profile");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "hush") {
      R.state.settings.quietAll = data.all === "1";
      var from = data.from === "" || data.from == null ? null : parseInt(data.from, 10);
      var to = data.to === "" || data.to == null ? null : parseInt(data.to, 10);
      R.state.settings.quietFrom = from >= 0 && from <= 23 ? from : null;
      R.state.settings.quietTo = to >= 0 && to <= 23 ? to : null;
      R.save();
      R.toast("Quiet setting saved on this device");
      R.fillView({ keepScroll: true });
      return true;
    }
    return null;
  }

  function alsoOn(pin) {
    if (!pin) return "";
    var names = [];
    (R.state.pins || []).forEach(function (other) {
      if (other.id === pin.id) return;
      if (other.kind !== pin.kind || other.refId !== pin.refId) return;
      var board = R.findBoard(other.boardId);
      if (board) names.push(board.name);
    });
    if (!names.length) return "";
    return '<p class="meta">Also on ' + R.esc(names.join(", ")) + "</p>";
  }

  window.RosesExpand = {
    attach: function (api) {
      if (prev.attach) prev.attach(api);
      R = api;
      ensureSeek();
    },
    afterBoot: function () {
      if (prev.afterBoot) prev.afterBoot();
      publishDue();
      if (tick) clearInterval(tick);
      tick = setInterval(publishDue, 15000);
      ensureSeek();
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
      if (ctx && ctx.btn && R) {
        var row = document.querySelector("#modal-root .row");
        var id = ctx.btn.getAttribute("data-id") || "";
        if (row && ctx.action === "note-tools" && id) {
          row.insertAdjacentHTML("beforeend",
            '<button type="button" class="btn btn-quiet" data-action="save-rdraft" data-id="' + R.esc(id) + '">Reply draft</button>' +
            '<button type="button" class="btn btn-quiet" data-action="save-cdraft" data-id="' + R.esc(id) + '">Comment draft</button>' +
            '<button type="button" class="btn btn-quiet" data-action="split-thread" data-id="' + R.esc(id) + '">Split thread</button>' +
            '<button type="button" class="btn btn-quiet" data-action="hold-ask" data-id="' + R.esc(id) + '">Hold</button>');
        }
        if (row && ctx.action === "clip-more" && id) {
          var video = R.videoById(id);
          var extra = '<button type="button" class="btn btn-quiet" data-action="cut-add-current">Add to cut list</button>';
          if (video && video.endCard) extra += '<p class="meta">End card · ' + R.esc(video.endCard) + "</p>";
          if (video && video.authorId === "me") extra += '<button type="button" class="btn btn-quiet" data-action="endcard-edit" data-id="' + R.esc(id) + '">End card</button><a class="btn btn-quiet" href="#/caps">Caption history</a>';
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
      if (p.collage) extra += '<p class="meta">Collage saved on this device.</p>';
      if (p.hideUntil && p.hideUntil > Date.now()) extra += '<p class="meta">On hold until ' + R.esc(R.formatWhen(p.hideUntil)) + "</p>";
      return extra + base;
    },
    postButtons: function (p) { return call("postButtons", p); },
    hideThread: function (p) { return call("hideThread", p); },
    videoButtons: function (v) { return call("videoButtons", v); },
    feedChrome: function () { return call("feedChrome"); },
    libraryExtra: function () {
      var base = call("libraryExtra") || "";
      return base + '<div class="row"><a class="btn btn-quiet" href="#/tools">Tools</a></div>';
    },
    nowExtra: function () {
      var base = call("nowExtra") || "";
      var held = heldPosts().length;
      var queued = (R.state.storyQueue || []).length;
      return base + '<a class="now-card" href="#/tools"><strong>Tools</strong><span>' + held + " on hold · " + queued + " stories waiting</span></a>";
    },
    profileHead: function (person) {
      var base = call("profileHead", person) || "";
      if (!R || !person || person.id !== "me") return base;
      var blocks = (R.state.profileSections || []).map(function (section) {
        return "<p><strong>" + R.esc(section.title) + "</strong><br>" + R.esc(section.text || "") + "</p>";
      }).join("");
      return base + blocks + '<p class="meta"><a href="#/psections">Profile sections</a> · <a href="#/tools">Tools</a></p>';
    },
    profileBody: function (ctx) { return call("profileBody", ctx); },
    profileTabLinks: function (person) { return call("profileTabLinks", person); },
    profileActions: function (person) { return call("profileActions", person); },
    groupTop: function (g) {
      var base = call("groupTop", g) || "";
      if (!R || !g) return base;
      var role = rolesOf(g.id).me || "";
      return base + '<p class="meta"><a href="#/groupdesk/' + R.esc(g.id) + '">Group tools</a>' + (role ? " · Your role on this device: " + R.esc(role) : "") + "</p>";
    },
    keepGroupPost: function (ctx) { return call("keepGroupPost", ctx); },
    boardChrome: function (board) {
      var base = call("boardChrome", board) || "";
      if (!R || !board) return base;
      return base + '<p class="meta"><a href="#/blabels/' + R.esc(board.id) + '">Labels</a></p>';
    },
    keepPin: function (ctx) {
      var prior = call("keepPin", ctx);
      if (prior === false) return false;
      if (!R || !R.ui.pinLabel || !ctx || !ctx.pin || !ctx.board) return true;
      if (R.ui.pinLabelBoard !== ctx.board.id) return true;
      return (R.state.pinLabels || {})[ctx.pin.id] === R.ui.pinLabel;
    },
    pinTools: function (entry) {
      var base = call("pinTools", entry) || "";
      if (!R || !entry || !entry.pinId) return base;
      var pin = null;
      (R.state.pins || []).forEach(function (item) { if (item.id === entry.pinId) pin = item; });
      var label = (R.state.pinLabels || {})[entry.pinId] || "";
      return base + (label ? '<p class="meta">' + R.esc(label) + "</p>" : "") + alsoOn(pin);
    },
    eventExtra: function (ev) {
      var base = call("eventExtra", ev) || "";
      if (!ev) return base;
      var n = meetingsOf(ev.id).length;
      return base + '<a class="btn btn-quiet" href="#/meets/' + R.esc(ev.id) + '">Meeting notes' + (n ? " · " + n : "") + "</a>";
    },
    storyChrome: function (story) {
      var base = call("storyChrome", story) || "";
      if (!R || !story) return base;
      var lines = (story.stickers || []).map(function (item) {
        return '<p class="meta">' + R.esc(item.slot || "middle") + " · " + R.esc(item.text || "") + "</p>";
      }).join("");
      var add = story.authorId === "me" && (story.stickers || []).length < 3
        ? '<button type="button" class="btn btn-quiet" data-action="add-sticker" data-id="' + R.esc(story.id) + '">Add a line</button>' : "";
      return lines + add + base;
    },
    liveTools: function () { return call("liveTools"); },
    liveEnded: function (info) { return call("liveEnded", info); },
    findChrome: function (q) { return call("findChrome", q); },
    tagTools: function (tag) { return call("tagTools", tag); },
    replyBox: function (p) {
      var prior = call("replyBox", p);
      if (typeof prior === "string") return prior;
      if (!R || !p) return null;
      var draft = replyDraftFor(p.id);
      if (!draft) return null;
      return '<form class="reply-form" data-form="reply"><input type="hidden" name="replyTo" value="' + R.esc(p.id) + '"><input name="text" maxlength="500" aria-label="Reply" value="' + R.esc(draft.text) + '"><button class="btn btn-quiet" type="submit">Reply</button><button type="button" class="btn btn-quiet" data-action="drop-rdraft" data-id="' + R.esc(draft.id) + '">Discard draft</button></form><p class="hint">Draft reply saved on this device.</p>';
    },
    decoratePost: function (ctx) { return call("decoratePost", ctx); },
    keepPost: function (p) {
      var prior = call("keepPost", p);
      if (prior === false) return false;
      if (!R || !p) return true;
      if (p.hideUntil && p.hideUntil > Date.now()) return false;
      if (tagMuted(p.tags)) return false;
      return true;
    },
    keepVideo: function (v) {
      var prior = call("keepVideo", v);
      if (prior === false) return false;
      if (!R || !v) return true;
      if (tagMuted(v.tags)) return false;
      return true;
    },
    quietNow: function () { return !!(R && inQuiet()); },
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
