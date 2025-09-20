export function degToCompassShort(deg) {
  if (deg === null || deg === undefined || Number.isNaN(Number(deg))) return 'N/A';
  const d = Number(deg);
  const val = Math.floor(d / 22.5 + 0.5);
  const arr = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  return arr[val % 16];
}

export async function fetchBuoyRaw(buoyId) {
  try {
    const resp = await fetch(`https://www.ndbc.noaa.gov/data/latest_obs/${buoyId}.json`);
    if (resp.ok) {
      const j = await resp.json();
      if (j && typeof j === 'object') {
        if (j.data && typeof j.data === 'object') return j.data;
        return j;
      }
    }
  } catch (e) {
    console.warn('JSON fetch failed', buoyId, e);
  }
  try {
    const txtResp = await fetch(`https://www.ndbc.noaa.gov/data/realtime2/${buoyId}.txt`);
    if (!txtResp.ok) return {};
    const text = await txtResp.text();
    const lines = text.trim().split(/\n/).map(l => l.trim()).filter(Boolean);
    if (lines.length < 2) return {};
    const headerIndex = lines.findIndex(l => !l.startsWith('#'));
    if (headerIndex === -1) return {};
    const headers = lines[headerIndex].split(/\s+/).map(h => h.toUpperCase());
    for (let i = lines.length - 1; i > headerIndex; i--) {
      const cols = lines[i].split(/\s+/);
      if (cols.length >= headers.length) {
        const data = {};
        headers.forEach((h, idx) => { data[h] = cols[idx]; });
        return data;
      }
    }
    return {};
  } catch (err) {
    console.error('Text fallback failed', buoyId, err);
    return {};
  }
}

export function parseBuoyMetrics(raw) {
  if (!raw || typeof raw !== 'object') return {};
  const lookup = {};
  Object.keys(raw).forEach(k => { lookup[k.toUpperCase()] = raw[k]; });
  const toNum = v => {
    if (v === undefined || v === null) return NaN;
    const n = Number(String(v).replace(/[^0-9.\-]/g, ''));
    return Number.isFinite(n) ? n : NaN;
  };
  const wv = toNum(lookup['WVHT']);
  const dp = toNum(lookup['DPD']);
  const md = toNum(lookup['MWD']) || toNum(lookup['WDIR']) || toNum(lookup['DIR']);
  const wt = toNum(lookup['WTMP']);
  return {
    waveHeightFt: !isNaN(wv) ? Number((wv * 3.28084).toFixed(1)) : null,
    dominantPeriod: !isNaN(dp) ? Math.round(dp) : null,
    swellDeg: !isNaN(md) ? Math.round(md) : null,
    swellCompass: !isNaN(md) ? degToCompassShort(md) : null,
    waterTempF: !isNaN(wt) ? Number((wt > 60 ? wt : (wt * 9/5 + 32)).toFixed(1)) : null
  };
}

export const SPOT_TO_BUOY = {
  malibu: '46025',
  'huntington-beach-pier': '46253',
  trestles: '46224'
};
