-- =========================================================
-- Villa Calce · Datenbank für Buchungsanfragen (Supabase / Postgres)
-- Einmal im Supabase-Dashboard unter "SQL Editor" ausführen.
-- =========================================================

-- Tabelle für die Anfragen
create table if not exists public.buchungen (
  id            bigint generated always as identity primary key,
  erstellt_am   timestamptz not null default now(),

  -- Aufenthalt
  anreise       date not null,
  abreise       date not null,
  gaeste        smallint not null,
  anlass        text,

  -- Kontakt
  vorname       text not null,
  nachname      text not null,
  email         text not null,
  telefon       text not null,
  kontaktart    text not null default 'E-Mail',
  nachricht     text,

  -- Preis (vom Formular berechnet, nur zur Info)
  naechte       smallint,
  total_chf     integer,

  -- Verwaltung (nur Admin)
  status        text not null default 'neu',
  notiz         text,

  -- Never trust user input: die Datenbank prüft selbst noch einmal
  constraint abreise_nach_anreise check (abreise >= anreise + 3),
  constraint anreise_nicht_vergangen check (anreise >= (erstellt_am at time zone 'Europe/Rome')::date),
  constraint gaeste_bereich check (gaeste between 1 and 12),
  constraint namen_laenge check (char_length(vorname) between 2 and 50 and char_length(nachname) between 2 and 50),
  constraint email_format check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 100),
  constraint telefon_format check (telefon ~ '^\+?[0-9 ]{9,18}$'),
  constraint kontaktart_wert check (kontaktart in ('E-Mail', 'Anruf', 'WhatsApp')),
  constraint nachricht_laenge check (nachricht is null or char_length(nachricht) <= 500),
  constraint anlass_laenge check (anlass is null or char_length(anlass) <= 60),
  constraint status_wert check (status in ('neu', 'bestätigt', 'abgelehnt', 'storniert'))
);

-- Row Level Security: ohne passende Regel darf niemand etwas
alter table public.buchungen enable row level security;

-- Besucher der Website (Rolle "anon") dürfen NUR neue Anfragen anlegen.
-- Lesen, Ändern und Löschen ist für sie verboten. Status und Notiz
-- können sie nicht selbst setzen.
drop policy if exists "Besucher duerfen anfragen" on public.buchungen;
create policy "Besucher duerfen anfragen"
  on public.buchungen
  for insert
  to anon
  with check (status = 'neu' and notiz is null);

-- Eingeloggte Admins (Rolle "authenticated") dürfen alles.
-- Wichtig: In Supabase unter Authentication > Sign In / Providers die
-- Registrierung ("Allow new users to sign up") AUSSCHALTEN, damit nur
-- du als Admin ein Konto hast.
drop policy if exists "Admins lesen" on public.buchungen;
create policy "Admins lesen" on public.buchungen
  for select to authenticated using (true);

drop policy if exists "Admins aendern" on public.buchungen;
create policy "Admins aendern" on public.buchungen
  for update to authenticated using (true) with check (true);

drop policy if exists "Admins loeschen" on public.buchungen;
create policy "Admins loeschen" on public.buchungen
  for delete to authenticated using (true);

-- Rechte auf Tabellenebene (zusätzlich zu den Policies)
revoke all on public.buchungen from anon;
grant insert on public.buchungen to anon;
grant select, update, delete on public.buchungen to authenticated;

-- Für die Website: belegte Zeiträume abfragen, OHNE persönliche Daten.
-- Gibt nur Anreise und Abreise von bestätigten Buchungen zurück.
create or replace function public.belegte_zeitraeume()
returns table (anreise date, abreise date)
language sql
security definer
set search_path = public
as $$
  select anreise, abreise
  from public.buchungen
  where status = 'bestätigt' and abreise >= current_date
  order by anreise;
$$;

revoke all on function public.belegte_zeitraeume() from public;
grant execute on function public.belegte_zeitraeume() to anon, authenticated;
