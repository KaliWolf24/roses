/* Roses expansion: explore, notes, stories, boards, groups, clips, and live tools.
   Counts and people shown here are the ones stored in this browser, or a live
   directory that is actually connected. Messages stay on this device. */
(function () {
  "use strict";

  var R = null;

  function ready() { return !!R; }

  function findList(id) {
    var lists = R.state.lists || [];
    for (var i = 0; i < lists.length; i++) if (lists[i].id === id) return lists[i];
    return null;
  }
  function findPlaylist(id) {
    var lists = R.state.playlists || [];
    for (var i = 0; i < lists.length; i++) if (lists[i].id === id) return lists[i];
    return null;
  }
  function findPin(id) {
    var pins = R.state.pins || [];
    for (var i = 0; i < pins.length; i++) if (pins[i].id === id) return pins[i];
    return null;
  }
  function people() {
    var out = [];
    var ids = Object.keys(R.state.profiles || {});
    for (var i = 0; i < ids.length; i++) if (R.state.profiles[ids[i]]) out.push(R.state.profiles[ids[i]]);
    return out;
  }
  function isThreadRoot(p) {
    if (!p || !p.threadId) return true;
    var best = p;
    var posts = R.state.posts || [];
    for (var i = 0; i < posts.length; i++) {
      var other = posts[i];
      if (other.replyTo || other.threadId !== p.threadId) continue;
      if (other.createdAt < best.createdAt || (other.createdAt === best.createdAt && String(other.id) < String(best.id))) best = other;
    }
    return best.id === p.id;
  }
  function threadPosts(threadId) {
    var out = [];
    var posts = R.state.posts || [];
    for (var i = 0; i < posts.length; i++) {
      if (!posts[i].replyTo && posts[i].threadId === threadId) out.push(posts[i]);
    }
    out.sort(function (a, b) { return a.createdAt - b.createdAt; });
    return out;
  }
  function isBookmarked(kind, id) {
    var list = R.state.bookmarks || [];
    for (var i = 0; i < list.length; i++) if (list[i].kind === kind && list[i].id === id) return true;
    return false;
  }
  function inLater(id) {
    return (R.state.watchLater || []).indexOf(id) >= 0;
  }
  function playlistVideos(pl) {
    var out = [];
    if (!pl) return out;
    var ids = pl.videoIds || [];
    for (var i = 0; i < ids.length; i++) {
      var v = R.videoById(ids[i]);
      if (v && !R.clipHidden(v.id)) out.push(v);
    }
    return out;
  }
  function laterVideos() {
    var out = [];
    var ids = R.state.watchLater || [];
    for (var i = 0; i < ids.length; i++) {
      var v = R.videoById(ids[i]);
      if (v && !R.clipHidden(v.id)) out.push(v);
    }
    return out;
  }
  function topicName(groupId, topicId) {
    var list = (R.state.groupTopics && R.state.groupTopics[groupId]) || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === topicId) return list[i].name;
    return "";
  }
  function addNotice(text, href) {
    R.state.notices = R.state.notices || [];
    R.state.notices.unshift({ id: R.uid("n"), text: String(text || "").slice(0, 180), href: href || "#/inbox", at: Date.now(), read: false });
    if (R.state.notices.length > 80) R.state.notices.length = 80;
  }
  function unreadCount() {
    var n = 0;
    var list = (R && R.state && R.state.notices) || [];
    for (var i = 0; i < list.length; i++) if (!list[i].read) n++;
    return n;
  }
  function tagCounts() {
    var map = {};
    function add(tags) {
      for (var i = 0; i < (tags || []).length; i++) {
        var t = tags[i];
        if (!t) continue;
        map[t] = (map[t] || 0) + 1;
      }
    }
    var videos = R.state.videos || [];
    for (var v = 0; v < videos.length; v++) if (!R.clipHidden(videos[v].id)) add(videos[v].tags);
    var posts = R.state.posts || [];
    for (var p = 0; p < posts.length; p++) if (!posts[p].replyTo) add(posts[p].tags);
    var list = [];
    var keys = Object.keys(map);
    for (var k = 0; k < keys.length; k++) list.push({ tag: keys[k], n: map[keys[k]] });
    list.sort(function (a, b) { return b.n - a.n || (a.tag < b.tag ? -1 : 1); });
    return list;
  }
  function refreshChrome() {
    R.fillTopbar();
    R.paintRail();
  }
  function page(title, hint, inner) {
    return '<div class="page-wrap"><h2 class="section-label">' + R.esc(title) + "</h2>" + (hint ? '<p class="hint">' + hint + "</p>" : "") + inner + "</div>";
  }
  function row(href, title, meta) {
    return '<a class="search-row" href="' + href + '"><strong>' + R.esc(title) + "</strong>" + (meta ? "<span>" + R.esc(meta) + "</span>" : "") + "</a>";
  }

  function publishDue() {
    if (!ready()) return;
    var now = Date.now();
    var due = [];
    var keep = [];
    var list = R.state.scheduled || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].at && list[i].at <= now) due.push(list[i]);
      else keep.push(list[i]);
    }
    if (!due.length) return;
    for (var j = due.length - 1; j >= 0; j--) {
      var item = due[j];
      R.state.posts.unshift({
        id: R.uid("p"),
        authorId: "me",
        kind: item.long ? "long" : "note",
        text: item.text || "",
        tags: R.parseTags(item.text || ""),
        audience: item.audience === "friends" ? "friends" : "all",
        createdAt: Date.now()
      });
      addNotice("A scheduled note was posted", "#/feed");
    }
    R.state.scheduled = keep;
    R.save();
    R.toast(due.length === 1 ? "Scheduled note posted" : due.length + " scheduled notes posted");
    refreshChrome();
    var active = document.activeElement;
    var typing = active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.tagName === "SELECT");
    if (!typing) {
      var name = R.route().name;
      if (name === "feed" || name === "p" || name === "inbox" || name === "settings") R.fillView({ keepScroll: true });
    }
  }

  function exploreHTML() {
    var tags = tagCounts();
    var tagBits = tags.length ? '<div class="tag-row">' + tags.slice(0, 24).map(function (t) {
      return '<a class="board-chip" href="#/tag/' + encodeURIComponent(t.tag) + '"><strong>#' + R.esc(t.tag) + '</strong><span class="meta">' + t.n + (t.n === 1 ? " use on this device" : " uses on this device") + "</span></a>";
    }).join("") + "</div>" : '<p class="empty">Tags show up when a clip or note uses one.</p>';
    var cont = [];
    var history = R.state.history || [];
    for (var i = 0; i < history.length && cont.length < 8; i++) {
      var v = R.videoById(history[i].id);
      if (!v || R.clipHidden(v.id)) continue;
      var pct = Math.round((history[i].progress || 0) * 100);
      if (pct >= 90) continue;
      cont.push(row("#/v/" + encodeURIComponent(v.id), v.title || "Clip", pct + "% watched"));
    }
    var rooms = R.listedRooms();
    var liveBits = rooms.length ? rooms.slice(0, 4).map(function (room) {
      var action = room.mine ? "resume-live" : "watch-live";
      return '<button type="button" class="search-row" data-action="' + action + '" data-room="' + R.esc(room.id) + '"><strong>' + R.esc(room.title || "Live") + "</strong><span>" + R.esc((room.name || "Creator") + (room.handle ? " · @" + room.handle : "")) + "</span></button>";
    }).join("") : '<p class="empty">No public room is listed right now.</p>';
    var now = Date.now();
    var events = (R.state.events || []).filter(function (ev) { return ev.when >= now - 3600000; }).sort(function (a, b) { return a.when - b.when; }).slice(0, 4);
    var eventBits = events.length ? events.map(function (ev) {
      return row("#/groups/events", ev.name, (ev.live ? "Live · " : "") + R.untilLabel(ev.when));
    }).join("") : '<p class="empty">No upcoming events in this browser.</p>';
    var groups = (R.state.groups || []).filter(function (g) { return R.isMember(g.id); });
    var groupBits = groups.length ? groups.map(function (g) { return row("#/group/" + encodeURIComponent(g.id), g.name, R.memberCount(g.id) + (R.memberCount(g.id) === 1 ? " member" : " members")); }).join("") : '<p class="empty">Join a group and it will be listed here.</p>';
    var boards = (R.state.boards || []).filter(function (b) { return !b.secret; }).slice(0, 6);
    var boardBits = boards.length ? boards.map(function (b) {
      var n = (R.state.pins || []).filter(function (p) { return p.boardId === b.id; }).length;
      return row("#/boards/" + encodeURIComponent(b.id), b.name, n + (n === 1 ? " pin" : " pins"));
    }).join("") : '<p class="empty">Boards you create show up here. Hidden boards stay out of this list.</p>';
    var notes = (R.state.posts || []).filter(function (p) { return !p.replyTo && !p.threadId || isThreadRoot(p); }).filter(function (p) { return !p.replyTo; }).sort(R.byNewest).slice(0, 5);
    var noteBits = notes.length ? notes.map(function (p) { return row("#/p/" + encodeURIComponent(p.id), (p.text || "Note").slice(0, 90), R.ago(p.createdAt)); }).join("") : '<p class="empty">Notes you write show up here.</p>';
    return page("Explore", "Tags, unfinished clips, lives, events, groups, and boards already on this device. Public lives are rooms the directory can see. Counts are not padded.",
      "<h3>Tags on this device</h3>" + tagBits +
      "<h3>Continue watching</h3>" + (cont.length ? cont.join("") : '<p class="empty">Clips you start and do not finish show up here.</p>') +
      "<h3>Live now</h3>" + liveBits +
      '<p class="row"><button type="button" class="btn btn-live" data-action="go-live"><span class="live-dot"></span>Go Live</button><button type="button" class="btn btn-quiet" data-action="schedule-live">Schedule a live</button></p>' +
      "<h3>Upcoming</h3>" + eventBits +
      "<h3>Your groups</h3>" + groupBits +
      "<h3>Boards</h3>" + boardBits +
      "<h3>Recent notes</h3>" + noteBits);
  }

  function inboxHTML() {
    var notices = R.state.notices || [];
    var bits = notices.map(function (n) {
      return '<article class="card"><p>' + R.esc(n.text) + '</p><p class="meta">' + R.esc(R.ago(n.at)) + (n.read ? "" : " · Unread") + '</p><div class="row"><a class="btn btn-quiet" href="' + R.esc(n.href || "#/inbox") + '">Open</a><button type="button" class="btn btn-quiet" data-action="drop-notice" data-id="' + R.esc(n.id) + '">Remove</button></div></article>';
    }).join("");
    var now = Date.now();
    var soon = (R.state.events || []).filter(function (ev) { return ev.when >= now - 600000 && ev.when - now < 48 * 3600000; }).sort(function (a, b) { return a.when - b.when; });
    var soonBits = soon.map(function (ev) {
      return '<a class="search-row" href="#/groups/events"><strong>' + R.esc(ev.name) + "</strong><span>" + R.esc((ev.live ? "Live · " : "") + R.untilLabel(ev.when) + " · " + R.formatWhen(ev.when)) + "</span></a>";
    }).join("");
    var expiring = (R.state.stories || []).filter(function (s) {
      return s.authorId === "me" && (24 * 3600000 - (now - s.createdAt)) < 6 * 3600000 && (now - s.createdAt) < 24 * 3600000;
    });
    var expBits = expiring.map(function (s) {
      var left = Math.max(1, Math.round((24 * 3600000 - (now - s.createdAt)) / 60000));
      return '<p class="search-row"><strong>' + R.esc((s.text || "Your story").slice(0, 80)) + "</strong><span>" + left + " min left in the story row</span></p>";
    }).join("");
    var waiting = (R.state.scheduled || []).map(function (item) {
      return '<article class="card"><p>' + R.esc(item.text || "") + '</p><p class="meta">Posts ' + R.esc(R.formatWhen(item.at)) + '</p><button type="button" class="btn btn-quiet" data-action="drop-scheduled" data-id="' + R.esc(item.id) + '">Cancel</button></article>';
    }).join("");
    var unread = unreadCount();
    return page("Inbox", "Unread items are things this browser recorded, such as a scheduled note posting or a live ending. The lists under them are read from your events, stories, and schedule.",
      '<div class="row"><button type="button" class="btn btn-quiet" data-action="read-notices"' + (unread ? "" : " disabled") + ">Mark " + unread + " read</button></div>" +
      (bits || '<p class="empty">No notices yet.</p>') +
      "<h3>Coming up</h3>" + (soonBits || '<p class="empty">No events in the next two days.</p>') +
      "<h3>Stories leaving the row</h3>" + (expBits || '<p class="empty">None of your stories leave the row in the next six hours.</p>') +
      "<h3>Scheduled notes</h3>" + (waiting || '<p class="empty">Nothing is waiting to post.</p>'));
  }

  function messagesHTML() {
    var route = R.route();
    if (route.a) return threadHTML(decodeURIComponent(route.a));
    var threads = R.state.messages || {};
    var ids = Object.keys(threads);
    ids.sort(function (a, b) {
      var al = (threads[a].lines || []);
      var bl = (threads[b].lines || []);
      var at = al.length ? al[al.length - 1].at : 0;
      var bt = bl.length ? bl[bl.length - 1].at : 0;
      return bt - at;
    });
    var bits = ids.map(function (id) {
      var thread = threads[id];
      var lines = thread.lines || [];
      var last = lines.length ? lines[lines.length - 1].text : "No messages yet";
      var title = id === "saved" ? "Saved messages" : ((R.profile(id) || {}).name || "Person");
      return row("#/messages/" + encodeURIComponent(id), title, last.slice(0, 80));
    }).join("");
    return page("Messages", "Messages stay in this browser. They are not delivered to another device.",
      '<div class="row"><button type="button" class="btn btn-primary" data-action="new-message">New message</button><a class="btn btn-quiet" href="#/messages/saved">Saved messages</a></div>' +
      (bits || '<p class="empty">No messages yet.</p>'));
  }
  function threadHTML(id) {
    if (id !== "saved" && !R.profile(id)) {
      return page("Messages", "", '<div class="empty-state"><h2>That person is not in this browser.</h2><a class="btn btn-quiet" href="#/messages">Back</a></div>');
    }
    var thread = (R.state.messages || {})[id] || { lines: [] };
    var title = id === "saved" ? "Saved messages" : ((R.profile(id) || {}).name || "Person");
    var lines = (thread.lines || []).map(function (line) {
      return '<div class="bubble"><p>' + R.linkify(line.text || "") + '</p><p class="meta">' + R.esc(R.ago(line.at)) + "</p></div>";
    }).join("");
    return page(title, "Saved in this browser. This thread is not sent to another device.",
      '<p class="meta"><a href="#/messages">All messages</a></p><div class="thread">' + (lines || '<p class="empty">Nothing saved here yet.</p>') + "</div>" +
      '<form class="composer" data-form="message"><input type="hidden" name="with" value="' + R.esc(id) + '"><div style="flex:1"><label class="sr" for="msg-' + R.esc(id) + '">Message</label><textarea id="msg-' + R.esc(id) + '" name="text" maxlength="500" required placeholder="Write a message"></textarea><button class="btn btn-primary" type="submit">Save message</button></div></form>');
  }

  function savedHTML() {
    var bits = (R.state.bookmarks || []).map(function (mark) {
      if (mark.kind === "video") {
        var v = R.videoById(mark.id);
        if (!v) return "";
        return '<div class="search-row"><a href="#/v/' + R.esc(v.id) + '"><strong>' + R.esc(v.title || "Clip") + "</strong></a><button type=\"button\" class=\"btn btn-quiet\" data-action=\"toggle-bookmark\" data-kind=\"video\" data-id=\"" + R.esc(v.id) + "\">Remove</button></div>";
      }
      var post = R.postById(mark.id);
      if (!post) return "";
      return '<div class="search-row"><a href="#/p/' + R.esc(post.id) + '"><strong>' + R.esc((post.text || "Note").slice(0, 80)) + "</strong></a><button type=\"button\" class=\"btn btn-quiet\" data-action=\"toggle-bookmark\" data-kind=\"post\" data-id=\"" + R.esc(post.id) + "\">Remove</button></div>";
    }).join("");
    return page("Saved", "Bookmarks stay in this browser, separate from board pins.",
      '<div class="row"><a class="btn btn-quiet" href="#/queue">Watch later</a><a class="btn btn-quiet" href="#/playlists">Playlists</a><a class="btn btn-quiet" href="#/library">Library</a></div>' +
      (bits || '<p class="empty">Bookmark a note or a clip and it will show up here.</p>'));
  }

  function listsHTML() {
    var bits = (R.state.lists || []).map(function (list) {
      var n = ((R.state.listMembers || {})[list.id] || []).length;
      return '<article class="card"><h3><a href="#/list/' + R.esc(list.id) + '">' + R.esc(list.name) + "</a></h3><p>" + R.esc(list.description || "") + '</p><p class="meta">' + n + (n === 1 ? " person" : " people") + '</p><button type="button" class="btn btn-quiet" data-action="delete-list" data-id="' + R.esc(list.id) + '">Delete</button></article>';
    }).join("");
    return page("Lists", "A list collects notes from people already in this browser.",
      '<button type="button" class="btn btn-primary" data-action="new-list">New list</button>' + (bits || '<p class="empty">No lists yet.</p>'));
  }
  function listHTML() {
    var list = findList(R.route().a);
    if (!list) return page("Lists", "", '<div class="empty-state"><h2>That list is not on Roses.</h2><a class="btn btn-quiet" href="#/lists">Back</a></div>');
    var members = (R.state.listMembers || {})[list.id] || [];
    var memberBits = members.map(function (id) {
      var person = R.profile(id);
      if (!person) return "";
      return '<div class="search-row"><a href="' + R.personHref(person) + '"><strong>' + R.esc(person.name || "Creator") + "</strong><span>@" + R.esc(person.handle || "") + '</span></a><button type="button" class="btn btn-quiet" data-action="list-remove" data-list="' + R.esc(list.id) + '" data-id="' + R.esc(id) + '">Remove</button></div>';
    }).join("");
    var posts = (R.state.posts || []).filter(function (p) {
      return !p.replyTo && members.indexOf(p.authorId) >= 0 && isThreadRoot(p);
    }).sort(R.byNewest);
    return page(list.name, R.esc(list.description || "Notes from people on this list."),
      '<p class="meta"><a href="#/lists">All lists</a></p><div class="row"><button type="button" class="btn btn-primary" data-action="add-list-member" data-id="' + R.esc(list.id) + '">Add a person</button></div>' +
      "<h3>People</h3>" + (memberBits || '<p class="empty">No one is on this list yet.</p>') +
      "<h3>Notes</h3>" + (posts.length ? posts.map(R.postCard).join("") : '<p class="empty">Notes appear when someone on the list has written one.</p>'));
  }

  function playlistsHTML() {
    var bits = (R.state.playlists || []).map(function (pl) {
      var n = playlistVideos(pl).length;
      return '<article class="card"><h3><a href="#/playlist/' + R.esc(pl.id) + '">' + R.esc(pl.name) + "</a></h3><p class=\"meta\">" + n + (n === 1 ? " clip" : " clips") + '</p><div class="row"><a class="btn btn-primary" href="#/playlist/' + R.esc(pl.id) + '">Play</a><button type="button" class="btn btn-quiet" data-action="delete-playlist" data-id="' + R.esc(pl.id) + '">Delete</button></div>' +
        playlistVideos(pl).map(function (v) {
          return '<div class="search-row"><span>' + R.esc(v.title || "Clip") + '</span><button type="button" class="btn btn-quiet" data-action="playlist-remove" data-list="' + R.esc(pl.id) + '" data-id="' + R.esc(v.id) + '">Remove</button></div>';
        }).join("") + "</article>";
    }).join("");
    return page("Playlists", "Playlists keep an order of clips that are already on this device.",
      '<button type="button" class="btn btn-primary" data-action="new-playlist">New playlist</button>' + (bits || '<p class="empty">No playlists yet.</p>'));
  }
  function queuePage(videos, title, hint, empty) {
    if (!videos.length) return page(title, hint, empty);
    return '<div class="stage">' + videos.map(R.videoCard).join("") + "</div>";
  }

  function settingsHTML() {
    var theme = R.state.settings.theme === "dark" ? "dark" : "light";
    var loopOn = R.state.settings.loop !== false;
    var words = (R.state.mutedWords || []).map(function (word) {
      return '<button type="button" class="btn btn-quiet" data-action="drop-muted" data-id="' + R.esc(word) + '">' + R.esc(word) + " · remove</button>";
    }).join("");
    var mods = (R.state.modWords || []).map(function (word) {
      return '<button type="button" class="btn btn-quiet" data-action="drop-mod" data-id="' + R.esc(word) + '">' + R.esc(word) + " · remove</button>";
    }).join("");
    var fewer = (R.state.fewerTags || []).map(function (tag) {
      return '<button type="button" class="btn btn-quiet" data-action="drop-fewer" data-id="' + R.esc(tag) + '">#' + R.esc(tag) + " · show</button>";
    }).join("");
    function personButtons(listName, actionName, empty) {
      var list = R.state[listName] || [];
      if (!list.length) return '<p class="empty">' + empty + "</p>";
      return list.map(function (id) {
        var person = R.profile(id);
        var label = person ? (person.name + " @" + (person.handle || "")) : id;
        return '<button type="button" class="btn btn-quiet" data-action="' + actionName + '" data-id="' + R.esc(id) + '">' + R.esc(label) + " · remove</button>";
      }).join(" ");
    }
    var archived = (R.state.archivedStories || []).map(function (s) {
      return '<article class="card"><p>' + R.esc(s.text || "Story") + '</p><button type="button" class="btn btn-quiet" data-action="restore-story" data-id="' + R.esc(s.id) + '">Put back for a day</button> <button type="button" class="btn btn-quiet" data-action="drop-archive" data-id="' + R.esc(s.id) + '">Delete</button></article>';
    }).join("");
    var lives = (R.state.savedLives || []).map(function (item) {
      var length = R.formatDuration((item.endedAt || item.startedAt || 0) - (item.startedAt || 0));
      return '<article class="card"><strong>' + R.esc(item.title || "Live") + "</strong><p class=\"meta\">" + R.esc(length) + " · " + (item.roses || 0) + " roses · " + (item.chat || 0) + " chat lines · peak other viewers " + (item.peak || 0) + "</p></article>";
    }).join("");
    var scheduled = (R.state.scheduled || []).length;
    return page("Settings", "These choices stay in this browser.",
      "<h3>Appearance</h3><div class=\"row\"><button type=\"button\" class=\"btn " + (theme === "light" ? "btn-primary" : "btn-quiet") + "\" data-action=\"set-theme\" data-theme=\"light\">Light</button><button type=\"button\" class=\"btn " + (theme === "dark" ? "btn-primary" : "btn-quiet") + "\" data-action=\"set-theme\" data-theme=\"dark\">Dark</button></div>" +
      "<h3>Clips</h3><button type=\"button\" class=\"btn btn-quiet\" data-action=\"toggle-loop\">Loop is " + (loopOn ? "on" : "off") + "</button>" +
      "<h3>Muted words</h3><p class=\"hint\">Notes and clips that contain one of these words are hidden on this device.</p><form data-form=\"mute-word\" class=\"row\"><input name=\"word\" maxlength=\"40\" aria-label=\"Word to mute\" placeholder=\"Word\"><button class=\"btn btn-primary\" type=\"submit\">Mute word</button></form><div class=\"row\">" + (words || "") + "</div>" +
      "<h3>Live word filter</h3><p class=\"hint\">Chat that matches is hidden on this device. A line you type is not sent.</p><form data-form=\"mod-word\" class=\"row\"><input name=\"word\" maxlength=\"40\" aria-label=\"Live word\" placeholder=\"Word\"><button class=\"btn btn-primary\" type=\"submit\">Add word</button></form><div class=\"row\">" + (mods || "") + "</div>" +
      "<h3>Hidden tags</h3><div class=\"row\">" + (fewer || '<p class="empty">Use Fewer like this on a clip to hide a tag.</p>') + "</div>" +
      "<h3>Blocked</h3>" + personButtons("blocks", "toggle-block", "No blocked profiles.") +
      "<h3>Muted profiles</h3>" + personButtons("mutes", "toggle-mute", "No muted profiles.") +
      "<h3>Close friends</h3><p class=\"hint\">A label on this device. Stories you mark Close friends stay out of the main story row until you switch that filter.</p>" + personButtons("closeFriends", "toggle-close", "No close friends yet.") +
      "<h3>Archived stories</h3>" + (archived || '<p class="empty">Archive a story from the story viewer to keep it off the row.</p>') +
      "<h3>Scheduled</h3><p class=\"meta\">" + scheduled + " waiting. They post while Roses is open.</p>" +
      "<h3>Lives you ended</h3>" + (lives || '<p class="empty">When you end a live, the length, roses, chat lines, and viewer peak from that room are kept here.</p>') +
      "<h3>Keys</h3><p class=\"hint\">On a clip: J and K move, M mutes, F full screen, L gives a rose, B bookmarks, W saves to Watch later. Arrow keys and space still work.</p>" +
      '<p><a class="btn btn-quiet" href="#/profile/edit">Edit profile</a></p>');
  }

  function pollBlock(p) {
    if (!p || p.kind !== "poll" || !p.options) return "";
    var votes = p.votes || {};
    var total = 0;
    var keys = Object.keys(votes);
    for (var i = 0; i < keys.length; i++) if (votes[keys[i]]) total++;
    var mine = votes.me || "";
    var opts = p.options.map(function (opt) {
      var n = 0;
      for (var k = 0; k < keys.length; k++) if (votes[keys[k]] === opt.id) n++;
      var pct = total ? Math.round((n / total) * 100) : 0;
      return '<button type="button" class="poll-opt' + (mine === opt.id ? " mine" : "") + '" data-action="poll-vote" data-post="' + R.esc(p.id) + '" data-opt="' + R.esc(opt.id) + '" aria-pressed="' + (mine === opt.id ? "true" : "false") + '"><span>' + R.esc(opt.text) + '</span><span class="meta">' + n + (n === 1 ? " vote" : " votes") + '</span><span class="poll-bar"><span style="width:' + pct + '%"></span></span></button>';
    }).join("");
    return '<div class="poll" data-poll="' + R.esc(p.id) + '">' + opts + '<p class="meta">' + total + (total === 1 ? " vote" : " votes") + " in this browser</p></div>";
  }
  function quoteBlock(p) {
    if (!p || p.kind !== "quote" || !p.quoteOf) return "";
    if (p.quoteKind === "video") {
      var v = R.videoById(p.quoteOf);
      if (!v) return '<p class="meta">That clip is no longer on Roses.</p>';
      return '<a class="repost-embed" href="#/v/' + R.esc(v.id) + '"><span><strong>' + R.esc(v.title || "Clip") + '</strong><br><span class="meta">' + R.esc(v.caption || "") + "</span></span></a>";
    }
    var orig = R.postById(p.quoteOf);
    if (!orig) return '<p class="meta">That note is no longer on Roses.</p>';
    var author = R.profile(orig.authorId) || R.getMe();
    return '<a class="repost-embed" href="#/p/' + R.esc(orig.id) + '"><span><strong>' + R.esc(author.name || "Creator") + "</strong><br>" + R.linkify(orig.text || "") + "</span></a>";
  }
  function threadBlock(p) {
    if (!p || !p.threadId || !isThreadRoot(p)) return "";
    var items = threadPosts(p.threadId);
    if (items.length < 2) return "";
    var rest = "";
    for (var i = 1; i < items.length; i++) {
      rest += '<div class="reply"><span class="meta">Thread · ' + R.esc(R.ago(items[i].createdAt)) + "</span><div>" + R.linkify(items[i].text || "") + "</div></div>";
    }
    return '<div class="replies">' + rest + "</div>";
  }
  function answerBlock(p) {
    if (!p) return "";
    var html = "";
    if (p.question) html += '<p class="meta">Question</p>';
    if (p.topicId) {
      var name = topicName(p.groupId, p.topicId);
      if (name) html += '<p class="meta">Topic · ' + R.esc(name) + "</p>";
    }
    if (p.answer) html += '<div class="answer"><strong>Answer</strong><p>' + R.linkify(p.answer) + "</p></div>";
    else if (p.question) {
      var group = p.groupId ? R.findGroup(p.groupId) : null;
      if (p.authorId === "me" || (group && group.createdBy === "me")) {
        html += '<button type="button" class="btn btn-quiet" data-action="answer-question" data-id="' + R.esc(p.id) + '">Answer</button>';
      }
    }
    return html;
  }

  function paintComments(entity) {
    var box = document.getElementById("comment-list");
    if (!box) return;
    var list = R.state.comments[entity] || [];
    var tops = [];
    var kids = {};
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c.parentId) {
        kids[c.parentId] = kids[c.parentId] || [];
        kids[c.parentId].push(c);
      } else tops.push(c);
    }
    function one(c, nested) {
      var person = R.profile(c.authorId) || R.getMe();
      var replies = (kids[c.id] || []).map(function (child) { return one(child, true); }).join("");
      return '<article class="comment' + (nested ? " reply" : "") + '"><span class="avatar sm">' + R.avatarSVG(person, 32) + '</span><div><strong>' + R.personLink(person) + '</strong> <span class="meta">' + R.esc(R.ago(c.createdAt)) + (c.editedAt ? " · edited" : "") + "</span><p data-comment=\"" + R.esc(c.id) + "\">" + R.linkify(c.text || "") + "</p>" +
        R.reactionControl("comment:" + c.id, "feed") +
        '<button type="button" class="btn btn-quiet" data-action="comment-reply" data-id="' + R.esc(c.id) + '">Reply</button>' +
        (c.authorId === "me" ? '<button type="button" class="btn btn-quiet" data-action="comment-edit" data-entity="' + R.esc(entity) + '" data-id="' + R.esc(c.id) + '">Edit</button><button type="button" class="btn btn-quiet" data-action="comment-delete" data-entity="' + R.esc(entity) + '" data-id="' + R.esc(c.id) + '">Remove</button>' : "") +
        replies + "</div></article>";
    }
    box.innerHTML = tops.length ? tops.map(function (c) { return one(c, false); }).join("") : '<p class="empty">No comments yet.</p>';
  }
  function openComments(entity) {
    R.openModal(R.modalWrap("Comments", '<div class="comments" id="comment-list"></div><form data-form="comment"><input type="hidden" name="entity" value="' + R.esc(entity) + '"><input type="hidden" name="parent" value=""><label>Comment<textarea name="text" maxlength="500" required></textarea></label><button class="btn btn-primary" type="submit">Comment</button></form>', true));
    paintComments(entity);
  }

  function storyChrome(story) {
    if (!story) return "";
    var replies = (R.state.storyReplies && R.state.storyReplies[story.id]) || [];
    var list = replies.map(function (item) {
      return '<p class="story-reply"><strong>You</strong> · ' + R.esc(item.text) + "</p>";
    }).join("");
    var badge = story.audience === "close" ? '<p class="meta">Close friends</p>' : "";
    return badge + list + '<form data-form="story-reply"><input type="hidden" name="id" value="' + R.esc(story.id) + '"><input name="text" maxlength="180" placeholder="Reply — saved on this device" aria-label="Reply to story"><button class="btn btn-primary" type="submit">Reply</button></form>';
  }

  function showHighlight(id, dir) {
    var list = R.state.highlights || [];
    if (!list.length) return;
    var idx = 0;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) idx = i;
    if (dir) idx = Math.max(0, Math.min(list.length - 1, idx + dir));
    var item = list[idx];
    if (!item) return;
    var author = R.profile(item.authorId) || R.getMe();
    var inner = "";
    if (item.mediaId && item.mediaType === "video") inner += '<video data-media-id="' + R.esc(item.mediaId) + '" playsinline muted controls></video>';
    else if (item.mediaId) inner += '<img alt="" data-media-id="' + R.esc(item.mediaId) + '">';
    if (item.text) inner += "<p>" + R.esc(item.text) + "</p>";
    var root = document.getElementById("story-root");
    if (!root) return;
    root.innerHTML = '<div class="story-screen" role="dialog" aria-modal="true" aria-label="Highlight"><div class="story-card has-extra" style="background:#3d1022"><div class="story-top"><span class="avatar sm">' + R.avatarSVG(author, 32) + '</span><span class="story-who"><strong>' + R.esc(author.name || "") + '</strong><div class="meta" style="color:white">Highlight</div></span><button type="button" class="round-btn" data-action="story-close" aria-label="Close">' + R.icon("close") + '</button></div><div class="story-body">' + inner + '</div><div class="story-extra"><div class="row"><button type="button" class="btn btn-quiet" data-action="highlight-step" data-id="' + R.esc(item.id) + '" data-dir="-1">Previous</button><button type="button" class="btn btn-quiet" data-action="highlight-step" data-id="' + R.esc(item.id) + '" data-dir="1">Next</button></div></div></div></div>';
    if (item.mediaId && R.mediaURL) {
      R.mediaURL(item.mediaId).then(function (url) {
        if (!url || !root.querySelector) return;
        var node = root.querySelector("[data-media-id]");
        if (node) node.src = url;
      });
    }
  }

  function openPoll(groupId) {
    R.openModal(R.modalWrap("Poll", '<form data-form="poll"><input type="hidden" name="group" value="' + R.esc(groupId || "") + '"><p class="hint">Votes are only the ones cast in this browser.</p><label>Question<textarea name="text" maxlength="280" required></textarea></label><label>Choice<input name="opt1" maxlength="40" required></label><label>Choice<input name="opt2" maxlength="40" required></label><label>Choice<input name="opt3" maxlength="40"></label><label>Choice<input name="opt4" maxlength="40"></label>' + (groupId ? '<label class="check"><input type="checkbox" name="share" value="1"> Also show on your feed</label>' : "") + '<button class="btn btn-primary" type="submit">Post poll</button></form>'));
  }
  function openQuote(kind, id) {
    var label = kind === "video" ? "Quote this clip" : "Quote this note";
    R.openModal(R.modalWrap(label, '<form data-form="quote"><input type="hidden" name="quoteKind" value="' + R.esc(kind) + '"><input type="hidden" name="quoteOf" value="' + R.esc(id) + '"><label>Your note<textarea name="text" maxlength="500" required></textarea></label><button class="btn btn-primary" type="submit">Quote</button></form>'));
  }
  function openThread(id) {
    R.openModal(R.modalWrap("Add to thread", '<form data-form="thread"><input type="hidden" name="root" value="' + R.esc(id) + '"><label>Next note<textarea name="text" maxlength="500" required></textarea></label><button class="btn btn-primary" type="submit">Add</button></form>'));
  }
  function openSchedule() {
    R.openModal(R.modalWrap("Schedule a note", '<form data-form="schedule"><p class="hint">The note posts while Roses is open at that time. It is not sent to a server to wait.</p><label>Note<textarea name="text" maxlength="4000" required></textarea></label><label>When<input type="datetime-local" name="when" required></label><label class="check"><input type="checkbox" name="friends" value="1"> Friends</label><label class="check"><input type="checkbox" name="long" value="1"> Long note</label><button class="btn btn-primary" type="submit">Schedule</button></form>'));
  }
  function openClipMore(id) {
    var v = R.videoById(id);
    if (!v) return;
    var later = inLater(id);
    var saved = isBookmarked("video", id);
    var ownFile = v.authorId === "me" && v.mediaId;
    R.openModal(R.modalWrap(v.title || "Clip", '<div class="row">' +
      '<button type="button" class="btn btn-quiet" data-action="toggle-later" data-id="' + R.esc(id) + '">' + (later ? "In Watch later" : "Watch later") + "</button>" +
      '<button type="button" class="btn btn-quiet" data-action="toggle-bookmark" data-kind="video" data-id="' + R.esc(id) + '">' + (saved ? "Bookmarked" : "Bookmark") + "</button>" +
      '<button type="button" class="btn btn-quiet" data-action="add-playlist" data-id="' + R.esc(id) + '">Playlist</button>' +
      '<button type="button" class="btn btn-quiet" data-action="fullscreen-clip" data-id="' + R.esc(id) + '">Full screen</button>' +
      '<button type="button" class="btn btn-quiet" data-action="clip-info" data-id="' + R.esc(id) + '">Details</button>' +
      '<button type="button" class="btn btn-quiet" data-action="fewer-tags" data-id="' + R.esc(id) + '">Fewer like this</button>' +
      '<button type="button" class="btn btn-quiet" data-action="toggle-loop">Loop is ' + (R.state.settings.loop === false ? "off" : "on") + "</button>" +
      (ownFile ? '<button type="button" class="btn btn-quiet" data-action="download-clip" data-id="' + R.esc(id) + '">Download</button>' : "") +
      "</div>"));
  }
  function openClipInfo(id) {
    var v = R.videoById(id);
    if (!v) return;
    var author = R.profile(v.authorId) || R.getMe();
    var pct = Math.round(R.watchedFraction(v.id) * 100);
    var bits = "<p><strong>" + R.esc(v.title || "Clip") + "</strong></p><p>" + R.linkify(v.caption || "") + "</p>";
    if (v.alt) bits += "<p class=\"meta\">Alt · " + R.esc(v.alt) + "</p>";
    bits += '<p class="meta">' + R.esc(author.name || "") + " · " + R.esc(v.kind || "clip") + " · " + (v.duration || 12) + "s · " + pct + "% watched here</p>";
    if (v.duetOf) bits += '<p><a href="#/v/' + R.esc(v.duetOf) + '">Original duet clip</a></p>';
    if (v.stitchOf) bits += '<p><a href="#/v/' + R.esc(v.stitchOf) + '">Original stitch clip</a></p>';
    var tags = v.tags || [];
    if (tags.length) bits += "<p>" + tags.map(function (t) { return '<a class="tag" href="#/tag/' + R.esc(t) + '">#' + R.esc(t) + "</a>"; }).join(" ") + "</p>";
    R.openModal(R.modalWrap("Clip details", bits));
  }
  function openPlaylistPicker(videoId) {
    var lists = R.state.playlists || [];
    var choices = lists.map(function (pl) {
      return '<label class="choice"><input type="radio" name="playlist" value="' + R.esc(pl.id) + '"><span>' + R.esc(pl.name) + "</span></label>";
    }).join("");
    R.ui.pendingVideo = videoId;
    R.openModal(R.modalWrap("Add to a playlist", '<form data-form="playlist-add"><input type="hidden" name="video" value="' + R.esc(videoId) + '">' + (choices || '<p class="empty">No playlists yet.</p>') + '<label>New playlist<input name="name" maxlength="40"></label><button class="btn btn-primary" type="submit">Add</button></form>'));
  }
  function openListPicker(personId) {
    var lists = R.state.lists || [];
    if (!lists.length) { R.toast("Create a list first."); location.hash = "#/lists"; return; }
    var choices = lists.map(function (list) {
      return '<label class="choice"><input type="radio" name="list" value="' + R.esc(list.id) + '"><span>' + R.esc(list.name) + "</span></label>";
    }).join("");
    R.openModal(R.modalWrap("Add to a list", '<form data-form="list-member"><input type="hidden" name="person" value="' + R.esc(personId) + '">' + choices + '<button class="btn btn-primary" type="submit">Add</button></form>'));
  }
  function openQuestions() {
    var session = R.live || R.watch;
    if (!session) { R.toast("Open a live first."); return; }
    var lines = (session.chat || []).filter(function (item) {
      var text = String(item.text || "");
      return text.indexOf("Q:") === 0 || text.charAt(0) === "?";
    });
    var bits = lines.map(function (item) {
      return '<p class="search-row"><strong>' + R.esc(item.name || "Creator") + "</strong><span>" + R.esc(item.text || "") + "</span></p>";
    }).join("");
    R.openModal(R.modalWrap("Questions", (bits || '<p class="empty">No questions in this room yet. Use Ask to send one into the chat.</p>') + '<form data-form="ask"><label>Question<input name="text" maxlength="240" required></label><button class="btn btn-primary" type="submit">Ask</button></form>'));
  }
  function openMod() {
    var words = (R.state.modWords || []).map(function (word) { return "<li>" + R.esc(word) + "</li>"; }).join("");
    R.openModal(R.modalWrap("Word filter", '<p class="hint">Matching chat is hidden on this device. A line you type is not sent. Change the list any time in Settings.</p><ul>' + (words || "") + '</ul><form data-form="mod-word"><label>Word<input name="word" maxlength="40" required></label><button class="btn btn-primary" type="submit">Add</button></form>'));
  }

  function savePoll(data) {
    var question = (data.text || "").trim();
    var options = [];
    for (var i = 1; i <= 4; i++) {
      var text = (data["opt" + i] || "").trim();
      if (text) options.push({ id: "o" + i, text: text.slice(0, 40) });
    }
    if (!question) { R.toast("Write the question."); return true; }
    if (options.length < 2) { R.toast("Add at least two choices."); return true; }
    var groupId = data.group || "";
    if (groupId && !R.isMember(groupId)) { R.toast("Join the group before posting a poll."); return true; }
    R.state.posts.unshift({
      id: R.uid("p"),
      authorId: "me",
      kind: "poll",
      text: question.slice(0, 280),
      tags: R.parseTags(question),
      options: options,
      votes: {},
      groupId: groupId,
      shareToFeed: data.share === "1",
      topicId: groupId ? (R.ui.groupTopic || "") : "",
      question: true,
      createdAt: Date.now()
    });
    R.save();
    R.closeModal();
    R.toast("Poll posted");
    R.fillView({ keepScroll: false });
    return true;
  }
  function saveQuote(data) {
    var text = (data.text || "").trim();
    if (!text) { R.toast("Add your note."); return true; }
    var kind = data.quoteKind === "video" ? "video" : "post";
    if (kind === "video" && !R.videoById(data.quoteOf)) { R.toast("That clip is no longer on Roses."); return true; }
    if (kind !== "video" && !R.postById(data.quoteOf)) { R.toast("That note is no longer on Roses."); return true; }
    R.state.posts.unshift({
      id: R.uid("p"),
      authorId: "me",
      kind: "quote",
      quoteKind: kind,
      quoteOf: data.quoteOf,
      text: text.slice(0, 500),
      tags: R.parseTags(text),
      createdAt: Date.now()
    });
    R.save();
    R.closeModal();
    R.toast("Quoted");
    R.fillView({ keepScroll: true });
    return true;
  }
  function saveThread(data) {
    var text = (data.text || "").trim();
    if (!text) { R.toast("Write the next note."); return true; }
    var root = R.postById(data.root);
    if (!root) {
      var posts = R.state.posts || [];
      for (var i = 0; i < posts.length; i++) if (posts[i].threadId === data.root) { root = posts[i]; break; }
    }
    if (!root || root.authorId !== "me") { R.toast("That thread is not yours."); return true; }
    var threadId = root.threadId || R.uid("th");
    root.threadId = threadId;
    R.state.posts.unshift({
      id: R.uid("p"),
      authorId: "me",
      kind: root.kind === "long" ? "note" : "note",
      threadId: threadId,
      text: text.slice(0, 500),
      tags: R.parseTags(text),
      audience: root.audience === "friends" ? "friends" : "all",
      createdAt: Date.now()
    });
    R.save();
    R.closeModal();
    R.toast("Added to the thread");
    R.fillView({ keepScroll: true });
    return true;
  }
  function saveSchedule(data) {
    var text = (data.text || "").trim();
    var when = data.when ? new Date(data.when).getTime() : 0;
    if (!text) { R.toast("Write the note."); return true; }
    if (!when || when < Date.now() - 60000) { R.toast("Pick a time that has not already passed."); return true; }
    var isLong = data.long === "1";
    if (!isLong && text.length > 500) { R.toast("Short notes stay under 500 characters, or mark it as a long note."); return true; }
    R.state.scheduled = R.state.scheduled || [];
    R.state.scheduled.unshift({ id: R.uid("sch"), text: text.slice(0, isLong ? 4000 : 500), at: when, long: isLong, audience: data.friends === "1" ? "friends" : "all" });
    R.save();
    R.closeModal();
    R.toast("Scheduled. It posts while Roses is open.");
    refreshChrome();
    return true;
  }
  function saveStoryReply(data) {
    var text = (data.text || "").trim();
    if (!text || !data.id) return true;
    R.state.storyReplies[data.id] = R.state.storyReplies[data.id] || [];
    R.state.storyReplies[data.id].push({ id: R.uid("sr"), text: text.slice(0, 180), at: Date.now(), authorId: "me" });
    R.save();
    R.toast("Reply saved on this device");
    var extra = document.querySelector(".story-extra");
    var story = null;
    var stories = R.state.stories || [];
    for (var i = 0; i < stories.length; i++) if (stories[i].id === data.id) story = stories[i];
    if (!story) {
      var archived = R.state.archivedStories || [];
      for (var j = 0; j < archived.length; j++) if (archived[j].id === data.id) story = archived[j];
    }
    if (extra && story) extra.innerHTML = storyChrome(story);
    return true;
  }
  function saveMessage(data) {
    var withId = data.with || "saved";
    if (withId !== "saved" && !R.profile(withId)) { R.toast("That person is not in this browser."); return true; }
    var text = (data.text || "").trim();
    if (!text) { R.toast("Write a message."); return true; }
    var thread = R.state.messages[withId] || { id: withId, withId: withId === "saved" ? "" : withId, lines: [] };
    thread.lines = thread.lines || [];
    thread.lines.push({ id: R.uid("m"), text: text.slice(0, 500), at: Date.now(), from: "me" });
    R.state.messages[withId] = thread;
    R.save();
    if (data.jump === "1") {
      R.closeModal();
      location.hash = "#/messages/" + encodeURIComponent(withId);
      return true;
    }
    R.toast("Saved in this browser");
    R.fillView({ keepScroll: false });
    return true;
  }
  function saveList(data) {
    var name = (data.name || "").trim();
    if (!name) { R.toast("Name the list."); return true; }
    var id = R.uid("list");
    R.state.lists.unshift({ id: id, name: name.slice(0, 40), description: (data.description || "").trim().slice(0, 160), createdAt: Date.now() });
    R.state.listMembers[id] = [];
    R.save();
    R.closeModal();
    location.hash = "#/list/" + id;
    return true;
  }
  function saveListMember(data) {
    var list = findList(data.list);
    var personId = data.person;
    if (!list && data.list) list = findList(data.list);
    if (!list) {
      var lists = R.state.lists || [];
      for (var i = 0; i < lists.length; i++) if (lists[i].id === data.list) list = lists[i];
    }
    if (!personId && data.person) personId = data.person;
    if (!list || !personId || !R.profile(personId)) { R.toast("Choose a list and a person."); return true; }
    var members = R.state.listMembers[list.id] || [];
    if (members.indexOf(personId) < 0) members.push(personId);
    R.state.listMembers[list.id] = members;
    R.save();
    R.closeModal();
    R.toast("Added to " + list.name);
    R.fillView({ keepScroll: true });
    return true;
  }
  function savePlaylist(data) {
    var name = (data.name || "").trim();
    if (!name) { R.toast("Name the playlist."); return true; }
    var id = R.uid("pl");
    var ids = [];
    if (data.video && R.videoById(data.video)) ids.push(data.video);
    R.state.playlists.unshift({ id: id, name: name.slice(0, 40), videoIds: ids, createdAt: Date.now() });
    R.save();
    R.closeModal();
    R.toast("Playlist created");
    if (R.route().name === "playlists" || R.route().name === "playlist") R.fillView({ keepScroll: true });
    return true;
  }
  function savePlaylistAdd(data) {
    var videoId = data.video || R.ui.pendingVideo;
    if (!R.videoById(videoId)) { R.toast("That clip is gone."); return true; }
    var playlistId = data.playlist || "";
    if (!playlistId && (data.name || "").trim()) return savePlaylist({ name: data.name, video: videoId });
    var pl = findPlaylist(playlistId);
    if (!pl) { R.toast("Choose a playlist or name a new one."); return true; }
    pl.videoIds = pl.videoIds || [];
    if (pl.videoIds.indexOf(videoId) >= 0) { R.toast("Already in that playlist"); R.closeModal(); return true; }
    pl.videoIds.push(videoId);
    R.save();
    R.closeModal();
    R.toast("Added to " + pl.name);
    return true;
  }
  function saveBoard(data) {
    var board = R.findBoard(data.id);
    if (!board) return true;
    var name = (data.name || "").trim();
    if (!name) { R.toast("Name the board."); return true; }
    board.name = name.slice(0, 40);
    board.description = (data.description || "").trim().slice(0, 160);
    board.secret = data.secret === "1";
    R.save();
    R.closeModal();
    R.toast(board.secret ? "Hidden from search" : "Board updated");
    R.fillView({ keepScroll: true });
    return true;
  }
  function saveSection(data) {
    var board = R.findBoard(data.board);
    if (!board) return true;
    var name = (data.name || "").trim();
    if (!name) { R.toast("Name the section."); return true; }
    board.sections = board.sections || [];
    board.sections.push({ id: R.uid("sec"), name: name.slice(0, 40) });
    R.save();
    R.closeModal();
    R.toast("Section added");
    R.fillView({ keepScroll: true });
    return true;
  }
  function savePinSection(data) {
    var pin = findPin(data.pin);
    if (!pin) return true;
    pin.sectionId = data.section || "";
    R.save();
    R.closeModal();
    R.toast(pin.sectionId ? "Filed in that section" : "Removed from the section");
    R.fillView({ keepScroll: true });
    return true;
  }
  function saveMove(data) {
    var pin = findPin(data.pin);
    if (!pin || !R.findBoard(data.board)) { R.toast("Choose a board."); return true; }
    pin.boardId = data.board;
    pin.sectionId = "";
    pin.order = Date.now();
    R.save();
    R.closeModal();
    R.toast("Moved");
    R.fillView({ keepScroll: true });
    return true;
  }
  function saveTopic(data) {
    var group = R.findGroup(data.group);
    if (!group || !R.isMember(group.id)) { R.toast("Join the group first."); return true; }
    var name = (data.name || "").trim();
    if (!name) { R.toast("Name the topic."); return true; }
    R.state.groupTopics[group.id] = R.state.groupTopics[group.id] || [];
    R.state.groupTopics[group.id].push({ id: R.uid("topic"), name: name.slice(0, 40) });
    R.save();
    R.closeModal();
    R.toast("Topic added");
    R.fillView({ keepScroll: true });
    return true;
  }
  function saveInvite(data) {
    var group = R.findGroup(data.group);
    if (!group || !R.isMember(group.id)) { R.toast("Join the group first."); return true; }
    if (!data.friend || !R.profile(data.friend)) { R.toast("Choose a friend saved in this browser."); return true; }
    var members = R.state.groupMembers[group.id] || [];
    if (members.indexOf(data.friend) < 0) members.push(data.friend);
    R.state.groupMembers[group.id] = members;
    R.save();
    R.closeModal();
    R.toast("Added in this browser. This does not message another device.");
    R.fillView({ keepScroll: true });
    return true;
  }
  function saveAnswer(data) {
    var post = R.postById(data.id);
    if (!post) return true;
    var group = post.groupId ? R.findGroup(post.groupId) : null;
    if (post.authorId !== "me" && !(group && group.createdBy === "me")) { R.toast("You can answer this if you wrote it or you created the group."); return true; }
    var text = (data.text || "").trim();
    if (!text) { R.toast("Write the answer."); return true; }
    post.answer = text.slice(0, 1000);
    post.answeredAt = Date.now();
    R.save();
    R.closeModal();
    R.toast("Answer saved");
    R.fillView({ keepScroll: true });
    return true;
  }
  function saveLivePlan(data) {
    var name = (data.name || "").trim();
    var when = data.when ? new Date(data.when).getTime() : 0;
    if (!name || !when) { R.toast("Add a name and a time."); return true; }
    R.state.events.unshift({
      id: R.uid("e"),
      name: name.slice(0, 80),
      details: (data.details || "").trim().slice(0, 400),
      where: (data.where || "").trim().slice(0, 80) || "Live on Roses",
      when: when,
      createdBy: "me",
      createdAt: Date.now(),
      live: true,
      groupId: data.group || ""
    });
    R.save();
    R.closeModal();
    R.toast("Live scheduled. Starting it is still Go Live.");
    R.paintRail();
    if (R.route().name === "groups" || R.route().name === "explore" || R.route().name === "inbox") R.fillView({ keepScroll: true });
    return true;
  }
  function sendLiveLine(prefix, text) {
    var session = R.live || R.watch;
    if (!session) { R.toast("Open a live first."); return true; }
    var body = (prefix + text).trim().slice(0, 280);
    if (!body) { R.toast("Write something first."); return true; }
    var me = R.getMe();
    var item = { id: R.uid("chat"), name: me.name || "Creator", handle: me.handle || "", text: body, at: Date.now(), from: "me" };
    if (R.pushChat(item) !== false && window.RosesLiveNet && window.RosesLiveNet.sendChat) window.RosesLiveNet.sendChat(item);
    R.closeModal();
    return true;
  }
  function saveWord(listName, word) {
    var clean = String(word || "").trim().toLowerCase().slice(0, 40);
    if (!clean) { R.toast("Type a word."); return true; }
    R.state[listName] = R.state[listName] || [];
    if (R.state[listName].indexOf(clean) < 0) R.state[listName].push(clean);
    R.save();
    R.toast("Saved");
    R.fillView({ keepScroll: true });
    return true;
  }
  function saveComment(data, form) {
    var text = (data.text || "").trim();
    if (!text) return true;
    var entity = data.entity;
    if (!entity) return true;
    var list = R.state.comments[entity] || [];
    list.push({ id: R.uid("c"), authorId: "me", text: text.slice(0, 500), parentId: data.parent || "", createdAt: Date.now() });
    R.state.comments[entity] = list;
    R.save();
    if (form) form.reset();
    var parent = form && form.querySelector('[name="parent"]');
    if (parent) parent.value = "";
    paintComments(entity);
    R.refreshCommentCount(entity);
    return true;
  }

  function toggleBookmark(kind, id) {
    var list = R.state.bookmarks || [];
    var next = [];
    var found = false;
    for (var i = 0; i < list.length; i++) {
      if (list[i].kind === kind && list[i].id === id) found = true;
      else next.push(list[i]);
    }
    if (!found) next.unshift({ kind: kind, id: id, at: Date.now() });
    R.state.bookmarks = next;
    R.save();
    R.toast(found ? "Removed from saved" : "Saved in this browser");
    R.fillView({ keepScroll: true });
    refreshChrome();
  }
  function toggleLater(id) {
    var list = (R.state.watchLater || []).slice();
    var at = list.indexOf(id);
    if (at >= 0) list.splice(at, 1);
    else list.unshift(id);
    R.state.watchLater = list;
    R.save();
    R.toast(at >= 0 ? "Removed from Watch later" : "Saved to Watch later");
    R.fillView({ keepScroll: true });
    refreshChrome();
  }
  function toggleList(listName, id, onToast, offToast) {
    var list = (R.state[listName] || []).slice();
    var at = list.indexOf(id);
    if (at >= 0) list.splice(at, 1);
    else list.push(id);
    R.state[listName] = list;
    R.save();
    R.toast(at >= 0 ? offToast : onToast);
    R.fillView({ keepScroll: true });
  }
  function movePin(id, dir) {
    var pin = findPin(id);
    if (!pin) return;
    var siblings = (R.state.pins || []).filter(function (p) { return p.boardId === pin.boardId; });
    siblings.sort(function (a, b) { return (b.order || 0) - (a.order || 0); });
    var idx = -1;
    for (var i = 0; i < siblings.length; i++) if (siblings[i].id === pin.id) idx = i;
    var swap = siblings[idx + dir];
    if (!swap) return;
    var tmp = pin.order || 0;
    pin.order = swap.order || 0;
    swap.order = tmp;
    if (pin.order === swap.order) pin.order = pin.order + (dir < 0 ? 1 : -1);
    R.save();
    R.fillView({ keepScroll: true });
  }

  function groupTop(g) {
    if (!g) return "";
    var topics = (R.state.groupTopics && R.state.groupTopics[g.id]) || [];
    var chips = '<button type="button" class="' + (!R.ui.groupTopic ? "active" : "") + '" data-action="group-topic" data-id="">All</button>';
    for (var i = 0; i < topics.length; i++) {
      chips += '<button type="button" class="' + (R.ui.groupTopic === topics[i].id ? "active" : "") + '" data-action="group-topic" data-id="' + R.esc(topics[i].id) + '">' + R.esc(topics[i].name) + "</button>";
    }
    var tools = "";
    if (R.isMember(g.id)) {
      tools = '<div class="row"><button type="button" class="btn btn-quiet" data-action="new-topic" data-id="' + R.esc(g.id) + '">New topic</button><button type="button" class="btn btn-quiet" data-action="new-poll" data-group="' + R.esc(g.id) + '">Poll</button><button type="button" class="btn btn-quiet" data-action="invite-friend" data-id="' + R.esc(g.id) + '">Add a friend</button><button type="button" class="btn btn-quiet" data-action="schedule-live" data-group="' + R.esc(g.id) + '">Schedule a live</button></div>';
    }
    var pinned = "";
    if (g.pinnedPost) {
      var post = R.postById(g.pinnedPost);
      if (post) pinned = '<a class="now-card" href="#/p/' + R.esc(post.id) + '"><strong>Pinned</strong><span>' + R.esc((post.text || "").slice(0, 120)) + "</span></a>";
    }
    return '<div class="subtabs">' + chips + "</div>" + tools + pinned;
  }
  function boardChrome(board) {
    if (!board) return '<p class="hint">Create a board, then pin clips and notes onto it. Hide a board from search if you want it left out of Explore and search.</p>';
    if (R.ui.boardFor !== board.id) {
      R.ui.boardFor = board.id;
      R.ui.boardSection = "";
    }
    var sections = board.sections || [];
    var chips = '<button type="button" class="' + (!R.ui.boardSection ? "active" : "") + '" data-action="board-section" data-id="">All</button>';
    for (var i = 0; i < sections.length; i++) {
      chips += '<button type="button" class="' + (R.ui.boardSection === sections[i].id ? "active" : "") + '" data-action="board-section" data-id="' + R.esc(sections[i].id) + '">' + R.esc(sections[i].name) + "</button>";
      chips += '<button type="button" data-action="drop-section" data-board="' + R.esc(board.id) + '" data-id="' + R.esc(sections[i].id) + '" aria-label="Remove ' + R.esc(sections[i].name) + '">×</button>';
    }
    return '<div class="subtabs">' + chips + '</div><div class="row"><button type="button" class="btn btn-quiet" data-action="new-section" data-id="' + R.esc(board.id) + '">New section</button><button type="button" class="btn btn-quiet" data-action="edit-board" data-id="' + R.esc(board.id) + '">Edit board</button><span class="meta">' + (board.secret ? "Hidden from search" : "Shown in search") + "</span></div>";
  }

  function onAction(ctx) {
    if (!ready() || !ctx) return null;
    var name = ctx.action;
    var btn = ctx.btn;
    var id = btn ? (btn.getAttribute("data-id") || "") : "";
    if (name === "story-filter") {
      R.ui.storyFilter = R.ui.storyFilter === "close" ? "" : "close";
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "video-sort") {
      R.ui.videoSort = R.ui.videoSort === "latest" ? "" : "latest";
      R.fillTopbar();
      R.fillView({ keepScroll: false });
      return true;
    }
    if (name === "find-type") {
      R.ui.findType = btn.getAttribute("data-type") || "";
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "clip-more") { openClipMore(id); return true; }
    if (name === "clip-info") { openClipInfo(id); return true; }
    if (name === "toggle-bookmark") { toggleBookmark(btn.getAttribute("data-kind") || "post", id); return true; }
    if (name === "toggle-later") { toggleLater(id); return true; }
    if (name === "toggle-block") { toggleList("blocks", id, "Blocked on this device", "Unblocked"); return true; }
    if (name === "toggle-mute") { toggleList("mutes", id, "Muted on this device", "Unmuted"); return true; }
    if (name === "toggle-close") { toggleList("closeFriends", id, "Marked as a close friend on this device", "Removed from close friends"); return true; }
    if (name === "quote-post") {
      var kind = btn.getAttribute("data-kind") || "post";
      openQuote(kind === "video" ? "video" : "post", id);
      return true;
    }
    if (name === "thread-add") { openThread(id); return true; }
    if (name === "pin-post") {
      var me = R.getMe();
      me.pinnedPost = me.pinnedPost === id ? "" : id;
      R.save();
      R.toast(me.pinnedPost ? "Pinned on your profile" : "Unpinned");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "new-poll") { openPoll(btn.getAttribute("data-group") || ""); return true; }
    if (name === "new-schedule") { openSchedule(); return true; }
    if (name === "new-list") {
      R.openModal(R.modalWrap("New list", '<form data-form="list"><label>Name<input name="name" required maxlength="40"></label><label>Description<textarea name="description" maxlength="160"></textarea></label><button class="btn btn-primary" type="submit">Create list</button></form>'));
      return true;
    }
    if (name === "new-playlist") {
      R.openModal(R.modalWrap("New playlist", '<form data-form="playlist"><label>Name<input name="name" required maxlength="40"></label><button class="btn btn-primary" type="submit">Create playlist</button></form>'));
      return true;
    }
    if (name === "add-to-list") { openListPicker(id); return true; }
    if (name === "add-list-member") {
      var options = people().map(function (p) {
        return '<option value="' + R.esc(p.id) + '">' + R.esc((p.name || "Creator") + " @" + (p.handle || "")) + "</option>";
      }).join("");
      R.openModal(R.modalWrap("Add a person", '<form data-form="list-member"><input type="hidden" name="list" value="' + R.esc(id) + '"><label>Person<select name="person">' + options + '</select></label><button class="btn btn-primary" type="submit">Add</button></form>'));
      return true;
    }
    if (name === "add-playlist") { openPlaylistPicker(id); return true; }
    if (name === "fullscreen-clip") {
      R.closeModal();
      var card = document.querySelector('.vcard[data-video="' + id + '"]');
      if (card && card.requestFullscreen) {
        var asked = card.requestFullscreen();
        if (asked && asked.catch) asked.catch(function () { R.toast("Full screen did not open."); });
      } else R.toast("Full screen is not available in this browser.");
      return true;
    }
    if (name === "download-clip") {
      var file = R.videoById(id);
      if (!file || !file.mediaId || file.authorId !== "me") { R.toast("Only a file you added can be downloaded."); return true; }
      R.mediaURL(file.mediaId).then(function (url) {
        if (!url) { R.toast("That file is not on this device."); return; }
        var a = document.createElement("a");
        a.href = url;
        a.download = String(file.title || "roses-clip").replace(/[^\w\-]+/g, "-").slice(0, 48);
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      });
      return true;
    }
    if (name === "fewer-tags") {
      var clip = R.videoById(id);
      var tags = (clip && clip.tags) || [];
      if (!tags.length) { R.toast("This clip has no tags to hide."); return true; }
      var added = [];
      R.state.fewerTags = R.state.fewerTags || [];
      for (var t = 0; t < tags.length; t++) {
        if (R.state.fewerTags.indexOf(tags[t]) < 0) {
          R.state.fewerTags.push(tags[t]);
          added.push(tags[t]);
        }
      }
      R.save();
      R.closeModal();
      R.offerUndo("Those tags are hidden on this device", function () {
        R.state.fewerTags = (R.state.fewerTags || []).filter(function (tag) { return added.indexOf(tag) < 0; });
        R.save();
        R.fillView({ keepScroll: true });
      });
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "toggle-loop") {
      R.setLoop(R.state.settings.loop === false);
      R.toast(R.state.settings.loop === false ? "Loop off" : "Loop on");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "poll-vote") {
      var post = R.postById(btn.getAttribute("data-post"));
      var opt = btn.getAttribute("data-opt");
      if (!post || post.kind !== "poll") return true;
      post.votes = post.votes || {};
      if (post.votes.me === opt) delete post.votes.me;
      else post.votes.me = opt;
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "comments") { openComments(btn.getAttribute("data-entity") || ""); return true; }
    if (name === "comment-reply") {
      var parent = document.querySelector('#modal-root [name="parent"]');
      if (parent) parent.value = id;
      var box = document.querySelector('#modal-root textarea[name="text"]');
      if (box) { box.focus(); box.placeholder = "Reply"; }
      return true;
    }
    if (name === "comment-delete") {
      var entity = btn.getAttribute("data-entity");
      var list = (R.state.comments[entity] || []).filter(function (c) { return c.id !== id && c.parentId !== id; });
      if (list.length) R.state.comments[entity] = list;
      else delete R.state.comments[entity];
      R.save();
      paintComments(entity);
      R.refreshCommentCount(entity);
      return true;
    }
    if (name === "archive-story") {
      var stories = R.state.stories || [];
      var idx = -1;
      for (var s = 0; s < stories.length; s++) if (stories[s].id === id) idx = s;
      if (idx < 0 || stories[idx].authorId !== "me") return true;
      var story = stories[idx];
      story.archivedAt = Date.now();
      R.state.archivedStories = R.state.archivedStories || [];
      R.state.archivedStories.unshift(story);
      stories.splice(idx, 1);
      R.save();
      R.toast("Archived. It is off the story row.");
      var closer = document.querySelector('[data-action="story-close"]');
      if (closer) closer.click();
      return true;
    }
    if (name === "highlight-open") { showHighlight(id, 0); return true; }
    if (name === "highlight-step") { showHighlight(id, parseInt(btn.getAttribute("data-dir") || "0", 10) || 0); return true; }
    if (name === "board-section") { R.ui.boardSection = id; R.fillView({ keepScroll: true }); return true; }
    if (name === "new-section") {
      R.openModal(R.modalWrap("New section", '<form data-form="section"><input type="hidden" name="board" value="' + R.esc(id) + '"><label>Name<input name="name" required maxlength="40"></label><button class="btn btn-primary" type="submit">Add section</button></form>'));
      return true;
    }
    if (name === "edit-board") {
      var board = R.findBoard(id);
      if (!board) return true;
      R.openModal(R.modalWrap("Edit board", '<form data-form="board-edit"><input type="hidden" name="id" value="' + R.esc(board.id) + '"><label>Name<input name="name" required maxlength="40" value="' + R.esc(board.name || "") + '"></label><label>Description<textarea name="description" maxlength="160">' + R.esc(board.description || "") + '</textarea></label><label class="check"><input type="checkbox" name="secret" value="1"' + (board.secret ? " checked" : "") + "> Hide from search</label><button class=\"btn btn-primary\" type=\"submit\">Save</button></form>"));
      return true;
    }
    if (name === "drop-section") {
      var host = R.findBoard(btn.getAttribute("data-board"));
      if (!host) return true;
      host.sections = (host.sections || []).filter(function (sec) { return sec.id !== id; });
      (R.state.pins || []).forEach(function (pin) { if (pin.sectionId === id) pin.sectionId = ""; });
      if (R.ui.boardSection === id) R.ui.boardSection = "";
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "pin-up") { movePin(id, -1); return true; }
    if (name === "pin-down") { movePin(id, 1); return true; }
    if (name === "pin-move") {
      var pin = findPin(id);
      if (!pin) return true;
      var choices = (R.state.boards || []).map(function (b) {
        return '<label class="choice"><input type="radio" name="board" value="' + R.esc(b.id) + '"' + (b.id === pin.boardId ? " checked" : "") + "><span>" + R.esc(b.name) + "</span></label>";
      }).join("");
      R.openModal(R.modalWrap("Move pin", '<form data-form="move-pin"><input type="hidden" name="pin" value="' + R.esc(id) + '">' + choices + '<button class="btn btn-primary" type="submit">Move</button></form>'));
      return true;
    }
    if (name === "pin-section") {
      var sectionPin = findPin(id);
      var sectionBoard = sectionPin ? R.findBoard(sectionPin.boardId) : null;
      if (!sectionBoard) return true;
      var sectionChoices = '<label class="choice"><input type="radio" name="section" value=""' + (!sectionPin.sectionId ? " checked" : "") + "><span>No section</span></label>";
      var sectionList = sectionBoard.sections || [];
      for (var si = 0; si < sectionList.length; si++) {
        sectionChoices += '<label class="choice"><input type="radio" name="section" value="' + R.esc(sectionList[si].id) + '"' + (sectionPin.sectionId === sectionList[si].id ? " checked" : "") + "><span>" + R.esc(sectionList[si].name) + "</span></label>";
      }
      if (!sectionList.length) { R.toast("Add a section on this board first."); return true; }
      R.openModal(R.modalWrap("File in a section", '<form data-form="pin-section"><input type="hidden" name="pin" value="' + R.esc(id) + '">' + sectionChoices + '<button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "pin-cover") {
      var coverPin = findPin(id);
      var coverBoard = coverPin ? R.findBoard(coverPin.boardId) : null;
      if (!coverBoard) return true;
      coverBoard.coverPin = id;
      R.save();
      R.toast("Cover set");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "group-topic") { R.ui.groupTopic = id; R.fillView({ keepScroll: true }); return true; }
    if (name === "new-topic") {
      R.openModal(R.modalWrap("New topic", '<form data-form="topic"><input type="hidden" name="group" value="' + R.esc(id) + '"><label>Name<input name="name" required maxlength="40"></label><button class="btn btn-primary" type="submit">Add topic</button></form>'));
      return true;
    }
    if (name === "invite-friend") {
      var friends = (R.state.friendIds || []).map(R.profile).filter(Boolean);
      if (!friends.length) { R.toast("Add a friend in People first. That record stays in this browser."); return true; }
      var friendOpts = friends.map(function (p) {
        return '<option value="' + R.esc(p.id) + '">' + R.esc(p.name + " @" + (p.handle || "")) + "</option>";
      }).join("");
      R.openModal(R.modalWrap("Add a friend to the group", '<form data-form="invite"><input type="hidden" name="group" value="' + R.esc(id) + '"><p class="hint">This adds a friend you already saved in this browser. It does not message another device.</p><label>Friend<select name="friend">' + friendOpts + '</select></label><button class="btn btn-primary" type="submit">Add</button></form>'));
      return true;
    }
    if (name === "pin-group") {
      var group = R.findGroup(btn.getAttribute("data-group"));
      if (!group || group.createdBy !== "me") { R.toast("The person who created the group can pin a post."); return true; }
      group.pinnedPost = group.pinnedPost === id ? "" : id;
      R.save();
      R.toast(group.pinnedPost ? "Pinned in the group" : "Unpinned");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "answer-question") {
      var q = R.postById(id);
      R.openModal(R.modalWrap("Answer", '<form data-form="answer"><input type="hidden" name="id" value="' + R.esc(id) + '"><label>Answer<textarea name="text" maxlength="1000" required>' + R.esc((q && q.answer) || "") + '</textarea></label><button class="btn btn-primary" type="submit">Save answer</button></form>'));
      return true;
    }
    if (name === "schedule-live") {
      var preset = btn.getAttribute("data-group") || "";
      var groupOpts = '<option value="">No group</option>' + (R.state.groups || []).map(function (g) {
        return '<option value="' + R.esc(g.id) + '"' + (g.id === preset ? " selected" : "") + ">" + R.esc(g.name) + "</option>";
      }).join("");
      R.openModal(R.modalWrap("Schedule a live", '<form data-form="live-plan"><p class="hint">This creates an event. The camera starts only when you tap Go Live.</p><label>Name<input name="name" required maxlength="80"></label><label>When<input type="datetime-local" name="when" required></label><label>Where<input name="where" maxlength="80" placeholder="Live on Roses"></label><label>Group<select name="group">' + groupOpts + '</select></label><label>Details<textarea name="details" maxlength="400"></textarea></label><button class="btn btn-primary" type="submit">Schedule</button></form>'));
      return true;
    }
    if (name === "live-questions") { openQuestions(); return true; }
    if (name === "live-ask") { openQuestions(); return true; }
    if (name === "live-pin-ask") {
      if (!R.live) { R.toast("Only the person broadcasting can pin from here."); return true; }
      R.openModal(R.modalWrap("Pin a chat line", '<form data-form="live-pin"><p class="hint">The line is sent in chat with a Pinned label, and it stays at the top of this room.</p><label>Line<input name="text" maxlength="200" required></label><button class="btn btn-primary" type="submit">Pin</button></form>'));
      return true;
    }
    if (name === "live-notes") {
      R.openModal(R.modalWrap("Host notes", '<form data-form="live-notes"><p class="hint">Only this device keeps these notes. They are not sent to the room.</p><label>Notes<textarea name="text" maxlength="2000">' + R.esc(R.state.liveNotes || "") + '</textarea></label><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "live-mod") { openMod(); return true; }
    if (name === "read-notices") {
      (R.state.notices || []).forEach(function (n) { n.read = true; });
      R.save();
      refreshChrome();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "drop-notice") {
      R.state.notices = (R.state.notices || []).filter(function (n) { return n.id !== id; });
      R.save();
      refreshChrome();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "drop-scheduled") {
      R.state.scheduled = (R.state.scheduled || []).filter(function (item) { return item.id !== id; });
      R.save();
      R.toast("Schedule canceled");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "set-theme") {
      R.state.settings.theme = btn.getAttribute("data-theme") === "dark" ? "dark" : "light";
      R.save();
      R.syncBodyClass();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "drop-muted") {
      R.state.mutedWords = (R.state.mutedWords || []).filter(function (word) { return word !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "drop-mod") {
      R.state.modWords = (R.state.modWords || []).filter(function (word) { return word !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "drop-fewer") {
      R.state.fewerTags = (R.state.fewerTags || []).filter(function (tag) { return tag !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "restore-story") {
      var archived = R.state.archivedStories || [];
      var kept = null;
      var rest = [];
      for (var a = 0; a < archived.length; a++) {
        if (archived[a].id === id) kept = archived[a];
        else rest.push(archived[a]);
      }
      if (!kept) return true;
      kept.createdAt = Date.now();
      delete kept.archivedAt;
      R.state.archivedStories = rest;
      R.state.stories.unshift(kept);
      R.save();
      R.toast("Back in the story row for a day");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "drop-archive") {
      R.state.archivedStories = (R.state.archivedStories || []).filter(function (s) { return s.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "playlist-remove") {
      var pl = findPlaylist(btn.getAttribute("data-list"));
      if (!pl) return true;
      pl.videoIds = (pl.videoIds || []).filter(function (vid) { return vid !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "list-remove") {
      var members = R.state.listMembers[btn.getAttribute("data-list")] || [];
      R.state.listMembers[btn.getAttribute("data-list")] = members.filter(function (pid) { return pid !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "delete-list") {
      R.state.lists = (R.state.lists || []).filter(function (list) { return list.id !== id; });
      delete R.state.listMembers[id];
      R.save();
      if (R.route().name === "list") location.hash = "#/lists";
      else R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "delete-playlist") {
      R.state.playlists = (R.state.playlists || []).filter(function (plItem) { return plItem.id !== id; });
      R.save();
      if (R.route().name === "playlist") location.hash = "#/playlists";
      else R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "new-message") {
      var opts = '<option value="saved">Saved messages</option>' + people().filter(function (p) { return p.id !== "me"; }).map(function (p) {
        return '<option value="' + R.esc(p.id) + '">' + R.esc((p.name || "Creator") + " @" + (p.handle || "")) + "</option>";
      }).join("");
      R.openModal(R.modalWrap("New message", '<form data-form="message"><input type="hidden" name="jump" value="1"><p class="hint">Saved in this browser. Not delivered to another device.</p><label>To<select name="with">' + opts + '</select></label><label>Message<textarea name="text" maxlength="500" required></textarea></label><button class="btn btn-primary" type="submit">Save message</button></form>'));
      return true;
    }
    if (name === "go-live") return null;
    return null;
  }

  function onForm(ctx) {
    if (!ready() || !ctx) return null;
    var kind = ctx.kind;
    var data = ctx.data || {};
    if (kind === "poll") return savePoll(data);
    if (kind === "quote") return saveQuote(data);
    if (kind === "thread") return saveThread(data);
    if (kind === "schedule") return saveSchedule(data);
    if (kind === "story-reply") return saveStoryReply(data);
    if (kind === "message") return saveMessage(data);
    if (kind === "list") return saveList(data);
    if (kind === "list-member") return saveListMember(data);
    if (kind === "playlist") return savePlaylist(data);
    if (kind === "playlist-add") return savePlaylistAdd(data);
    if (kind === "board-edit") return saveBoard(data);
    if (kind === "section") return saveSection(data);
    if (kind === "move-pin") return saveMove(data);
    if (kind === "pin-section") return savePinSection(data);
    if (kind === "topic") return saveTopic(data);
    if (kind === "invite") return saveInvite(data);
    if (kind === "answer") return saveAnswer(data);
    if (kind === "live-plan") return saveLivePlan(data);
    if (kind === "live-pin") return sendLiveLine("Pinned: ", data.text || "");
    if (kind === "ask") return sendLiveLine("Q: ", data.text || "");
    if (kind === "live-notes") {
      R.state.liveNotes = String(data.text || "").slice(0, 2000);
      R.save();
      R.closeModal();
      R.toast("Notes saved on this device");
      return true;
    }
    if (kind === "mod-word") {
      var ok = saveWord("modWords", data.word);
      if (R.route().name !== "settings") openMod();
      return ok;
    }
    if (kind === "mute-word") return saveWord("mutedWords", data.word);
    if (kind === "comment") return saveComment(data, ctx.form);
    return null;
  }

  window.RosesExpand = {
    attach: function (api) { R = api; },
    afterBoot: function () {
      publishDue();
      setInterval(publishDue, 15000);
      var app = document.getElementById("app");
      if (!app) return;
      app.addEventListener("focusin", function (e) {
        if (e.target && e.target.closest && e.target.closest(".story-extra") && R && R.pauseStory) R.pauseStory();
      });
      app.addEventListener("focusout", function (e) {
        if (e.target && e.target.closest && e.target.closest(".story-extra") && R && R.resumeStory) R.resumeStory();
      });
    },
    view: function (route) {
      if (!ready() || !route) return null;
      if (route.name === "explore") return exploreHTML();
      if (route.name === "inbox") return inboxHTML();
      if (route.name === "messages") return messagesHTML();
      if (route.name === "saved") return savedHTML();
      if (route.name === "lists") return listsHTML();
      if (route.name === "list") return listHTML();
      if (route.name === "playlists") return playlistsHTML();
      if (route.name === "playlist") {
        var pl = findPlaylist(route.a);
        if (!pl) return page("Playlists", "", '<div class="empty-state"><h2>That playlist is not on Roses.</h2><a class="btn btn-quiet" href="#/playlists">Playlists</a></div>');
        return queuePage(playlistVideos(pl), pl.name, "Newest order you saved.", '<p class="empty">This playlist has no clips yet.</p><p><a class="btn btn-quiet" href="#/playlists">Edit playlists</a></p>');
      }
      if (route.name === "queue") {
        return queuePage(laterVideos(), "Watch later", "Newest saved first.", '<div class="empty-state"><h2>Watch later is empty.</h2><p>Save a clip from More on the clip, or from Share.</p></div>');
      }
      if (route.name === "settings") return settingsHTML();
      return null;
    },
    feedLike: function (route) {
      if (!ready() || !route) return false;
      if (route.name === "queue") return laterVideos().length > 0;
      if (route.name === "playlist") return playlistVideos(findPlaylist(route.a)).length > 0;
      return false;
    },
    action: onAction,
    form: onForm,
    nowExtra: function () {
      if (!ready()) return "";
      var later = laterVideos().length;
      var saved = (R.state.bookmarks || []).length;
      var unread = unreadCount();
      var scheduled = (R.state.scheduled || []).length;
      return "<h3>Jump</h3>" +
        '<a class="now-card" href="#/explore"><strong>Explore</strong><span>Tags, clips, and lives on this device</span></a>' +
        '<a class="now-card" href="#/inbox"><strong>Inbox</strong><span>' + unread + " unread</span></a>" +
        '<a class="now-card" href="#/queue"><strong>Watch later</strong><span>' + later + "</span></a>" +
        '<a class="now-card" href="#/saved"><strong>Saved</strong><span>' + saved + "</span></a>" +
        '<a class="now-card" href="#/settings"><strong>Scheduled notes</strong><span>' + scheduled + " waiting</span></a>";
    },
    badgeCount: function () { return ready() ? unreadCount() : 0; },
    topbar: function () {
      if (!ready()) return "";
      var n = unreadCount();
      var badge = n ? '<span class="dot-count">' + n + "</span>" : "";
      var route = R.route();
      var sort = "";
      if ((route.name === "home" || route.name === "v") && route.a !== "live") {
        sort = '<button type="button" class="btn btn-quiet top-link phone-defer" data-action="video-sort">' + (R.ui.videoSort === "latest" ? "Latest" : "Unfinished") + "</button>";
      }
      return '<a class="top-link phone-defer" href="#/explore">Explore</a><a class="top-link phone-defer" href="#/inbox" aria-label="Inbox">Inbox' + badge + "</a>" + sort;
    },
    postExtra: function (p) {
      if (!ready() || !p) return "";
      return pollBlock(p) + quoteBlock(p) + threadBlock(p) + answerBlock(p);
    },
    postButtons: function (p) {
      if (!ready() || !p || p.kind === "repost") return "";
      var saved = isBookmarked("post", p.id);
      var group = p.groupId ? R.findGroup(p.groupId) : null;
      var pinGroup = group && group.createdBy === "me" ? '<button type="button" class="btn btn-quiet" data-action="pin-group" data-group="' + R.esc(group.id) + '" data-id="' + R.esc(p.id) + '">' + (group.pinnedPost === p.id ? "Unpin" : "Pin in group") + "</button>" : "";
      return '<button type="button" class="btn btn-quiet" data-action="quote-post" data-kind="post" data-id="' + R.esc(p.id) + '">Quote</button>' +
        '<button type="button" class="btn btn-quiet" data-action="toggle-bookmark" data-kind="post" data-id="' + R.esc(p.id) + '">' + (saved ? "Bookmarked" : "Bookmark") + "</button>" +
        (p.authorId === "me" ? '<button type="button" class="btn btn-quiet" data-action="thread-add" data-id="' + R.esc(p.threadId || p.id) + '">Thread</button><button type="button" class="btn btn-quiet" data-action="pin-post" data-id="' + R.esc(p.id) + '">' + (R.getMe().pinnedPost === p.id ? "Unpin" : "Pin") + "</button>" : "") +
        pinGroup;
    },
    videoButtons: function (v) {
      if (!ready() || !v) return "";
      return '<button type="button" class="rail-btn" data-action="clip-more" data-id="' + R.esc(v.id) + '" aria-label="More actions">' + R.icon("more") + "<span>More</span></button>";
    },
    feedChrome: function () {
      if (!ready()) return "";
      return '<div class="row feed-tools"><button type="button" class="btn btn-quiet" data-action="new-poll">Poll</button><button type="button" class="btn btn-quiet" data-action="new-schedule">Schedule</button><a class="btn btn-quiet" href="#/lists">Lists</a><a class="btn btn-quiet" href="#/explore">Explore</a></div>';
    },
    findChrome: function () {
      if (!ready()) return "";
      var types = [["", "All"], ["live", "Live"], ["clips", "Clips"], ["notes", "Notes"], ["people", "People"], ["groups", "Groups"], ["boards", "Boards"], ["events", "Events"]];
      return '<div class="subtabs">' + types.map(function (pair) {
        var on = (R.ui.findType || "") === pair[0];
        return '<button type="button" class="' + (on ? "active" : "") + '" data-action="find-type" data-type="' + pair[0] + '">' + pair[1] + "</button>";
      }).join("") + "</div>";
    },
    profileHead: function (person) {
      if (!ready() || !person || person.id !== "me") return "";
      var later = laterVideos().length;
      var saved = (R.state.bookmarks || []).length;
      var drafts = (R.state.drafts || []).length;
      return '<p class="meta"><a href="#/queue">Watch later · ' + later + '</a> · <a href="#/saved">Saved · ' + saved + '</a> · <a href="#/library">Drafts · ' + drafts + "</a></p>";
    },
    profileActions: function (person) {
      if (!ready() || !person) return "";
      if (person.id === "me") return '<a class="btn btn-quiet" href="#/settings">Settings</a><a class="btn btn-quiet" href="#/messages">Messages</a><a class="btn btn-quiet" href="#/playlists">Playlists</a>';
      var blocked = (R.state.blocks || []).indexOf(person.id) >= 0;
      var muted = (R.state.mutes || []).indexOf(person.id) >= 0;
      var close = (R.state.closeFriends || []).indexOf(person.id) >= 0;
      return '<a class="btn btn-quiet" href="#/messages/' + encodeURIComponent(person.id) + '">Message</a>' +
        '<button type="button" class="btn btn-quiet" data-action="toggle-block" data-id="' + R.esc(person.id) + '">' + (blocked ? "Unblock" : "Block") + "</button>" +
        '<button type="button" class="btn btn-quiet" data-action="toggle-mute" data-id="' + R.esc(person.id) + '">' + (muted ? "Unmute" : "Mute") + "</button>" +
        '<button type="button" class="btn btn-quiet" data-action="toggle-close" data-id="' + R.esc(person.id) + '">' + (close ? "Close friend" : "Add close friend") + "</button>" +
        '<button type="button" class="btn btn-quiet" data-action="add-to-list" data-id="' + R.esc(person.id) + '">Add to list</button>';
    },
    profileTabLinks: function () {
      if (!ready()) return "";
      return '<a href="#/saved">Saved</a><a href="#/messages">Messages</a><a href="#/lists">Lists</a><a href="#/settings">Settings</a>';
    },
    groupTop: function (g) { return ready() ? groupTop(g) : ""; },
    keepGroupPost: function (ctx) {
      if (!ready() || !ctx || !ctx.post) return true;
      if (!R.ui.groupTopic) return true;
      return ctx.post.topicId === R.ui.groupTopic;
    },
    boardChrome: function (board) { return ready() ? boardChrome(board) : ""; },
    keepPin: function (ctx) {
      if (!ready() || !ctx || !ctx.pin) return true;
      if (!R.ui.boardSection) return true;
      return ctx.pin.sectionId === R.ui.boardSection;
    },
    pinTools: function (entry) {
      if (!ready() || !entry || !entry.pinId) return "";
      var id = R.esc(entry.pinId);
      return '<div class="pin-tools"><button type="button" data-action="pin-up" data-id="' + id + '">Up</button><button type="button" data-action="pin-down" data-id="' + id + '">Down</button><button type="button" data-action="pin-section" data-id="' + id + '">Section</button><button type="button" data-action="pin-move" data-id="' + id + '">Move</button><button type="button" data-action="pin-cover" data-id="' + id + '">Cover</button></div>';
    },
    libraryExtra: function () {
      if (!ready()) return "";
      return "<h3>More</h3>" +
        row("#/queue", "Watch later", laterVideos().length + " clips") +
        row("#/saved", "Bookmarks", (R.state.bookmarks || []).length + " saved") +
        row("#/playlists", "Playlists", (R.state.playlists || []).length + " playlists") +
        row("#/settings", "Archived stories", (R.state.archivedStories || []).length + " archived");
    },
    storyChrome: function (story) { return ready() ? storyChrome(story) : ""; },
    shareExtra: function (ctx) {
      if (!ready() || !ctx) return "";
      if (ctx.kind === "video") {
        return '<button type="button" class="btn btn-quiet" data-action="toggle-later" data-id="' + R.esc(ctx.id) + '">Watch later</button><button type="button" class="btn btn-quiet" data-action="toggle-bookmark" data-kind="video" data-id="' + R.esc(ctx.id) + '">Bookmark</button><button type="button" class="btn btn-quiet" data-action="add-playlist" data-id="' + R.esc(ctx.id) + '">Playlist</button>';
      }
      return '<button type="button" class="btn btn-quiet" data-action="quote-post" data-kind="post" data-id="' + R.esc(ctx.id) + '">Quote</button><button type="button" class="btn btn-quiet" data-action="toggle-bookmark" data-kind="post" data-id="' + R.esc(ctx.id) + '">Bookmark</button>';
    },
    liveTools: function () {
      if (!ready()) return "";
      var bits = '<button type="button" class="btn btn-quiet" data-action="live-questions" style="color:white;border-color:rgba(255,255,255,.4)">Questions</button>';
      if (R.live) {
        bits += '<button type="button" class="btn btn-quiet" data-action="live-pin-ask" style="color:white;border-color:rgba(255,255,255,.4)">Pin</button>';
        bits += '<button type="button" class="btn btn-quiet" data-action="live-notes" style="color:white;border-color:rgba(255,255,255,.4)">Notes</button>';
        bits += '<button type="button" class="btn btn-quiet" data-action="live-mod" style="color:white;border-color:rgba(255,255,255,.4)">Filter</button>';
      }
      return bits;
    },
    allowChat: function (item) {
      if (!ready() || !item) return true;
      var words = R.state.modWords || [];
      var text = String(item.text || "").toLowerCase();
      for (var i = 0; i < words.length; i++) {
        if (words[i] && text.indexOf(String(words[i]).toLowerCase()) >= 0) return false;
      }
      return true;
    },
    onChat: function (item) {
      if (!ready() || !item) return;
      var text = String(item.text || "");
      if (text.indexOf("Pinned: ") !== 0) return;
      var session = R.live || R.watch;
      if (!session) return;
      session.pinText = text.slice(8);
      var el = document.getElementById("live-pin");
      if (!el) return;
      el.hidden = false;
      el.textContent = "Pinned · " + session.pinText;
    },
    paintLivePin: function () {
      if (!ready()) return;
      var session = R.live || R.watch;
      var el = document.getElementById("live-pin");
      if (!el) return;
      if (!session || !session.pinText) { el.hidden = true; el.textContent = ""; return; }
      el.hidden = false;
      el.textContent = "Pinned · " + session.pinText;
    },
    liveEnded: function (info) {
      if (!ready() || !info) return;
      var length = R.formatDuration(Math.max(0, Date.now() - (info.startedAt || Date.now())));
      R.state.savedLives = R.state.savedLives || [];
      R.state.savedLives.unshift({
        id: R.uid("lived"),
        title: info.title,
        topic: info.topic || "",
        startedAt: info.startedAt,
        endedAt: Date.now(),
        roses: info.roses || 0,
        chat: info.chat || 0,
        viewers: info.viewers || 0,
        peak: info.peak || 0
      });
      if (R.state.savedLives.length > 30) R.state.savedLives.length = 30;
      addNotice("Live ended · " + (info.title || "Roses live"), "#/settings");
      R.save();
      refreshChrome();
      R.openModal(R.modalWrap("Live ended",
        "<p>" + R.esc(info.title || "Roses live") + (info.topic ? " · " + R.esc(info.topic) : "") + "</p>" +
        "<p>Length " + R.esc(length) + "</p>" +
        "<p>Roses sent " + (info.roses || 0) + "</p>" +
        "<p>Chat lines " + (info.chat || 0) + "</p>" +
        "<p>Other viewers at the end " + (info.viewers || 0) + ". Peak other viewers " + (info.peak || 0) + ".</p>" +
        '<p class="hint">These numbers are from this broadcast only.</p>'));
    },
    keepPost: function (p) {
      if (!p) return false;
      if (p.threadId && !isThreadRoot(p)) return false;
      return true;
    },
    key: function (e) {
      if (!ready() || !e) return null;
      var route = R.route();
      var videoMode = route.name === "v" || route.name === "queue" || route.name === "playlist" || (route.name === "home" && route.a !== "live");
      if (!videoMode || !document.querySelector(".stage")) return null;
      var stage = document.querySelector(".stage");
      var key = e.key;
      if (key === "j" || key === "J") { stage.scrollBy({ top: stage.clientHeight || 1, behavior: "auto" }); e.preventDefault(); return true; }
      if (key === "k" || key === "K") { stage.scrollBy({ top: -(stage.clientHeight || 1), behavior: "auto" }); e.preventDefault(); return true; }
      if (key === "m" || key === "M") { R.toggleMute(); e.preventDefault(); return true; }
      if (key === "f" || key === "F") { R.fullscreenCurrent(); e.preventDefault(); return true; }
      if (key === "l" || key === "L") {
        var rec = R.currentVideo();
        if (rec) R.setReaction("video:" + rec.id, "rose", true);
        e.preventDefault();
        return true;
      }
      if (key === "b" || key === "B") {
        var marked = R.currentVideo();
        if (marked) toggleBookmark("video", marked.id);
        e.preventDefault();
        return true;
      }
      if (key === "w" || key === "W") {
        var later = R.currentVideo();
        if (later) toggleLater(later.id);
        e.preventDefault();
        return true;
      }
      return null;
    }
  };
})();
