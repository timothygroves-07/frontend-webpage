// =========================================================
// Villa Calce · Verwaltung der Buchungsanfragen (Supabase)
// Login mit E-Mail und Passwort (Supabase Auth). Nur eingeloggte
// Admins dürfen Buchungen lesen, ändern und löschen. Das erzwingt
// die Datenbank selbst (Row Level Security, siehe supabase/schema.sql).
// =========================================================

$(function () {
  const cfg = window.VILLA_CONFIG || {};
  const toast = bootstrap.Toast.getOrCreateInstance($('#toast')[0], { delay: 3000 });
  function zeigeToast(text) { $('#toast-text').text(text); toast.show(); }

  if (!cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY) {
    $('#setup-bereich').prop('hidden', false);
    return;
  }

  const db = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);
  const detail = bootstrap.Modal.getOrCreateInstance($('#detail')[0]);

  let alle = [];          // alle geladenen Buchungen
  let filter = 'alle';    // aktiver Status-Filter
  let aktuell = null;     // Buchung in der Detailansicht

  // ---------- Hilfsfunktionen ----------
  function zahl(n) { return new Intl.NumberFormat('de-CH').format(n || 0); }
  function datum(iso) { const t = iso.split('-'); return t[2] + '.' + t[1] + '.' + t[0]; }
  function zeitpunkt(ts) {
    return new Date(ts).toLocaleString('de-CH', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
  }

  // ---------- Ansicht je nach Login-Zustand ----------
  function zeigeLogin() {
    $('#login-bereich').prop('hidden', false);
    $('#buchungen-bereich, #btn-logout').prop('hidden', true);
  }
  function zeigeBuchungen() {
    $('#login-bereich').prop('hidden', true);
    $('#buchungen-bereich, #btn-logout').prop('hidden', false);
    ladeBuchungen();
  }

  db.auth.getSession().then(function (res) {
    if (res.data.session) zeigeBuchungen(); else zeigeLogin();
  });

  // ---------- Login und Logout ----------
  $('#login-form').on('submit', function (e) {
    e.preventDefault();
    $('#login-fehler').text('');
    db.auth.signInWithPassword({
      email: $('#login-email').val().trim(),
      password: $('#login-passwort').val()
    }).then(function (res) {
      if (res.error) {
        $('#login-fehler').text('Login fehlgeschlagen. E-Mail oder Passwort stimmen nicht.');
        return;
      }
      $('#login-passwort').val('');
      zeigeBuchungen();
    });
  });

  $('#btn-logout').on('click', function () {
    db.auth.signOut().then(zeigeLogin);
  });

  // ---------- Buchungen laden und anzeigen ----------
  function ladeBuchungen() {
    $('#buchungen-liste').html('<tr><td colspan="8" class="label">Lädt …</td></tr>');
    db.from('buchungen').select('*').order('erstellt_am', { ascending: false })
      .then(function (res) {
        if (res.error) {
          $('#buchungen-liste').html('<tr><td colspan="8" class="label">Fehler beim Laden.</td></tr>');
          console.error(res.error.message);
          return;
        }
        alle = res.data;
        zeigeZahlen();
        zeigeListe();
      });
  }

  function zeigeZahlen() {
    const bestaetigt = alle.filter(function (b) { return b.status === 'bestätigt'; });
    $('#z-neu').text(alle.filter(function (b) { return b.status === 'neu'; }).length);
    $('#z-bestaetigt').text(bestaetigt.length);
    $('#z-naechte').text(bestaetigt.reduce(function (s, b) { return s + (b.naechte || 0); }, 0));
    $('#z-umsatz').text(zahl(bestaetigt.reduce(function (s, b) { return s + (b.total_chf || 0); }, 0)));
  }

  function zeigeListe() {
    const $liste = $('#buchungen-liste').empty();
    const sichtbar = alle.filter(function (b) { return filter === 'alle' || b.status === filter; });

    if (!sichtbar.length) {
      $liste.html('<tr><td colspan="8" class="label">Keine Anfragen.</td></tr>');
      return;
    }

    // Alles mit .text() einsetzen, nie als HTML: Eingaben von Gästen sind nicht vertrauenswürdig
    $.each(sichtbar, function (_, b) {
      $('<tr>', { 'data-id': b.id, tabindex: 0 }).append(
        $('<td>', { class: 'klein', text: b.id }),
        $('<td>', { class: 'klein', text: zeitpunkt(b.erstellt_am) }),
        $('<td>').append(
          $('<div>', { class: 'gast-name', text: b.vorname + ' ' + b.nachname }),
          $('<div>', { class: 'gast-kontakt', text: b.email })
        ),
        $('<td>').append(
          $('<div>', { text: datum(b.anreise) + ' – ' + datum(b.abreise) }),
          $('<div>', { class: 'klein', text: b.naechte + ' Nächte' })
        ),
        $('<td>', { text: b.gaeste }),
        $('<td>', { class: 'text-end', text: zahl(b.total_chf) }),
        $('<td>').append($('<span>', { class: 'status-chip status-' + b.status, text: b.status })),
        $('<td>').append($('<i>', { class: 'bi bi-chevron-right', 'aria-hidden': 'true' }))
      ).appendTo($liste);
    });
  }

  $('.admin-filter').on('click', '.wahl[data-status]', function () {
    $('.admin-filter .wahl[data-status]').removeClass('is-active');
    $(this).addClass('is-active');
    filter = $(this).data('status');
    zeigeListe();
  });
  $('#btn-neu-laden').on('click', ladeBuchungen);

  // ---------- Detailansicht ----------
  function oeffneDetail(id) {
    aktuell = alle.find(function (b) { return b.id === id; });
    if (!aktuell) return;
    const b = aktuell;
    const felder = [
      ['Eingang', zeitpunkt(b.erstellt_am)],
      ['Gast', b.vorname + ' ' + b.nachname],
      ['E-Mail', b.email],
      ['Telefon', b.telefon],
      ['Antwort per', b.kontaktart],
      ['Zeitraum', datum(b.anreise) + ' – ' + datum(b.abreise) + ' (' + b.naechte + ' Nächte)'],
      ['Gäste', b.gaeste],
      ['Anlass', b.anlass || '–'],
      ['Total', 'CHF ' + zahl(b.total_chf) + '.–'],
      ['Nachricht', b.nachricht || '–']
    ];
    const $dl = $('#detail-daten').empty();
    $.each(felder, function (_, f) { $dl.append($('<dt>', { text: f[0] }), $('<dd>', { text: f[1] })); });

    $('#detail-titel').text('Anfrage #' + b.id);
    $('#detail-status').val(b.status);
    $('#detail-notiz').val(b.notiz || '');
    const betreff = 'Villa Calce · ' + datum(b.anreise) + ' bis ' + datum(b.abreise);
    $('#btn-mail').attr('href', 'mailto:' + encodeURIComponent(b.email) + '?subject=' + encodeURIComponent(betreff));
    detail.show();
  }

  $('#buchungen-liste').on('click keydown', 'tr[data-id]', function (e) {
    if (e.type === 'keydown' && e.key !== 'Enter') return;
    oeffneDetail($(this).data('id'));
  });

  $('#btn-speichern').on('click', function () {
    if (!aktuell) return;
    db.from('buchungen')
      .update({ status: $('#detail-status').val(), notiz: $('#detail-notiz').val().trim() || null })
      .eq('id', aktuell.id)
      .then(function (res) {
        if (res.error) { zeigeToast('Speichern fehlgeschlagen.'); return; }
        detail.hide();
        zeigeToast('Anfrage #' + aktuell.id + ' gespeichert.');
        ladeBuchungen();
      });
  });

  $('#btn-loeschen').on('click', function () {
    if (!aktuell) return;
    if (!window.confirm('Anfrage #' + aktuell.id + ' endgültig löschen?')) return;
    db.from('buchungen').delete().eq('id', aktuell.id).then(function (res) {
      if (res.error) { zeigeToast('Löschen fehlgeschlagen.'); return; }
      detail.hide();
      zeigeToast('Anfrage gelöscht.');
      ladeBuchungen();
    });
  });
});
