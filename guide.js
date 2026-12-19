/* About and how to use Roses. The guide is part of the app and does not invent counts or payouts. */
(function (root) {
  "use strict";

  var prev = root.RosesExpand || {};
  var R = null;

  function call(name, arg) {
    if (!prev || typeof prev[name] !== "function") return null;
    try { return prev[name](arg); }
    catch (err) {
      if (root.console && console.error) console.error(err);
      return null;
    }
  }

  var SECTIONS = [
    { id: "about", title: "What Roses is" },
    { id: "money", title: "How to Make Money on Roses" },
    { id: "notes", title: "Notes and feed" },
    { id: "stories", title: "Stories and photos" },
    { id: "boards", title: "Boards" },
    { id: "groups", title: "Groups and events" },
    { id: "clips", title: "Clips" },
    { id: "live", title: "Live streaming" },
    { id: "now", title: "Now and Studio" },
    { id: "saving", title: "Saving and privacy" },
    { id: "tips", title: "Phone and desktop" },
    { id: "faq", title: "Questions" }
  ];

  function openBtn(href, label) {
    return '<a class="btn btn-quiet" href="' + href + '">' + label + "</a>";
  }
  function steps(items) {
    return "<ol class=\"guide-steps\">" + items.map(function (item) { return "<li>" + item + "</li>"; }).join("") + "</ol>";
  }
  function section(id, title, body) {
    return '<section class="guide-section card" id="guide-' + id + '" data-guide="' + id + '"><h3>' + title + "</h3>" + body + "</section>";
  }

  function aboutBody() {
    return "<p>Roses is a social app with six parts: notes, photos and stories, boards, groups and events, short vertical clips, and live streaming. Now and Studio sit beside those parts so you can see what is happening and keep tools on this device.</p>" +
      "<ul>" +
      "<li><strong>Notes</strong> are short posts, like a text feed. You can reply, thread, poll, and save them.</li>" +
      "<li><strong>Photos, videos, and stories</strong> are pictures and short stories. A story stays in the row for a day unless you keep it.</li>" +
      "<li><strong>Boards</strong> are walls of pins. A pin points at a clip, a photo, or a note you want to keep.</li>" +
      "<li><strong>Groups and events</strong> are places to post with other people stored in this browser, and to keep a time, tasks, and a roll.</li>" +
      "<li><strong>Clips</strong> are short vertical videos on Home. For You, Following, and LIVE are the three tabs.</li>" +
      "<li><strong>Live</strong> is a room you start with Go Live. Other people can open the LIVE tab and watch if their network can receive the picture.</li>" +
      "</ul>" +
      "<p>There is no Roses account and no login. Your profile starts as Creator, @creator. You can change the name and handle in Edit profile.</p>" +
      '<div class="row">' + openBtn("#/home", "Open clips") + openBtn("#/feed", "Open notes") + openBtn("#/boards", "Open boards") + openBtn("#/groups", "Open groups") + openBtn("#/home/live", "Open LIVE") + "</div>";
  }

  function moneyBody() {
    return "<p>Roses does not pay creators, run ads, or keep a balance. There is no creator fund, no ad-revenue pool, and no payout screen. The way money moves is a direct payment from one person to another, in a service that person already uses.</p>" +
      "<h4>Direct support</h4>" +
      "<p>A creator can add an X Money @handle, a PayPal.me name, a Venmo username, a Chime $Cashtag, and a short note. Those are saved on the profile in this browser. When at least one is set, Donate / Support can appear on that profile, on their clips, and in their live room.</p>" +
      "<p>The window is titled Donate / Support. X Money is labeled Pay / Tip via X Money. Copy @handle copies the handle. Open X Money goes to https://x.com/i/money. PayPal, Venmo, and Chime open paypal.me, venmo.com, or chime.com. The payment happens in that service. Roses does not collect a card number, password, or passkey, and it does not take a share, because it never receives the payment.</p>" +
      "<h4>How to add your handles</h4>" +
      steps([
        "Open Profile, then Edit profile.",
        "Fill in any of X Money, PayPal, Venmo, or Chime, and an optional note about what the support is for.",
        "Save the profile. On the website, Donate / Support can then show on your profile, clips, and live room.",
        "In the iOS app, turn on Show external support links in Edit profile. That switch starts off, so the links stay hidden until you turn it on. App Store rules may still require an Apple entitlement before a build ships with the links visible."
      ]) +
      "<p>There are no in-app purchases from Apple or Google. Roses does not sell a subscription inside the app.</p>" +
      "<h4>How creators use the rest of Roses</h4>" +
      "<p>Clips, notes, stories, boards, groups, and live rooms are how people find the work. You can describe a product, a service, an event, or a commission in your own words. Roses does not run a shop, take an order, or charge a fee on that work. A viewer who wants to pay you uses the support links on your profile, or a link you wrote yourself.</p>" +
      "<p>The sidebar Support / Donate control uses public links published with this copy of the site when any are set in <code>support.js</code>. In this copy those links are empty, so the control uses the support links on your own profile. If you have not added any, it tells you to add them in Edit profile.</p>" +
      "<h4>Offers, splits, and a ledger</h4>" +
      "<p>Monetization is a set of pages for the handles, offers, royalty splits, and earnings you type yourself. Every total starts at $0.00. Roses does not hold funds or take a platform cut. A payment happens in X Money, PayPal, Venmo, or Chime. The ledger and the split sheets stay in this browser on this device. They are not a balance Roses can pay out.</p>" +
      steps([
        "Payouts shows the same X Money, PayPal, Venmo, and Chime handles as Edit profile. Saving them here updates that profile.",
        "Offers stores a title, a price, a category, and the methods you accept. You can copy the offer, add it as a note, or send it into a live room that is already open.",
        "A split sheet lists collaborators and percentages. The calculator pays out an amount only when the shares add up to 100%.",
        "The ledger records an amount you actually received, with a date, a source, and a category. Summaries cover 7 days, 30 days, and all time. You can set a goal and download CSV or JSON."
      ]) +
      '<div class="row">' + openBtn("#/money", "Open Monetization") + openBtn("#/payouts", "Payouts") + openBtn("#/offers", "Offers") + openBtn("#/splits", "Royalty splits") + openBtn("#/ledger", "Earnings ledger") + openBtn("#/profile/edit", "Edit profile") + "</div>";
  }

  function notesBody() {
    return steps([
      "Open Feed. Write a note in the composer and press Post. A short note stays under 500 characters unless you mark Long note.",
      "Use Photo or video to attach one file. Photo set holds up to six files from this device.",
      "Reply under a note. The note's author can limit replies to friends saved here, or turn replies off.",
      "On a note you wrote, Thread adds another note to the same thread. Studio, then Thread drafts, lets you write the parts first and post them together.",
      "Poll, on the feed, posts a question with choices. Votes are only the ones cast in this browser.",
      "All notes, With media, and Text only filter the feed. Following shows notes from people you follow. Friends shows notes marked Friends.",
      "Save draft keeps the composer text. Labeled drafts are named drafts you can put back later. Both stay on this device.",
      "Save bookmarks a note. Read later, on Tools, keeps a note on a list until you remove it.",
      "Phrases, in Studio, hide notes and clips whose text contains a phrase you add. Muted words in Settings do the same for a word. Nothing is deleted."
    ]) +
      '<div class="row">' + openBtn("#/feed", "Open Feed") + openBtn("#/threads", "Thread drafts") + openBtn("#/labels", "Labeled drafts") + openBtn("#/read", "Read later") + openBtn("#/phrases", "Phrases") + openBtn("#/settings", "Settings") + "</div>";
  }

  function storiesBody() {
    return steps([
      "On Feed, the story row is at the top. Your story opens the story composer. Add words, a color, and optionally a photo or video.",
      "A story stays in the row for a day. Keep saves it as a highlight. Highlight folders group stories you kept.",
      "Story drafts wait until you add them. Story queue can reorder those drafts and schedule one to be added while this tab stays open.",
      "Story albums list stories you already have. Deleting an album does not delete the story.",
      "Close friends is a label on this device. A story marked Close friends stays out of the main row until that filter is on.",
      "Photo set posts up to six photos or videos. Adjust photo saves brightness and contrast into the photo on this device.",
      "Photo notes, in Studio, lists notes that already have a photo or video."
    ]) +
      '<div class="row">' + openBtn("#/feed", "Open Feed") + openBtn("#/drafts", "Story drafts") + openBtn("#/storyqueue", "Story queue") + openBtn("#/highlights", "Highlights") + openBtn("#/storyalbums", "Story albums") + openBtn("#/photos", "Photo notes") + "</div>";
  }

  function boardsBody() {
    return steps([
      "Open Boards and create a board with a name.",
      "On a clip or a note, Pin to a board. You can add a short note about why you kept it.",
      "On a board, a checklist can be checked off. Pin notes stay with the pin. Sections can be renamed and moved.",
      "Mark on a pin cycles Want, Have, and no mark. Those marks stay on this device. They do not order anything.",
      "Compare boards shows pins that are only on the first board, only on the second, or on both. A pin matches when it points at the same clip or note.",
      "Board tools, on an open board, leads to pin order, tags, and marks."
    ]) +
      '<div class="row">' + openBtn("#/boards", "Open Boards") + openBtn("#/ideas", "Ideas") + openBtn("#/compare", "Compare boards") + openBtn("#/pinmarks", "Pin marks") + openBtn("#/boardtags", "Board tags") + "</div>";
  }

  function groupsBody() {
    return steps([
      "Open Groups. Join a group, or create one. Post inside a group after you join. An announcement is a group note marked Announcement.",
      "Group files are text you write for that group. They are not posts.",
      "Events can be created from Groups, then Events. Going and Interested are your RSVP in this browser.",
      "Event tasks and an agenda live with the event. A reminder can be set for 5, 10, or 60 minutes, and it only fires while Roses is open.",
      "Minutes are notes you type for a group. They are not posted to the group.",
      "Roll, on an event, checks off members stored for that group, or friends stored here if the event has no group. Checking a name does not notify them.",
      "Attendance reads those rolls."
    ]) +
      '<div class="row">' + openBtn("#/groups", "Open Groups") + openBtn("#/groups/events", "Events") + openBtn("#/files", "Group files") + openBtn("#/prep", "Event tasks") + openBtn("#/agenda", "Agendas") + openBtn("#/attendance", "Attendance") + "</div>";
  }

  function clipsBody() {
    return steps([
      "Home plays clips. For You puts unfinished clips first. Following shows people you follow. LIVE lists public rooms.",
      "Play, pause, mute, and scrub are on the clip. The speed button cycles 1×, 1.5×, and 2×.",
      "Post, on a wide screen, or Post a video in More, adds a clip drawn in the page or a photo or video from this device.",
      "Clip drafts, in Studio, save a title and caption, then post a drawn clip. A file from the device is still posted from Home.",
      "More on a clip opens Watch later, Bookmark, Playlist, Full screen, and the rest of the clip tools.",
      "Set A and Set B loop that stretch. Sleep 15 min pauses later. A transcript line you type can jump the clip to that point.",
      "Rate saves a score from 1 to 5 on this device. Duet plays your side beside the original. Stitch plays their ending, then yours."
    ]) +
      '<div class="row">' + openBtn("#/home", "Open clips") + openBtn("#/clipdrafts", "Clip drafts") + openBtn("#/ratings", "Ratings") + openBtn("#/pairs", "Duets and stitches") + openBtn("#/queue", "Watch later") + "</div>";
  }

  function liveBody() {
    return steps([
      "Go Live asks for the camera and microphone in that same tap. If you decline, or none is available, Roses Live Studio starts and the camera stays off.",
      "The room is listed on LIVE and in Now. Other people can open it, chat, and send a heart or fire. A room accepts up to 5 viewers for the picture. Some networks can chat without receiving the picture.",
      "Names in a room are display names from that browser. They are not verified accounts.",
      "Preflight is a list of checks you add before you go live. Roses does not know whether the camera is ready until you start.",
      "Show clock runs segments you add, in this tab. It is not a timer viewers see.",
      "A scene and a lower third show on your own live screen. They are not sent to the room.",
      "Saved lines stay on this device until you send one into a room that is already open. If no room is open, the line is not sent.",
      "When you end the live, the length, roses, chat lines, and viewer peak from that room are kept in Settings."
    ]) +
      '<div class="row">' + openBtn("#/home/live", "Open LIVE") + openBtn("#/preflight", "Preflight") + openBtn("#/show", "Show clock") + openBtn("#/scenes", "Scenes") + openBtn("#/lines", "Saved lines") + openBtn("#/status", "Status and lower third") + "</div>";
  }

  function nowBody() {
    return steps([
      "Now is the column on a wide screen. On a phone, open More, then Now. It lists public lives, the next event, and shortcuts.",
      "Studio holds drafts, phrases, board tools, group tools, clip tools, and live tools. Those lists stay on this device.",
      "This week counts notes, replies, clips, stories, pins, events, ended lives, and saved messages from the last seven days. The numbers are only what this browser stored.",
      "Studio file downloads those Studio lists. Importing adds items that are not already here. It does not post them, and it does not replace your notes or clips.",
      "Settings, then Import, can replace this browser's saved Roses data with a file you choose. That is a full replace, not the Studio file."
    ]) +
      '<div class="row">' + openBtn("#/studio", "Open Studio") + openBtn("#/review", "This week") + openBtn("#/slice", "Studio file") + openBtn("#/import", "Import") + openBtn("#/settings", "Settings") + "</div>";
  }

  function savingBody() {
    return "<p>Notes, profiles, follows, friends, groups, events, pages, boards, reactions, comments, bookmarks, playlists, messages, drafts, and Studio lists stay in this browser on this device. Photos and videos you add stay in this browser too. Counts are the items stored here. Nothing is added to make a number look larger.</p>" +
      "<p>Messages stay in this browser. They are not delivered to another device. A scheduled note, a reminder, and a scheduled story happen only while Roses is open in this tab.</p>" +
      "<p>A public live is the exception. The room list, chat, and the signals that connect the picture leave the device. The picture and microphone audio go from the broadcaster's browser to each viewer. GitHub Pages does not receive the camera or the chat. The privacy page has the broker and network details.</p>" +
      "<p>Clearing this browser's site data removes what Roses stored here. A Studio file or an export you downloaded stays wherever you saved that file.</p>" +
      '<div class="row"><a class="btn btn-quiet" href="./privacy.html">Privacy</a>' + openBtn("#/library", "Library") + "</div>";
  }

  function tipsBody() {
    return "<h4>Phone</h4>" +
      "<p>The top bar stays one row: For You, Following, and LIVE on Home, then search, More, and Go Live. More holds Explore, Inbox, Studio, How to use, Now, and Privacy. The bottom tabs open Home, Feed, Boards, Groups, People, and Profile.</p>" +
      "<h4>Desktop</h4>" +
      "<p>The sidebar opens the same six areas. Under it, How to use, Studio, Library, Settings, and Privacy are quiet links. Now stays in the right column. Search is in the top bar.</p>" +
      "<h4>First hour</h4>" +
      steps([
        "Watch a clip on Home, then open Feed and read the welcome note.",
        "Write a note, or post a clip, so the item is stored in this browser.",
        "Create a board and pin that note or clip.",
        "Open Studio and skim the tools you actually want. You do not need all of them.",
        "If you want to go live, read the Live section first, then use Go Live."
      ]);
  }

  function faqBody() {
    var items = [
      ["Do I need an account?", "No. Roses does not ask you to log in. The profile in this browser is the one you edit."],
      ["Where do my notes go?", "They stay in this browser on this device. Another phone does not receive them."],
      ["Why can I chat in a live but not see the picture?", "The picture is a direct connection between the two browsers. Some networks block that. Chat can still arrive. A room accepts up to 5 viewers for the picture."],
      ["Does Roses take a cut of a tip?", "No. The payment happens in X, PayPal, Venmo, or Chime. Roses does not hold funds or show a balance."],
      ["Why is Donate / Support missing in the iOS app?", "External support links start hidden there. Turn on Show external support links in Edit profile. The website can show the links when a profile has a handle."],
      ["Will a reminder arrive if I close the tab?", "No. Reminders, scheduled notes, and scheduled stories run only while Roses is open."],
      ["What does a Studio file contain?", "Studio lists such as drafts, phrases, roles, and the show clock. It does not replace your notes, clips, or messages when you import it."]
    ];
    return items.map(function (item) {
      return "<details class=\"guide-faq\"><summary>" + item[0] + "</summary><p>" + item[1] + "</p></details>";
    }).join("");
  }

  function bodies() {
    return {
      about: aboutBody(),
      money: moneyBody(),
      notes: notesBody(),
      stories: storiesBody(),
      boards: boardsBody(),
      groups: groupsBody(),
      clips: clipsBody(),
      live: liveBody(),
      now: nowBody(),
      saving: savingBody(),
      tips: tipsBody(),
      faq: faqBody()
    };
  }

  function plain(html) {
    return String(html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").toLowerCase();
  }

  function guideHTML() {
    var q = (R && R.ui && R.ui.guideQ) || "";
    var needle = String(q).trim().toLowerCase();
    var copy = bodies();
    var jumps = SECTIONS.map(function (item) {
      return '<a class="board-chip" href="#/guide/' + item.id + '"><strong>' + item.title + "</strong></a>";
    }).join("");
    var shown = 0;
    var blocks = SECTIONS.map(function (item) {
      var html = section(item.id, item.title, copy[item.id]);
      if (needle && plain(item.title + " " + copy[item.id]).indexOf(needle) < 0) return "";
      shown++;
      return html;
    }).join("");
    var want = R && R.route ? R.route().a : "";
    if (want && typeof document !== "undefined") {
      setTimeout(function () {
        var el = document.getElementById("guide-" + want);
        if (el && el.scrollIntoView) el.scrollIntoView({ block: "start" });
      }, 0);
    }
    return '<div class="page-wrap guide-page"><h2 class="section-label">About &amp; How to Use Roses</h2>' +
      '<p class="hint">What Roses is, how each part works, and how saving, live rooms, and direct support actually work. Search hides sections that do not match.</p>' +
      '<form class="row" data-form="guide-find"><input name="q" value="' + (R ? R.esc(q) : "") + '" maxlength="60" aria-label="Search this guide" placeholder="Search this guide"><button class="btn btn-primary" type="submit">Search</button>' +
      (needle ? '<button type="button" class="btn btn-quiet" data-action="guide-clear">Clear</button>' : "") +
      "</form>" +
      '<nav class="studio-grid guide-jump" aria-label="Guide sections">' + jumps + "</nav>" +
      (shown ? blocks : '<p class="empty">No section matches that search.</p>') +
      "</div>";
  }

  function ensureGuideLink() {
    if (typeof document === "undefined" || !document.querySelector) return;
    var foot = document.querySelector(".side-foot");
    if (!foot || foot.querySelector('a[href="#/guide"]')) return;
    var link = document.createElement("a");
    link.className = "quiet-link";
    link.href = "#/guide";
    link.setAttribute("data-guide-link", "1");
    link.textContent = "How to use";
    var privacy = foot.querySelector('a[href="./privacy.html"]');
    if (privacy && privacy.parentNode === foot) foot.insertBefore(link, privacy);
    else foot.appendChild(link);
  }

  root.RosesGuide = {
    sections: SECTIONS,
    html: guideHTML,
    plain: plain
  };

  root.RosesExpand = {
    attach: function (api) {
      if (prev.attach) prev.attach(api);
      R = api;
    },
    afterBoot: function () {
      if (prev.afterBoot) prev.afterBoot();
      ensureGuideLink();
    },
    view: function (route) {
      if (route && route.name === "guide") return guideHTML();
      return call("view", route);
    },
    action: function (ctx) {
      if (ctx && ctx.action === "guide-clear" && R) {
        R.ui.guideQ = "";
        R.fillView({ keepScroll: false });
        return true;
      }
      return call("action", ctx);
    },
    form: function (ctx) {
      if (ctx && ctx.kind === "guide-find" && R) {
        R.ui.guideQ = String((ctx.data && ctx.data.q) || "").trim().slice(0, 60);
        R.fillView({ keepScroll: false });
        return true;
      }
      return call("form", ctx);
    },
    postExtra: function (p) { return call("postExtra", p); },
    postButtons: function (p) { return call("postButtons", p); },
    hideThread: function (p) { return call("hideThread", p); },
    videoButtons: function (v) { return call("videoButtons", v); },
    feedChrome: function () { return call("feedChrome"); },
    libraryExtra: function () {
      var base = call("libraryExtra") || "";
      return base + '<p class="meta"><a href="#/guide">How to use Roses</a></p>';
    },
    nowExtra: function () {
      var base = call("nowExtra") || "";
      return base + '<a class="now-card" href="#/guide"><strong>How to use Roses</strong><span>What each part does, and how support works</span></a>';
    },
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
    keepPost: function (p) { return call("keepPost", p); },
    keepVideo: function (v) { return call("keepVideo", v); },
    allowSend: function () { return call("allowSend"); },
    allowChat: function (item) { return call("allowChat", item); },
    onChat: function (item) { return call("onChat", item); },
    paintLivePin: function () { return call("paintLivePin"); },
    key: function (e) { return call("key", e); },
    feedLike: function (route) { return call("feedLike", route); },
    badgeCount: function () { return call("badgeCount"); },
    topbar: function () { return call("topbar"); },
    shareExtra: function (ctx) { return call("shareExtra", ctx); },
    quietNow: function () { return call("quietNow"); },
    pageTitle: function (route) {
      if (route && route.name === "guide") return "How to use";
      return call("pageTitle", route);
    },
    navFor: function (route) {
      if (route && route.name === "guide") return "profile";
      return call("navFor", route);
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
