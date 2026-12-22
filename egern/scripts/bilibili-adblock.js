// Auto-generated from scripts/bilibili-adblock.js by tools/build_egern.py
// Do not edit manually; edit scripts/bilibili-adblock.js and re-run the generator.
export default async function (ctx) {
  const __BINARY = true;
  const __toObj = (h) => {
    const out = {};
    if (!h) return out;
    if (typeof h.forEach === 'function') {
      h.forEach((v, k) => { out[k] = v; });
    } else if (typeof h === 'object') {
      for (const k in h) out[k] = h[k];
    }
    return out;
  };
  const __readBody = async (msg) => {
    if (!msg) return undefined;
    try {
      if (__BINARY) {
        if (typeof msg.arrayBuffer === 'function') {
          const ab = await msg.arrayBuffer();
          return ab ? new Uint8Array(ab) : new Uint8Array(0);
        }
        if (msg.body instanceof Uint8Array) return msg.body;
        if (msg.body instanceof ArrayBuffer) return new Uint8Array(msg.body);
        return undefined;
      }
      if (typeof msg.text === 'function') return await msg.text();
      return typeof msg.body === 'string' ? msg.body : '';
    } catch (e) {
      return undefined;
    }
  };
  const __hasResp = Boolean(ctx.response);
  let __reqHeadersCache = null;
  let __respHeadersCache = null;
  const __getReqHeaders = () => __reqHeadersCache || (__reqHeadersCache = __toObj(ctx.request && ctx.request.headers));
  const __getRespHeaders = () => __respHeadersCache || (__respHeadersCache = __hasResp ? __toObj(ctx.response.headers) : {});
  const __reqBody = !__hasResp && ctx.request ? await __readBody(ctx.request) : undefined;
  const $request = ctx.request
    ? {
        url: ctx.request.url || '',
        method: ctx.request.method || 'GET',
        get headers() { return __getReqHeaders(); },
        body: __reqBody,
      }
    : { url: '', method: 'GET', headers: {}, body: undefined };
  const __respBody = __hasResp ? await __readBody(ctx.response) : undefined;
  const $response = __hasResp
    ? {
        status: ctx.response.status,
        get headers() { return __getRespHeaders(); },
        body: __respBody,
      }
    : undefined;
  const $env = (ctx && ctx.env) || {};
  const $argument = $env;
  const $persistentStore = {
    read: (k) => (ctx.storage && typeof ctx.storage.get === 'function' ? ctx.storage.get(k) : null),
    write: (v, k) => {
      if (ctx.storage && typeof ctx.storage.set === 'function') {
        ctx.storage.set(k, String(v));
        return true;
      }
      return false;
    },
  };
  let __doneRef = null;
  const __httpCall = (method, opts, cb) => {
    const o = opts && typeof opts === 'object' ? opts : {};
    const url = typeof opts === 'string' ? opts : o.url;
    const headers = o.headers || {};
    const body = o.body;
    // Stash/Surge $httpClient timeout is in seconds; Egern ctx.http expects milliseconds.
    const timeoutSec = Number(o.timeout) > 0 ? Number(o.timeout) : 0;
    const reqOpts = body !== undefined && method !== 'get' ? { headers, body } : { headers };
    if (timeoutSec) reqOpts.timeout = Math.round(timeoutSec * 1000);
    let called = false;
    let timer = null;
    const finish = (err, resp, data) => {
      if (called) return;
      called = true;
      if (timer) clearTimeout(timer);
      try {
        cb(err, resp, data);
      } catch (e) {
        console.log('[egern-wrapper] $httpClient callback error: ' + (e && e.message ? e.message : e));
        if (__doneRef) __doneRef({});
      }
    };
    if (timeoutSec && typeof setTimeout === 'function') {
      timer = setTimeout(() => finish(new Error('timeout'), null, null), timeoutSec * 1000 + 500);
    }
    const run = async () => {
      const fn = ctx.http && typeof ctx.http[method] === 'function' ? ctx.http[method].bind(ctx.http) : null;
      const resp = fn
        ? await fn(url, reqOpts)
        : await fetch(url, Object.assign({ method: method.toUpperCase() }, reqOpts));
      const text = typeof resp.text === 'function' ? await resp.text() : '';
      return [resp, text];
    };
    run().then(
      ([resp, text]) => finish(null, { status: resp.status, headers: __toObj(resp.headers) }, text),
      (err) => finish(err, null, null)
    );
  };
  const __cleanHeaders = (h) => {
    const out = {};
    if (!h) return out;
    for (const k in h) {
      if (k.toLowerCase() !== 'content-length') out[k] = h[k];
    }
    return out;
  };
  const $httpClient = {
    get: (opts, cb) => __httpCall('get', opts, cb),
    post: (opts, cb) => __httpCall('post', opts, cb),
  };
  // Egern-native async compression: gzip/gunzip/deflate/inflate/brotli/unbrotli(Uint8Array)
  // -> Promise<Uint8Array | null>. Stash has no equivalent; scripts feature-detect it.
  const $compress = ctx.compress || undefined;
  let __settled = false;
  let __syncResult;
  let __resolveAsync = null;
  const $done = (res) => {
    if (__settled) return;
    __settled = true;
    const val = res || {};
    if (__resolveAsync) __resolveAsync(val);
    else __syncResult = val;
  };
  __doneRef = $done;
  try {
/**
 * Bilibili iOS App AdBlock & SponsorBlock (Stash response script)
 *
 * One binary-mode script entry serves both kinds of endpoints:
 *  - JSON (decoded from bytes): splash, home feed, story feed, tab layout
 *  - gRPC protobuf:
 *      AdBlock:      View, RelatesFeed, DynAll, SearchAll
 *      SponsorBlock: PlayViewUnite (AD_FRAGMENT strip + duration memo),
 *                    ViewProgress (Chronos bundle + progress bar chapters)
 *
 * Arguments (from the override):
 *  - splash       (default: true)  empty the splash (launch screen) ad lists
 *  - feed         (default: true)  drop ad cards from home / story / dynamic / search feeds
 *  - view         (default: true)  drop the under-player ad and ad cards in related videos
 *  - sponsorBlock (default: true)  skip / mark in-video sponsor segments via bsbsb.top
 *  - hideTabs     (default: false) remove activity tabs, game center and mall entries
 *  - debug        (default: false) log every modification
 */

function parseArguments() {
  const cfg = {
    splash: true,
    feed: true,
    view: true,
    sponsorBlock: true,
    hideTabs: false,
    debug: false,
  };
  const toBool = (v, def) => {
    if (typeof v === 'boolean') return v;
    const s = String(v).trim().toLowerCase();
    if (s === 'true' || s === '1' || s === 'on' || s === 'yes') return true;
    if (s === 'false' || s === '0' || s === 'off' || s === 'no') return false;
    return def;
  };
  const applyObj = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    for (const k in obj) {
      if (k in cfg && obj[k] !== '' && obj[k] !== undefined && obj[k] !== null) {
        cfg[k] = toBool(obj[k], cfg[k]);
      }
    }
  };
  if (typeof $argument !== 'undefined' && $argument) {
    if (typeof $argument === 'object') {
      applyObj($argument);
    } else if (typeof $argument === 'string') {
      const pairs = $argument.split('&');
      for (let i = 0; i < pairs.length; i++) {
        const pair = pairs[i];
        const idx = pair.indexOf('=');
        if (idx === -1) continue;
        const k = pair.slice(0, idx).trim();
        if (k in cfg) cfg[k] = toBool(pair.slice(idx + 1), cfg[k]);
      }
    }
  }
  if (typeof $env === 'object' && $env) applyObj($env);
  if (typeof env === 'object' && env) applyObj(env);
  if (typeof $environment === 'object' && $environment) applyObj($environment);
  return cfg;
}

const CFG = parseArguments();
const RAW_URL = ($request && $request.url) || '';
const Q_IDX = RAW_URL.indexOf('?');
const URL_PATH = Q_IDX === -1 ? RAW_URL : RAW_URL.slice(0, Q_IDX);

let _enc = null;
let _dec = null;
function getEnc() { return _enc || (_enc = new TextEncoder()); }
function getDec() { return _dec || (_dec = new TextDecoder()); }

function log(msg) {
  if (CFG.debug) console.log('[bili-adblock] ' + msg);
}

// ---------------------------------------------------------------------------
// JSON endpoints
// ---------------------------------------------------------------------------

const AD_GOTO_RE = /(^|_)ad(_|$)/;
const TAB_DROP_RE = /^bilibili:\/\/(following\/home_activity_tab|game_center|mall)/;

function isAdItem(item) {
  if (!item || typeof item !== 'object') return false;
  if (item.ad_info) return true;
  const gotoType = item.card_goto || item.goto || '';
  if (gotoType === 'banner' || (gotoType && AD_GOTO_RE.test(String(gotoType)))) return true;
  const cardType = item.card_type || '';
  if (cardType) {
    const s = String(cardType);
    if (s.startsWith('cm_') || s.startsWith('banner')) return true;
  }
  return false;
}

function getJsonRoute(path) {
  if (path.endsWith('/x/v2/splash/list') || path.endsWith('/x/v2/splash/show')) {
    return CFG.splash ? 'splash' : null;
  }
  if (path.endsWith('/x/v2/feed/index') || path.endsWith('/x/v2/feed/index/story')) {
    return CFG.feed ? 'feed' : null;
  }
  if (path.endsWith('/x/resource/show/tab/v2')) {
    return CFG.hideTabs ? 'tab' : null;
  }
  return null;
}

function handleJson(route, obj) {
  const d = obj && obj.data;
  if (!d || typeof d !== 'object') return false;

  if (route === 'splash') {
    let changed = false;
    if (Array.isArray(d.list) && d.list.length > 0) {
      d.list = [];
      changed = true;
    }
    if (Array.isArray(d.show) && d.show.length > 0) {
      d.show = [];
      changed = true;
    }
    if ('max_time' in d && d.max_time !== 0) {
      d.max_time = 0;
      changed = true;
    }
    if (changed) log('splash emptied');
    return changed;
  }

  if (route === 'feed') {
    if (!Array.isArray(d.items) || d.items.length === 0) return false;
    const items = d.items;
    const out = [];
    for (let i = 0; i < items.length; i++) {
      if (!isAdItem(items[i])) out.push(items[i]);
    }
    if (out.length === items.length) return false;
    d.items = out;
    log(`feed: removed ${items.length - out.length} of ${items.length}`);
    return true;
  }

  if (route === 'tab') {
    let changed = false;
    const keys = ['tab', 'top', 'bottom'];
    for (let k = 0; k < keys.length; k++) {
      const key = keys[k];
      const arr = d[key];
      if (!Array.isArray(arr) || arr.length === 0) continue;
      const out = [];
      for (let i = 0; i < arr.length; i++) {
        const t = arr[i];
        if (!t || !TAB_DROP_RE.test(String(t.uri || ''))) out.push(t);
      }
      if (out.length !== arr.length) {
        d[key] = out;
        changed = true;
        log(`tab.${key}: removed ${arr.length - out.length}`);
      }
    }
    return changed;
  }

  return false;
}

// ---------------------------------------------------------------------------
// Zero-allocation Protobuf primitives
// ---------------------------------------------------------------------------

let _vp = 0;

function readVarint(b, i, end) {
  if (i >= end) return -1;
  let c = b[i++];
  if (c < 0x80) { _vp = i; return c; }
  let r = c & 0x7f;
  if (i >= end) return -1;
  c = b[i++];
  r |= (c & 0x7f) << 7;
  if (c < 0x80) { _vp = i; return r; }
  if (i >= end) return -1;
  c = b[i++];
  r |= (c & 0x7f) << 14;
  if (c < 0x80) { _vp = i; return r; }
  if (i >= end) return -1;
  c = b[i++];
  r |= (c & 0x7f) << 21;
  if (c < 0x80) { _vp = i; return r; }
  let mult = 268435456;
  for (let k = 4; k < 10; k++) {
    if (i >= end) return -1;
    c = b[i++];
    if (k === 9 && c > 1) return -1;
    r += (c & 0x7f) * mult;
    if (c < 0x80) { _vp = i; return r; }
    mult *= 128;
  }
  return -1;
}

function skipVarint(b, i, end) {
  const limit = i + 10 < end ? i + 10 : end;
  let p = i;
  while (p < limit) {
    const c = b[p++];
    if (c < 0x80) return p === i + 10 && c > 1 ? -1 : p;
  }
  return -1;
}

function varintSize(n) {
  if (n < 0x80) return 1;
  if (n < 0x4000) return 2;
  if (n < 0x200000) return 3;
  if (n < 0x10000000) return 4;
  return 5;
}

function writeVarintTo(out, off, n) {
  while (n > 0x7f) {
    out[off++] = (n & 0x7f) | 0x80;
    n = Math.floor(n / 128);
  }
  out[off++] = n;
  return off;
}

function writeVarintBig(n) {
  let v = BigInt(n);
  if (v < 0n) v = BigInt.asUintN(64, v);
  const out = [];
  while (v > 0x7fn) {
    out.push(Number((v & 0x7fn) | 0x80n));
    v >>= 7n;
  }
  out.push(Number(v));
  return out;
}

function cat(arrs) {
  let len = 0;
  for (let i = 0; i < arrs.length; i++) len += arrs[i].length;
  const r = new Uint8Array(len);
  let o = 0;
  for (let i = 0; i < arrs.length; i++) {
    r.set(arrs[i], o);
    o += arrs[i].length;
  }
  return r;
}

function varintField(f, n) {
  const tag = f * 8;
  if (n >= 0 && n < 0x10000000) {
    const out = new Uint8Array(varintSize(tag) + varintSize(n));
    const off = writeVarintTo(out, 0, tag);
    writeVarintTo(out, off, n);
    return out;
  }
  const vb = writeVarintBig(n);
  const tLen = varintSize(tag);
  const out = new Uint8Array(tLen + vb.length);
  writeVarintTo(out, 0, tag);
  for (let i = 0; i < vb.length; i++) out[tLen + i] = vb[i];
  return out;
}

function lenField(f, bytes) {
  const tag = f * 8 + 2;
  const tLen = varintSize(tag);
  const lLen = varintSize(bytes.length);
  const out = new Uint8Array(tLen + lLen + bytes.length);
  let off = writeVarintTo(out, 0, tag);
  off = writeVarintTo(out, off, bytes.length);
  out.set(bytes, off);
  return out;
}

function strField(f, s) {
  return lenField(f, getEnc().encode(s));
}

// ---------------------------------------------------------------------------
// Gzip helpers: Stash $utils (sync) or Egern ctx.compress via $compress (async).
// ---------------------------------------------------------------------------

function stashUtil(name) {
  return typeof $utils !== 'undefined' && $utils && typeof $utils[name] === 'function' ? $utils[name] : null;
}

async function egernCompress(name, buf) {
  if (typeof $compress === 'undefined' || !$compress || typeof $compress[name] !== 'function') return null;
  try {
    const out = await $compress[name](buf);
    if (out instanceof Uint8Array) return out;
    if (out instanceof ArrayBuffer) return new Uint8Array(out);
  } catch (e) {
    log(`ctx.compress.${name} failed: ${e && e.message ? e.message : e}`);
  }
  return null;
}

async function gzipBytes(buf) {
  const stash = stashUtil('gzip');
  return stash ? stash(buf) : egernCompress('gzip', buf);
}

async function ungzipBytes(buf) {
  const stash = stashUtil('ungzip');
  return stash ? stash(buf) : egernCompress('gunzip', buf);
}

async function unpackGrpc(raw) {
  if (!raw || raw.length < 5) return null;
  const flag = raw[0];
  if (flag !== 0 && flag !== 1) return null;
  const n = ((raw[1] << 24) | (raw[2] << 16) | (raw[3] << 8) | raw[4]) >>> 0;
  if (5 + n > raw.length) return null;
  const tail = 5 + n < raw.length ? raw.subarray(5 + n) : null;
  let msg;
  if (flag === 1) {
    try {
      msg = await ungzipBytes(raw.slice(5, 5 + n));
    } catch (e) {
      msg = null;
    }
    if (!msg) {
      log('gRPC gunzip unavailable or failed, pass through');
      return null;
    }
  } else {
    msg = raw.subarray(5, 5 + n);
  }
  return { flag, msg, tail };
}

async function packGrpc(flag, msg, tail) {
  const payload = flag === 1 ? await gzipBytes(msg) : msg;
  if (!payload) {
    log('gRPC gzip unavailable or failed, pass through');
    return null;
  }
  const pLen = payload.length;
  const tailLen = tail ? tail.length : 0;
  const out = new Uint8Array(5 + pLen + tailLen);
  out[0] = flag;
  out[1] = (pLen >>> 24) & 0xff;
  out[2] = (pLen >>> 16) & 0xff;
  out[3] = (pLen >>> 8) & 0xff;
  out[4] = pLen & 0xff;
  out.set(payload, 5);
  if (tailLen) out.set(tail, 5 + pLen);
  return out;
}

function cleanResponseHeaders(extra) {
  const src = ($response && $response.headers) || {};
  const headers = {};
  for (const k in src) {
    if (k.toLowerCase() !== 'content-length') headers[k] = src[k];
  }
  return Object.assign(headers, extra);
}

function finishGrpc(out) {
  if (!out) return $done({});
  const headers = cleanResponseHeaders({
    'grpc-status': '0',
    'grpc-message': '',
    'bili-status-code': '0',
  });
  $done({ headers, body: out });
}

// ---------------------------------------------------------------------------
// Zero-copy rope/chunk tree helpers (single allocation at top level)
// ---------------------------------------------------------------------------

function makeLenHeader(f, payloadLen) {
  const tag = f * 8 + 2;
  const hdr = new Uint8Array(varintSize(tag) + varintSize(payloadLen));
  const off = writeVarintTo(hdr, 0, tag);
  writeVarintTo(hdr, off, payloadLen);
  return hdr;
}

function pushSlice(node, buf, s, e) {
  if (e > s) {
    node.parts.push(buf.subarray(s, e));
    node.len += e - s;
  }
}

function pushWrapped(node, f, child) {
  const hdr = makeLenHeader(f, child.len);
  node.parts.push(hdr);
  node.parts.push(child);
  node.len += hdr.length + child.len;
}

function writeChunkTree(out, off, parts) {
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (p instanceof Uint8Array) {
      out.set(p, off);
      off += p.length;
    } else {
      off = writeChunkTree(out, off, p.parts);
    }
  }
  return off;
}

