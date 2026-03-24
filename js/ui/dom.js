/* =========================
   DOM helpers (show/hide, classList, text, value, disabled)
   No wizard step logic, no business rules.
   ========================= */

function setPFState(stateName) {
  const pfIdle = document.getElementById('pfIdle');
  const pfChecking = document.getElementById('pfChecking');
  const pfPass = document.getElementById('pfPass');
  const pfFail = document.getElementById('pfFail');

  if (pfIdle) pfIdle.classList.toggle('hidden', stateName !== 'idle');
  if (pfChecking) pfChecking.classList.toggle('hidden', stateName !== 'checking');
  if (pfPass) pfPass.classList.toggle('hidden', stateName !== 'pass');
  if (pfFail) pfFail.classList.toggle('hidden', stateName !== 'fail');
}

function setPFFail(reasonText) {
  const reason = document.getElementById('pfFailReason');
  if (reason) reason.textContent = reasonText || '—';

  const proceed = document.getElementById('proceedToVerificationBtn');
  if (proceed) proceed.disabled = true;

  const runBtn = document.getElementById('runPreflightBtn');
  if (runBtn) {
    runBtn.disabled = false;
    runBtn.textContent = 'Try again';
  }
  // E6 — hide summary on fail
  const sum = document.getElementById('eSummaryCard');
  if (sum) sum.classList.add('hidden');

  setPFState('fail');
}

function setPreflightReadyUI(hasFile) {
  const card = document.getElementById('preflightCard');
  const title = document.getElementById('pfTitle');
  const sub = document.getElementById('pfSub');
  const run = document.getElementById('runPreflightBtn');

  if (!title || !sub || !run || !card) return;

  if (!hasFile) {
    card.classList.remove('preflightActive');
    title.textContent = 'Preflight status';
    sub.textContent = 'Select a file to run the preflight check.';
    run.textContent = 'Run preflight check';
    run.disabled = true;
    return;
  }

  // hasFile = ready
  card.classList.add('preflightActive');
  title.textContent = 'Ready for preflight';
  sub.textContent = 'Your video is ready. Run a quick compatibility check before verification starts.';
  run.textContent = 'Run preflight check';
  run.disabled = false;

  // Pull attention to preflight (smooth + subtle pulse)
  card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  card.classList.remove('preflightPulse');
  // force reflow so animation can restart
  void card.offsetWidth;
  card.classList.add('preflightPulse');
}

function updateFileSummary(file) {
  const idle = document.getElementById('uploadIdle');
  const selected = document.getElementById('uploadSelected');
  const nameEl = document.getElementById('uploadSelectedName');
  const sizeEl = document.getElementById('uploadSelectedSize');

  if (!idle || !selected || !nameEl || !sizeEl) return;

  if (!file) {
    // Show idle, hide selected
    idle.classList.remove('hidden');
    selected.classList.add('hidden');
    nameEl.textContent = '—';
    sizeEl.textContent = '—';
    return;
  }

  // Show selected, hide idle
  idle.classList.add('hidden');
  selected.classList.remove('hidden');

  nameEl.textContent = file.name || 'Unnamed file';
  sizeEl.textContent = fmtBytes(file.size || 0);
}

function updateUploadButtons(hasFile) {
  const run = document.getElementById('runPreflightBtn');
  const another = document.getElementById('uploadAnotherBtn');
  const proceed = document.getElementById('proceedToVerificationBtn');

  if (run) run.disabled = !hasFile;
  if (another) another.disabled = !hasFile;
  if (proceed) proceed.disabled = true;
}

function paymentDemoSetScreen(name) {
  const choose = document.getElementById('payDemoScreenChoose');
  const proc = document.getElementById('payDemoScreenProcessing');
  const succ = document.getElementById('payDemoScreenSuccess');

  if (choose) choose.classList.add('hidden');
  if (proc) proc.classList.add('hidden');
  if (succ) succ.classList.add('hidden');

  if (name === 'choose' && choose) choose.classList.remove('hidden');
  if (name === 'processing' && proc) proc.classList.remove('hidden');
  if (name === 'success' && succ) succ.classList.remove('hidden');
}

function showBundleUpgradeNudge() {
  const hint = document.getElementById('bundleUpgradeHint');
  if (!hint) return;

  hint.classList.add('nudge');
  clearTimeout(window.__bundleHintTimer);
  window.__bundleHintTimer = setTimeout(() => hint.classList.remove('nudge'), 900);
}

function originValue() {
  const sel = document.getElementById('originSelect');
  return sel ? sel.value : 'unspecified';
}

function showOriginHintIfNeeded() {
  const wrap = document.getElementById('eOriginWrap');
  const hint = document.getElementById('eOriginHint');
  if (!wrap || !hint) return;

  // show hint only if user selected a specific origin (not unspecified)
  const v = originValue();
  hint.style.display = (v && v !== 'unspecified') ? 'block' : 'none';
}

function openPolicyModal(kind) {
  const id =
    (kind === 'terms') ? 'policyTerms' :
    (kind === 'privacy') ? 'policyPrivacy' :
    (kind === 'withdrawal') ? 'policyWithdrawal' : null;
  if (!id) return;
  const m = document.getElementById(id);
  if (!m) return;
  m.classList.remove('hidden');
  m.setAttribute('aria-hidden', 'false');
}

function closePolicyModal(id) {
  const m = document.getElementById(id);
  if (!m) return;
  m.classList.add('hidden');
  m.setAttribute('aria-hidden', 'true');
}
