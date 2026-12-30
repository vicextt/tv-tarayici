// Küçük WebSocket katmanı (RFC 6455). TV'deki eski Node sürümü için bağımlılıksız.
var crypto = require('crypto');
var http = require('http');
var https = require('https');
var url = require('url');
var GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
var MAX = 32 * 1024 * 1024;

function buf(x, enc) { return Buffer.alloc ? Buffer.from(x, enc) : new Buffer(x, enc); }
function zeros(n) { return Buffer.alloc ? Buffer.alloc(n) : new Buffer(n); }
function accept(key) { return crypto.createHash('sha1').update(key + GUID).digest('base64'); }

function Conn(sock, isClient, maxIn) {
  var self = this;
  var chunks = [], have = 0, frag = [], fragLen = 0, closed = false;
  maxIn = maxIn || MAX;
  this.onmessage = function () {};
  this.onclose = function () {};

  function frame(op, data) {
    var n = data.length, m = isClient ? 4 : 0, h;
    if (n < 126) { h = zeros(2 + m); h[1] = n; }
    else if (n < 65536) { h = zeros(4 + m); h[1] = 126; h.writeUInt16BE(n, 2); }
    else { h = zeros(10 + m); h[1] = 127; h.writeUInt32BE(0, 2); h.writeUInt32BE(n, 6); }
    h[0] = 0x80 | op;
    if (isClient) {
      h[1] |= 0x80;
      var mask = crypto.randomBytes(4);
      mask.copy(h, h.length - 4);
      for (var i = 0; i < n; i++) data[i] ^= mask[i & 3];
    }
    return Buffer.concat([h, data]);
  }
  function write(op, data) {
    if (closed) return;
    try { sock.write(frame(op, data)); } catch (e) { end(); }
  }
  function end() {
    if (closed) return;
    closed = true;
    try { sock.destroy(); } catch (e) {}
    self.onclose();
  }
  function feed(d) {
    if (closed) return;
    chunks.push(d); have += d.length;
    while (!closed && parse()) {}
  }
  function parse() {
    if (have < 2) return false;
    if (chunks[0].length < 14 && chunks.length > 1) chunks = [Buffer.concat(chunks)];
    var b = chunks[0], len = b[1] & 127, pos = 2;
    if (len === 126) { if (have < 4) return false; len = b.readUInt16BE(2); pos = 4; }
    else if (len === 127) {
      if (have < 10) return false;
      if (b.readUInt32BE(2)) { end(); return false; }
      len = b.readUInt32BE(6); pos = 10;
    }
    if (len + fragLen > maxIn) { end(); return false; }
    var masked = b[1] & 128;
    if (masked) pos += 4;
    if (have < pos + len) return false;
    if (chunks.length > 1) { b = Buffer.concat(chunks); }
    var body = b.slice(pos, pos + len);
    if (masked) {
      body = buf(body);
      for (var i = 0; i < len; i++) body[i] ^= b[pos - 4 + (i & 3)];
    }
    var rest = b.slice(pos + len);
    chunks = rest.length ? [rest] : []; have = rest.length;
    var op = b[0] & 15, fin = b[0] & 128;
    if (op === 8) { end(); return false; }
    if (op === 9) { write(10, buf(body)); return have > 0; }
    if (op === 10) return have > 0;
    frag.push(body); fragLen += len;
    if (fin) {
      var s = Buffer.concat(frag).toString('utf8');
      frag = []; fragLen = 0;
      self.onmessage(s);
    }
    return have > 0;
  }
  this.feed = feed;
  this.send = function (s) { write(1, buf(s, 'utf8')); };
  this.ping = function () { write(9, zeros(0)); };
  this.close = end;
  sock.setNoDelay(true);
  sock.setTimeout(0);
  sock.on('data', feed);
  sock.on('close', end);
  sock.on('end', end);
  sock.on('error', end);
}

exports.serve = function (req, sock, head) {
  var key = req.headers['sec-websocket-key'];
  if (!key) { sock.destroy(); return null; }
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept(key) + '\r\n\r\n');
  var c = new Conn(sock, false, 65536);
  if (head && head.length) setTimeout(function () { c.feed(head); }, 0);
  return c;
};

exports.connect = function (address, cb) {
  var u = url.parse(address), done = false, tls = u.protocol === 'wss:';
  function fin(e, c) { if (!done) { done = true; cb(e, c); } }
  // wss yalnızca TV'nin kendi kumanda kanalı için; sertifikasını TV kendisi imzalar.
  var req = (tls ? https : http).request({
    rejectUnauthorized: false,
    host: u.hostname, port: u.port, path: u.path, agent: false,
    headers: { Connection: 'Upgrade', Upgrade: 'websocket', 'Sec-WebSocket-Version': 13, 'Sec-WebSocket-Key': crypto.randomBytes(16).toString('base64') }
  });
  req.on('upgrade', function (res, sock, head) {
    var c = new Conn(sock, true);
    fin(null, c);
    if (head && head.length) c.feed(head);
  });
  req.on('response', function (res) { res.resume(); fin(new Error('HTTP ' + res.statusCode)); });
  req.on('error', fin);
  req.setTimeout(4000, function () { req.abort(); fin(new Error('zaman aşımı')); });
  req.end();
};
exports.buf = buf;