function materialize(node) {
  const out = new Uint8Array(node.len);
  writeChunkTree(out, 0, node.parts);
  return out;
}

async function packGrpcNode(flag, node, tail) {
  if (flag === 1) {
    return await packGrpc(1, materialize(node), tail);
  }
  const pLen = node.len;
  const tailLen = tail ? tail.length : 0;
  const out = new Uint8Array(5 + pLen + tailLen);
  out[0] = 0;
  out[1] = (pLen >>> 24) & 0xff;
  out[2] = (pLen >>> 16) & 0xff;
  out[3] = (pLen >>> 8) & 0xff;
  out[4] = pLen & 0xff;
  writeChunkTree(out, 5, node.parts);
  if (tailLen) out.set(tail, 5 + pLen);
  return out;
}

// ---------------------------------------------------------------------------
// Zero-allocation streaming field dropper (returns chunk tree { parts, len } or null)
// ---------------------------------------------------------------------------

function dropAt(buf, start, end, path, depth, drop, stat) {
  const target = path[depth];
  const isLeaf = depth === path.length - 1;
  let pos = start;
  let node = null;
  let lastCopied = start;

  while (pos < end) {
    const rawStart = pos;
    const key = readVarint(buf, pos, end);
    if (key <= 0) return null;
    const f = Math.floor(key / 8);
    const wt = key & 7;
    if (f === 0) return null;
    pos = _vp;

    if (wt === 0) {
      pos = skipVarint(buf, pos, end);
      if (pos < 0) return null;
    } else if (wt === 1) {
      pos += 8;
      if (pos > end) return null;
    } else if (wt === 5) {
      pos += 4;
      if (pos > end) return null;
    } else if (wt === 2) {
      const n = readVarint(buf, pos, end);
      if (n < 0 || n > end - _vp) return null;
      const valStart = _vp;
      pos = valStart + n;
      if (f === target) {
        if (isLeaf) {
          if (drop(buf, valStart, pos)) {
            if (!node) node = { parts: [], len: 0 };
            pushSlice(node, buf, lastCopied, rawStart);
            lastCopied = pos;
            stat.n++;
          }
        } else {
          const nv = dropAt(buf, valStart, pos, path, depth + 1, drop, stat);
          if (nv) {
            if (!node) node = { parts: [], len: 0 };
            pushSlice(node, buf, lastCopied, rawStart);
            pushWrapped(node, f, nv);
            lastCopied = pos;
          }
        }
      }
    } else {
      return null;
    }
  }

  if (!node) return null;
  pushSlice(node, buf, lastCopied, end);
  return node;
}

