// =========================================================
// Villa Calce · Verbindung zu Supabase
// Beide Werte stehen im Supabase-Dashboard unter
// Project Settings > API (bzw. "Connect").
//
// Der "anon"/"publishable" Key darf öffentlich im Code stehen:
// Was er darf, bestimmen die Regeln (Row Level Security) in
// supabase/schema.sql. NIE den "service_role"/"secret" Key hier eintragen.
// =========================================================

window.VILLA_CONFIG = {
  SUPABASE_URL: 'https://rjehuscvojipzuelluat.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJqZWh1c2N2b2ppcHp1ZWxsdWF0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyMDE5MTYsImV4cCI6MjExMTc3NzkxNn0.gGbbr3mPavpwMOIeA_lcNzijvie4tWoqY-4DFjUFaBM'
};
