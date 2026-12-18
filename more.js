/* More Roses tools. Counts and files are the ones stored on this device. */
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
  function urlsIn(text) {
    var found = [];
    String(text || "").replace(/https?:\/\/[^\s<]+/gi, function (url) {
      var clean = url.replace(/[),.;]+$/, "");
      if (found.indexOf(clean) < 0) found.push(clean);
    });
    return found.slice(0, 3);
  }
  function hostOf(url) {
    var m = String(url).match(/^https?:\/\/([^\/]+)/i);
    return m ? m[1] : url;
  }
  function words(text) {
    var parts = String(text || "").trim().split(/\s+/);
    return parts[0] ? parts.length : 0;
  }
  function canReply(p) {
    if (!p) return true;
    if (p.replyMode !== "off" && p.replyMode !== "friends") return true;
    if (p.replyMode === "off") return false;
    if (p.authorId === "me") return true;
    if ((R.state.friendIds || []).indexOf(p.authorId) >= 0) return true;
    return (R.state.follows || []).indexOf(p.authorId) >= 0;
  }
  function relatedClips(id) {
    var out = [];
    var list = R.state.videos || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].duetOf === id || list[i].stitchOf === id || list[i].id === id) out.push(list[i]);
    }
    return out;
  }
  function monthStamp(date) {
    return date.getFullYear() + "-" + (date.getMonth() + 1 < 10 ? "0" : "") + (date.getMonth() + 1);
  }
  function parseMonth(raw) {
    var m = String(raw || "").match(/^(\d{4})-(\d{2})$/);
    var now = new Date();
    if (!m) return new Date(now.getFullYear(), now.getMonth(), 1);
    var year = parseInt(m[1], 10);
    var month = parseInt(m[2], 10) - 1;
    if (month < 0 || month > 11) return new Date(now.getFullYear(), now.getMonth(), 1);
    return new Date(year, month, 1);
  }
  function shiftMonth(date, delta) {
    return new Date(date.getFullYear(), date.getMonth() + delta, 1);
  }
  function sameDay(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }
  function albumHTML(p) {
    if (!p.album || p.album.length < 2) return "";
    var frames = p.album.map(function (item, i) {
      var tag = item.type === "video"
        ? '<video class="' + (i === 0 ? "on" : "") + '" data-album="' + i + '" controls playsinline data-media-id="' + R.esc(item.id) + '"></video>'
        : '<img class="' + (i === 0 ? "on" : "") + '" data-album="' + i + '" alt="' + R.esc(p.alt || "") + '" data-media-id="' + R.esc(item.id) + '">';
      return tag;
    }).join("");
    return '<div class="album" data-post="' + R.esc(p.id) + '">' + frames +
      '<div class="album-nav"><button type="button" class="btn btn-quiet" data-action="album-step" data-id="' + R.esc(p.id) + '" data-dir="-1">Previous</button><span class="meta" data-album-count="' + R.esc(p.id) + '">1 / ' + p.album.length + '</span><button type="button" class="btn btn-quiet" data-action="album-step" data-id="' + R.esc(p.id) + '" data-dir="1">Next</button></div></div>';
  }
  function linkCards(p) {
    var urls = urlsIn(p.text);
    if (!urls.length) return "";
    return urls.map(function (url) {
      return '<a class="link-card" href="' + R.esc(url) + '" target="_blank" rel="noopener noreferrer"><strong>' + R.esc(hostOf(url)) + "</strong><span>" + R.esc(url) + "</span></a>";
    }).join("");
  }
  function pollStoryHTML(story) {
    if (!story || !story.poll || !story.poll.options) return "";
    var votes = story.poll.votes || {};
    var total = 0;
    var keys = Object.keys(votes);
    for (var i = 0; i < keys.length; i++) if (votes[keys[i]]) total++;
    var mine = votes.me || "";
    return '<div class="poll">' + story.poll.options.map(function (opt) {
      var n = 0;
      for (var k = 0; k < keys.length; k++) if (votes[keys[k]] === opt.id) n++;
      var pct = total ? Math.round((n / total) * 100) : 0;
      return '<button type="button" class="poll-opt' + (mine === opt.id ? " mine" : "") + '" data-action="story-vote" data-id="' + R.esc(story.id) + '" data-opt="' + R.esc(opt.id) + '" aria-pressed="' + (mine === opt.id ? "true" : "false") + '"><span>' + R.esc(opt.text) + '</span><span class="meta">' + n + (n === 1 ? " vote" : " votes") + '</span><span class="poll-bar"><span style="width:' + pct + '%"></span></span></button>';
    }).join("") + '<p class="meta">' + total + (total === 1 ? " vote" : " votes") + " in this browser</p></div>";
  }

  function insightsHTML() {
    var videos = (R.state.videos || []).filter(function (v) { return v.authorId === "me"; });
    var notes = (R.state.posts || []).filter(function (p) { return p.authorId === "me" && !p.replyTo; });
    var replies = (R.state.posts || []).filter(function (p) { return p.authorId === "me" && p.replyTo; });
    var comments = 0;
    var reactions = 0;
    Object.keys(R.state.comments || {}).forEach(function (key) {
      var owner = null;
      if (key.indexOf("post:") === 0) owner = R.postById(key.slice(5));
      if (key.indexOf("video:") === 0) owner = R.videoById(key.slice(6));
      if (owner && owner.authorId === "me") comments += (R.state.comments[key] || []).length;
    });
    Object.keys(R.state.reactions || {}).forEach(function (key) {
      if (!(R.state.reactions[key] && R.state.reactions[key].me)) return;
      var owner = null;
      if (key.indexOf("post:") === 0) owner = R.postById(key.slice(5));
      if (key.indexOf("video:") === 0) owner = R.videoById(key.slice(6));
      if (owner && owner.authorId === "me") reactions++;
    });
    var minutes = 0;
    (R.state.history || []).forEach(function (item) {
      var clip = R.videoById(item.id);
      minutes += ((clip && clip.duration) || 12) * (item.progress || 0) / 60;
    });
    var tagMap = {};
    notes.forEach(function (p) { (p.tags || []).forEach(function (t) { tagMap[t] = (tagMap[t] || 0) + 1; }); });
    videos.forEach(function (v) { (v.tags || []).forEach(function (t) { tagMap[t] = (tagMap[t] || 0) + 1; }); });
    var tags = Object.keys(tagMap).map(function (t) { return { tag: t, n: tagMap[t] }; }).sort(function (a, b) { return b.n - a.n; });
    var scale = R.state.settings.textScale === 115 || R.state.settings.textScale === 130 ? R.state.settings.textScale : 100;
    var quiet = !!R.state.settings.quietToasts;
    var slow = R.state.settings.slowSeconds || 0;
    return page("Insights", "Every number here is counted from this browser. Nothing is added.",
      '<div class="stats"><div><strong>' + videos.length + '</strong><span>Your clips</span></div><div><strong>' + notes.length + '</strong><span>Your notes</span></div><div><strong>' + replies.length + '</strong><span>Your replies</span></div><div><strong>' + comments + '</strong><span>Comments on yours</span></div><div><strong>' + reactions + '</strong><span>Reactions on yours</span></div><div><strong>' + Math.round(minutes) + '</strong><span>Min watched</span></div></div>' +
      "<h3>Tags you used</h3>" + (tags.length ? '<div class="tag-row">' + tags.map(function (t) {
        return '<a class="board-chip" href="#/tag/' + encodeURIComponent(t.tag) + '"><strong>#' + R.esc(t.tag) + '</strong><span class="meta">' + t.n + "</span></a>";
      }).join("") + "</div>" : '<p class="empty">Tags appear when your notes or clips use them.</p>') +
      "<h3>Reading size</h3><div class=\"row\"><button type=\"button\" class=\"btn " + (scale === 100 ? "btn-primary" : "btn-quiet") + "\" data-action=\"text-scale\" data-scale=\"100\">100%</button><button type=\"button\" class=\"btn " + (scale === 115 ? "btn-primary" : "btn-quiet") + "\" data-action=\"text-scale\" data-scale=\"115\">115%</button><button type=\"button\" class=\"btn " + (scale === 130 ? "btn-primary" : "btn-quiet") + "\" data-action=\"text-scale\" data-scale=\"130\">130%</button></div><p class=\"hint\">This changes notes and pages. The phone header stays the same size.</p>" +
      "<h3>Toasts</h3><button type=\"button\" class=\"btn btn-quiet\" data-action=\"quiet-toasts\">" + (quiet ? "Toasts are quiet" : "Toasts are on") + "</button>" +
      "<h3>Live slow mode</h3><div class=\"row\"><button type=\"button\" class=\"btn " + (!slow ? "btn-primary" : "btn-quiet") + "\" data-action=\"slow-mode\" data-sec=\"0\">Off</button><button type=\"button\" class=\"btn " + (slow === 5 ? "btn-primary" : "btn-quiet") + "\" data-action=\"slow-mode\" data-sec=\"5\">5s</button><button type=\"button\" class=\"btn " + (slow === 15 ? "btn-primary" : "btn-quiet") + "\" data-action=\"slow-mode\" data-sec=\"15\">15s</button></div><p class=\"hint\">When this is on, your own live chat waits that long between lines.</p>" +
      "<h3>Copy of this browser</h3><button type=\"button\" class=\"btn btn-primary\" data-action=\"export-data\">Download JSON</button><p class=\"hint\">Photos and videos stay in this browser. The file is the text Roses has saved here.</p>");
  }

  function calendarHTML() {
    var start = parseMonth(R.route().a);
    var prev = shiftMonth(start, -1);
    var next = shiftMonth(start, 1);
    var label = start.toLocaleString(undefined, { month: "long", year: "numeric" });
    var firstDow = start.getDay();
    var days = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
    var events = R.state.events || [];
    var cells = [];
    var i;
    for (i = 0; i < firstDow; i++) cells.push('<span class="cal-pad"></span>');
    for (i = 1; i <= days; i++) {
      var day = new Date(start.getFullYear(), start.getMonth(), i);
      var hits = events.filter(function (ev) { return sameDay(new Date(ev.when), day); });
      cells.push('<button type="button" class="' + (hits.length ? "has" : "") + '" data-action="cal-day" data-day="' + day.getTime() + '"><strong>' + i + "</strong>" + (hits.length ? "<em>" + hits.length + "</em>" : "") + "</button>");
    }
    var picked = R.ui.calDay ? new Date(R.ui.calDay) : null;
    var list = "";
    if (picked && picked.getMonth() === start.getMonth() && picked.getFullYear() === start.getFullYear()) {
      var todays = events.filter(function (ev) { return sameDay(new Date(ev.when), picked); });
      list = "<h3>" + R.esc(R.formatWhen(picked.getTime())) + "</h3>" + (todays.length ? todays.map(function (ev) {
        return '<a class="search-row" href="#/groups/events"><strong>' + R.esc(ev.name) + "</strong><span>" + R.esc((ev.live ? "Live · " : "") + R.formatWhen(ev.when)) + "</span></a>";
      }).join("") : '<p class="empty">Nothing on that day.</p>');
    }
    return page("Calendar", "Days with a number have events saved in this browser.",
      '<div class="row"><a class="btn btn-quiet" href="#/calendar/' + monthStamp(prev) + '">Previous</a><strong>' + R.esc(label) + '</strong><a class="btn btn-quiet" href="#/calendar/' + monthStamp(next) + '">Next</a><a class="btn btn-quiet" href="#/groups/events">Events</a></div>' +
      '<div class="cal-head"><span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span></div><div class="cal">' + cells.join("") + "</div>" + list);
  }

  function familyHTML() {
    var id = R.route().a;
    var origin = R.videoById(id);
    if (!origin) return page("Related clips", "", '<div class="empty-state"><h2>That clip is not on Roses.</h2></div>');
    var list = relatedClips(id);
    var bits = list.map(function (v) {
      var kind = v.id === id ? "This clip" : (v.kind === "duet" ? "Duet" : (v.kind === "stitch" ? "Stitch" : "Clip"));
      return '<a class="search-row" href="#/v/' + R.esc(v.id) + '"><strong>' + R.esc(v.title || "Clip") + "</strong><span>" + R.esc(kind + " · " + (v.caption || "")) + "</span></a>";
    }).join("");
    return page(origin.title || "Related clips", "Duets and stitches that point at this clip, plus the clip itself.", bits || '<p class="empty">No duet or stitch points here yet.</p>');
  }

  function galleryHTML() {
    var group = R.findGroup(R.route().a);
    if (!group) return page("Group media", "", '<div class="empty-state"><h2>That group is not on Roses.</h2></div>');
    var posts = (R.state.posts || []).filter(function (p) { return p.groupId === group.id && p.mediaId && !p.replyTo; });
    var bits = posts.map(function (p) {
      return '<a href="#/p/' + R.esc(p.id) + '">' + (p.mediaType === "video"
        ? '<video data-media-id="' + R.esc(p.mediaId) + '" muted></video>'
        : '<img alt="' + R.esc(p.alt || "") + '" data-media-id="' + R.esc(p.mediaId) + '">') + "</a>";
    }).join("");
    return page(group.name, "Photos and videos posted in this group on this device.",
      '<p class="meta"><a href="#/group/' + R.esc(group.id) + '">Back to the group</a></p>' +
      (bits ? '<div class="media-grid">' + bits + "</div>" : '<p class="empty">No photo or video has been posted here yet.</p>'));
  }

  function messagesHTML() {
    var route = R.route();
    if (route.a) return threadHTML(route.a);
    var q = (R.ui.msgQ || "").toLowerCase();
    var threads = R.state.messages || {};
    var ids = Object.keys(threads);
    var bits = ids.filter(function (id) {
      if (!q) return true;
      var lines = (threads[id].lines || []).map(function (line) { return line.text || ""; }).join(" ");
      var name = id === "saved" ? "saved" : (((R.profile(id) || {}).name) || "");
      return (name + " " + lines).toLowerCase().indexOf(q) >= 0;
    }).map(function (id) {
      var lines = threads[id].lines || [];
      var last = lines.length ? lines[lines.length - 1].text : "No messages yet";
      var title = id === "saved" ? "Saved messages" : ((R.profile(id) || {}).name || "Person");
      return '<a class="search-row" href="#/messages/' + encodeURIComponent(id) + '"><strong>' + R.esc(title) + "</strong><span>" + R.esc(String(last).slice(0, 80)) + "</span></a>";
    }).join("");
    return page("Messages", "Messages stay in this browser. They are not delivered to another device.",
      '<form class="row" data-form="msg-find"><input name="q" value="' + R.esc(R.ui.msgQ || "") + '" maxlength="80" aria-label="Search messages" placeholder="Search saved messages"><button class="btn btn-quiet" type="submit">Search</button></form>' +
      '<div class="row"><button type="button" class="btn btn-primary" data-action="new-message">New message</button><a class="btn btn-quiet" href="#/messages/saved">Saved messages</a></div>' +
      (bits || '<p class="empty">No messages match.</p>'));
  }
  function threadHTML(id) {
    if (id !== "saved" && !R.profile(id)) return page("Messages", "", '<div class="empty-state"><h2>That person is not in this browser.</h2><a class="btn btn-quiet" href="#/messages">Back</a></div>');
    var thread = (R.state.messages || {})[id] || { lines: [] };
    var title = id === "saved" ? "Saved messages" : ((R.profile(id) || {}).name || "Person");
    var pinned = null;
    var lines = thread.lines || [];
    for (var i = 0; i < lines.length; i++) if (lines[i].id === thread.pinned) pinned = lines[i];
    var pinBit = pinned ? '<article class="card"><p class="meta">Pinned</p><p>' + R.linkify(pinned.text || "") + "</p></article>" : "";
    var body = lines.map(function (line) {
      var rose = line.react === "rose";
      return '<div class="bubble"><p>' + R.linkify(line.text || "") + '</p><p class="meta">' + R.esc(R.ago(line.at)) + '</p><div class="row"><button type="button" class="btn btn-quiet" data-action="msg-rose" data-thread="' + R.esc(id) + '" data-id="' + R.esc(line.id) + '">' + (rose ? "Rose saved" : "Rose") + '</button><button type="button" class="btn btn-quiet" data-action="msg-pin" data-thread="' + R.esc(id) + '" data-id="' + R.esc(line.id) + '">' + (thread.pinned === line.id ? "Unpin" : "Pin") + "</button></div></div>";
    }).join("");
    return page(title, "Saved in this browser. This thread is not sent to another device.",
      '<p class="meta"><a href="#/messages">All messages</a></p>' + pinBit + '<div class="thread">' + (body || '<p class="empty">Nothing saved here yet.</p>') + "</div>" +
      '<form class="composer" data-form="message"><input type="hidden" name="with" value="' + R.esc(id) + '"><div style="flex:1"><label class="sr" for="msg-' + R.esc(id) + '">Message</label><textarea id="msg-' + R.esc(id) + '" name="text" maxlength="500" required placeholder="Write a message"></textarea><button class="btn btn-primary" type="submit">Save message</button></div></form>');
  }

  function storeFiles(fileList) {
    var files = [];
    for (var i = 0; i < fileList.length && files.length < 6; i++) files.push(fileList[i]);
    var chain = Promise.resolve([]);
    files.forEach(function (file) {
      chain = chain.then(function (acc) {
        return R.prepareFile(file).then(function (ready) {
          return R.storeBlob(ready.blob).then(function (id) {
            acc.push({ id: id, type: ready.type });
            return acc;
          });
        });
      });
    });
    return chain;
  }

  function saveAlbum(form) {
    var input = form.querySelector('input[type="file"]');
    var files = input && input.files;
    if (!files || !files.length) { R.toast("Choose at least one photo."); return true; }
    var text = (form.querySelector('[name="text"]').value || "").trim();
    storeFiles(files).then(function (items) {
      if (!items.length) { R.toast("Those files could not be saved."); return; }
      R.state.posts.unshift({
        id: R.uid("p"),
        authorId: "me",
        kind: "note",
        text: text,
        tags: R.parseTags(text),
        mediaId: items[0].id,
        mediaType: items[0].type,
        album: items,
        alt: (form.querySelector('[name="alt"]').value || "").trim().slice(0, 180),
        audience: form.querySelector('[name="friends"]') && form.querySelector('[name="friends"]').checked ? "friends" : "all",
        replyMode: (form.querySelector('[name="replies"]') || {}).value || "all",
        createdAt: Date.now()
      });
      R.save();
      R.closeModal();
      R.toast(items.length + (items.length === 1 ? " photo posted" : " photos posted"));
      if (R.route().name !== "feed") location.hash = "#/feed";
      else R.fillView({ keepScroll: false });
    }).catch(function (err) {
      R.toast(err && err.message ? err.message : "That file could not be opened.");
    });
    return true;
  }

  function saveAdjust(form) {
    var input = form.querySelector('input[type="file"]');
    var file = input && input.files && input.files[0];
    if (!file) { R.toast("Choose a photo."); return true; }
    var bright = Number(form.querySelector('[name="bright"]').value) || 0;
    var contrast = Number(form.querySelector('[name="contrast"]').value) || 0;
    R.prepareFile(file).then(function (ready) {
      if (ready.type !== "image") { R.toast("Adjust works on a photo."); return; }
      var img = new Image();
      img.onload = function () {
        var canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        var ctx = canvas.getContext("2d");
        var b = 100 + bright;
        var c = 100 + contrast;
        ctx.filter = "brightness(" + b + "%) contrast(" + c + "%)";
        ctx.drawImage(img, 0, 0);
        canvas.toBlob(function (blob) {
          if (!blob) { R.toast("The photo could not be saved."); return; }
          R.storeBlob(blob).then(function (id) {
            var text = (form.querySelector('[name="text"]').value || "").trim();
            R.state.posts.unshift({
              id: R.uid("p"),
              authorId: "me",
              kind: "note",
              text: text || "Adjusted photo",
              tags: R.parseTags(text),
              mediaId: id,
              mediaType: "image",
              alt: (form.querySelector('[name="alt"]').value || "").trim().slice(0, 180),
              adjusted: true,
              createdAt: Date.now()
            });
            R.save();
            R.closeModal();
            R.toast("Adjusted photo posted");
            if (R.route().name !== "feed") location.hash = "#/feed";
            else R.fillView({ keepScroll: false });
          });
        }, "image/jpeg", 0.86);
      };
      img.src = ready.previewURL;
    }).catch(function (err) {
      R.toast(err && err.message ? err.message : "That photo could not be opened.");
    });
    return true;
  }

  function findStory(id) {
    var lists = [R.state.stories || [], R.state.archivedStories || []];
    for (var n = 0; n < lists.length; n++) {
      for (var i = 0; i < lists[n].length; i++) if (lists[n][i].id === id) return lists[n][i];
    }
    return null;
  }

  function remindSoon() {
    if (!R) return;
    var now = Date.now();
    R.state.reminded = R.state.reminded || {};
    (R.state.events || []).forEach(function (ev) {
      var delta = ev.when - now;
      var lead = (R.state.settings && R.state.settings.reminderLead) || 10;
      if (delta < 0 || delta > lead * 60 * 1000) return;
      if (R.state.reminded[ev.id]) return;
      R.state.reminded[ev.id] = now;
      R.state.notices = R.state.notices || [];
      R.state.notices.unshift({
        id: R.uid("n"),
        text: (ev.live ? "Live soon · " : "Event soon · ") + ev.name,
        href: "#/groups/events",
        at: now,
        read: false
      });
    });
    R.save();
  }

  function myView(route) {
    if (!R || !route) return null;
    if (route.name === "insights") return insightsHTML();
    if (route.name === "calendar") return calendarHTML();
    if (route.name === "family") return familyHTML();
    if (route.name === "gallery") return galleryHTML();
    if (route.name === "messages") return messagesHTML();
    return null;
  }

  function myAction(ctx) {
    if (!R || !ctx) return null;
    var name = ctx.action;
    var btn = ctx.btn;
    var id = btn ? (btn.getAttribute("data-id") || "") : "";
    if (name === "join-group") {
      var group = R.findGroup(id);
      if (group && group.ask && !R.isMember(group.id)) {
        R.openModal(R.modalWrap("Join " + group.name, '<form data-form="join-answer"><input type="hidden" name="group" value="' + R.esc(group.id) + '"><p>' + R.esc(group.ask) + '</p><label>Your answer<textarea name="answer" maxlength="280" required></textarea></label><p class="hint">Saved in this browser with your membership.</p><button class="btn btn-primary" type="submit">Join</button></form>'));
        return true;
      }
      return null;
    }
    if (name === "album-open") {
      R.openModal(R.modalWrap("Photo set", '<form data-form="album"><p class="hint">Up to 6 photos or videos from this device. They stay in this browser.</p><input type="file" accept="image/*,video/*" multiple required><label>Note<textarea name="text" maxlength="500"></textarea></label><label>Alt text<input name="alt" maxlength="180"></label><label class="check"><input type="checkbox" name="friends" value="1"> Friends</label><label>Replies<select name="replies"><option value="all">Anyone here</option><option value="friends">Friends</option><option value="off">Off</option></select></label><button class="btn btn-primary" type="submit">Post set</button></form>'));
      return true;
    }
    if (name === "adjust-open") {
      R.openModal(R.modalWrap("Adjust a photo", '<form data-form="adjust"><p class="hint">Brightness and contrast are saved into the photo on this device.</p><input type="file" accept="image/*" required><label>Brightness <input name="bright" type="range" min="-40" max="40" value="0"></label><label>Contrast <input name="contrast" type="range" min="-40" max="40" value="0"></label><label>Note<textarea name="text" maxlength="500"></textarea></label><label>Alt text<input name="alt" maxlength="180"></label><button class="btn btn-primary" type="submit">Post photo</button></form>'));
      return true;
    }
    if (name === "story-poll") {
      R.openModal(R.modalWrap("Story poll", '<form data-form="story-poll"><label>Words<textarea name="text" maxlength="120"></textarea></label><label>Choice<input name="a" maxlength="40" required></label><label>Choice<input name="b" maxlength="40" required></label><p class="hint">Votes are only the ones cast in this browser. The story stays up for a day.</p><button class="btn btn-primary" type="submit">Add story</button></form>'));
      return true;
    }
    if (name === "story-vote") {
      var story = findStory(id);
      var opt = btn.getAttribute("data-opt");
      if (!story || !story.poll) return true;
      story.poll.votes = story.poll.votes || {};
      if (story.poll.votes.me === opt) delete story.poll.votes.me;
      else story.poll.votes.me = opt;
      R.save();
      var extra = document.querySelector(".story-extra");
      if (extra) extra.innerHTML = (call("storyChrome", story) || "") + pollStoryHTML(story) + (story.postId ? '<p><a href="#/p/' + R.esc(story.postId) + '">Open the note</a></p>' : "");
      return true;
    }
    if (name === "share-story") {
      var post = R.postById(id);
      if (!post) return true;
      R.state.stories.unshift({
        id: R.uid("s"),
        authorId: "me",
        text: String(post.text || "A note").slice(0, 140),
        bg: "crimson",
        postId: post.id,
        createdAt: Date.now()
      });
      R.save();
      R.toast("Added to your story");
      return true;
    }
    if (name === "album-step") {
      var root = document.querySelector('.album[data-post="' + id + '"]');
      if (!root) return true;
      var frames = root.querySelectorAll("[data-album]");
      var current = 0;
      for (var i = 0; i < frames.length; i++) if (frames[i].classList.contains("on")) current = i;
      var dir = parseInt(btn.getAttribute("data-dir") || "1", 10) || 1;
      var next = (current + dir + frames.length) % frames.length;
      for (var j = 0; j < frames.length; j++) frames[j].classList.toggle("on", j === next);
      var count = document.querySelector('[data-album-count="' + id + '"]');
      if (count) count.textContent = (next + 1) + " / " + frames.length;
      return true;
    }
    if (name === "show-history") {
      var item = R.postById(id);
      if (!item || !item.history || !item.history.length) { R.toast("No earlier version is saved."); return true; }
      var bits = item.history.map(function (rev) {
        return '<article class="card"><p class="meta">' + R.esc(R.ago(rev.at)) + "</p><p>" + R.linkify(rev.text || "") + "</p></article>";
      }).join("");
      R.openModal(R.modalWrap("Earlier versions", bits + '<p class="hint">These are versions saved when you edited the note on this device.</p>'));
      return true;
    }
    if (name === "follow-tag") {
      var tag = (btn.getAttribute("data-tag") || "").toLowerCase();
      if (!tag) return true;
      R.state.followedTags = R.state.followedTags || [];
      var at = R.state.followedTags.indexOf(tag);
      if (at >= 0) R.state.followedTags.splice(at, 1);
      else R.state.followedTags.push(tag);
      R.save();
      R.toast(at >= 0 ? "Tag removed" : "Tag followed on this device");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "save-search") {
      var q = btn.getAttribute("data-q") || "";
      if (!q) return true;
      R.state.savedSearches = R.state.savedSearches || [];
      if (R.state.savedSearches.indexOf(q) < 0) R.state.savedSearches.unshift(q);
      if (R.state.savedSearches.length > 12) R.state.savedSearches.length = 12;
      R.save();
      R.toast("Search saved on this device");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "drop-search") {
      R.state.savedSearches = (R.state.savedSearches || []).filter(function (item) { return item !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "follow-board") {
      var board = R.findBoard(id);
      if (!board) return true;
      R.state.followedBoards = R.state.followedBoards || [];
      var bAt = R.state.followedBoards.indexOf(id);
      if (bAt >= 0) R.state.followedBoards.splice(bAt, 1);
      else R.state.followedBoards.push(id);
      R.save();
      R.toast(bAt >= 0 ? "Board removed from your list" : "Board kept in your list");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "copy-board") {
      var copied = R.findBoard(id);
      if (!copied) return true;
      var lines = [copied.name];
      (R.state.pins || []).forEach(function (pin) {
        if (pin.boardId !== copied.id) return;
        if (pin.kind === "video") {
          var v = R.videoById(pin.refId);
          if (v) lines.push(v.title || v.caption || "Clip");
        } else {
          var note = R.postById(pin.refId);
          if (note) lines.push(String(note.text || "Note").slice(0, 80));
        }
      });
      R.copyText(lines.join("\n")).then(function () { R.toast("Board text copied"); });
      return true;
    }
    if (name === "pick-pin") {
      var picked = R.ui.picked || [];
      var pAt = picked.indexOf(id);
      if (pAt >= 0) picked.splice(pAt, 1);
      else picked.push(id);
      R.ui.picked = picked;
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "move-picked") {
      var ids = R.ui.picked || [];
      if (!ids.length) { R.toast("Select pins first."); return true; }
      var choices = (R.state.boards || []).map(function (b) {
        return '<option value="' + R.esc(b.id) + '">' + R.esc(b.name) + "</option>";
      }).join("");
      R.openModal(R.modalWrap("Move selected pins", '<form data-form="move-picked"><label>Board<select name="board">' + choices + '</select></label><button class="btn btn-primary" type="submit">Move ' + ids.length + "</button></form>"));
      return true;
    }
    if (name === "event-comments") {
      var ev = null;
      var events = R.state.events || [];
      for (var e = 0; e < events.length; e++) if (events[e].id === id) ev = events[e];
      if (!ev) return true;
      var entity = "event:" + ev.id;
      if (prev.action) {
        var fake = { action: "comments", btn: { getAttribute: function (key) { return key === "data-entity" ? entity : ""; } } };
        return prev.action(fake);
      }
      return null;
    }
    if (name === "ask-edit") {
      var asked = R.findGroup(id);
      if (!asked || asked.createdBy !== "me") return true;
      R.openModal(R.modalWrap("Join question", '<form data-form="group-ask"><input type="hidden" name="id" value="' + R.esc(asked.id) + '"><label>Question<textarea name="ask" maxlength="180">' + R.esc(asked.ask || "") + '</textarea></label><p class="hint">Leave this empty to join with one tap. The answer is saved in this browser.</p><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "resources-toggle") {
      R.ui.resourcesOnly = !R.ui.resourcesOnly;
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "clip-step") {
      var card = btn.closest && btn.closest(".vcard");
      if (!card && id) card = document.querySelector('.stage .vcard[data-video="' + id + '"]');
      var cards = document.querySelectorAll(".stage .vcard");
      var index = -1;
      for (var c = 0; c < cards.length; c++) if (cards[c] === card) index = c;
      var dir = parseInt(btn.getAttribute("data-dir") || "1", 10) || 1;
      var target = cards[index + dir];
      R.closeModal();
      if (target && target.scrollIntoView) target.scrollIntoView();
      return true;
    }
    if (name === "toggle-captions") {
      R.state.settings.captions = !R.state.settings.captions;
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "clear-history") {
      R.state.history = [];
      R.save();
      R.toast("Watch history cleared on this device");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "drop-history") {
      R.state.history = (R.state.history || []).filter(function (item) { return item.id !== id; });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "text-scale") {
      var scale = parseInt(btn.getAttribute("data-scale") || "100", 10);
      R.state.settings.textScale = scale === 115 || scale === 130 ? scale : 100;
      R.save();
      R.syncBodyClass();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "quiet-toasts") {
      R.state.settings.quietToasts = !R.state.settings.quietToasts;
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "slow-mode") {
      var sec = parseInt(btn.getAttribute("data-sec") || "0", 10);
      R.state.settings.slowSeconds = sec === 5 || sec === 15 ? sec : 0;
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "export-data") {
      var copy = JSON.parse(JSON.stringify(R.state));
      var blob = new Blob([JSON.stringify(copy, null, 2)], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "roses-this-browser.json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      R.toast("Download started");
      return true;
    }
    if (name === "cal-day") {
      R.ui.calDay = parseInt(btn.getAttribute("data-day") || "0", 10) || 0;
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "live-rename") {
      if (!R.live) { R.toast("You can rename a live while you are broadcasting."); return true; }
      R.openModal(R.modalWrap("Rename live", '<form data-form="live-title"><label>Title<input name="title" maxlength="80" value="' + R.esc(R.live.title || "") + '"></label><button class="btn btn-primary" type="submit">Save</button></form>'));
      return true;
    }
    if (name === "msg-rose") {
      var threadId = btn.getAttribute("data-thread");
      var thread = (R.state.messages || {})[threadId];
      if (!thread) return true;
      (thread.lines || []).forEach(function (line) {
        if (line.id === id) line.react = line.react === "rose" ? "" : "rose";
      });
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "msg-pin") {
      var pinThread = btn.getAttribute("data-thread");
      var box = (R.state.messages || {})[pinThread];
      if (!box) return true;
      box.pinned = box.pinned === id ? "" : id;
      R.save();
      R.fillView({ keepScroll: true });
      return true;
    }
    if (name === "open-transcript") {
      var transcript = null;
      (R.state.transcripts || []).forEach(function (item) { if (item.id === id) transcript = item; });
      if (!transcript) return true;
      var chat = (transcript.lines || []).map(function (line) {
        return '<p class="search-row"><strong>' + R.esc(line.name || "Creator") + "</strong><span>" + R.esc(line.text || "") + "</span></p>";
      }).join("");
      R.openModal(R.modalWrap(transcript.title || "Live chat", chat || '<p class="empty">No lines were saved.</p>'));
      return true;
    }
    return null;
  }

  function myForm(ctx) {
    if (!R || !ctx) return null;
    var kind = ctx.kind;
    var data = ctx.data || {};
    var form = ctx.form;
    if (kind === "album") return saveAlbum(form);
    if (kind === "adjust") return saveAdjust(form);
    if (kind === "story-poll") {
      var a = (data.a || "").trim();
      var b = (data.b || "").trim();
      if (!a || !b) { R.toast("Add two choices."); return true; }
      R.state.stories.unshift({
        id: R.uid("s"),
        authorId: "me",
        text: (data.text || "").trim().slice(0, 120),
        bg: "wine",
        poll: { options: [{ id: "a", text: a.slice(0, 40) }, { id: "b", text: b.slice(0, 40) }], votes: {} },
        createdAt: Date.now()
      });
      R.save();
      R.closeModal();
      R.toast("Story added");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "join-answer") {
      var group = R.findGroup(data.group);
      var answer = (data.answer || "").trim();
      if (!group || !answer) { R.toast("Write an answer."); return true; }
      var members = R.state.groupMembers[group.id] || [];
      if (members.indexOf("me") < 0) members.push("me");
      R.state.groupMembers[group.id] = members;
      R.state.groupAnswers = R.state.groupAnswers || {};
      R.state.groupAnswers[group.id] = answer.slice(0, 280);
      R.save();
      R.closeModal();
      R.toast("Joined. Your answer is saved here.");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "group-ask") {
      var owner = R.findGroup(data.id);
      if (!owner || owner.createdBy !== "me") return true;
      owner.ask = (data.ask || "").trim().slice(0, 180);
      R.save();
      R.closeModal();
      R.toast(owner.ask ? "Join question saved" : "Join question removed");
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "live-title") {
      var title = (data.title || "").trim().slice(0, 80);
      if (!title || !R.live) { R.toast("Add a title while you are live."); return true; }
      R.live.title = title;
      if (window.RosesLiveNet && window.RosesLiveNet.updateHost) window.RosesLiveNet.updateHost({ title: title });
      var who = document.getElementById("live-who");
      if (who) who.textContent = (R.getMe().name || "Creator") + (R.getMe().handle ? " · @" + R.getMe().handle : "");
      R.closeModal();
      R.toast("Title updated");
      R.paintRail();
      return true;
    }
    if (kind === "move-picked") {
      var boardId = data.board;
      if (!R.findBoard(boardId)) { R.toast("Choose a board."); return true; }
      var ids = R.ui.picked || [];
      var moved = 0;
      (R.state.pins || []).forEach(function (pin) {
        if (ids.indexOf(pin.id) < 0) return;
        pin.boardId = boardId;
        pin.sectionId = "";
        pin.order = Date.now();
        moved++;
      });
      R.ui.picked = [];
      R.save();
      R.closeModal();
      R.toast(moved + (moved === 1 ? " pin moved" : " pins moved"));
      R.fillView({ keepScroll: true });
      return true;
    }
    if (kind === "msg-find") {
      R.ui.msgQ = (data.q || "").trim().slice(0, 80);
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
      remindSoon();
      setInterval(remindSoon, 30000);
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
      if (ctx && ctx.action === "clip-more" && ctx.btn) {
        var row = document.querySelector("#modal-root .row");
        var id = ctx.btn.getAttribute("data-id") || "";
        if (row && id) {
          var on = R.state.settings.captions;
          row.insertAdjacentHTML("beforeend",
            '<button type="button" class="btn btn-quiet" data-action="clip-step" data-id="' + R.esc(id) + '" data-dir="-1">Previous</button>' +
            '<button type="button" class="btn btn-quiet" data-action="clip-step" data-id="' + R.esc(id) + '" data-dir="1">Next</button>' +
            '<button type="button" class="btn btn-quiet" data-action="toggle-captions">' + (on ? "Captions on" : "Captions") + "</button>");
        }
      }
      return result;
    },
    form: function (ctx) {
      var mine = myForm(ctx);
      if (mine === true) return true;
      return call("form", ctx);
    },
    decoratePost: function (ctx) {
      if (!ctx || !ctx.post) return null;
      var mode = ctx.data && ctx.data.replies;
      if (mode === "friends" || mode === "off" || mode === "all") ctx.post.replyMode = mode;
      return null;
    },
    postExtra: function (p) {
      var base = call("postExtra", p) || "";
      if (!p) return base;
      var extra = albumHTML(p) + linkCards(p);
      if (p.kind === "long") {
        var count = words(p.text);
        var mins = Math.max(1, Math.round(count / 200));
        extra += '<p class="meta">' + count + " words · about " + mins + (mins === 1 ? " min" : " min") + " to read</p>";
      }
      if (p.adjusted) extra += '<p class="meta">Brightness and contrast were saved into this photo.</p>';
      if (p.replyMode === "off") extra += '<p class="meta">Replies off</p>';
      if (p.replyMode === "friends") extra += '<p class="meta">Replies from friends</p>';
      if (p.resource) extra += '<p class="meta">Resource</p>';
      return extra + base;
    },
    postButtons: function (p) {
      var base = call("postButtons", p) || "";
      if (!p) return base;
      var more = "";
      if (p.authorId === "me" && p.history && p.history.length) more += '<button type="button" class="btn btn-quiet" data-action="show-history" data-id="' + R.esc(p.id) + '">History</button>';
      if (p.text) more += '<button type="button" class="btn btn-quiet" data-action="share-story" data-id="' + R.esc(p.id) + '">Add to story</button>';
      return base + more;
    },
    replyBox: function (p) {
      if (!p || canReply(p)) return null;
      return '<p class="hint">' + (p.replyMode === "off" ? "Replies are off on this note." : "Replies are limited to friends on this device.") + "</p>";
    },
    videoButtons: function (v) {
      var base = call("videoButtons", v) || "";
      if (!v) return base;
      var related = relatedClips(v.id).length > 1;
      return base + (related ? '<a class="rail-btn" href="#/family/' + R.esc(v.id) + '"><span>Related</span></a>' : "");
    },
    feedChrome: function () {
      var base = call("feedChrome") || "";
      var tagsOn = R && R.route().name === "feed" && R.route().a === "tags";
      return base + '<div class="row feed-tools"><button type="button" class="btn btn-quiet" data-action="album-open">Photo set</button><button type="button" class="btn btn-quiet" data-action="adjust-open">Adjust photo</button><button type="button" class="btn btn-quiet" data-action="story-poll">Story poll</button><a class="btn btn-quiet" href="#/feed/tags">Followed tags</a><a class="btn btn-quiet" href="#/insights">Insights</a><a class="btn btn-quiet" href="#/calendar">Calendar</a></div>' +
        (tagsOn ? '<p class="hint">This list is notes whose tags you follow on this device.</p>' : "");
    },
    findChrome: function (q) {
      var base = call("findChrome", q) || "";
      var saved = (R && R.state.savedSearches) || [];
      var bits = saved.map(function (item) {
        return '<span class="board-chip"><a href="#/find/' + encodeURIComponent(item) + '">' + R.esc(item) + '</a> <button type="button" data-action="drop-search" data-id="' + R.esc(item) + '" aria-label="Remove saved search">×</button></span>';
      }).join("");
      var save = q ? '<button type="button" class="btn btn-quiet" data-action="save-search" data-q="' + R.esc(q) + '">Save this search</button>' : "";
      return base + (save ? '<div class="row">' + save + "</div>" : "") + (bits ? '<div class="tag-row">' + bits + "</div>" : "");
    },
    tagTools: function (tag) {
      if (!R || !tag) return "";
      var on = (R.state.followedTags || []).indexOf(tag) >= 0;
      return '<button type="button" class="btn ' + (on ? "btn-quiet" : "btn-primary") + '" data-action="follow-tag" data-tag="' + R.esc(tag) + '">' + (on ? "Following tag" : "Follow tag") + "</button>";
    },
    profileTabLinks: function (person) {
      var base = call("profileTabLinks", person) || "";
      if (!person || person.id !== "me") return base;
      return base + '<a href="#/profile/likes">Likes</a><a href="#/profile/replies">Replies</a><a href="#/insights">Insights</a>';
    },
    profileHead: function (person) {
      var base = call("profileHead", person) || "";
      if (!person || person.id !== "me") return base;
      return base + '<p class="meta"><a href="#/insights">Insights</a> · <a href="#/calendar">Calendar</a> · <a href="#/feed/tags">Followed tags</a></p>';
    },
    profileBody: function (ctx) {
      var prior = call("profileBody", ctx);
      if (typeof prior === "string") return prior;
      if (!R || !ctx || ctx.person.id !== "me") return null;
      if (ctx.tab === "likes") {
        var bits = [];
        (R.state.videos || []).forEach(function (v) {
          if ((R.state.reactions["video:" + v.id] || {}).me) bits.push('<a class="search-row" href="#/v/' + R.esc(v.id) + '"><strong>' + R.esc(v.title || "Clip") + "</strong><span>Clip</span></a>");
        });
        (R.state.posts || []).forEach(function (p) {
          if (p.replyTo) return;
          if ((R.state.reactions["post:" + p.id] || {}).me) bits.push('<a class="search-row" href="#/p/' + R.esc(p.id) + '"><strong>' + R.esc(String(p.text || "Note").slice(0, 80)) + "</strong><span>Note</span></a>");
        });
        return bits.length ? bits.join("") : '<p class="empty">Notes and clips you react to show up here.</p>';
      }
      if (ctx.tab === "replies") {
        var replies = (R.state.posts || []).filter(function (p) { return p.authorId === "me" && p.replyTo; }).sort(R.byNewest);
        if (!replies.length) return '<p class="empty">Replies you write show up here.</p>';
        return replies.map(function (p) {
          var parent = R.postById(p.replyTo);
          return '<article class="card"><p>' + R.linkify(p.text || "") + '</p><p class="meta">' + (parent ? '<a href="#/p/' + R.esc(parent.id) + '">On a note</a> · ' : "") + R.esc(R.ago(p.createdAt)) + "</p></article>";
        }).join("");
      }
      return null;
    },
    keepPost: function (p) {
      if (R && R.route().name === "feed" && R.route().a === "tags") {
        var followed = R.state.followedTags || [];
        var tags = (p && p.tags) || [];
        var hit = false;
        for (var i = 0; i < tags.length; i++) if (followed.indexOf(tags[i]) >= 0) hit = true;
        if (!hit) return false;
      }
      var prior = call("keepPost", p);
      if (prior === false) return false;
      return true;
    },
    keepGroupPost: function (ctx) {
      if (R && R.ui.resourcesOnly && ctx && ctx.post && !ctx.post.resource) return false;
      var prior = call("keepGroupPost", ctx);
      if (prior === false) return false;
      return true;
    },
    groupTop: function (g) {
      var base = call("groupTop", g) || "";
      if (!g) return base;
      var ask = g.createdBy === "me" ? '<button type="button" class="btn btn-quiet" data-action="ask-edit" data-id="' + R.esc(g.id) + '">' + (g.ask ? "Edit join question" : "Add a join question") + "</button>" : "";
      var answer = (R.state.groupAnswers || {})[g.id];
      return base + '<div class="row"><a class="btn btn-quiet" href="#/gallery/' + R.esc(g.id) + '">Media</a><button type="button" class="btn btn-quiet" data-action="resources-toggle">' + (R.ui.resourcesOnly ? "All posts" : "Resources") + "</button>" + ask + '<a class="btn btn-quiet" href="#/calendar">Calendar</a></div>' +
        (g.ask ? '<p class="hint">Join question: ' + R.esc(g.ask) + "</p>" : "") +
        (answer ? '<p class="meta">Your answer is saved in this browser.</p>' : "");
    },
    boardChrome: function (board) {
      var base = call("boardChrome", board) || "";
      if (!R) return base;
      if (!board) {
        var bits = (R.state.followedBoards || []).map(function (id) {
          var item = R.findBoard(id);
          return item ? '<a class="board-chip" href="#/boards/' + R.esc(item.id) + '"><strong>' + R.esc(item.name) + "</strong><span class=\"meta\">In your list</span></a>" : "";
        }).join("");
        return base + (bits ? "<h3>Your board list</h3><div class=\"board-row\">" + bits + "</div>" : "");
      }
      var on = (R.state.followedBoards || []).indexOf(board.id) >= 0;
      var picked = (R.ui.picked || []).length;
      return base + '<div class="row"><button type="button" class="btn btn-quiet" data-action="follow-board" data-id="' + R.esc(board.id) + '">' + (on ? "In your list" : "Keep in your list") + '</button><button type="button" class="btn btn-quiet" data-action="copy-board" data-id="' + R.esc(board.id) + '">Copy text</button>' +
        (picked ? '<button type="button" class="btn btn-primary" data-action="move-picked">Move ' + picked + " selected</button>" : "") + "</div>";
    },
    pinTools: function (entry) {
      var base = call("pinTools", entry) || "";
      if (!entry || !entry.pinId) return base;
      var on = (R.ui.picked || []).indexOf(entry.pinId) >= 0;
      return base + '<label class="pin-pick"><input type="checkbox" data-action="pick-pin" data-id="' + R.esc(entry.pinId) + '"' + (on ? " checked" : "") + "> Select</label>";
    },
    eventExtra: function (ev) {
      if (!ev) return "";
      var n = (R.state.comments["event:" + ev.id] || []).length;
      return '<button type="button" class="btn btn-quiet" data-action="event-comments" data-id="' + R.esc(ev.id) + '">Comments' + (n ? " " + n : "") + "</button>";
    },
    storyChrome: function (story) {
      var base = call("storyChrome", story) || "";
      if (!story) return base;
      var link = story.postId ? '<p><a href="#/p/' + R.esc(story.postId) + '">Open the note</a></p>' : "";
      return base + pollStoryHTML(story) + link;
    },
    liveTools: function () {
      var base = call("liveTools") || "";
      if (!R || !R.live) return base;
      return base + '<button type="button" class="btn btn-quiet" data-action="live-rename" style="color:white;border-color:rgba(255,255,255,.4)">Rename</button>';
    },
    liveEnded: function (info) {
      if (R && info) {
        R.state.transcripts = R.state.transcripts || [];
        R.state.transcripts.unshift({
          id: R.uid("tr"),
          title: info.title || "Live",
          at: Date.now(),
          lines: info.lines || []
        });
        if (R.state.transcripts.length > 20) R.state.transcripts.length = 20;
        R.save();
      }
      return call("liveEnded", info);
    },
    allowSend: function () {
      if (!R) return true;
      var secs = R.state.settings.slowSeconds || 0;
      if (!secs) return true;
      var now = Date.now();
      if (R.ui.slowAt && now - R.ui.slowAt < secs * 1000) {
        var wait = Math.ceil((secs * 1000 - (now - R.ui.slowAt)) / 1000);
        R.toast("Slow mode is on. Wait " + wait + "s.");
        return false;
      }
      R.ui.slowAt = now;
      return true;
    },
    libraryExtra: function () {
      var base = call("libraryExtra") || "";
      var transcripts = (R.state.transcripts || []).map(function (item) {
        return '<button type="button" class="search-row" data-action="open-transcript" data-id="' + R.esc(item.id) + '"><strong>' + R.esc(item.title || "Live") + "</strong><span>" + (item.lines || []).length + " lines · " + R.esc(R.ago(item.at)) + "</span></button>";
      }).join("");
      return base + '<div class="row"><button type="button" class="btn btn-quiet" data-action="clear-history">Clear watch history</button><a class="btn btn-quiet" href="#/insights">Insights</a></div>' +
        (transcripts ? "<h3>Live chats saved here</h3>" + transcripts : "");
    },
    nowExtra: function () {
      var base = call("nowExtra") || "";
      return base + '<a class="now-card" href="#/calendar"><strong>Calendar</strong><span>Events saved here</span></a><a class="now-card" href="#/insights"><strong>Insights</strong><span>Counts from this device</span></a>';
    },
    key: function (e) {
      return call("key", e);
    },
    feedLike: function (route) { return call("feedLike", route); },
    badgeCount: function () { return call("badgeCount"); },
    topbar: function () { return call("topbar"); },
    profileActions: function (person) { return call("profileActions", person); },
    shareExtra: function (ctx) { return call("shareExtra", ctx); },
    allowChat: function (item) { return call("allowChat", item); },
    onChat: function (item) { return call("onChat", item); },
    paintLivePin: function () { return call("paintLivePin"); },
    keepPin: function (ctx) { return call("keepPin", ctx); }
  };
})();
