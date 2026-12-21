/* On-device @username for Roses. No account, email, password, or login. */
(function (root) {
  "use strict";

  var COOLDOWN_MS = 20 * 24 * 60 * 60 * 1000;
  var MIN_LEN = 3;
  var MAX_LEN = 24;
  var DEFAULT_HANDLE = "creator";
  var HISTORY_MAX = 12;
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function normalize(raw) {
    var value = String(raw == null ? "" : raw).trim();
    value = value.replace(/^@+/, "");
    value = value.trim();
    return value.toLowerCase();
  }

  function validate(raw) {
    var handle = normalize(raw);
    if (!handle) return { ok: false, handle: "", error: "Pick a username." };
    if (handle.length < MIN_LEN) return { ok: false, handle: handle, error: "Use at least 3 characters." };
    if (handle.length > MAX_LEN) return { ok: false, handle: handle, error: "Use 24 characters or fewer." };
    if (!/^[a-z0-9._-]+$/.test(handle)) {
      return { ok: false, handle: handle, error: "Use letters, numbers, dots, hyphens, or underscores." };
    }
    if (!/^[a-z0-9]/.test(handle) || !/[a-z0-9]$/.test(handle)) {
      return { ok: false, handle: handle, error: "Start and end with a letter or number." };
    }
    if (/[._-]{2}/.test(handle)) {
      return { ok: false, handle: handle, error: "Do not put two dots, hyphens, or underscores in a row." };
    }
    if (handle === "roses") return { ok: false, handle: handle, error: "That username is reserved." };
    return { ok: true, handle: handle, error: "" };
  }

  function emptyRecord(handle) {
    return {
      claimed: false,
      handle: normalize(handle) || DEFAULT_HANDLE,
      claimedAt: 0,
      changedAt: 0,
      history: []
    };
  }

  function cleanHistory(list) {
    var out = [];
    var seen = {};
    (Array.isArray(list) ? list : []).forEach(function (item) {
      var handle = "";
      var at = 0;
      if (typeof item === "string") handle = normalize(item);
      else if (item && typeof item === "object") {
        handle = normalize(item.handle);
        at = Number(item.at) || 0;
      }
      if (!handle || seen[handle]) return;
      seen[handle] = true;
      out.push({ handle: handle, at: at });
    });
    return out.slice(0, HISTORY_MAX);
  }

  function hydrate(raw, currentHandle) {
    var rec = emptyRecord(currentHandle);
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return rec;
    var checked = validate(raw.handle || currentHandle || rec.handle);
    rec.handle = checked.ok ? checked.handle : (normalize(currentHandle) || DEFAULT_HANDLE);
    rec.claimed = !!raw.claimed && rec.handle !== "";
    rec.claimedAt = rec.claimed ? (Number(raw.claimedAt) || Number(raw.changedAt) || 0) : 0;
    rec.changedAt = rec.claimed ? (Number(raw.changedAt) || rec.claimedAt || 0) : 0;
    rec.history = rec.claimed ? cleanHistory(raw.history) : [];
    return rec;
  }

  function unlockAt(record) {
    if (!record || !record.claimed) return 0;
    var start = Number(record.changedAt) || Number(record.claimedAt) || 0;
    if (!start) return 0;
    return start + COOLDOWN_MS;
  }

  function remainingMs(record, now) {
    var at = unlockAt(record);
    if (!at) return 0;
    var left = at - (Number(now) || Date.now());
    return left > 0 ? left : 0;
  }

  function locked(record, now) {
    return remainingMs(record, now) > 0;
  }

  function formatDate(ts) {
    var date = new Date(Number(ts) || 0);
    if (!Number(ts) || isNaN(date.getTime())) return "";
    return MONTHS[date.getMonth()] + " " + date.getDate() + ", " + date.getFullYear();
  }

  function remainingParts(ms) {
    var left = Math.max(0, Number(ms) || 0);
    var shown = left;
    if (shown > 0 && shown % 3600000 !== 0) shown += 3600000 - (shown % 3600000);
    var days = Math.floor(shown / 86400000);
    var hours = Math.floor((shown % 86400000) / 3600000);
    var minutes = Math.floor((left % 3600000) / 60000);
    return { days: days, hours: hours, minutes: minutes, ms: left };
  }

  function remainingLabel(ms) {
    var parts = remainingParts(ms);
    if (parts.ms <= 0) return "0 days and 0 hours";
    if (parts.days === 0 && parts.hours === 0) {
      return parts.minutes <= 1 ? "less than 1 hour" : parts.minutes + " minutes";
    }
    var dayWord = parts.days === 1 ? "day" : "days";
    var hourWord = parts.hours === 1 ? "hour" : "hours";
    return parts.days + " " + dayWord + " and " + parts.hours + " " + hourWord;
  }

  function status(record, now) {
    now = Number(now) || Date.now();
    var rec = hydrate(record, record && record.handle);
    var at = unlockAt(rec);
    var left = remainingMs(rec, now);
    var parts = remainingParts(left);
    var dateLabel = at ? formatDate(at) : "";
    var text = "";
    if (!rec.claimed) {
      text = "You have not claimed a username yet. You can pick one now. After you save it, you can change it every 20 days.";
    } else if (left > 0) {
      text = "Username locked until " + dateLabel + ". " + remainingLabel(left) + " remaining.";
    } else {
      text = "You can change your username now. After you save a new one, the next change waits 20 days.";
    }
    return {
      claimed: rec.claimed,
      locked: left > 0,
      handle: rec.handle,
      unlockAt: at,
      remainingMs: left,
      days: parts.days,
      hours: parts.hours,
      dateLabel: dateLabel,
      text: text
    };
  }

  function copyRecord(record) {
    var rec = hydrate(record, record && record.handle);
    return {
      claimed: rec.claimed,
      handle: rec.handle,
      claimedAt: rec.claimedAt,
      changedAt: rec.changedAt,
      history: rec.history.map(function (item) { return { handle: item.handle, at: item.at }; })
    };
  }

  function pushHistory(record, handle, at) {
    var next = cleanHistory([{ handle: handle, at: at }].concat(record.history || []));
    record.history = next.filter(function (item) { return item.handle !== record.handle; }).slice(0, HISTORY_MAX);
  }

  function apply(record, raw, now, taken) {
    now = Number(now) || Date.now();
    var rec = copyRecord(record);
    var check = validate(raw);
    if (!check.ok) return { ok: false, error: check.error, record: rec, claimedNow: false, changed: false };
    if (typeof taken === "function" && taken(check.handle)) {
      return { ok: false, error: "That username is already used on this device.", record: rec, claimedNow: false, changed: false };
    }
    if (!rec.claimed) {
      var starter = rec.handle;
      rec.claimed = true;
      rec.handle = check.handle;
      rec.claimedAt = now;
      rec.changedAt = now;
      if (starter && starter !== check.handle) pushHistory(rec, starter, now);
      return { ok: true, error: "", record: rec, claimedNow: true, changed: true };
    }
    if (check.handle === rec.handle) {
      return { ok: true, error: "", record: rec, claimedNow: false, changed: false };
    }
    if (locked(rec, now)) {
      return { ok: false, error: status(rec, now).text, record: rec, claimedNow: false, changed: false };
    }
    var previous = rec.handle;
    rec.handle = check.handle;
    rec.changedAt = now;
    pushHistory(rec, previous, now);
    return { ok: true, error: "", record: rec, claimedNow: false, changed: true };
  }

  function pack(record, handle) {
    var rec = hydrate(record, handle || (record && record.handle));
    if (handle) {
      var checked = validate(handle);
      if (checked.ok) rec.handle = checked.handle;
    }
    return copyRecord(rec);
  }

  function restore(raw, currentHandle) {
    return hydrate(raw, currentHandle);
  }

  var Username = {
    COOLDOWN_MS: COOLDOWN_MS,
    MIN_LEN: MIN_LEN,
    MAX_LEN: MAX_LEN,
    DEFAULT_HANDLE: DEFAULT_HANDLE,
    normalize: normalize,
    validate: validate,
    emptyRecord: emptyRecord,
    hydrate: hydrate,
    unlockAt: unlockAt,
    remainingMs: remainingMs,
    locked: locked,
    formatDate: formatDate,
    remainingParts: remainingParts,
    remainingLabel: remainingLabel,
    status: status,
    apply: apply,
    pack: pack,
    restore: restore
  };

  root.RosesUsername = Username;
})(typeof globalThis !== "undefined" ? globalThis : this);
