/* Core / business logic helpers (no DOM, no event listeners) */

function prettyRoute(){
  return (state.route === 'owner')
    ? 'Owner'
    : (state.route === 'non_owner')
      ? 'Non-Owner (DEMO)'
      : '—';
}

function prettyLabel(){
  return (state.label === 'instant')
    ? 'InstantCheck'
    : (state.label === 'verified')
      ? 'Verified+'
      : '—';
}

function isPublicPossible(){
  // In Pre-PoC: only Verified+ can lead to public certification
  return state.label === 'verified';
}

function isNonOwnerRoute() {
  return state && state.route === 'non_owner';
}

function getStepDPrices(){
  // Match Step C "Starting from …"
  if(state.label === 'instant') return { verify: '€1,99', bundle: null };
  if(state.label === 'verified') return { verify: '€5,99', bundle: '€8,99' };
  if(state.label === 'forensic') return { verify: 'Custom', bundle: 'Custom' };
  return { verify: '—', bundle: '—' };
}

// Step G — verification profiles & progress UI (Pre-PoC)
function getVerificationProfile(){
  const label = state.label || 'instant';
  const pkg = state.package || 'verify';

  // InstantCheck: single verification flow only (ignore package)
  if (label === 'instant') {
    return { totalMs: 10000, stages: [
      { at: 0.05, text: 'Preparing verification…' },
      { at: 0.22, text: 'Extracting metadata & provenance…' },
      { at: 0.45, text: 'Generating file fingerprint…' },
      { at: 0.72, text: 'Running integrity checks…' },
      { at: 0.92, text: 'Finalizing verification…' },
    ]};
  }

  // Verified+ full package (certification flow)
  if (pkg === 'bundle' || pkg === 'full') return { totalMs: 40000, stages: [
    { at: 0.06, text: 'Preparing verification…' },
    { at: 0.22, text: 'Extracting metadata & provenance…' },
    { at: 0.52, text: 'Generating file fingerprint…' },
    { at: 0.78, text: 'Running integrity checks…' },
    { at: 0.92, text: 'Finalizing verification…' },
  ]};

  // Verified+ verification only
  return { totalMs: 20000, stages: [
    { at: 0.08, text: 'Preparing verification…' },
    { at: 0.30, text: 'Extracting metadata & provenance…' },
    { at: 0.55, text: 'Generating file fingerprint…' },
    { at: 0.78, text: 'Running integrity checks…' },
    { at: 0.90, text: 'Finalizing verification…' },
  ]};
}

function instantHeuristics(file){
  let score = 85;
  if (file.size > 200 * 1024 * 1024) score -= 10;
  return {
    score,
    notes: [
      'Container valid',
      'Metadata presence checked',
      'Encoding indicators scanned',
      'Resolution & framerate sanity'
    ]
  };
}

async function buildVerificationPayload(file, { label_requested, package_selected, verification_code, status = "created" }) {
  // A) Hash (try/catch; null on failure)
  let sha = null;
  try { sha = await sha256Hex(file); } catch (e) { sha = null; }

  // B) Video metadata (try/catch; null on failure)
  let videoMeta = null;
  try { videoMeta = await getVideoMetadata(file); } catch (e) { videoMeta = null; }

  // C) Score + findings (existing computeScoreAndFindings pattern)
  const { score, findings_json } = computeScoreAndFindings({
    hashOk: !!sha,
    meta: videoMeta,
    fileSizeBytes: file.size
  });

  // D) metadata_json: file info + video meta (or null)
  const metadata_json = {
    file: {
      name: file.name,
      size_bytes: file.size,
      mime: file.type || null,
      last_modified: file.lastModified || null
    },
    video: videoMeta
  };

  return {
    verification_code,
    status,
    label_requested,
    package_selected,
    policy_version: POLICY_VERSION,
    sha256_hash: sha,
    file_name: file.name,
    file_size: file.size,
    metadata_json,
    findings_json,
    score
  };
}
