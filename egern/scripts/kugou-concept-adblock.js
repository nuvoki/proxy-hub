// Auto-generated from scripts/kugou-concept-adblock.js by tools/build_egern.py
// Do not edit manually; edit scripts/kugou-concept-adblock.js and re-run the generator.
export default async function (ctx) {
  const __BINARY = false;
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
 * Kugou Music Concept Edition (酷狗音乐概念版) iOS App AdBlock
 * Stash response script
 *
 * Handled endpoints:
 *  - gateway.kugou.com/ads.service/v2/lite_v_splash
 *  - gateway.kugou.com/ads.gateway/v2/lite_v_popup
 *  - gateway.kugou.com/ads.gateway/v2/lite_v_youth_my_page_popup
 *  - gateway.kugou.com/ads.gateway/v2/lite_v_youth_player_popup
 *  - gateway.kugou.com/ads.gateway/v2/lite_v_youth_home_banner
 *  - gateway.kugou.com/ads.gateway/v2/lite_v_vip_center
 *  - gateway.kugou.com/ads.gateway/v2/lite_v_search_no_focus
 *  - gateway.kugou.com/youth/v1/yueku/tab
 *  - gateway.kugou.com/youth/v1/account/get_vip_tips
 *  - adservice.kugou.com/v2/lite_v_youth_player_widget
 *  - adservice.kugou.com/v2/lite_v_youth_task_center
 *
 * Arguments (from the override):
 *  - splash   (default: true)  empty splash ads & zero boot/front wait timeouts
 *  - popup    (default: true)  empty popup ads (home, my page, player)
 *  - banner   (default: true)  empty home banner & yueku tab carousel banner
 *  - widget   (default: true)  empty player widget, vip center, task center & vip tips promos
 *  - searchAd (default: true)  empty unfocused search bar promo keywords
 *  - debug    (default: false) log every modification
 */

function parseArguments() {
  const cfg = {
    splash: true,
    popup: true,
    banner: true,
    widget: true,
    searchAd: true,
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

function extractPathname(url) {
  if (!url) return '';
  const qIdx = url.indexOf('?');
  const end = qIdx === -1 ? url.length : qIdx;
  const proto = url.indexOf('://');
  const slash = url.indexOf('/', proto === -1 ? 0 : proto + 3);
  return slash === -1 || slash >= end ? '' : url.slice(slash, end);
}

const PATHNAME = extractPathname($request && $request.url);

function log(msg) {
  if (CFG.debug) console.log('[kugou-concept-adblock] ' + msg);
}

const SPLASH_OVERRIDES = [
  ['limit_times', 0],
  ['boot_display_interval', 86400],
  ['front_request_interval', 86400],
  ['boot_fetch_ms', 0],
  ['front_fetch_ms', 0],
  ['boot_timeout_ms', 0],
  ['front_timeout_ms', 0],
];

/**
 * Empty Kugou's standard `data.ads` container, which is either an Array
 * or a map of slot -> Array. Returns the number of ad items removed.
 */
function emptyAdsContainer(data) {
  if (!data || typeof data !== 'object' || !('ads' in data)) return 0;
  let removed = 0;
  const ads = data.ads;
  if (Array.isArray(ads)) {
    removed = ads.length;
    if (removed > 0) data.ads = [];
  } else if (ads && typeof ads === 'object') {
    for (const key in ads) {
      if (Array.isArray(ads[key]) && ads[key].length > 0) {
        removed += ads[key].length;
        ads[key] = [];
      }
    }
  }
  return removed;
}

function handleSplash(obj) {
  if (!obj || !obj.data) return false;
  let changed = false;
  const removed = emptyAdsContainer(obj.data);
  if (removed > 0) changed = true;

  const conf = obj.data.config;
  if (conf && typeof conf === 'object') {
    for (let i = 0; i < SPLASH_OVERRIDES.length; i++) {
      const k = SPLASH_OVERRIDES[i][0];
      const v = SPLASH_OVERRIDES[i][1];
      if (k in conf && conf[k] !== v) {
        conf[k] = v;
        changed = true;
      }
    }
  }

  if (changed) log(`lite_v_splash: cleared ${removed} ad(s) & disabled splash config`);
  return changed;
}

function handleStandardAdSlot(obj, label) {
  if (!obj || !obj.data) return false;
  const removed = emptyAdsContainer(obj.data);
  if (removed > 0) {
    log(`${label}: cleared ${removed} ad(s)`);
    return true;
  }
  return false;
}

function handleYuekuTab(obj) {
  if (!obj || !obj.data || !Array.isArray(obj.data.responses)) return false;
  let changed = false;
  let removed = 0;
  const responses = obj.data.responses;

  for (let i = 0; i < responses.length; i++) {
    const item = responses[i];
    if (!item || item.module !== 'banner' || typeof item.body !== 'string' || !item.body) {
      continue;
    }
    try {
      const inner = JSON.parse(item.body);
      const n = emptyAdsContainer(inner && inner.data);
      if (n > 0) {
        item.body = JSON.stringify(inner);
        removed += n;
        changed = true;
      }
    } catch (e) {
      log('yueku/tab banner parse err: ' + e.message);
    }
  }

  if (changed) log(`yueku/tab: cleared ${removed} banner item(s)`);
  return changed;
}

function handleVipTips(obj) {
  if (!obj || !obj.data || typeof obj.data !== 'object') return false;
  let changed = false;
  const tips = obj.data.account_tips;
  if (tips && typeof tips === 'object' && !Array.isArray(tips)) {
    for (const _ in tips) {
      obj.data.account_tips = {};
      changed = true;
      break;
    }
  }
  if (Array.isArray(obj.data.label_tips) && obj.data.label_tips.length > 0) {
    obj.data.label_tips = [];
    changed = true;
  }
  if (changed) log('account/get_vip_tips: cleared vip promo tips');
  return changed;
}

// Resolve route + feature flag in O(1) without compiling RegExps at runtime.
function resolveRoute(path) {
  if (path === '/youth/v1/yueku/tab') return CFG.banner ? { type: 'yueku' } : null;
  if (path === '/youth/v1/account/get_vip_tips') return CFG.widget ? { type: 'vipTips' } : null;

  let slot = null;
  if (path.startsWith('/ads.service/v2/')) slot = path.slice(16);
  else if (path.startsWith('/ads.gateway/v2/')) slot = path.slice(16);
  else if (path.startsWith('/v2/')) slot = path.slice(4);
  if (!slot) return null;

  switch (slot) {
    case 'lite_v_splash':
      return CFG.splash ? { type: 'splash' } : null;
    case 'lite_v_popup':
    case 'lite_v_youth_my_page_popup':
    case 'lite_v_youth_player_popup':
      return CFG.popup ? { type: 'slot', label: slot } : null;
    case 'lite_v_youth_home_banner':
      return CFG.banner ? { type: 'slot', label: slot } : null;
    case 'lite_v_vip_center':
    case 'lite_v_youth_player_widget':
    case 'lite_v_youth_task_center':
      return CFG.widget ? { type: 'slot', label: slot } : null;
    case 'lite_v_search_no_focus':
      return CFG.searchAd ? { type: 'slot', label: slot } : null;
    default:
      return null;
  }
}

// ---------------------------------------------------------------------------
// Entrypoint
// ---------------------------------------------------------------------------

(() => {
  const route = resolveRoute(PATHNAME);
  if (!route) return $done({});

  const raw = $response && $response.body;
  if (typeof raw !== 'string' || !raw) return $done({});

  let obj;
  try {
    obj = JSON.parse(raw);
  } catch (e) {
    return $done({});
  }

  let changed = false;
  if (route.type === 'splash') changed = handleSplash(obj);
  else if (route.type === 'slot') changed = handleStandardAdSlot(obj, route.label);
  else if (route.type === 'yueku') changed = handleYuekuTab(obj);
  else if (route.type === 'vipTips') changed = handleVipTips(obj);

  $done(changed ? { body: JSON.stringify(obj) } : {});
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
