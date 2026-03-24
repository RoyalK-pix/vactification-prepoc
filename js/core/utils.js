/* =========================
   Pure helpers (no DOM, no state, no closures)
   ========================= */

function randCode() {
  const a = Math.random().toString(36).slice(2, 6).toUpperCase();
  const b = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `VAC-${a}-${b}`;
}

function sleep(ms) {
  return new Promise(res => setTimeout(res, ms));
}

function getExt(name) {
  if (!name) return '';
  const i = name.lastIndexOf('.');
  return i >= 0 ? name.slice(i + 1).toLowerCase() : '';
}

function fmtBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B','KB','MB','GB','TB'];
  let i = 0;
  let n = bytes;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return `${n.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function humanPayMethod(m){
  return (m === 'ideal') ? 'iDEAL' :
         (m === 'applepay') ? 'Apple Pay' :
         (m === 'googlepay') ? 'Google Pay' :
         (m === 'card') ? 'Card' : '—';
}

function makePaymentRef(){
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'PAY-';
  for (let i=0;i<10;i++) out += chars[Math.floor(Math.random()*chars.length)];
  return out;
}

function computeScoreAndFindings({ hashOk, meta, fileSizeBytes }) {
  let score = 100;
  const checks = [];

  // 1) Hash check (echt)
  checks.push({ id: "sha256", ok: !!hashOk, impact: hashOk ? 0 : -30 });
  if (!hashOk) score -= 30;

  // 2) Metadata basics (echt)
  const hasMeta = !!(meta && meta.duration_sec && meta.width && meta.height);
  checks.push({ id: "video_metadata", ok: hasMeta, impact: hasMeta ? 0 : -25 });
  if (!hasMeta) score -= 25;

  if (hasMeta) {
    // 3) Resolutie sanity (echt)
    const lowRes = meta.height < 720;
    checks.push({
      id: "resolution_min_720p",
      ok: !lowRes,
      details: { height: meta.height },
      impact: lowRes ? -10 : 0
    });
    if (lowRes) score -= 10;

    // 4) Duur sanity (echt)
    const veryShort = meta.duration_sec < 2;
    checks.push({
      id: "duration_min_2s",
      ok: !veryShort,
      details: { duration_sec: meta.duration_sec },
      impact: veryShort ? -10 : 0
    });
    if (veryShort) score -= 10;

    // 5) Bitrate schatting (echt afgeleid)
    const bitrateMbps = (fileSizeBytes * 8) / meta.duration_sec / 1_000_000;
    const lowBitrate = bitrateMbps < 2;
    checks.push({
      id: "bitrate_min_2Mbps_est",
      ok: !lowBitrate,
      details: { bitrate_mbps_est: Number(bitrateMbps.toFixed(2)) },
      impact: lowBitrate ? -10 : 0
    });
    if (lowBitrate) score -= 10;

    // 6) Aspect ratio sanity (echt)
    const ar = meta.width / meta.height;
    const weirdAR = ar < 0.5 || ar > 2.4;
    checks.push({
      id: "aspect_ratio_sanity",
      ok: !weirdAR,
      details: { aspect_ratio: Number(ar.toFixed(2)) },
      impact: weirdAR ? -5 : 0
    });
    if (weirdAR) score -= 5;
  }

  score = Math.max(0, Math.min(100, Math.round(score)));

  const ISSUE_MESSAGES = {
    sha256: "Could not compute a stable SHA-256 fingerprint.",
    video_metadata: "Video metadata could not be fully extracted (duration/width/height).",
    resolution_min_720p: "Resolution is below 720p.",
    duration_min_2s: "Video is shorter than 2 seconds.",
    bitrate_min_2Mbps_est: "Estimated bitrate is below 2 Mbps.",
    aspect_ratio_sanity: "Aspect ratio looks unusual."
  };
  const issuesSet = new Set();
  for (const check of checks) {
    if (check.ok === false) {
      const msg = ISSUE_MESSAGES[check.id] || `Issue detected: ${check.id}`;
      if (msg && msg.trim()) issuesSet.add(msg.trim());
    }
  }
  const issues = [...issuesSet];

  return {
    score,
    findings_json: {
      policy: "vactification-prepoc-integrity-v0.2",
      checks,
      issues,
      issues_count: issues.length,
      generated_at: new Date().toISOString()
    }
  };
}

function computePaymentRouteFromPrice(priceStr){
  // priceStr expected like "€4,99" or "€14,99"
  if (!priceStr) return 'standard';
  const cleaned = (priceStr || '')
    .replace('€','')
    .replaceAll(' ','')
    .replaceAll('.', '')
    .replace(',', '.');
  const val = Number(cleaned);
  if (!isFinite(val)) return 'standard';
  return (val < 5) ? 'micropayments' : 'standard';
}
