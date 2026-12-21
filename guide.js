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
    { id: "about", title: "What Roses is", group: "start" },
    { id: "start", title: "Quick start", group: "start" },
    { id: "notes", title: "Feed and notes", group: "sections" },
    { id: "stories", title: "Stories and photos", group: "sections" },
    { id: "boards", title: "Boards", group: "sections" },
    { id: "groups", title: "Groups and events", group: "sections" },
    { id: "people", title: "Pages, friends, and profile", group: "sections" },
    { id: "clips", title: "Clips", group: "sections" },
    { id: "live", title: "Live streaming and public rooms", group: "live" },
    { id: "studio", title: "Studio", group: "studio" },
    { id: "now", title: "Now", group: "studio" },
    { id: "money", title: "How to Make Money on Roses", group: "money" },
    { id: "saving", title: "Storage, privacy, and backups", group: "saving" },
    { id: "tips", title: "Phone and desktop", group: "help" },
    { id: "faq", title: "Questions", group: "help" }
  ];

  var FILTERS = [
    { id: "", title: "All" },
    { id: "start", title: "About and start" },
    { id: "sections", title: "Sections" },
    { id: "live", title: "Live" },
    { id: "studio", title: "Studio" },
    { id: "money", title: "Money" },
    { id: "saving", title: "Storage" },
    { id: "help", title: "Tips and questions" }
  ];

  function openBtn(href, label) {
    return '<a class="btn btn-quiet" href="' + href + '">' + label + "</a>";
  }
  function steps(items) {
    return "<ol class=\"guide-steps\">" + items.map(function (item) { return "<li>" + item + "</li>"; }).join("") + "</ol>";
  }
  function bullets(items) {
    return "<ul>" + items.map(function (item) { return "<li>" + item + "</li>"; }).join("") + "</ul>";
  }
  function section(id, title, body, open) {
    return '<details class="guide-section card" id="guide-' + id + '" data-guide="' + id + '"' + (open ? " open" : "") + "><summary><h3>" + title + "</h3></summary>" + body + "</details>";
  }

  function aboutBody() {
    return "<p>Roses is a social, short-form video, and live-streaming app. It has six parts you can open from the sidebar on a wide screen, or from the bottom tabs on a phone: Home for clips, Feed for notes and stories, Boards, Groups, People, and Profile. Studio and Monetization sit beside those parts so you can plan work and keep payout handles on this device.</p>" +
      bullets([
        "<strong>Notes</strong> are short posts on Feed. You can reply, thread, poll, schedule, attach a photo or video, and save a draft.",
        "<strong>Photos, videos, and stories</strong> sit in the story row at the top of Feed. A story stays in that row for a day unless you keep it as a highlight.",
        "<strong>Boards</strong> are walls of pins. A pin points at a clip, a photo, or a note you want to keep.",
        "<strong>Groups and events</strong> are places to post with people stored in this browser, and to keep a time, tasks, an agenda, and a roll.",
        "<strong>Clips</strong> are short vertical videos on Home. For You, Following, and LIVE are the three tabs.",
        "<strong>Live</strong> is a public room you start with Go Live. Other people can open the LIVE tab, watch if their network can receive the picture, chat, and send a heart or fire."
      ]) +
      "<p>Studio holds drafts, reminders, phrases, board tools, group tools, clip tools, live tools, a seven-day review, and a Studio file for those lists. Monetization holds payout handles, offers, royalty split sheets, and an earnings ledger you type yourself. Every ledger total starts at $0.00.</p>" +
      "<p>There is no Roses account and no login. You do not need an email or password. Your profile starts as Creator, @creator. On this device you can pick a @username in Profile and change it every 20 days if you want a new one. Change the display name, bio, and support links in Edit profile. Counts on screen are the items this browser stored. Nothing is added to make a number look larger.</p>" +
      '<div class="row">' + openBtn("#/home", "Open clips") + openBtn("#/feed", "Open notes") + openBtn("#/boards", "Open boards") + openBtn("#/groups", "Open groups") + openBtn("#/people", "Open people") + openBtn("#/home/live", "Open LIVE") + openBtn("#/studio", "Open Studio") + openBtn("#/money", "Open Monetization") + "</div>";
  }

  function startBody() {
    return "<p>Use this walkthrough the first time you open Roses on an iPhone or a desktop browser. Each step stores the result in this browser on this device.</p>" +
      "<h4>On a phone</h4>" +
      "<p>The bottom tabs open Home, Feed, Boards, Groups, People, and Profile. The top bar keeps For You, Following, and LIVE on Home, then search, How it works, More, and Go Live. More holds Explore, Inbox, Studio, How to use, Monetization, Now, and Privacy.</p>" +
      "<h4>On a desktop</h4>" +
      "<p>The sidebar opens the same six areas. Under it, How to use, Studio, Monetization, Library, Settings, and Privacy are quiet links. Now stays in the right column. Search is in the top bar. Post appears on Home.</p>" +
      "<h4>First session</h4>" +
      steps([
        "Open Profile. Claim a @username if you have not picked one yet. You can change that username every 20 days. Then open Edit profile if you want a different display name. Save the profile. The name in a live room is this display name, and the room also shows your @username.",
        "Open Feed. Write a short note in the box that says What's happening? and press Post. A short note stays under 500 characters unless you mark Long note.",
        "On Feed, tap Your story. Add words, pick a color, and optionally add a photo or video. Press Add story. The story stays in the row for a day.",
        "Open Boards and press New board. Name the board. Then open a note or a clip, press Share, then Pin to a board.",
        "Open Groups. Press Join on a group that is already listed, or press New group and create one. After you join, write a note in that group and press Post.",
        "Open Home. On a wide screen press Post. On a phone open More, then Post a video. Choose a built-in clip, or add a photo or video from this device, write a caption, and press Post to videos.",
        "If you want to go live, read the Live section, then press Go Live. Allow the camera and microphone if the browser asks. If you decline, Roses Live Studio starts and the camera stays off. Press Start room.",
        "Open How it works again whenever you need a section. Search this guide, or tap a filter, to hide the rest."
      ]) +
      '<div class="row">' + openBtn("#/profile/edit", "Edit profile") + openBtn("#/feed", "Open Feed") + openBtn("#/boards", "Open Boards") + openBtn("#/groups", "Open Groups") + openBtn("#/home", "Open clips") + openBtn("#/home/live", "Open LIVE") + "</div>";
  }

  function notesBody() {
    return "<p>Feed is the notes tab. The composer sits under the story row. Notes you write stay in this browser. They are not delivered to another phone.</p>" +
      "<h4>Write and post</h4>" +
      steps([
        "Open Feed. Write a note in the composer and press Post. A short note stays under 500 characters unless you mark Long note. The box accepts up to 4000 characters.",
        "Use Photo or video to attach one file. Alt text is optional and stays with the note.",
        "Photo set, under the composer, holds up to six photos or videos from this device.",
        "Mark Friends to keep the note on the Friends tab. Replies can be Anyone, Friends, or Off.",
        "Save draft keeps the composer text. Labeled drafts are named drafts you can put back later. Both stay on this device.",
        "Schedule, on the feed tools, posts a note at a time you pick, and only while Roses is open in this tab."
      ]) +
      "<h4>Read, reply, and keep</h4>" +
      steps([
        "Reply under a note. The note's author can limit replies to friends saved here, or turn replies off.",
        "On a note you wrote, Thread adds another note to the same thread. Studio, then Thread drafts, lets you write the parts first and post them together. A thread draft holds up to 12 parts.",
        "Poll, on the feed, posts a question with choices. Votes are only the ones cast in this browser.",
        "Reactions are Rose, Love, Haha, Wow, Fire, and Support. A reaction stays on this device.",
        "All notes, With media, and Text only filter the feed. Following shows notes from people you follow. Friends shows notes marked Friends.",
        "Save bookmarks a note. Read later, on Tools, keeps a note on a list until you remove it.",
        "Share copies a link to that note, opens the share sheet when the device has one, reposts, or pins the note to a board.",
        "Phrases, in Studio, hide notes and clips whose text contains a phrase you add. Muted words in Settings do the same for a word. Nothing is deleted."
      ]) +
      '<div class="row">' + openBtn("#/feed", "Open Feed") + openBtn("#/threads", "Thread drafts") + openBtn("#/labels", "Labeled drafts") + openBtn("#/read", "Read later") + openBtn("#/phrases", "Phrases") + openBtn("#/settings", "Settings") + "</div>";
  }

  function storiesBody() {
    return "<p>Stories sit in a row at the top of Feed. Your story is the first ring. A story you have already opened on this device shows a quieter ring.</p>" +
      steps([
        "Tap Your story. Add words up to 180 characters, pick a color, and optionally add a photo or video. Press Add story.",
        "A story stays in the row for a day. Keep saves it as a highlight. Highlight folders group stories you kept.",
        "Mark Close friends if you want the story out of the main row until that filter is on. Close friends is a label on this device.",
        "Story drafts wait until you add them. Story queue can reorder those drafts and schedule one to be added while this tab stays open.",
        "Story albums list stories you already have. Deleting an album does not delete the story.",
        "Story poll, under the composer, adds a poll to a story. Story replies stay on this device.",
        "Archive a story from the story viewer to take it off the row. Settings lists archived stories so you can put one back for a day.",
        "Photo set posts up to six photos or videos. Adjust photo saves brightness and contrast into the photo on this device.",
        "Photo notes, in Studio, lists notes that already have a photo or video."
      ]) +
      '<div class="row">' + openBtn("#/feed", "Open Feed") + openBtn("#/drafts", "Story drafts") + openBtn("#/storyqueue", "Story queue") + openBtn("#/highlights", "Highlights") + openBtn("#/storyalbums", "Story albums") + openBtn("#/photos", "Photo notes") + openBtn("#/close", "Close friends") + "</div>";
  }

  function boardsBody() {
    return "<p>Boards is a masonry wall. A pin points at a clip, a photo, or a note already stored here. Pins do not order a product or send a message.</p>" +
      steps([
        "Open Boards and press New board. Give it a name and an optional description.",
        "On a clip or a note, Share, then Pin to a board. You can add a short note about why you kept it. You can also name a new board in that same window.",
        "On a board, a checklist can be checked off. Pin notes stay with the pin. Sections can be renamed and moved.",
        "Mark on a pin cycles Want, Have, and no mark. Those marks stay on this device.",
        "Compare boards shows pins that are only on the first board, only on the second, or on both. A pin matches when it points at the same clip or note.",
        "Board tools, on an open board, leads to pin order, tags, and marks. Ideas, in Studio, is a list of notes you have not pinned yet.",
        "A board can be hidden from search. A cover can be set from the board itself."
      ]) +
      '<div class="row">' + openBtn("#/boards", "Open Boards") + openBtn("#/ideas", "Ideas") + openBtn("#/compare", "Compare boards") + openBtn("#/pinmarks", "Pin marks") + openBtn("#/boardtags", "Board tags") + "</div>";
  }

  function groupsBody() {
    return "<p>Groups and Events share one tab. Groups lists places you can join. Events lists times you can mark Going or Interested. Calendar shows events that exist in this browser.</p>" +
      "<h4>Groups</h4>" +
      steps([
        "Open Groups. Press Join on a listed group, or New group to create one. Member counts are the members stored in this browser.",
        "Join before you post. Inside a group you can mark a note Also show on your feed, Announcement, Question, or Resource.",
        "A group can ask a question before someone joins. Rules, topics, a pinned post, and a poll live with the group.",
        "Group files are text you write for that group. They are not posts. Group media collects photos and videos already attached to notes in that group.",
        "Minutes are notes you type for a group. They are not posted to the group. Roles and units, in Group tools, stay on this device."
      ]) +
      "<h4>Events</h4>" +
      steps([
        "Open Groups, then Events, then New event. Going and Interested are your RSVP in this browser.",
        "Event tasks and an agenda live with the event. A reminder can be set for 5, 10, or 60 minutes, and it only fires while Roses is open.",
        "Roll, on an event, checks off members stored for that group, or friends stored here if the event has no group. Checking a name does not notify them.",
        "Attendance reads those rolls. You can download events as a calendar file from Library."
      ]) +
      '<div class="row">' + openBtn("#/groups", "Open Groups") + openBtn("#/groups/events", "Events") + openBtn("#/calendar", "Calendar") + openBtn("#/files", "Group files") + openBtn("#/prep", "Event tasks") + openBtn("#/agenda", "Agendas") + openBtn("#/attendance", "Attendance") + "</div>";
  }

  function peopleBody() {
    return "<p>People holds Pages and Friends. Profile is your own page. Follow, friend, and page counts are the ones stored in this browser.</p>" +
      steps([
        "Open People. Pages lists pages stored here. Press New page, then give it a name, handle, category, and about text. Follow a page to keep it.",
        "Friends is the other tab. Add a friend with a name and handle. That friend stays in this browser. You can remove them later.",
        "Open a profile to see videos, notes, and follows stored for that person. Follow is a real count of follows stored here.",
        "Profile is where you claim or change your @username. There is no account. After you save a username, the next change unlocks 20 days later, and Profile shows the date and the days and hours remaining.",
        "Edit profile saves display name, username, bio, accent, avatar, pronouns, location, a link, loop, appearance, and support links. A locked username stays locked there until the 20 days have passed.",
        "Messages stay in this browser. They are not delivered to another device. You can search, pin, and mark a saved line.",
        "Search from the top bar and press Enter. Results cover clips, notes, people, groups, pages, boards, events, and lives. Filter those results by type. A tag such as #live opens that tag.",
        "Explore lists tags, unfinished clips, public lives, events, groups, and boards that are already on this device, plus public rooms the directory can see.",
        "Library keeps pins, watch history, story highlights, drafts, and clips you hid. Insights counts only what this browser has stored."
      ]) +
      '<div class="row">' + openBtn("#/people", "Open People") + openBtn("#/people/friends", "Friends") + openBtn("#/profile", "Profile") + openBtn("#/profile/edit", "Edit profile") + openBtn("#/messages", "Messages") + openBtn("#/explore", "Explore") + openBtn("#/library", "Library") + "</div>";
  }

  function clipsBody() {
    return "<p>Home plays clips. For You puts unfinished clips first. Following shows people you follow. LIVE lists public rooms. Latest, on a wide screen or in More, switches For You to newest first.</p>" +
      "<h4>Watch</h4>" +
      steps([
        "Play, pause, mute, and scrub are on the clip. The speed button cycles 1×, 1.5×, and 2×. Hide takes that clip off the feed on this device.",
        "Double-tap a clip, or use the reaction control, to give a Rose. Comment and Share sit on the rail. Duet plays your side beside the original. Stitch plays their ending, then yours.",
        "More on a clip opens Watch later, Bookmark, Playlist, Full screen, Details, Fewer like this, and Loop. If the file is yours, Download is there too.",
        "Set A and Set B loop that stretch. Sleep 15 min pauses later. A transcript line you type can jump the clip to that point.",
        "On a keyboard: J and K move, M mutes, F full screen, L gives a rose, B bookmarks, W saves to Watch later. Arrow keys and space still work.",
        "Rate saves a score from 1 to 5 on this device. A private note and markers stay with the clip here."
      ]) +
      "<h4>Post</h4>" +
      steps([
        "On a wide screen, Post on Home opens New video. On a phone, More, then Post a video.",
        "Choose a built-in clip drawn in the page, or Add a photo or video from this device. Write a caption up to 300 characters. Alt text is optional. Press Post to videos.",
        "Clip drafts, in Studio, save a title and caption, then post a drawn clip. A file from the device is still posted from Home.",
        "You can edit the caption of a clip you posted. Remove, on your own clip, deletes it from this browser."
      ]) +
      '<div class="row">' + openBtn("#/home", "Open clips") + openBtn("#/clipdrafts", "Clip drafts") + openBtn("#/ratings", "Ratings") + openBtn("#/pairs", "Duets and stitches") + openBtn("#/queue", "Watch later") + openBtn("#/playlists", "Playlists") + "</div>";
  }

  function liveBody() {
    return "<p>Go Live starts a public room. The room is listed on the LIVE tab and in Now so other people can find it without a private invite. GitHub Pages does not receive the camera or the chat. The privacy page has the broker and network details.</p>" +
      "<h4>Start a room</h4>" +
      steps([
        "Press Go Live on the header, or on your profile. The window explains the camera, the public listing, and the viewer limit.",
        "Starting asks for the camera and microphone in that same tap, including on iPhone. Allow both if you want the picture and sound.",
        "If you decline, or none is available, Roses Live Studio starts and the camera stays off. A file: page, or a page that is not localhost or HTTPS, also uses Live Studio.",
        "If the camera permission arrives after Live Studio has already started, the room switches to the camera. Viewers who joined on Live Studio may reconnect for a moment.",
        "Set a title, an optional topic, and an optional rose goal. The goal count is roses people actually send. Press Start room.",
        "The name viewers see is the display name in this browser. It is not a verified account."
      ]) +
      "<h4>Find and watch a public room</h4>" +
      steps([
        "Open Home, then LIVE. The tab checks the public directory. You can search and sort the cards. Copy link on a card copies a #/watch/… address.",
        "Now, on a wide screen or from More on a phone, lists public lives that are on right now.",
        "Open a room to watch. Turn sound on if the browser starts muted. Try picture again if frames have not arrived. Full screen and Picture in picture are on the watcher controls.",
        "A room accepts up to 5 viewers for the picture. The broadcaster sends one copy per viewer. There is no relay. Some networks can chat without receiving the picture.",
        "If the public directory cannot be reached, LIVE says so. A room started then would stay on this device."
      ]) +
      "<h4>Chat, reactions, and host tools</h4>" +
      steps([
        "Type in the chat box and press Send. Chat is public in that room. Names are display names from that browser.",
        "Rose, Heart, and Fire send a short reaction. The host can remove a chat line. Slow mode in Insights waits between your own chat lines.",
        "Donate / Support can appear in the host's room when that profile has a payout handle and support links are allowed to show.",
        "Minimize keeps the live running in a chip. Resume opens the room again. Save highlight keeps a clip on the broadcaster's device.",
        "Preflight is a list of checks you add before you go live. Roses does not know whether the camera is ready until you start.",
        "Show clock runs segments you add, in this tab. It is not a timer viewers see. A scene and a lower third show on your own live screen. They are not sent to the room.",
        "Saved lines stay on this device until you send one into a room that is already open. If no room is open, the line is not sent.",
        "Live desk keeps cues, saved titles, chapters, and a timer on this device."
      ]) +
      "<h4>End a stream</h4>" +
      steps([
        "Press End on the room, or End on the live chip. Ending stops the camera and microphone tracks and drops the public listing.",
        "When you end the live, the length, roses, chat lines, and viewer peak from that room are kept in Settings. Saved chat can keep the lines on this device.",
        "If the browser closes without ending the room, the listing drops off about 40 seconds after the last update.",
        "Leave, on a room you are watching, closes that watch session. It does not end someone else's live."
      ]) +
      '<div class="row">' + openBtn("#/home/live", "Open LIVE") + openBtn("#/preflight", "Preflight") + openBtn("#/show", "Show clock") + openBtn("#/scenes", "Scenes") + openBtn("#/lines", "Saved lines") + openBtn("#/status", "Status and lower third") + openBtn("#/desk", "Live desk") + '<a class="btn btn-quiet" href="./privacy.html">Privacy</a></div>';
  }

  function studioBody() {
    return "<p>Studio holds tools for notes, stories, boards, groups, clips, and live. Those lists stay on this device. Counts are the items stored in this browser. Open Studio from the sidebar, from More on a phone, or from Now.</p>" +
      "<h4>Planning</h4>" +
      bullets([
        "<strong>Notes.</strong> Thread drafts, reminders, phrases, mentions, replies you wrote, quiet hours, your notes, announcements, and photo notes.",
        "<strong>Stories.</strong> Story queue, story albums, stories you opened, and story text.",
        "<strong>Boards.</strong> Ideas, compare boards, board tags, and pin marks.",
        "<strong>Groups.</strong> Group tools for roles, units, minutes, welcome, and roll, plus attendance.",
        "<strong>Clips.</strong> Clip drafts, sounds, ratings, duets and stitches, a watch goal, and finished clips.",
        "<strong>Live.</strong> Show clock, scenes, a guest list you type, saved lines, preflight, end card, on-air marks, and saved chat.",
        "<strong>This device.</strong> This week, Studio search, daily notes, word watch, people on this device, and Studio file."
      ]) +
      "<p>A reminder is written to Inbox while this tab stays open. Closing the tab does not deliver it later. Quiet hours hide other people's notes during the hours you set. A saved line is sent only when you send it into a room that is already open.</p>" +
      "<h4>Seven-day review</h4>" +
      "<p>This week counts notes, replies, group notes, clips, stories, pins, events, lives that ended here, messages saved, and reminders that fired, from the last seven days. The numbers are only what this browser stored. Download text saves that review as a file.</p>" +
      "<h4>Studio file</h4>" +
      "<p>Studio file downloads those Studio lists: drafts, phrases, roles, clip labels, the show clock, and the rest of that page. Importing pastes a file and adds items that are not already here. It does not post them, and it does not replace your notes, clips, or messages.</p>" +
      '<div class="row">' + openBtn("#/studio", "Open Studio") + openBtn("#/review", "This week") + openBtn("#/slice", "Studio file") + openBtn("#/hunt", "Studio search") + openBtn("#/journal", "Daily notes") + "</div>";
  }

  function nowBody() {
    return steps([
      "Now is the column on a wide screen. On a phone, open More, then Now. It lists public lives, the next event, library counts, and shortcuts.",
      "A live card in Now opens that room, or resumes yours if you minimized it.",
      "Studio, How to use, Monetization, Live desk, and Event tasks can also appear as cards in Now. Those cards open the matching page.",
      "Counts in Now are the items stored in this browser, plus public rooms the directory can see."
    ]) +
      '<div class="row">' + openBtn("#/studio", "Open Studio") + openBtn("#/guide", "How to use") + openBtn("#/money", "Monetization") + "</div>";
  }

  function moneyBody() {
    return "<p>You can earn directly on Roses. A viewer pays you in X Money, PayPal, Venmo, or Chime. You keep 100% of that payment. Roses does not take a platform cut, because it never receives the payment. There is no creator fund, no ad-revenue pool, and no in-app purchase. Roses does not hold funds, show a spendable balance, or sell a subscription inside the app.</p>" +
      "<h4>What the Payouts page is</h4>" +
      "<p>Payouts is the page where you save the same X Money, PayPal, Venmo, and Chime handles that Edit profile saves. Saving them here updates that profile. Roses does not send a payout. The Payouts page is a place to store handles, not a wallet.</p>" +
      "<h4>Direct support</h4>" +
      "<p>A creator can add an X Money @handle, a PayPal.me name, a Venmo username, a Chime $Cashtag, and a short note. Those are saved on the profile in this browser. When at least one is set, Donate / Support can appear on that profile, on their clips, and in their live room.</p>" +
      "<p>The window is titled Donate / Support. X Money is labeled Pay / Tip via X Money. Copy @handle copies the handle. Open X Money goes to https://x.com/i/money. PayPal, Venmo, and Chime open paypal.me, venmo.com, or chime.com. The payment happens in that service. Roses does not collect a card number, password, or passkey, and it does not take a share.</p>" +
      "<h4>How to add your handles</h4>" +
      steps([
        "Open Profile, then Edit profile, or open Monetization, then Payouts.",
        "Fill in any of X Money, PayPal, Venmo, or Chime, and an optional note about what the support is for.",
        "Save the profile or Save payouts. On the website, Donate / Support can then show on your profile, clips, and live room.",
        "In the iOS app, turn on Show external support links in Edit profile or on Payouts. That switch starts off, so the links stay hidden until you turn it on. App Store rules may still require an Apple entitlement before a build ships with the links visible."
      ]) +
      "<h4>Offers</h4>" +
      "<p>An offer is a price you set. Categories are Custom work, Beat license, Sponsorship, Shoutout, Live request, and Event pass. You pick which of X Money, PayPal, Venmo, and Chime you accept. Copy copies the offer text. Add as a note writes it into Feed on this device. Send to an open live works only while a room is open. If no room is open, the offer is copied and not sent. Roses does not run a shop or take an order.</p>" +
      "<h4>Royalty split sheets</h4>" +
      "<p>A split sheet lists collaborators and percentages. Kinds are Music, Clip, Video, and Collab. Add each person with a name, a percent, and an optional payout handle. The calculator pays out an amount only when the shares add up to 100%. A leftover cent goes to the last person so the dollars add up to the amount. The sheet does not send money. You still pay each person in the service you both use.</p>" +
      "<h4>Earnings ledger</h4>" +
      "<p>The ledger records an amount you actually received, with a date, a source, and a category. Sources are X Money, PayPal, Venmo, Chime, and Other. Categories are Tips, Royalties, Offers, Sponsorships, and Live. Summaries cover 7 days, 30 days, and all time, plus totals by category and by source. You can set a goal and download CSV or JSON. The ledger does not pull payments from X, PayPal, Venmo, or Chime. Every total starts at $0.00 until you add an entry. The ledger and the split sheets stay in this browser on this device.</p>" +
      "<h4>How creators use the rest of Roses</h4>" +
      "<p>Clips, notes, stories, boards, groups, and live rooms are how people find the work. You can describe a product, a service, an event, or a commission in your own words. A viewer who wants to pay you uses the support links on your profile, or a link you wrote yourself.</p>" +
      "<p>The sidebar Support / Donate control uses public links published with this copy of the site when any are set in <code>support.js</code>. In this copy those links are empty, so the control uses the support links on your own profile. If you have not added any, it tells you to add them in Edit profile.</p>" +
      '<div class="row">' + openBtn("#/money", "Open Monetization") + openBtn("#/payouts", "Payouts") + openBtn("#/offers", "Offers") + openBtn("#/splits", "Royalty splits") + openBtn("#/ledger", "Earnings ledger") + openBtn("#/profile/edit", "Edit profile") + "</div>";
  }

  function savingBody() {
    return "<p>Roses needs no account and no login. You can pick a @username on this device and change it every 20 days. Notes, profiles, follows, friends, groups, events, pages, boards, reactions, comments, bookmarks, playlists, messages, drafts, offers, split sheets, the earnings ledger, and Studio lists stay in this browser on this device. Photos and videos you add stay in this browser too. Counts are the items stored here.</p>" +
      "<h4>What stays on the device</h4>" +
      bullets([
        "Text Roses saves, including the profile and the ledger, lives in this browser's local storage.",
        "Photos and videos you add live in this browser's media store. A JSON copy of the text does not include those files.",
        "Messages stay in this browser. They are not delivered to another device.",
        "A scheduled note, a reminder, and a scheduled story happen only while Roses is open in this tab."
      ]) +
      "<h4>What leaves the device</h4>" +
      "<p>A public live is the exception. Opening Roses subscribes to the public live directory so Now, search, and the LIVE tab can list rooms. Going live, chatting, or reacting sends the room title, the display name and handle from this browser, chat text, and the signals that connect the picture. The picture and microphone audio go from the broadcaster's browser to each viewer. The privacy page has the broker and network details.</p>" +
      "<h4>Backups</h4>" +
      steps([
        "Insights, then Copy of this browser, then Download JSON, saves the text Roses has stored here. Photos and videos stay in this browser.",
        "Import JSON, linked from Library, replaces the text saved in this browser with a file you choose. Photos and videos already stored here are not inside that file. This is a full replace.",
        "Studio, then Studio file, downloads Studio lists, including your @username and the username cooldown timestamp. Adding from that file adds items that are not already here and restores that username. It does not replace notes, clips, or messages.",
        "The earnings ledger can download CSV or JSON of the amounts you logged. That file is a copy of the ledger, not a bank statement.",
        "To move to another phone or computer, download the JSON copy, open Roses on the other device, and import that file. Then add photos and videos again if you still have the originals. A Studio file can carry drafts, other Studio lists, your @username, and the username cooldown timestamp.",
        "Clearing this browser's site data, or Reset this browser in Edit profile, removes what Roses stored here. A file you downloaded stays wherever you saved it."
      ]) +
      '<div class="row"><a class="btn btn-quiet" href="./privacy.html">Privacy</a>' + openBtn("#/insights", "Insights") + openBtn("#/import", "Import JSON") + openBtn("#/slice", "Studio file") + openBtn("#/library", "Library") + openBtn("#/ledger", "Earnings ledger") + "</div>";
  }

  function tipsBody() {
    return "<h4>Phone</h4>" +
      "<p>The top bar stays one row: For You, Following, and LIVE on Home, then search, How it works, More, and Go Live. More holds Explore, Inbox, Studio, How to use, Monetization, Now, and Privacy. The bottom tabs open Home, Feed, Boards, Groups, People, and Profile. The header sits below the status bar, including in the iOS app.</p>" +
      "<h4>Desktop</h4>" +
      "<p>The sidebar opens the same six areas. Under it, How to use, Studio, Monetization, Library, Settings, and Privacy are quiet links. The top bar has search, How it works, and Go Live. Now stays in the right column.</p>" +
      "<h4>Sharing a link</h4>" +
      "<p>Share on a clip or a note can copy a link, open the share sheet when the device has one, repost, or pin to a board. A live room can copy a #/watch/… link. A copied link opens that item in Roses on a device that already has the item stored, or a public live that is still listed. It does not upload your notes to another person's browser.</p>" +
      "<h4>First hour</h4>" +
      steps([
        "Watch a clip on Home, then open Feed and read the welcome note.",
        "Write a note, or post a clip, so the item is stored in this browser.",
        "Create a board and pin that note or clip.",
        "Open Studio and skim the tools you actually want.",
        "If you want to go live, read the Live section first, then use Go Live.",
        "If you want people to pay you, add a handle in Edit profile or Payouts, then log what you receive in the earnings ledger."
      ]);
  }

  function faqBody() {
    var items = [
      ["Do I need an account?", "No. Roses does not ask you to log in, and it does not need an email or password. You can pick a @username on this device and change it every 20 days if you want a new one."],
      ["Where do my notes go?", "They stay in this browser on this device. Another phone does not receive them."],
      ["How do I move Roses to another device?", "Download JSON from Insights. On the other device, open Import JSON and choose that file. Photos and videos are not inside the JSON file. Download a Studio file if you also want drafts and other Studio lists."],
      ["Why did the camera stay off?", "Go Live asks for the camera and microphone in the same tap. If you decline, if none is available, or if the page is not allowed to open a camera, Roses Live Studio starts and the camera stays off. The camera needs localhost or HTTPS. The iOS app serves the pages on the phone so the camera can start."],
      ["Why can I chat in a live but not see the picture?", "The picture is a direct connection between the two browsers. Some networks block that. Chat can still arrive. A room accepts up to 5 viewers for the picture. Try picture again after the network changes."],
      ["Does Roses take a cut of a tip?", "No. The payment happens in X Money, PayPal, Venmo, or Chime. You keep 100%. Roses does not hold funds, take a platform cut, or run in-app purchases."],
      ["Is the earnings ledger a balance I can withdraw?", "No. The ledger is a list you type after money arrives in X Money, PayPal, Venmo, or Chime. Totals start at $0.00. Roses cannot pay that list out."],
      ["Why is Donate / Support missing in the iOS app?", "External support links start hidden there. Turn on Show external support links in Edit profile or on Payouts. The website can show the links when a profile has a handle."],
      ["Will a reminder arrive if I close the tab?", "No. Reminders, scheduled notes, and scheduled stories run only while Roses is open."],
      ["What does a Studio file contain?", "Studio lists such as drafts, phrases, roles, and the show clock, plus your @username and the username cooldown timestamp. It does not replace your notes, clips, or messages when you import it."],
      ["What does Import JSON do?", "It replaces the text saved in this browser with the file you choose. It is a full replace. Photos and videos already stored here stay until you clear site data."],
      ["Why is a shared link empty on another phone?", "Notes, clips, and boards stay in the browser that created them. A public live link works while that room is still listed. Other items do not travel with the link."],
      ["How do I find this guide again?", "Use How it works in the top bar, How to use in the desktop sidebar, or How to use in More on a phone."],
      ["What if the page feels cramped on a phone?", "The header stays one row and sits below the status bar. Search opens under that row. If a control is missing, open More."]
    ];
    return items.map(function (item) {
      return "<details class=\"guide-faq\"><summary>" + item[0] + "</summary><p>" + item[1] + "</p></details>";
    }).join("");
  }

  function bodies() {
    return {
      about: aboutBody(),
      start: startBody(),
      notes: notesBody(),
      stories: storiesBody(),
      boards: boardsBody(),
      groups: groupsBody(),
      people: peopleBody(),
      clips: clipsBody(),
      live: liveBody(),
      studio: studioBody(),
      now: nowBody(),
      money: moneyBody(),
      saving: savingBody(),
      tips: tipsBody(),
      faq: faqBody()
    };
  }

  function plain(html) {
    return String(html || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").toLowerCase();
  }

  function currentFilter() {
    var id = (R && R.ui && R.ui.guideFilter) || "";
    var i;
    for (i = 0; i < FILTERS.length; i++) if (FILTERS[i].id === id) return id;
    return "";
  }

  function guideHTML() {
    var q = (R && R.ui && R.ui.guideQ) || "";
    var needle = String(q).trim().toLowerCase();
    var filter = currentFilter();
    var copy = bodies();
    var want = R && R.route ? R.route().a : "";
    if (want) filter = "";
    var jumps = SECTIONS.filter(function (item) {
      return !filter || item.group === filter;
    }).map(function (item) {
      return '<a class="board-chip" href="#/guide/' + item.id + '"><strong>' + item.title + "</strong></a>";
    }).join("");
    var chips = FILTERS.map(function (item) {
      var on = item.id === filter;
      return '<button type="button" class="btn ' + (on ? "btn-primary" : "btn-quiet") + '" data-action="guide-filter" data-filter="' + item.id + '">' + item.title + "</button>";
    }).join("");
    var shown = 0;
    var blocks = SECTIONS.map(function (item) {
      if (filter && item.group !== filter) return "";
      var html = section(item.id, item.title, copy[item.id], !needle || item.id === want || item.id === "about" || item.id === "start");
      if (needle && plain(item.title + " " + copy[item.id]).indexOf(needle) < 0) return "";
      shown++;
      if (needle) html = section(item.id, item.title, copy[item.id], true);
      return html;
    }).join("");
    if (typeof document !== "undefined") {
      setTimeout(function () {
        if (want) {
          var el = document.getElementById("guide-" + want);
          if (el && el.scrollIntoView) el.scrollIntoView({ block: "start" });
          return;
        }
        var view = document.getElementById("view");
        if (view) view.scrollTop = 0;
      }, 0);
    }
    return '<div class="page-wrap guide-page"><h2 class="section-label">About &amp; How to Use Roses</h2>' +
      '<p class="hint">What Roses is, how to start on a phone or a desktop, how each part works, and how live rooms, direct payments, and backups actually work. Search or a filter hides sections that do not match. Each section can collapse.</p>' +
      '<form class="row" data-form="guide-find"><input name="q" value="' + (R ? R.esc(q) : "") + '" maxlength="60" aria-label="Search this guide" placeholder="Search this guide"><button class="btn btn-primary" type="submit">Search</button>' +
      (needle ? '<button type="button" class="btn btn-quiet" data-action="guide-clear">Clear</button>' : "") +
      "</form>" +
      '<div class="row guide-filters" role="toolbar" aria-label="Filter guide sections">' + chips + "</div>" +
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
      if (ctx && ctx.action === "guide-filter" && R) {
        var next = "";
        if (ctx.btn && ctx.btn.getAttribute) next = ctx.btn.getAttribute("data-filter") || "";
        R.ui.guideFilter = next;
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
      return base + '<a class="now-card" href="#/guide"><strong>How to use Roses</strong><span>What each part does, how to start, and how support works</span></a>';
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
      if (route && route.name === "guide") return "";
      return call("navFor", route);
    }
  };
})(typeof window !== "undefined" ? window : globalThis);
