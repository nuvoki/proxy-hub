// Auto-generated from scripts/youtube-adblock.js by tools/build_egern.py
// Do not edit manually; edit scripts/youtube-adblock.js and re-run the generator.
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
 * YouTube iOS App AdBlock & Enhance (Protobuf binary-mode response script for Stash)
 *
 * Features (configurable via Stash override arguments):
 *  - AdBlock (always on):
 *      /youtubei/v1/player, get_watch, browse, search, next,
 *      reel/reel_item_watch, reel/reel_watch_sequence
 *  - bgPlay (default: true):
 *      Unlocks background playback & forces Picture-in-Picture (PiP) in PlayerResponse
 *  - hideShorts (default: false):
 *      Removes Shorts tab from /youtubei/v1/guide & Shorts shelves from browse/search/next
 *  - hideUpload (default: false):
 *      Removes the center Upload (+) button from /youtubei/v1/guide
 *  - debug (default: false):
 *      Logs each modification to Stash script log
 */

function parseArguments() {
  const cfg = {
    bgPlay: true,
    hideShorts: false,
    hideUpload: false,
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

// Single pre-compiled regex literal (compiled once at parse time, zero runtime RegExp cost).
// Matches whole `_`/`.`/`/`-separated tokens so `ads` won't match `uploads_` and `ad` won't match `_add_`.
const AD_EML_REGEX =
  /(?:^|[^a-z0-9])(?:video_display_(?:full|carousel|button)|video_ads_lockup|feed_ad|banner_text_icon_buttoned_layout|text_image_button_group_layout|full_width_square_image_layout|landscape_image_wide_button_layout|square_image_layout|image_text_button|product_carousel|shopping_(?:carousel|item_card)|brand_video_singleton|(?:carousel|display|in_feed|reel)_ad|ad_(?:badge|slot|card|details|cta)|ads|ad|in_feed_survey|statement_banner|mealbar_promo|premium_upsell|promoted|sponsored|merchandise|paid_content)(?=[^a-z0-9]|$)/i;

// Inline checks avoid Set allocation per invocation in Egern.
function isAdRendererField(fn) {
  return (
    fn === 424701016 || // adSlotRenderer
    fn === 152873793 || // promotedSparklesWebRenderer / promotedSparklesTextSearchRenderer
    fn === 120280839 || // compactPromotedItemRenderer
    fn === 55504968 ||  // displayAdRenderer
    fn === 96907215 ||  // mealbarPromoRenderer
    fn === 263638641    // statementBannerRenderer
  );
}

// PlayerResponse top-level ad field numbers.
// Field 42 is NOT an ad field: on iOS clients (20.x / 21.x) it carries `overlay`.
function isPlayerAdField(fn) {
  return fn === 7 || fn === 13 || fn === 68 || fn === 69;
}

// Top-level NextResponse fields carrying watch-page UI / theme data that never hold ads.
function isNextUiField(fn) {
  return fn === 14 || fn === 16 || fn === 25 || fn === 44;
}

// ---------------------------------------------------------------------------
// Zero-allocation protobuf primitives
// ---------------------------------------------------------------------------

// Cursor updated by readVarint / skipVarint (avoids allocating [val, pos] tuples).
let _vp = 0;

// Reads a protobuf varint (up to 10 bytes). Returns -1 on error.
function readVarint(buf, pos, end) {
  if (pos >= end) return -1;
  let b = buf[pos++];
  if (b < 0x80) {
    _vp = pos;
    return b;
  }
  let res = b & 0x7f;
  if (pos >= end) return -1;
  b = buf[pos++];
  res |= (b & 0x7f) << 7;
  if (b < 0x80) {
    _vp = pos;
    return res;
  }
  if (pos >= end) return -1;
  b = buf[pos++];
  res |= (b & 0x7f) << 14;
  if (b < 0x80) {
    _vp = pos;
    return res;
  }
  if (pos >= end) return -1;
  b = buf[pos++];
  res |= (b & 0x7f) << 21;
  if (b < 0x80) {
    _vp = pos;
    return res;
  }
  // 5..10 bytes (values >= 2^28, including 10-byte negative int32/int64)
  let mult = 268435456; // 2^28
  for (let i = 4; i < 10; i++) {
    if (pos >= end) return -1;
    b = buf[pos++];
    if (i === 9 && b > 1) return -1;
    res += (b & 0x7f) * mult;
    if (b < 0x80) {
      _vp = pos;
      return res;
    }
    mult *= 128;
  }
  return -1;
}

// Fast varint skip for wt===0 when value is not needed. Returns new pos or -1.
function skipVarint(buf, pos, end) {
  const limit = pos + 10 < end ? pos + 10 : end;
  let p = pos;
  while (p < limit) {
    const b = buf[p++];
    if (b < 0x80) return p === pos + 10 && b > 1 ? -1 : p;
  }
  return -1;
}

// Reads a 32-bit unsigned protobuf tag (max 5 bytes). Returns -1 on error.
function readTag(buf, pos, end) {
  if (pos >= end) return -1;
  let b = buf[pos++];
  if (b < 0x80) {
    _vp = pos;
    return b;
  }
  let res = b & 0x7f;
  if (pos >= end) return -1;
  b = buf[pos++];
  res |= (b & 0x7f) << 7;
  if (b < 0x80) {
    _vp = pos;
    return res;
  }
  if (pos >= end) return -1;
  b = buf[pos++];
  res |= (b & 0x7f) << 14;
  if (b < 0x80) {
    _vp = pos;
    return res;
  }
  if (pos >= end) return -1;
  b = buf[pos++];
  res |= (b & 0x7f) << 21;
  if (b < 0x80) {
    _vp = pos;
    return res;
  }
  if (pos >= end) return -1;
  b = buf[pos++];
  if (b >= 0x80 || b > 0x0f) return -1;
  _vp = pos;
  return res + b * 268435456;
}

function varintSize(v) {
  if (v < 0x80) return 1;
  if (v < 0x4000) return 2;
  if (v < 0x200000) return 3;
  if (v < 0x10000000) return 4;
  return 5;
}

function writeVarintTo(out, off, v) {
  while (v >= 0x80) {
    out[off++] = (v & 0x7f) | 0x80;
    v = Math.floor(v / 128);
  }
  out[off++] = v;
  return off;
}

function makeLenHeader(tag, payloadLen) {
  const tLen = varintSize(tag);
  const lLen = varintSize(payloadLen);
  const hdr = new Uint8Array(tLen + lLen);
  const off = writeVarintTo(hdr, 0, tag);
  writeVarintTo(hdr, off, payloadLen);
  return hdr;
}

// Single-allocation materializer for nested chunk trees ({ parts, len } | Uint8Array).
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

function pushSlice(node, buf, s, e) {
  if (e > s) {
    node.parts.push(buf.subarray(s, e));
    node.len += e - s;
  }
}

function pushBytes(node, bytes) {
  node.parts.push(bytes);
  node.len += bytes.length;
}

function pushWrapped(node, tag, child) {
  const hdr = makeLenHeader(tag, child.len);
  node.parts.push(hdr);
  node.parts.push(child);
  node.len += hdr.length + child.len;
}

function bytesEqual(buf, start, end, target) {
  if (end - start !== target.length) return false;
  for (let i = 0; i < target.length; i++) {
    if (buf[start + i] !== target[i]) return false;
  }
  return true;
}

// ---------------------------------------------------------------------------
// Fast SIMD-assisted ASCII byte search with rare-byte anchoring & O(1) amortized cursor
// ---------------------------------------------------------------------------

function matchAsciiAt(buf, pos, str) {
  for (let i = 0; i < str.length; i++) {
    if (buf[pos + i] !== str.charCodeAt(i)) return false;
  }
  return true;
}

function findAsciiAnchored(buf, from, end, needle, anchorIdx) {
  const nLen = needle.length;
  if (end - from < nLen) return -1;
  const anchorByte = needle.charCodeAt(anchorIdx);
  const maxAnchor = end - nLen + anchorIdx;
  let searchFrom = from + anchorIdx;
  while (searchFrom <= maxAnchor) {
    const idx = buf.indexOf(anchorByte, searchFrom);
    if (idx === -1 || idx > maxAnchor) return -1;
    const base = idx - anchorIdx;
    let ok = true;
    for (let j = 0; j < nLen; j++) {
      if (j !== anchorIdx && buf[base + j] !== needle.charCodeAt(j)) {
        ok = false;
        break;
      }
    }
    if (ok) return base;
    searchFrom = idx + 1;
  }
  return -1;
}

function bytesContainAscii(buf, start, end, needle) {
  return findAsciiAnchored(buf, start, end, needle, 0) !== -1;
}

function findPagead(buf, from, end) {
  if (end - from < 13) return -1;
  const maxAnchor = end - 11; // 2 bytes before 'g' + 10 bytes after ('ead/adview')
  let searchFrom = from + 2;
  while (searchFrom <= maxAnchor) {
    const idx = buf.indexOf(0x67, searchFrom); // 'g' at offset 2 of 'pagead/'
    if (idx === -1 || idx > maxAnchor) return -1;
    if (
      buf[idx - 2] === 0x70 && // p
      buf[idx - 1] === 0x61 && // a
      buf[idx + 1] === 0x65 && // e
      buf[idx + 2] === 0x61 && // a
      buf[idx + 3] === 0x64 && // d
      buf[idx + 4] === 0x2f    // /
    ) {
      const next = buf[idx + 5];
      if (next === 0x61 && idx + 11 <= end && matchAsciiAt(buf, idx + 6, 'dview')) return idx - 2;
      if (next === 0x69 && idx + 16 <= end && matchAsciiAt(buf, idx + 6, 'nteraction')) return idx - 2;
    }
    searchFrom = idx + 1;
  }
  return -1;
}

function findShortsKw(buf, from, end) {
  if (end - from < 12) return -1;
  const maxAnchor = end - 6;
  let searchFrom = from + 6;
  while (searchFrom <= maxAnchor) {
    const idx = buf.indexOf(0x5f, searchFrom); // '_' at offset 6 of 'shorts_'
    if (idx === -1 || idx > maxAnchor) return -1;
    if (
      buf[idx - 6] === 0x73 && // s
      buf[idx - 5] === 0x68 && // h
      buf[idx - 4] === 0x6f && // o
      buf[idx - 3] === 0x72 && // r
      buf[idx - 2] === 0x74 && // t
      buf[idx - 1] === 0x73    // s
    ) {
      const next = buf[idx + 1];
      if (next === 0x73 && idx + 6 <= end && matchAsciiAt(buf, idx + 2, 'helf')) return idx - 6;
      if (next === 0x6c && idx + 11 <= end && matchAsciiAt(buf, idx + 2, 'ockup.eml')) return idx - 6;
      if (next === 0x76 && idx + 15 <= end && matchAsciiAt(buf, idx + 2, 'ideo_cell.eml')) return idx - 6;
    }
    searchFrom = idx + 1;
  }
  return -1;
}

// Monotonic keyword cursor over a buffer: each keyword scans the buffer at most ONCE total,
// turning per-card keyword checks into O(1) integer comparisons.
function createKeywordIndex(buf, start, end, checkShorts) {
  return {
    buf,
    end,
    checkShorts,
    pagead: findPagead(buf, start, end),
    gsynd: findAsciiAnchored(buf, start, end, 'googlesyndication.com', 7),
    adBadge: findAsciiAnchored(buf, start, end, 'ad_badge.eml', 2),
    shorts: checkShorts ? findShortsKw(buf, start, end) : -1,
  };
}

function keywordIndexHits(ki, start, end) {
  if (ki.pagead !== -1) {
    if (ki.pagead < start) ki.pagead = findPagead(ki.buf, start, ki.end);
    if (ki.pagead !== -1 && ki.pagead + 13 <= end) return true;
  }
  if (ki.gsynd !== -1) {
    if (ki.gsynd < start) ki.gsynd = findAsciiAnchored(ki.buf, start, ki.end, 'googlesyndication.com', 7);
    if (ki.gsynd !== -1 && ki.gsynd + 21 <= end) return true;
  }
  if (ki.adBadge !== -1) {
    if (ki.adBadge < start) ki.adBadge = findAsciiAnchored(ki.buf, start, ki.end, 'ad_badge.eml', 2);
    if (ki.adBadge !== -1 && ki.adBadge + 12 <= end) return true;
  }
  if (ki.shorts !== -1) {
    if (ki.shorts < start) ki.shorts = findShortsKw(ki.buf, start, ki.end);
    if (ki.shorts !== -1 && ki.shorts + 12 <= end) return true;
  }
  return false;
}

function containsFilteredKeyword(buf, start, end, ignoreShorts) {
  const span = end - start;
  if (span < 12) return false;
  if (findPagead(buf, start, end) !== -1) return true;
  if (span >= 21 && findAsciiAnchored(buf, start, end, 'googlesyndication.com', 7) !== -1) return true;
  if (findAsciiAnchored(buf, start, end, 'ad_badge.eml', 2) !== -1) return true;
  if (CFG.hideShorts && !ignoreShorts && findShortsKw(buf, start, end) !== -1) return true;
  return false;
}

// Fast check for '.eml' (0x2e 0x65 0x6d 0x6c) inside a short ASCII string (<=256 bytes)
// before decoding to JS string and running AD_EML_REGEX.
function isAdEmlBytes(buf, start, end) {
  const len = end - start;
  if (len < 5 || len > 256) return false;
  let hasEml = false;
  for (let i = start; i < end; i++) {
    const b = buf[i];
    if (b < 32 || b > 126) return false;
    if (
      !hasEml &&
      b === 0x2e &&
      i + 3 < end &&
      buf[i + 1] === 0x65 &&
      buf[i + 2] === 0x6d &&
      buf[i + 3] === 0x6c
    ) {
      hasEml = true;
    }
  }
  if (!hasEml) return false;
  const str = String.fromCharCode.apply(null, buf.subarray(start, end));
  return AD_EML_REGEX.test(str);
}

/**
 * Checks whether an elementRenderer (153515154) or its wrapper message is an ad (or Shorts if hideShorts is on).
 * Zero-allocation streaming protobuf walk.
 */
function isFilteredElement(buf, start, end, depth, parentScanned, ignoreShorts, kwIndex) {
  if (depth > 6) return false;
  if (!parentScanned) {
    if (kwIndex) {
      if (keywordIndexHits(kwIndex, start, end)) return true;
    } else if (containsFilteredKeyword(buf, start, end, ignoreShorts)) {
      return true;
    }
  }

  let pos = start;
  while (pos < end) {
    const tag = readTag(buf, pos, end);
    if (tag <= 0) return false;
    const fn = Math.floor(tag / 8);
    const wt = tag & 7;
    if (fn === 0 || fn > 536870911) return false;
    pos = _vp;

    if (isAdRendererField(fn)) return true;

    if (wt === 0) {
      pos = skipVarint(buf, pos, end);
      if (pos < 0) return false;
    } else if (wt === 1) {
      pos += 8;
      if (pos > end) return false;
    } else if (wt === 2) {
      const len = readVarint(buf, pos, end);
      if (len < 0 || len > end - _vp) return false;
      const valStart = _vp;
      const valEnd = valStart + len;
      pos = valEnd;

      if (fn === 1 && depth >= 2 && isAdEmlBytes(buf, valStart, valEnd)) {
        return true;
      }
      if (
        len >= 2 &&
        (fn === 153515154 ||
          fn === 172660663 ||
          fn === 168777401 ||
          fn === 172035250 ||
          fn === 183314536 ||
          fn === 1 ||
          fn === 2 ||
          fn === 3)
      ) {
        if (isFilteredElement(buf, valStart, valEnd, depth + 1, true, ignoreShorts)) return true;
      }
    } else if (wt === 5) {
      pos += 4;
      if (pos > end) return false;
    } else {
      return false;
    }
  }
  return false;
}

// Pre-encoded protobuf blobs for Background Playback & Picture-in-Picture (PiP):
//   BG_PLAY_FIELD:    field 11 -> field 64657230 -> field 1 = 1
//   PIP_ACTIVE_FIELD: field 21 -> field 151635310 -> field 1 = 1
const BG_PLAY_FIELD = new Uint8Array([0x5a, 0x08, 0xf2, 0xf4, 0xd2, 0xf6, 0x01, 0x02, 0x08, 0x01]);
const PIP_ACTIVE_FIELD = new Uint8Array([0xaa, 0x01, 0x08, 0xf2, 0xd6, 0xb8, 0xc2, 0x04, 0x02, 0x08, 0x01]);
const VARINT_F1_1 = new Uint8Array([0x08, 0x01]);

/**
 * Patches field 21 (pictureInPicture) -> 151635310 -> 1 = 1 if needed.
 * Returns replacement bytes for the entire field 21, or null if already active.
 */
function patchPipField(buf, fTag, start, end) {
  // Check if field 21 contains a single sub-field 151635310 (wt=2)
  const tag = readTag(buf, start, end);
  if (tag <= 0 || Math.floor(tag / 8) !== 151635310 || (tag & 7) !== 2) return null;
  const len = readVarint(buf, _vp, end);
  if (len < 0 || _vp + len !== end) return null;

  const innerStart = _vp;
  const innerEnd = end;
  let pos = innerStart;
  let activeOk = false;
  let pipModified = false;
  let parts = null;
  let lastCopied = innerStart;

  while (pos < innerEnd) {
    const rawStart = pos;
    const itag = readTag(buf, pos, innerEnd);
    if (itag <= 0) return null;
    const ifn = Math.floor(itag / 8);
    const iwt = itag & 7;
    if (ifn === 0 || ifn > 536870911) return null;
    pos = _vp;

    if (iwt === 0) {
      const v = readVarint(buf, pos, innerEnd);
      if (v < 0) return null;
      pos = _vp;
      if (ifn === 1) {
        activeOk = true;
        if (v !== 1) {
          if (!parts) parts = [];
          if (rawStart > lastCopied) parts.push(buf.subarray(lastCopied, rawStart));
          parts.push(VARINT_F1_1);
          lastCopied = pos;
          pipModified = true;
        }
      }
    } else if (iwt === 1) {
      pos += 8;
      if (pos > innerEnd) return null;
    } else if (iwt === 2) {
      const ilen = readVarint(buf, pos, innerEnd);
      if (ilen < 0 || ilen > innerEnd - _vp) return null;
      pos = _vp + ilen;
    } else if (iwt === 5) {
      pos += 4;
      if (pos > innerEnd) return null;
    } else {
      return null;
    }
  }

  if (!activeOk) {
    if (!parts) parts = [];
    if (innerEnd > lastCopied) parts.push(buf.subarray(lastCopied, innerEnd));
    parts.push(VARINT_F1_1);
    lastCopied = innerEnd;
    pipModified = true;
  }

  if (!pipModified) return null;
  if (innerEnd > lastCopied) parts.push(buf.subarray(lastCopied, innerEnd));
  const innerNode = { parts, len: 0 };
  for (let i = 0; i < parts.length; i++) innerNode.len += parts[i].length;
  const wrapNode = { parts: [], len: 0 };
  pushWrapped(wrapNode, tag, innerNode);
  const outerNode = { parts: [], len: 0 };
  pushWrapped(outerNode, fTag, wrapNode);
  return materialize(outerNode);
}

/**
 * Unlocks Background Playback (field 11 -> 64657230 -> 1=1) and PiP (field 21 -> 151635310 -> 1=1)
 * inside PlayerResponse.playabilityStatus (field 2).
 */
function enhancePlayabilityStatus(buf, start, end) {
  let pos = start;
  let hasBg = false;
  let hasPip = false;
  let node = null;
  let lastCopied = start;

  while (pos < end) {
    const rawStart = pos;
    const tag = readTag(buf, pos, end);
    if (tag <= 0) return null;
    const fn = Math.floor(tag / 8);
    const wt = tag & 7;
    if (fn === 0 || fn > 536870911) return null;
    pos = _vp;

    if (wt === 0) {
      pos = skipVarint(buf, pos, end);
      if (pos < 0) return null;
    } else if (wt === 1) {
      pos += 8;
      if (pos > end) return null;
    } else if (wt === 2) {
      const len = readVarint(buf, pos, end);
      if (len < 0 || len > end - _vp) return null;
      const valStart = _vp;
      pos = valStart + len;

      if (fn === 11) {
        hasBg = true;
        if (!bytesEqual(buf, rawStart, pos, BG_PLAY_FIELD)) {
          if (!node) node = { parts: [], len: 0 };
          pushSlice(node, buf, lastCopied, rawStart);
          pushBytes(node, BG_PLAY_FIELD);
          lastCopied = pos;
        }
      } else if (fn === 21) {
        hasPip = true;
        const patched = patchPipField(buf, tag, valStart, pos);
        if (patched) {
          if (!node) node = { parts: [], len: 0 };
          pushSlice(node, buf, lastCopied, rawStart);
          pushBytes(node, patched);
          lastCopied = pos;
        }
      }
    } else if (wt === 5) {
      pos += 4;
      if (pos > end) return null;
    } else {
      return null;
    }
  }

  if (!hasBg) {
    if (!node) node = { parts: [], len: 0 };
    pushSlice(node, buf, lastCopied, end);
    lastCopied = end;
    pushBytes(node, BG_PLAY_FIELD);
  }
  if (!hasPip) {
    if (!node) node = { parts: [], len: 0 };
    pushSlice(node, buf, lastCopied, end);
    lastCopied = end;
    pushBytes(node, PIP_ACTIVE_FIELD);
  }

  if (!node) return null;
  pushSlice(node, buf, lastCopied, end);
  return node;
}

/**
 * Strips PlayerResponse ad fields (7, 13, 68, 69) and optionally unlocks bgPlay/PiP.
 */
function filterPlayerResponse(buf, start, end, stats) {
  let pos = start;
  let node = null;
  let lastCopied = start;
  let removed = 0;
  let enhanced = false;

  while (pos < end) {
    const rawStart = pos;
    const tag = readTag(buf, pos, end);
    if (tag <= 0) return null;
    const fn = Math.floor(tag / 8);
    const wt = tag & 7;
    if (fn === 0 || fn > 536870911) return null;
    pos = _vp;

    let valStart = pos;
    if (wt === 0) {
      pos = skipVarint(buf, pos, end);
      if (pos < 0) return null;
    } else if (wt === 1) {
      pos += 8;
      if (pos > end) return null;
    } else if (wt === 2) {
      const len = readVarint(buf, pos, end);
      if (len < 0 || len > end - _vp) return null;
      valStart = _vp;
      pos = valStart + len;
    } else if (wt === 5) {
      pos += 4;
      if (pos > end) return null;
    } else {
      return null;
    }

    if (isPlayerAdField(fn)) {
      if (!node) node = { parts: [], len: 0 };
      pushSlice(node, buf, lastCopied, rawStart);
      lastCopied = pos;
      removed++;
      continue;
    }

    if (CFG.bgPlay && fn === 2 && wt === 2) {
      const enh = enhancePlayabilityStatus(buf, valStart, pos);
      if (enh) {
        if (!node) node = { parts: [], len: 0 };
        pushSlice(node, buf, lastCopied, rawStart);
        pushWrapped(node, tag, enh);
        lastCopied = pos;
        enhanced = true;
      }
    }
  }

  if (!node) return null;
  stats.removed += removed;
  if (enhanced) stats.enhanced = true;
  pushSlice(node, buf, lastCopied, end);
  return node;
}

/**
 * Recursively filters feed / search / watch-next protobuf containers.
 * Returns a chunk tree { parts, len } (zero intermediate copying), 'EMPTY', or null.
 */
function filterFeedMessage(buf, start, end, currentFn, depth, stats, skipNextUi, kwIndex) {
  if (depth > 12) return null;
  if (depth === 0 && !kwIndex) {
    kwIndex = createKeywordIndex(buf, start, end, CFG.hideShorts);
  }

  let pos = start;
  let node = null;
  let lastCopied = start;
  let keptItemCount = 0;
  let droppedItemCount = 0;
  let localRemoved = 0;

  while (pos < end) {
    const rawStart = pos;
    const tag = readTag(buf, pos, end);
    if (tag <= 0) return null;
    const fn = Math.floor(tag / 8);
    const wt = tag & 7;
    if (fn === 0 || fn > 536870911) return null;
    pos = _vp;

    let valStart = pos;
    let valLen = 0;
    if (wt === 0) {
      pos = skipVarint(buf, pos, end);
      if (pos < 0) return null;
    } else if (wt === 1) {
      pos += 8;
      if (pos > end) return null;
    } else if (wt === 2) {
      valLen = readVarint(buf, pos, end);
      if (valLen < 0 || valLen > end - _vp) return null;
      valStart = _vp;
      pos = valStart + valLen;
    } else if (wt === 5) {
      pos += 4;
      if (pos > end) return null;
    } else {
      return null;
    }

    if (depth === 0 && (fn === 1 || fn === 777 || (skipNextUi && isNextUiField(fn)))) {
      continue;
    }

    if (isAdRendererField(fn)) {
      if (!node) node = { parts: [], len: 0 };
      pushSlice(node, buf, lastCopied, rawStart);
      lastCopied = pos;
      localRemoved++;
      continue;
    }

    // Inside itemSectionRenderer (50195462), field 1 is repeated ItemSectionContent
    if (currentFn === 50195462 && fn === 1 && wt === 2) {
      if (isFilteredElement(buf, valStart, pos, 0, false, false, kwIndex)) {
        if (!node) node = { parts: [], len: 0 };
        pushSlice(node, buf, lastCopied, rawStart);
        lastCopied = pos;
        droppedItemCount++;
        localRemoved++;
        continue;
      }
      keptItemCount++;
      continue;
    }

    if (wt === 2 && valLen >= 16) {
      if (fn === 153515154) {
        if (isFilteredElement(buf, valStart, pos, 1, false, false, kwIndex)) {
          if (!node) node = { parts: [], len: 0 };
          pushSlice(node, buf, lastCopied, rawStart);
          lastCopied = pos;
          localRemoved++;
        }
        continue;
      }

      const subResult = filterFeedMessage(buf, valStart, pos, fn, depth + 1, stats, false, kwIndex);
      if (subResult === 'EMPTY') {
        if (!node) node = { parts: [], len: 0 };
        pushSlice(node, buf, lastCopied, rawStart);
        lastCopied = pos;
        continue;
      }
      if (subResult) {
        if (!node) node = { parts: [], len: 0 };
        pushSlice(node, buf, lastCopied, rawStart);
        pushWrapped(node, tag, subResult);
        lastCopied = pos;
      }
    }
  }

  stats.removed += localRemoved;

  if (currentFn === 50195462 && droppedItemCount > 0 && keptItemCount === 0) {
    return 'EMPTY';
  }
  if (!node) return null;
  pushSlice(node, buf, lastCopied, end);
  if (node.len === 0) return 'EMPTY';
  return node;
}

/**
 * Filters /youtubei/v1/guide bottom pivotBar items (FEshorts / FEuploads).
 */
function filterPivotBar(buf, start, end, stats) {
  let pos = start;
  let node = null;
  let lastCopied = start;
  let removed = 0;

  while (pos < end) {
    const rawStart = pos;
    const tag = readTag(buf, pos, end);
    if (tag <= 0) return null;
    const fn = Math.floor(tag / 8);
    const wt = tag & 7;
    if (fn === 0 || fn > 536870911) return null;
    pos = _vp;

    if (wt === 0) {
      pos = skipVarint(buf, pos, end);
      if (pos < 0) return null;
    } else if (wt === 1) {
      pos += 8;
      if (pos > end) return null;
    } else if (wt === 2) {
      const len = readVarint(buf, pos, end);
      if (len < 0 || len > end - _vp) return null;
      const valStart = _vp;
      pos = valStart + len;
      if (fn === 1) {
        const dropShorts = CFG.hideShorts && bytesContainAscii(buf, valStart, pos, 'FEshorts');
        const dropUpload = CFG.hideUpload && bytesContainAscii(buf, valStart, pos, 'FEuploads');
        if (dropShorts || dropUpload) {
          if (!node) node = { parts: [], len: 0 };
          pushSlice(node, buf, lastCopied, rawStart);
          lastCopied = pos;
          removed++;
        }
      }
    } else if (wt === 5) {
      pos += 4;
      if (pos > end) return null;
    } else {
      return null;
    }
  }

  if (!node) return null;
  stats.removed += removed;
  pushSlice(node, buf, lastCopied, end);
  return node;
}

function filterGuideContainer(buf, start, end, stats) {
  let pos = start;
  let node = null;
  let lastCopied = start;

  while (pos < end) {
    const rawStart = pos;
    const tag = readTag(buf, pos, end);
    if (tag <= 0) return null;
    const fn = Math.floor(tag / 8);
    const wt = tag & 7;
    if (fn === 0 || fn > 536870911) return null;
    pos = _vp;

    if (wt === 0) {
      pos = skipVarint(buf, pos, end);
      if (pos < 0) return null;
    } else if (wt === 1) {
      pos += 8;
      if (pos > end) return null;
    } else if (wt === 2) {
      const len = readVarint(buf, pos, end);
      if (len < 0 || len > end - _vp) return null;
      const valStart = _vp;
      pos = valStart + len;
      if (fn === 117866661) {
        const pb = filterPivotBar(buf, valStart, pos, stats);
        if (pb) {
          if (!node) node = { parts: [], len: 0 };
          pushSlice(node, buf, lastCopied, rawStart);
          pushWrapped(node, tag, pb);
          lastCopied = pos;
        }
      }
    } else if (wt === 5) {
      pos += 4;
      if (pos > end) return null;
    } else {
      return null;
    }
  }

  if (!node) return null;
  pushSlice(node, buf, lastCopied, end);
  return node;
}

function filterGuideResponse(buf, stats) {
  if (!CFG.hideShorts && !CFG.hideUpload) return null;
  let pos = 0;
  const end = buf.length;
  let node = null;
  let lastCopied = 0;

  while (pos < end) {
    const rawStart = pos;
    const tag = readTag(buf, pos, end);
    if (tag <= 0) return null;
    const fn = Math.floor(tag / 8);
    const wt = tag & 7;
    if (fn === 0 || fn > 536870911) return null;
    pos = _vp;

    if (wt === 0) {
      pos = skipVarint(buf, pos, end);
      if (pos < 0) return null;
    } else if (wt === 1) {
      pos += 8;
      if (pos > end) return null;
    } else if (wt === 2) {
      const len = readVarint(buf, pos, end);
      if (len < 0 || len > end - _vp) return null;
      const valStart = _vp;
      pos = valStart + len;
      if (fn === 4 || fn === 6) {
        const sub = filterGuideContainer(buf, valStart, pos, stats);
        if (sub) {
          if (!node) node = { parts: [], len: 0 };
          pushSlice(node, buf, lastCopied, rawStart);
          pushWrapped(node, tag, sub);
          lastCopied = pos;
        }
      }
    } else if (wt === 5) {
      pos += 4;
      if (pos > end) return null;
    } else {
      return null;
    }
  }

  if (!node) return null;
  pushSlice(node, buf, lastCopied, end);
  return materialize(node);
}

/**
 * Filters ReelItemWatchResponse. Field 4 is the embedded PlayerResponse; field 3 is the
 * Shorts `overlay` and must be left untouched.
 */
function filterReelItemWatch(buf, stats) {
  let pos = 0;
  const end = buf.length;
  let node = null;
  let lastCopied = 0;

  while (pos < end) {
    const rawStart = pos;
    const tag = readTag(buf, pos, end);
    if (tag <= 0) return null;
    const fn = Math.floor(tag / 8);
    const wt = tag & 7;
    if (fn === 0 || fn > 536870911) return null;
    pos = _vp;

    if (wt === 0) {
      pos = skipVarint(buf, pos, end);
      if (pos < 0) return null;
    } else if (wt === 1) {
      pos += 8;
      if (pos > end) return null;
    } else if (wt === 2) {
      const len = readVarint(buf, pos, end);
      if (len < 0 || len > end - _vp) return null;
      const valStart = _vp;
      pos = valStart + len;
      if (fn === 4) {
        const pr = filterPlayerResponse(buf, valStart, pos, stats);
        if (pr) {
          if (!node) node = { parts: [], len: 0 };
          pushSlice(node, buf, lastCopied, rawStart);
          pushWrapped(node, tag, pr);
          lastCopied = pos;
        }
      }
    } else if (wt === 5) {
      pos += 4;
      if (pos > end) return null;
    } else {
      return null;
    }
  }

  if (!node) return null;
  pushSlice(node, buf, lastCopied, end);
  return materialize(node);
}

/**
 * Zero-allocation check for ReelWatchSequence ad flag:
 * entry -> command (1) -> reelWatchEndpoint (139608561) -> adClientParams (16) -> isAd (1) > 0.
 */
function hasFieldPathPositiveVarint(buf, start, end, targetFn, nextFn1, nextFn2, nextFn3) {
  let pos = start;
  while (pos < end) {
    const tag = readTag(buf, pos, end);
    if (tag <= 0) return false;
    const fn = Math.floor(tag / 8);
    const wt = tag & 7;
    if (fn === 0 || fn > 536870911) return false;
    pos = _vp;

    if (wt === 0) {
      if (nextFn1 === 0 && fn === targetFn) {
        const v = readVarint(buf, pos, end);
        if (v < 0) return false;
        if (v > 0) return true;
        pos = _vp;
      } else {
        pos = skipVarint(buf, pos, end);
        if (pos < 0) return false;
      }
    } else if (wt === 1) {
      pos += 8;
      if (pos > end) return false;
    } else if (wt === 2) {
      const len = readVarint(buf, pos, end);
      if (len < 0 || len > end - _vp) return false;
      const valStart = _vp;
      pos = valStart + len;
      if (nextFn1 !== 0 && fn === targetFn) {
        if (hasFieldPathPositiveVarint(buf, valStart, pos, nextFn1, nextFn2, nextFn3, 0)) return true;
      }
    } else if (wt === 5) {
      pos += 4;
      if (pos > end) return false;
    } else {
      return false;
    }
  }
  return false;
}

/**
 * Filters ReelWatchSequenceResponse (drops ad entries in field 2).
 */
function filterReelWatchSequence(buf, stats) {
  let pos = 0;
  const end = buf.length;
  let parts = null;
  let lastCopied = 0;
  let removed = 0;

  while (pos < end) {
    const rawStart = pos;
    const tag = readTag(buf, pos, end);
    if (tag <= 0) return null;
    const fn = Math.floor(tag / 8);
    const wt = tag & 7;
    if (fn === 0 || fn > 536870911) return null;
    pos = _vp;

    if (wt === 0) {
      pos = skipVarint(buf, pos, end);
      if (pos < 0) return null;
    } else if (wt === 1) {
      pos += 8;
      if (pos > end) return null;
    } else if (wt === 2) {
      const len = readVarint(buf, pos, end);
      if (len < 0 || len > end - _vp) return null;
      const valStart = _vp;
      pos = valStart + len;
      if (fn === 2) {
        if (
          hasFieldPathPositiveVarint(buf, valStart, pos, 1, 139608561, 16, 1) ||
          bytesContainAscii(buf, valStart, pos, 'pagead') ||
          bytesContainAscii(buf, valStart, pos, 'ad_slot') ||
          bytesContainAscii(buf, valStart, pos, 'reel_ad') ||
          isFilteredElement(buf, valStart, pos, 0, false, true)
        ) {
          if (!parts) parts = [];
          if (rawStart > lastCopied) parts.push(buf.subarray(lastCopied, rawStart));
          lastCopied = pos;
          removed++;
        }
      }
    } else if (wt === 5) {
      pos += 4;
      if (pos > end) return null;
    } else {
      return null;
    }
  }

  if (!parts) return null;
  stats.removed += removed;
  if (end > lastCopied) parts.push(buf.subarray(lastCopied, end));
  const node = { parts, len: 0 };
  for (let i = 0; i < parts.length; i++) node.len += parts[i].length;
  return materialize(node);
}

/**
 * Filters GetWatchResponse (field 2 = PlayerResponse, field 3 = NextResponse).
 */
function filterGetWatch(buf, stats) {
  let pos = 0;
  const end = buf.length;
  let node = null;
  let lastCopied = 0;

  while (pos < end) {
    const rawStart = pos;
    const tag = readTag(buf, pos, end);
    if (tag <= 0) return null;
    const fn = Math.floor(tag / 8);
    const wt = tag & 7;
    if (fn === 0 || fn > 536870911) return null;
    pos = _vp;

    if (wt === 0) {
      pos = skipVarint(buf, pos, end);
      if (pos < 0) return null;
    } else if (wt === 1) {
      pos += 8;
      if (pos > end) return null;
    } else if (wt === 2) {
      const len = readVarint(buf, pos, end);
      if (len < 0 || len > end - _vp) return null;
      const valStart = _vp;
      pos = valStart + len;
      if (fn === 2) {
        const pr = filterPlayerResponse(buf, valStart, pos, stats);
        if (pr) {
          if (!node) node = { parts: [], len: 0 };
          pushSlice(node, buf, lastCopied, rawStart);
          pushWrapped(node, tag, pr);
          lastCopied = pos;
        }
      } else if (fn === 3) {
        const nr = filterFeedMessage(buf, valStart, pos, 0, 0, stats, true);
        if (nr && nr !== 'EMPTY') {
          if (!node) node = { parts: [], len: 0 };
          pushSlice(node, buf, lastCopied, rawStart);
          pushWrapped(node, tag, nr);
          lastCopied = pos;
        }
      }
    } else if (wt === 5) {
      pos += 4;
      if (pos > end) return null;
    } else {
      return null;
    }
  }

  if (!node) return null;
  pushSlice(node, buf, lastCopied, end);
  return materialize(node);
}

(function main() {
  try {
    const url = ($request && $request.url) || '';
    const qIdx = url.indexOf('?');
    const path = qIdx === -1 ? url : url.slice(0, qIdx);

    const rawBody = $response && $response.body;
    const body =
      rawBody instanceof Uint8Array
        ? rawBody
        : rawBody instanceof ArrayBuffer
          ? new Uint8Array(rawBody)
          : ArrayBuffer.isView(rawBody)
            ? new Uint8Array(rawBody.buffer, rawBody.byteOffset, rawBody.byteLength)
            : null;
    if (!body || body.length === 0) {
      $done({});
      return;
    }

    const stats = { removed: 0, enhanced: false };
    let out = null;

    const v1Idx = path.indexOf('/youtubei/v1/');
    if (v1Idx !== -1) {
      const ep = path.slice(v1Idx + 13);
      if (ep === 'player') {
        const res = filterPlayerResponse(body, 0, body.length, stats);
        if (res) out = materialize(res);
      } else if (ep === 'browse' || ep === 'search') {
        const res = filterFeedMessage(body, 0, body.length, 0, 0, stats, false);
        if (res && res !== 'EMPTY') out = materialize(res);
      } else if (ep === 'next') {
        const res = filterFeedMessage(body, 0, body.length, 0, 0, stats, true);
        if (res && res !== 'EMPTY') out = materialize(res);
      } else if (ep === 'get_watch') {
        out = filterGetWatch(body, stats);
      } else if (ep === 'guide') {
        out = filterGuideResponse(body, stats);
      } else if (ep === 'reel/reel_item_watch') {
        out = filterReelItemWatch(body, stats);
      } else if (ep === 'reel/reel_watch_sequence') {
        out = filterReelWatchSequence(body, stats);
      }
    }

    if (out && (stats.removed > 0 || stats.enhanced)) {
      if (CFG.debug) {
        console.log(
          `[YouTube Enhance] ${path.replace('https://youtubei.googleapis.com', '')}: removed=${stats.removed}, bgPlay=${stats.enhanced}, bytes=${body.length}->${out.length}`
        );
      }
      $done({ body: out });
    } else {
      $done({});
    }
  } catch (err) {
    console.log('[YouTube Enhance] error: ' + err);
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
