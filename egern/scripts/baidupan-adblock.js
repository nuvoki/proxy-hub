// Auto-generated from scripts/baidupan-adblock.js by tools/build_egern.py
// Do not edit manually; edit scripts/baidupan-adblock.js and re-run the generator.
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
 * Baidu Netdisk iOS App AdBlock & UI Cleanup (Stash response script)
 *
 * Arguments (from the override):
 *  - adBlock (default: true)  strip popups, banners, reward-ad prompts, ad switches & album promos
 *  - cleanUI (default: true)  strip game center, coin bubbles, novel/shortplay, search promos & AI spam cards
 *  - debug   (default: false) log every modification
 */

function parseArguments() {
  const cfg = {
    adBlock: true,
    cleanUI: true,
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
  if (CFG.debug) console.log('[baidupan-adblock] ' + msg);
}

function hasOwnKeys(obj) {
  if (!obj || typeof obj !== 'object') return false;
  for (const k in obj) return true;
  return false;
}

const KINGKONG_DROP = { novel: 1, shortplay: 1, game: 1, live: 1, mall: 1 };

const ALBUM_PROMO_KEYS = [
  'album_find_photo_top_banner',
  'album_story_list_yike',
  'album_story_list_yike_new',
  'album_story_tab_day_view_yike_operation_json',
];

const SYSCFG_AD_AREAS = [
  'iphone_splash_dynamic_waterfall_config_area',
  'business_video_ad_area',
  'document_advertisement_area',
  'operational_activities_area',
  'personal_activity_area',
  'scan_all_tool_banner_area',
];

const SYSCFG_UI_AREAS = [
  'coinCenter_area',
  'bdpan_novel_widget_config_area',
];

const DISABLE_SYSTEM_KEYS = [
  'advertise_video_switch',
  'advertise_video_download_switch',
  'setting_page_advertise_banner_present_switch',
  'how_share_distribution_prompt',
  'commerce_qrcode_duxiaoman_switch',
];

const MEMBERSHIP_BANNER_KEYS = [
  'advanced_search_before_banner',
  'advanced_search_after_banner',
  'guide_transfer_nahalffloating',
];

const SMARTPROGRAM_DROP_RE = /冲印|印品|打印|爱奇艺/;

// Check whether this pathname is handled AND its feature flag is enabled BEFORE JSON.parse.
function getRouteEnabled(path) {
  switch (path) {
    case '/act/api/activityentry':
    case '/rest/2.0/pcs/adv':
    case '/buy/ad/conf':
    case '/buy/ad/get':
    case '/api/getconfig':
    case '/api/notice/list':
    case '/rest/2.0/membership/product':
      return CFG.adBlock;
    case '/api/getsyscfg':
      return CFG.adBlock || CFG.cleanUI;
    case '/rest/2.0/membership/user':
    case '/api/taskscore/tasklist':
    case '/coins/center/notice':
    case '/feed/kingkongdistrict':
    case '/act/v2/gamecenter/recommend':
    case '/act/v2/gamecenter/gametaskinfo':
    case '/act/v2/gamecenter/historyplay':
    case '/act/v2/lifeguide/home':
    case '/act/v2/ipcultivate/noticelist':
    case '/recommend/searchbox/bottom':
    case '/recommend/shortseries/list':
    case '/recommend/yunyiduo/personal':
    case '/aisearch/kukuai/inspirationcards':
    case '/rest/2.0/xpan/smartprogram':
      return CFG.cleanUI;
    default:
      return false;
  }
}

function handleJson(path, obj) {
  if (!obj || typeof obj !== 'object') return false;

  switch (path) {
    case '/act/api/activityentry': {
      if (Array.isArray(obj.popup_list) && obj.popup_list.length > 0) {
        log(`activityentry: cleared ${obj.popup_list.length} popup(s)`);
        obj.popup_list = [];
        return true;
      }
      return false;
    }

    case '/rest/2.0/pcs/adv': {
      let changed = false;
      if (Array.isArray(obj.scene_list) && obj.scene_list.length > 0) {
        log(`pcs/adv: cleared ${obj.scene_list.length} ad scene(s)`);
        obj.scene_list = [];
        changed = true;
      }
      if (obj.open_in_app) {
        obj.open_in_app = 0;
        changed = true;
      }
      return changed;
    }

    case '/buy/ad/conf':
    case '/buy/ad/get': {
      let changed = false;
      if (hasOwnKeys(obj.data) || (obj.data !== undefined && typeof obj.data !== 'object')) {
        obj.data = {};
        changed = true;
      } else if (obj.data === undefined) {
        obj.data = {};
        changed = true;
      }
      if (Array.isArray(obj.ad_list) && obj.ad_list.length > 0) {
        obj.ad_list = [];
        changed = true;
      }
      if (changed) log(`${path.slice(5)}: emptied`);
      return changed;
    }

    case '/api/getconfig': {
      if (!Array.isArray(obj.list)) return false;
      let changed = false;
      const list = obj.list;
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        if (!item || typeof item.value !== 'string') continue;
        if (item.conf_key === 'public_activite_setting') {
          try {
            const v = JSON.parse(item.value);
            if (v && typeof v === 'object' && Array.isArray(v.activity_list) && v.activity_list.length > 0) {
              v.activity_list = [];
              item.value = JSON.stringify(v);
              changed = true;
              log('getconfig: cleared public_activite_setting.activity_list');
            }
          } catch (e) {}
        } else if (item.conf_key === 'public_system_setting') {
          try {
            const v = JSON.parse(item.value);
            if (v && typeof v === 'object') {
              let mod = false;
              for (let j = 0; j < DISABLE_SYSTEM_KEYS.length; j++) {
                const k = DISABLE_SYSTEM_KEYS[j];
                if (v[k]) {
                  v[k] = 0;
                  mod = true;
                }
              }
              if (mod) {
                item.value = JSON.stringify(v);
                changed = true;
                log('getconfig: disabled public_system_setting ad switches');
              }
            }
          } catch (e) {}
        }
      }
      return changed;
    }

    case '/api/getsyscfg': {
      let changed = false;
      if (CFG.adBlock) {
        const albumCfg = obj.public_album_config;
        if (albumCfg && Array.isArray(albumCfg.cfg_list)) {
          let albumChanged = false;
          const list = albumCfg.cfg_list;
          for (let i = 0; i < list.length; i++) {
            const node = list[i];
            if (!node || node.node_key !== 'album_operation') continue;
            for (let j = 0; j < ALBUM_PROMO_KEYS.length; j++) {
              const k = ALBUM_PROMO_KEYS[j];
              if (node[k]) {
                node[k] = '';
                albumChanged = true;
              }
            }
          }
          if (albumChanged) {
            changed = true;
            log('getsyscfg: cleared album_operation promo banners');
          }
        }
        for (let i = 0; i < SYSCFG_AD_AREAS.length; i++) {
          const area = SYSCFG_AD_AREAS[i];
          const sec = obj[area];
          if (sec && Array.isArray(sec.cfg_list) && sec.cfg_list.length > 0) {
            sec.cfg_list = [];
            changed = true;
            log(`getsyscfg: cleared ${area}`);
          }
        }
      }
      if (CFG.cleanUI) {
        for (let i = 0; i < SYSCFG_UI_AREAS.length; i++) {
          const area = SYSCFG_UI_AREAS[i];
          const sec = obj[area];
          if (sec && Array.isArray(sec.cfg_list) && sec.cfg_list.length > 0) {
            sec.cfg_list = [];
            changed = true;
            log(`getsyscfg: cleared ${area}`);
          }
        }
        const genflow = obj.genflow_fe_sugs;
        if (genflow && Array.isArray(genflow.cfg_list)) {
          let gfChanged = false;
          const list = genflow.cfg_list;
          for (let i = 0; i < list.length; i++) {
            const node = list[i];
            if (!node) continue;
            if (node.genflow_home_sug && node.genflow_home_sug !== '{"sugs":[]}') {
              node.genflow_home_sug = '{"sugs":[]}';
              gfChanged = true;
            }
            if (node.personaAgentMemoryQuery) {
              node.personaAgentMemoryQuery = '';
              gfChanged = true;
            }
            if (node.proactiveFoldAllTitle) {
              node.proactiveFoldAllTitle = '';
              gfChanged = true;
            }
          }
          if (gfChanged) {
            changed = true;
            log('getsyscfg: cleared genflow_fe_sugs');
          }
        }
      }
      return changed;
    }

    case '/api/notice/list': {
      if (!obj.data || !Array.isArray(obj.data.list) || obj.data.list.length === 0) return false;
      log(`api/notice/list: cleared ${obj.data.list.length} promo notice(s)`);
      obj.data.list = [];
      return true;
    }

    case '/rest/2.0/membership/product': {
      const d = obj.data;
      if (!d || typeof d !== 'object') return false;
      let changed = false;
      if (d.secondary_ad_video && d.secondary_ad_video !== '0') {
        d.secondary_ad_video = '0';
        changed = true;
      }
      for (let i = 0; i < MEMBERSHIP_BANNER_KEYS.length; i++) {
        const k = MEMBERSHIP_BANNER_KEYS[i];
        if (d[k]) {
          d[k] = 0;
          changed = true;
        }
      }
      if (changed) log('membership/product: disabled ad/banner flags');
      return changed;
    }

    case '/rest/2.0/membership/user': {
      let changed = false;
      if (obj.new_guide_data && Array.isArray(obj.new_guide_data.sub_card_list) && obj.new_guide_data.sub_card_list.length > 0) {
        obj.new_guide_data.sub_card_list = [];
        changed = true;
      }
      if (obj.v10_guide) {
        delete obj.v10_guide;
        changed = true;
      }
      if (obj.tips_data && obj.tips_data.title) {
        obj.tips_data = {};
        changed = true;
      }
      if (Array.isArray(obj.tips_data_list) && obj.tips_data_list.length > 0) {
        obj.tips_data_list = [];
        changed = true;
      }
      if (changed) log('membership/user?method=guide: cleared My-page promo cards/tips');
      return changed;
    }

    case '/api/taskscore/tasklist': {
      if (!obj.result || !Array.isArray(obj.result.list) || obj.result.list.length === 0) return false;
      log(`api/taskscore/tasklist: cleared ${obj.result.list.length} task(s)`);
      obj.result.list = [];
      return true;
    }

    case '/coins/center/notice': {
      if (!obj.data || typeof obj.data !== 'object' || !hasOwnKeys(obj.data)) return false;
      obj.data = {};
      log('coins/center/notice: emptied task/coin center card');
      return true;
    }

    case '/feed/kingkongdistrict': {
      if (!obj.data || !Array.isArray(obj.data.data)) return false;
      const src = obj.data.data;
      const out = [];
      for (let i = 0; i < src.length; i++) {
        const item = src[i];
        if (!item || !KINGKONG_DROP[item.type]) out.push(item);
      }
      if (out.length === src.length) return false;
      obj.data.data = out;
      log(`kingkongdistrict: removed ${src.length - out.length} of ${src.length}`);
      return true;
    }

    case '/act/v2/gamecenter/recommend':
    case '/act/v2/gamecenter/gametaskinfo':
    case '/act/v2/gamecenter/historyplay': {
      if (!obj.data) return false;
      let changed = false;
      if (Array.isArray(obj.data)) {
        if (obj.data.length > 0) {
          obj.data = [];
          changed = true;
        }
      } else if (typeof obj.data === 'object') {
        if (Array.isArray(obj.data.info) && obj.data.info.length > 0) {
          obj.data.info = [];
          changed = true;
        }
        if (Array.isArray(obj.data.list) && obj.data.list.length > 0) {
          obj.data.list = [];
          changed = true;
        }
        if (Array.isArray(obj.data.task_list) && obj.data.task_list.length > 0) {
          obj.data.task_list = [];
          changed = true;
        }
      }
      if (changed) log(`${path.slice(19)}: emptied gamecenter`);
      return changed;
    }

    case '/act/v2/lifeguide/home':
    case '/act/v2/ipcultivate/noticelist': {
      let changed = false;
      if (hasOwnKeys(obj.data) || (obj.data !== undefined && typeof obj.data !== 'object')) {
        obj.data = {};
        changed = true;
      }
      if (Array.isArray(obj.list) && obj.list.length > 0) {
        obj.list = [];
        changed = true;
      }
      if (changed) log(`${path.slice(8)}: emptied`);
      return changed;
    }

    case '/recommend/searchbox/bottom': {
      if (!obj.data || !Array.isArray(obj.data.list) || obj.data.list.length === 0) return false;
      log(`searchbox/bottom: cleared ${obj.data.list.length} placeholder(s)`);
      obj.data.list = [];
      return true;
    }

    case '/recommend/shortseries/list': {
      if (!obj.data || typeof obj.data !== 'object') return false;
      let changed = false;
      if (Array.isArray(obj.data.list) && obj.data.list.length > 0) {
        obj.data.list = [];
        changed = true;
      }
      if (Array.isArray(obj.data.feed_list) && obj.data.feed_list.length > 0) {
        obj.data.feed_list = [];
        changed = true;
      }
      if (changed) log('recommend/shortseries/list: cleared video short-drama feed');
      return changed;
    }

    case '/recommend/yunyiduo/personal': {
      if (!obj.data || typeof obj.data !== 'object') return false;
      let changed = false;
      if (Array.isArray(obj.data.conversation) && obj.data.conversation.length > 0) {
        obj.data.conversation = [];
        changed = true;
      }
      if (Array.isArray(obj.data.card_list) && obj.data.card_list.length > 0) {
        obj.data.card_list = [];
        changed = true;
      }
      if (changed) log('recommend/yunyiduo/personal: cleared AI video prompts');
      return changed;
    }

    case '/aisearch/kukuai/inspirationcards': {
      if (!Array.isArray(obj.list) || obj.list.length === 0) return false;
      log(`inspirationcards: cleared ${obj.list.length} card(s)`);
      obj.list = [];
      obj.has_more = false;
      return true;
    }

    case '/rest/2.0/xpan/smartprogram': {
      if (!Array.isArray(obj.list) || obj.list.length === 0) return false;
      const src = obj.list;
      const out = [];
      for (let i = 0; i < src.length; i++) {
        const item = src[i];
        const ent = String((item && item.entrance) || '');
        const name = String((item && item.name) || '');
        if (ent.indexOf(',square,') === -1 && !SMARTPROGRAM_DROP_RE.test(name)) {
          out.push(item);
        }
      }
      if (out.length === src.length) return false;
      obj.list = out;
      log(`smartprogram: removed ${src.length - out.length} of ${src.length}`);
      return true;
    }

    default:
      return false;
  }
}

(() => {
  if (!getRouteEnabled(PATHNAME)) return $done({});
  const raw = $response && $response.body;
  if (typeof raw !== 'string' || !raw) return $done({});
  let obj;
  try {
    obj = JSON.parse(raw);
  } catch (e) {
    return $done({});
  }
  if (!handleJson(PATHNAME, obj)) return $done({});
  $done({ body: JSON.stringify(obj) });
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