// Pre-encoded string for "type.googleapis.com/bilibili.ad.v1." (35 bytes)
// Anchored on rare 'v' (0x76) at offset 32 to avoid false hits on common ASCII letters.
const AD_TYPE_STR = 'type.googleapis.com/bilibili.ad.v1.';

function hasAdAny(buf, start, end) {
  const nLen = AD_TYPE_STR.length;
  const span = end - start;
  if (span < nLen) return false;
  const view = buf.subarray(start, end);
  const maxAnchor = span - 3; // 32 + 3 = 35
  let idx = view.indexOf(0x76, 32); // 'v' at offset 32
  while (idx !== -1 && idx <= maxAnchor) {
    if (view[idx + 1] === 0x31 && view[idx + 2] === 0x2e && view[idx - 1] === 0x2e) {
      const base = idx - 32;
      let ok = true;
      for (let j = 0; j < 31; j++) {
        if (view[base + j] !== AD_TYPE_STR.charCodeAt(j)) {
          ok = false;
          break;
        }
      }
      if (ok) return true;
    }
    idx = view.indexOf(0x76, idx + 1);
  }
  return false;
}

function searchItemIsAd(buf, start, end) {
  let pos = start;
  while (pos < end) {
    const key = readVarint(buf, pos, end);
    if (key <= 0) return false;
    const f = Math.floor(key / 8);
    const wt = key & 7;
    if (f === 0) return false;
    pos = _vp;
    if (wt === 0) {
      pos = skipVarint(buf, pos, end);
      if (pos < 0) return false;
    } else if (wt === 1) {
      pos += 8;
      if (pos > end) return false;
    } else if (wt === 5) {
      pos += 4;
      if (pos > end) return false;
    } else if (wt === 2) {
      const n = readVarint(buf, pos, end);
      if (n < 0 || n > end - _vp) return false;
      const valStart = _vp;
      pos = valStart + n;
      if (f === 3 && n < 32) {
        return AD_GOTO_RE.test(getDec().decode(buf.subarray(valStart, pos)));
      }
    } else {
      return false;
    }
  }
  return false;
}

