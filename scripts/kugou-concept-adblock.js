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
