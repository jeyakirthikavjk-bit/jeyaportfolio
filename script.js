(() => {
  /* ── CONFIG ── */
  const SPEED       = 5;    // px per frame
  const GATE_RADIUS = 45;   // px from gate centre to trigger unlock
  const STAGE_W     = 2700;
  const VIEWPORT_W  = () => document.querySelector('.game-wrap').clientWidth;

  /* ── STATE ── */
  let playerX     = 80;
  let stageOffset = 0;
  let keys        = { left: false, right: false };
  let unlocked    = new Set();

  /* ── ELEMENTS ── */
  const stage    = document.getElementById('stage');
  const player   = document.getElementById('player');
  const overlay  = document.getElementById('modalOverlay');
  const mTitle   = document.getElementById('modalTitle');
  const mBody    = document.getElementById('modalBody');
  const progText = document.getElementById('progressText');
  const btnLeft  = document.getElementById('btnLeft');
  const btnRight = document.getElementById('btnRight');

  const gates = [...document.querySelectorAll('.gate')];
  const TOTAL = gates.length;

  /* ── PANEL META ── */
  const panels = {
    home:      '🏠 HOME — PLAYER CARD',
    about:     '🧙 BIO — CHARACTER LOG',
    education: '🎓 EDU — LEVEL HISTORY',
    skills:    '📚 SKILLS — ABILITY TREE',
    projects:  '🗺️ PROJECTS — QUEST LOG',
    certs:     '🏆 CERTS — ACHIEVEMENTS',
    skillrack: '⚔️ SKILLRACK — LEADERBOARD',
    resume:    '📜 RESUME — CHARACTER SHEET',
    contact:   '✉️ CONTACT — SEND MESSAGE',
  };

  /* ── HELPERS ── */
  function gateCenter(gate) {
    return parseInt(gate.style.left) + 35; // half of 70px gate width
  }

  function updateProgress() {
    progText.textContent = `${unlocked.size} / ${TOTAL} GATES UNLOCKED`;
  }

  function openModal(key) {
    const tpl = document.getElementById(`tpl-${key}`);
    if (!tpl) return;
    mTitle.textContent = panels[key] || key.toUpperCase();
    mBody.innerHTML = '';
    mBody.appendChild(tpl.content.cloneNode(true));
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  /* ── CAMERA ── */
  function updateCamera() {
    const vw     = VIEWPORT_W();
    const target = Math.max(0, Math.min(STAGE_W - vw, playerX - vw / 2));
    stageOffset  = target;
    stage.style.left = -stageOffset + 'px';
  }

  /* ── GATE CHECK ── */
  function checkGates() {
    const px = playerX + 25; // centre of player
    gates.forEach(gate => {
      const key = gate.dataset.panel;
      if (!unlocked.has(key) && Math.abs(px - gateCenter(gate)) < GATE_RADIUS) {
        unlocked.add(key);
        gate.classList.add('unlocked');
        updateProgress();
        openModal(key);
      }
    });
  }

  /* ── GAME LOOP ── */
  function loop() {
    if (keys.left)  playerX = Math.max(10, playerX - SPEED);
    if (keys.right) playerX = Math.min(STAGE_W - 60, playerX + SPEED);
    player.style.left = playerX + 'px';
    updateCamera();
    checkGates();
    requestAnimationFrame(loop);
  }

  /* ── KEYBOARD ── */
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft'  || e.key === 'a' || e.key === 'A') { keys.left  = true;  e.preventDefault(); }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { keys.right = true;  e.preventDefault(); }
    if (e.key === 'Escape') closeModal();
  });
  document.addEventListener('keyup', e => {
    if (e.key === 'ArrowLeft'  || e.key === 'a' || e.key === 'A') keys.left  = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
  });

  /* ── ON-SCREEN BUTTONS ── */
  ['pointerdown'].forEach(ev => {
    btnLeft.addEventListener(ev,  () => keys.left  = true);
    btnRight.addEventListener(ev, () => keys.right = true);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => {
    btnLeft.addEventListener(ev,  () => keys.left  = false);
    btnRight.addEventListener(ev, () => keys.right = false);
  });

  /* ── SWIPE ON GAME AREA ── */
  let touchStartX = null;
  const gameWrap = document.querySelector('.game-wrap');
  gameWrap.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  gameWrap.addEventListener('touchmove', e => {
    if (touchStartX === null) return;
    const dx = e.touches[0].clientX - touchStartX;
    keys.left  = dx < -12;
    keys.right = dx >  12;
  }, { passive: true });
  gameWrap.addEventListener('touchend', () => {
    keys.left = keys.right = false;
    touchStartX = null;
  });

  /* ── MODAL CLOSE ── */
  document.getElementById('modalClose').addEventListener('click', closeModal);
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });

  /* ── GATE CLICK (re-open already-unlocked panel) ── */
  gates.forEach(gate => {
    gate.addEventListener('click', () => {
      const key = gate.dataset.panel;
      if (unlocked.has(key)) openModal(key);
    });
  });

  /* ── INIT ── */
  updateProgress();
  loop();
})();