const VIEW_RELATES_PATH = [1, 2, 2, 22, 1];
const PATH_1 = [1];
const PATH_1_1 = [1, 1];
const PATH_4 = [4];

// Single-pass View handler: strips field 7 (under-player cm) AND [5, 1, 2, 2, 22, 1] (relates ad)
function filterViewMessage(buf) {
  const end = buf.length;
  let pos = 0;
  let node = null;
  let lastCopied = 0;
  let cmCount = 0;
  const relStat = { n: 0 };

  while (pos < end) {
    const rawStart = pos;
    const key = readVarint(buf, pos, end);
    if (key <= 0) return null;
    const f = Math.floor(key / 8);
    const wt = key & 7;
    if (f === 0) return null;
    pos = _vp;

    if (wt === 0) {
      pos = skipVarint(buf, pos, end);
      if (pos < 0) return null;
    } else if (wt === 1) {
      pos += 8;
      if (pos > end) return null;
    } else if (wt === 5) {
      pos += 4;
      if (pos > end) return null;
    } else if (wt === 2) {
      const n = readVarint(buf, pos, end);
      if (n < 0 || n > end - _vp) return null;
      const valStart = _vp;
      pos = valStart + n;
      if (f === 7) {
        if (!node) node = { parts: [], len: 0 };
        pushSlice(node, buf, lastCopied, rawStart);
        lastCopied = pos;
        cmCount++;
      } else if (f === 5) {
        const nv = dropAt(buf, valStart, pos, VIEW_RELATES_PATH, 0, hasAdAny, relStat);
        if (nv) {
          if (!node) node = { parts: [], len: 0 };
          pushSlice(node, buf, lastCopied, rawStart);
          pushWrapped(node, 5, nv);
          lastCopied = pos;
        }
      }
    } else {
      return null;
    }
  }

  if (!node) return null;
  if (CFG.debug) {
    if (cmCount) log(`View: under-player cm x${cmCount}`);
    if (relStat.n) log(`View: relates ad x${relStat.n}`);
  }
  pushSlice(node, buf, lastCopied, end);
  return node;
}

async function handleStaticGrpc(raw) {
  let kind = null;
  if (CFG.view && URL_PATH.endsWith('/bilibili.app.viewunite.v1.View/View')) {
    kind = 'View';
  } else if (CFG.view && URL_PATH.endsWith('/bilibili.app.viewunite.v1.View/RelatesFeed')) {
    kind = 'RelatesFeed';
  } else if (CFG.feed && URL_PATH.endsWith('/bilibili.app.dynamic.v2.Dynamic/DynAll')) {
    kind = 'DynAll';
  } else if (CFG.feed && URL_PATH.endsWith('/bilibili.polymer.app.search.v1.Search/SearchAll')) {
    kind = 'SearchAll';
  }
  if (!kind) return null;

  const g = await unpackGrpc(raw);
  if (!g) return null;

  let out = null;
  if (kind === 'View') {
    out = filterViewMessage(g.msg);
  } else if (kind === 'RelatesFeed') {
    const stat = { n: 0 };
    out = dropAt(g.msg, 0, g.msg.length, PATH_1, 0, hasAdAny, stat);
    if (out) log(`RelatesFeed: relates ad x${stat.n}`);
  } else if (kind === 'DynAll') {
    const stat = { n: 0 };
    out = dropAt(g.msg, 0, g.msg.length, PATH_1_1, 0, hasAdAny, stat);
    if (out) log(`DynAll: dynamic ad x${stat.n}`);
  } else if (kind === 'SearchAll') {
    const stat = { n: 0 };
    out = dropAt(g.msg, 0, g.msg.length, PATH_4, 0, searchItemIsAd, stat);
    if (out) log(`SearchAll: search ad x${stat.n}`);
  }
  return out ? await packGrpcNode(g.flag, out, g.tail) : null;
}

// ---------------------------------------------------------------------------
// SponsorBlock (bsbsb.top)
// ---------------------------------------------------------------------------

const SB_CACHE_KEY = 'bili_sb_cache_v1';
const SB_REQ_META_KEY = 'bili_sb_req_meta_v1';
const SB_LAST_VIDEO_KEY = 'bili_sb_last_video_v1';

