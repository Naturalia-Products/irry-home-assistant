// node ha/test/test.cjs: dashboard generation against a fake hass, entity references, texts.
global.HTMLElement = class {};
const reg = {};
const wait = {};
global.customElements = {
  get: (n) => reg[n],
  define: (n, c) => {
    reg[n] = c;
    (wait[n] || []).forEach((f) => f());
  },
  whenDefined: (n) =>
    reg[n] ? Promise.resolve() : new Promise((f) => (wait[n] = wait[n] || []).push(f)),
};
global.window = {};
const path = require('path');
const { fakeHass, fakeMulti, fixture, msgArgMin, FW } = require('./fake.cjs');
const lib = require(path.join(__dirname, '..', 'dist', 'irry-the-seven.js'));
/**
 * The device UI's English texts (src/ui/i18n/<part>/en.json and modules/<m>/ui/i18n/<part>/en.json, the one copy), merged;
 * {} in the exported repository, which has only the built texts (FW null): nothing outside its tree is read.
 */
function devEn() {
  if (!FW) return {};
  const fs = require('fs'),
    en = (d) =>
      fs.existsSync(d)
        ? fs
            .readdirSync(d)
            .map((p) => path.join(d, p, 'en.json'))
            .filter((f) => fs.existsSync(f))
        : [];
  const mods = path.join(FW, 'modules'),
    out = {};
  for (const f of [
    ...en(path.join(FW, 'src', 'ui', 'i18n')),
    ...fs.readdirSync(mods).flatMap((m) => en(path.join(mods, m, 'ui', 'i18n'))),
  ])
    Object.assign(out, JSON.parse(fs.readFileSync(f, 'utf8')));
  return out;
}
let fail = 0,
  n = 0;
