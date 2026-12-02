// =========================================================
// Villa Calce · app.js
// Interaktivität (jQuery), Live-Daten von der Villa,
// Animationen und Scrolleffekte (GSAP + ScrollTrigger)
// =========================================================

$(function () {
  console.log('jQuery', $.fn.jquery, 'und Bootstrap', bootstrap.Tooltip.VERSION, 'sind geladen');

  // Kleine Rückmeldung unten rechts
  const toast = bootstrap.Toast.getOrCreateInstance($('#toast')[0], { delay: 3500 });
  function zeigeToast(text) {
    $('#toast-text').text(text);
    toast.show();
  }

  // Mobile Navigation nach Klick auf einen Link wieder schliessen
  $('#nav .nav-link').on('click', function () {
    const menu = bootstrap.Collapse.getInstance($('#nav')[0]);
    if (menu) menu.hide();
  });

  // Die Villa (fiktiv), Val d'Orcia bei Pienza
  const VILLA_LAT = 43.0590;
  const VILLA_LON = 11.6370;

  // 64522 -> 64'522
  function formatiereZahl(zahl) {
    return new Intl.NumberFormat('de-CH', { maximumFractionDigits: 0 }).format(zahl);
  }

  // =========================================================
  // Jetzt in Val d'Orcia: Live-Wetter und Sonnenuntergang (Open-Meteo)
  // =========================================================
  const JETZT_API_URL = 'https://api.open-meteo.com/v1/forecast?' + $.param({
    latitude: VILLA_LAT,
    longitude: VILLA_LON,
    current: 'temperature_2m,weather_code,wind_speed_10m',
    daily: 'sunset',
    forecast_days: 2,
    timezone: 'Europe/Rome'
  });

  // WMO-Wettercodes in kurze Worte übersetzen
  function himmel(code) {
    if (code === 0) return 'klar';
    if (code <= 2) return 'leicht bewölkt';
    if (code === 3) return 'bedeckt';
    if (code <= 48) return 'Nebel';
    if (code <= 67) return 'Regen';
    if (code <= 77) return 'Schnee';
    if (code <= 82) return 'Schauer';
    return 'Gewitter';
  }

  // Uhrzeit in der Toskana, unabhängig davon, wo der Besucher ist
  function ortszeit() {
    return new Date().toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' });
  }

  // "2026-12-02T16:41" (Ortszeit Rom) in echte Millisekunden umrechnen
  let utcOffsetSek = 0;
  function alsZeitpunkt(lokal) {
    return Date.parse(lokal + ':00Z') - utcOffsetSek * 1000;
  }

  let sonnenuntergaenge = [];

  // Countdown bis zum nächsten Sonnenuntergang, jede Minute neu
  function aktualisiereUhr() {
    $('#jetzt-zeit').text(ortszeit());
    if (!sonnenuntergaenge.length) return;

    const jetzt = Date.now();
    const naechster = sonnenuntergaenge.find(function (s) { return alsZeitpunkt(s) > jetzt; });
    if (!naechster) return;

    const minuten = Math.round((alsZeitpunkt(naechster) - jetzt) / 60000);
    const h = Math.floor(minuten / 60);
    const m = minuten % 60;
    const heute = naechster.slice(0, 10) === sonnenuntergaenge[0].slice(0, 10);

    $('#jetzt-sunset').text(naechster.slice(11, 16));
    $('#jetzt-countdown').text((heute ? 'heute' : 'morgen') + ' · noch ' + (h ? h + ' h ' : '') + m + ' min');
    return { h: h, m: m, heute: heute };
  }

  function ladeJetzt() {
    $.getJSON(JETZT_API_URL)
      .done(function (data) {
        const c = data.current;
        utcOffsetSek = data.utc_offset_seconds;
        sonnenuntergaenge = data.daily.sunset;

        $('#jetzt-temp').text(Math.round(c.temperature_2m));
        $('#jetzt-wind').text(Math.round(c.wind_speed_10m));
        $('#jetzt-himmel').text(himmel(c.weather_code));
        $('#jetzt-stand').text(ortszeit() + ' Uhr');

        const r = aktualisiereUhr();
        let satz = Math.round(c.temperature_2m) + ' °C, ' + himmel(c.weather_code) + '.';
        if (r && r.heute) {
          satz += ' In ' + (r.h ? r.h + ' h ' : '') + r.m + ' min geht die Sonne hinter Montepulciano unter. Die Terrasse zeigt genau dorthin.';
        } else {
          satz += ' Die Sonne ist schon weg. Zeit für die Cantina.';
        }
        $('#jetzt-satz').text(satz);
      })
      .fail(function () {
        $('#jetzt-satz').text('Live-Daten gerade nicht erreichbar. Das Wetter ist vermutlich trotzdem schöner als bei dir.');
      });
  }

  // Erst laden, wenn der Abschnitt in die Nähe kommt (spart Anfragen)
  let jetztGeladen = false;
  const beobachter = new IntersectionObserver(function (eintraege) {
    if (eintraege[0].isIntersecting && !jetztGeladen) {
      jetztGeladen = true;
      ladeJetzt();
      setInterval(aktualisiereUhr, 30000);   // Uhr und Countdown
      setInterval(ladeJetzt, 10 * 60000);    // Wetter alle 10 Minuten
    }
  }, { rootMargin: '300px' });
  beobachter.observe(document.getElementById('jetzt'));
  $('#jetzt-zeit').text(ortszeit());

  // =========================================================
  // HTTP-Übung: GET-Request auslösen
  // Die Suchanfrage wird als Query-String an die URL gehängt:
  // https://www.google.com/search?q=cinghiale+toscana&udm=2
  //   q   = Suchbegriff (Key-Value-Paar)
  //   udm = 2 heisst bei Google "Bilder"
  // =========================================================
  const LIEBLINGSTIER = 'cinghiale toscana';   // Wildschwein

  $('#btn-cinghiale').on('click', function () {
    const url = 'https://www.google.com/search?' + $.param({ q: LIEBLINGSTIER, udm: 2 });
    window.open(url, '_blank', 'noopener');   // neues Fenster, GET-Request an Google
  });

  // =========================================================
  // Räume: Vorschaubild folgt der Maus (nur Desktop)
  // =========================================================
  const $vorschau = $('.raum-vorschau');
  $('.raum-liste li')
    .on('mouseenter', function () {
      $vorschau.find('img').attr('src', $(this).data('bild'));
      $vorschau.addClass('aktiv');
    })
    .on('mouseleave', function () { $vorschau.removeClass('aktiv'); });
  $('.raum-liste').on('mousemove', function (e) {
    $vorschau.css({ left: e.clientX + 'px', top: e.clientY + 'px' });
  });

  // =========================================================
  // Buchungsformular
  // =========================================================
  const MIN_NAECHTE = 3;
  const REINIGUNG = 450;
  // Backend: Supabase (Postgres-Datenbank). Zugangsdaten stehen in config.js.
  const cfg = window.VILLA_CONFIG || {};
  const db = (cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase)
    ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY)
    : null;

  // Bestätigte Buchungen (nur Daten, keine Namen) für die Verfügbarkeit
  let belegt = [];
  function ladeBelegung() {
    if (!db) return;
    db.rpc('belegte_zeitraeume').then(function (res) {
      if (res.error) return;
      belegt = res.data || [];
      const $liste = $('#belegt-liste').empty();
      if (!belegt.length) {
        $liste.text('Alles frei. Noch.');
        return;
      }
      $.each(belegt, function (_, b) {
        $('<span>', { class: 'belegt-chip', text: kurzDatum(b.anreise) + '–' + kurzDatum(b.abreise) }).appendTo($liste);
      });
    });
  }
  function kurzDatum(iso) {
    const t = iso.split('-');
    return t[2] + '.' + t[1] + '.';
  }
  // Überschneidet sich der gewählte Zeitraum mit einer bestätigten Buchung?
  function istBelegt(von, bis) {
    return belegt.some(function (b) { return von < b.abreise && bis > b.anreise; });
  }

  // Saisonpreis für eine Nacht, abhängig vom Monat (0 = Januar)
  function tarif(monat) {
    if (monat >= 5 && monat <= 8) return 2400;           // Juni bis September
    if (monat === 3 || monat === 4 || monat === 9) return 1850; // April, Mai, Oktober
    return 1450;                                          // November bis März
  }

  const $form = $('#anfrage');
  const $anreise = $('#anreise');
  const $abreise = $('#abreise');

  function isoDatum(datum) { return datum.toISOString().slice(0, 10); }
  function plusTage(iso, tage) {
    const d = new Date(iso + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + tage);
    return isoDatum(d);
  }
  function chf(betrag) { return 'CHF ' + formatiereZahl(betrag) + '.–'; }

  // Miete Nacht für Nacht zusammenzählen (eine Buchung kann über zwei Saisons gehen)
  function berechne(von, bis) {
    let naechte = 0;
    let miete = 0;
    const d = new Date(von + 'T00:00:00Z');
    const ende = new Date(bis + 'T00:00:00Z');
    while (d < ende && naechte < 365) {
      miete += tarif(d.getUTCMonth());
      naechte += 1;
      d.setUTCDate(d.getUTCDate() + 1);
    }
    return { naechte: naechte, miete: miete };
  }

  const heute = isoDatum(new Date());
  $anreise.attr('min', heute);
  $abreise.attr('min', plusTage(heute, MIN_NAECHTE));

  function aktualisiereBuchung() {
    const von = $anreise.val();
    const bis = $abreise.val();
    if (von) $abreise.attr('min', plusTage(von, MIN_NAECHTE));

    const r = (von && bis) ? berechne(von, bis) : { naechte: 0, miete: 0 };

    // Eigene Regeln: mindestens 3 Nächte, und nicht schon belegt
    const zuKurz = von && bis && r.naechte < MIN_NAECHTE;
    const besetzt = von && bis && !zuKurz && istBelegt(von, bis);
    $abreise[0].setCustomValidity(zuKurz ? 'mindestens 3 Nächte' : (besetzt ? 'belegt' : ''));
    $('#abreise-fehler').text(besetzt ? 'In diesem Zeitraum ist die Villa schon belegt.' : 'Mindestens 3 Nächte nach der Anreise.');

    if (r.naechte >= MIN_NAECHTE) {
      $('#sum-naechte').text(r.naechte);
      $('#sum-tarif').text('Ø ' + formatiereZahl(Math.round(r.miete / r.naechte)));
      $('#sum-miete').text(chf(r.miete));
      $('#sum-total').text(chf(r.miete + REINIGUNG));
      $('#sum-bonus')
        .toggleClass('is-earned', r.naechte >= 7)
        .text(r.naechte >= 7 ? 'Inklusive: ein Abend mit Köchin Lucia.' : 'Noch ' + (7 - r.naechte) + ' Nächte bis zum Abend mit Köchin Lucia.');
    } else {
      $('#sum-naechte, #sum-tarif, #sum-miete, #sum-total').text('–');
      $('#sum-bonus').removeClass('is-earned').text('Ab 7 Nächten: ein Abend mit Köchin Lucia.');
    }
    return r;
  }
  $anreise.add($abreise).on('change input', aktualisiereBuchung);

  $('#nachricht').on('input', function () { $('#nachricht-zaehler').text($(this).val().length); });

  $form.on('submit', function (event) {
    event.preventDefault();
    const r = aktualisiereBuchung();

    if (!this.checkValidity()) {
      $form.addClass('was-validated');
      $form.find('input:invalid, select:invalid, textarea:invalid').first().trigger('focus');
      zeigeToast('Ein paar Felder fehlen noch.');
      return;
    }

    const daten = {};
    $.each($form.serializeArray(), function (_, feld) { daten[feld.name] = feld.value.trim(); });
    daten.naechte = r.naechte;
    daten.total_chf = r.miete + REINIGUNG;

    const $button = $('#btn-senden').prop('disabled', true);

    function fertig() {
      zeigeToast('Grazie, ' + daten.vorname + '. Antwort per ' + daten.kontaktart + ' innert 24 Stunden.');
      $form[0].reset();
      $form.removeClass('was-validated');
      $('#nachricht-zaehler').text(0);
      aktualisiereBuchung();
      $button.prop('disabled', false);
    }

    if (!db) {
      console.log('Buchungsanfrage (kein Backend konfiguriert, nicht gesendet):', daten);
      zeigeToast('Backend noch nicht eingerichtet. Siehe config.js.');
      $button.prop('disabled', false);
      return;
    }

    // In die Datenbank schreiben (POST an die Supabase-REST-API).
    // Die Datenbank prüft alle Werte selbst noch einmal (siehe schema.sql).
    db.from('buchungen').insert({
      anreise: daten.anreise,
      abreise: daten.abreise,
      gaeste: parseInt(daten.gaeste, 10),
      anlass: daten.anlass || null,
      vorname: daten.vorname,
      nachname: daten.nachname,
      email: daten.email,
      telefon: daten.handy,
      kontaktart: daten.kontaktart,
      nachricht: daten.nachricht || null,
      naechte: daten.naechte,
      total_chf: daten.total_chf
    }).then(function (res) {
      if (res.error) {
        console.error('Supabase:', res.error.message);
        zeigeToast('Senden hat nicht geklappt. Bitte Angaben prüfen und nochmal versuchen.');
        $button.prop('disabled', false);
        return;
      }
      fertig();
    });
  });

  ladeBelegung();

  // =========================================================
  // Animationen und Scrolleffekte (GSAP + ScrollTrigger)
  // =========================================================
  const wenigBewegung = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Manifest in einzelne Wörter zerlegen (für den Scroll-Effekt)
  $('[data-split]').each(function () {
    const woerter = $(this).text().trim().split(/\s+/);
    $(this).html(woerter.map(function (w) { return '<span class="w">' + w + '</span>'; }).join(' '));
  });

  // Zähler: Zahl von 0 hochzählen
  function zaehleHoch(el) {
    const ziel = parseInt(el.dataset.count, 10);
    if (wenigBewegung || typeof gsap === 'undefined') { el.textContent = ziel; return; }
    const obj = { wert: 0 };
    gsap.to(obj, {
      wert: ziel,
      duration: ziel > 100 ? 1.8 : 1.2,
      ease: 'power2.out',
      onUpdate: function () { el.textContent = Math.round(obj.wert); }
    });
  }

  if (wenigBewegung || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    // Ohne Animationen: alles sofort sichtbar
    $('.manifest .w').css('opacity', 1);
    $('[data-count]').each(function () { this.textContent = this.dataset.count; });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // Fortschrittsbalken oben
  gsap.to('.progress-line span', {
    scaleX: 1,
    ease: 'none',
    scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.3 }
  });

  // Hero: Buchstaben steigen auf, Bild bewegt sich langsamer (Parallax)
  gsap.from('.hero-titel .wort', { yPercent: 110, duration: 1.2, ease: 'power4.out', stagger: 0.12, delay: 0.1 });
  gsap.from('.hero-label, .hero-meta', { opacity: 0, y: 20, duration: 1, ease: 'power3.out', delay: 0.6, stagger: 0.1 });
  gsap.from('.hero-bild img', { scale: 1.15, duration: 2, ease: 'power3.out' });
  gsap.to('.hero-bild', {
    yPercent: 18,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });
  gsap.to('.hero-titel', {
    yPercent: -25,
    opacity: 0.2,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });

  // Manifest: Wörter werden beim Scrollen nacheinander dunkel
  gsap.to('.manifest .w', {
    opacity: 1,
    stagger: 0.05,
    ease: 'none',
    scrollTrigger: { trigger: '.manifest', start: 'top 80%', end: 'bottom 45%', scrub: true }
  });

  // Bilder: werden von unten aufgedeckt und bewegen sich leicht (Parallax)
  gsap.utils.toArray('[data-reveal]').forEach(function (fig) {
    gsap.from(fig, {
      clipPath: 'inset(100% 0 0 0)',
      duration: 1.3,
      ease: 'power4.inOut',
      scrollTrigger: { trigger: fig, start: 'top 85%' }
    });
  });
  gsap.utils.toArray('[data-parallax]').forEach(function (img) {
    gsap.to(img, {
      yPercent: 10,
      ease: 'none',
      scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  // Grosse Titel gleiten hoch
  gsap.utils.toArray('.titel-gross').forEach(function (t) {
    gsap.from(t, { y: 60, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: t, start: 'top 88%' } });
  });

  // Zahlen zählen hoch, sobald sie sichtbar sind
  gsap.utils.toArray('[data-count]').forEach(function (el) {
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: function () { zaehleHoch(el); } });
  });

  // Räume und Kacheln erscheinen gestaffelt
  gsap.from('.raum-liste li', {
    y: 40, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08,
    scrollTrigger: { trigger: '.raum-liste', start: 'top 80%' }
  });
  gsap.from('.jetzt-feld', {
    y: 50, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.1,
    scrollTrigger: { trigger: '.jetzt-raster', start: 'top 85%' }
  });
  gsap.from('.preis-tabelle tbody tr', {
    x: -40, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.1,
    scrollTrigger: { trigger: '.preis-tabelle', start: 'top 85%' }
  });

  // Galerie: auf grossen Bildschirmen festhalten und seitwärts scrollen
  ScrollTrigger.matchMedia({
    '(min-width: 992px)': function () {
      const spur = document.querySelector('.galerie-spur');
      const weg = function () { return spur.scrollWidth - window.innerWidth; };
      gsap.to(spur, {
        x: function () { return -weg(); },
        ease: 'none',
        scrollTrigger: {
          trigger: '.galerie',
          start: 'top top',
          end: function () { return '+=' + weg(); },
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true
        }
      });
    }
  });

  // Footer-Wort fährt herein
  gsap.from('.fuss-wort', {
    yPercent: 40, opacity: 0, ease: 'power3.out', duration: 1.2,
    scrollTrigger: { trigger: '.fuss', start: 'top 85%' }
  });

  // Bilder laden später nach (loading=lazy): Positionen danach neu berechnen
  $(window).on('load', function () { ScrollTrigger.refresh(); });
});
