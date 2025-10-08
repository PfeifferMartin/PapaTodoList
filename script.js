/* Endless German IT ToDo generator */
(function() {
  const rowsEl = document.getElementById('rows');
  const toggleSpeedBtn = document.getElementById('toggleSpeed');
  const pauseBtn = document.getElementById('pause');
  const callOverlay = document.getElementById('callOverlay');
  const callCustomerEl = document.getElementById('callCustomer');
  const callIssueEl = document.getElementById('callIssue');
  const callProgressEl = document.getElementById('callProgress');
  const toastContainer = document.getElementById('toastContainer');

  // Data pools (family names, customers, tasks, notes)
  const kunden = [
    'MZS','Stassny','Pukschitz','Vordermaier','Jäger','Raimund','IGL',
    'Grupenordination','Hydropipe','Autohaus Mayer','Bäckerei Huber','ITG','Schmidt',
    'Gemeindeamt','Arztpraxis Dr. Fuchs','Lenz','Hirsch','Schneider','Berger','Bauer'
  ];

  const ansprech = [
    'Holzer Fritz','Buchhaltung','GF','EDV','Sekretariat','Lager','Werkstatt',
    'Projektleitung','Empfang','Filiale Nord','Filiale Süd','Support'
  ];

  const aufgaben = [
    'Fix-Outlook testen','Switch defekt','Kabel','Server auf W11',
    'Perner Zugänge / Kabel','TelAnlage geht nicht','EDV Abbau / Rechner entstauben',
    'Besprechung Server','USV / Datensicherung / Update BMD','Active Directory prüfen',
    'VPN einrichten','WLAN Gastnetz trennen','NVMe tauschen','Drucker Buchhaltung',
    'Scanner Treiber','Backup prüfen','Firewall Policy anpassen','Lizenz abgelaufen',
    'Teams Anrufe fehlerhaft','DKIM einrichten','Exchange Mailflow prüfen','NAS fast voll',
    'Acronis Cleanup','Windows Updates hängen','Office Aktivierung','Monitor flackert',
    'Neuer Benutzer','Rechte setzen','Freigaben mappen','Azure AD Connect prüfen'
  ];

  const spalteD = ['','30.07.2025 8 Uhr','Mittwoch 9 Uhr','25.7. 8 Uhr','18-08-25 8 Uhr','Dienstag 7 Uhr','12 40','13:00'];
  const spalteE = ['C','1 C','C','C','C','C'];

  const artikel = [
    'Logitech Tast/Maus','FK Switch 16 Port EK 166,-','1 x 2m rot VK 16,-',
    '4 Std. AZ, Server EK 660,- , 16 GB Ram','3 Std. AZ, 5 x 2m, 10 x 1m Cat7',
    '1,5 Std, Fernwartung / Telefonate','23 PATCHKABEL','10 Std. AZ',
    'AZ, FK, Tastatur/Maus Kombi','Acronis UserLizenz','USV Akku','Druckkopf'
  ];

  let rowCounter = 12300 + Math.floor(Math.random()*80);
  let running = true;
  let speed = 'normal'; // normal | fast | turbo

  function rnd(arr) { return arr[Math.floor(Math.random()*arr.length)]; }
  function coin(p=0.5) { return Math.random() < p; }

  function formatDateLike(dd = new Date()) {
    const d = dd;
    const day = String(d.getDate()).padStart(2,'0');
    const mon = String(d.getMonth()+1).padStart(2,'0');
    const yr = String(d.getFullYear()).slice(2);
    return `${day}-${mon}-${yr}`;
  }

  function generateRowData() {
    const a = `${rowCounter}`;
    const b = rnd(kunden);
    const c = coin(0.6) ? rnd(ansprech) : '';
    const d = rnd(aufgaben);
    const e = rnd(spalteD);
    const f = rnd(spalteE);
    const g = coin(0.7) ? `${formatDateLike()} ${coin() ? '' : rnd(['1 Std','2,5 Std','3 Std'])}, AZ` : '';
    const h = coin(0.8) ? rnd(artikel) : '';
    const i = coin(0.85) ? 'nein' : 'ja';
    return [a,b,c,d,e,f,h,g,i];
  }

  function createRow() {
    rowCounter++;
    const [a,b,c,d,e,f,h,g,i] = generateRowData();
    const li = document.createElement('li');
    li.className = 'row';
    li.innerHTML = [
      `<div class="cell row-number">${a}</div>`,
      `<div class="cell">${b}</div>`,
      `<div class="cell">${c}</div>`,
      `<div class="cell">${d}</div>`,
      `<div class="cell center small">${f}</div>`,
      `<div class="cell small">${g}</div>`,
      `<div class="cell">${h}</div>`,
      `<div class="cell center small">${i}</div>`
    ].join('');
    return li;
  }

  function appendRows(batch = 6) {
    const frag = document.createDocumentFragment();
    for (let i=0; i<batch; i++) frag.appendChild(createRow());
    rowsEl.appendChild(frag);
  }

  function autoScroll() {
    const wrapper = document.querySelector('.sheet-wrapper');
    const delta = speed === 'normal' ? 0.6 : speed === 'fast' ? 1.3 : 2.2; // px per frame
    wrapper.scrollTop += delta;
  }

  // Main loop: keeps generating
  function tick() {
    if (!running) return;
    // Add rows if near bottom or list still short
    const wrapper = document.querySelector('.sheet-wrapper');
    const nearBottom = wrapper.scrollTop + wrapper.clientHeight + 600 >= wrapper.scrollHeight;
    if (nearBottom || rowsEl.children.length < 50) {
      appendRows(speed === 'turbo' ? 20 : speed === 'fast' ? 10 : 6);
    }
    autoScroll();
    requestAnimationFrame(tick);
  }

  // Controls
  toggleSpeedBtn.addEventListener('click', () => {
    speed = speed === 'normal' ? 'fast' : speed === 'fast' ? 'turbo' : 'normal';
    toggleSpeedBtn.textContent = speed.charAt(0).toUpperCase() + speed.slice(1);
  });

  pauseBtn.addEventListener('click', () => {
    running = !running;
    pauseBtn.textContent = running ? 'Pause' : 'Weiter';
    if (running) requestAnimationFrame(tick);
  });

  // Seed a bunch of rows and start
  appendRows(60);
  requestAnimationFrame(tick);

  // --- Incoming call overlay logic ---
  function showIncomingCall(durationMs) {
    // Pick random customer and issue
    const from = rnd(kunden);
    const issue = rnd(aufgaben);
    callCustomerEl.textContent = from;
    callIssueEl.textContent = issue;
    callProgressEl.style.width = '0%';
    callOverlay.classList.remove('hidden');
    callOverlay.setAttribute('aria-hidden','false');

    const started = performance.now();
    function progressTick(now) {
      const elapsed = now - started;
      const pct = Math.min(100, (elapsed / durationMs) * 100);
      callProgressEl.style.width = pct + '%';
      if (elapsed < durationMs) {
        requestAnimationFrame(progressTick);
      } else {
        hideIncomingCall();
      }
    }
    requestAnimationFrame(progressTick);
  }

  function hideIncomingCall() {
    callOverlay.classList.add('hidden');
    callOverlay.setAttribute('aria-hidden','true');
    scheduleNextCall();
  }

  // Click to close early
  callOverlay.addEventListener('click', hideIncomingCall);

  function scheduleNextCall() {
    // random delay 6-16s; call lasts 4-9s
    const delay = 6000 + Math.random()*10000;
    setTimeout(() => {
      const duration = 4000 + Math.random()*5000;
      showIncomingCall(duration);
    }, delay);
  }

  // first call slightly after load
  setTimeout(scheduleNextCall, 2500);

  // --- Annoying new mail toasts ---
  function newMailToast() {
    const from = rnd([
      'info@firma.at','buchhaltung@kunde.at','support@lieferant.com',
      'chef@unternehmen.at','it@kunde.at','noreply@system.local'
    ]);
    const subject = rnd([
      'WG: Rechnung','AW: Netzwerkproblem','Neuer Benutzer','Dringend: heute',
      'Einladung: Jour Fixe','Ticket aktualisiert','Bitte um Rückruf','Status Report'
    ]);

    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `
      <div class="dot"></div>
      <div>
        <div class="title">Neue E-Mail</div>
        <div class="time">von ${from} – ${subject}</div>
      </div>
      <button aria-label="Schließen" style="background:transparent;border:0;color:#fff;font-weight:600;cursor:pointer">×</button>
    `;

    const closeBtn = el.querySelector('button');
    closeBtn.addEventListener('click', () => removeToast(el));

    toastContainer.appendChild(el);

    // Auto-remove after 5–8s
    const ttl = 5000 + Math.random()*3000;
    setTimeout(() => removeToast(el), ttl);
  }

  function removeToast(el) {
    if (!el || !el.parentElement) return;
    el.style.transition = 'opacity .2s ease, transform .2s ease';
    el.style.opacity = '0';
    el.style.transform = 'translateY(6px)';
    setTimeout(() => el.remove(), 220);
  }

  function scheduleToasts() {
    // Constant annoyance: 3–7 seconds between toasts
    const delay = 3000 + Math.random()*4000;
    setTimeout(() => {
      newMailToast();
      scheduleToasts();
    }, delay);
  }

  // start toasts shortly after page load
  setTimeout(scheduleToasts, 1800);
})();


