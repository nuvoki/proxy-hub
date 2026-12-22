// Auto-generated from scripts/qqmusic-adblock.js by tools/build_egern.py
// Do not edit manually; edit scripts/qqmusic-adblock.js and re-run the generator.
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
 * QQ Music iOS App AdBlock (Stash response script)
 *
 * One binary-mode script entry serves:
 *  - JSON:     (music|tmead).y.qq.com/maproxy/getInfo
 *  - Protobuf: (music|tmead).y.qq.com/maproxy/getPbCompressAd
 *  - Zlib/JSON: c6?.y.qq.com/tips/fcgi-bin/fcg_get_advert.fcg
 *               c6?.y.qq.com/musichall/fcgi-bin/3g_get_mymusic_topbanner.fcg
 *
 * Arguments (from the override):
 *  - adProxy      (default: true)  empty maproxy getInfo & getPbCompressAd ad responses
 *  - legacyBanner (default: true)  empty fcg_get_advert & 3g_get_mymusic_topbanner responses
 *  - debug        (default: false) log every modification
 */

function parseArguments() {
  const cfg = {
    adProxy: true,
    legacyBanner: true,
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

const __CACHE =
  typeof globalThis !== 'undefined'
    ? globalThis.__qqAdCache || (globalThis.__qqAdCache = {})
    : {};

function getEnc() { return __CACHE.enc || (__CACHE.enc = new TextEncoder()); }
function getDec() { return __CACHE.dec || (__CACHE.dec = new TextDecoder()); }

function log(msg) {
  if (CFG.debug) console.log('[qqmusic-adblock] ' + msg);
}

// ---------------------------------------------------------------------------
// Zero-allocation Protobuf cursor (field-number level, no schema needed)
// ---------------------------------------------------------------------------

let _vp = 0;

function readVarint(b, i) {
  const len = b.length;
  if (i >= len) return -1;
  let c = b[i++];
  if (c < 0x80) { _vp = i; return c; }
  let r = c & 0x7f;
  if (i >= len) return -1;
  c = b[i++];
  r |= (c & 0x7f) << 7;
  if (c < 0x80) { _vp = i; return r; }
  if (i >= len) return -1;
  c = b[i++];
  r |= (c & 0x7f) << 14;
  if (c < 0x80) { _vp = i; return r; }
  if (i >= len) return -1;
  c = b[i++];
  r |= (c & 0x7f) << 21;
  if (c < 0x80) { _vp = i; return r; }
  let mult = 268435456;
  for (let k = 4; k < 10; k++) {
    if (i >= len) return -1;
    c = b[i++];
    if (k === 9 && c > 1) return -1;
    r += (c & 0x7f) * mult;
    if (c < 0x80) { _vp = i; return r; }
    mult *= 128;
  }
  return -1;
}

function skipVarint(b, i) {
  const limit = i + 10 < b.length ? i + 10 : b.length;
  let p = i;
  while (p < limit) {
    const c = b[p++];
    if (c < 0x80) return p === i + 10 && c > 1 ? -1 : p;
  }
  return -1;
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

// ---------------------------------------------------------------------------
// Fast RFC 1950 Adler-32 (deferred modulo NMAX=5552) & stored-zlib encoder
// ---------------------------------------------------------------------------

function adler32(bytes) {
  let a = 1;
  let b = 0;
  const len = bytes.length;
  let i = 0;
  while (i < len) {
    let n = len - i;
    if (n > 5552) n = 5552;
    const end = i + n;
    while (i + 3 < end) {
      a += bytes[i++]; b += a;
      a += bytes[i++]; b += a;
      a += bytes[i++]; b += a;
      a += bytes[i++]; b += a;
    }
    while (i < end) {
      a += bytes[i++];
      b += a;
    }
    a %= 65521;
    b %= 65521;
  }
  return ((b << 16) | a) >>> 0;
}

function wrapQqZlib(data) {
  const payload = typeof data === 'string' ? getEnc().encode(data) : data;
  const len = payload.length;
  const sum = adler32(payload);
  const blocks = Math.max(1, Math.ceil(len / 0xffff));
  const out = new Uint8Array(5 + 2 + blocks * 5 + len + 4);
  out[5] = 0x78;
  out[6] = 0x01;
  let p = 7;
  for (let i = 0; i < blocks; i++) {
    const start = i * 0xffff;
    const n = Math.min(0xffff, len - start);
    const nlen = (~n) & 0xffff;
    out[p++] = i === blocks - 1 ? 0x01 : 0x00;
    out[p++] = n & 0xff;
    out[p++] = (n >>> 8) & 0xff;
    out[p++] = nlen & 0xff;
    out[p++] = (nlen >>> 8) & 0xff;
    out.set(payload.subarray(start, start + n), p);
    p += n;
  }
  out[p] = (sum >>> 24) & 0xff;
  out[p + 1] = (sum >>> 16) & 0xff;
  out[p + 2] = (sum >>> 8) & 0xff;
  out[p + 3] = sum & 0xff;
  return out;
}

// ---------------------------------------------------------------------------
// Fast table-driven RFC 1951 Inflate (flat Uint16Array lookup, zero Map/Array)
// ---------------------------------------------------------------------------

const LEN_BASE =
  __CACHE.lenBase ||
  (__CACHE.lenBase = new Uint16Array([
    3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31,
    35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258,
  ]));
const LEN_EXTRA =
  __CACHE.lenExtra ||
  (__CACHE.lenExtra = new Uint8Array([
    0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2,
    3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0,
  ]));
const DIST_BASE =
  __CACHE.distBase ||
  (__CACHE.distBase = new Uint16Array([
    1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193,
    257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577,
  ]));
const DIST_EXTRA =
  __CACHE.distExtra ||
  (__CACHE.distExtra = new Uint8Array([
    0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6,
    7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13,
  ]));
const CL_ORDER =
  __CACHE.clOrder ||
  (__CACHE.clOrder = new Uint8Array([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]));

// Build a bit-reversed flat Huffman lookup table of size (1 << maxBits).
// Entry encoding: (symbol << 4) | codeLen; 0 means invalid code.
function buildFastTable(lens, numSyms) {
  let maxBits = 0;
  const count = new Uint16Array(16);
  for (let i = 0; i < numSyms; i++) {
    const l = lens[i];
    if (l) {
      count[l]++;
      if (l > maxBits) maxBits = l;
    }
  }
  if (maxBits === 0) return { tbl: new Uint16Array(1), mask: 0, maxBits: 0 };

  const nextCode = new Uint16Array(16);
  let code = 0;
  for (let b = 1; b <= maxBits; b++) {
    code = (code + count[b - 1]) << 1;
    nextCode[b] = code;
  }

  const size = 1 << maxBits;
  const tbl = new Uint16Array(size);
  for (let sym = 0; sym < numSyms; sym++) {
    const l = lens[sym];
    if (!l) continue;
    let c = nextCode[l]++;
    // Reverse l bits so LSB-first DEFLATE bit buffer indexes directly!
    let rev = 0;
    for (let k = 0; k < l; k++) {
      rev = (rev << 1) | (c & 1);
      c >>>= 1;
    }
    const entry = (sym << 4) | l;
    const step = 1 << l;
    for (let idx = rev; idx < size; idx += step) {
      tbl[idx] = entry;
    }
  }
  return { tbl, mask: size - 1, maxBits };
}

function getFixedTrees() {
  if (!__CACHE.fixedLit) {
    const l = new Uint8Array(288);
    l.fill(8, 0, 144);
    l.fill(9, 144, 256);
    l.fill(7, 256, 280);
    l.fill(8, 280, 288);
    __CACHE.fixedLit = buildFastTable(l, 288);
    const d = new Uint8Array(32);
    d.fill(5);
    __CACHE.fixedDist = buildFastTable(d, 32);
  }
}

function inflateRaw(src) {
  const srcLen = src.length;
  let pos = 0;
  let bitBuf = 0;
  let bitCnt = 0;

  let out = new Uint8Array(srcLen < 64 ? 256 : srcLen * 4);
  let outPos = 0;

  const ensureOut = (needBytes) => {
    if (outPos + needBytes <= out.length) return;
    let nextLen = out.length * 2;
    while (nextLen < outPos + needBytes) nextLen *= 2;
    const next = new Uint8Array(nextLen);
    next.set(out.subarray(0, outPos));
    out = next;
  };

  let bfinal = 0;
  while (!bfinal) {
    while (bitCnt < 3) {
      if (pos >= srcLen) throw new Error('Unexpected end of deflate data');
      bitBuf |= src[pos++] << bitCnt;
      bitCnt += 8;
    }
    bfinal = bitBuf & 1;
    const btype = (bitBuf >>> 1) & 3;
    bitBuf >>>= 3;
    bitCnt -= 3;

    if (btype === 0) {
      bitBuf = 0;
      bitCnt = 0;
      if (pos + 4 > srcLen) throw new Error('Truncated stored block header');
      const len = src[pos] | (src[pos + 1] << 8);
      const nlen = src[pos + 2] | (src[pos + 3] << 8);
      if ((len ^ 0xffff) !== nlen) throw new Error('Invalid stored block length');
      pos += 4;
      if (pos + len > srcLen) throw new Error('Truncated stored block');
      ensureOut(len);
      out.set(src.subarray(pos, pos + len), outPos);
      pos += len;
      outPos += len;
    } else if (btype === 1 || btype === 2) {
      let litTree;
      let distTree;
      if (btype === 1) {
        getFixedTrees();
        litTree = __CACHE.fixedLit;
        distTree = __CACHE.fixedDist;
      } else {
        while (bitCnt < 14) {
          if (pos >= srcLen) throw new Error('Unexpected end of deflate header');
          bitBuf |= src[pos++] << bitCnt;
          bitCnt += 8;
        }
        const hlit = (bitBuf & 31) + 257;
        const hdist = ((bitBuf >>> 5) & 31) + 1;
        const hclen = ((bitBuf >>> 10) & 15) + 4;
        bitBuf >>>= 14;
        bitCnt -= 14;

        const clLens = new Uint8Array(19);
        for (let i = 0; i < hclen; i++) {
          if (bitCnt < 3) {
            if (pos >= srcLen) throw new Error('Unexpected end of code lengths');
            bitBuf |= src[pos++] << bitCnt;
            bitCnt += 8;
          }
          clLens[CL_ORDER[i]] = bitBuf & 7;
          bitBuf >>>= 3;
          bitCnt -= 3;
        }
        const clTree = buildFastTable(clLens, 19);
        const clTbl = clTree.tbl;
        const clMask = clTree.mask;
        const clMax = clTree.maxBits;

        const totalSyms = hlit + hdist;
        const all = new Uint8Array(totalSyms);
        for (let i = 0; i < totalSyms; ) {
          while (bitCnt < clMax && pos < srcLen) {
            bitBuf |= src[pos++] << bitCnt;
            bitCnt += 8;
          }
          const entry = clTbl[bitBuf & clMask];
          const cl = entry & 15;
          if (!cl || cl > bitCnt) throw new Error('Invalid code-length Huffman code');
          bitBuf >>>= cl;
          bitCnt -= cl;
          const sym = entry >>> 4;
          if (sym < 16) {
            all[i++] = sym;
          } else {
            let extraBits = sym === 16 ? 2 : sym === 17 ? 3 : 7;
            while (bitCnt < extraBits) {
              if (pos >= srcLen) throw new Error('Unexpected end of repeat count');
              bitBuf |= src[pos++] << bitCnt;
              bitCnt += 8;
            }
            const rep = (bitBuf & ((1 << extraBits) - 1)) + (sym === 18 ? 11 : 3);
            bitBuf >>>= extraBits;
            bitCnt -= extraBits;
            if (sym === 16 && i === 0) throw new Error('Invalid repeat at start');
            if (i + rep > totalSyms) throw new Error('Code-length repeat overflow');
            const val = sym === 16 ? all[i - 1] : 0;
            all.fill(val, i, i + rep);
            i += rep;
          }
        }
        litTree = buildFastTable(all, hlit);
        distTree = buildFastTable(all.subarray(hlit), hdist);
      }

      const litTbl = litTree.tbl;
      const litMask = litTree.mask;
      const litMax = litTree.maxBits;
      const distTbl = distTree.tbl;
      const distMask = distTree.mask;
      const distMax = distTree.maxBits;

      for (;;) {
        while (bitCnt < litMax && pos < srcLen) {
          bitBuf |= src[pos++] << bitCnt;
          bitCnt += 8;
        }
        const entry = litTbl[bitBuf & litMask];
        const lBits = entry & 15;
        if (!lBits || lBits > bitCnt) throw new Error('Invalid literal/length Huffman code');
        bitBuf >>>= lBits;
        bitCnt -= lBits;
        const sym = entry >>> 4;

        if (sym < 256) {
          if (outPos >= out.length) ensureOut(1);
          out[outPos++] = sym;
        } else if (sym === 256) {
          break;
        } else {
          const li = sym - 257;
          if (li >= 29) throw new Error('Invalid length symbol');
          const le = LEN_EXTRA[li];
          if (le) {
            while (bitCnt < le) {
              if (pos >= srcLen) throw new Error('Unexpected end of length extra bits');
              bitBuf |= src[pos++] << bitCnt;
              bitCnt += 8;
            }
          }
          const length = LEN_BASE[li] + (le ? bitBuf & ((1 << le) - 1) : 0);
          bitBuf >>>= le;
          bitCnt -= le;

          while (bitCnt < distMax && pos < srcLen) {
            bitBuf |= src[pos++] << bitCnt;
            bitCnt += 8;
          }
          const dEntry = distTbl[bitBuf & distMask];
          const dBits = dEntry & 15;
          if (!dBits || dBits > bitCnt) throw new Error('Invalid distance Huffman code');
          bitBuf >>>= dBits;
          bitCnt -= dBits;
          const di = dEntry >>> 4;
          if (di >= 30) throw new Error('Invalid distance symbol');

          const de = DIST_EXTRA[di];
          if (de) {
            while (bitCnt < de) {
              if (pos >= srcLen) throw new Error('Unexpected end of distance extra bits');
              bitBuf |= src[pos++] << bitCnt;
              bitCnt += 8;
            }
          }
          const dist = DIST_BASE[di] + (de ? bitBuf & ((1 << de) - 1) : 0);
          bitBuf >>>= de;
          bitCnt -= de;

          if (dist > outPos) throw new Error('Invalid distance');
          ensureOut(length);
          let srcOff = outPos - dist;
          if (dist >= length) {
            out.copyWithin(outPos, srcOff, srcOff + length);
            outPos += length;
          } else {
            for (let i = 0; i < length; i++) {
              out[outPos++] = out[srcOff++];
            }
          }
        }
      }
    } else {
      throw new Error('Invalid DEFLATE block type');
    }
  }
  return out.subarray(0, outPos);
}

function unwrapQqZlib(raw) {
  if (raw.length < 11) throw new Error('QQ zlib frame too short');
  if ((raw[5] & 0x0f) !== 8 || (((raw[5] << 8) | raw[6]) % 31) !== 0) {
    throw new Error('Invalid zlib header');
  }
  if (raw[6] & 0x20) throw new Error('Preset dictionary not supported');
  const data = inflateRaw(raw.subarray(7, raw.length - 4));
  const t = raw.length - 4;
  const expected = ((raw[t] << 24) | (raw[t + 1] << 16) | (raw[t + 2] << 8) | raw[t + 3]) >>> 0;
  if (adler32(data) !== expected) throw new Error('adler32 mismatch');
  return data;
}

function isQqZlibFrame(raw) {
  return (
    raw.length >= 11 &&
    raw[0] === 0 &&
    raw[1] === 0 &&
    raw[2] === 0 &&
    raw[3] === 0 &&
    raw[4] === 0 &&
    (raw[5] & 0x0f) === 8 &&
    (((raw[5] << 8) | raw[6]) % 31) === 0
  );
}

// ---------------------------------------------------------------------------
// Endpoint handlers
// ---------------------------------------------------------------------------

const CLEAR_NULL_KEYS = [
  'gdt_contract_splash_pak',
  'gdt_contract_splash_pak_ver',
  'local_cache_pick',
  'disable_feature_splash',
];

function handleMaproxyGetInfo(raw) {
  if (!CFG.adProxy) return null;
  let obj;
  try {
    obj = JSON.parse(getDec().decode(raw));
  } catch (e) {
    return null;
  }
  if (!obj || typeof obj !== 'object') return null;

  let removed = 0;
  let changed = false;

  if (Array.isArray(obj.rpt_msg_pos_ad_info) && obj.rpt_msg_pos_ad_info.length > 0) {
    removed += obj.rpt_msg_pos_ad_info.length;
    obj.rpt_msg_pos_ad_info = [];
    changed = true;
  }
  if (Array.isArray(obj.ad_cache_list) && obj.ad_cache_list.length > 0) {
    removed += obj.ad_cache_list.length;
    obj.ad_cache_list = [];
    changed = true;
  }
  for (let i = 0; i < CLEAR_NULL_KEYS.length; i++) {
    const k = CLEAR_NULL_KEYS[i];
    if (obj[k] != null) {
      obj[k] = null;
      changed = true;
    }
  }

  if (!changed) return null;
  log(`maproxy/getInfo: cleared ${removed} ad group(s)`);
  return getEnc().encode(JSON.stringify(obj));
}

// getPbCompressAd top-level ad fields: 3 (rpt_msg_pos_ad_info), 12 (noad report URL), 15 (ad_cache_list)
function handleMaproxyGetPbAd(raw) {
  if (!CFG.adProxy) return null;
  const compressed = isQqZlibFrame(raw);
  let pb;
  try {
    pb = compressed ? unwrapQqZlib(raw) : raw;
  } catch (e) {
    log('maproxy/getPbCompressAd unwrap err: ' + e.message);
    return null;
  }

  const end = pb.length;
  let pos = 0;
  let parts = null;
  let lastCopied = 0;
  let dropped = 0;

  while (pos < end) {
    const rawStart = pos;
    const key = readVarint(pb, pos);
    if (key <= 0) {
      log('maproxy/getPbCompressAd parse err: bad key');
      return null;
    }
    const fn = Math.floor(key / 8);
    const wt = key & 7;
    if (fn === 0) {
      log('maproxy/getPbCompressAd parse err: field 0');
      return null;
    }
    pos = _vp;

    if (wt === 0) {
      pos = skipVarint(pb, pos);
      if (pos < 0) return null;
    } else if (wt === 1) {
      pos += 8;
      if (pos > end) return null;
    } else if (wt === 5) {
      pos += 4;
      if (pos > end) return null;
    } else if (wt === 2) {
      const n = readVarint(pb, pos);
      if (n < 0 || n > end - _vp) return null;
      pos = _vp + n;
    } else {
      log('maproxy/getPbCompressAd parse err: wire type ' + wt);
      return null;
    }

    if (fn === 3 || fn === 12 || fn === 15) {
      if (!parts) parts = [];
      if (rawStart > lastCopied) parts.push(pb.subarray(lastCopied, rawStart));
      lastCopied = pos;
      dropped++;
    }
  }

  if (dropped === 0) return null;
  log(`maproxy/getPbCompressAd: dropped ${dropped} ad field(s)${compressed ? ' (zlib frame)' : ''}`);
  if (end > lastCopied) parts.push(pb.subarray(lastCopied, end));
  const out = cat(parts);
  return compressed ? wrapQqZlib(out) : out;
}

function handleLegacyAdvert(raw) {
  if (!CFG.legacyBanner) return null;
  if (isQqZlibFrame(raw)) {
    log('fcg_get_advert: emptied (zlib frame)');
    return (
      __CACHE.emptyAdvertZlib ||
      (__CACHE.emptyAdvertZlib = wrapQqZlib('{"code":0,"data":[],"msg":"","subcode":0}'))
    );
  }
  try {
    const obj = JSON.parse(getDec().decode(raw));
    if (obj && Array.isArray(obj.data) && obj.data.length > 0) {
      obj.data = [];
      log('fcg_get_advert: emptied (json)');
      return getEnc().encode(JSON.stringify(obj));
    }
  } catch (e) {}
  return null;
}

function handleLegacyTopBanner(raw) {
  if (!CFG.legacyBanner) return null;
  if (isQqZlibFrame(raw)) {
    log('3g_get_mymusic_topbanner: emptied (zlib frame)');
    return (
      __CACHE.emptyTopBannerZlib ||
      (__CACHE.emptyTopBannerZlib = wrapQqZlib('{"bannerlist":[],"code":0,"msg":"success"}'))
    );
  }
  try {
    const obj = JSON.parse(getDec().decode(raw));
    if (obj && Array.isArray(obj.bannerlist) && obj.bannerlist.length > 0) {
      obj.bannerlist = [];
      log('3g_get_mymusic_topbanner: emptied (json)');
      return getEnc().encode(JSON.stringify(obj));
    }
  } catch (e) {}
  return null;
}

// ---------------------------------------------------------------------------
// Entrypoint
// ---------------------------------------------------------------------------

(() => {
  const body = $response && $response.body;
  const raw =
    body instanceof Uint8Array
      ? body
      : body instanceof ArrayBuffer
        ? new Uint8Array(body)
        : ArrayBuffer.isView(body)
          ? new Uint8Array(body.buffer, body.byteOffset, body.byteLength)
          : null;
  if (!raw || !raw.length) return $done({});

  let out = null;
  if (URL_PATH.endsWith('/maproxy/getInfo')) {
    out = handleMaproxyGetInfo(raw);
  } else if (URL_PATH.endsWith('/maproxy/getPbCompressAd')) {
    out = handleMaproxyGetPbAd(raw);
  } else if (URL_PATH.endsWith('/tips/fcgi-bin/fcg_get_advert.fcg')) {
    out = handleLegacyAdvert(raw);
  } else if (URL_PATH.endsWith('/musichall/fcgi-bin/3g_get_mymusic_topbanner.fcg')) {
    out = handleLegacyTopBanner(raw);
  }

  $done(out ? { body: out } : {});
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
