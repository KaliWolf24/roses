/* Public live directory, chat, and picture signaling.
   The page talks to public MQTT brokers (no account) and then connects
   browsers directly for the camera or Live Studio picture. */
(function () {
  "use strict";

  var PREFIX = "roses-public/v1";
  var BROKERS = [
    "wss://broker.hivemq.com:8884/mqtt",
    "wss://broker.emqx.io:8084/mqtt"
  ];
  var ICE_SERVERS = [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun.cloudflare.com:3478" }
  ];
  var MAX_VIEWERS = 5;
  var STALE_MS = 40000;
  var HEARTBEAT_MS = 8000;
  var INFO_FILTER = PREFIX + "/room/+/info";

  var pool = null;
  var listeners = [];
  var rooms = {};
  var tombs = {};
  var seen = {};
  var seenN = 0;
  var host = null;
  var watch = null;
  var sideRoom = "";
  var infoTimer = 0;
  var everOnline = false;
  var offlineSince = 0;
  var stopTimer = 0;

  function utf8(str) {
    var s = String(str);
    if (window.TextEncoder) return new TextEncoder().encode(s);
    var raw = unescape(encodeURIComponent(s));
    var out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }
  function utf8Decode(bytes) {
    if (window.TextDecoder) return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
    var raw = "";
    for (var i = 0; i < bytes.length; i++) raw += String.fromCharCode(bytes[i]);
    try { return decodeURIComponent(escape(raw)); } catch (e) { return raw; }
  }
  function concat(a, b) {
    var out = new Uint8Array(a.length + b.length);
    out.set(a, 0);
    out.set(b, a.length);
    return out;
  }
  function encLen(n) {
    var bytes = [];
    do {
      var digit = n % 128;
      n = Math.floor(n / 128);
      if (n > 0) digit |= 128;
      bytes.push(digit);
    } while (n > 0);
    return new Uint8Array(bytes);
  }
  function strField(text) {
    var body = utf8(text);
    var out = new Uint8Array(2 + body.length);
    out[0] = (body.length >> 8) & 255;
    out[1] = body.length & 255;
    out.set(body, 2);
    return out;
  }
  function packet(first, body) {
    return concat(concat(new Uint8Array([first]), encLen(body.length)), body);
  }
  function rid(prefix) {
    var alphabet = "0123456789abcdefghijklmnopqrstuvwxyz";
    var out = prefix || "";
    var i;
    if (window.crypto && crypto.getRandomValues) {
      var buf = new Uint8Array(12);
      crypto.getRandomValues(buf);
      for (i = 0; i < buf.length; i++) out += alphabet[buf[i] % 36];
      return out;
    }
    for (i = 0; i < 12; i++) out += alphabet[Math.floor(Math.random() * 36)];
    return out;
  }
  function plain(value, max) {
    return String(value == null ? "" : value).replace(/[\u0000-\u001f]/g, "").slice(0, max);
  }
  function topic(roomId, leaf) {
    return PREFIX + "/room/" + roomId + "/" + leaf;
  }
  function remember(mid) {
    if (!mid) return;
    if (seen[mid]) return;
    seen[mid] = 1;
    seenN += 1;
    if (seenN > 800) {
      seen = {};
      seenN = 0;
      seen[mid] = 1;
      seenN = 1;
    }
  }
  function duplicate(mid) {
    if (!mid) return false;
    if (seen[mid]) return true;
    remember(mid);
    return false;
  }
  function readStr(bytes, off) {
    if (off + 2 > bytes.length) return null;
    var n = (bytes[off] << 8) | bytes[off + 1];
    var end = off + 2 + n;
    if (n < 0 || end > bytes.length) return null;
    return { text: utf8Decode(bytes.subarray(off + 2, end)), next: end };
  }
  function connectPacket(clientId) {
    var head = concat(strField("MQTT"), new Uint8Array([4, 0x02, 0, 20]));
    return packet(0x10, concat(head, strField(clientId)));
  }
  function subPacket(id, filter) {
    var body = concat(new Uint8Array([(id >> 8) & 255, id & 255]), concat(strField(filter), new Uint8Array([0])));
    return packet(0x82, body);
  }
  function unsubPacket(id, filter) {
    var body = concat(new Uint8Array([(id >> 8) & 255, id & 255]), strField(filter));
    return packet(0xA2, body);
  }
  function pubPacket(name, payload, retain) {
    return packet(retain ? 0x31 : 0x30, concat(strField(name), utf8(payload || "")));
  }

  function createPool() {
    var wanted = {};
    var sockets = [];
    var self = {
      subscribe: subscribe,
      unsubscribe: unsubscribe,
      publish: publish,
      start: start,
      stop: stop
    };

    function sendRaw(sock, bytes) {
      if (!sock.ws || sock.ws.readyState !== 1) return false;
      try {
        sock.ws.send(bytes);
        return true;
      } catch (e) {
        return false;
      }
    }
    function subscribe(filter) {
      if (!filter || wanted[filter]) return;
      wanted[filter] = true;
      for (var i = 0; i < sockets.length; i++) {
        if (sockets[i].open) sendRaw(sockets[i], subPacket(sockets[i].nextId(), filter));
      }
    }
    function unsubscribe(filter) {
      if (!wanted[filter]) return;
      delete wanted[filter];
      for (var i = 0; i < sockets.length; i++) {
        if (sockets[i].open) sendRaw(sockets[i], unsubPacket(sockets[i].nextId(), filter));
      }
    }
    function publish(name, payload, retain) {
      var bytes = pubPacket(name, payload, !!retain);
      var n = 0;
      for (var i = 0; i < sockets.length; i++) {
        if (sockets[i].open && sendRaw(sockets[i], bytes)) n += 1;
      }
      return n;
    }
    function resubscribe(sock) {
      var names = Object.keys(wanted);
      for (var i = 0; i < names.length; i++) sendRaw(sock, subPacket(sock.nextId(), names[i]));
    }
    function handlePacket(sock, type, flags, body) {
      if (type === 2) {
        if (sock.connectTimer) clearTimeout(sock.connectTimer);
        if (!body.length || body[1] !== 0) {
          fail(sock);
          return;
        }
        sock.open = true;
        sock.attempting = false;
        sock.failCount = 0;
        everOnline = true;
        offlineSince = 0;
        resubscribe(sock);
        if (sock.pingTimer) clearInterval(sock.pingTimer);
        sock.pingTimer = setInterval(function () {
          sendRaw(sock, new Uint8Array([0xC0, 0x00]));
        }, 10000);
        if (host && !host.closed) sendInfo();
        queueEmit();
        return;
      }
      if (type !== 3) return;
      var parsed = readStr(body, 0);
      if (!parsed || !parsed.text) return;
      var qos = (flags >> 1) & 3;
      var off = parsed.next;
      if (qos > 0) off += 2;
      if (off > body.length || body.length - off > 100000) return;
      onIncoming(parsed.text, utf8Decode(body.subarray(off)));
    }
    function drain(sock) {
      var guard = 0;
      while (sock.buf && sock.buf.length && guard++ < 30) {
        if (sock.buf.length < 2) return;
        var i = 1;
        var multiplier = 1;
        var rem = 0;
        var loops = 0;
        var digit = 0;
        while (true) {
          if (i >= sock.buf.length) return;
          digit = sock.buf[i++];
          rem += (digit & 127) * multiplier;
          multiplier *= 128;
          loops += 1;
          if (loops > 4 || rem > 200000) {
            sock.buf = new Uint8Array(0);
            fail(sock);
            return;
          }
          if ((digit & 128) === 0) break;
        }
        if (sock.buf.length < i + rem) return;
        var body = sock.buf.slice(i, i + rem);
        var type = sock.buf[0] >> 4;
        var flags = sock.buf[0] & 15;
        sock.buf = sock.buf.slice(i + rem);
        handlePacket(sock, type, flags, body);
      }
    }
    function fail(sock) {
      if (sock.ws) {
        try { sock.ws.close(); } catch (e) {}
      }
    }
    function connectSocket(sock) {
      if (sock.dead) return;
      sock.attempting = true;
      sock.open = false;
      sock.buf = new Uint8Array(0);
      var ws;
      try {
        ws = new WebSocket(sock.url, ["mqtt"]);
      } catch (e) {
        sock.attempting = false;
        sock.failedOnce = true;
        scheduleRetry(sock);
        queueEmit();
        return;
      }
      sock.ws = ws;
      ws.binaryType = "arraybuffer";
      if (sock.connectTimer) clearTimeout(sock.connectTimer);
      sock.connectTimer = setTimeout(function () { fail(sock); }, 8000);
      ws.onopen = function () {
        sock.clientId = rid("r");
        sendRaw(sock, connectPacket(sock.clientId));
      };
      ws.onmessage = function (ev) {
        var chunk = typeof ev.data === "string" ? utf8(ev.data) : new Uint8Array(ev.data);
        sock.buf = sock.buf && sock.buf.length ? concat(sock.buf, chunk) : chunk;
        drain(sock);
      };
      ws.onerror = function () {};
      ws.onclose = function () {
        sock.open = false;
        sock.attempting = false;
        sock.failedOnce = true;
        sock.ws = null;
        if (sock.connectTimer) clearTimeout(sock.connectTimer);
        if (sock.pingTimer) clearInterval(sock.pingTimer);
        sock.pingTimer = 0;
        if (!sock.dead) scheduleRetry(sock);
        queueEmit();
      };
    }
    function scheduleRetry(sock) {
      if (sock.dead) return;
      sock.failCount = (sock.failCount || 0) + 1;
      var delay = Math.min(15000, 1000 * Math.pow(2, Math.min(4, sock.failCount)));
      if (sock.retryTimer) clearTimeout(sock.retryTimer);
      sock.retryTimer = setTimeout(function () {
        sock.retryTimer = 0;
        connectSocket(sock);
      }, delay);
    }
    function start() {
      if (sockets.length) return;
      for (var i = 0; i < BROKERS.length; i++) {
        sockets.push({
          url: BROKERS[i],
          clientId: rid("r"),
          open: false,
          attempting: false,
          failedOnce: false,
          failCount: 0,
          dead: false,
          buf: new Uint8Array(0),
          ws: null,
          seq: 1,
          nextId: function () {
            this.seq = this.seq >= 65535 ? 1 : this.seq + 1;
            return this.seq;
          }
        });
      }
      for (var j = 0; j < sockets.length; j++) connectSocket(sockets[j]);
      queueEmit();
    }
    function stop() {
      for (var i = 0; i < sockets.length; i++) {
        var sock = sockets[i];
        sock.dead = true;
        if (sock.retryTimer) clearTimeout(sock.retryTimer);
        if (sock.connectTimer) clearTimeout(sock.connectTimer);
        if (sock.pingTimer) clearInterval(sock.pingTimer);
        if (sock.ws && sock.ws.readyState === 1) {
          sendRaw(sock, new Uint8Array([0xE0, 0x00]));
          try { sock.ws.close(); } catch (e) {}
        } else if (sock.ws) {
          try { sock.ws.close(); } catch (e2) {}
        }
      }
      sockets = [];
    }
    self.anyOpen = function () {
      for (var i = 0; i < sockets.length; i++) if (sockets[i].open) return true;
      return false;
    };
    self.anyAttempting = function () {
      for (var i = 0; i < sockets.length; i++) if (sockets[i].attempting) return true;
      return false;
    };
    return self;
  }

  function poolStatus() {
    if (!pool) return listeners.length || host || watch ? "connecting" : "offline";
    if (pool.anyOpen()) {
      everOnline = true;
      offlineSince = 0;
      return "online";
    }
    if (!everOnline) return pool.anyAttempting() ? "connecting" : "offline";
    if (!offlineSince) offlineSince = Date.now();
    if (Date.now() - offlineSince < 8000) return "connecting";
    return "offline";
  }
  function roomList() {
    var list = [];
    var ids = Object.keys(rooms);
    for (var i = 0; i < ids.length; i++) list.push(rooms[ids[i]]);
    list.sort(function (a, b) { return (b.startedAt || 0) - (a.startedAt || 0); });
    return list;
  }
  var emitTimer = 0;
  function queueEmit() {
    if (emitTimer) return;
    emitTimer = setTimeout(function () {
      emitTimer = 0;
      var status = poolStatus();
      var list = roomList();
      for (var i = 0; i < listeners.length; i++) {
        try { listeners[i](list, status); } catch (e) {}
      }
      pushHostStatus();
      pushWatchNet();
    }, 40);
  }
  function ensurePool() {
    if (stopTimer) {
      clearTimeout(stopTimer);
      stopTimer = 0;
    }
    if (!pool) {
      everOnline = false;
      offlineSince = 0;
      pool = createPool();
      pool.subscribe(INFO_FILTER);
      pool.start();
    }
  }
  function maybeStopPool() {
    if (host || watch || listeners.length) return;
    if (stopTimer) clearTimeout(stopTimer);
    stopTimer = setTimeout(function () {
      stopTimer = 0;
      if (host || watch || listeners.length) return;
      if (pool) {
        pool.stop();
        pool = null;
      }
      rooms = {};
      sideRoom = "";
    }, 400);
  }
  function clearSide() {
    if (!sideRoom || !pool) {
      sideRoom = "";
      return;
    }
    pool.unsubscribe(topic(sideRoom, "signal"));
    pool.unsubscribe(topic(sideRoom, "chat"));
    sideRoom = "";
  }
  function subscribeRoom(roomId) {
    if (!pool || !roomId) return;
    if (sideRoom && sideRoom !== roomId) clearSide();
    pool.subscribe(topic(roomId, "signal"));
    pool.subscribe(topic(roomId, "chat"));
    sideRoom = roomId;
  }
  function myId() {
    if (host) return host.hostId;
    if (watch) return watch.watchId;
    return "";
  }
  function sendSignal(msg) {
    var roomId = host ? host.roomId : watch ? watch.roomId : "";
    if (!roomId || !pool) return;
    msg.mid = rid("m");
    remember(msg.mid);
    pool.publish(topic(roomId, "signal"), JSON.stringify(msg), false);
  }
  function cleanRoom(info) {
    if (!info || typeof info !== "object") return null;
    var id = String(info.id || "");
    if (!/^[a-z0-9-]{8,64}$/.test(id)) return null;
    var hostId = String(info.hostId || "");
    if (!/^[a-z0-9]{4,40}$/.test(hostId)) return null;
    var beat = Number(info.beat);
    if (!beat || beat - Date.now() > 120000) return null;
    var handle = String(info.handle || "").replace(/[^A-Za-z0-9_]/g, "").slice(0, 20);
    var accent = /^[a-z]{3,16}$/.test(info.accent || "") ? info.accent : "crimson";
    return {
      id: id,
      title: plain(info.title, 80) || "Roses live",
      name: plain(info.name, 40) || "Creator",
      handle: handle,
      accent: accent,
      avatar: Math.max(0, Math.min(8, parseInt(info.avatar, 10) || 0)),
      mode: info.mode === "camera" ? "camera" : "studio",
      viewers: Math.max(0, Math.min(MAX_VIEWERS, parseInt(info.viewers, 10) || 0)),
      roses: Math.max(0, Math.min(1000000, parseInt(info.roses, 10) || 0)),
      goal: Math.max(0, Math.min(1000000, parseInt(info.goal, 10) || 0)),
      hostId: hostId,
      startedAt: Number(info.startedAt) || beat,
      beat: beat
    };
  }
  function notifyGone(id) {
    if (watch && watch.roomId === id && watch.hooks.onEnded) {
      try { watch.hooks.onEnded(); } catch (e) {}
    }
  }
  function rememberTomb(id, beat) {
    var next = Math.max(tombs[id] || 0, beat || 0);
    if (next) tombs[id] = next;
  }
  function dropRoom(id, beat) {
    rememberTomb(id, beat || (rooms[id] && rooms[id].beat) || 0);
    if (!rooms[id]) return;
    delete rooms[id];
    queueEmit();
    notifyGone(id);
  }
  function upsertRoom(id, payload) {
    if (!/^[a-z0-9-]{8,64}$/.test(id)) return;
    if (!payload) {
      dropRoom(id, 0);
      return;
    }
    var info = null;
    try { info = JSON.parse(payload); } catch (e) { return; }
    if (info && info.ended) {
      dropRoom(id, Number(info.beat) || 0);
      return;
    }
    var clean = cleanRoom(info);
    if (!clean || clean.id !== id || Date.now() - clean.beat > STALE_MS) {
      if (rooms[id]) dropRoom(id, clean && clean.beat);
      return;
    }
    if (tombs[id] && clean.beat <= tombs[id]) return;
    if (tombs[id]) delete tombs[id];
    var prev = rooms[id];
    if (prev && prev.beat > clean.beat) return;
    if (prev && prev.beat === clean.beat && prev.viewers === clean.viewers && prev.roses === clean.roses && prev.goal === clean.goal && prev.title === clean.title && prev.name === clean.name && prev.mode === clean.mode) return;
    rooms[id] = clean;
    queueEmit();
    if (watch && watch.roomId === id && watch.hooks.onMeta) {
      try { watch.hooks.onMeta(clean); } catch (e2) {}
    }
  }
  function splitTopic(name) {
    var marker = "/room/";
    var at = name.indexOf(marker);
    if (at < 0) return null;
    var rest = name.slice(at + marker.length);
    var slash = rest.indexOf("/");
    if (slash < 1) return null;
    return { id: rest.slice(0, slash), leaf: rest.slice(slash + 1) };
  }
  function onIncoming(name, payload) {
    var part = splitTopic(name);
    if (!part) return;
    if (part.leaf === "info") {
      upsertRoom(part.id, payload);
      return;
    }
    if (!payload) return;
    var msg = null;
    try { msg = JSON.parse(payload); } catch (e) { return; }
    if (!msg || typeof msg !== "object") return;
    var mid = msg.mid || msg.id;
    if (duplicate(mid)) return;
    if (part.leaf === "signal") {
      if (host && host.roomId === part.id) onHostSignal(msg);
      else if (watch && watch.roomId === part.id) onWatchSignal(msg);
      return;
    }
    if (part.leaf === "chat") onChat(part.id, msg);
  }
  var rate = {};
  function allowed(from) {
    var me = myId();
    if (!from || from === me) return true;
    var now = Date.now();
    var list = rate[from] || [];
    var next = [];
    for (var i = 0; i < list.length; i++) if (now - list[i] < 4000) next.push(list[i]);
    if (next.length >= 6) {
      rate[from] = next;
      return false;
    }
    next.push(now);
    rate[from] = next;
    return true;
  }
  function onChat(roomId, msg) {
    var active = (host && host.roomId === roomId) || (watch && watch.roomId === roomId);
    if (!active || !allowed(msg.from)) return;
    if (msg.kind === "rose") {
      var rose = { id: plain(msg.id, 48), name: plain(msg.name, 40) || "Creator", from: plain(msg.from, 40) };
      var roseHook = host && host.roomId === roomId ? host.hooks.onRose : watch.hooks.onRose;
      if (roseHook) try { roseHook(rose); } catch (e) {}
      return;
    }
    if (msg.kind === "react") {
      var reactName = msg.react === "fire" || msg.react === "heart" || msg.react === "rose" ? msg.react : "";
      if (!reactName) return;
      var reactHook = host && host.roomId === roomId ? host.hooks.onReact : (watch && watch.hooks.onReact);
      if (reactHook) try { reactHook({ id: plain(msg.id, 48), name: plain(msg.name, 40) || "Creator", react: reactName, from: plain(msg.from, 40) }); } catch (eReact) {}
      return;
    }
    if (msg.kind === "hide") {
      var target = plain(msg.target, 48);
      if (!target) return;
      if (watch && watch.roomId === roomId && msg.from !== watch.hostId) return;
      var hideHook = host && host.roomId === roomId ? host.hooks.onHide : (watch && watch.hooks.onHide);
      if (hideHook) try { hideHook({ id: target }); } catch (eHide) {}
      return;
    }
    if (msg.kind === "here" || msg.kind === "gone") {
      var presenceHook = host && host.roomId === roomId ? host.hooks.onPresence : (watch && watch.hooks.onPresence);
      if (presenceHook) {
        try {
          presenceHook({
            kind: msg.kind,
            name: plain(msg.name, 40) || "Creator",
            handle: String(msg.handle || "").replace(/[^A-Za-z0-9_]/g, "").slice(0, 20),
            from: plain(msg.from, 40)
          });
        } catch (eHere) {}
      }
      return;
    }
    var text = plain(msg.text, 280);
    if (!text) return;
    var chat = {
      id: plain(msg.id, 48),
      name: plain(msg.name, 40) || "Creator",
      handle: String(msg.handle || "").replace(/[^A-Za-z0-9_]/g, "").slice(0, 20),
      text: text,
      at: Number(msg.at) || Date.now(),
      from: plain(msg.from, 40)
    };
    var chatHook = host && host.roomId === roomId ? host.hooks.onChat : watch.hooks.onChat;
    if (chatHook) try { chatHook(chat); } catch (e2) {}
  }

  function iceJSON(candidate) {
  if (!candidate) return null;
  if (candidate.toJSON) return candidate.toJSON();
  return {
    candidate: candidate.candidate,
    sdpMid: candidate.sdpMid,
    sdpMLineIndex: candidate.sdpMLineIndex,
    usernameFragment: candidate.usernameFragment
  };
}
function peerUp(pc) {
    if (!pc) return false;
    if (pc.connectionState === "connected") return true;
    return pc.iceConnectionState === "connected" || pc.iceConnectionState === "completed";
  }
  function limitBitrate(pc) {
    if (!pc.getSenders) return;
    var senders = pc.getSenders();
    for (var i = 0; i < senders.length; i++) {
      var sender = senders[i];
      if (!sender.track || sender.track.kind !== "video" || !sender.getParameters || !sender.setParameters) continue;
      try {
        var params = sender.getParameters();
        if (!params.encodings || !params.encodings.length) params.encodings = [{}];
        params.encodings[0].maxBitrate = 700000;
        var pending = sender.setParameters(params);
        if (pending && pending.catch) pending.catch(function () {});
      } catch (e) {}
    }
  }
  function countUp() {
    if (!host) return 0;
    var n = 0;
    var ids = Object.keys(host.peers);
    for (var i = 0; i < ids.length; i++) if (peerUp(host.peers[ids[i]].pc)) n += 1;
    return n;
  }
  function reportViewers() {
    if (!host) return;
    var n = countUp();
    if (n === host.viewers) return;
    host.viewers = n;
    host.meta.viewers = n;
    if (host.hooks.onViewers) {
      try { host.hooks.onViewers(n); } catch (e) {}
    }
    scheduleInfo();
  }
  function dropViewer(id) {
    if (!host || !host.peers[id]) return;
    try { host.peers[id].pc.close(); } catch (e) {}
    delete host.peers[id];
    reportViewers();
  }
  function flushIce(peer) {
    var queued = peer.ice || [];
    peer.ice = [];
    for (var i = 0; i < queued.length; i++) {
      peer.pc.addIceCandidate(queued[i]).catch(function () {});
    }
  }
  function onPeerState(id, pc) {
    if (!host || !host.peers[id] || host.peers[id].pc !== pc) return;
    var failed = pc.connectionState === "failed" || pc.connectionState === "closed" || pc.iceConnectionState === "failed";
    if (failed) {
      dropViewer(id);
      return;
    }
    if (pc.connectionState === "disconnected" || pc.iceConnectionState === "disconnected") {
      setTimeout(function () {
        if (!host || !host.peers[id] || host.peers[id].pc !== pc) return;
        if (pc.connectionState === "disconnected" || pc.iceConnectionState === "disconnected" || pc.connectionState === "failed") dropViewer(id);
      }, 8000);
    }
    reportViewers();
  }
  function acceptViewer(viewerId) {
    if (!host || !viewerId || viewerId === host.hostId) return;
    if (!/^[a-z0-9]{4,40}$/.test(viewerId)) return;
    var existing = host.peers[viewerId];
    if (existing && (peerUp(existing.pc) || existing.pc.connectionState === "connecting")) return;
    if (existing) dropViewer(viewerId);
    if (!window.RTCPeerConnection || !host.stream || !host.stream.getTracks().length) return;
    if (countUp() >= MAX_VIEWERS) {
      sendSignal({ type: "full", from: host.hostId, to: viewerId });
      return;
    }
    var pc = new RTCPeerConnection({ iceServers: ICE_SERVERS, bundlePolicy: "max-bundle", rtcpMuxPolicy: "require" });
    var peer = { pc: pc, ice: [], remote: false };
    host.peers[viewerId] = peer;
    var tracks = host.stream.getTracks();
    for (var i = 0; i < tracks.length; i++) pc.addTrack(tracks[i], host.stream);
    pc.onicecandidate = function (ev) {
      if (!host || !host.peers[viewerId] || host.peers[viewerId].pc !== pc) return;
      sendSignal({
        type: "ice",
        from: host.hostId,
        to: viewerId,
        candidate: iceJSON(ev.candidate)
      });
    };
    pc.onconnectionstatechange = function () { onPeerState(viewerId, pc); };
    pc.oniceconnectionstatechange = function () { onPeerState(viewerId, pc); };
    pc.createOffer().then(function (offer) {
      return pc.setLocalDescription(offer);
    }).then(function () {
      limitBitrate(pc);
      if (!host || !host.peers[viewerId] || host.peers[viewerId].pc !== pc || !pc.localDescription) return;
      sendSignal({ type: "offer", from: host.hostId, to: viewerId, sdp: pc.localDescription.sdp });
    }).catch(function () { dropViewer(viewerId); });
  }
  function onHostSignal(msg) {
    if (!host || (msg.to && msg.to !== host.hostId)) return;
    if (msg.type === "join") acceptViewer(String(msg.from || ""));
    else if (msg.type === "answer" && msg.sdp) {
      var peer = host.peers[msg.from];
      if (!peer || peer.remote) return;
      peer.pc.setRemoteDescription({ type: "answer", sdp: String(msg.sdp) }).then(function () {
        peer.remote = true;
        flushIce(peer);
        reportViewers();
      }).catch(function () {});
    } else if (msg.type === "ice" && msg.candidate) {
      var icePeer = host.peers[msg.from];
      if (!icePeer) return;
      if (!icePeer.remote) icePeer.ice.push(msg.candidate);
      else icePeer.pc.addIceCandidate(msg.candidate).catch(function () {});
    } else if (msg.type === "bye") dropViewer(String(msg.from || ""));
  }
  function resetWatchPc() {
    if (!watch || !watch.pc) return;
    try { watch.pc.close(); } catch (e) {}
    watch.pc = null;
    watch.remote = false;
    watch.ice = [];
  }
  function flushWatchIce() {
    if (!watch || !watch.pc) return;
    var queued = watch.ice || [];
    watch.ice = [];
    for (var i = 0; i < queued.length; i++) watch.pc.addIceCandidate(queued[i]).catch(function () {});
  }
  function watchState(pc) {
    if (!watch || watch.pc !== pc) return;
    var failed = pc.connectionState === "failed" || pc.iceConnectionState === "failed";
    if (!failed) return;
    if (watch.hooks.onStatus) watch.hooks.onStatus(watch.gotTrack ? "dropped" : "novideo");
  }
  function onWatchSignal(msg) {
    if (!watch || (msg.to && msg.to !== watch.watchId)) return;
    if (msg.type === "full") {
      watch.full = true;
      if (watch.hooks.onFull) try { watch.hooks.onFull(); } catch (e) {}
      if (watch.hooks.onStatus) watch.hooks.onStatus("full");
      return;
    }
    if (msg.type === "ice") {
      if (!msg.candidate) return;
      if (!watch.pc || !watch.remote) watch.ice.push(msg.candidate);
      else watch.pc.addIceCandidate(msg.candidate).catch(function () {});
      return;
    }
    if (msg.type !== "offer" || !msg.sdp || watch.full) return;
    if (watch.pc && peerUp(watch.pc)) return;
    if (!window.RTCPeerConnection) {
      if (watch.hooks.onStatus) watch.hooks.onStatus("novideo");
      return;
    }
    resetWatchPc();
    var pc = new RTCPeerConnection({ iceServers: ICE_SERVERS, bundlePolicy: "max-bundle", rtcpMuxPolicy: "require" });
    watch.pc = pc;
    pc.onicecandidate = function (ev) {
      if (!watch || watch.pc !== pc) return;
      sendSignal({
        type: "ice",
        from: watch.watchId,
        to: watch.hostId,
        candidate: iceJSON(ev.candidate)
      });
    };
    pc.ontrack = function (ev) {
      if (!watch || watch.pc !== pc) return;
      var stream = ev.streams && ev.streams[0] ? ev.streams[0] : watch.inbound;
      if (!stream) stream = new MediaStream();
      if (ev.track && stream.getTracks().indexOf(ev.track) < 0) stream.addTrack(ev.track);
      watch.inbound = stream;
      watch.gotTrack = true;
      if (watch.hooks.onStream) try { watch.hooks.onStream(stream); } catch (e) {}
      if (watch.hooks.onStatus) watch.hooks.onStatus("playing");
    };
    pc.onconnectionstatechange = function () { watchState(pc); };
    pc.oniceconnectionstatechange = function () { watchState(pc); };
    pc.setRemoteDescription({ type: "offer", sdp: String(msg.sdp) }).then(function () {
      if (!watch || watch.pc !== pc) return null;
      watch.remote = true;
      flushWatchIce();
      return pc.createAnswer();
    }).then(function (answer) {
      if (!answer || !watch || watch.pc !== pc) return null;
      return pc.setLocalDescription(answer);
    }).then(function () {
      if (!watch || watch.pc !== pc || !pc.localDescription) return;
      sendSignal({ type: "answer", from: watch.watchId, to: watch.hostId, sdp: pc.localDescription.sdp });
    }).catch(function () {
      if (watch && watch.hooks.onStatus) watch.hooks.onStatus("novideo");
    });
  }
  function pokeJoin() {
    if (!watch || watch.closed || watch.full) return;
    if (watch.pc && (peerUp(watch.pc) || watch.pc.connectionState === "connecting" || watch.pc.connectionState === "connected")) return;
    watch.tries = (watch.tries || 0) + 1;
    if (watch.tries > 6 && !watch.gotTrack) {
      if (watch.hooks.onStatus) watch.hooks.onStatus(poolStatus() === "offline" ? "offline" : "novideo");
      return;
    }
    if (!watch.hostId) return;
    sendSignal({ type: "join", from: watch.watchId, to: watch.hostId });
    if (watch.hooks.onStatus && !watch.gotTrack && !watch.full) watch.hooks.onStatus("joining");
  }
  function pushWatchNet() {
    if (!watch || watch.gotTrack || watch.full || !watch.hooks.onStatus) return;
    var status = poolStatus();
    if (status === "offline") watch.hooks.onStatus("offline");
  }
  function sendInfo() {
    if (!host || host.closed || !pool) return;
    host.meta.viewers = host.viewers || 0;
    host.meta.beat = Date.now();
    host.meta.roses = host.meta.roses || 0;
    host.meta.hostId = host.hostId;
    var n = pool.publish(topic(host.roomId, "info"), JSON.stringify(host.meta), true);
    if (n > 0) host.announced = true;
    pushHostStatus();
  }
  function scheduleInfo() {
    if (!host || host.closed) return;
    if (infoTimer) return;
    infoTimer = setTimeout(function () {
      infoTimer = 0;
      sendInfo();
    }, 350);
  }
  function pushHostStatus() {
    if (!host || host.closed || !host.hooks.onStatus) return;
    var status = poolStatus();
    var next = "listing";
    if (status === "offline") next = "offline";
    else if (status === "online" && host.announced) next = "public";
    if (host.lastStatus === next) return;
    host.lastStatus = next;
    try { host.hooks.onStatus(next); } catch (e) {}
  }
  function closeHostPeers() {
    if (!host) return;
    var ids = Object.keys(host.peers);
    for (var i = 0; i < ids.length; i++) {
      try { host.peers[ids[i]].pc.close(); } catch (e) {}
    }
    host.peers = {};
  }

  function openDirectory(listener) {
    if (typeof listener !== "function") return function () {};
    listeners.push(listener);
    ensurePool();
    var on = true;
    setTimeout(function () {
      if (!on) return;
      try { listener(roomList(), poolStatus()); } catch (e) {}
    }, 0);
    return function () {
      if (!on) return;
      on = false;
      var idx = listeners.indexOf(listener);
      if (idx >= 0) listeners.splice(idx, 1);
      maybeStopPool();
    };
  }
  function beginHost(meta, hooks) {
    endHost();
    ensurePool();
    var roomId = String(meta && meta.roomId || "");
    if (!/^[a-z0-9-]{8,64}$/.test(roomId)) roomId = rid("live").slice(0, 20);
    var stream = meta && meta.stream ? meta.stream : null;
    host = {
      roomId: roomId,
      hostId: rid("h"),
      stream: stream,
      peers: {},
      viewers: 0,
      announced: false,
      closed: false,
      lastStatus: "",
      hooks: hooks || {},
      meta: {
        id: roomId,
        title: plain(meta && meta.title, 80) || "Roses live",
        name: plain(meta && meta.name, 40) || "Creator",
        handle: String(meta && meta.handle || "").replace(/[^A-Za-z0-9_]/g, "").slice(0, 20),
        accent: /^[a-z]{3,16}$/.test(meta && meta.accent || "") ? meta.accent : "crimson",
        avatar: Math.max(0, Math.min(8, parseInt(meta && meta.avatar, 10) || 0)),
        mode: meta && meta.mode === "camera" ? "camera" : "studio",
        viewers: 0,
        roses: Math.max(0, parseInt(meta && meta.roses, 10) || 0),
        goal: Math.max(0, Math.min(1000000, parseInt(meta && meta.goal, 10) || 0)),
        hostId: "",
        startedAt: Number(meta && meta.startedAt) || Date.now(),
        beat: Date.now()
      }
    };
    host.meta.hostId = host.hostId;
    host.meta.roomId = roomId;
    host.meta.id = roomId;
    subscribeRoom(roomId);
    sendInfo();
    host.beatTimer = setInterval(function () {
      if (host && !host.closed) sendInfo();
    }, HEARTBEAT_MS);
    pushHostStatus();
    return { roomId: roomId, hostId: host.hostId };
  }
  function updateHost(partial) {
    if (!host || host.closed || !partial) return;
    if (partial.roses != null) host.meta.roses = Math.max(0, parseInt(partial.roses, 10) || 0);
    if (partial.goal != null) host.meta.goal = Math.max(0, Math.min(1000000, parseInt(partial.goal, 10) || 0));
    if (partial.title) host.meta.title = plain(partial.title, 80) || host.meta.title;
    scheduleInfo();
  }
  function endHost() {
    if (!host) return;
    var current = host;
    current.closed = true;
    if (current.beatTimer) clearInterval(current.beatTimer);
    if (infoTimer) {
      clearTimeout(infoTimer);
      infoTimer = 0;
    }
    closeHostPeers();
    host = null;
    if (pool) pool.publish(topic(current.roomId, "info"), "", true);
    if (sideRoom === current.roomId && !watch) clearSide();
    maybeStopPool();
  }
  function beginWatch(room, hooks) {
    endWatch();
    if (!room || !room.id) return;
    ensurePool();
    watch = {
      roomId: String(room.id),
      hostId: String(room.hostId || ""),
      watchId: rid("w"),
      hooks: hooks || {},
      pc: null,
      ice: [],
      remote: false,
      inbound: null,
      gotTrack: false,
      full: false,
      tries: 0,
      closed: false
    };
    subscribeRoom(watch.roomId);
    if (watch.hooks.onStatus) watch.hooks.onStatus(poolStatus() === "offline" ? "offline" : "joining");
    pokeJoin();
    watch.joinTimer = setInterval(pokeJoin, 3000);
    watch.frameTimer = setInterval(readFrames, 1000);
  }
  function readFrames() {
    if (!watch || watch.closed || !watch.pc || !watch.pc.getStats) return;
    watch.pc.getStats().then(function (stats) {
      if (!watch || watch.closed) return;
      var frames = 0;
      stats.forEach(function (report) {
        if (report.type !== "inbound-rtp") return;
        if (report.kind !== "video" && report.mediaType !== "video") return;
        if (typeof report.framesDecoded === "number") frames = Math.max(frames, report.framesDecoded);
      });
      if (watch.hooks.onFrames) {
        try { watch.hooks.onFrames(frames); } catch (e) {}
      }
    }).catch(function () {});
  }
  function retryWatch() {
    if (!watch || watch.closed) return false;
    watch.full = false;
    watch.gotTrack = false;
    watch.tries = 0;
    watch.inbound = null;
    resetWatchPc();
    if (watch.hooks.onStatus) watch.hooks.onStatus(poolStatus() === "offline" ? "offline" : "joining");
    pokeJoin();
    return true;
  }
  function replaceHostStream(stream, mode) {
    if (!host || host.closed || !stream || !stream.getTracks) return null;
    host.stream = stream;
    if (mode === "camera" || mode === "studio") host.meta.mode = mode;
    var rejoin = false;
    var ids = Object.keys(host.peers);
    var tracks = stream.getTracks();
    for (var i = 0; i < ids.length; i++) {
      var peer = host.peers[ids[i]];
      if (!peer || !peer.pc || !peer.pc.getSenders) continue;
      var senders = peer.pc.getSenders();
      var missing = false;
      var t;
      for (t = 0; t < tracks.length; t++) {
        var found = false;
        for (var s = 0; s < senders.length; s++) {
          if (senders[s].track && senders[s].track.kind === tracks[t].kind) found = true;
        }
        if (!found) missing = true;
      }
      if (missing) {
        try { peer.pc.close(); } catch (e) {}
        delete host.peers[ids[i]];
        rejoin = true;
        continue;
      }
      for (t = 0; t < tracks.length; t++) {
        for (var s2 = 0; s2 < senders.length; s2++) {
          if (!senders[s2].track || senders[s2].track.kind !== tracks[t].kind || !senders[s2].replaceTrack) continue;
          var pending = senders[s2].replaceTrack(tracks[t]);
          if (pending && pending.catch) pending.catch(function () {});
        }
      }
    }
    if (rejoin) reportViewers();
    scheduleInfo();
    return { rejoin: rejoin };
  }
  function endWatch() {
    if (!watch) return;
    var current = watch;
    if (current.displayName && pool) {
      pool.publish(topic(current.roomId, "chat"), JSON.stringify({
        kind: "gone",
        id: rid("p"),
        from: current.watchId,
        name: current.displayName,
        handle: current.displayHandle || "",
        mid: rid("m")
      }), false);
    }
    current.closed = true;
    if (current.joinTimer) clearInterval(current.joinTimer);
    if (current.frameTimer) clearInterval(current.frameTimer);
    watch = null;
    if (pool && current.hostId) {
      pool.publish(topic(current.roomId, "signal"), JSON.stringify({
        type: "bye",
        from: current.watchId,
        to: current.hostId,
        mid: rid("m")
      }), false);
    }
    if (current.pc) {
      try { current.pc.close(); } catch (e) {}
    }
    if (sideRoom === current.roomId && !host) clearSide();
    maybeStopPool();
  }
  function currentRoom() {
    if (host && !host.closed) return host.roomId;
    if (watch && !watch.closed) return watch.roomId;
    return "";
  }
  function sendChat(msg) {
    var roomId = currentRoom();
    if (!roomId || !pool || !msg) return false;
    var body = {
      kind: "chat",
      id: plain(msg.id, 48) || rid("c"),
      from: myId(),
      name: plain(msg.name, 40) || "Creator",
      handle: String(msg.handle || "").replace(/[^A-Za-z0-9_]/g, "").slice(0, 20),
      text: plain(msg.text, 280),
      at: Date.now()
    };
    if (!body.text) return false;
    remember(body.id);
    return pool.publish(topic(roomId, "chat"), JSON.stringify(body), false) > 0;
  }
  function sendRose(msg) {
    var roomId = currentRoom();
    if (!roomId || !pool) return false;
    var body = {
      kind: "rose",
      id: plain(msg && msg.id, 48) || rid("e"),
      from: myId(),
      name: plain(msg && msg.name, 40) || "Creator",
      at: Date.now()
    };
    remember(body.id);
    return pool.publish(topic(roomId, "chat"), JSON.stringify(body), false) > 0;
  }
  function setWatchProfile(name, handle) {
    if (!watch || watch.closed) return;
    watch.displayName = plain(name, 40) || "Creator";
    watch.displayHandle = String(handle || "").replace(/[^A-Za-z0-9_]/g, "").slice(0, 20);
  }
  function sendPresence(kind) {
    if (!watch || watch.closed || !pool) return false;
    var body = {
      kind: kind === "gone" ? "gone" : "here",
      id: rid("p"),
      from: watch.watchId,
      name: watch.displayName || "Creator",
      handle: watch.displayHandle || "",
      mid: rid("m")
    };
    remember(body.id);
    return pool.publish(topic(watch.roomId, "chat"), JSON.stringify(body), false) > 0;
  }
  function sendReact(msg) {
    var roomId = currentRoom();
    if (!roomId || !pool) return false;
    var react = msg && (msg.react === "fire" || msg.react === "heart" || msg.react === "rose") ? msg.react : "";
    if (!react) return false;
    var body = {
      kind: "react",
      react: react,
      id: plain(msg && msg.id, 48) || rid("e"),
      from: myId(),
      name: plain(msg && msg.name, 40) || "Creator",
      mid: rid("m")
    };
    remember(body.id);
    return pool.publish(topic(roomId, "chat"), JSON.stringify(body), false) > 0;
  }
  function sendHide(targetId) {
    var roomId = currentRoom();
    if (!host || host.closed || !roomId || !pool) return false;
    var body = {
      kind: "hide",
      target: plain(targetId, 48),
      id: rid("h"),
      from: host.hostId,
      mid: rid("m")
    };
    if (!body.target) return false;
    remember(body.id);
    return pool.publish(topic(roomId, "chat"), JSON.stringify(body), false) > 0;
  }

  setInterval(function () {
    var now = Date.now();
    var ids = Object.keys(rooms);
    var changed = false;
    for (var i = 0; i < ids.length; i++) {
      if (now - rooms[ids[i]].beat > STALE_MS) {
        var gone = ids[i];
        rememberTomb(gone, rooms[gone].beat);
        delete rooms[gone];
        changed = true;
        notifyGone(gone);
      }
    }
    if (changed) queueEmit();
  }, 5000);

  window.addEventListener("pagehide", function () {
    if (!host || host.closed || !pool) return;
    host.closed = true;
    if (host.beatTimer) clearInterval(host.beatTimer);
    pool.publish(topic(host.roomId, "info"), "", true);
  });

  window.RosesLiveNet = {
    MAX_VIEWERS: MAX_VIEWERS,
    openDirectory: openDirectory,
    beginHost: beginHost,
    updateHost: updateHost,
    replaceHostStream: replaceHostStream,
    endHost: endHost,
    beginWatch: beginWatch,
    retryWatch: retryWatch,
    endWatch: endWatch,
    sendChat: sendChat,
    sendRose: sendRose,
    sendReact: sendReact,
    sendHide: sendHide,
    sendPresence: sendPresence,
    setWatchProfile: setWatchProfile
  };
})();
