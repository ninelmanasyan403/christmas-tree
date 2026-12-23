(function () {
  var TOPIC_SNAP = "greent/ny2026/tree/shared/snap";
  var TOPIC_OP = "greent/ny2026/tree/shared/op";
  var TOPIC_INV = "greent/ny2026/tree/shared/inv";
  var TOPIC_CUSTOM = "greent/ny2026/tree/shared/custom/";
  var encoder = new TextEncoder();
  var decoder = new TextDecoder();

  function encodeRem(n) {
    var out = [];
    do {
      var digit = n % 128;
      n = Math.floor(n / 128);
      if (n > 0) digit |= 128;
      out.push(digit);
    } while (n > 0);
    return out;
  }

  function pack(header, body) {
    var rem = encodeRem(body.length);
    var out = new Uint8Array(1 + rem.length + body.length);
    out[0] = header;
    out.set(rem, 1);
    out.set(body, 1 + rem.length);
    return out;
  }

  function bytesFrom(parts) {
    var len = 0;
    var i;
    for (i = 0; i < parts.length; i++) len += parts[i].length;
    var out = new Uint8Array(len);
    var offset = 0;
    for (i = 0; i < parts.length; i++) {
      out.set(parts[i], offset);
      offset += parts[i].length;
    }
    return out;
  }

  function u16(n) {
    return new Uint8Array([(n >> 8) & 255, n & 255]);
  }

  function buildConnect(clientId) {
    var id = encoder.encode(clientId);
    var proto = encoder.encode("MQTT");
    var body = bytesFrom([
      u16(proto.length),
      proto,
      new Uint8Array([4, 0x02]),
      u16(30),
      u16(id.length),
      id
    ]);
    return pack(0x10, body);
  }

  function buildSubscribe(topic, packetId) {
    var t = encoder.encode(topic);
    var body = bytesFrom([u16(packetId), u16(t.length), t, new Uint8Array([0])]);
    return pack(0x82, body);
  }

  function buildPublish(topic, payload, retain) {
    var t = encoder.encode(topic);
    var p = encoder.encode(payload);
    var body = bytesFrom([u16(t.length), t, p]);
    return pack(retain ? 0x31 : 0x30, body);
  }

  function readRemaining(buf, offset) {
    var multiplier = 1;
    var value = 0;
    var i = offset;
    var encoded = 0;
    while (i < buf.length && encoded < 4) {
      var digit = buf[i];
      i += 1;
      value += (digit & 127) * multiplier;
      multiplier *= 128;
      encoded += 1;
      if ((digit & 128) === 0) return { value: value, next: i };
    }
    return null;
  }

  function readPacket(buf, offset) {
    if (offset >= buf.length) return null;
    var first = buf[offset];
    var type = first >> 4;
    var qos = (first >> 1) & 3;
    var rem = readRemaining(buf, offset + 1);
    if (!rem) return null;
    var end = rem.next + rem.value;
    if (buf.length < end) return null;
    var packet = { type: type, next: end, ok: true, payload: "" };
    if (type === 2) {
      packet.ok = buf[rem.next + 1] === 0;
    } else if (type === 3) {
      var p = rem.next;
      var tlen = (buf[p] << 8) | buf[p + 1];
      p += 2 + tlen;
      if (qos > 0) p += 2;
      packet.payload = decoder.decode(buf.subarray(p, end));
    }
    return packet;
  }

  function concat(a, b) {
    var out = new Uint8Array(a.length + b.length);
    out.set(a, 0);
    out.set(b, a.length);
    return out;
  }

  function createTreeSync(onMessage, onStatus) {
    var clientId = "ct" + Math.random().toString(36).slice(2, 10);
    var ws = null;
    var buffer = new Uint8Array(0);
    var connected = false;
    var packetId = 1;
    var pingTimer = 0;
    var reconnectTimer = 0;
    var watchedCustom = {};
    var bc = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("greent-ny2026-tree") : null;

    if (bc) {
      bc.onmessage = function (event) {
        var msg = event.data;
        if (!msg || msg.by === clientId) return;
        onMessage(msg);
      };
    }

    function sendRaw(bytes) {
      if (ws && ws.readyState === 1) ws.send(bytes);
    }

    function publish(topic, obj, retain) {
      var msg = obj;
      msg.by = clientId;
      if (bc) bc.postMessage(msg);
      if (connected) sendRaw(buildPublish(topic, JSON.stringify(msg), retain));
    }

    function armPing() {
      clearInterval(pingTimer);
      pingTimer = setInterval(function () {
        if (connected) sendRaw(new Uint8Array([0xc0, 0x00]));
      }, 20000);
    }

    function handle(packet) {
      if (packet.type === 2) {
        connected = packet.ok;
        onStatus(packet.ok);
        if (packet.ok) {
          sendRaw(buildSubscribe(TOPIC_SNAP, packetId));
          packetId += 1;
          sendRaw(buildSubscribe(TOPIC_OP, packetId));
          packetId += 1;
          sendRaw(buildSubscribe(TOPIC_INV, packetId));
          packetId += 1;
          sendRaw(buildSubscribe(TOPIC_CUSTOM + "#", packetId));
          packetId += 1;
          Object.keys(watchedCustom).forEach(function (id) {
            sendRaw(buildSubscribe(TOPIC_CUSTOM + id, packetId));
            packetId += 1;
          });
          armPing();
        }
        return;
      }
      if (packet.type !== 3 || !packet.payload) return;
      try {
        var msg = JSON.parse(packet.payload);
        if (!msg) return;
        if (msg.type === "snapshot" || msg.type === "inv-index" || msg.type === "custom" || msg.by !== clientId) onMessage(msg);
      } catch (error) {
        return;
      }
    }

    function consume() {
      var offset = 0;
      while (offset < buffer.length) {
        var packet = readPacket(buffer, offset);
        if (!packet) break;
        offset = packet.next;
        handle(packet);
      }
      buffer = buffer.slice(offset);
    }

    function scheduleReconnect() {
      clearTimeout(reconnectTimer);
      reconnectTimer = setTimeout(connect, 3000);
    }

    function connect() {
      try {
        ws = new WebSocket("wss://broker.hivemq.com:8884/mqtt", ["mqtt"]);
      } catch (error) {
        onStatus(false);
        scheduleReconnect();
        return;
      }
      buffer = new Uint8Array(0);
      ws.binaryType = "arraybuffer";
      ws.onopen = function () {
        sendRaw(buildConnect(clientId));
      };
      ws.onmessage = function (event) {
        buffer = concat(buffer, new Uint8Array(event.data));
        consume();
      };
      ws.onerror = function () {
        onStatus(false);
      };
      ws.onclose = function () {
        connected = false;
        onStatus(false);
        scheduleReconnect();
      };
    }

    return {
      clientId: clientId,
      connect: connect,
      publishItem: function (item) {
        publish(TOPIC_OP, { type: "item", item: item }, false);
      },
      publishSnapshot: function (items) {
        publish(TOPIC_SNAP, { type: "snapshot", items: items }, true);
      },
      publishInvIndex: function (ids, deleted) {
        publish(TOPIC_INV, { type: "inv-index", ids: ids, deleted: deleted || [] }, true);
      },
      publishCustom: function (decor) {
        publish(TOPIC_CUSTOM + decor.id, { type: "custom", decor: decor }, true);
      },
      watchCustom: function (id) {
        if (!id || watchedCustom[id]) return;
        watchedCustom[id] = true;
        if (connected) {
          sendRaw(buildSubscribe(TOPIC_CUSTOM + id, packetId));
          packetId += 1;
        }
      }
    };
  }

  window.createTreeSync = createTreeSync;
})();
