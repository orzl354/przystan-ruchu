// Wspólny skrypt stron-wizytówek. Ten sam plik na każdej stronie:
// wszystkie dane (godziny, mapa, telefon) bierze z atrybutów data-* w HTML.
// Strona działa także bez JS, to tylko usprawnienia.

// ---------- 1. Status "otwarte / zamknięte" (czas polski) ----------
// HTML: <p data-open-status data-hours='{"1":["09:00","18:00"], ... ,"6":["09:00","14:00"]}'>
//       klucze: 0 = niedziela, 1 = poniedziałek ... 6 = sobota; brak klucza = nieczynne
const DAY_NAMES = ['niedzielę', 'poniedziałek', 'wtorek', 'środę', 'czwartek', 'piątek', 'sobotę'];
const toNum = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h + m / 60; };
const pretty = (hhmm) => hhmm.replace(/^0/, '');

function nowInPoland() {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Warsaw', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date());
  const get = (type) => parts.find((p) => p.type === type).value;
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  return { day, time: Number(get('hour')) + Number(get('minute')) / 60 };
}

const statusEl = document.querySelector('[data-open-status]');
if (statusEl?.dataset.hours) {
  const hours = JSON.parse(statusEl.dataset.hours);
  const { day, time } = nowInPoland();
  const today = hours[day];

  if (today && time >= toNum(today[0]) && time < toNum(today[1])) {
    statusEl.textContent = `Teraz otwarte · do ${pretty(today[1])}`;
    statusEl.classList.add('is-open');
  } else {
    for (let d = 0; d < 8; d++) {
      const idx = (day + d) % 7;
      const h = hours[idx];
      if (!h || (d === 0 && time >= toNum(h[0]))) continue;
      const when = d === 0 ? 'dziś' : d === 1 ? 'jutro' : `w ${DAY_NAMES[idx]}`;
      statusEl.textContent = `Teraz zamknięte · otwieramy ${when} o ${pretty(h[0])}`;
      break;
    }
  }

  // Podświetl dzisiejszy wiersz w tabeli godzin: <div data-days="1,2,3,4,5">
  document.querySelectorAll('[data-days]').forEach((row) => {
    row.classList.toggle('today', row.dataset.days.split(',').map(Number).includes(day));
  });
}

// ---------- 2. Mapa Google ładowana dopiero po kliknięciu ----------
// HTML: <div data-map data-map-query="Nazwa firmy, ulica, miasto"> <button data-map-load> ...
const map = document.querySelector('[data-map]');
map?.querySelector('[data-map-load]')?.addEventListener('click', () => {
  const iframe = document.createElement('iframe');
  iframe.src = `https://www.google.com/maps?q=${encodeURIComponent(map.dataset.mapQuery)}&z=13&output=embed`;
  iframe.title = 'Mapa Google: dojazd';
  iframe.referrerPolicy = 'no-referrer-when-downgrade';
  iframe.allowFullscreen = true;
  map.replaceChildren(iframe);
  map.classList.add('loaded');
});

// ---------- 3. Formularz Web3Forms bez przeładowania strony ----------
// HTML: <form data-form data-phone="58 000 00 00"> + <p data-form-status>
//       access_key = "DEMO" -> nic nie wysyła, pokazuje komunikat (portfolio)
const form = document.querySelector('[data-form]');
const formStatus = document.querySelector('[data-form-status]');

form?.addEventListener('submit', async (e) => {
  e.preventDefault(); // przeglądarka już sprawdziła wymagane pola
  const button = form.querySelector('[type="submit"]');
  const label = button.textContent;
  const show = (msg, cls) => { formStatus.textContent = msg; formStatus.className = `form-status ${cls}`; };

  if (form.elements.access_key.value === 'DEMO') {
    show('Wersja demonstracyjna: formularz działa, ale wiadomość nie została wysłana.', 'ok');
    form.reset();
    return;
  }

  button.disabled = true;
  button.textContent = 'Wysyłanie…';
  try {
    const res = await fetch(form.action, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new FormData(form),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message);
    show('Dziękujemy! Odezwiemy się najszybciej, jak to możliwe.', 'ok');
    form.reset();
  } catch {
    show(`Nie udało się wysłać wiadomości. Zadzwoń do nas: ${form.dataset.phone}.`, 'err');
  } finally {
    button.disabled = false;
    button.textContent = label;
  }
});