function readJsonStore(key) {
  try {
    if (typeof $persistentStore === 'undefined') return {};
    const raw = $persistentStore.read(key);
    return raw ? JSON.parse(raw) : {};
  } catch (e) {
    return {};
  }
}

function writeJsonStore(key, obj) {
  try {
    if (typeof $persistentStore === 'undefined') return;
    $persistentStore.write(JSON.stringify(obj), key);
  } catch (e) {}
}

const REQ_META_MAX_AGE_MS = 15000;
const REQ_META_MAX = 16;

function reqMetaKey() {
  return getReqHeader('x-bili-trace-id');
}

function freshReqMetaList(store, endpoint, now) {
  const list = Array.isArray(store[endpoint]) ? store[endpoint] : [];
  return list.filter((e) => e && now - (e.ts || 0) < REQ_META_MAX_AGE_MS);
}

function saveReqMeta(endpoint, meta) {
  const store = readJsonStore(SB_REQ_META_KEY);
  const now = Date.now();
  const list = freshReqMetaList(store, endpoint, now);
  list.push(Object.assign({}, meta, { key: reqMetaKey(), ts: now }));
  store[endpoint] = list.slice(-REQ_META_MAX);
  writeJsonStore(SB_REQ_META_KEY, store);
}

function takeReqMeta(endpoint) {
  const store = readJsonStore(SB_REQ_META_KEY);
  const list = freshReqMetaList(store, endpoint, Date.now());
  if (list.length === 0) {
    if (store[endpoint] !== undefined) {
      delete store[endpoint];
      writeJsonStore(SB_REQ_META_KEY, store);
    }
    return null;
  }
  const key = reqMetaKey();
  let idx = key ? list.findIndex((e) => e.key === key) : -1;
  if (idx === -1) {
    const keyed = Boolean(key) && list.some((e) => e.key);
    if (keyed || list.length !== 1) return false;
    idx = 0;
  }
  const entry = list.splice(idx, 1)[0];
  store[endpoint] = list;
  writeJsonStore(SB_REQ_META_KEY, store);
  return entry;
}

function saveLastVideo(aid, cid, duration) {
  if (!aid) return;
  writeJsonStore(SB_LAST_VIDEO_KEY, { aid, cid: cid || 0, duration: duration || 0, ts: Date.now() });
}

function loadLastVideo(maxAgeMs) {
  const entry = readJsonStore(SB_LAST_VIDEO_KEY);
  if (entry && entry.aid && Date.now() - (entry.ts || 0) < maxAgeMs) return entry;
  return null;
}

const SB_CACHE_TTL_MS = 10 * 60 * 1000;
const SB_FAIL_TTL_MS = 2 * 60 * 1000;
const SB_TIMEOUT_SEC = 3;
const SB_CACHE_MAX = 20;
const SB_CATEGORIES = '["sponsor","selfpromo"]';
const SB_LABELS = {
  sponsor: '恰饭广告',
  selfpromo: '自我推广',
};

function av2bv(aid) {
  const XOR_CODE = 23442827791579n;
  const MAX_AID = 1n << 51n;
  const BASE = 58n;
  const TABLE = 'FcwAPNKTMug3GV5Lj7EJnHpWsx4tb8haYeviqBz6rkCy12mUSDQX9RdoZf';
  const bytes = ['B', 'V', '1', '0', '0', '0', '0', '0', '0', '0', '0', '0'];
  let idx = 11;
  let tmp = (MAX_AID | BigInt(aid)) ^ XOR_CODE;
  while (tmp !== 0n) {
    bytes[idx--] = TABLE[Number(tmp % BASE)];
    tmp /= BASE;
  }
  [bytes[3], bytes[9]] = [bytes[9], bytes[3]];
  [bytes[4], bytes[7]] = [bytes[7], bytes[4]];
  return bytes.join('');
}

function readSbCache() {
  return readJsonStore(SB_CACHE_KEY);
}

function writeSbCache(cache) {
  try {
    if (typeof $persistentStore === 'undefined') return;
    const keys = Object.keys(cache);
    if (keys.length > SB_CACHE_MAX) {
      keys.sort((a, b) => (cache[a].ts || 0) - (cache[b].ts || 0));
      for (let i = 0; i < keys.length - SB_CACHE_MAX; i++) delete cache[keys[i]];
    }
    $persistentStore.write(JSON.stringify(cache), SB_CACHE_KEY);
  } catch (e) {}
}

function updateCachedDuration(aid, cid, duration) {
  if (!aid || !cid || !duration) return;
  const key = `${aid}:${cid}`;
  const cache = readSbCache();
  const prev = cache[key];
  if (prev && prev.dur === duration) return;
  cache[key] = prev ? Object.assign(prev, { dur: duration }) : { ts: Date.now(), dur: duration };
  writeSbCache(cache);
}

function normalizeSegments(list) {
  if (!Array.isArray(list)) return [];
  const raw = [];
  for (let i = 0; i < list.length; i++) {
    const item = list[i];
    if (!item || !Array.isArray(item.segment) || item.segment.length < 2) continue;
    if (item.actionType && item.actionType !== 'skip') continue;
    const start = Number(item.segment[0]);
    const end = Number(item.segment[1]);
    if (!Number.isFinite(start) || !Number.isFinite(end) || end - start < 2) continue;
    raw.push({
      start,
      end,
      label: SB_LABELS[item.category] || '推广广告',
    });
  }
  raw.sort((a, b) => a.start - b.start);
  const merged = [];
  for (let i = 0; i < raw.length; i++) {
    const seg = raw[i];
    const prev = merged[merged.length - 1];
    if (prev && seg.start <= prev.end + 1) {
      if (seg.end > prev.end) prev.end = seg.end;
    } else {
      merged.push(seg);
    }
  }
  return merged;
}

