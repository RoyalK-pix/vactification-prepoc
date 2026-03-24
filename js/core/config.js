/* =========================
   Configuration & constants
   (feature flags, Supabase, routes, policy)
   ========================= */

const ENABLE_SUPABASE_SAVE = true;

// Your Supabase project values
const SUPABASE_URL = "https://vzhmfhtedjkyqhjcxslu.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ6aG1maHRlZGpreXFoamN4c2x1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYwNDg2NTQsImV4cCI6MjA4MTYyNDY1NH0.Rp61gRW_PXNLpZE0VEonbm-5cszujudUs7aEfo4IFak";
const SUPABASE_TABLE_VERIFICATIONS = "verifications";

// Wizard step/screen IDs (used by go())
const routes = ['entry','start','home','verify','upload','pay','progress','result','transparency','developer'];

// Policy version for verification payload
const POLICY_VERSION = "v0.2";
