/* =========================
   B) App state & routing
   ========================= */
var state = {
  route: null,            // 'owner' or 'non_owner'
  demo_mode: false,       // true for non_owner in Pre-PoC
  label: null,            // 'instant' or 'verified'
  package: null,          // 'verify' or 'bundle'

  // Step F — payment/start (Pre-PoC)
  payment_status: 'none', // 'none' | 'confirmed'
  verification_started: false,
  verification_config_locked: false,
  payment_route: 'standard', // 'micropayments' | 'standard' | 'mollie' (future)

  payment_method: 'ideal',   // 'ideal' | 'applepay' | 'googlepay' | 'card' (demo)
  score: 0,
  findings: { hash: null, notes: [] },
  verification_code: null,
  saved_to_supabase: false,
};