function fetchSponsorSegments(aid, cid, durationHint, cb, timeoutSec) {
  if (!aid) return cb([], durationHint || 0);
  const key = `${aid}:${cid || 0}`;
  const now = Date.now();
  const cache = readSbCache();
  const hit = cache[key];
  if (hit && Array.isArray(hit.segs) && now - hit.ts < (hit.fail ? SB_FAIL_TTL_MS : SB_CACHE_TTL_MS)) {
    if (durationHint && !hit.dur) {
      hit.dur = durationHint;
      writeSbCache(cache);
    }
    return cb(hit.segs || [], durationHint || hit.dur || 0);
  }

  let bvid;
  try {
    bvid = av2bv(aid);
  } catch (e) {
    return cb([], durationHint || 0);
  }

  let url = `https://bsbsb.top/api/skipSegments?videoID=${encodeURIComponent(bvid)}&categories=${encodeURIComponent(SB_CATEGORIES)}`;
  if (cid) url += `&cid=${cid}`;

  $httpClient.get(
    {
      url,
      headers: {
        origin: 'stash-bili-adblock',
        'x-ext-version': '1.0.0',
      },
      timeout: timeoutSec || SB_TIMEOUT_SEC,
    },
    (err, resp, data) => {
      if (err || !resp || (resp.status !== 200 && resp.status !== 404)) {
        log(`sb lookup failed (${bvid}): ${err || (resp && resp.status)}`);
        const latest = readSbCache();
        const prev = latest[key];
        if (!prev || !Array.isArray(prev.segs) || prev.fail || Date.now() - prev.ts >= SB_CACHE_TTL_MS) {
          latest[key] = { ts: Date.now(), segs: [], dur: durationHint || (prev && prev.dur) || 0, fail: true };
          writeSbCache(latest);
        }
        return cb([], durationHint || 0);
      }
      let segs = [];
      if (resp.status === 200 && data) {
        try {
          segs = normalizeSegments(JSON.parse(data));
        } catch (e) {
          segs = [];
        }
      }
      const latest = readSbCache();
      latest[key] = { ts: Date.now(), segs, dur: durationHint || (latest[key] && latest[key].dur) || 0 };
      writeSbCache(latest);
      if (segs.length > 0) {
        log(`sb hit ${bvid} (cid=${cid}): ${segs.map((s) => `${Math.round(s.start)}-${Math.round(s.end)}s`).join(', ')}`);
      }
      cb(segs, latest[key].dur);
    }
  );
}

function lookupSponsorSegments(aid, cid, durationHint, timeoutSec) {
  return new Promise((resolve) => {
    fetchSponsorSegments(aid, cid, durationHint, (segs, duration) => resolve({ segs, duration }), timeoutSec);
  });
}

// ---------------------------------------------------------------------------
// PlayViewUnite: single-pass AD_FRAGMENT strip + PlayArc duration extraction
// ---------------------------------------------------------------------------

function isAdFragmentVideo(buf, start, end) {
  let pos = start;
  while (pos < end) {
    const key = readVarint(buf, pos, end);
    if (key <= 0) return false;
    const f = Math.floor(key / 8);
    const wt = key & 7;
    if (f === 0) return false;
    pos = _vp;
    if (wt === 0) {
      pos = skipVarint(buf, pos, end);
      if (pos < 0) return false;
    } else if (wt === 1) {
      pos += 8;
      if (pos > end) return false;
    } else if (wt === 5) {
      pos += 4;
      if (pos > end) return false;
    } else if (wt === 2) {
      const n = readVarint(buf, pos, end);
      if (n < 0 || n > end - _vp) return false;
      const valStart = _vp;
      pos = valStart + n;
      if (f === 1) {
        let p2 = valStart;
        while (p2 < pos) {
          const k2 = readVarint(buf, p2, pos);
          if (k2 <= 0) break;
          const f2 = Math.floor(k2 / 8);
          const wt2 = k2 & 7;
          p2 = _vp;
          if (wt2 === 0) {
            const num = readVarint(buf, p2, pos);
            if (num < 0) break;
            p2 = _vp;
            if (f2 === 3 && num === 1) return true;
          } else if (wt2 === 1) {
            p2 += 8;
          } else if (wt2 === 5) {
            p2 += 4;
          } else if (wt2 === 2) {
            const n2 = readVarint(buf, p2, pos);
            if (n2 < 0 || n2 > pos - _vp) break;
            p2 = _vp + n2;
          } else {
            break;
          }
        }
      }
    } else {
      return false;
    }
  }
  return false;
}

async function handlePlayViewUnite(raw) {
  const g = await unpackGrpc(raw);
  if (!g) return null;
  const buf = g.msg;
  const end = buf.length;
  let pos = 0;
  let node = null;
  let lastCopied = 0;
  const adStat = { n: 0 };
  let aid = 0;
  let cid = 0;
  let duration = 0;

  while (pos < end) {
    const rawStart = pos;
    const key = readVarint(buf, pos, end);
    if (key <= 0) break;
    const f = Math.floor(key / 8);
    const wt = key & 7;
    if (f === 0) break;
    pos = _vp;

    if (wt === 0) {
      pos = skipVarint(buf, pos, end);
      if (pos < 0) break;
    } else if (wt === 1) {
      pos += 8;
      if (pos > end) break;
    } else if (wt === 5) {
      pos += 4;
      if (pos > end) break;
    } else if (wt === 2) {
      const n = readVarint(buf, pos, end);
      if (n < 0 || n > end - _vp) break;
      const valStart = _vp;
      pos = valStart + n;
      if (f === 10) {
        const stripped = dropAt(buf, valStart, pos, PATH_1, 0, isAdFragmentVideo, adStat);
        if (stripped) {
          if (!node) node = { parts: [], len: 0 };
          pushSlice(node, buf, lastCopied, rawStart);
          pushWrapped(node, 10, stripped);
          lastCopied = pos;
        }
      } else if (f === 6) {
        let p2 = valStart;
        while (p2 < pos) {
          const k2 = readVarint(buf, p2, pos);
          if (k2 <= 0) break;
          const f2 = Math.floor(k2 / 8);
          const wt2 = k2 & 7;
          p2 = _vp;
          if (wt2 === 0) {
            const num = readVarint(buf, p2, pos);
            if (num < 0) break;
            p2 = _vp;
            if (f2 === 2) aid = num;
            else if (f2 === 3) cid = num;
            else if (f2 === 8) duration = num;
          } else if (wt2 === 1) {
            p2 += 8;
          } else if (wt2 === 5) {
            p2 += 4;
          } else if (wt2 === 2) {
            const n2 = readVarint(buf, p2, pos);
            if (n2 < 0 || n2 > pos - _vp) break;
            p2 = _vp + n2;
          } else {
            break;
          }
        }
      }
    } else {
      break;
    }
  }

  if (aid) saveLastVideo(aid, cid, duration);
  updateCachedDuration(aid, cid, duration);

  if (!node) return null;
  log(`PlayViewUnite: AD_FRAGMENT x${adStat.n}`);
  pushSlice(node, buf, lastCopied, end);
  return await packGrpcNode(g.flag, node, g.tail);
}

// ---------------------------------------------------------------------------
// ViewProgress: patch Chronos bundle (auto-skip) + inject VideoViewPoint chapters
// ---------------------------------------------------------------------------

const CHRONOS_BASE =
  'https://raw.githubusercontent.com/kokoryh/chronos/refs/heads/master/';
const CHRONOS_MAP = {
  '5bca6725b04c018358e69be749f0ee11': '106d21a147f49e9d4ef86e2e8523474f',
  '45b564f5ba1fdd3746406937059addd8': 'e5a968f1a5055bbe5c12e67b100a6dcb',
  'c29bd8f2b64a8f57f49c3622c0f763db': 'ecca73e42e160074e0caf4b3ddb54a52',
  'c218977c14e5dfdafd51edf3ae49ed02': 'f993a054969a4f6ae6b20a65f1292e47',
  '8232ffb6ee43b687b5fe5add5b3e97de': 'feaca416bbc1174b8e935cf87ff8f0b5',
  '325e7073ffc6fb5263682fecdcd1058f': '932002070dc1b51241198a074d2279fc',
  '3a14beddd23328eaddfe9f0eb048d713': '8c3feda2e92bf60e8a7aeade1a231586',
};
const CHRONOS_TARGETS = new Set(Object.values(CHRONOS_MAP));

