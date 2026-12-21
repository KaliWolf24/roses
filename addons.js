/* Toggleable Roses add-ons. Each switch is stored on this device and in the JSON copy. */
(function (root) {
  "use strict";

  var KEY = "roses.addons.v1";
  var Addons = root.RosesAddons = {};

  Addons.LIST = [
    { id: "focus-mode", title: "Focus Mode", desc: "Hides the sidebar and Now column while you read or write." },
    { id: "compact-feed", title: "Compact Feed Density", desc: "Tightens note spacing so more of the feed fits on screen." },
    { id: "large-text", title: "Comfortable / Large Text Mode", desc: "Raises reading size on notes, pages, and forms." },
    { id: "high-contrast", title: "High-Contrast Theme Boost", desc: "Darkens text and strengthens borders for clearer reading." },
    { id: "reduced-motion", title: "Reduced Motion Mode", desc: "Turns off decorative motion in this browser." },
    { id: "reading-time", title: "Reading Time Badges on Notes", desc: "Shows an estimated reading time on each note from its real word count." },
    { id: "live-counter", title: "Live Character & Word Counter", desc: "Counts characters and words as you type in composers." },
    { id: "draft-recovery", title: "Auto-Save Draft Recovery", desc: "Keeps the feed composer text so a refresh can restore it." },
    { id: "emoji-bar", title: "Quick Emoji Reaction Bar", desc: "Adds a short row of emoji you can insert into a note." },
    { id: "timestamp-exact", title: "Timestamp Format Switch", desc: "Shows exact local times instead of relative ages." },
    { id: "clip-autoloop", title: "Clip Auto-Loop Toggle", desc: "Loops the clip that is playing on Home." },
    { id: "clip-speed-memory", title: "Clip Playback Speed Memory", desc: "Remembers the last playback speed you chose for clips." },
    { id: "board-grid", title: "Board Masonry / Grid Density Switcher", desc: "Switches boards from masonry columns to an even grid." },
    { id: "story-pause-tap", title: "Story Progress Pause-on-Tap Helper", desc: "Pauses a story when you tap the story stage." },
    { id: "live-chat-time", title: "Live Room Chat Timestamps", desc: "Shows the local time on live chat lines stored in this room." },
    { id: "live-slow-helper", title: "Live Room Slow-Mode Helper", desc: "Shows a local wait indicator after you send a live chat line." },
    { id: "link-preview", title: "Link Preview Extractor", desc: "Lists hosts of URLs found in a note." },
    { id: "hashtag-chips", title: "Hashtag Quick-Filter Chips", desc: "Shows tags from notes on this device as filter chips on Feed." },
    { id: "bookmarks-drawer", title: "Bookmarks / Saved Collection Drawer", desc: "Opens a drawer of bookmarks saved in this browser." },
    { id: "spoiler-wrap", title: "Content Warning / Spoiler Tag Wrapper", desc: "Hides note text that starts with CW: or SPOILER: until you reveal it." },
    { id: "publish-banner", title: "Scheduled Reminder / Publish Checklist Banner", desc: "Shows a banner when a reminder or scheduled note is waiting." },
    { id: "shortcut-overlay", title: "Keyboard Shortcut Overlay", desc: "Press ? or Shift+/ on a desktop keyboard to list shortcuts." },
    { id: "quiet-indicator", title: "Quiet Hours / Notification Mute Indicator", desc: "Shows a mute mark when quiet hours or quiet toasts are on." },
    { id: "storage-meter", title: "Local Storage Usage Meter & Cleanup Helper", desc: "Measures text saved in this browser and can clear empty leftovers." }
  ];

  function blank() {
    var map = {};
    var i;
    for (i = 0; i < Addons.LIST.length; i++) map[Addons.LIST[i].id] = false;
    return map;
  }

  Addons.blank = blank;

  Addons.normalize = function (raw) {
    var map = blank();
    var src = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
    var i;
    for (i = 0; i < Addons.LIST.length; i++) {
      var id = Addons.LIST[i].id;
      map[id] = src[id] === true;
    }
    return map;
  };

  Addons.readLocal = function (store) {
    var ls = store || (typeof localStorage !== "undefined" ? localStorage : null);
    if (!ls) return blank();
    try {
      var raw = ls.getItem(KEY);
      if (!raw) return blank();
      return Addons.normalize(JSON.parse(raw));
    } catch (err) {
      return blank();
    }
  };

  Addons.writeLocal = function (map, store) {
    var ls = store || (typeof localStorage !== "undefined" ? localStorage : null);
    var clean = Addons.normalize(map);
    if (!ls) return clean;
    try { ls.setItem(KEY, JSON.stringify(clean)); } catch (err) {}
    return clean;
  };

  Addons.merge = function (stateMap, localMap) {
    if (stateMap && typeof stateMap === "object") return Addons.normalize(stateMap);
    return Addons.normalize(localMap);
  };

  Addons.find = function (id) {
    var i;
    for (i = 0; i < Addons.LIST.length; i++) if (Addons.LIST[i].id === id) return Addons.LIST[i];
    return null;
  };

  Addons.isOn = function (map, id) {
    return !!(map && map[id] === true);
  };

  Addons.toggle = function (map, id) {
    var next = Addons.normalize(map);
    if (!Addons.find(id)) return next;
    next[id] = !next[id];
    return next;
  };

  Addons.set = function (map, id, on) {
    var next = Addons.normalize(map);
    if (!Addons.find(id)) return next;
    next[id] = !!on;
    return next;
  };

  Addons.countOn = function (map) {
    var clean = Addons.normalize(map);
    var n = 0;
    var i;
    for (i = 0; i < Addons.LIST.length; i++) if (clean[Addons.LIST[i].id]) n++;
    return n;
  };

  Addons.readingMinutes = function (text) {
    var words = String(text || "").trim().split(/\s+/);
    var n = words[0] ? words.length : 0;
    if (!n) return 0;
    return Math.max(1, Math.ceil(n / 200));
  };

  Addons.wordCount = function (text) {
    var words = String(text || "").trim().split(/\s+/);
    return words[0] ? words.length : 0;
  };

  Addons.urlsIn = function (text) {
    var found = [];
    String(text || "").replace(/https?:\/\/[^\s<]+/gi, function (url) {
      var clean = url.replace(/[),.;]+$/, "");
      if (found.indexOf(clean) < 0) found.push(clean);
    });
    return found.slice(0, 6);
  };

  Addons.hostOf = function (url) {
    var m = String(url).match(/^https?:\/\/([^\/]+)/i);
    return m ? m[1] : url;
  };

  Addons.spoilerParts = function (text) {
    var raw = String(text || "");
    var m = raw.match(/^(CW|SPOILER)\s*:\s*([\s\S]*)$/i);
    if (!m) return null;
    return { label: m[1].toUpperCase(), body: m[2] };
  };

  Addons.storageBytes = function (store) {
    var ls = store || (typeof localStorage !== "undefined" ? localStorage : null);
    if (!ls) return 0;
    var n = 0;
    var i;
    try {
      for (i = 0; i < ls.length; i++) {
        var k = ls.key(i);
        var v = ls.getItem(k) || "";
        n += (String(k).length + String(v).length) * 2;
      }
    } catch (err) { return 0; }
    return n;
  };

  Addons.formatBytes = function (n) {
    var b = Math.max(0, Math.round(Number(n) || 0));
    if (b < 1024) return b + " B";
    if (b < 1024 * 1024) return (Math.round(b / 102.4) / 10) + " KB";
    return (Math.round(b / (1024 * 102.4)) / 10) + " MB";
  };

  Addons.bodyClasses = function (map) {
    var clean = Addons.normalize(map);
    var classes = [];
    if (clean["focus-mode"]) classes.push("addon-focus");
    if (clean["compact-feed"]) classes.push("addon-compact");
    if (clean["large-text"]) classes.push("addon-large");
    if (clean["high-contrast"]) classes.push("addon-contrast");
    if (clean["reduced-motion"]) classes.push("addon-motion");
    if (clean["board-grid"]) classes.push("addon-grid");
    if (clean["timestamp-exact"]) classes.push("addon-exact-time");
    return classes;
  };

  Addons.KEY = KEY;
})(typeof window !== "undefined" ? window : globalThis);