const ok = (c, msg) => {
  n++;
  if (!c) {
    fail++;
    console.log('FAIL', msg);
  }
  return c;
};
// M-456: the exported repository runs these tests with nothing outside its tree. A firmware file is read only
// through fixture() (listed in FIXTURES, copied by build.py --export) or under FW (null there); the one path that
// climbs out of test/ is FW's own definition in fake.cjs.
{
  const fs = require('fs'),
    up = /['"]\.\.['"]\s*,\s*['"]\.\.['"]/;
  const hits = ['test.cjs', 'fake.cjs'].flatMap((f) =>
    fs
      .readFileSync(path.join(__dirname, f), 'utf8')
      .split('\n')
      .filter((l) => up.test(l) && !/^const FW = /.test(l))
      .map((l) => `${f}: ${l.trim()}`),
  );
  ok(!hits.length, `paths outside the exported tree: ${hits.join(' | ')}`);
}

// Every entity / entity_id value in the generated config must exist in hass.
function refs(o, out = []) {
  if (Array.isArray(o)) o.forEach((x) => refs(x, out));
  else if (o && typeof o === 'object')
    for (const [k, v] of Object.entries(o)) {
      if ((k === 'entity' || k === 'entity_id') && typeof v === 'string') out.push(v);
      else if (k === 'entities' && Array.isArray(v))
        v.forEach((x) => (typeof x === 'string' ? out.push(x) : refs(x, out)));
      else refs(v, out);
    }
  return out;
}
(async () => {
  for (const prefix of [
    'irry_the_seven_8dee48',
    'network_irry_the_seven_8dee48',
    'garden_my_irry',
  ]) {
    const h = fakeHass({ prefix });
    const d = await reg['ll-strategy-dashboard-irry-the-seven'].generate({}, h);
    ok(
      d.views.length === 5 && d.views[2].path === 'day' && d.views[4].path === 'settings',
      `${prefix}: 5 views`,
    );
    const r = refs(d);
    const bad = r.filter((e) => !h.states[e]);
    ok(bad.length === 0, `${prefix}: unknown entities ${bad.join(' ')}`);
    ok(r.length > 100, `${prefix}: ${r.length} references`);
    ok(
      !JSON.stringify(d.views[0]).includes('irry-banner-card') &&
        JSON.stringify(d.views[0]).includes('"irr":true'),
      `${prefix}: no banner, irrigation lines in Zones`,
    );
    // No raw firmware name left: every tile and row carries the name in the device words.
    const unnamed = [];
    (function walk(o) {
      if (Array.isArray(o)) return o.forEach(walk);
      if (!o || typeof o !== 'object') return;
      if (o.type === 'tile' && !o.name) unnamed.push(o.entity);
      if (o.type === 'custom:irry-rows-card')
        o.rows.forEach((r) => {
          if (!r.head && !r.note && !r.name) unnamed.push(r.entity);
        });
      Object.values(o).forEach(walk);
    })(d);
    ok(unnamed.length === 0, `${prefix}: unnamed ${unnamed.join(' ')}`);
    ok(d.views[0].title === 'Stato', `${prefix}: Italian title ${d.views[0].title}`);
  }
  // Renamed entity: falls back on the entity_id suffix.
  const h = fakeHass();
  const id = Object.keys(h.entities).find((i) => h.entities[i].name === 'Valve Power');
  h.entities[id].name = 'Corrente valvole';
  const m = lib.irryModel(h);
  ok(m.E('valve_power') === id, 'renamed entity by suffix');
  ok(
    m.E('irrigation_factor') === 'sensor.network_irry_the_seven_8dee48_irrigation_factor',
    'shortest suffix wins',
  );
  ok(m.zones.length === 7 && m.label(1) === 'Prato' && m.label(2) === 'Zona 2', 'zones and labels');
  ok(
    m.action('rapid') === 'it7ws_8dee48_rapid' && m.action('set_slot') === 'it7ws_8dee48_set_slot',
    'actions by mac',
  );
  ok(lib.irryModel(fakeHass({ zones: 4 })).zones.length === 4, '4 zones');
  // No device, language override, device option.
  const none = fakeHass();
  none.devices = {};
  const dn = await reg['ll-strategy-dashboard-irry-the-seven'].generate({}, none);
  ok(JSON.stringify(dn).includes('Nessun dispositivo Irry'), 'no device message');
  const de = await reg['ll-strategy-dashboard-irry-the-seven'].generate(
    { language: 'de', device: 'Irry The Seven 8dee48' },
    fakeHass(),
  );
  ok(de.views[0].title === 'Status' && de.views[1].title === 'Bewässerung', 'language override');
  const v = await reg['ll-strategy-view-irry-weather'].generate({}, fakeHass());
  // Weather and Settings: one section holding the tabs card; tabs[].sections = the former view sections.
  const tabsOf = (vw) =>
    vw.sections.length === 1 && vw.sections[0].cards[0].type === 'custom:irry-tabs-card'
      ? vw.sections[0].cards[0].tabs
      : null;
  const cardsOf = (vw) =>
    vw.sections
      .flatMap((x) => x.cards || [])
      .flatMap((c) => (c.tabs ? c.tabs.flatMap((tb) => tb.sections.flat()) : [c]));
  const wt = tabsOf(v);
  ok(
    wt &&
      wt.map((x) => x.name).join() === 'Grafici,Attuale,Ecowitt' &&
      wt.map((x) => x.sections.length).join() === '3,2,1',
    `weather tabs ${JSON.stringify(wt && wt.map((x) => [x.name, x.sections.length]))}`,
  );
  ok(
    cardsOf(v).some((x) => x.type === 'statistics-graph' && x.hide_legend && !/\(/.test(x.title)),
    'rain chart: no legend suffix',
  );
  // windrose-card 2.7 wants exactly one of data_period or an active period_selector button.
  reg['windrose-card'] = class {};
  const vr = await reg['ll-strategy-view-irry-weather'].generate({}, fakeHass());
  const rose = cardsOf(JSON.parse(JSON.stringify(vr))).find(
    (x) => x.type === 'custom:windrose-card',
  );
  const act = rose
    ? (rose.buttons_config?.buttons || []).filter((x) => x.type === 'period_selector' && x.active)
        .length
    : -1;
  ok(
    rose && !!rose.data_period !== (act === 1) && act <= 1,
    `windrose period: data_period ${!!rose?.data_period}, active ${act}`,
  );
  delete reg['windrose-card'];
  // windrose-card listed as a resource but registered after this file: the weather view waits for it.
  const late = fakeHass();
  late.resources = [{ url: '/hacsfiles/windrose-card/windrose-card.js?hacstag=1', type: 'module' }];
  setTimeout(() => customElements.define('windrose-card', class {}), 30);
  const vl = JSON.stringify(await reg['ll-strategy-dashboard-irry-the-seven'].generate({}, late));
  ok(vl.includes('custom:windrose-card'), 'windrose registered late is kept');
  delete reg['windrose-card'];
  const sv = await reg['ll-strategy-view-irry-settings'].generate({}, fakeHass());
  const stb = tabsOf(sv);
  // Initial tab: Grafici by default; a remembered tab is found by id, a stale value (old index) falls back to the default.
  {
    const wc = v.sections[0].cards[0],
      mem = {},
      ls = global.localStorage;
    global.localStorage = {
      getItem: (k) => (k in mem ? mem[k] : null),
      setItem: (k, x) => {
        mem[k] = String(x);
      },
    };
    const tc = new lib.IrryTabsCard();
    tc.setConfig(wc);
    const a0 = tc.saved();
    mem['irry.tab.weather'] = 'ecowitt';
    const a1 = tc.saved();
    mem['irry.tab.weather'] = '0';
    const a2 = tc.saved();
    global.localStorage = ls;
    ok(
      wc.default === 'graphs' &&
        wt.map((x) => x.id).join() === 'graphs,now,ecowitt' &&
        a0 === 0 &&
        a1 === 2 &&
        a2 === 0,
      `weather tab memory ${a0},${a1},${a2}`,
    );
  }
  ok(
    stb &&
      stb.map((x) => `${x.name}:${x.sections.length}`).join() === 'Zone:7,Meteo:3,Aux:1,Sistema:4',
    `settings tabs ${stb && stb.map((x) => `${x.name}:${x.sections.length}`)}`,
  );
  ok(
    JSON.stringify(stb[0].sections[0]).includes('"heading":"Zona 1 · Prato"') &&
      JSON.stringify(stb[0].sections[1]).includes('"heading":"Zona 2"'),
    'zone titles: index and name',
  );
  // Weather view without the station: no weather tab.
  const nw = fakeHass();
  for (const k of Object.keys(nw.entities))
    if (/weather_(temperature|wind_speed)$/.test(k)) delete nw.entities[k];
  ok(
    (await reg['ll-strategy-dashboard-irry-the-seven'].generate({}, nw)).views.length === 4,
    'no weather view without station',
  );
  // Texts: ICU plural and placeholders.
  const t = lib.tr('it'),
    te = lib.tr('en');
  ok(
    t('applied', { slot: 2, count: 1 }) === 'Slot 2 scritto su 1 zona',
    t('applied', { slot: 2, count: 1 }),
  );
  ok(
    te('applied', { slot: 2, count: 3 }) === 'Slot 2 written to 3 zones',
    te('applied', { slot: 2, count: 3 }),
  );
  ok(t('fwn_av', { ver: '3.0.1' }).includes('3.0.1'), 'placeholders');
  for (const l of Object.keys(lib.I18N))
    ok(Object.keys(lib.I18N[l]).length === Object.keys(lib.I18N.en).length, `${l} complete`);
  // Firmware Update Status in error (M-251): the code in the device's words mw_err_<code>, the texts the update card
  // and the log show, under the one prefix fw_err; the HTTP status is dropped as there; a code with no text as it came.
  for (const [st, code] of [
    ['error: img', 'img'],
    ['error: sig', 'sig'],
    ['error: dl', 'dl'],
    ['error: md5', 'md5'],
    ['error: plat', 'plat'],
    ['error: confirm', 'confirm'],
    ['error: http 503', 'http'],
  ])
    for (const [l, tt] of [['en', te], ['it', t]]) {
      const got = lib.fwText(tt, st);
      ok(
        lib.I18N.en['mw_err_' + code] != null && got === tt('fw_err', { err: tt('mw_err_' + code) }),
        `fwText ${l} ${st}: ${got}`,
      );
    }
  ok(lib.fwText(te, 'error: zz9') === te('fw_err', { err: 'zz9' }), `fwText unknown: ${lib.fwText(te, 'error: zz9')}`);
  // A refusal of Firmware Install kept as the error code (fw_window): its Blocked Controls text alone, no fw_err.
  ok(
    lib.fwText(te, 'error: fw_window') === lib.ctlWhy(te, 'fwinst', 'fw_window') &&
      lib.fwText(te, 'error: fw_window') !== 'fw_window',
    `fwText refusal: ${lib.fwText(te, 'error: fw_window')}`,
  );
  // Firmware error text.
  const e = lib.errText(m, t, 'it', new Error('limit mon 2026-11-02 06:00-06:10 1,2,3,4'));
  ok(
    e.includes('4 zone') &&
      e.includes('06:00–06:10') &&
      e.includes('Prato, Zona 2, Zona 3, Zona 4'),
    e,
  );
  ok(
    lib.errText(m, t, 'it', new Error('limit tue 06:00-06:10 1,2,3,4')).includes('mar'),
    'weekday error',
  );
  ok(lib.errText(m, t, 'it', new Error('bad zone')) === 'Errore: bad zone', 'generic error');
  // States and units in the device words.
  const hs = fakeHass(),
    ms = lib.irryModel(hs),
    c = { h: hs, m: ms, t, l: 'it' };
  const S = (name) => hs.states[Object.keys(hs.entities).find((i) => hs.entities[i].name === name)];
  const f = (fmt, name) => lib.fmtState(fmt, S(name), c);
  ok(
    f('', 'Weather Wind Speed') === '12,6 km/h' && f('', 'Wind Mean 10 min') === '12,6 km/h',
    'wind in km/h',
  );
  ok(
    f('plant', 'Zone 1 Plant Type') !== 'Cool-season lawn' && f('aux', 'Aux Mode') !== 'Sync',
    'select options translated',
  );
  ok(
    f('method', 'Irrigation Method') === t('m_fao') &&
      f('fw', 'Firmware Update Status').includes('3.0.1'),
    'states translated',
  );
  ok(f('event', 'Last Event') === t('msg_irr_rapid_ok', { s: '1', n: '3' }), 'last event');
  // Last Event in the catalogue format (src/msg_table.json, the one list of codes and argument names): ev()
  // refuses a code or an argument the firmware does not have, so a case never tests a line no firmware writes.
  {
    const MT = require(fixture('msg_table.json')).msgs;
    // The return of a condition adds how long it lasted (modules/notify/fw/notify.h ntf_set), in no catalog row:
    // the argument is named by nat::MSG_ARG_MIN (modules/core/fw/msgval.h).
    const RET = msgArgMin();
    const ev = (code, okRet, args = {}) => {
      if (!MT[code]) throw new Error(`no code ${code} in src/msg_table.json`);
      const names = MT[code].args.concat(okRet && !MT[code].args.includes(RET) ? [RET] : []);
      const bad = Object.keys(args).filter((k) => !names.includes(k));
      if (bad.length) throw new Error(`${code}: no argument ${bad} in src/msg_table.json`);
      return [code, okRet ? 'ok' : '', ...names.filter((k) => k in args).map((k) => `${k}=${args[k]}`)]
        .filter(Boolean)
        .join(' ');
    };
    const E = (s) => lib.eventText(ms, t, 'it', s);
    ok(E(ev('net.lost', true, { min: 12 })) === t('msg_net_lost_ok', { min: '12' }), `return: ${E(ev('net.lost', true, { min: 12 }))}`);
    ok(E(ev('net.lost')) === t('msg_net_lost'), 'condition opened');
    const zo = E(ev('irr.zone_open', false, { z: 2, src: 'ha' }));
    ok(zo.includes(t('mw_src_ha')) && !zo.includes('src='), `word argument: ${zo}`);
    const rr = E(ev('irr.rapid_refused', false, { s: 1, why: 'limit' }));
    ok(!rr.includes('why=') && !rr.includes('{why}'), `error code worded: ${rr}`);
    ok(E('zzz.not_a_code z=1') === 'zzz.not_a_code z=1', 'unknown code shown as it came');
    // The short codes of a firmware before the catalogue stay worded (fallback, 48 h of history).
    ok(E('Rapid S1: 3 zones') === t('applied', { slot: 1, count: 3 }), 'old format still worded');
  }
  ok(
    f('dir', 'Weather Wind Direction').startsWith(t('x_wd_ssw')),
    f('dir', 'Weather Wind Direction'),
  );
  const pz = S('Programs Paused');
  pz.state = 'on';
  ok(
    lib.fmtState('next', S('Next Irrigation'), c, { ref: pz.entity_id }) === t('paused'),
    'next when paused',
  );
  ok(
    lib.ovlText(ms, t, 'it', '2 zones tue 2026-11-03 06:11-06:20 1,2').includes('Prato'),
    'overlap text',
  );
  ok(
    lib.eventText(ms, t, 'it', 'Set slot Z1 S2 refused: limit').includes('Prato'),
    'set slot refused',
  );
  // Zone events as the firmware writes them (D4): codes, worded by the strategy with the zone names.
  ok(
    lib.eventText(ms, t, 'it', 'Run Z1: 10 min').includes('Prato') &&
      lib.eventText(ms, t, 'it', 'Run Z1 end').includes('Prato'),
    `zone events: ${lib.eventText(ms, t, 'it', 'Run Z1: 10 min')} | ${lib.eventText(ms, t, 'it', 'Run Z1 end')}`,
  );
  {
    const u = S('Units').entity_id;
    hs.states = { ...hs.states, [u]: { ...hs.states[u], state: 'Imperial' } };
  } // HA replaces states
  const mi = lib.irryModel(hs),
    ci = { ...c, m: mi };
  ok(
    mi.imp &&
      lib.fmtState('', S('Weather Temperature'), ci) === '65,1 °F' &&
      lib.fmtState('', S('Weather Pressure'), ci) === '29,92 inHg',
    'imperial',
  );
  ok(Math.abs(lib.toUnit(11.2, 'mph', 'm/s') - 5.007) < 0.01, 'back to the entity unit');
  ok(
    lib.alerts(ms, c).some(([, x]) => x === t('paused')),
    'banner paused',
  );
  const jw = JSON.stringify(
    await reg['ll-strategy-dashboard-irry-the-seven'].generate({}, fakeHass()),
  );
  ok(
    /alarm_sound/.test(jw) && /silence_alarm/.test(jw) && /quiet_to/.test(jw),
    'ws: alarm entities',
  );
  // Day plan: Mon 2026-11-02 10:00. Zone 1 Mon/Wed 06:00 10 min, zone 2 every 3 days from 11-02 06:10, zone 3 even
  // days 23:50 30 min (tail after midnight), zone 4 odd days 07:00.
  const hd = fakeHass(),
    md = lib.irryModel(hd),
    Z = lib.devSlots(md),
    td = { dn: lib.dnOf('2026-11-02'), m: 600 };
  const L = (D) =>
    D.list
      .map((x) => `${x.zi + 1}:${lib.hm(x.a)}-${lib.hm(x.b)}${x.tl ? 't' : ''}${x.h ? 'h' : ''}`)
      .join(' ');
  ok((td.dn + 3) % 7 === 0, 'Monday');
  // Adapted minutes as it7::met_dur: at least 1 min, unchanged without a factor or with no duration (D-27).
  // Cases shared with the firmware (C4): tests/fixtures/adaptmin.json.
  JSON.parse(require('fs').readFileSync(fixture('adaptmin.json'), 'utf8')).cases.forEach(
    ({ in: [d, f], out: w }) =>
      ok(lib.adaptMin(d, f) === w, `adaptMin(${d}, ${f}) = ${lib.adaptMin(d, f)}, want ${w}`),
  );
  let D = lib.dayModel(Z, 0, td, null, null);
  ok(L(D) === '1:06:00-06:10 2:06:10-06:25 3:23:50-00:00', `day 0: ${L(D)}`);
  ok(
    D.rows[0].bars.length === 1 && D.rows[0].bars[0].past === 1 && D.rows[2].bars[0].past === 0,
    'past hatched',
  );
  ok(
    L(lib.dayModel(Z, 1, td, null, null)) === '3:00:00-00:20t 4:07:00-07:05',
    `day 1: ${L(lib.dayModel(Z, 1, td, null, null))}`,
  );
  ok(
    L(lib.dayModel(Z, 3, td, null, null)) === '3:00:00-00:20t 2:06:10-06:25 4:07:00-07:05',
    `day 3: ${L(lib.dayModel(Z, 3, td, null, null))}`,
  );
  ok(
    lib.runs({ dm: 2 }, lib.dnOf('2026-10-31')) === false &&
      lib.runs({ dm: 2 }, lib.dnOf('2026-10-29')),
    'odd days skip the 31st',
  );
  // History through the get action: today zone 1 done, zone 2 skipped by rain; yesterday zone 3 by HA past midnight.
  hd.getData[`hist/${td.dn}`] = {
    d: td.dn,
    o: td.dn - 10,
    k: 22272, // HO_SKIPS: 8, 9, 10, 12, 14
    x: 1,
    r: [
      [360, 600, 1, 1, 1, 0],
      [370, 0, 2, 1, 9, 2],
    ],
  };
  hd.getData[`hist/${td.dn - 1}`] = {
    d: td.dn - 1,
    o: td.dn - 10,
    k: 22272,
    x: 0,
    r: [[1430, 1800, 3, 0, 6, 1]],
  };
  const jr = await lib.irryGet(hd, md, 'hist', td.dn),
    jy = await lib.irryGet(hd, md, 'hist', td.dn - 1);
  ok(
    JSON.stringify(hd.ws[0]) ===
      JSON.stringify({
        type: 'call_service',
        domain: 'esphome',
        service: 'it7ws_8dee48_get',
        service_data: { what: 'hist', arg: td.dn },
        return_response: true,
      }),
    `get call ${JSON.stringify(hd.ws[0])}`,
  );
  ok(jr.x === 1 && jr.r.length === 2, 'hist reply');
  D = lib.dayModel(Z, 0, td, jr.r, jy.r);
  ok(
    D.real && L(D) === '3:00:00-00:20th 1:06:00-06:10h 2:06:10-06:10h 3:23:50-00:00',
    `day 0 with history: ${L(D)}`,
  );
  ok(
    D.rows[2].bars.some((b) => b.tl && b.c === 0) && D.rows[0].bars[0].c === 1,
    'history colours: slot 1, by hand',
  );
  ok(
    D.rows[0].bars[0].h === 1 && D.rows[2].bars.some((b) => !b.h && !b.tl),
    'history bars flagged, plan bars not',
  );
  ok(
    lib.dayModel(Z, -1, td, jy.r, null).list.length === 1 &&
      lib.dayModel(Z, -5, td, null, null).none,
    'past days',
  );
  ok(
    lib.getCall(lib.irryModel({ ...hd, services: { esphome: {} } }), 'notes') === null,
    'no get service',
  );
  // Overlaps: zone 2 every day 06:05 15 min on zone 1 Mon/Wed 06:00 10 min. Today with zone 1 at 50 %: 06:00-06:05,
  // no real overlap (1 with the programmed durations); Wednesday: 1 possible overlap.
  const Zo = JSON.parse(JSON.stringify(Z));
  Object.assign(Zo[1].s[0], { t: 365, dm: 0, m: [1, 1, 1, 1, 1, 1, 1] });
  const Do = lib.dayModel(Zo, 0, td, null, null, [50]);
  ok(
    Do.ov.length === 0 && Do.ovp.length === 1 && !Do.pos && Do.rows[0].bars[0].b === 365,
    `overlaps today: ${JSON.stringify([Do.ov, Do.ovp])}`,
  );
  const Dp = lib.dayModel(Zo, 2, td, null, null, [50]);
  ok(
    Dp.pos && Dp.ov.length === 1 && Dp.ov[0].a === 365 && Dp.ov[0].b === 370,
    `possible overlaps: ${JSON.stringify(Dp.ov)}`,
  );
  ok(
    lib.dayModel(Zo, 0, td, null, null).ov.length === 1,
    'today with no factor: the programmed durations',
  );
  // Events: start/end pair = one row with the zone name, slot and outcome from the history; slot writes grouped;
  // a skip from the history only; zone numbers in the texts replaced by the names.
  const he = fakeHass(),
    me = lib.irryModel(he),
    now = Date.now(),
    at = (min) => new Date(Math.floor(now / 60e3) * 60e3 - min * 60e3);
  const k0 = lib.devToday(he, at(120)),
    k9 = lib.devToday(he, at(30));
  const He = { [k0.dn]: [[k0.m, 600, 1, 1, 1, 0]] };
  He[k9.dn] = [...(He[k9.dn] || []), [k9.m, 0, 4, 1, 9, 0]];
  const ev = [
    { s: 'Run Z1: 10 min', at: at(120) },
    { s: 'Run Z1 end', at: at(110) },
    { s: 'Set slot Z1 S1', at: at(100) },
    { s: 'Set slot Z2 S1', at: at(99) },
    { s: 'Set slot Z3 S2', at: at(98) },
    { s: 'Run Z2 end', at: at(60) },
    { s: 'Set slot Z2 S2 refused: limit', at: at(50) },
    { s: 'Run Z3: 5 min', at: at(2) },
  ];
  lib.setSkips(22272); // /irr/hist k (it7::HO_SKIPS), normally set by the get hist reply
  const EV = lib.evModel(me, t, 'it', he, ev, He).map((x) => `${x.tm} ${x.txt}`);
  const hmA = (min) => lib.hm(lib.devToday(he, at(min)).m);
  const want = [
    `${hmA(2)}– Zona 3 · ${t('in_prog')}`,
    `${hmA(30)} Zona 4 · S1 · ${t('h_o9')}`,
    `${hmA(50)} Zona 2 · ${t('slot')} 2: ${t('e_limit')}`,
    `…–${hmA(60)} Zona 2`,
    `${hmA(100)}–${hmA(98)} Slot 1, 2 scritti su 3 zone`,
    `${hmA(120)}–${hmA(110)} Prato · 10 min · S1`,
  ];
  ok(
    JSON.stringify(EV) === JSON.stringify(want),
    `events model ${JSON.stringify(EV)} != ${JSON.stringify(want)}`,
  );
  // Status: zones as Open / Closed rows, wind thresholds in whole units.
  const sj = await reg['ll-strategy-view-irry-status'].generate({}, fakeHass());
  const zr = sj.sections
    .flatMap((x) => x.cards)
    .find(
      (x) =>
        x.type === 'custom:irry-rows-card' && x.rows.some((r) => /zone_1_manual$/.test(r.entity)),
    );
  ok(
    zr &&
      zr.rows.find((r) => /zone_1_manual$/.test(r.entity)).fmt === 'open' &&
      !JSON.stringify(sj).includes(
        '"type":"tile","entity":"switch.network_irry_the_seven_8dee48_zone_1_manual"',
      ),
    'status: zones open / closed',
  );
  const hw = fakeHass(),
    cw = { h: hw, m: lib.irryModel(hw), t, l: 'it' };
  const wr = sj.sections
    .flatMap((x) => x.cards)
    .flatMap((x) => x.rows || [])
    .find((r) => /wind_mean_10_min$/.test(r.entity));
  ok(
    lib.fmtState('pair', hw.states[wr.entity], cw, wr) === '12,6 / 18 km/h',
    `wind pair ${lib.fmtState('pair', hw.states[wr.entity], cw, wr)}`,
  );
  // Ecowitt raw fields: groups, piezo label, battery names, sea-level pressure from the device, unknown fields.
  const ce = { h: hd, m: md, t, l: 'it' };
  const G = lib.ecoGroups(
    ce,
    {
      tempf: '64.4',
      humidity: '60',
      baromrelin: '29.9',
      soilmoisture2: '41',
      wh65batt: '0',
      soilbatt2: '1.4',
      drain_piezo: '0.2',
      PASSKEY: 'x',
      foo: '1',
    },
    '1013,2 hPa',
    undefined,
    { dp: 10.2, tf: 17.6, wc: null, lux: 31791 },
  );
  const gh = G.map((x) => x.head),
    gr = Object.fromEntries(G.filter((x) => x.head !== t('es_g_bat')).flatMap((x) => x.rows));
  const gb = Object.fromEntries(G.find((x) => x.head === t('es_g_bat')).rows);
  ok(
    gh.includes(t('es_g_soil')) &&
      gh.includes(t('es_g_bat')) &&
      gh[gh.length - 1] === t('es_g_unk'),
    `eco groups ${gh}`,
  );
  ok(
    gr[t('m_psl')] === '1013,2 hPa' &&
      gr[`${t('es_sm')} CH2`] === '41 %' &&
      gr.foo === '1' &&
      !gr.PASSKEY &&
      gr[`${t('es_dp')} · ${t('es_calc')}`] === '10,2 °C' &&
      !gr[`${t('es_wc')} · ${t('es_calc')}`],
    `eco rows ${JSON.stringify(gr)}`,
  );
  ok(
    gr[t('m_t')] === '18,0 °C' &&
      gr[`${t('es_rd')} · piezo`] === '5,1 mm' &&
      gb[t('m_batt')] === t('m_batt_ok') &&
      gb[`${t('es_sm')} CH2`] === '1,40 V',
    JSON.stringify(gb),
  );
  // Only the extras: a field whose entity has a value is left out; 16-point direction with degrees; UV with no unit.
  const G2 = lib.ecoGroups(
    ce,
    { tempf: '64.4', baromrelin: '29.9', drain_piezo: '0.2', winddir: '200', uv: '3' },
    '1013,2 hPa',
    (k) => k === 'weather_temperature' || k === 'weather_pressure_sea_level',
  );
  const g2 = Object.fromEntries(G2.flatMap((x) => x.rows));
  ok(
    !g2[t('m_t')] &&
      !g2[t('m_psl')] &&
      g2[`${t('es_rd')} · piezo`] === '5,1 mm' &&
      g2[t('w_dir')] === `${t('x_wd_ssw')} · 200°` &&
      g2[t('es_uv')] === '3',
    `eco extras ${JSON.stringify(g2)}`,
  );
  // Status: firmware version row, uptime as a duration, value / threshold pairs; Find note.
  const js = JSON.stringify(await reg['ll-strategy-view-irry-status'].generate({}, fakeHass()));
  const jg = JSON.stringify(stb[3].sections[1]);
  ok(
    !js.includes(`"heading":"${t('x_diag')}"`) &&
      !js.includes('"value":"3.0.0"') &&
      js.includes('irry-events-card') &&
      !js.includes('"logbook"'),
    'status: no diagnostics, events card',
  );
  ok(
    jg.includes(`"heading":"${t('x_diag')}"`) &&
      jg.includes('"value":"3.0.0"') &&
      jg.includes('uptime') &&
      JSON.stringify(stb[3].sections[0]).includes('restart'),
    'settings Sistema: diagnostics after Device',
  );
  ok(
    lib.fmtState('dur', { state: '5530', attributes: {} }, c) === `1 ${t('h')} 32 ${t('min')}`,
    `uptime ${lib.fmtState('dur', { state: '5530', attributes: {} }, c)}`,
  );
  ok(
    JSON.stringify(await reg['ll-strategy-view-irry-settings'].generate({}, fakeHass())).includes(
      t('find_ok'),
    ),
    'Find note',
  );
  // R8 Mode: in Aux mode zone 7 is left out of every view, in Zone 7 mode the Aux items.
  {
    const tag = 'ws';
    const ha = fakeHass({ r8: 'Aux' }),
      hz = fakeHass({ r8: 'Zone 7' });
    const da = await reg['ll-strategy-dashboard-irry-the-seven'].generate({}, ha),
      dz = await reg['ll-strategy-dashboard-irry-the-seven'].generate({}, hz);
    const views = async (hh) => {
      const o = [];
      for (const k of ['status', 'irrigation', 'day', 'weather', 'settings'])
        o.push(await reg[`ll-strategy-view-irry-${k}`].generate({}, hh));
      return o;
    };
    const ja = JSON.stringify([da, await views(ha)]),
      jz = JSON.stringify([dz, await views(hz)]);
    ok(
      lib.irryModel(ha).zones.join() === '1,2,3,4,5,6' &&
        lib.irryModel(ha).aux &&
        !/zone_7_|"zone":7/.test(ja) &&
        /_aux"|aux_mode/.test(ja),
      `${tag} Aux mode: no zone 7`,
    );
    ok(
      lib.irryModel(hz).zones.length === 7 &&
        !lib.irryModel(hz).aux &&
        /zone_7_/.test(jz) &&
        !/_aux"|aux_mode|aux_label|aux_on_delay/.test(jz),
      `${tag} Zone 7 mode: no Aux`,
    );
    const sa = tabsOf(await reg['ll-strategy-view-irry-settings'].generate({}, ha))
      .map((x) => `${x.id}:${x.sections.length}`)
      .join();
    const sz = tabsOf(await reg['ll-strategy-view-irry-settings'].generate({}, hz))
      .map((x) => x.id)
      .join();
    ok(
      sa === `zones:6,weather:3,aux:1,system:4` && sz === 'zones,weather,system',
      `${tag} settings tabs ${sa} / ${sz}`,
    );
    ok(
      lib
        .ovlText(lib.irryModel(ha), t, 'it', '2 zones tue 2026-11-03 06:11-06:20 6,7')
        .endsWith(lib.irryModel(ha).label(6)),
      `${tag} overlap text without zone 7`,
    );
  }
  // Irrigation: one tabs card with the "lead" layout, Rapid first, then the zones in order.
  {
    const iv = await reg['ll-strategy-view-irry-irrigation'].generate({}, fakeHass()),
      ic = iv.sections[0].cards[0];
    ok(
      iv.sections.length === 1 &&
        ic.type === 'custom:irry-tabs-card' &&
        ic.layout === 'lead' &&
        ic.tabs.length === 1 &&
        ic.tabs[0].sections.length === 8 &&
        JSON.stringify(ic.tabs[0].sections[0]).includes('irry-rapid-card') &&
        JSON.stringify(ic.tabs[0].sections[7]).includes('"zone":7'),
      'irrigation: lead layout, Rapid then Z1..Z7',
    );
  }
  // No empty section or card in any view.
  for (const hh of [fakeHass()])
    for (const k of ['status', 'irrigation', 'day', 'weather', 'settings']) {
      const vv = await reg[`ll-strategy-view-irry-${k}`].generate({}, hh);
      ok(
        vv.sections.every((x) => x && x.cards.every(Boolean)),
        `${k}: no empty section or card`,
      );
    }
  // The new cards paint against the fake hass (a stub DOM: catches runtime errors, not the look).
  const el = () => ({ addEventListener() {}, dataset: {}, value: '' });
  global.setInterval = () => 0;
  global.clearInterval = () => {};
  const hc = fakeHass(),
    tdc = lib.devToday(hc);
  hc.getData = {
    hist: { d: tdc.dn, o: tdc.dn - 3, x: 0, r: [[360, 600, 1, 1, 7, 0]] },
    ecoraw: { age: 12, f: { tempc: '18', humidity: '50', windspeedkmh: '5', dewpointc: '9' } },
    mhist: { p: 1, rs: 86400, r0: (tdc.dn - 6) * 86400, rn: [0, 1.2, 0, 0, 3.4, 0, 0.2] },
    notes: { run: 0, v: '3.0.1', url: 'https://example.com/n' },
  };
  const evId = lib.irryModel(hc).E('last_event'),
    nowS = Date.now() / 1000;
  hc.history = {
    [evId]: [
      { s: 'Set slot Z1 S2', lu: nowS - 7200 },
      { s: 'Rapid S1: 3 zones', lu: nowS - 60 },
    ],
  };
  for (const [name, cls] of [
    ['events', lib.IrryEventsCard],
    ['day', lib.IrryDayCard],
    ['eco', lib.IrryEcoCard],
    ['coef', lib.IrryCoefCard],
    ['cal', lib.IrryCalCard],
    ['notes', lib.IrryNotesCard],
  ]) {
    const card = new cls();
    let html = '';
    card.style = {};
    card.dispatchEvent = () => {};
    card.attachShadow = () => {
      card.shadowRoot = {
        activeElement: null,
        set innerHTML(v) {
          html = v;
        },
        get innerHTML() {
          return html;
        },
        querySelector: () => el(),
        querySelectorAll: () => [el()],
      };
      return card.shadowRoot;
    };
    try {
      card.setConfig({});
      card.hass = hc;
      await new Promise((r) => setImmediate(r));
      card.hass = hc;
      ok(html.length > 0, `${name} card painted`);
      if (name === 'day')
        ok(
          html.includes(t('h_o7')) && html.includes('nowl') && html.includes('tlt'),
          'day card: badge, now-line, timeline',
        );
      if (name === 'coef')
        ok(
          html.includes(t('m_hist')) && html.includes('3,4') && html.includes(t('x_all_zones')),
          'coef card: rain of the last days, all zones',
        );
      if (name === 'events')
        ok(
          html.includes(t('x_ev_set1', { slots: '2', count: 1 })) &&
            html.includes(t('applied', { slot: 1, count: 3 })) &&
            !html.includes('Rapid S1'),
          `events card ${html.replace(/<style>[^]*<\/style>/, '')}`,
        );
      if (name === 'notes') ok(html.includes('https://example.com/n'), 'notes card: link');
      if (name === 'eco')
        ok(html.includes(t('es_g_out')) && html.includes('12 s'), 'eco card: groups and age');
    } catch (e) {
      ok(false, `${name} card: ${e.stack}`);
    }
  }
  // ---------------------------------------------------------------- 0.3.x functions: pure helpers and card methods.
  // Card on a stub shadow root: paint() output in html(), controls as plain objects.
  const mk = (cls, cfg, hh) => {
    const card = new cls();
    let html = '';
    card.style = {};
    card.dispatchEvent = () => {};
    card.attachShadow = () => {
      card.shadowRoot = {
        activeElement: null,
        set innerHTML(v) {
          html = v;
        },
        get innerHTML() {
          return html;
        },
        querySelector: () => el(),
        querySelectorAll: () => [],
      };
      return card.shadowRoot;
    };
    card.setConfig(cfg);
    card.hass = hh;
    return { card, html: () => html };
  };
  const tick = () => new Promise((r) => setImmediate(r));
  const sset = (hh, name, state, attributes) => {
    const id = Object.keys(hh.entities).find((i) => hh.entities[i].name === name);
    hh.states = {
      ...hh.states,
      [id]: { entity_id: id, state, attributes: attributes || hh.states[id].attributes },
    }; // as HA: a new object
  };
  // hacsReady: resources unreadable or with no HACS card listed: no wait.
  {
    const keep = [reg['windrose-card'], reg['mini-graph-card']];
    delete reg['windrose-card'];
    delete reg['mini-graph-card'];
    const t0 = Date.now();
    await lib.hacsReady({ callWS: () => Promise.reject(new Error('no')) });
    await lib.hacsReady({ callWS: () => Promise.resolve([]) });
    await lib.hacsReady({ callWS: () => Promise.resolve([{ url: '/local/other.js' }]) });
    const hr = fakeHass();
    hr.callWS = () => Promise.reject(new Error('no'));
    const vr = JSON.stringify(await reg['ll-strategy-view-irry-weather'].generate({}, hr));
    ok(
      Date.now() - t0 < 200 && !vr.includes('windrose-card') && vr.includes('irry-tabs-card'),
      `hacsReady: no resources, no wait (${Date.now() - t0} ms)`,
    );
    if (keep[0]) reg['windrose-card'] = keep[0];
    if (keep[1]) reg['mini-graph-card'] = keep[1];
  }
  // Rows card writes: each domain with its own service, on the row entity; invalid text and a cancelled confirm write nothing.
  {
    const hw2 = fakeHass(),
      mw = lib.irryModel(hw2),
      E = mw.E;
    const sw2 = JSON.stringify(await reg['ll-strategy-view-irry-settings'].generate({}, hw2));
    const thr = { entity: E('wind_mean_threshold'), edit: true, int: true };
    const R = [
      { entity: E('programs_paused'), edit: true },
      { entity: E('units'), edit: true },
      { entity: E('weather_prefix'), edit: true, pat: '^sensor\\.[a-z0-9_]+$' },
      { entity: E('quiet_from'), edit: true },
      { entity: E('restart'), edit: true, confirm: 'Restart?' },
      thr,
    ];
    const { card } = mk(lib.IrryRowsCard, { rows: R }, hw2);
    const fe = (value, x = {}) => ({
      value,
      blur() {},
      classList: {
        add(c) {
          x.bad = c;
        },
      },
      ...x,
    });
    const last = () => hw2.calls[hw2.calls.length - 1];
    const W = async (row, e) => {
      const n0 = hw2.calls.length;
      await card.write(row, e);
      return hw2.calls.length > n0 ? last() : null;
    };
    const cs = [];
    cs.push(
      await W(R[0], fe('', { checked: true })),
      await W(R[1], fe('Metric')),
      await W(R[3], fe('06:30')),
    );
    const bad = {};
    const cbad = await W(R[2], fe('Sensor X', bad)),
      cgood = await W(R[2], fe('sensor.ws_2350'));
    global.window.confirm = () => false;
    const cno = await W(R[4], fe(''));
    global.window.confirm = () => true;
    const cyes = await W(R[4], fe(''));
    const sig = (c) =>
      c && `${c.domain}.${c.service} ${JSON.stringify(c.data)} ${c.target && c.target.entity_id}`;
    ok(
      sig(cs[0]) === `switch.turn_on {} ${E('programs_paused')}` &&
        sig(cs[1]) === `select.select_option {"option":"Metric"} ${E('units')}` &&
        sig(cs[2]) === `time.set_value {"time":"06:30:00"} ${E('quiet_from')}`,
      `rows write: switch, select, time ${cs.map(sig)}`,
    );
    ok(
      !cbad &&
        bad.bad === 'bad' &&
        sig(cgood) === `text.set_value {"value":"sensor.ws_2350"} ${E('weather_prefix')}`,
      'rows write: text pattern',
    );
    ok(!cno && sig(cyes) === `button.press {} ${E('restart')}`, 'rows write: button confirm');
    // Wind thresholds: whole km/h (mph) on screen, written in m/s on the entity step, within its range.
    const ctl = card.control('number', thr, hw2.states[thr.entity], 5, 'x');
    const nv = [];
    for (const v of ['20', '19,5', '200', '-3']) nv.push((await W(thr, fe(v))).data.value);
    const hi2 = fakeHass();
    sset(hi2, 'Units', 'Imperial');
    const ci = mk(lib.IrryRowsCard, { rows: [thr] }, hi2).card;
    const ctli = ci.control('number', thr, hi2.states[thr.entity], 0, 'x');
    await ci.write(thr, fe('12'));
    const swr = tabsOf(JSON.parse(sw2))
      .flatMap((x) => x.sections.flat())
      .flatMap((x) => x.rows || [])
      .filter((r) => /wind_(mean|gust)_threshold$/.test(r.entity));
    ok(
      swr.length === 2 && swr.every((r) => r.edit && r.int),
      'settings: wind threshold rows edit, whole units',
    );
    ok(
      ctl.includes('value="18"') &&
        ctl.includes('step="1"') &&
        ctl.includes('km/h') &&
        ctli.includes('value="11"') &&
        ctli.includes('mph'),
      `wind threshold control ${ctl} / ${ctli}`,
    );
    ok(
      nv.join() === '5.6,5.4,25.5,0' &&
        hi2.calls[0].data.value === 5.4 &&
        hi2.calls[0].target.entity_id === thr.entity,
      `wind threshold write ${nv} / ${hi2.calls[0].data.value}`,
    );
  }
  // Conditional rows (B4): the rain entity fields without an Ecowitt feed, the Ecowitt note with one; quiet hours only in that mode.
  {
    const hb = fakeHass(),
      cfgs = tabsOf(await reg['ll-strategy-view-irry-settings'].generate({}, hb))
        .flatMap((x) => x.sections.flat())
        .filter((x) => x.type === 'custom:irry-rows-card')
        .flatMap((x) => x.rows);
    const shown = () =>
      cfgs
        .filter((r) => r.only && lib.rowShown(hb, r))
        .map((r) => (r.entity ? r.entity.replace(/^.*\./, '') : 'eco_note'));
    sset(hb, 'Weather Feed', 'none');
    sset(hb, 'Alarm Sound', 'On');
    const s1 = shown().join();
    sset(hb, 'Weather Feed', 'ok');
    sset(hb, 'Alarm Sound', 'Quiet Hours');
    const s2 = shown().join();
    sset(hb, 'Weather Feed', 'unavailable');
    const s3 = shown().join();
    const p = 'network_irry_the_seven_8dee48_';
    ok(
      s1 === `${p}rain_entity,${p}rain_attribute,${p}weather_prefix` &&
        s2 === `eco_note,${p}quiet_from,${p}quiet_to` &&
        s3.startsWith(`${p}rain_entity`),
      `conditional rows ${s1} / ${s2} / ${s3}`,
    );
    const rc = mk(lib.IrryRowsCard, { rows: cfgs.filter((r) => r.only && r.entity) }, hb);
    ok(
      rc.html().includes(t('rain_ent')) && rc.html().includes(t('buz_from')),
      'conditional rows painted',
    );
  }
  // Effective duration today (B7): the slot duration scaled by the zone factor; nothing when the method does not adapt.
  {
    const he7 = fakeHass();
    sset(he7, 'Zone 1 Irrigation Factor', '80');
    const sc = mk(lib.IrrySlotCard, { zone: 1 }, he7).card,
      e10 = sc.est({ duration: 10 }),
      e0 = sc.est({ duration: 0 });
    sset(he7, 'Zone 1 Plant Type', 'Not adapted');
    const ena = sc.est({ duration: 10 });
    sset(he7, 'Zone 1 Plant Type', 'Cool-season lawn');
    sset(he7, 'Irrigation Method', 'None');
    const eno = sc.est({ duration: 10 });
    ok(
      e10.includes(t('x_today_est', { min: 8 })) && e0 === '' && ena === '' && eno === '',
      `slot effective duration ${e10}|${e0}|${ena}|${eno}`,
    );
  }
  // Rapid card: the zones in use (no zone 7 in Aux mode), move buttons off at the ends, the action data, the limit refusal.
  {
    const hr8 = fakeHass({ r8: 'Aux' }),
      rp = mk(lib.IrryRapidCard, {}, hr8),
      rh = rp.html(),
      rc = rp.card;
    const zs = [...rh.matchAll(/data-zone="(\d)"/g)].map((x) => x[1]).join();
    ok(
      zs === '1,2,4,3,5,6' &&
        /data-mv="0" data-d="-1" disabled/.test(rh) &&
        /data-mv="5" data-d="1" disabled/.test(rh) &&
        !/data-mv="0" data-d="1" disabled/.test(rh) &&
        !/data-mv="5" data-d="-1" disabled/.test(rh),
      `rapid card zones ${zs}`,
    );
    await rc.go();
    const g1 = hr8.calls[hr8.calls.length - 1];
    rc._v.mode = 'every';
    rc._v.every_n = 3;
    rc._v.from = '2026-11-02';
    rc._inc.add(5);
    await rc.go();
    const g2 = hr8.calls[hr8.calls.length - 1];
    hr8.fail = 'limit mon 06:00-06:10 1,2,7';
    await rc.go();
    ok(
      g1.service === 'it7ws_8dee48_rapid' &&
        g1.data.zones === '1,2,4,3' &&
        g1.data.mode === 'week' &&
        g1.data.days === 'mon,wed' &&
        g1.data.every_n === 0 &&
        g1.data.from === '' &&
        g1.data.slot === 1 &&
        g1.data.start === '06:00' &&
        g1.data.duration === 10,
      `rapid go ${JSON.stringify(g1.data)}`,
    );
    ok(
      g2.data.zones === '1,2,4,3,5' &&
        g2.data.mode === 'every' &&
        g2.data.every_n === 3 &&
        g2.data.from === '2026-11-02' &&
        g2.data.days === '',
      `rapid go every ${JSON.stringify(g2.data)}`,
    );
    const lm = rc._msgs.r;
    ok(
      lm.cls === 'err' &&
        lm.text === lib.errText(lib.irryModel(hr8), t, 'it', new Error(hr8.fail)) &&
        lm.text.includes(t('x_zone_n', { n: 2 })) &&
        !lm.text.includes('7'),
      `rapid limit ${lm.text}`,
    );
  }
  // Events: slot writes more than 5 min apart are two rows; a zone with no name is "Zona N".
  {
    const hv = fakeHass(),
      mv = lib.irryModel(hv),
      now2 = Date.now(),
      at2 = (min) => new Date(Math.floor(now2 / 60e3) * 60e3 - min * 60e3);
    const E2 = lib
      .evModel(
        mv,
        t,
        'it',
        hv,
        [
          { s: 'Set slot Z1 S1', at: at2(30) },
          { s: 'Set slot Z2 S1', at: at2(20) },
          { s: 'Run Z2: 5 min', at: at2(10) },
          { s: 'Run Z2 end', at: at2(5) },
        ],
        {},
      )
      .map((x) => x.txt);
    ok(
      E2.length === 3 &&
        E2[0].startsWith(`${t('x_zone_n', { n: 2 })} · `) &&
        E2[1] === E2[2] &&
        E2[1] === t('x_ev_set1', { slots: '1', count: 1 }),
      `events: separate writes ${JSON.stringify(E2)}`,
    );
  }
  // Day card overlaps: a later day shows the possible ones (dashed), today with the zone factor the real and programmed counts.
  {
    const ho = fakeHass();
    for (const d of ['1-Mon', '2-Tue', '3-Wed', '4-Thu', '5-Fri', '6-Sat', '7-Sun']) {
      sset(ho, `Zone 1 S1 ${d}`, 'on');
      sset(ho, `Zone 2 S1 ${d}`, 'on');
    }
    sset(ho, 'Zone 2 S1 Start', '06:05:00');
    sset(ho, 'Zone 2 S1 Days Mode', 'Weekdays');
    const dl = mk(lib.IrryDayCard, {}, ho);
    dl.card._g = 2;
    dl.card._sig = '';
    dl.card.hass = ho;
    await tick();
    const ph = dl.html();
    sset(ho, 'Zone 1 Irrigation Factor', '50');
    const d0 = mk(lib.IrryDayCard, {}, ho);
    await tick();
    const th = d0.html();
    ok(
      ph.includes('class="ovw po"') &&
        ph.includes(t('x_ovl_pos', { count: 1 })) &&
        ph.includes(t('x_ovl_poss')),
      'day card: possible overlaps on a later day',
    );
    ok(
      th.includes(`${t('x_ovl_pos', { count: 1 })}, ${t('x_ovl_today', { count: 0 })}`) &&
        !th.includes('class="ovw'),
      'day card today: 0 real, 1 programmed',
    );
    // The overlap limit is the firmware's (get prog mo): today two zones together are over mo 1, not over mo 3;
    // with no mo in the reply no window is marked over it.
    sset(ho, 'Zone 1 Irrigation Factor', '100');
    const ovh = async (prog) => {
      if (prog) ho.getData.prog = prog;
      else delete ho.getData.prog;
      const c = mk(lib.IrryDayCard, {}, ho);
      await tick();
      await tick();
      return c.html();
    };
    const [h1, h3, h0] = [await ovh({ rk: [0, 0, 0], mo: 1 }), await ovh({ rk: [0, 0, 0], mo: 3 }), await ovh(null)];
    ok(
      h1.includes('class="ovw er"') &&
        h3.includes('class="ovw"') &&
        !h3.includes('ovw er') &&
        h0.includes('class="ovw"') &&
        !h0.includes('ovw er') &&
        ho.ws.some((q) => (q.service_data || {}).what === 'prog'),
      'day card: overlap limit from get prog mo',
    );
  }
  // Timeline range: 1 h around the bars on whole hours, at least 4 h, up to 24:00; the whole day with no bar or when asked.
  {
    const R2 = (bars, full) => lib.dayRange(bars, full).join('-');
    ok(
      R2([{ a: 360, b: 385 }]) === '300-540' &&
        R2([{ a: 1430, b: 1460 }]) === '1200-1440' &&
        R2([]) === '0-1440' &&
        R2([{ a: 360, b: 385 }], true) === '0-1440' &&
        R2([{ a: 0, b: 30 }]) === '0-240' &&
        R2([
          { a: 300, b: 420 },
          { a: 900, b: 960 },
        ]) === '240-1020',
      `day range ${R2([{ a: 360, b: 385 }])} ${R2([{ a: 1430, b: 1460 }])} ${R2([{ a: 0, b: 30 }])} ${R2(
        [
          { a: 300, b: 420 },
          { a: 900, b: 960 },
        ],
      )}`,
    );
  }
  // Tabs card grid: rows of the lead layout from the number of zones (7: 3 rows, Aux mode 6: 2 rows).
  {
    const gr2 = async (hh) => {
      const cfg = (await reg['ll-strategy-view-irry-irrigation'].generate({}, hh)).sections[0]
        .cards[0];
      const ls = global.localStorage;
      global.localStorage = { getItem: () => null, setItem() {} };
      const tc = mk(lib.IrryTabsCard, cfg, hh);
      global.localStorage = ls;
      return (tc.html().match(/grid lead" style="--rows:(\d)/) || [])[1];
    };
    const g7 = await gr2(fakeHass()),
      g6 = await gr2(fakeHass({ r8: 'Aux' }));
    ok(g7 === '3' && g6 === '2', `tabs lead rows ${g7} / ${g6}`);
  }
  // R8 Mode with no valid state: both zone 7 and Aux, as with no R8 Mode entity.
  {
    const mu = lib.irryModel(fakeHass({ r8: 'unavailable' }));
    ok(mu.zones.length === 7 && mu.aux, 'R8 Mode unavailable: zone 7 and Aux');
  }
  // Clock and graph decimals: HA profile time format, else the language; decimals of the HA unit.
  {
    const sys = ['h23', 'h24'].includes(
      new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hourCycle,
    );
    ok(
      lib.hour24({ locale: { time_format: '24', language: 'en' } }) === true &&
        lib.hour24({ locale: { time_format: '12', language: 'it' } }) === false &&
        lib.hour24({ locale: { time_format: 'language', language: 'it' } }) === true &&
        lib.hour24({ locale: { time_format: 'language', language: 'en' } }) === false &&
        lib.hour24({ locale: { time_format: 'system', language: 'it' } }) === sys &&
        lib.hour24({}) === false,
      'hour24',
    );
    const hd2 = fakeHass();
    sset(hd2, 'Weather Pressure', '29.92', { unit_of_measurement: 'inHg' });
    sset(hd2, 'Weather Pressure Sea Level', '30.01', { unit_of_measurement: 'inHg' });
    sset(hd2, 'Weather Humidity', '60', { unit_of_measurement: '%' });
    const md2 = lib.irryModel(hd2);
    const ud = [
      'weather_temperature',
      'weather_pressure',
      'weather_humidity',
      'weather_wind_speed',
      'weather_uv_index',
    ]
      .map((k) => lib.unitDec(md2, k))
      .join();
    const mg = reg['mini-graph-card'];
    reg['mini-graph-card'] = class {};
    const wj = JSON.stringify(await reg['ll-strategy-view-irry-weather'].generate({}, hd2));
    if (mg) reg['mini-graph-card'] = mg;
    else delete reg['mini-graph-card'];
    ok(
      ud === '1,2,0,1,0' && wj.includes('"hour24":true') && wj.includes('"decimals":2'),
      `unit decimals ${ud} ${(wj.match(/"(hour24|decimals)":\w+/g) || []).join()}`,
    );
  }
  // Coefficients (B5): the shared value once, then the zones that differ; zones with no slot enabled left out.
  {
    const hk = fakeHass(),
      mkm = () => lib.irryModel(hk),
      L = () =>
        lib
          .coefLines(mkm(), t, 'it')
          .map((x) => x.join(': '))
          .join(' | ');
    for (let z = 1; z <= 7; z++) sset(hk, `Zone ${z} Irrigation Factor`, '80');
    const k1 = L();
    sset(hk, 'Zone 2 Irrigation Factor', '90');
    const k2 = L();
    [1, 2, 3, 4].forEach((z, i) => sset(hk, `Zone ${z} Irrigation Factor`, String(60 + i * 10)));
    const k3 = L();
    sset(hk, 'Zone 4 Plant Type', 'Not adapted');
    sset(hk, 'Zone 3 Sheltered from Rain', 'on');
    const k4 = L();
    ok(k1 === `${t('x_all_zones')}: 80 %`, `coef: one shared value ${k1}`);
    ok(k2 === `${t('x_all_zones')}: 80 % | Zona 2: 90 %`, `coef: one zone differs ${k2}`);
    ok(
      k3 === 'Prato: 60 % | Zona 2: 70 % | Zona 3: 80 % | Zona 4: 90 %',
      `coef: all differ, zones with no slot left out ${k3}`,
    );
    ok(
      k4 === `Prato: 60 % | Zona 2: 70 % | Zona 3: 80 % · ${t('m_sh')} | Zona 4: ${t('m_pt_none')}`,
      `coef: sheltered, not adapted ${k4}`,
    );
    sset(hk, 'Irrigation Method', 'None');
    const kc = mk(lib.IrryCoefCard, {}, hk);
    await tick();
    ok(
      kc.html().includes(t('wx_c_off')) && !kc.html().includes(t('x_all_zones')),
      'coef card: method off',
    );
  }
  // Banner wind texts: resume after the window -> the skip; resume inside it -> resume and window end; waiting zones.
  {
    const hwp = fakeHass(),
      cwp = () => ({ h: hwp, m: lib.irryModel(hwp), t, l: 'it' }),
      now3 = Date.now();
    const iso = (min) => new Date(now3 + min * 60e3).toISOString();
    sset(hwp, 'Wind Pause', 'paused');
    sset(hwp, 'Wind Resume', 'unknown'); // the firmware leaves it empty when the rest is skipped (D-62)
    sset(hwp, 'Wind Skip At', iso(20.5));
    sset(hwp, 'Wind Paused Zones', '1,2');
    sset(hwp, 'Wind Waiting Zones', '');
    const a1 = lib.alerts(lib.irryModel(hwp), cwp()).map((x) => x[1]);
    sset(hwp, 'Wind Resume', iso(30.5));
    sset(hwp, 'Wind Skip At', iso(45.5));
    const a2 = lib.alerts(lib.irryModel(hwp), cwp()).map((x) => x[1]);
    sset(hwp, 'Wind Pause', 'waiting');
    sset(hwp, 'Wind Waiting Zones', '2');
    const a3 = lib.alerts(lib.irryModel(hwp), cwp()).map((x) => x[1]);
    const ft = (min) => lib.fmtTime(iso(min), cwp());
    ok(
      a1.includes(
        [t('wp'), t('wp_skip', { time: ft(20.5) }), t('wp_zs', { list: 'Prato, Zona 2' })].join(
          ' · ',
        ),
      ),
      `banner wind skip ${JSON.stringify(a1)}`,
    );
    ok(
      a2.some(
        (x) =>
          x.startsWith(`${t('wp')} · `) &&
          x.includes(` · ${t('wp_win', { time: ft(45.5) })}`) &&
          !x.includes(t('wp_skip', { time: ft(45.5) })),
      ),
      `banner wind resume ${JSON.stringify(a2)}`,
    );
    ok(
      a3.includes(`${t('ww')} · ${t('ww_zs', { list: 'Zona 2' })}`),
      `banner wind waiting ${JSON.stringify(a3)}`,
    );
  }
  // Calibration card: painted with the reference ET0, its value written on the entity step, Calibrate pressed.
  {
    const hc2 = fakeHass(),
      mc = lib.irryModel(hc2),
      cc = mk(lib.IrryCalCard, {}, hc2),
      ch = cc.html();
    await cc.card.setEtr({ value: '5,64', blur() {} });
    const st0 = global.setTimeout;
    global.setTimeout = (f) => {
      f();
      return 0;
    };
    try {
      await cc.card.cal();
    } finally {
      global.setTimeout = st0;
    }
    const [c1, c2] = hc2.calls;
    ok(
      ch.includes('data-etr') && ch.includes('value="5"') && ch.includes(t('m_cal')),
      `cal card painted ${ch.length}`,
    );
    ok(
      c1 &&
        c1.service === 'set_value' &&
        c1.data.value === 5.6 &&
        c1.target.entity_id === mc.E('irrigation_reference_et0') &&
        c2 &&
        c2.domain === 'button' &&
        c2.target.entity_id === mc.E('irrigation_calibrate') &&
        cc.card._msg.text === t('saved'),
      `cal card writes ${JSON.stringify(hc2.calls)}`,
    );
  }
  {
    // Calibration card with cal:nodata from the firmware: inert, its reason shown on a press, nothing written.
    const hc3 = fakeHass(),
      id = Object.keys(hc3.states).find((k) => k.endsWith('_blocked_controls'));
    hc3.states[id] = { ...hc3.states[id], state: 'cal:nodata' };
    const cc = mk(lib.IrryCalCard, {}, hc3);
    ok(/aria-disabled="true"/.test(cc.html()), 'cal: inert with cal:nodata');
    await cc.card.cal();
    ok(
      !hc3.calls.length && cc.card._msg.text.includes(t('e_nodata')) && cc.card._msg.cls === 'warn',
      `cal: nodata reason, no call ${JSON.stringify(cc.card._msg)}`,
    );
  }
  {
    // Every text key the source names, also through helpers and ternaries, is in the built I18N: a string literal that is
    // a key of the text sources must be inlined. The literals below are state, attribute or unit values, not texts.
    const fs = require('fs'),
      rd = (f) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {});
    const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'irry-the-seven.js'), 'utf8');
    const dict = {
      ...devEn(),
      ...(rd(path.join(__dirname, '..', 'i18n.json')).en || {}),
    };
    const NOT_TEXT = ['n', 'mac', 'in', 'on', 'off', 'restart'];
    const lits = new Set([...src.matchAll(/'([a-z][a-z0-9_]*)'/g)].map((x) => x[1]));
    const miss = [...lits].filter((k) => k in dict && !NOT_TEXT.includes(k) && !(k in lib.I18N.en));
    ok(!miss.length, `keys used in the source but missing from dist I18N: ${miss.join(' ')}`);
    ok(
      [
        'up',
        'x_down',
        'prev_week',
        'prev_day',
        'next_day',
        'next_week',
        'h_none',
        'no_irr',
        'e_nodata',
      ].every((k) => lib.I18N.en[k] && lib.I18N.it[k]),
      'indirect keys inlined (en, it)',
    );
    // shouldRegenerate: state changes that generate() reads, and the Irry actions.
    const SR = lib.shouldRegenerate,
      h0 = fakeHass(),
      cfg = {};
    const cp = (h) => ({
      ...h,
      states: { ...h.states },
      services: { esphome: { ...h.services.esphome } },
    });
    const h1 = cp(h0);
    h1.states[Object.keys(h1.states).find((i) => i.endsWith('_weather_temperature'))] = {
      state: '19.0',
      attributes: {},
    };
    ok(
      SR(cfg, h0, h1) === false,
      'shouldRegenerate: an unrelated state change does not regenerate',
    );
    ok(SR(cfg, undefined, h0) === false, 'shouldRegenerate: no previous hass');
    const z = (h, name, v) => {
      const id = Object.keys(h.entities).find((i) => h.entities[i].name === name);
      h.states[id] = { ...h.states[id], state: v };
      return h;
    };
    ok(SR(cfg, h0, z(cp(h0), 'Zone 2 Label', 'Orto')) === true, 'shouldRegenerate: zone renamed');
    ok(SR(cfg, h0, z(cp(h0), 'R8 Mode', 'Aux')) === true, 'shouldRegenerate: R8 Mode');
    ok(SR(cfg, h0, z(cp(h0), 'Aux Label', 'Pompa')) === true, 'shouldRegenerate: Aux name');
    const h2 = cp(h0);
    delete h2.services.esphome.it7ws_8dee48_get;
    ok(SR(cfg, h0, h2) === true, 'shouldRegenerate: Irry actions changed');
    ok(
      SR({ device: 'nope' }, h0, z(cp(h0), 'Zone 2 Label', 'Orto')) === false,
      'shouldRegenerate: other device',
    );
    ok(
      [
        'IrryDashboardStrategy',
        'IrryStatusStrategy',
        'IrryIrrigationStrategy',
        'IrryDayStrategy',
        'IrryWeatherStrategy',
        'IrrySettingsStrategy',
      ].every((c) => lib[c] && lib[c].shouldRegenerate === SR),
      'shouldRegenerate on the strategies',
    );
  }

  // ---- 0.3.9: code review
  {
    const nm = (hh, name) => Object.keys(hh.entities).find((i) => hh.entities[i].name === name);
    const put = (hh, name, v) => {
      const id = nm(hh, name);
      hh.states = { ...hh.states, [id]: { ...hh.states[id], state: v } };
      return hh;
    };
    const fe = (value, x = {}) => ({ value, blur() {}, classList: { add() {} }, ...x });
    // M-F2: "today" and times on the device clock (Time Zone sensor), HA zone when it is a POSIX string.
    const hz = put(fakeHass(), 'Time Zone', 'America/New_York'),
      mz = lib.irryModel(hz),
      at3 = new Date('2026-11-05T03:30:00Z');
    const dz = lib.devToday(mz, at3),
      dh = lib.devToday(hz, at3);
    ok(
      mz.tz === 'America/New_York' && dz.dn === lib.dnOf('2026-11-04') && dz.m === 22 * 60 + 30,
      `device today in its zone ${JSON.stringify(dz)}`,
    );
    ok(
      dh.dn === lib.dnOf('2026-11-05') && dh.m === 4 * 60 + 30,
      `bare hass: HA zone ${JSON.stringify(dh)}`,
    );
    ok(
      lib.fmtTime(at3.toISOString(), { h: hz, m: mz, t, l: 'it' }).includes('22:30'),
      'fmtTime in the device zone',
    );
    ok(
      lib.irryModel(put(fakeHass(), 'Time Zone', 'CET-1CEST,M3.5.0,M10.5.0/3')).tz ===
        'Europe/Rome',
      'POSIX time zone: HA zone',
    );
    ok(
      lib.irryModel(put(fakeHass(), 'Time Zone', 'unavailable')).tz === 'Europe/Rome',
      'no time zone: HA zone',
    );
    // action(): the node of each device, never another device's action.
    const two = (o) => {
      const hh = fakeHass();
      hh.devices = {
        ...hh.devices,
        dev3: {
          id: 'dev3',
          name: 'Irry Back',
          manufacturer: 'Irry',
          connections: [['mac', 'aa:bb:cc:12:34:56']],
          ...(o.d3 || {}),
        },
      };
      if (o.d1) hh.devices.dev1 = { ...hh.devices.dev1, ...o.d1 };
      hh.services = {
        esphome: Object.fromEntries(
          [
            ...o.nodes.flatMap((p) => ['rapid', 'set_slot', 'get'].map((a) => `${p}_${a}`)),
            'other_rapid',
          ].map((k) => [k, {}]),
        ),
      };
      return [lib.irryModel(hh, 'dev1'), lib.irryModel(hh, 'dev3')].map(
        (m) => m && m.action('get'),
      );
    };
    let a2 = two({ nodes: ['it7ws_8dee48', 'it7ws_123456'] });
    ok(a2[0] === 'it7ws_8dee48_get' && a2[1] === 'it7ws_123456_get', `two devices by MAC ${a2}`);
    a2 = two({
      nodes: ['it7ws_8dee48', 'backyard'],
      d3: { configuration_url: 'http://backyard.local:80' },
    });
    ok(
      a2[0] === 'it7ws_8dee48_get' && a2[1] === 'backyard_get',
      `renamed node by its web UI host ${a2}`,
    );
    a2 = two({ nodes: ['front', 'backyard'], d3: { name: 'backyard' } });
    ok(
      a2[0] === 'front_get' && a2[1] === 'backyard_get',
      `registry name, then the last one by exclusion ${a2}`,
    );
    a2 = two({ nodes: ['front', 'backyard'], d3: { configuration_url: 'http://192.168.1.20:80' } });
    ok(a2[0] === null && a2[1] === null, `two renamed nodes, no hint: no action ${a2}`);
    const h1n = fakeHass();
    h1n.services = {
      esphome: { garden_rapid: {}, garden_set_slot: {}, garden_get: {}, other_rapid: {} },
    };
    ok(lib.irryModel(h1n).action('rapid') === 'garden_rapid', 'one device, renamed node');
    // index(): two entities with the same name.
    const hc2 = fakeHass(),
      vp = nm(hc2, 'Valve Power'),
      rn = Object.keys(hc2.entities).find((i) => i.endsWith('_rain_last_24h'));
    hc2.entities = { [rn]: { ...hc2.entities[rn], name: 'Valve Power' }, ...hc2.entities };
    hc2.entities[rn] = { ...hc2.entities[rn], name: 'Valve Power' };
    const mc2 = lib.irryModel(hc2);
    ok(
      rn && mc2.E('valve_power') === vp && mc2.E('rain_last_24h') === rn,
      `slug collision ${mc2.E('valve_power')} ${mc2.E('rain_last_24h')}`,
    );
    // errText: HA wraps the device message.
    const me = lib.irryModel(fakeHass()),
      pre = 'Failed to execute the action call it7ws_8dee48_set_slot on Irry The Seven 8dee48: ';
    ok(
      lib.errText(me, t, 'it', new Error(pre + 'limit')) === t('e_limit') &&
        lib.errText(me, t, 'it', new Error('limit')) === t('e_limit'),
      'errText: limit with the HA prefix',
    );
    ok(
      lib.errText(me, t, 'it', new Error(pre + 'limit mon 06:00-06:10 1,2,3,4')).includes('Prato'),
      'errText: limit at, with the HA prefix',
    );
    ok(
      lib.errText(me, t, 'it', new Error(pre + 'unlimited')).startsWith('Errore'),
      'errText: not a limit',
    );
    // Memo: one model per states reference, one translator per language, no signature with the same states.
    const hm2 = fakeHass(),
      m1 = lib.irryModel(hm2);
    ok(
      lib.irryModel({ ...hm2 }) === m1 &&
        lib.irryModel({ ...hm2, states: { ...hm2.states } }) !== m1 &&
        lib.tr('it') === lib.tr('it'),
      'model and translator memo',
    );
    const rw = mk(lib.IrryRowsCard, { rows: [{ entity: m1.E('units'), edit: true }] }, hm2),
      rcw = rw.card;
    let sg = 0;
    const sg0 = rcw.signature.bind(rcw);
    rcw.signature = () => {
      sg++;
      return sg0();
    };
    rcw.hass = { ...hm2 };
    const sgA = sg;
    rcw.hass = put({ ...hm2 }, 'Units', 'Imperial');
    ok(sgA === 0 && sg === 1, `signature only when states change ${sgA} ${sg}`);
    // Rows: a refused write is shown, the next good one clears it; the entity picker counts as editing.
    const hf = fakeHass();
    hf.fail = 'boom';
    const rf = mk(
      lib.IrryRowsCard,
      { rows: [{ entity: lib.irryModel(hf).E('units'), edit: true, name: 'Unità' }] },
      hf,
    );
    await rf.card.write(rf.card._c.rows[0], fe('Metric'));
    const fh = rf.html();
    hf.fail = null;
    await rf.card.write(rf.card._c.rows[0], fe('Metric'));
    ok(
      /class="msg"[^>]*>Unità: Errore: boom<\/div><\/div>/.test(fh) &&
        /class="msg"[^>]*><\/div>/.test(rf.html()),
      'rows: write error at the bottom, then cleared (line kept)',
    );
    rf.card.shadowRoot.activeElement = { tagName: 'HA-SELECTOR' };
    ok(rf.card.busy() === true, 'busy: ha-selector');
    rf.card.shadowRoot.activeElement = null;
    // Rapid: a draft is kept while the card follows labels and R8 Mode.
    const hq = fakeHass({ r8: 'Zone 7' }),
      rq = mk(lib.IrryRapidCard, {}, hq),
      cq = rq.card;
    cq._v.duration = 33;
    cq.changed('r');
    const hq2 = put(put({ ...hq }, 'Zone 1 Label', 'Siepe'), 'R8 Mode', 'Aux');
    cq.hass = hq2;
    ok(
      rq.html().includes('Siepe') &&
        cq._v.duration === 33 &&
        cq._edit &&
        !cq._order.includes(7) &&
        !/data-zone="7"/.test(rq.html()),
      'rapid: draft kept, labels and zones follow',
    );
    // GetCard: an error for a past day is retried after a minute, a reply is kept.
    const hg = fakeHass();
    let wsn = 0,
      bad2 = true;
    hg.callWS = (q) => {
      wsn++;
      return bad2
        ? Promise.reject(new Error('down'))
        : Promise.resolve({ response: { j: { d: 1 } } });
    };
    const gq = mk(lib.IrryDayCard, {}, hg).card;
    await tick();
    const w0 = wsn;
    gq.got('hist', 100, Infinity);
    await tick();
    gq.got('hist', 100, Infinity);
    const w1 = wsn;
    gq._d['hist/100'].at -= 61e3;
    bad2 = false;
    gq.got('hist', 100, Infinity);
    await tick();
    const w2 = wsn;
    gq._d['hist/100'].at -= 3600e3;
    gq.got('hist', 100, Infinity);
    ok(
      w1 - w0 === 1 && w2 - w1 === 1 && wsn === w2 && gq._d['hist/100'].j.d === 1,
      `get: error retried, reply kept ${w0} ${w1} ${w2} ${wsn}`,
    );
    // hacsReady: a listed card never defined delays generate() at most HACS_WAIT; defined later, it regenerates.
    const keep = [reg['windrose-card'], reg['mini-graph-card']];
    delete reg['windrose-card'];
    delete reg['mini-graph-card'];
    const hh = fakeHass();
    hh.resources = [{ url: '/hacsfiles/windrose-card/windrose-card.js' }];
    const t1 = Date.now();
    await lib.hacsReady(hh);
    const dt = Date.now() - t1;
    ok(dt >= 1400 && dt < 2500, `hacsReady: at most 1.5 s (${dt} ms)`);
    const hB = { ...hh, states: { ...hh.states } };
    lib.shouldRegenerate({}, hh, hh);
    reg['windrose-card'] = class {};
    ok(lib.shouldRegenerate({}, hh, hB) === true, 'shouldRegenerate: HACS card defined late');
    delete reg['windrose-card'];
    if (keep[0]) reg['windrose-card'] = keep[0];
    if (keep[1]) reg['mini-graph-card'] = keep[1];
    // TabsCard: setConfig again on the same element shows the new tabs.
    const ls2 = global.localStorage;
    global.localStorage = { getItem: () => null, setItem() {} };
    const tb = mk(
      lib.IrryTabsCard,
      {
        tabs: [
          { id: 'a', name: 'Uno', sections: [] },
          { id: 'b', name: 'Due', sections: [] },
        ],
      },
      fakeHass(),
    );
    const tb0 = tb.html();
    tb.card.setConfig({
      tabs: [
        { id: 'a', name: 'Tre', sections: [] },
        { id: 'c', name: 'Quattro', sections: [] },
      ],
    });
    global.localStorage = ls2;
    ok(
      tb0.includes('Uno') &&
        tb.html().includes('Tre') &&
        tb.html().includes('Quattro') &&
        !tb.html().includes('Uno'),
      'tabs: setConfig on a reused element',
    );
    // M-F3 parity with the firmware: zone 7 in Aux mode does not count in overlaps.
    const ov = (r8) => {
      let hv = fakeHass({ r8 });
      for (const [k, v] of [
        ['Start', '06:00:00'],
        ['Duration', '10.0'],
        ['Enable', 'on'],
        ['1-Mon', 'on'],
      ])
        hv = put(hv, `Zone 7 S1 ${k}`, v);
      const mv = lib.irryModel(hv),
        w = lib.ovDay(lib.devSlots(mv), lib.dnOf('2026-11-02'));
      return w.some((x) => x.zs.some((i) => mv.zones[i] === 7));
    };
    ok(ov('Zone 7') === true && ov('Aux') === false, 'M-F3: zone 7 in Aux mode not in overlaps');
  }
  // ---- 0.4.0: Zone N Next Start, Problems, get prog rk
  {
    const nm = (hh, name) => Object.keys(hh.entities).find((i) => hh.entities[i].name === name);
    const put = (hh, name, v) => {
      const id = nm(hh, name);
      hh.states = { ...hh.states, [id]: { ...hh.states[id], state: v } };
      return hh;
    };
    const cx = (hh) => {
      const m = lib.irryModel(hh);
      return { h: hh, m, t, l: 'it' };
    };
    const S2 = (hh, name) => hh.states[nm(hh, name)];
    // Next start per zone: a row in the status zones and in each zone section, hidden while empty.
    const hn = put(fakeHass(), 'Zone 1 Next Start', '2026-11-06T05:00:00+00:00'),
      dn = await reg['ll-strategy-dashboard-irry-the-seven'].generate({}, hn);
    const js = JSON.stringify(dn),
      id1 = nm(hn, 'Zone 1 Next Start');
    ok(
      js.split(id1).length - 1 === 2 && /"zone_7_next_start"|zone_7_next_start/.test(js),
      'next start: status and zone rows, all zones',
    );
    ok(
      refs(dn).every((e) => hn.states[e]),
      'next start: every entity exists',
    );
    ok(
      lib.fmtState('ts', S2(hn, 'Zone 1 Next Start'), cx(hn)).includes('06:00'),
      'next start in the device zone',
    );
    const rn = mk(
      lib.IrryRowsCard,
      {
        device: 'dev1',
        rows: [{ entity: nm(hn, 'Zone 2 Next Start'), name: 'x', fmt: 'ts', hide_empty: true }],
      },
      hn,
    );
    ok(!rn.html().includes('>x<'), 'next start: empty row hidden');
    // Problems: the device UI words; '' all OK; the overlap with its window.
    const c0 = cx(fakeHass());
    ok(lib.fmtState('prob', S2(c0.h, 'Problems'), c0) === t('allok'), 'problems empty: all good');
    let hp = put(
      fakeHass(),
      'Problems',
      'net_lost,clock_bad,ha_lost,rain_old,rain_unit,wind_old,net_trial,rain_bad',
    );
    const cp = cx(hp),
      fp = lib.fmtState('prob', S2(hp, 'Problems'), cp);
    const want = [
      t('ch_net_lost'),
      t('ch_time_bad'),
      t('ch_ha_lost'),
      t('ch_rain_bad', { why: t('rain_old') }),
      t('ch_rain_bad', { why: t('x_rain_unit') }),
      t('ch_wind_old'),
      t('ch_trial'),
      t('ch_rain_bad', { why: t('rain_badv') }),
    ];
    ok(fp === want.join(' · '), `problems worded: ${fp}`);
    const ap = lib.alerts(cp.m, cp);
    ok(
      want.every((w) => ap.some(([, x]) => x === w)) &&
        ap.find(([, x]) => x === t('ch_time_bad'))[0] === 'error',
      'banner: one line per problem, clock as error',
    );
    ok(
      !lib.alerts(c0.m, c0).some(([ty]) => ty === 'warning' || ty === 'error'),
      'banner: no warning with Problems empty',
    );
    // Time Valid off is not a second clock line when Problems exists (the firmware decides).
    const hv = put(put(fakeHass(), 'Time Valid', 'off'), 'Problems', '');
    ok(
      !lib.alerts(lib.irryModel(hv), cx(hv)).some(([, x]) => x === t('ch_time_bad')),
      'banner: Time Valid not re-judged',
    );
    hp = put(
      put(fakeHass(), 'Problems', 'ovl'),
      'Irrigation Overlap Warning',
      '2 zones tue 2026-11-03 06:11-06:20 1,2',
    );
    const ao = lib.alerts(lib.irryModel(hp), cx(hp)).filter(([, x]) => x.startsWith(t('ovl')));
    ok(
      ao.length === 1 &&
        ao[0][0] === 'warning' &&
        ao[0][1].startsWith(t('ovl') + ': ') &&
        ao[0][1].includes('Prato'),
      `banner: overlap once, with its window ${JSON.stringify(ao)}`,
    );
    ok(
      lib.fmtState('prob', { state: 'unknown', attributes: {} }, c0) === '-',
      'problems unknown: no verdict',
    );
    const bp = mk(reg['irry-banner-card'], { device: 'dev1' }, fakeHass()),
      b0 = bp.html();
    bp.card.hass = put(fakeHass(), 'Problems', 'wind_old');
    ok(
      !b0.includes(t('ch_wind_old')) && bp.html().includes(t('ch_wind_old')),
      'banner card follows Problems',
    );
    // Rapid: the slot flag from get prog rk, fetched again when a slot changes.
    const hr = fakeHass();
    hr.getData.prog = { rk: [1, 2, 0] };
    const rp = mk(lib.IrryRapidCard, { device: 'dev1' }, hr);
    await tick();
    await tick();
    const progs = () => hr.ws.filter((q) => (q.service_data || {}).what === 'prog').length;
    ok(
      rp.html().includes(t('uni')) && progs() === 1,
      `rapid: slot 1 uniform from rk (${progs()} get)`,
    );
    rp.card.hass = { ...hr, states: { ...hr.states } };
    await tick();
    ok(progs() === 1, 'rapid: same program, no new get');
    hr.getData.prog = { rk: [2, 2, 0] };
    const h2 = put({ ...hr, states: { ...hr.states } }, 'Zone 1 S1 Duration', '12.0');
    rp.card.hass = h2;
    await tick();
    await tick();
    ok(progs() === 2 && rp.html().includes(t('mixed')), 'rapid: slot change, rk fetched again');
    rp.card._slot = 3;
    rp.card._sig = '';
    rp.card.hass = { ...h2, states: { ...h2.states } };
    ok(rp.html().includes(t('empty')), 'rapid: slot 3 empty');
    const hx = fakeHass();
    hx.getData.prog = null;
    const rx = mk(lib.IrryRapidCard, { device: 'dev1' }, hx);
    await tick();
    await tick();
    ok(
      ![t('uni'), t('mixed'), t('empty')].some((x) => rx.html().includes('>' + x + '<')),
      'rapid: no rk, no flag',
    );
  }
  // ---- 0.4.1: zone action, weather data in use
  {
    const nm = (hh, name) => Object.keys(hh.entities).find((i) => hh.entities[i].name === name);
    const put = (hh, name, v) => {
      const id = nm(hh, name);
      hh.states = { ...hh.states, [id]: { ...hh.states[id], state: v } };
      return hh;
    };
    const cx = (hh) => ({ h: hh, m: lib.irryModel(hh), t, l: 'it' });
    const fe = (x) => ({ blur() {}, classList: { add() {} }, ...x });
    // Zone toggles: esphome.<node>_zone with zone / on, the refusal code in the user language.
    const hz = fakeHass(),
      dz = await reg['ll-strategy-dashboard-irry-the-seven'].generate({}, hz),
      jz = JSON.stringify(dz);
    ok((jz.match(/"zone":1[,}]/g) || []).length >= 2, 'zone rows carry their zone number');
    const row = {
      entity: nm(hz, 'Zone 4 Manual'),
      name: 'Zona 4',
      fmt: 'open',
      edit: true,
      zone: 4,
    };
    const rc = mk(lib.IrryRowsCard, { device: 'dev1', rows: [row] }, hz);
    await rc.card.write(row, fe({ checked: true }));
    const c1 = hz.calls.pop();
    ok(
      c1 &&
        c1.domain === 'esphome' &&
        c1.service === 'it7ws_8dee48_zone' &&
        c1.data.zone === 4 &&
        c1.data.on === true,
      `zone action ${JSON.stringify(c1)}`,
    );
    await rc.card.write(row, fe({ checked: false }));
    ok(hz.calls.pop().data.on === false, 'zone action: close');
    hz.fail =
      'Failed to execute the action call it7ws_8dee48_zone on Irry The Seven 8dee48: open_limit';
    await rc.card.write(row, fe({ checked: true }));
    hz.fail = null;
    ok(
      /class="msg"[^>]*>[^<]+/.test(rc.html()) && rc.html().includes(t('e_open_limit')),
      'zone refused: open_limit shown',
    );
    for (const [code, k] of [
      ['ota_pv', 'e_ota_pv'],
      ['zone', 'e_zone'],
      ['limit', 'e_limit'],
    ])
      ok(
        lib.errText(
          cx(hz).m,
          t,
          'it',
          new Error(`Failed to execute the action call x on y: ${code}`),
        ) === t(k),
        `errText ${code}`,
      );
    ok(
      lib
        .errText(cx(hz).m, t, 'it', 'nolimit')
        .startsWith(t('e_generic', { err: '' }).trim().slice(0, 4)),
      'errText: a word ending in limit is not the code',
    );
    // M-253: every refusal code an HA action answers (rapid, set_slot: rapidcore.h; zone: zone_ha) is worded with the
    // device page's own text e_<code> (emsg, src/ui/js/11_http.js), never as the generic error around the bare code.
    // Inside the firmware repository the expected text is read from the device UI's English sources (the one copy);
    // the exported repository has only the built texts.
    {
      const dev = devEn();
      const te = lib.tr('en'),
        pre = 'Failed to execute the action call it7ws_8dee48_rapid on Irry The Seven 8dee48: ';
      // Codes of rapid_plan / set_slot_item / slot_plan and rapid_offs outside the old four (limit, open_limit,
      // ota_pv, zone): the device's English text, byte for byte, with and without the HA prefix.
      for (const code of ['no_day', 'no_clock', 'no_zone', 'par_mid', 'off', 'start', 'dur', 'slot_item'])
        ok(
          (!Object.keys(dev).length || te(`e_${code}`) === dev[`e_${code}`]) &&
            lib.errText(cx(hz).m, te, 'en', new Error(pre + code)) === te(`e_${code}`) &&
            lib.errText(cx(hz).m, te, 'en', code) === te(`e_${code}`),
          `errText ${code}: ${lib.errText(cx(hz).m, te, 'en', new Error(pre + code))}`,
        );
      // Every code the device page words: the card words it the same, in every language it has.
      const codes = Object.keys(Object.keys(dev).length ? dev : lib.I18N.en)
        .filter((k) => k.startsWith('e_') && k !== 'e_generic')
        .map((k) => k.slice(2));
      const bad = [];
      for (const l of Object.keys(lib.I18N)) {
        const tl = lib.tr(l);
        for (const code of codes)
          if (
            !(`e_${code}` in lib.I18N.en) ||
            lib.errText(cx(hz).m, tl, l, new Error(pre + code)) !== tl(`e_${code}`)
          )
            bad.push(`${l}:${code}`);
      }
      ok(!bad.length, `errText: device codes worded as on the device (${codes.length}): ${bad.join(' ')}`);
      // A code the device does not word stays the generic error around it, as emsg does.
      ok(
        lib.errText(cx(hz).m, te, 'en', new Error(pre + 'zz_not_a_code')) ===
          te('e_generic', { err: pre + 'zz_not_a_code' }),
        'errText: unknown code generic',
      );
    }
    // Weather data in use: "{n} days · estimated: wind, solar radiation", info, as the device Weather tab.
    let hw = put(
      put(put(fakeHass(), 'Weather Data', 'fallback'), 'Weather Fallback', 'wind,solar'),
      'Weather Days Used',
      '2',
    );
    const cw = cx(hw),
      want = `${t('m_days', { count: 2 })} · ${t('m_q_fb', { list: `${t('m_u').toLowerCase()}, ${t('m_rs').toLowerCase()}` })}`;
    ok(
      lib.fmtState('wdata', hw.states[nm(hw, 'Weather Data')], cw) === want,
      `weather data row: ${lib.fmtState('wdata', hw.states[nm(hw, 'Weather Data')], cw)}`,
    );
    const aw = lib.alerts(cw.m, cw).find(([, x]) => x.startsWith(t('m_data')));
    ok(
      aw &&
        aw[0] === 'info' &&
        aw[1] === `${t('m_data')}: ${want}` &&
        !lib.alerts(cw.m, cw).some(([, x]) => x === t('x_wd_fallback')),
      'banner: weather data line, info',
    );
    hw = put(put(fakeHass(), 'Weather Data', 'ok'), 'Weather Days Used', '3');
    ok(
      lib.fmtState('wdata', hw.states[nm(hw, 'Weather Data')], cx(hw)) ===
        t('m_days', { count: 3 }),
      'weather data ok: days only',
    );
    hw = put(put(fakeHass(), 'Weather Data', 'off'), 'Weather Days Used', 'unknown');
    ok(
      lib.fmtState('wdata', hw.states[nm(hw, 'Weather Data')], cx(hw)) === t('m_off'),
      'method off: Off',
    );
    const hf = put(
      put(put(fakeHass(), 'Weather Data', 'fallback'), 'Weather Fallback', ''),
      'Weather Days Used',
      'unknown',
    );
    ok(
      lib.alerts(lib.irryModel(hf), cx(hf)).some(([, x]) => x === t('x_wd_fallback')),
      'fallback with nothing to name: plain text',
    );
    const rw = mk(
      lib.IrryRowsCard,
      {
        device: 'dev1',
        rows: [
          {
            entity: nm(hz, 'Weather Data'),
            name: 'D',
            fmt: 'wdata',
            refs: [nm(hz, 'Weather Fallback')],
          },
        ],
      },
      put(put(fakeHass(), 'Weather Data', 'fallback'), 'Weather Fallback', 'humidity'),
    );
    const w0 = rw.html();
    rw.card.hass = put(
      put(put(fakeHass(), 'Weather Data', 'fallback'), 'Weather Fallback', 'humidity'),
      'Weather Fallback',
      'wind',
    );
    ok(
      w0.includes(t('m_rh').toLowerCase()) && rw.html().includes(t('m_u').toLowerCase()),
      'weather data row follows Weather Fallback',
    );
  }
  // ---- 0.4.1: toggles repaint from the newest hass and keep the requested state until it arrives
  {
    const nm = (hh, name) => Object.keys(hh.entities).find((i) => hh.entities[i].name === name);
    const put = (hh, name, v) => {
      const id = nm(hh, name);
      return { ...hh, states: { ...hh.states, [id]: { ...hh.states[id], state: v } } };
    };
    const fe = (x) => ({ blur() {}, classList: { add() {} }, ...x });
    const on = (c) => /class="tg"[^>]* checked/.test(c.html());
    const h0 = fakeHass(),
      row = { entity: nm(h0, 'Zone 4 Manual'), name: 'Zona 4', fmt: 'open', edit: true, zone: 4 };
    const rc = mk(lib.IrryRowsCard, { device: 'dev1', rows: [row] }, h0);
    // The new state arrives before callService answers (the zone action replies after the switch publishes).
    h0.callService = function (...a) {
      this.calls.push(a);
      rc.card.hass = put(h0, 'Zone 4 Manual', 'on');
      return Promise.resolve();
    };
    await rc.card.write(row, fe({ checked: true }));
    ok(
      on(rc) && rc.html().includes(t('x_open')),
      'state before the reply: shown open, not the old hass',
    );
    // No state yet: the requested state is kept, then the real one after the timeout.
    const h1 = fakeHass(),
      r1 = mk(lib.IrryRowsCard, { device: 'dev1', rows: [row] }, h1);
    r1.card._pms = 30;
    await r1.card.write(row, fe({ checked: true }));
    ok(on(r1), 'pending: requested state kept');
    r1.card.hass = put(h1, 'Uptime', '5');
    ok(on(r1), 'pending: kept across another state change');
    await new Promise((r) => setTimeout(r, 120));
    ok(!on(r1), 'pending: back to the real state after the timeout');
    // Arrives later: the pending entry goes away with the real state.
    const h2 = fakeHass(),
      r2 = mk(lib.IrryRowsCard, { device: 'dev1', rows: [row] }, h2);
    await r2.card.write(row, fe({ checked: true }));
    r2.card.hass = put(h2, 'Zone 4 Manual', 'on');
    ok(on(r2) && Object.keys(r2.card._pd).length === 0, 'pending cleared by the real state');
    // Refused: no pending, the real state and the reason.
    const h3 = fakeHass(),
      r3 = mk(lib.IrryRowsCard, { device: 'dev1', rows: [row] }, h3);
    h3.fail = 'Failed to execute the action call it7ws_8dee48_zone on Irry: open_limit';
    await r3.card.write(row, fe({ checked: true }));
    ok(
      !on(r3) && r3.html().includes(t('e_open_limit')) && !r3.card._pd[row.entity],
      'refused: real state and reason',
    );
    ok(
      h3.calls.length && h3.calls.every((c) => c.notify === false),
      'refused: no HA toast, the card shows it',
    );
    r3.card._ems = 30;
    h3.fail = 'Failed: open_limit';
    await r3.card.write(row, fe({ checked: true }));
    ok(r3.html().includes(t('e_open_limit')), 'refused again: reason shown');
    await new Promise((r) => setTimeout(r, 80));
    ok(
      !r3.html().includes('<ha-alert') &&
        !r3.html().includes(t('e_open_limit')) &&
        r3.card._err === '',
      'reason gone after the timeout',
    );
  }
  // ---- 0.4.3: constant height on the Status view
  {
    const nm = (hh, name) => Object.keys(hh.entities).find((i) => hh.entities[i].name === name);
    const put = (hh, name, v) => {
      const id = nm(hh, name);
      return { ...hh, states: { ...hh.states, [id]: { ...hh.states[id], state: v } } };
    };
    const fe = (x) => ({ blur() {}, classList: { add() {} }, ...x });
    const shape = (c) => (c.html().match(/class="(r|msg|h|note)[" ]/g) || []).join();
    const h0 = fakeHass(),
      sv = await reg['ll-strategy-view-irry-status'].generate({}, h0),
      cards = sv.sections.flatMap((x) => x.cards);
    const js = JSON.stringify(sv);
    ok(
      !js.includes('"visibility"') && !js.includes('hide_empty'),
      'status: no card or row shown on a condition',
    );
    const st = sv.sections.find((x) => x.cards.some((c) => c.heading === t('st')));
    ok(
      st &&
        st.cards.findIndex((c) => c.heading === t('m_meth')) >
          st.cards.findIndex((c) => c.heading === t('st')),
      'status: duration adaptation below Stato, same section',
    );
    const zr = cards.find(
      (c) =>
        c.type === 'custom:irry-rows-card' && c.rows.some((r) => /zone_1_manual$/.test(r.entity)),
    );
    const z = mk(lib.IrryRowsCard, zr, h0),
      s0 = shape(z);
    ok(
      s0.includes('msg') && z.html().includes('—'),
      'zones: message line reserved, empty end shown as —',
    );
    let hh = put(put(h0, 'Zone 1 Manual', 'on'), 'Zone 1 End', '2026-11-05T10:00:00+00:00');
    z.card.hass = hh;
    ok(shape(z) === s0, 'zones: same rows with a zone open');
    hh.fail = 'Failed: open_limit';
    z.card._ems = 30;
    await z.card.write(zr.rows[0], fe({ checked: true }));
    ok(
      shape(z) === s0 && z.html().includes(t('e_open_limit')),
      'zones: same rows with the message',
    );
    await new Promise((r) => setTimeout(r, 80));
    ok(
      shape(z) === s0 && !z.html().includes(t('e_open_limit')),
      'zones: same rows after the message',
    );
    // Banner: a zone opened or programs paused replace a line, they do not add one.
    const M = (x) => lib.irryModel(x),
      C = (x) => ({ h: x, m: M(x), t, l: 'it' }),
      n0 = lib.alerts(M(h0), C(h0)).length;
    const h1 = put(h0, 'Zone Active', 'Zona 1'),
      h2 = put(h1, 'Programs Paused', 'on');
    ok(
      lib.alerts(M(h1), C(h1)).length === n0 && lib.alerts(M(h2), C(h2)).length === n0,
      `banner: same lines on commands ${n0}`,
    );
    // Events: room for five lines from the start.
    {
      const ec = mk(reg['irry-events-card'], { device: 'dev1' }, fakeHass());
      ok(/rows ev5/.test(ec.html()), 'events: room for five lines');
    }
  }
  // ---- 0.4.4: no banner on Status; its lines in the cards, inactive buttons, Ignore Wind answer, taps
  {
    const nm = (hh, name) => Object.keys(hh.entities).find((i) => hh.entities[i].name === name);
    const put = (hh, name, v) => {
      const id = nm(hh, name);
      return { ...hh, states: { ...hh.states, [id]: { ...hh.states[id], state: v } } };
    };
    const h0 = fakeHass(),
      sv = await reg['ll-strategy-view-irry-status'].generate({}, h0),
      cards = sv.sections.flatMap((x) => x.cards);
    const rowsOf = (k) =>
      cards
        .filter((c) => c.rows)
        .flatMap((c) => c.rows)
        .find((r) => new RegExp(`${k}$`).test(r.entity || ''));
    // Every banner subject has a card row: health, station, battery, weather data; firmware and Wi-Fi in Diagnostics only.
    ok(
      ['problems', 'weather_data', 'zone_active', 'rain_skip_active', 'wind_pause'].every((k) =>
        rowsOf(k),
      ),
      'status: banner subjects in the cards',
    );
    // Duration adaptation: method, weather data, factor, ET0 only; Ecowitt (pairing, last data, battery) in Diagnostics.
    {
      const da = cards.find(
        (c) => c.rows && c.rows.some((r) => /irrigation_method$/.test(r.entity || '')),
      );
      ok(
        da.rows.map((r) => r.entity.replace(/^.*_[0-9a-f]{6}_/, '')).join() ===
          'irrigation_method,weather_data,irrigation_factor,irrigation_et0_yesterday',
        `status: duration adaptation rows ${da.rows.map((r) => r.entity)}`,
      );
      ok(
        !rowsOf('weather_feed') && !rowsOf('weather_battery'),
        'status: no Ecowitt or battery rows',
      );
      const sg = await reg['ll-strategy-view-irry-settings'].generate({}, h0),
        dr = JSON.stringify(sg);
      const dc = sg.sections
        .flatMap((x) => x.cards)
        .flatMap((c) => (c.tabs || []).flatMap((tb) => tb.sections.flat()))
        .concat(sg.sections.flatMap((x) => x.cards))
        .find(
          (c) =>
            c.rows &&
            c.rows.some((r) => r.head === t('x_diag') || (r.entity || '').endsWith('uptime')),
        );
      const hi = dc && dc.rows.findIndex((r) => r.head === t('m_eco')),
        tail = dc ? dc.rows.slice(hi + 1, hi + 4) : [];
      ok(
        hi >= 0 &&
          tail.map((r) => r.name).join() === [t('x_eco_pair'), t('m_eco_rx'), t('m_batt')].join() &&
          /weather_feed$/.test(tail[0].entity) &&
          /weather_battery$/.test(tail[2].entity) &&
          !dc.rows.some((r) => r.head === t('x_station')),
        `diagnostics: Ecowitt group ${tail.map((r) => r.name)} ${dr.length}`,
      );
      // Method off: factor and ET0 a dash, read from the method state; the card keeps its rows.
      const pv = (hh) =>
        (
          mk(lib.IrryRowsCard, da, hh)
            .html()
            .match(/<span class="v">([^<]*)</g) || []
        ).map((x) => x.slice(x.indexOf('>') + 1, -1));
      const v1 = pv(h0),
        v0 = pv(put(h0, 'Irrigation Method', 'None'));
      ok(
        v1.length === 3 &&
          v0.length === 3 &&
          v1[1] !== '—' &&
          v1[2] !== '—' &&
          v0[1] === '—' &&
          v0[2] === '—',
        `status: method None = dashes ${v1} / ${v0}`,
      );
      // Method: the select (select_option), its options translated; inert with meth:nosrc (reason, no call).
      const mr = da.rows.find((r) => /irrigation_method$/.test(r.entity)),
        mi = da.rows.indexOf(mr),
        hm = { ...h0, calls: [] };
      hm.callService = async (d, sv, data, tg) => {
        hm.calls.push({ d, sv, data, tg });
      };
      const mc = mk(lib.IrryRowsCard, da, hm),
        sel = (c) =>
          (c.html().match(new RegExp(`<select data-i="${mi}"[^>]*>[\\s\\S]*?</select>`)) || [
            '',
          ])[0];
      ok(
        /^select\./.test(mr.entity) &&
          mr.edit &&
          mr.ctl.c === 'meth' &&
          sel(mc).includes(`<option value="None">${t('m_off')}<`) &&
          sel(mc).includes(`>${t('m_fao')}<`) &&
          /value="FAO-56" selected/.test(sel(mc)) &&
          !/aria-disabled/.test(sel(mc)),
        `method: a select ${sel(mc).slice(0, 160)}`,
      );
      await mc.card.write(mr, { value: 'Hargreaves', blur() {}, classList: { add() {} } });
      ok(
        hm.calls.length === 1 &&
          hm.calls[0].d === 'select' &&
          hm.calls[0].sv === 'select_option' &&
          hm.calls[0].data.option === 'Hargreaves' &&
          hm.calls[0].tg.entity_id === mr.entity,
        `method: select_option ${JSON.stringify(hm.calls)}`,
      );
      const hn = put(hm, 'Blocked Controls', 'meth:nosrc');
      hn.calls = [];
      hn.callService = async (d, sv, data, tg) => {
        hn.calls.push({ d, sv });
      };
      const mn = mk(lib.IrryRowsCard, da, hn);
      mn.card._ems = 60000;
      ok(/aria-disabled="true"/.test(sel(mn)), 'method: inert with meth:nosrc');
      await mn.card.write(mr, { value: 'None', blur() {}, classList: { add() {} } });
      ok(
        !hn.calls.length && mn.html().includes(t('wind_nosrc')) && /data-k="warn"/.test(mn.html()),
        'method: nosrc reason, no call',
      );
      ok(
        !/"sensor\.[a-z0-9_]+_irrigation_method"/.test(
          JSON.stringify(await reg['ll-strategy-view-irry-settings'].generate({}, h0)) +
            JSON.stringify(cards),
        ),
        'method: no old text sensor',
      );
    }
    ok(
      !['firmware_update_status', 'wi_fi_network', 'wi_fi_fallback_active'].some((k) => rowsOf(k)),
      'status: no Firmware or Wi-Fi rows (Diagnostics)',
    );
    {
      const dg = JSON.stringify(await reg['ll-strategy-view-irry-settings'].generate({}, h0));
      ok(
        ['firmware_update_status', 'wi_fi_network'].every((k) =>
          new RegExp(`"entity":"[a-z]+\\.[a-z0-9_]+_${k}"`).test(dg),
        ),
        'diagnostics: Firmware and Wi-Fi rows',
      );
      // Stato keeps its height: the same rows whatever the states.
      const sc = cards.find(
          (c) => c.rows && c.rows.some((r) => /zone_active$/.test(r.entity || '')),
        ),
        cnt = (hh) =>
          (
            mk(lib.IrryRowsCard, sc, hh)
              .html()
              .match(/<div class="r(?: [^"]*)?"/g) || []
          ).length;
      const c0 = cnt(h0);
      ok(
        sc.rows.length === 5 &&
          c0 === 5 &&
          [
            ['Wind Pause', 'paused'],
            ['Zone Active', 'Zona 1'],
            ['Problems', 'clock'],
            ['Next Irrigation', 'unknown'],
            ['Wind Resume', 'unknown'],
            ['Valve Power', 'unavailable'],
          ].every(([k, v]) => cnt(put(h0, k, v)) === c0),
        `status: Stato card keeps ${c0} rows in every state`,
      );
    }
    ok(
      !cards.some((c) => c.type === 'tile' && /close_all|ignore_wind/.test(c.entity)),
      'status: Close all and Ignore Wind in Zones, not tiles',
    );
    ok(
      cards
        .filter((c) => c.type === 'tile' && !c.hide_state)
        .every((c) => c.tap_action && c.tap_action.action === 'more-info'),
      'status: state tiles open the history',
    );
    const zr = cards.find((c) => c.irr),
      z = mk(lib.IrryRowsCard, zr, h0);
    const btn = (k) =>
      (z
        .html()
        .match(
          new RegExp(
            `<button[^>]*data-i="${zr.rows.findIndex((r) => r.entity && r.entity.endsWith(k))}"[^>]*>`,
          ),
        ) || [''])[0];
    ok(
      /^<div class="rows"><div class="msg top"/.test(
        z.html().replace(/^[\s\S]*?<ha-card>(<h1[^]*?<\/h1>)?/, ''),
      ),
      'zones: message line above the rows',
    );
    ok(
      /disabled/.test(btn('close_all_zone_valves')) &&
        !zr.rows.some((r) => /ignore_wind$/.test(r.entity || '')),
      'zones: Close all inactive with nothing open, no Ignore Wind',
    );
    let hh = put(
      put(put(h0, 'Zone Active', 'Zona 1'), 'Wind Pause', 'paused'),
      'Blocked Controls',
      'aux:aux_sync,silence:none',
    );
    z.card.hass = hh;
    ok(!/disabled/.test(btn('close_all_zone_valves')), 'zones: Close all active with a zone open');
    ok(
      z.html().includes(`${t('now_run')}: Zona 1`) && z.html().includes(t('wp')),
      'zones: running zone and wind pause in the message line',
    );
    hh = put(hh, 'Programs Paused', 'on');
    z.card.hass = hh;
    ok(z.html().includes(t('paused')), 'zones: pause in the message line');
  }
  // ---- 0.4.5: Ignore Wind in Rain and wind, inert controls (firmware refusals), Find Device answer
  {
    const nm = (hh, name) => Object.keys(hh.entities).find((i) => hh.entities[i].name === name);
    const put = (hh, name, v) => {
      const id = nm(hh, name);
      return {
        ...hh,
        states: { ...hh.states, [id]: { ...hh.states[id], state: v } },
        calls: hh.calls,
      };
    };
    const h0 = fakeHass(),
      sv = await reg['ll-strategy-view-irry-status'].generate({}, h0),
      cards = sv.sections.flatMap((x) => x.cards);
    const cardOf = (cc, k) =>
      cc.find((c) => c.rows && c.rows.some((r) => new RegExp(`${k}$`).test(r.entity || '')));
    const ctl = (card, cfg, k) =>
      (card
        .html()
        .match(
          new RegExp(
            `<(?:button|input)[^>]*data-i="${cfg.rows.findIndex((r) => r.entity && r.entity.endsWith(k))}"[^>]*>`,
          ),
        ) || [''])[0];
    const EL = { blur() {}, classList: { add() {} } };
    // Ignore Wind: in the rain and wind card, with its message line; inert without a wind pause or wait.
    const wc = cardOf(cards, 'ignore_wind'),
      w = mk(lib.IrryRowsCard, wc, h0);
    ok(
      wc && !wc.irr && wc.rows.some((r) => /wind_pause$/.test(r.entity || '')),
      'ignore wind: in the rain and wind card',
    );
    ok(
      /disabled/.test(ctl(w, wc, 'ignore_wind')) && /<div class="msg" data-k=""/.test(w.html()),
      'ignore wind: inert, message line reserved',
    );
    let hh = put(
      put(h0, 'Wind Pause', 'waiting'),
      'Blocked Controls',
      'aux:aux_sync,silence:none,closeall:none',
    );
    w.card.hass = hh;
    ok(!/disabled/.test(ctl(w, wc, 'ignore_wind')), 'ignore wind: active while waiting');
    w.card._ems = 30;
    await w.card.write(
      wc.rows.find((r) => /ignore_wind$/.test(r.entity || '')),
      EL,
    );
    ok(
      w.html().includes(t('wind_ignd')) && hh.calls.some((c) => c.service === 'press'),
      'ignore wind: answer in its card',
    );
    await new Promise((r) => setTimeout(r, 80));
    ok(!w.html().includes(t('wind_ignd')), 'ignore wind: answer gone after the timeout');
    // No control left as a tile with an action other than history (a tile cannot be inert).
    ok(
      !cards.some((c) => c.type === 'tile' && /aux$|find_device|silence_alarm/.test(c.entity)),
      'status: Aux, Find, Silence not tiles',
    );
    // Aux: inert as the firmware says (Sync, an install), active otherwise.
    const ac = cardOf(cards, 'switch\\..*_aux'),
      a = mk(lib.IrryRowsCard, ac, h0),
      cnt = h0.calls.length;
    ok(/disabled/.test(ctl(a, ac, '_aux')), 'aux: inert in Sync mode');
    await a.card.write(
      ac.rows.find((r) => /_aux$/.test(r.entity)),
      { ...EL, checked: true },
    );
    ok(h0.calls.length === cnt, 'aux: no call while inert');
    hh = put(
      put(h0, 'Aux Mode', 'On'),
      'Blocked Controls',
      'silence:none,closeall:none,windign:nowind',
    );
    a.card.hass = hh;
    ok(!/disabled/.test(ctl(a, ac, '_aux')), 'aux: active in On mode');
    a.card.hass = put(hh, 'Blocked Controls', 'aux:aux_ota');
    ok(/disabled/.test(ctl(a, ac, '_aux')), 'aux: inert during an install');
    // Silence Alarm: inert while nothing sounds (silence:none), active while an alarm sounds; the HA states alone decide nothing.
    a.card.hass = put(put(h0, 'Time Valid', 'off'), 'Alarm Sound', 'On');
    ok(/disabled/.test(ctl(a, ac, 'silence_alarm')), 'silence: inert while the firmware says none');
    a.card.hass = put(put(h0, 'Time Valid', 'on'), 'Blocked Controls', 'aux:aux_sync');
    ok(!/disabled/.test(ctl(a, ac, 'silence_alarm')), 'silence: active while an alarm sounds');
    // Full-width buttons in Stato: Valve Power, Aux, Pause programs one per line, state on the button.
    const wk = ac.rows.filter((r) => r.wide).map((r) => r.entity.replace(/^.*_8dee48_/, ''));
    ok(
      ['aux', 'programs_paused', 'silence_alarm'].every((k, i) => wk[i] === k) && wk.length === 3,
      `status: full-width aux, pause, silence ${wk}`,
    );
    a.card.hass = put(put(h0, 'Programs Paused', 'on'), 'Valve Power', 'off');
    const pb = ctl(a, ac, 'programs_paused');
    ok(
      /class="w on"/.test(pb) && /aria-pressed="true"/.test(pb) && /data-lp=/.test(pb),
      'pause: filled while on, long press = history',
    );
    // Valve Power: a read-only row of the Stato card (icon, On / Off), tap = history; no longer a button.
    const vc = cardOf(cards, 'zone_active'),
      vr = vc.rows.find((r) => /valve_power$/.test(r.entity || ''));
    ok(
      vr &&
        !vr.wide &&
        !vr.edit &&
        vr.fmt === 'pw' &&
        !ac.rows.some((r) => /valve_power$/.test(r.entity || '')),
      'valve power: a state row in Stato, not a button',
    );
    for (const [st, txt, ic] of [
      ['off', t('vp_off'), 'mdi:power-plug-off'],
      ['on', t('vp_on'), 'mdi:power-plug'],
    ]) {
      const vh = mk(lib.IrryRowsCard, vc, put(h0, 'Valve Power', st)).html(),
        id = vr.entity.replace(/\./g, '\\.');
      ok(
        new RegExp(
          `<div class="r tap" data-more="${id}"><ha-icon class="ic${st === 'on' ? ' on' : ''}" icon="${ic}"></ha-icon><span class="n">${t('vp')}</span><span class="v">${txt}</span>`,
        ).test(vh) && !new RegExp(`<button[^>]*${id}`).test(vh),
        `valve power ${st}: icon, ${txt}, tap = history`,
      );
    }
    // Find Device in Diagnostics: answer after the press, kept while the firmware says it runs (find:on), never inert.
    const stv = await reg['ll-strategy-view-irry-settings'].generate({}, h0),
      sall = [];
    (function walk(o) {
      if (o && typeof o === 'object') {
        if (o.type === 'custom:irry-rows-card') sall.push(o);
        Object.values(o).forEach(walk);
      }
    })(JSON.parse(JSON.stringify(stv)));
    ok(
      !cardOf(cards, 'find_device') &&
        sall.filter((c) => cardOf([c], 'find_device')).length === 1 &&
        cardOf(sall, 'find_device').rows.some((r) => /time_source$/.test(r.entity || '')),
      'find: only in Diagnostics',
    );
    const fdc = cardOf(sall, 'find_device'),
      fd = mk(lib.IrryRowsCard, fdc, h0);
    fd.card._ems = 40;
    ok(
      /class="w on"/.test(ctl(fd, fdc, 'find_device')) &&
        !/disabled/.test(ctl(fd, fdc, 'find_device')),
      'find: full width, active (filled)',
    );
    await fd.card.write(
      fdc.rows.find((r) => /find_device$/.test(r.entity)),
      EL,
    );
    ok(
      fd.html().includes(t('find_ok')) &&
        /data-k="ok"/.test(fd.html()) &&
        !/disabled/.test(ctl(fd, fdc, 'find_device')),
      'find: answer, a press restarts it',
    );
    fd.card.hass = put(h0, 'Blocked Controls', 'find:on');
    await new Promise((r) => setTimeout(r, 90));
    ok(
      fd.html().includes(t('find_ok')) && !/disabled/.test(ctl(fd, fdc, 'find_device')),
      'find: answer kept while find:on',
    );
    fd.card.hass = h0;
    ok(
      !fd.html().includes(t('find_ok')) && !/disabled/.test(ctl(fd, fdc, 'find_device')),
      'find: answer gone at the end',
    );
    // Close all and Ignore Wind: full width, same style.
    ok(
      cards.find((c) => c.irr).rows.find((r) => /close_all/.test(r.entity || '')).wide &&
        wc.rows.find((r) => /ignore_wind/.test(r.entity || '')).wide,
      'close all, ignore wind: full width',
    );
    // An inert full-width switch still has the long press (aria-disabled, not disabled).
    a.card.hass = h0;
    ok(
      /aria-disabled="true"/.test(ctl(a, ac, '_aux')) && /data-lp=/.test(ctl(a, ac, '_aux')),
      'aux: inert, history still reachable',
    );
    // Zones: opening inert while the firmware says (open_limit, ota_pv); closing always possible.
    const zc = cards.find((c) => c.irr);
    let h3 = put(h0, 'Blocked Controls', 'zone:open_limit');
    for (const n of [1, 2, 3]) h3 = put(h3, `Zone ${n} Manual`, 'on');
    const z = mk(lib.IrryRowsCard, zc, h3);
    ok(
      /disabled/.test(ctl(z, zc, 'zone_4_manual')) && !/disabled/.test(ctl(z, zc, 'zone_1_manual')),
      'zones: 4th opening inert, closing active',
    );
    z.card.hass = put(h0, 'Blocked Controls', 'zone:ota_pv');
    ok(/disabled/.test(ctl(z, zc, 'zone_1_manual')), 'zones: opening inert while verifying');
    z.card.hass = h0;
    ok(!/disabled/.test(ctl(z, zc, 'zone_1_manual')), 'zones: opening active otherwise');
    // Firmware Check and Install (Settings).
    const st = await reg['ll-strategy-view-irry-settings'].generate({}, h0);
    const sc = JSON.parse(JSON.stringify(st)),
      all = [];
    (function walk(o) {
      if (o && typeof o === 'object') {
        if (o.type === 'custom:irry-rows-card') all.push(o);
        Object.values(o).forEach(walk);
      }
    })(sc);
    const fc = cardOf(all, 'firmware_check'),
      f = mk(lib.IrryRowsCard, fc, h0);
    const soon = new Date(Date.now() + 3600e3).toISOString();
    let hf = put(h0, 'Blocked Controls', '');
    f.card.hass = hf;
    ok(
      !/disabled/.test(ctl(f, fc, 'firmware_check')) &&
        !/disabled/.test(ctl(f, fc, 'firmware_install')),
      'fw: check and install active',
    );
    for (const c of ['fw_off', 'fw_busy', 'ota_busy', 'fw_mem']) {
      f.card.hass = put(hf, 'Blocked Controls', `fwchk:${c}`);
      ok(
        /disabled/.test(ctl(f, fc, 'firmware_check')) &&
          !/disabled/.test(ctl(f, fc, 'firmware_install')),
        `fw: check inert with ${c}`,
      );
    }
    for (const c of [
      'ota_factory',
      'fw_busy',
      'ota_busy',
      'fw_rejected',
      'fw_force',
      'fw_window',
    ]) {
      f.card.hass = put(hf, 'Blocked Controls', `fwinst:${c}`);
      ok(
        /disabled/.test(ctl(f, fc, 'firmware_install')) &&
          !/disabled/.test(ctl(f, fc, 'firmware_check')),
        `fw: install inert with ${c}`,
      );
    }
    // Find Device: same answer, no static note.
    const dc = cardOf(all, 'find_device');
    ok(
      dc.rows.find((r) => /find_device$/.test(r.entity)).ctl.c === 'find' &&
        !all.some((c) => c.rows.some((r) => r.note === t('find_ok'))),
      'settings: Find Device with answer, no note',
    );
  }
  // ---- 0.4.6: every control of the rows cards, state by state: style, command sent or not, message, history
  {
    global.window.confirm = () => true;
    const nm = (hh, name) => Object.keys(hh.entities).find((i) => hh.entities[i].name === name);
    const put = (hh, name, v) => {
      const id = nm(hh, name);
      return {
        ...hh,
        states: { ...hh.states, [id]: { ...hh.states[id], state: v } },
        calls: hh.calls,
      };
    };
    const puts = (hh, kv) => kv.reduce((a, [k, v]) => put(a, k, v), hh);
    const walk = (o, out = []) => {
      if (o && typeof o === 'object') {
        if (o.type === 'custom:irry-rows-card') out.push(o);
        Object.values(o).forEach((x) => walk(x, out));
      }
      return out;
    };
    const cardsOf = async (v, hh) =>
      walk(JSON.parse(JSON.stringify(await reg[`ll-strategy-view-irry-${v}`].generate({}, hh))));
    const later = new Date(Date.now() + 3600e3).toISOString(),
      soon = new Date(Date.now() + 300e3).toISOString();
    // Blocked Controls (BC) alone makes a control inert: the other states are left as they are.
    const base = [
        ['Aux Mode', 'On'],
        ['Blocked Controls', ''],
      ],
      BC = (v) => ['Blocked Controls', v];
    const z3 = [
      ['Zone 1 Manual', 'on'],
      ['Zone 2 Manual', 'on'],
      ['Zone 3 Manual', 'on'],
      ['Zone Active', 'Zona 1'],
      BC('zone:open_limit'),
    ];
    // [view, entity suffix, label, states, expected]: on/off = active (filled / grey), inert = outlined with the reason
    // (why) on a tap and no command; ro = read-only, tap = history.
    const C = [
      ['status', '_aux', 'aux off', [['Aux', 'off']], { on: false }],
      ['status', '_aux', 'aux on', [['Aux', 'on']], { on: true }],
      [
        'status',
        '_aux',
        'aux Sync',
        [['Aux Mode', 'Sync'], BC('aux:aux_sync')],
        { why: t('e_aux_sync') },
      ],
      [
        'status',
        '_aux',
        'aux Sync on',
        [['Aux Mode', 'Sync'], ['Aux', 'on'], BC('aux:aux_sync')],
        { why: t('e_aux_sync'), on: true },
      ],
      ['status', '_aux', 'aux installing', [BC('aux:aux_ota')], { why: t('e_aux_ota') }],
      ['status', '_aux', 'aux, R8 a zone', [BC('aux:aux_zone')], { why: t('e_aux_zone') }],
      ['status', 'programs_paused', 'pause off', [['Programs Paused', 'off']], { on: false }],
      ['status', 'programs_paused', 'pause on', [['Programs Paused', 'on']], { on: true }],
      ['status', 'silence_alarm', 'silence active', [], { on: true }],
      [
        'status',
        'silence_alarm',
        'silence, nothing sounding',
        [BC('silence:none')],
        { why: t('x_why_noalarm') },
      ],
      ['status', 'zone_1_manual', 'zone closed', [], { tg: true, on: false }],
      ['status', 'zone_1_manual', 'zone open', [['Zone 1 Manual', 'on']], { tg: true, on: true }],
      ['status', 'zone_4_manual', 'zone, 3 open', z3, { tg: true, why: t('e_open_limit') }],
      ['status', 'zone_1_manual', 'zone open, 3 open (closing)', z3, { tg: true, on: true }],
      [
        'status',
        'zone_1_manual',
        'zone, verifying',
        [BC('zone:ota_pv')],
        { tg: true, why: t('e_ota_pv') },
      ],
      [
        'status',
        'zone_1_manual',
        'zone open, verifying (closing)',
        [['Zone 1 Manual', 'on'], BC('zone:ota_pv')],
        { tg: true, on: true },
      ],
      [
        'status',
        'close_all_zone_valves',
        'close all, none open',
        [BC('closeall:none')],
        { why: t('x_why_nozone') },
      ],
      [
        'status',
        'close_all_zone_valves',
        'close all, a zone open',
        [['Zone Active', 'Zona 1']],
        { on: true },
      ],
      [
        'status',
        'ignore_wind',
        'ignore wind, no pause',
        [BC('windign:nowind')],
        { why: t('e_nowind') },
      ],
      [
        'status',
        'ignore_wind',
        'ignore wind, waiting',
        [['Wind Pause', 'waiting']],
        { on: true, ok: t('wind_ignd') },
      ],
      [
        'status',
        'ignore_wind',
        'ignore wind, paused',
        [['Wind Pause', 'paused']],
        { on: true, ok: t('wind_ignd') },
      ],
      [
        'irrigation',
        'zone_4_manual',
        'irrigation zone, 3 open',
        z3,
        { tg: true, why: t('e_open_limit') },
      ],
      ['irrigation', 'zone_1_manual', 'irrigation zone closed', [], { tg: true, on: false }],
      [
        'irrigation',
        'zone_1_manual',
        'irrigation zone, verifying',
        [BC('zone:ota_pv')],
        { tg: true, why: t('e_ota_pv') },
      ],
      ['settings', 'firmware_check', 'fw check active', [], { sm: true }],
      [
        'settings',
        'firmware_check',
        'fw check, updates off',
        [BC('fwchk:fw_off')],
        { sm: true, why: t('e_fw_off') },
      ],
      [
        'settings',
        'firmware_check',
        'fw check, busy',
        [BC('fwchk:fw_busy')],
        { sm: true, why: t('e_fw_busy') },
      ],
      [
        'settings',
        'firmware_check',
        'fw check, update pending',
        [BC('fwchk:ota_busy')],
        { sm: true, why: t('e_ota_busy') },
      ],
      [
        'settings',
        'firmware_check',
        'fw check, low memory',
        [BC('fwchk:fw_mem')],
        { sm: true, why: t('e_fw_mem') },
      ],
      ['settings', 'firmware_install', 'fw install active', [], { sm: true }],
      [
        'settings',
        'firmware_install',
        'fw install, to confirm in the app',
        [['Firmware Update Status', '3.0.1 available (manual)'], BC('fwinst:fw_force')],
        { sm: true, why: t('e_fw_force') },
      ],
      [
        'settings',
        'firmware_install',
        'fw install, window',
        [BC('fwinst:fw_window')],
        { sm: true, why: t('e_fw_window') },
      ],
      [
        'settings',
        'firmware_install',
        'fw install, discarded',
        [BC('fwinst:fw_rejected')],
        { sm: true, why: t('e_fw_rejected') },
      ],
      [
        'settings',
        'firmware_install',
        'fw install, before setup',
        [BC('fwinst:ota_factory')],
        { sm: true, why: t('e_ota_factory') },
      ],
      ['settings', 'restart', 'restart', [], { sm: true }],
      ['settings', 'find_device', 'find active', [], { on: true, ok: t('find_ok') }],
      [
        'settings',
        'find_device',
        'find running (a press restarts it)',
        [BC('find:on')],
        { on: true, ok: t('find_ok') },
      ],
      [
        'settings',
        'silence_alarm',
        'settings silence, nothing sounding',
        [BC('silence:none')],
        { sm: true, why: t('x_why_noalarm') },
      ],
      ['settings', 'silence_alarm', 'settings silence active', [], { sm: true }],
      ['settings', 'zone_1_sheltered_from_rain', 'shelter toggle', [], { tg: true, on: false }],
    ];
    for (const [v, k, lb, kv, x] of C) {
      const hh = puts(puts(fakeHass(), base), kv),
        cfg = (await cardsOf(v, hh)).find((c) => c.rows.some((r) => (r.entity || '').endsWith(k)));
      if (!ok(cfg, `${lb}: card found`)) continue;
      const i = cfg.rows.findIndex((r) => (r.entity || '').endsWith(k)),
        row = cfg.rows[i],
        c = mk(lib.IrryRowsCard, cfg, hh);
      c.card._ems = 40;
      const tag = (c
        .html()
        .match(
          new RegExp(
            `<(?:button|input)[^>]*data-(?:i|more)="${x.ro ? row.entity.replace(/\./g, '\\.') : i}"[^>]*>`,
          ),
        ) || [''])[0];
      const inert = /aria-disabled="true"/.test(tag);
      // Style: inert = aria-disabled (outlined, readable), never the real disabled (no tap, no reason); a wide control
      // is filled ("w on") while it can act or is on; a toggle shows its state.
      ok(!!x.why === inert && !/ disabled/.test(tag) && tag, `${lb}: inert ${!!x.why}`);
      if (row.wide)
        ok(
          /class="w( on)?( ro)?"/.test(tag) && /class="w on/.test(tag) === !!x.on,
          `${lb}: ${x.on ? 'filled' : 'grey / outlined'}`,
        );
      if (x.tg)
        ok(
          /class="tg"/.test(tag) && / checked/.test(tag) === !!x.on,
          `${lb}: toggle ${x.on ? 'on' : 'off'}`,
        );
      if (x.sm) ok(/^<button data-i=/.test(tag), `${lb}: small button`);
      // History: read-only = tap (data-more), a wide switch = long press (data-lp), whatever its state.
      if (x.ro)
        ok(
          /data-more=/.test(tag) && !/data-i=/.test(tag) && !/aria-disabled/.test(tag),
          `${lb}: tap = history, no command`,
        );
      if (row.wide && /^(switch|input_boolean)\./.test(row.entity))
        ok(new RegExp(`data-lp="${row.entity}"`).test(tag), `${lb}: long press = history`);
      if (x.ro) continue;
      // Tap: inert = no command, the reason in the message line (warn) then gone; active = a command.
      const n0 = hh.calls.length,
        sw = /^switch\./.test(row.entity),
        s0 = hh.states[row.entity].state;
      await c.card.write(row, {
        blur() {},
        classList: { add() {} },
        checked: sw ? s0 !== 'on' : undefined,
        value: '',
      });
      const msg = (
        c.html().match(/<div class="msg[^"]*" data-k="(\w*)"[^>]*>([^<]*)</) || []
      ).slice(1);
      if (msg[1])
        msg[1] = msg[1]
          .replace(/&#39;/g, "'")
          .replace(/&quot;/g, '"')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&amp;/g, '&');
      if (x.why) {
        // The zone limit is an error (red), the other reasons warnings.
        ok(
          hh.calls.length === n0 &&
            msg[0] === (x.why === t('e_open_limit') ? 'err' : 'warn') &&
            msg[1].includes(x.why),
          `${lb}: tap = reason, no command (${msg[0]} ${msg[1]})`,
        );
        if (row.wide && sw)
          ok(msg[1].includes(t('x_why_hist')), `${lb}: the reason says where the history is`);
        await new Promise((r) => setTimeout(r, 90));
        ok(!c.html().includes(x.why), `${lb}: reason gone after the timeout`);
      } else {
        ok(hh.calls.length === n0 + 1 && msg[0] !== 'warn', `${lb}: tap = command`);
        if (x.ok) ok(msg[0] === 'ok' && msg[1] === x.ok, `${lb}: answer ${x.ok}`);
      }
    }
    // Termina: same format as the next start, in Status and Irrigation (rows, no tile with a long date).
    const he = put(fakeHass(), 'Zone 1 End', later);
    for (const v of ['status', 'irrigation']) {
      const cc = await cardsOf(v, he),
        cfg = cc.find((c) => c.rows.some((r) => /zone_1_end$/.test(r.entity || '')));
      const r = cfg && cfg.rows.find((r) => /zone_1_end$/.test(r.entity || ''));
      ok(
        r &&
          r.fmt === 'ts' &&
          cfg.rows.find((r) => /zone_1_next_start$/.test(r.entity || '')).fmt === 'ts',
        `${v}: end and next start in the same format`,
      );
      ok(
        !JSON.stringify(await reg[`ll-strategy-view-irry-${v}`].generate({}, he)).includes(
          '"type":"tile","entity":"sensor.network_irry_the_seven_8dee48_zone_1_end"',
        ),
        `${v}: end not a tile`,
      );
    }
    // The theme: every "on" / active fill is the primary colour of Valve Power, no other blue.
    const css =
      lib.IrryRowsCard &&
      String(Object.getOwnPropertyDescriptor(lib.IrryRowsCard.prototype, 'paint').value);
    ok(
      css &&
        !require('fs')
          .readFileSync(path.join(__dirname, '..', 'dist', 'irry-the-seven.js'), 'utf8')
          .includes('--blue-color'),
      'theme: no blue other than the primary colour',
    );
    ok(
      !/aria-disabled=true\]\{opacity/.test(
        require('fs').readFileSync(path.join(__dirname, '..', 'dist', 'irry-the-seven.js'), 'utf8'),
      ),
      'theme: inert not by transparency',
    );
  }
  {
    // Shared fixtures of the firmware (tests/host, also run on it7:: by test_plan_cases.cpp and on the web UI by
    // tools/mock_check.js): runs (days modes) and ovDay (overlap windows), the strategy's own copies.
    const fs = require('fs');
    const rj = JSON.parse(fs.readFileSync(fixture('runs_cases.json'), 'utf8'));
    const slot = ([dm, N, a, mask]) => ({
      dm,
      n: N,
      a,
      m: [0, 1, 2, 3, 4, 5, 6].map((i) => (mask >> i) & 1),
    });
    for (const k of rj.cases)
      ok(!!lib.runs(slot(k.r), k.dn) === !!k.run, `runs ${k.id}: ${k.desc}`);
    const oj = JSON.parse(fs.readFileSync(fixture('ov_cases.json'), 'utf8'));
    for (const k of oj.cases) {
      // Device slots: [start, dur, enabled, mask, mode, N, From]; rows not listed are off.
      const Z = Array.from({ length: oj.nz }, () => ({
        s: [0, 1, 2].map(() => ({ t: 0, d: 10, e: 0, ...slot([0, 2, 0, 127]) })),
      }));
      for (const [sl, z, [t, d, e, mask, dm, N, a]] of k.prog)
        Z[z - 1].s[sl - 1] = { t, d, e, ...slot([dm, N, a, mask]) };
      // Scan from now as it7::max_open: today's ended windows left out, nw = starts within the next 7 x 24 h.
      let win = null,
        max = 0,
        nw = 0;
      for (let o = 0; o <= 7; o++) {
        for (const w of lib.ovDay(Z, oj.today + o)) {
          if (o === 0 && w.b <= k.now) continue;
          if (o === 7 && w.a >= k.now) continue;
          nw++;
          max = Math.max(max, w.zs.length);
          if (!win && w.zs.length > k.lim) win = { o, a: w.a, b: w.b, z: w.zs.map((z) => z + 1) };
        }
      }
      ok(
        JSON.stringify(win) === JSON.stringify(k.win) && max === k.max && nw === k.nw,
        `ovDay ${k.id}: ${k.desc} (expected ${JSON.stringify(k.win)} max ${k.max} nw ${k.nw}, got ${JSON.stringify(win)} max ${max} nw ${nw})`,
      );
    }
  }
  {
    // Blocked Controls parity (the firmware's ctl_cases.json and controls.json): the list parses in the firmware's control
    // order and back, and every code has its text in each language; find:on is not a reason (a press restarts it).
    const fs = require('fs'),
      rd = (f) => JSON.parse(fs.readFileSync(fixture(f), 'utf8'));
    const cj = rd('ctl_cases.json'),
      CJ = rd('controls.json'),
      ORD = CJ.order;
    ok(
      JSON.stringify(lib.ctlList('')) === '{}' &&
        JSON.stringify(lib.ctlList('unavailable')) === '{}',
      'ctl: empty and unavailable lists',
    );
    // The card's languages: those build.py inlined from the firmware's list (devboot.h LANGS[]), never typed here.
    const langs = Object.keys(lib.I18N).map((l) => [l, lib.tr(l)]);
    for (const k of cj.cases) {
      const o = lib.ctlList(k.list),
        ks = Object.keys(o);
      ok(
        ks.every(
          (c, i) => ORD.indexOf(c) >= 0 && (!i || ORD.indexOf(ks[i - 1]) < ORD.indexOf(c)),
        ) && ks.map((c) => `${c}:${o[c]}`).join(',') === k.list,
        `ctl ${k.id}: ${k.desc} (${k.list})`,
      );
      for (const c of ks) {
        for (const [l, tl] of langs) {
          const w = lib.ctlWhy(tl, c, lib.ctlCode(k.list, c));
          ok(
            o[c] === 'on' ? w === '' : !!w && w !== o[c] && !/^[a-z]+_[a-z_]+$/.test(w),
            `ctl ${k.id} ${c}:${o[c]} ${l}: ${w}`,
          );
        }
      }
    }
    // Every code of controls.json: a text in each language, the firmware's English one in English (several keys are
    // sentences: compared without the joining punctuation); a code without a key (find:on) is no reason.
    const norm = (x) =>
      x
        .toLowerCase()
        .replace(/[.:;]\s+/g, ' ')
        .replace(/[.:;]$/, '');
    ok(
      JSON.stringify(Object.keys(CJ.codes)) === JSON.stringify(ORD),
      'controls.json: a code list per control, in order',
    );
    for (const c of ORD)
      for (const [code, x] of Object.entries(CJ.codes[c])) {
        const ws = langs.map(([l, tl]) => [l, lib.ctlWhy(tl, c, code)]);
        if (!x.key) {
          ok(
            ws.every(([, w]) => w === ''),
            `controls.json ${c}:${code}: no reason`,
          );
          continue;
        }
        ok(
          ws.every(([, w]) => !!w && w !== code && !/[a-z]+_[a-z_]+/.test(w)),
          `controls.json ${c}:${code}: texts ${ws.map(([l, w]) => `${l}=${w}`).join(' | ')}`,
        );
        ok(
          norm(ws[0][1]) === norm(x.en),
          `controls.json ${c}:${code}: en "${ws[0][1]}" = "${x.en}"`,
        );
      }
    // Copies of firmware rules in the strategy, on shared fixtures: IMPZ (Units = Auto) against it7::tz_imperial
    // (tzimp.json), the plant type options against the it7::et0::PT_* order (codes.json pt). Neither is exported:
    // read from the built file, so the check covers what HA loads.
    {
      const dist = fs.readFileSync(path.join(__dirname, '..', 'dist', 'irry-the-seven.js'), 'utf8'),
        mi = /const IMPZ =\s*(\/.*\/);/.exec(dist),
        IMPZ = mi && new RegExp(eval(mi[1]));
      ok(!!IMPZ, 'IMPZ found in dist');
      if (IMPZ)
        for (const k of rd('tzimp.json').cases)
          ok(+IMPZ.test(k.in) === k.out, `IMPZ ${k.in}: ${+IMPZ.test(k.in)}, firmware ${k.out}`);
      const mp = /\n  plant: \{([^}]*)\}/.exec(dist),
        pt = mp ? [...mp[1].matchAll(/K\('([a-z_]+)'\)|'(m_pt_[a-z]+)'/g)].map((m) => m[1] || m[2]) : null,
        cpt = rd('codes.json').pt;
      ok(JSON.stringify(pt) === JSON.stringify(cpt), `plant types: strategy ${JSON.stringify(pt)}, codes.json ${JSON.stringify(cpt)}`);
      for (const [l, tl] of langs) for (const k of cpt) ok(tl(k) && tl(k) !== k, `plant type ${k} ${l}: ${tl(k)}`);
    }
    // The "ac" object of every /irr/status fixture: known controls and codes, each with its reason.
    for (const f of fs
      .readdirSync(fixture('status'))
      .filter((x) => x.endsWith('.json') && !x.includes('schema'))) {
      const ac = rd(`status/${f}`).out.ac || {};
      ok(
        Object.entries(ac).every(
          ([c, code]) =>
            ORD.includes(c) &&
            CJ.codes[c][code] &&
            (code === 'on' || !!lib.ctlWhy(lib.tr('en'), c, code)),
        ),
        `status ${f}: ac ${JSON.stringify(ac)} known`,
      );
    }
    // Every entity the strategy reads is one the firmware publishes (entities.json), by its suffix.
    {
      const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'irry-the-seven.js'), 'utf8'),
        ks = new Set();
      for (const re of [
        /\bk: '([a-z0-9_]+)'/g,
        /\bE\('([a-z0-9_]+)'\)/g,
        /\bhas\('([a-z0-9_]+)'\)/g,
        /\.so\('([a-z0-9_]+)'\)/g,
        /\bst\('([a-z0-9_]+)'\)/g,
      ])
        for (const x of src.matchAll(re)) ks.add(x[1]);
      const sl = Object.values(rd('entities.json').domains)
        .flat()
        .map((e) =>
          e.name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '_')
            .replace(/^_+|_+$/g, ''),
        );
      const miss = [...ks].filter((k) => !sl.some((s) => s === k || s.endsWith(`_${k}`)));
      ok(
        ks.size > 50 && !miss.length,
        `entities.json: every entity the strategy reads (${ks.size}) published, missing: ${miss}`,
      );
    }
  }
  {
    // Security: the five limiter entities and the two fingerprints in Settings -> System, the firmware texts
    // in words; nothing computed (no countdown, no action).
    const nm = (hh, name) => Object.keys(hh.entities).find((i) => hh.entities[i].name === name);
    const secOf = async (hh) => {
      const sg = await reg['ll-strategy-view-irry-settings'].generate({}, hh);
      return sg.sections
        .flatMap((x) => x.cards)
        .flatMap((c) => (c.tabs || []).flatMap((tb) => tb.sections.flat()))
        .find((c) => c.rows && c.rows.some((r) => r.head === t('lk_t')));
    };
    const h0 = fakeHass(),
      sc = await secOf(h0);
    ok(
      sc &&
        sc.rows.map((r) => r.head || r.note || r.entity.replace(/^.*_[0-9a-f]{6}_/, '')).join() ===
          [
            t('lk_t'),
            'security_login_lockout',
            'security_active_bans',
            'security_ban_list',
            'security_failed_logins',
            'security_last_event',
            'HTTPS',
            'tls_key_fingerprint',
            'tls_certificate_fingerprint',
            t('tls_note'),
          ].join(),
      `security: rows ${sc && sc.rows.map((r) => r.head || r.entity)}`,
    );
    ok(!sc.rows.some((r) => r.edit), 'security: no control (HA is not admin)');
    const fs = (f, v, tl = t) => lib.fmtState(f, { state: v }, { t: tl, m: null });
    const cases = [
      [
        'secev',
        '43 lock admin 192.168.1.23 60',
        `${t('lk_e_lock')} · ${t('acc_admin')} · 192.168.1.23 · 1 ${t('min')}`,
      ],
      [
        'secev',
        '44 refused admin 192.168.1.23 12',
        `${t('lk_e_refused')} · ${t('acc_admin')} · 192.168.1.23 · × 12`,
      ],
      ['secev', '45 fail user v6:a1b2c3', `${t('lk_e_fail')} · ${t('acc_user')} · v6:a1b2c3`],
      ['secev', '46 unlock - - 1', t('lk_e_unlock')],
      [
        'secev',
        '47 cert_regen admin 10.0.0.2',
        `${t('lk_e_cert_regen')} · ${t('acc_admin')} · 10.0.0.2`,
      ],
      ['secev', 'none', t('lk_noev')],
      ['secev', '48 newtype admin 1.2.3.4', '48 newtype admin 1.2.3.4'],
      ['bans', 'none', t('lk_nob')],
      [
        'bans',
        '192.168.1.23 until 10:42; 10.0.0.9 +95s',
        `${t('x_sec_until', { ip: '192.168.1.23', t: '10:42' })} · ${t('x_sec_for', { ip: '10.0.0.9', d: `1 ${t('min')} 35 s` })}`,
      ],
      ['bans', 'unavailable', t('x_unav')],
      ['fp', 'AA:BB', 'AA:BB'],
    ];
    for (const [f, v, want] of cases) {
      const got = fs(f, v);
      ok(got === want, `security ${f} "${v}": ${got} (expected ${want})`);
    }
    for (const l of Object.keys(lib.I18N)) {
      // every language the build inlined (the firmware's list)
      const tl = lib.tr(l),
        w =
          fs('secev', '43 lock admin 192.168.1.23 30', tl) + fs('bans', '1.2.3.4 until 10:42', tl);
      ok(!/lk_|x_sec|acc_|\{/.test(w), `security texts ${l}: ${w}`);
    }
    // Fingerprints on their own line, wrapped; the other rows as usual.
    const hc = mk(lib.IrryRowsCard, sc, h0).html();
    ok(
      (hc.match(/class="r tap stk"/g) || []).length === 2 &&
        hc.includes(h0.states[nm(h0, 'TLS Key Fingerprint')].state),
      'security: fingerprints stacked',
    );
  }
  {
    // Several Irry devices: an overview, each device's views as subviews under its own path, nothing shared.
    const DS = reg['ll-strategy-dashboard-irry-the-seven'],
      SR = lib.shouldRegenerate;
    // Add dashboard dialog: offered under Community dashboards, title and icon proposed.
    const cs = global.window.customStrategies || [];
    ok(
      cs.filter((s) => s.type === 'irry-the-seven' && s.strategyType === 'dashboard' && s.name === 'Irry Products')
        .length === 1 && DS.getCreateSuggestions().title === 'Irry Products',
      'Add dashboard: Irry Products offered and proposed',
    );
    const A = {
      dev: 'devA',
      devName: 'Orto',
      prefix: 'irry_a',
      mac: 'aa:bb:cc:00:00:0a',
      node: 'it7ws_00000a',
    };
    const B = {
      dev: 'devB',
      devName: 'Giardino',
      prefix: 'irry_b',
      mac: 'aa:bb:cc:00:00:0b',
      node: 'it7ws_00000b',
    };
    const C = {
      dev: 'devC',
      devName: 'Vigna',
      prefix: 'irry_c',
      mac: 'aa:bb:cc:00:00:0c',
      node: 'it7ws_00000c',
      noWeather: true,
    };
    const check = async (list, tag) => {
      const h = fakeMulti(list),
        d = await DS.generate({}, h),
        [ov, ...sub] = d.views,
        paths = d.views.map((v) => v.path);
      ok(d.title === 'Irry', `${tag}: title Irry`);
      ok(
        ov.path === 'irry' &&
          !ov.subview &&
          sub.length &&
          sub.every((v) => v.subview === true && v.back_path === 'irry' && !v.icon),
        `${tag}: overview first, the rest subviews back to it`,
      );
      ok(
        new Set(paths).size === paths.length && paths.every((p) => /^[a-z][a-z0-9-]*$/.test(p)),
        `${tag}: unique paths, no leading digit`,
      );
      const order = [...list].sort((x, y) => x.devName.localeCompare(y.devName));
      ok(
        ov.sections.map((s) => s.cards[0].heading).join() === order.map((x) => x.devName).join(),
        `${tag}: overview sorted by name`,
      );
      for (const o of list) {
        const base = `irry-${o.mac.replace(/:/g, '').slice(-6)}`,
          mine = sub.filter((v) => v.path.startsWith(base + '-'));
        const want = [
          'status',
          'irrigation',
          'day',
          ...(o.noWeather ? [] : ['weather']),
          'settings',
        ];
        ok(
          mine.map((v) => v.path.slice(base.length + 1)).join() === want.join(),
          `${tag} ${o.devName}: its views ${mine.map((v) => v.path)}`,
        );
        ok(
          mine.every((v) => v.title.startsWith(`${o.devName} · `)),
          `${tag} ${o.devName}: subview titles`,
        );
        const others = list.filter((x) => x !== o),
          j = JSON.stringify(mine);
        ok(
          others.every(
            (x) => !j.includes(x.prefix + '_') && !j.includes(`"${x.dev}"`) && !j.includes(x.node),
          ),
          `${tag} ${o.devName}: no entity, device or action of another`,
        );
        ok(
          j.includes(`"device":"${o.dev}"`) && !/"device":"dev1"/.test(j),
          `${tag} ${o.devName}: cards bound to it`,
        );
        // Its overview card: firmware rows of this device only; heading and buttons lead to its own subviews.
        const sec = ov.sections.find((s) => s.cards[0].heading === o.devName),
          sj = JSON.stringify(sec);
        const nav = sec.cards
          .map((c) => c.tap_action && c.tap_action.navigation_path)
          .filter(Boolean);
        ok(
          nav[0] === `${base}-status` &&
            nav.length === want.length + 1 &&
            nav.every((p) => paths.includes(p) && p.startsWith(base)),
          `${tag} ${o.devName}: overview navigation ${nav}`,
        );
        ok(
          sj.includes(`${o.prefix}_zone_active`) &&
            sj.includes(`${o.prefix}_problems`) &&
            others.every((x) => !sj.includes(x.prefix + '_')),
          `${tag} ${o.devName}: overview rows its own`,
        );
      }
      return h;
    };
    const h2 = await check([A, B], '2 boards'),
      h3 = await check([A, B, C], '3 boards');
    // device: set restores the single device dashboard, as with one device alone.
    const dB = await DS.generate({ device: 'Giardino' }, h3),
      d1 = await DS.generate({}, fakeHass(B));
    ok(
      dB.title === 'Giardino' &&
        dB.views.every((v) => !v.subview) &&
        JSON.stringify(dB) === JSON.stringify(d1),
      'device: set = single device views',
    );
    ok(
      (await DS.generate({ device: 'devC' }, h3)).views.map((v) => v.path).join() ===
        'status,irrigation,day,settings',
      'device: a board without weather has no Weather view',
    );
    // Two devices with the same MAC suffix: the id makes the paths unique.
    const hd = fakeMulti([A, { ...B, mac: A.mac }]),
      pd = (await DS.generate({}, hd)).views.map((v) => v.path);
    ok(
      new Set(pd).size === pd.length &&
        pd.some((p) => p.startsWith('irry-deva-')) &&
        pd.some((p) => p.startsWith('irry-devb-')),
      `same MAC suffix: id paths ${pd.slice(0, 3)}`,
    );
    // Regeneration: a device added or removed, a zone renamed on any device; not an unrelated state.
    const cp = (hh) => ({ ...hh, states: { ...hh.states } });
    const setSt = (hh, id, v) => {
      hh.states[id] = { ...hh.states[id], state: v };
      return hh;
    };
    ok(SR({}, h2, h3) === true && SR({}, h3, h2) === true, 'regenerate: board added / removed');
    ok(SR({}, fakeHass(A), h2) === true, 'regenerate: second board added');
    ok(
      SR({}, h3, setSt(cp(h3), `text.${B.prefix}_zone_2_label`, 'Rose')) === true,
      'regenerate: zone renamed on the second board',
    );
    ok(
      SR({}, h3, setSt(cp(h3), `sensor.${C.prefix}_wi_fi_signal`, '-50')) === false,
      'regenerate: unrelated state',
    );
    ok(
      SR({ device: 'Orto' }, h3, setSt(cp(h3), `text.${B.prefix}_zone_2_label`, 'Rose')) === false,
      'regenerate: device: ignores the others',
    );
    const h3n = {
      ...h3,
      devices: { ...h3.devices, devB: { ...h3.devices.devB, name_by_user: 'Aiuole' } },
    };
    ok(
      SR({}, h3, h3n) === true &&
        (await DS.generate({}, h3n)).views[0].sections[0].cards[0].heading === 'Aiuole',
      'regenerate and order: renamed in HA',
    );
  }
  // M-454: an Irry Weather (no valve, only the get action) beside an Irry The Seven, and a stale node left by a board
  // that was once at its address (HA keeps its actions, the calls fail "Not connected"). The weather station gets its
  // own node and only the views that apply to it; its Ecowitt card shows the upload, not "loading" for ever.
  {
    const DS = reg['ll-strategy-dashboard-irry-the-seven'];
    const A = { dev: 'devA', devName: 'Orto', prefix: 'irry_a', mac: 'aa:bb:cc:00:00:0a', node: 'it7ws_00000a' };
    const W = {
      dev: 'devW',
      devName: 'Irry Weather 00000e',
      prefix: 'irry_w',
      mac: 'aa:bb:cc:00:00:0e',
      node: 'iwx_00000e',
      zones: 0,
      actions: ['get'],
      // The entities an Irry Weather 0.2.3 publishes (those of the IT7 fixture it shares are kept, by name).
      only: (
        'rain_over_threshold rain_value_valid security_login_lockout time_valid weather_battery ' +
        'weather_water_leak wi_fi_fallback_active wind_over_threshold find_device firmware_check ' +
        'firmware_install restart rain_skip_threshold wind_gust_threshold wind_mean_threshold et0_method ' +
        'firmware_update_mode units altitude altitude_source blocked_controls et0_yesterday ' +
        'firmware_last_check firmware_source firmware_update_status internet ip_address last_event latitude ' +
        'longitude moon_illumination moon_phase position_source problems public_weather rain_last_24h rtc ' +
        'security_active_bans security_ban_list security_failed_logins security_last_event sunrise sunset ' +
        'time_source time_zone tls_certificate_fingerprint tls_key_fingerprint uptime weather_data ' +
        'weather_days_used weather_fallback weather_feed weather_humidity weather_indoor_humidity ' +
        'weather_indoor_temperature weather_last_update weather_pressure weather_pressure_sea_level ' +
        'weather_rain_event weather_rain_rate weather_rain_today weather_solar_radiation weather_temperature ' +
        'weather_uv_index weather_wind_direction weather_wind_gust weather_wind_speed wi_fi_network ' +
        'wi_fi_signal wind_mean_10_min rain_attribute rain_entity weather_prefix'
      ).split(' '),
    };
    const hw = fakeMulti([A, W]);
    for (const a of ['rapid', 'set_slot', 'get', 'zone']) hw.services.esphome[`it7ws_00000f_${a}`] = {};
    hw.down = ['it7ws_00000f'];
    hw.getData = { ecoraw: { age: 12, f: { tempc: '18', humidity: '50', windspeedkmh: '5' } } };
    const mw = lib.irryModel(hw, 'devW'),
      ma = lib.irryModel(hw, 'devA');
    ok(
      mw.action('get') === 'iwx_00000e_get' && mw.action('rapid') === null,
      `ITW: its own node ${mw.action('get')}`,
    );
    ok(ma.action('get') === 'it7ws_00000a_get', `ITW beside IT7: IT7 node kept ${ma.action('get')}`);
    const dw = await DS.generate({ device: 'devW' }, hw),
      jw = JSON.stringify(dw);
    ok(
      dw.views.map((v) => v.path).join() === 'status,weather,settings',
      `ITW: views ${dw.views.map((v) => v.path)}`,
    );
    ok(
      dw.views.every((v) => !v.sections || v.sections.every((x) => x.cards.some((c) => c.type !== 'heading'))),
      'ITW: no section holding only its heading',
    );
    ok(!jw.includes('irry_a_') && !jw.includes('it7ws_'), 'ITW: nothing of another device');
    // ITW has no Aux output: no Aux tab in Settings, no Aux tile in Status.
    ok(!mw.aux && !jw.includes('"id":"aux"') && !jw.includes('"ctl":"aux"'), 'ITW: no Aux tab or tile');
    ok(
      (await DS.generate({ device: 'devA' }, hw)).views.map((v) => v.path).join() ===
        'status,irrigation,day,weather,settings',
      'IT7 beside ITW: views unchanged',
    );
    const ec = mk(lib.IrryEcoCard, { device: 'devW' }, hw);
    await tick();
    await tick();
    ec.card.hass = hw;
    ok(
      ec.html().includes(t('es_g_out')) && !ec.html().includes(t('loading')),
      `ITW: Ecowitt card fed by get ecoraw ${ec.html().replace(/<style>[^]*<\/style>/, '').slice(0, 200)}`,
    );
  }
  console.log(`test.cjs: ${n} checks, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})();