function getReqHeader(name) {
  const h = ($request && $request.headers) || {};
  const lower = name.toLowerCase();
  for (const k in h) {
    if (k.toLowerCase() === lower) return String(h[k] || '');
  }
  return '';
}

function getBiliVersion() {
  const ua = getReqHeader('user-agent');
  const m = ua.match(/bili-[^/]+\/(\d+)/);
  return m ? Number(m[1]) : 0;
}

function isChronosAirborneSupported() {
  const ver = getBiliVersion();
  return ver > 0 && ver < 91700000;
}

function patchChronosField(buf, start, end) {
  if (!isChronosAirborneSupported()) return null;
  let pos = start;
  let md5 = '';
  const kept = [];
  while (pos < end) {
    const rawStart = pos;
    const key = readVarint(buf, pos, end);
    if (key <= 0) return null;
    const f = Math.floor(key / 8);
    const wt = key & 7;
    if (f === 0) return null;
    pos = _vp;
    let valStart = pos;
    if (wt === 0) {
      pos = skipVarint(buf, pos, end);
      if (pos < 0) return null;
    } else if (wt === 1) {
      pos += 8;
      if (pos > end) return null;
    } else if (wt === 5) {
      pos += 4;
      if (pos > end) return null;
    } else if (wt === 2) {
      const n = readVarint(buf, pos, end);
      if (n < 0 || n > end - _vp) return null;
      valStart = _vp;
      pos = valStart + n;
      if (f === 1 && !md5) md5 = getDec().decode(buf.subarray(valStart, pos)).toLowerCase();
    } else {
      return null;
    }
    if (f !== 1 && f !== 2 && f !== 3) kept.push(buf.subarray(rawStart, pos));
  }
  if (!/^[a-f0-9]{32}$/.test(md5) || CHRONOS_TARGETS.has(md5)) return null;

  let next = CHRONOS_MAP[md5];
  if (!next) {
    const ua = getReqHeader('user-agent');
    if (/\bbili-hd\b/.test(ua)) next = 'e5a968f1a5055bbe5c12e67b100a6dcb';
    else if (/\bbili-inter\b/.test(ua)) next = '8c3feda2e92bf60e8a7aeade1a231586';
    else next = '106d21a147f49e9d4ef86e2e8523474f';
  }
  return cat([strField(1, next), strField(2, CHRONOS_BASE + next + '.zip'), ...kept]);
}

function buildVideoPoints(segs, duration) {
  const points = [];
  let cursor = 0;
  for (let i = 0; i < segs.length; i++) {
    const seg = segs[i];
    const s = Math.floor(seg.start);
    const e = Math.ceil(seg.end);
    if (s > cursor) {
      points.push({ from: cursor, to: s, content: i === 0 ? '正片' : '⏭ 跳过广告' });
    }
    points.push({ from: s, to: e, content: '⏩ ' + seg.label });
    cursor = Math.max(cursor, e);
  }
  if (duration > cursor) {
    points.push({ from: cursor, to: Math.ceil(duration), content: '⏭ 跳过广告' });
  }
  return points.map((p) =>
    lenField(
      1,
      cat([
        varintField(1, 2),
        varintField(2, p.from),
        varintField(3, p.to),
        strField(4, p.content),
      ])
    )
  );
}

async function parseViewProgressReq(rawBody) {
  const reqG = await unpackGrpc(rawBody);
  if (!reqG) return null;
  const buf = reqG.msg;
  const end = buf.length;
  let pos = 0;
  let aid = 0;
  let cid = 0;
  while (pos < end) {
    const key = readVarint(buf, pos, end);
    if (key <= 0) break;
    const f = Math.floor(key / 8);
    const wt = key & 7;
    if (f === 0) break;
    pos = _vp;
    if (wt === 0) {
      const num = readVarint(buf, pos, end);
      if (num < 0) break;
      pos = _vp;
      if (f === 1) aid = num;
      else if (f === 2) cid = num;
    } else if (wt === 1) {
      pos += 8;
    } else if (wt === 5) {
      pos += 4;
    } else if (wt === 2) {
      const n = readVarint(buf, pos, end);
      if (n < 0 || n > end - _vp) break;
      pos = _vp + n;
    } else {
      break;
    }
  }
  return aid ? { aid, cid } : null;
}

const PERM_FIELD = new Uint8Array([0x18, 0x01]); // varintField(3, 1)

function patchGuideField(buf, start, end, segs, duration) {
  let pos = start;
  const gParts = [];
  let hasVP = false;

  while (pos < end) {
    const rawStart = pos;
    const key = readVarint(buf, pos, end);
    if (key <= 0) return null;
    const f = Math.floor(key / 8);
    const wt = key & 7;
    if (f === 0) return null;
    pos = _vp;
    let valStart = pos;
    if (wt === 0) {
      pos = skipVarint(buf, pos, end);
      if (pos < 0) return null;
    } else if (wt === 1) {
      pos += 8;
      if (pos > end) return null;
    } else if (wt === 5) {
      pos += 4;
      if (pos > end) return null;
    } else if (wt === 2) {
      const n = readVarint(buf, pos, end);
      if (n < 0 || n > end - _vp) return null;
      valStart = _vp;
      pos = valStart + n;
    } else {
      return null;
    }

    if (f === 2 && wt === 2) {
      hasVP = true;
      let p2 = valStart;
      const vpParts = [];
      let hasPerm = false;
      while (p2 < pos) {
        const rs2 = p2;
        const k2 = readVarint(buf, p2, pos);
        if (k2 <= 0) return null;
        const f2 = Math.floor(k2 / 8);
        const wt2 = k2 & 7;
        p2 = _vp;
        if (wt2 === 0) {
          p2 = skipVarint(buf, p2, pos);
          if (p2 < 0) return null;
        } else if (wt2 === 1) {
          p2 += 8;
          if (p2 > pos) return null;
        } else if (wt2 === 5) {
          p2 += 4;
          if (p2 > pos) return null;
        } else if (wt2 === 2) {
          const n2 = readVarint(buf, p2, pos);
          if (n2 < 0 || n2 > pos - _vp) return null;
          p2 = _vp + n2;
        } else {
          return null;
        }
        if (f2 === 3 && wt2 === 0) {
          hasPerm = true;
          vpParts.push(PERM_FIELD);
        } else {
          vpParts.push(buf.subarray(rs2, p2));
        }
      }
      for (let i = 0; i < segs.length; i++) {
        const seg = segs[i];
        vpParts.push(
          lenField(
            1,
            cat([
              varintField(1, 2),
              varintField(2, Math.floor(seg.start)),
              varintField(3, Math.ceil(seg.end)),
              strField(4, '⏩ ' + seg.label),
            ])
          )
        );
      }
      if (!hasPerm) vpParts.push(PERM_FIELD);
      gParts.push(lenField(2, cat(vpParts)));
    } else {
      gParts.push(buf.subarray(rawStart, pos));
    }
  }

  if (!hasVP) {
    const pts = buildVideoPoints(segs, duration);
    gParts.push(lenField(2, cat([...pts, PERM_FIELD])));
  }
  return cat(gParts);
}

