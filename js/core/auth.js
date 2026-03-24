// DEMO-ONLY AUTH MODULE (Pre-PoC)
// No real authentication. Do NOT use in production.

(function(){
  "use strict";

  const STORAGE_KEY = "vac_user";
  const LEGACY_LEDGER_KEY = "vac_ledger";
  const CREDIT_BASE_EUR = 1.99;

  function ledgerKeyForEmail(email){
    return "vac_ledger__" + String(email || "unknown").toLowerCase();
  }

  function profileKeyForEmail(email){
    return "vac_profile__" + String(email || "unknown").toLowerCase();
  }

  function getProfile(email){
    try {
      var raw = localStorage.getItem(profileKeyForEmail(email));
      if (raw == null) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function setProfile(email, obj){
    try {
      if (email == null) return;
      var key = profileKeyForEmail(email);
      if (obj == null) {
        localStorage.removeItem(key);
        return;
      }
      localStorage.setItem(key, JSON.stringify(obj));
    } catch (e) {}
  }

  function clearProfile(email){
    try {
      localStorage.removeItem(profileKeyForEmail(email));
    } catch (e) {}
  }

  function mergeUserWithProfile(user){
    if (!user || !user.email) return user;
    var profile = getProfile(user.email);
    if (!profile || typeof profile !== "object") return user;
    var merged = Object.assign({}, user);
    Object.keys(profile).forEach(function(k) {
      if (profile[k] !== undefined) merged[k] = profile[k];
    });
    return merged;
  }

  function clearLedgerForEmail(email){
    try {
      localStorage.removeItem(ledgerKeyForEmail(email));
      localStorage.removeItem(LEGACY_LEDGER_KEY);
    } catch (e) {}
  }

  const CREDIT_PACKS = [
    { credits: 10, price: 15.99 },
    { credits: 20, price: 29.99 },
    { credits: 40, price: 56.99 },
    { credits: 100, price: 139.99 }
  ];

  var consumerAccount = {
    email: "consumer@demo.com",
    name: "Anna Vermeer",
    role: "consumer",
    avatar: "https://ui-avatars.com/api/?name=Anna+Vermeer&background=4DB9FF&color=fff",
    credits: 12
  };

  var enterpriseAccount = {
    email: "enterprise@demo.com",
    name: "RTL Operations",
    role: "enterprise",
    avatar: "https://ui-avatars.com/api/?name=RTL+Operations&background=0D1B2A&color=fff",
    credits: 1250
  };

  function generateApiKey(){
    var hex = "0123456789abcdef";
    var s = "vac_live_";
    for (var i = 0; i < 24; i++) s += hex[Math.floor(Math.random() * 16)];
    return s;
  }

  function buildApiEnterpriseUser(){
    var now = new Date().toISOString();
    return {
      email: "enterpriseapi@demo.com",
      name: "API Enterprise (Demo)",
      role: "api_enterprise",
      avatar: "https://ui-avatars.com/api/?name=API+Enterprise&background=334155&color=fff",
      credits: 2400,
      api_plan: "scale",
      api_plan_price: 2900,
      api_credits_monthly: 2400,
      api_plan_updated_at: now,
      api_credits_used_month: 0,
      api_key_mock: generateApiKey(),
      api_calls: []
    };
  }

  function getUser(){
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw == null) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  var PLAN_PROFILE_KEYS = {
    consumer: ["credits"],
    enterprise: ["b2b_plan", "b2b_plan_price", "b2b_credits_monthly", "b2b_plan_updated_at", "b2b_plan_renew_at", "b2b_credits_used_month", "credits"],
    api_enterprise: ["api_plan", "api_plan_price", "api_credits_monthly", "api_plan_updated_at", "api_plan_renew_at", "api_credits_used_month", "api_key_mock", "credits", "api_calls"]
  };

  function setUser(user){
    try {
      if (user == null) {
        localStorage.removeItem(STORAGE_KEY);
        return;
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      if (user.email) {
        var role = String(user.role || "").toLowerCase();
        var keys = role === "consumer" ? PLAN_PROFILE_KEYS.consumer : (role === "enterprise" ? PLAN_PROFILE_KEYS.enterprise : (role === "api_enterprise" ? PLAN_PROFILE_KEYS.api_enterprise : null));
        if (keys) {
          var profile = {};
          keys.forEach(function(k) {
            if (user[k] !== undefined && user[k] !== null) profile[k] = user[k];
          });
          if (Object.keys(profile).length > 0) setProfile(user.email, profile);
        }
      }
    } catch (e) {}
  }

  function signIn(email, password){
    if (!email || typeof email !== "string") {
      return { ok: false, error: "Invalid demo account" };
    }
    var normalized = String(email).trim().toLowerCase();
    var user = null;
    if (normalized === "consumer@demo.com") {
      user = Object.assign({}, consumerAccount);
    } else if (normalized === "enterprise@demo.com") {
      user = Object.assign({}, enterpriseAccount);
    } else if (normalized === "enterpriseapi@demo.com" || normalized === "api@demo.com") {
      user = buildApiEnterpriseUser();
    } else {
      return { ok: false, error: "Invalid demo account" };
    }
    user = mergeUserWithProfile(user);
    setUser(user);
    return { ok: true, user: user };
  }

  function signOut(){
    localStorage.removeItem(STORAGE_KEY);
  }

  function isSignedIn(){
    return getUser() != null;
  }

  function getCreditBaseValue(){
    return CREDIT_BASE_EUR;
  }

  function getCreditPacks(){
    return CREDIT_PACKS.slice();
  }

  function getCredits(){
    var user = getUser();
    if (!user) return 0;
    var n = Number(user.credits);
    return isNaN(n) ? 0 : Math.max(0, n);
  }

  function getLedger(){
    var user = getUser();
    if (!user || !user.email) return [];
    try {
      var key = ledgerKeyForEmail(user.email);
      var raw = localStorage.getItem(key);
      var arr = [];
      if (raw) {
        try {
          arr = JSON.parse(raw);
          if (!Array.isArray(arr)) arr = [];
        } catch (e) {}
      }
      if (arr.length === 0 && localStorage.getItem(LEGACY_LEDGER_KEY)) {
        try {
          var legacy = JSON.parse(localStorage.getItem(LEGACY_LEDGER_KEY));
          if (Array.isArray(legacy) && legacy.length) {
            arr = legacy.slice(0, 200);
            localStorage.setItem(key, JSON.stringify(arr));
            localStorage.removeItem(LEGACY_LEDGER_KEY);
          }
        } catch (e) {}
      }
      return arr.slice().sort(function(a, b){
        var ta = (a && a.ts) ? new Date(a.ts).getTime() : 0;
        var tb = (b && b.ts) ? new Date(b.ts).getTime() : 0;
        return tb - ta;
      });
    } catch (e) {
      return [];
    }
  }

  function pushLedger(entry){
    var user = getUser();
    if (!user || !user.email) return;
    try {
      if (!entry || typeof entry !== "object") return;
      if (!entry.ts) entry.ts = new Date().toISOString();
      var key = ledgerKeyForEmail(user.email);
      var arr = [];
      try {
        var raw = localStorage.getItem(key);
        if (raw) {
          arr = JSON.parse(raw);
          if (!Array.isArray(arr)) arr = [];
        }
      } catch (e) {}
      arr.unshift(entry);
      arr = arr.slice(0, 200);
      localStorage.setItem(key, JSON.stringify(arr));
    } catch (e) {}
  }

  function addCredits(amount, meta){
    var user = getUser();
    if (!user) return { ok: false, error: "Not signed in" };
    var n = Number(amount);
    if (isNaN(n) || n < 0) return { ok: false, error: "Invalid amount" };
    var current = Number(user.credits);
    if (isNaN(current)) current = 0;
    user.credits = current + n;
    setUser(user);
    pushLedger({
      ts: new Date().toISOString(),
      type: "add",
      credits_delta: n,
      eur: (meta && meta.eur != null) ? meta.eur : undefined,
      note: (meta && meta.note) ? meta.note : "Credits added",
      ref: (meta && meta.ref) ? meta.ref : undefined
    });
    return { ok: true, credits: user.credits };
  }

  var API_ENTERPRISE_OVERAGE_LIMIT = -200;

  function spendCredits(amount, meta){
    var user = getUser();
    if (!user) return { ok: false, error: "Not signed in" };
    var n = Number(amount);
    if (isNaN(n) || n < 0) return { ok: false, error: "Invalid amount" };
    var current = Number(user.credits);
    if (isNaN(current)) current = 0;
    var role = String(user.role || "").toLowerCase();
    if (role === "api_enterprise") {
      var after = current - n;
      if (after < API_ENTERPRISE_OVERAGE_LIMIT) return { ok: false, error: "Overage limit reached" };
      user.credits = after;
    } else {
      if (current < n) return { ok: false, error: "Insufficient credits" };
      user.credits = Math.max(0, current - n);
    }
    setUser(user);
    pushLedger({
      ts: new Date().toISOString(),
      type: "spend",
      credits_delta: -n,
      eur: (meta && meta.eur) != null ? meta.eur : undefined,
      note: (meta && meta.note) ? meta.note : "Credits used",
      ref: (meta && meta.ref) ? meta.ref : undefined
    });
    return { ok: true, credits: user.credits };
  }

  var DEMO_EMAILS = ["consumer@demo.com", "enterprise@demo.com", "enterpriseapi@demo.com", "api@demo.com"];

  function resetDemoWallet(){
    var user = getUser();
    if (!user || !user.email) return { ok: false, error: "Not signed in" };
    var email = String(user.email || "").toLowerCase();
    if (DEMO_EMAILS.indexOf(email) === -1) return { ok: false, error: "Not a demo account" };

    var defaultUser;
    if (email === "consumer@demo.com") {
      defaultUser = Object.assign({}, consumerAccount);
    } else if (email === "enterprise@demo.com") {
      defaultUser = Object.assign({}, enterpriseAccount);
    } else {
      defaultUser = buildApiEnterpriseUser();
    }

    defaultUser.credits = 0;
    if (email === "enterprise@demo.com") {
      delete defaultUser.b2b_plan;
      delete defaultUser.b2b_plan_price;
      delete defaultUser.b2b_credits_monthly;
      delete defaultUser.b2b_plan_updated_at;
      delete defaultUser.b2b_plan_renew_at;
      defaultUser.b2b_credits_used_month = 0;
    } else if (email === "enterpriseapi@demo.com" || email === "api@demo.com") {
      delete defaultUser.api_plan;
      delete defaultUser.api_plan_price;
      delete defaultUser.api_credits_monthly;
      delete defaultUser.api_plan_updated_at;
      delete defaultUser.api_plan_renew_at;
      defaultUser.api_credits_used_month = 0;
      defaultUser.api_calls = [];
      if (!defaultUser.api_key_mock) defaultUser.api_key_mock = generateApiKey();
    }

    clearProfile(user.email);
    clearLedgerForEmail(user.email);

    try {
      var prefix = "vac_api_overage_ack__" + email + "__";
      var i = 0;
      var keys = [];
      while (i < localStorage.length) {
        var k = localStorage.key(i);
        if (k && k.indexOf(prefix) === 0) keys.push(k);
        i++;
      }
      keys.forEach(function(k) { localStorage.removeItem(k); });
    } catch (e) {}

    try {
      sessionStorage.removeItem("vac_b2b_api_upsell_dismissed");
      sessionStorage.removeItem("vac_enterprise_return");
    } catch (e) {}

    setUser(defaultUser);
    return { ok: true };
  }

  function resetDemoWalletLegacy(opts){
    var user = getUser();
    if (!user || !user.email) return { ok: false, error: "Not signed in" };
    if (String(user.email).toLowerCase() !== "enterprise@demo.com") {
      return { ok: false, error: "Reset allowed only for enterprise demo account" };
    }
    return resetDemoWallet();
  }

  function getNowIso(){
    return new Date().toISOString();
  }

  window.VACAuth = {
    getUser: getUser,
    setUser: setUser,
    signIn: signIn,
    signOut: signOut,
    isSignedIn: isSignedIn,
    getCreditBaseValue: getCreditBaseValue,
    getCreditPacks: getCreditPacks,
    getCredits: getCredits,
    addCredits: addCredits,
    spendCredits: spendCredits,
    getLedger: getLedger,
    resetDemoWallet: resetDemoWallet,
    resetEnterpriseDemoWallet: function(){ return resetDemoWalletLegacy({ credits: 0 }); },
    clearProfileForEmail: clearProfile,
    getNowIso: getNowIso
  };
})();