async function handleViewProgress(raw) {
  const g = await unpackGrpc(raw);
  if (!g) return null;

  let meta = await parseViewProgressReq($request && $request.body);
  if (!meta) {
    const pending = takeReqMeta('ViewProgress');
    if (pending === false) {
      log('ViewProgress: ambiguous request metadata, skip');
      return null;
    }
    meta = pending || loadLastVideo(60000);
  }
  if (!meta || !meta.aid) return null;
  const { aid, cid } = meta;

  const { segs, duration } = await lookupSponsorSegments(aid, cid, 0);
  try {
    const buf = g.msg;
    const end = buf.length;
    let pos = 0;
    let parts = null;
    let lastCopied = 0;
    let hasGuide = false;

    while (pos < end) {
      const rawStart = pos;
      const key = readVarint(buf, pos, end);
      if (key <= 0) return null;
      const f = Math.floor(key / 8);
      const wt = key & 7;
      if (f === 0) return null;
      pos = _vp;
      let valStart = pos;
      if (wt === 0) {
        pos = skipVarint(buf, pos, end);
        if (pos < 0) return null;
      } else if (wt === 1) {
        pos += 8;
        if (pos > end) return null;
      } else if (wt === 5) {
        pos += 4;
        if (pos > end) return null;
      } else if (wt === 2) {
        const n = readVarint(buf, pos, end);
        if (n < 0 || n > end - _vp) return null;
        valStart = _vp;
        pos = valStart + n;
      } else {
        return null;
      }

      if (f === 2 && wt === 2) {
        let nc = null;
        try {
          nc = patchChronosField(buf, valStart, pos);
        } catch (e) {}
        if (nc) {
          if (!parts) parts = [];
          if (rawStart > lastCopied) parts.push(buf.subarray(lastCopied, rawStart));
          parts.push(lenField(2, nc));
          lastCopied = pos;
          log('ViewProgress: patched Chronos bundle');
        }
      } else if (f === 1 && wt === 2 && segs.length > 0) {
        hasGuide = true;
        const ng = patchGuideField(buf, valStart, pos, segs, duration);
        if (ng) {
          if (!parts) parts = [];
          if (rawStart > lastCopied) parts.push(buf.subarray(lastCopied, rawStart));
          parts.push(lenField(1, ng));
          lastCopied = pos;
        }
      }
    }

    if (!hasGuide && segs.length > 0) {
      const pts = buildVideoPoints(segs, duration);
      if (!parts) parts = [];
      if (end > lastCopied) {
        parts.push(buf.subarray(lastCopied, end));
        lastCopied = end;
      }
      parts.push(lenField(1, lenField(2, cat([...pts, PERM_FIELD]))));
    }

    if (!parts) return null;
    if (segs.length > 0) log(`ViewProgress: injected ${segs.length} sponsor chapter(s)`);
    if (end > lastCopied) parts.push(buf.subarray(lastCopied, end));
    return await packGrpc(g.flag, cat(parts), g.tail);
  } catch (e) {
    log('ViewProgress inject err: ' + e.message);
    return null;
  }
}

// ---------------------------------------------------------------------------

(async function main() {
  try {
    // Request stage: capture gRPC request metadata (aid/cid) for Egern http_response
    if (typeof $response === 'undefined' || !$response) {
      if (
        CFG.sponsorBlock &&
        $request &&
        $request.body &&
        (URL_PATH.endsWith('/bilibili.app.viewunite.v1.View/ViewProgress') ||
          URL_PATH.endsWith('/bilibili.app.view.v1.View/ViewProgress'))
      ) {
        const meta = await parseViewProgressReq($request.body);
        if (meta) saveReqMeta('ViewProgress', meta);
      }
      return $done({});
    }

    const body = $response.body;
    if (!body) return $done({});

    // JSON endpoints live under /x/; check route + feature flag BEFORE decoding/parsing
    if (typeof body === 'string' || URL_PATH.startsWith('https://app.bilibili.com/x/')) {
      const route = getJsonRoute(URL_PATH);
      if (!route) return $done({});
      const text = typeof body === 'string' ? body : getDec().decode(body);
      const obj = JSON.parse(text);
      if (!handleJson(route, obj)) return $done({});
      const out = JSON.stringify(obj);
      return $done({ body: typeof body === 'string' ? out : getEnc().encode(out) });
    }

    // Pause-screen & end-of-video ads: return empty uncompressed gRPC frame
    if (
      CFG.view &&
      (URL_PATH.endsWith('/bilibili.app.viewunite.v1.View/PlayPause') ||
        URL_PATH.endsWith('/bilibili.app.viewunite.v1.View/ViewEndPage'))
    ) {
      const headers = cleanResponseHeaders({
        'grpc-status': '0',
        'grpc-message': '',
        'bili-status-code': '0',
        'grpc-encoding': 'identity',
      });
      if (CFG.debug) log(`${URL_PATH.split('/').pop()}: cleared`);
      return $done({ headers, body: new Uint8Array(5) });
    }

    // SponsorBlock gRPC endpoints
    if (CFG.sponsorBlock) {
      if (URL_PATH.endsWith('/bilibili.app.playerunite.v1.Player/PlayViewUnite')) {
        return finishGrpc(await handlePlayViewUnite(body));
      }
      if (
        URL_PATH.endsWith('/bilibili.app.viewunite.v1.View/ViewProgress') ||
        URL_PATH.endsWith('/bilibili.app.view.v1.View/ViewProgress')
      ) {
        return finishGrpc(await handleViewProgress(body));
      }
    }

    // AdBlock gRPC endpoints
    finishGrpc(await handleStaticGrpc(body));
  } catch (e) {
    console.log('[bili-adblock] error: ' + (e && e.message ? e.message : e));
    $done({});
  }
})();

  } catch (__err) {
    console.log('[egern-wrapper] ' + (__err && __err.message ? __err.message : __err));
    $done({});
  }
  const __result = __settled
    ? __syncResult
    : await new Promise((__resolve) => { __resolveAsync = __resolve; });
  if (!__result || (__result.body === undefined && __result.headers === undefined && __result.status === undefined)) {
    return;
  }
  if (__hasResp) {
    return {
      status: __result.status !== undefined ? __result.status : ctx.response.status,
      headers: __cleanHeaders(__result.headers !== undefined ? __result.headers : __getRespHeaders()),
      body: __result.body !== undefined ? __result.body : __respBody,
    };
  }
  return __result;
}
