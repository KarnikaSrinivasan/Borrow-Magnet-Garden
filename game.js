(() => {
  'use strict';

  const ARENA_W = 960;
  const ARENA_H = 580;
  const BORDER = 24;
  const PLAYER_RADIUS = 18;
  const PLAYER_SPEED = 225;
  const WAND_REACH = 190;
  const WAND_PULSE_REACH = 215;
  const PEDESTAL_RADIUS = 22;
  const PEDESTAL_FIELD_RANGE = 490;
  const SEED_RADIUS = 14;
  const PLOT_RADIUS = 34;

  // local storage key
  const STORAGE_KEY = 'borrow_magnet_gardens_save_v1';

  // DOM References
  const mainMenuEl = document.getElementById('mainMenu');
  const gameScreenEl = document.getElementById('gameScreen');
  const menuBgCanvas = document.getElementById('menuBgCanvas');
  const gameCanvas = document.getElementById('gameCanvas');
  const ctx = gameCanvas.getContext('2d');
  const menuCtx = menuBgCanvas.getContext('2d');

  const playBtn = document.getElementById('playBtn');
  const playTutorialBtn = document.getElementById('playTutorialBtn');
  const tutorialCardBtn = document.getElementById('tutorialCardBtn');
  const practiceCardBtn = document.getElementById('practiceCardBtn');
  const tutorialStatusEl = document.getElementById('tutorialStatus');
  const menuHelpBtn = document.getElementById('menuHelpBtn');
  const hudHelpBtn = document.getElementById('hudHelpBtn');
  const tutorialStepPill = document.getElementById('tutorialStepPill');
  const levelBtns = [
    document.getElementById('levelBtn1'),
    document.getElementById('levelBtn2'),
    document.getElementById('levelBtn3')
  ];
  const levelStatusEls = [
    document.getElementById('levelStatus0'),
    document.getElementById('levelStatus1'),
    document.getElementById('levelStatus2')
  ];
  const menuSoundBtn = document.getElementById('menuSoundBtn');
  const resetProgressBtn = document.getElementById('resetProgressBtn');

  const hudLevelBadge = document.getElementById('hudLevelBadge');
  const hudLevelTitle = document.getElementById('hudLevelTitle');
  const hudScore = document.getElementById('hudScore');
  const hudEnergy = document.getElementById('hudEnergy');
  const hudEnergyPill = hudEnergy.closest('.stat-pill');
  const hudProgress = document.getElementById('hudProgress');
  const hudWand = document.getElementById('hudWand');
  const hudSoundBtn = document.getElementById('hudSoundBtn');
  const instructionText = document.getElementById('instructionText');
  const selectedInfoEl = document.getElementById('selectedInfo');

  const pauseBtn = document.getElementById('pauseBtn');
  const restartBtn = document.getElementById('restartBtn');
  const hudMenuBtn = document.getElementById('hudMenuBtn');

  const btnModeSelect = document.getElementById('btnModeSelect');
  const btnBorrow = document.getElementById('btnBorrow');
  const btnTransfer = document.getElementById('btnTransfer');
  const btnAttract = document.getElementById('btnAttract');
  const btnRepel = document.getElementById('btnRepel');

  const pauseModal = document.getElementById('pauseModal');
  const resumeBtn = document.getElementById('resumeBtn');
  const pauseRestartBtn = document.getElementById('pauseRestartBtn');
  const pauseMenuBtn = document.getElementById('pauseMenuBtn');

  const levelCompleteModal = document.getElementById('levelCompleteModal');
  const levelCompleteTitle = document.getElementById('levelCompleteTitle');
  const levelCompleteSubtitle = document.getElementById('levelCompleteSubtitle');
  const lcSeedsScore = document.getElementById('lcSeedsScore');
  const lcEnergyBonus = document.getElementById('lcEnergyBonus');
  const lcTimeBonus = document.getElementById('lcTimeBonus');
  const lcTotalScore = document.getElementById('lcTotalScore');
  const lcStars = document.getElementById('lcStars');
  const lcUnlockNote = document.getElementById('lcUnlockNote');
  const nextLevelBtn = document.getElementById('nextLevelBtn');
  const lcReplayBtn = document.getElementById('lcReplayBtn');
  const lcMenuBtn = document.getElementById('lcMenuBtn');

  const gameCompleteModal = document.getElementById('gameCompleteModal');
  const gcScore0 = document.getElementById('gcScore0');
  const gcScore1 = document.getElementById('gcScore1');
  const gcScore2 = document.getElementById('gcScore2');
  const gcTotalScore = document.getElementById('gcTotalScore');
  const gcPlayAgainBtn = document.getElementById('gcPlayAgainBtn');
  const gcMenuBtn = document.getElementById('gcMenuBtn');

  const trainingCompleteModal = document.getElementById('trainingCompleteModal');
  const trainingCompleteTitle = document.getElementById('trainingCompleteTitle');
  const trainingCompleteText = document.getElementById('trainingCompleteText');
  const tcPracticeBtn = document.getElementById('tcPracticeBtn');
  const tcEasyBtn = document.getElementById('tcEasyBtn');
  const tcReplayBtn = document.getElementById('tcReplayBtn');
  const tcMenuBtn = document.getElementById('tcMenuBtn');

  const helpModal = document.getElementById('helpModal');
  const closeHelpBtn = document.getElementById('closeHelpBtn');

  // Persistent Progression State
  let saveState = loadSave();

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          unlockedMax: Math.min(2, Math.max(0, Number(parsed.unlockedMax) || 0)),
          tutorialDone: Boolean(parsed.tutorialDone),
          bestScores: Array.isArray(parsed.bestScores)
            ? [Number(parsed.bestScores[0]) || 0, Number(parsed.bestScores[1]) || 0, Number(parsed.bestScores[2]) || 0]
            : [0, 0, 0],
          completed: Array.isArray(parsed.completed)
            ? [Boolean(parsed.completed[0]), Boolean(parsed.completed[1]), Boolean(parsed.completed[2])]
            : [false, false, false]
        };
      }
    } catch (_) {}
    return {
      unlockedMax: 0,
      tutorialDone: false,
      bestScores: [0, 0, 0],
      completed: [false, false, false]
    };
  }

  function persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saveState));
    } catch (_) {}
  }

  // Runtime Game State
  let screenState = 'menu'; // 'menu' | 'playing' | 'paused' | 'levelComplete' | 'gameComplete'
  let currentLevelIdx = 0; // 0 | 1 | 2 | 'tutorial' | 'practice'
  let currentLevel = null;
  let tutorialStep = 0; // 1..5 when currentLevel.isTutorial is true
  let helpPausedGame = false;

  let player = null;
  let pedestals = [];
  let seeds = [];
  let plots = [];
  let walls = [];
  let blockers = [];
  let particles = [];
  let floatingTexts = [];
  let decorFlowers = [];

  let energyLeft = 0;
  let levelScore = 0;
  let levelElapsed = 0;
  let globalTime = 0;
  let selectedEntity = null; // { kind: 'pedestal'|'seed'|'plot', id: string }
  let hoveredEntity = null;
  let pointer = { x: ARENA_W / 2, y: ARENA_H / 2, inside: false, rightDown: false };
  let activeToolMode = 'smart'; // 'smart' | 'borrow' | 'transfer'
  let pulseButtonMode = null; // 'attract' | 'repel' | null
  let pulseSfxCooldown = 0;
  let bounceSfxCooldown = 0;

  const keys = Object.create(null);

  // Menu Background Particles
  const menuPetals = Array.from({ length: 28 }, (_, i) => ({
    x: Math.random() * 1400,
    y: Math.random() * 900,
    r: 5 + (i % 5) * 2,
    speedY: 16 + (i % 6) * 5,
    speedX: 10 + (i % 4) * 6,
    phase: Math.random() * Math.PI * 2,
    color: ['#fde047', '#fda4af', '#bae6fd', '#a7f3d0', '#fed7aa'][i % 5]
  }));

  function resizeMenuCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    menuBgCanvas.width = Math.floor(window.innerWidth * dpr);
    menuBgCanvas.height = Math.floor(window.innerHeight * dpr);
    menuCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function syncMenuUI() {
    levelBtns.forEach((btn, idx) => {
      const unlocked = idx <= saveState.unlockedMax;
      btn.classList.toggle('unlocked', unlocked);
      btn.classList.toggle('locked', !unlocked);
      btn.disabled = !unlocked;
      if (!unlocked) {
        levelStatusEls[idx].textContent = `🔒 Complete Level ${idx}`;
      } else if (saveState.completed[idx]) {
        levelStatusEls[idx].textContent = `★ Best: ${saveState.bestScores[idx]}`;
      } else {
        levelStatusEls[idx].textContent = '▶ Ready to Play';
      }
    });

    const nextIdx = Math.min(2, saveState.unlockedMax);
    playBtn.querySelector('span:last-child').textContent =
      saveState.completed[0] ? `PLAY LEVEL ${nextIdx + 1}` : 'PLAY LEVELS';
    if (tutorialStatusEl) {
      tutorialStatusEl.textContent = saveState.tutorialDone ? '★ Completed (Replay)' : '★ Best for Beginners';
    }

    const soundLabel = window.gardenAudio.enabled ? '🔊 Sound: ON' : '🔇 Sound: OFF';
    menuSoundBtn.textContent = soundLabel;
    hudSoundBtn.textContent = window.gardenAudio.enabled ? '🔊' : '🔇';
  }

  function showScreen(target) {
    mainMenuEl.classList.toggle('active', target === 'menu');
    gameScreenEl.classList.toggle('active', target === 'game');
  }

  function hideAllModals() {
    pauseModal.classList.add('hidden');
    levelCompleteModal.classList.add('hidden');
    gameCompleteModal.classList.add('hidden');
    trainingCompleteModal.classList.add('hidden');
    helpModal.classList.add('hidden');
  }

  function startLevel(idx) {
    const template =
      idx === 'tutorial'
        ? window.TRAINING_LEVELS.tutorial
        : idx === 'practice'
        ? window.TRAINING_LEVELS.practice
        : window.LEVELS[idx];
    if (!template) return;

    window.gardenAudio.init();
    window.gardenAudio.startMusic();

    currentLevelIdx = idx;
    currentLevel = template;
    tutorialStep = template.isTutorial ? 1 : 0;
    helpPausedGame = false;
    screenState = 'playing';
    hideAllModals();
    showScreen('game');

    player = {
      x: template.playerStart.x,
      y: template.playerStart.y,
      vx: 0,
      vy: 0,
      radius: PLAYER_RADIUS,
      facingX: 1,
      facingY: 0,
      walkPhase: 0,
      wandPole: null, // 'N' | 'S' | null
      pulseMode: null // 'attract' | 'repel' | null
    };

    pedestals = template.pedestals.map((p) => ({
      ...p,
      radius: PEDESTAL_RADIUS,
      pulseAnim: Math.random() * Math.PI * 2
    }));

    seeds = template.seeds.map((s) => ({
      ...s,
      vx: 0,
      vy: 0,
      radius: SEED_RADIUS,
      planted: false,
      bloomAnim: 0,
      rotation: 0,
      wrongPlotTimer: 0
    }));

    plots = template.plots.map((pl) => ({
      ...pl,
      radius: PLOT_RADIUS,
      bloomed: false,
      bloomAnim: 0,
      bloomPole: null // holds borrowed pole if planted seed had one
    }));

    walls = template.walls.map((w) => ({ ...w }));

    blockers = template.blockers.map((b) => {
      const dx = b.x2 - b.x1;
      const dy = b.y2 - b.y1;
      const dist = Math.hypot(dx, dy) || 1;
      return {
        ...b,
        dist,
        progress: b.startT || 0,
        dir: 1,
        x: b.x1 + dx * (b.startT || 0),
        y: b.y1 + dy * (b.startT || 0),
        vx: 0,
        vy: 0
      };
    });

    decorFlowers = template.decorFlowers.map((f, i) => ({
      ...f,
      phase: i * 1.3
    }));

    particles = [];
    floatingTexts = [];
    energyLeft = template.energyLimit;
    levelScore = 0;
    levelElapsed = 0;
    selectedEntity = null;
    hoveredEntity = null;
    activeToolMode = 'smart';
    pulseButtonMode = null;

    updateToolButtonsUI();
    updateHUD();
    gameCanvas.focus();
  }

  function getTutorialPrompt(step) {
    switch (step) {
      case 1:
        return 'Step 1: Use WASD or Arrow Keys to walk into the glowing "Move here!" circle.';
      case 2:
        return 'Step 2: Click the glowing North (+) Totem with your mouse to SELECT it.';
      case 3:
        return 'Step 3: Click the glowing "Borrow" button below (or click the North Totem again) to borrow North (+)!';
      case 4:
        return 'Step 4: Walk near the glowing Sunflower Seed and click it (or click "Transfer") to transfer the North (+) magnet!';
      case 5:
        return 'Step 5: Guide the Sunflower Seed into the glowing Sunflower Plot! Hold Q (Attract) or E (Repel) to steer, or let South (-) pull it in.';
      default:
        return currentLevel.instruction;
    }
  }

  function updateHUD() {
    if (!currentLevel) return;
    if (currentLevel.isTutorial || currentLevel.isPractice) {
      hudLevelBadge.textContent = currentLevel.difficulty;
    } else {
      hudLevelBadge.textContent = `LEVEL ${currentLevel.number} • ${currentLevel.difficulty}`;
    }
    hudLevelBadge.className = `hud-badge ${currentLevel.diffClass}`;
    hudLevelTitle.textContent = currentLevel.name;
    hudScore.textContent = String(levelScore);

    if (currentLevel.unlimitedEnergy) {
      hudEnergy.textContent = '∞';
      hudEnergyPill.classList.remove('low');
    } else {
      hudEnergy.textContent = String(energyLeft);
      hudEnergyPill.classList.toggle('low', energyLeft <= 3);
    }

    const plantedCount = plots.filter((p) => p.bloomed).length;
    hudProgress.textContent = `${plantedCount} / ${plots.length}`;

    if (player.wandPole === 'N') {
      hudWand.textContent = 'North (+)';
      hudWand.className = 'stat-value wand-north';
    } else if (player.wandPole === 'S') {
      hudWand.textContent = 'South (-)';
      hudWand.className = 'stat-value wand-south';
    } else {
      hudWand.textContent = 'Empty';
      hudWand.className = 'stat-value wand-empty';
    }

    if (currentLevel.isTutorial) {
      tutorialStepPill.classList.remove('hidden');
      tutorialStepPill.textContent = `STEP ${tutorialStep} / 5`;
      instructionText.textContent = getTutorialPrompt(tutorialStep);
    } else {
      tutorialStepPill.classList.add('hidden');
      if (!currentLevel.unlimitedEnergy && energyLeft === 0 && !player.wandPole) {
        instructionText.textContent =
          '0 Magnet Energy left! Guide any already-magnetized seeds with Q (Attract) / E (Repel), or click Restart to retry.';
      } else {
        instructionText.textContent = currentLevel.instruction;
      }
    }

    updateInspectorUI();
  }

  function resolveEntity(ref) {
    if (!ref) return null;
    if (ref.kind === 'pedestal') {
      const obj = pedestals.find((p) => p.id === ref.id);
      return obj ? { kind: 'pedestal', obj } : null;
    }
    if (ref.kind === 'seed') {
      const obj = seeds.find((s) => s.id === ref.id && !s.planted);
      return obj ? { kind: 'seed', obj } : null;
    }
    if (ref.kind === 'plot') {
      const obj = plots.find((p) => p.id === ref.id && p.bloomed && p.bloomPole);
      return obj ? { kind: 'plot', obj } : null;
    }
    return null;
  }

  function getEntityPole(resolved) {
    if (!resolved) return null;
    if (resolved.kind === 'plot') return resolved.obj.bloomPole;
    return resolved.obj.pole;
  }

  function getEntityLabel(resolved) {
    if (!resolved) return '';
    if (resolved.kind === 'pedestal') return resolved.obj.label || 'Magnet Totem';
    if (resolved.kind === 'seed') return `${window.SEED_TYPES[resolved.obj.type].name} Seed`;
    if (resolved.kind === 'plot') return `Bloomed ${window.SEED_TYPES[resolved.obj.type].name}`;
    return 'Object';
  }

  function isInReach(obj) {
    return Math.hypot(obj.x - player.x, obj.y - player.y) <= WAND_REACH;
  }

  function updateInspectorUI() {
    const resolved = resolveEntity(selectedEntity);
    if (!resolved) {
      selectedEntity = null;
      selectedInfoEl.textContent = 'None — Click any Seed or Totem';
      btnBorrow.disabled = true;
      btnTransfer.disabled = true;
      return;
    }

    const pole = getEntityPole(resolved);
    const poleStr = pole === 'N' ? 'North (+)' : pole === 'S' ? 'South (-)' : 'Neutral';
    const reachStr = isInReach(resolved.obj) ? 'In Reach' : 'Walk Closer';
    selectedInfoEl.textContent = `${getEntityLabel(resolved)} • ${poleStr} (${reachStr})`;

    const canBorrow = isInReach(resolved.obj) && !player.wandPole && Boolean(pole);
    const canTransfer =
      isInReach(resolved.obj) &&
      Boolean(player.wandPole) &&
      resolved.kind !== 'plot' &&
      !pole &&
      energyLeft > 0;

    btnBorrow.disabled = !canBorrow;
    btnTransfer.disabled = !canTransfer;
  }

  function updateToolButtonsUI() {
    btnModeSelect.classList.toggle('active', activeToolMode === 'smart');
    btnBorrow.classList.toggle('active', activeToolMode === 'borrow');
    btnTransfer.classList.toggle('active', activeToolMode === 'transfer');
    const activePulse = getActivePulseMode();
    btnAttract.classList.toggle('active', activePulse === 'attract');
    btnRepel.classList.toggle('active', activePulse === 'repel');

    const isTut = currentLevel && currentLevel.isTutorial;
    btnBorrow.classList.toggle('pulse-guide', Boolean(isTut && tutorialStep === 3 && !btnBorrow.disabled));
    btnTransfer.classList.toggle('pulse-guide', Boolean(isTut && tutorialStep === 4 && !btnTransfer.disabled));
    btnAttract.classList.toggle('pulse-guide', Boolean(isTut && tutorialStep === 5));
    btnRepel.classList.toggle('pulse-guide', Boolean(isTut && tutorialStep === 5));
  }

  function getActivePulseMode() {
    if (pulseButtonMode) return pulseButtonMode;
    if (keys['KeyQ']) return 'attract';
    if (keys['KeyE'] || pointer.rightDown) return 'repel';
    return null;
  }

  // Particle & Floating Text Helpers
  function spawnParticles(x, y, color, count = 14, speed = 130) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = speed * (0.4 + Math.random() * 0.7);
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        r: 3 + Math.random() * 3.5,
        color
      });
    }
  }

  function spawnText(x, y, text, color = '#ffffff') {
    floatingTexts.push({
      x,
      y,
      text,
      color,
      life: 1.05,
      maxLife: 1.05
    });
  }

  // Borrow & Transfer Operations
  function borrowFromEntity(resolved) {
    if (!resolved) return false;
    const pole = getEntityPole(resolved);
    if (!pole) {
      spawnText(resolved.obj.x, resolved.obj.y - 24, 'No charge!', '#fca5a5');
      window.gardenAudio.playError();
      return false;
    }
    if (!isInReach(resolved.obj)) {
      spawnText(resolved.obj.x, resolved.obj.y - 24, 'Walk closer!', '#fde047');
      window.gardenAudio.playError();
      return false;
    }
    if (player.wandPole) {
      spawnText(player.x, player.y - 30, 'Wand full! Transfer first', '#fde047');
      window.gardenAudio.playError();
      return false;
    }

    if (resolved.kind === 'plot') {
      resolved.obj.bloomPole = null;
    } else {
      resolved.obj.pole = null;
    }
    player.wandPole = pole;
    window.gardenAudio.playBorrow(pole);
    spawnParticles(
      resolved.obj.x,
      resolved.obj.y,
      pole === 'N' ? '#ef4444' : '#3b82f6',
      16,
      140
    );
    spawnText(
      player.x,
      player.y - 30,
      `Borrowed ${pole === 'N' ? 'North (+)' : 'South (-)'}`,
      pole === 'N' ? '#fecaca' : '#bfdbfe'
    );
    updateHUD();
    return true;
  }

  function transferToEntity(resolved) {
    if (!resolved) return false;
    if (!player.wandPole) {
      spawnText(player.x, player.y - 30, 'Wand is empty!', '#fde047');
      window.gardenAudio.playError();
      return false;
    }
    if (resolved.kind === 'plot') {
      spawnText(resolved.obj.x, resolved.obj.y - 28, 'Already bloomed!', '#fde047');
      window.gardenAudio.playError();
      return false;
    }
    if (!isInReach(resolved.obj)) {
      spawnText(resolved.obj.x, resolved.obj.y - 24, 'Walk closer!', '#fde047');
      window.gardenAudio.playError();
      return false;
    }
    if (resolved.obj.pole) {
      spawnText(resolved.obj.x, resolved.obj.y - 24, 'Already charged!', '#fca5a5');
      window.gardenAudio.playError();
      return false;
    }
    if (!currentLevel.unlimitedEnergy && energyLeft <= 0) {
      spawnText(player.x, player.y - 30, 'Out of Magnet Energy!', '#fca5a5');
      window.gardenAudio.playError();
      return false;
    }

    const pole = player.wandPole;
    resolved.obj.pole = pole;
    player.wandPole = null;
    if (!currentLevel.unlimitedEnergy) {
      energyLeft = Math.max(0, energyLeft - 1);
    }
    window.gardenAudio.playTransfer(pole);
    spawnParticles(
      resolved.obj.x,
      resolved.obj.y,
      pole === 'N' ? '#ef4444' : '#3b82f6',
      18,
      155
    );
    spawnText(
      resolved.obj.x,
      resolved.obj.y - 26,
      `Transferred ${pole === 'N' ? 'North (+)' : 'South (-)'}`,
      pole === 'N' ? '#fecaca' : '#bfdbfe'
    );
    updateHUD();
    return true;
  }

  function findObjectAt(x, y) {
    // Priority: unplanted seeds -> pedestals -> bloomed plots with borrowable pole
    for (const s of seeds) {
      if (!s.planted && Math.hypot(s.x - x, s.y - y) <= s.radius + 14) {
        return { kind: 'seed', id: s.id };
      }
    }
    for (const p of pedestals) {
      if (Math.hypot(p.x - x, p.y - y) <= p.radius + 12) {
        return { kind: 'pedestal', id: p.id };
      }
    }
    for (const pl of plots) {
      if (pl.bloomed && pl.bloomPole && Math.hypot(pl.x - x, pl.y - y) <= pl.radius + 8) {
        return { kind: 'plot', id: pl.id };
      }
    }
    return null;
  }

  function handleCanvasLeftClick(x, y) {
    if (screenState !== 'playing') return;
    window.gardenAudio.init();

    const ref = findObjectAt(x, y);
    if (!ref) {
      selectedEntity = null;
      updateInspectorUI();
      return;
    }

    selectedEntity = ref;
    const resolved = resolveEntity(ref);
    if (!resolved) return;

    // During Tutorial Step 2, clicking only selects the highlighted Totem so the beginner clearly learns Selection first
    if (currentLevel && currentLevel.isTutorial && tutorialStep === 2) {
      window.gardenAudio.playSelect();
      updateInspectorUI();
      checkTutorialProgress();
      return;
    }

    if (activeToolMode === 'borrow') {
      borrowFromEntity(resolved);
      activeToolMode = 'smart';
      updateToolButtonsUI();
      return;
    }

    if (activeToolMode === 'transfer') {
      transferToEntity(resolved);
      activeToolMode = 'smart';
      updateToolButtonsUI();
      return;
    }

    // Smart interaction mode
    const pole = getEntityPole(resolved);
    if (isInReach(resolved.obj)) {
      if (!player.wandPole && pole) {
        borrowFromEntity(resolved);
        return;
      }
      if (player.wandPole && !pole && resolved.kind !== 'plot') {
        transferToEntity(resolved);
        return;
      }
    }

    window.gardenAudio.playSelect();
    if (!isInReach(resolved.obj)) {
      spawnText(resolved.obj.x, resolved.obj.y - 26, 'Walk closer!', '#fde047');
    }
    updateInspectorUI();
  }

  function triggerSpaceAction() {
    if (screenState !== 'playing') return;
    let resolved = resolveEntity(selectedEntity);

    // If nothing selected, pick closest actionable object in reach
    if (!resolved) {
      let bestDist = Infinity;
      const candidates = [
        ...seeds.filter((s) => !s.planted).map((s) => ({ kind: 'seed', obj: s })),
        ...pedestals.map((p) => ({ kind: 'pedestal', obj: p })),
        ...plots.filter((pl) => pl.bloomed && pl.bloomPole).map((pl) => ({ kind: 'plot', obj: pl }))
      ];
      for (const c of candidates) {
        const d = Math.hypot(c.obj.x - player.x, c.obj.y - player.y);
        if (d <= WAND_REACH && d < bestDist) {
          const pole = getEntityPole(c);
          if ((!player.wandPole && pole) || (player.wandPole && !pole && c.kind !== 'plot')) {
            bestDist = d;
            resolved = c;
          }
        }
      }
      if (resolved) {
        selectedEntity = { kind: resolved.kind, id: resolved.obj.id };
      }
    }

    if (!resolved) return;
    const pole = getEntityPole(resolved);
    if (!player.wandPole && pole) {
      borrowFromEntity(resolved);
    } else if (player.wandPole && !pole && resolved.kind !== 'plot') {
      transferToEntity(resolved);
    } else {
      updateInspectorUI();
    }
  }

  // Collision Helpers
  function clampToArena(entity) {
    const r = entity.radius;
    if (entity.x - r < BORDER) {
      entity.x = BORDER + r;
      if (entity.vx < 0) entity.vx *= -0.5;
    } else if (entity.x + r > ARENA_W - BORDER) {
      entity.x = ARENA_W - BORDER - r;
      if (entity.vx > 0) entity.vx *= -0.5;
    }
    if (entity.y - r < BORDER) {
      entity.y = BORDER + r;
      if (entity.vy < 0) entity.vy *= -0.5;
    } else if (entity.y + r > ARENA_H - BORDER) {
      entity.y = ARENA_H - BORDER - r;
      if (entity.vy > 0) entity.vy *= -0.5;
    }
  }

  function resolveCircleRect(entity, rect, bounceFactor = 0) {
    const closestX = Math.max(rect.x, Math.min(entity.x, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(entity.y, rect.y + rect.h));
    const dx = entity.x - closestX;
    const dy = entity.y - closestY;
    const distSq = dx * dx + dy * dy;

    if (distSq >= entity.radius * entity.radius) return false;

    if (distSq > 0.0001) {
      const dist = Math.sqrt(distSq);
      const nx = dx / dist;
      const ny = dy / dist;
      const overlap = entity.radius - dist;
      entity.x += nx * overlap;
      entity.y += ny * overlap;

      const vn = entity.vx * nx + entity.vy * ny;
      if (vn < 0) {
        entity.vx -= (1 + bounceFactor) * vn * nx;
        entity.vy -= (1 + bounceFactor) * vn * ny;
      }
    } else {
      // Center is inside rect; push out along shallowest axis
      const leftPen = entity.x - rect.x;
      const rightPen = rect.x + rect.w - entity.x;
      const topPen = entity.y - rect.y;
      const bottomPen = rect.y + rect.h - entity.y;
      const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
      if (minPen === leftPen) entity.x = rect.x - entity.radius;
      else if (minPen === rightPen) entity.x = rect.x + rect.w + entity.radius;
      else if (minPen === topPen) entity.y = rect.y - entity.radius;
      else entity.y = rect.y + rect.h + entity.radius;
    }
    return true;
  }

  function resolveCircleCircleStatic(entity, staticObj, bounceFactor = 0.45) {
    const dx = entity.x - staticObj.x;
    const dy = entity.y - staticObj.y;
    const minDist = entity.radius + staticObj.radius;
    const distSq = dx * dx + dy * dy;
    if (distSq >= minDist * minDist || distSq < 0.0001) return false;

    const dist = Math.sqrt(distSq);
    const nx = dx / dist;
    const ny = dy / dist;
    const overlap = minDist - dist;
    entity.x += nx * overlap;
    entity.y += ny * overlap;

    const vn = entity.vx * nx + entity.vy * ny;
    if (vn < 0) {
      entity.vx -= (1 + bounceFactor) * vn * nx;
      entity.vy -= (1 + bounceFactor) * vn * ny;
    }
    return true;
  }

  // Main Physics & Simulation Step
  function updateSimulation(dt) {
    globalTime += dt;

    if (screenState !== 'playing') return;

    levelElapsed += dt;
    if (pulseSfxCooldown > 0) pulseSfxCooldown -= dt;
    if (bounceSfxCooldown > 0) bounceSfxCooldown -= dt;

    // 1. Player Movement (WASD / Arrow keys)
    let moveX = 0;
    let moveY = 0;
    if (keys['KeyW'] || keys['ArrowUp']) moveY -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) moveY += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) moveX -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) moveX += 1;

    if (moveX !== 0 || moveY !== 0) {
      const len = Math.hypot(moveX, moveY);
      moveX /= len;
      moveY /= len;
      player.vx = moveX * PLAYER_SPEED;
      player.vy = moveY * PLAYER_SPEED;
      player.facingX = moveX;
      player.facingY = moveY;
      player.walkPhase += dt * 11;
    } else {
      player.vx = 0;
      player.vy = 0;
    }

    player.x += player.vx * dt;
    player.y += player.vy * dt;
    clampToArena(player);

    for (const w of walls) {
      if (w.blockPlayer) {
        resolveCircleRect(player, w, 0);
      }
    }
    for (const p of pedestals) {
      resolveCircleCircleStatic(player, p, 0);
    }

    // 2. Moving Obstacles (Beetles / Rolling Logs)
    for (const b of blockers) {
      const prevX = b.x;
      const prevY = b.y;
      b.progress += (b.speed / b.dist) * b.dir * dt;
      if (b.progress >= 1) {
        b.progress = 1;
        b.dir = -1;
      } else if (b.progress <= 0) {
        b.progress = 0;
        b.dir = 1;
      }
      b.x = b.x1 + (b.x2 - b.x1) * b.progress;
      b.y = b.y1 + (b.y2 - b.y1) * b.progress;
      b.vx = (b.x - prevX) / dt;
      b.vy = (b.y - prevY) / dt;

      // Gently nudge player out of blocker path
      resolveCircleCircleStatic(player, b, 0);
    }

    // 3. Magnetic Forces on Seeds
    const activePulse = getActivePulseMode();
    player.pulseMode = activePulse;
    let pulsedAnySeed = false;

    for (const p of pedestals) {
      p.pulseAnim += dt * 3;
    }

    for (const s of seeds) {
      if (s.planted) {
        s.bloomAnim = Math.min(1, s.bloomAnim + dt * 2.5);
        continue;
      }

      if (s.wrongPlotTimer > 0) s.wrongPlotTimer -= dt;

      let fx = 0;
      let fy = 0;

      if (s.pole) {
        // Pedestal -> Seed magnetic interaction
        for (const p of pedestals) {
          if (!p.pole) continue;
          const dx = p.x - s.x;
          const dy = p.y - s.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 4 || dist > PEDESTAL_FIELD_RANGE) continue;

          // Opposite poles attract (+1), same poles repel (-1)
          const sign = p.pole !== s.pole ? 1 : -1;
          const falloff = Math.max(0.28, 1 - dist / PEDESTAL_FIELD_RANGE);
          const mag = 430 * falloff + 145;
          fx += (dx / dist) * mag * sign;
          fy += (dy / dist) * mag * sign;
        }

        // Player Wand Attract / Repel Pulse
        if (activePulse) {
          const dx = player.x - s.x;
          const dy = player.y - s.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 4 && dist <= WAND_PULSE_REACH) {
            if (activePulse === 'attract') {
              // Tractor-beam cushion near player so seeds lead smoothly and can rescue from pedestals
              if (dist > 34) {
                const strength = 740 * (1 - (dist / WAND_PULSE_REACH) * 0.3);
                fx += (dx / dist) * strength;
                fy += (dy / dist) * strength;
              }
            } else {
              // Strong close-range repulsion burst so player doesn't overtake pushed seeds
              const proximityBoost = dist < 56 ? 1300 : 720;
              const strength = proximityBoost * (1 - (dist / WAND_PULSE_REACH) * 0.28);
              fx -= (dx / dist) * strength;
              fy -= (dy / dist) * strength;
            }
            pulsedAnySeed = true;
          }
        }
      } else if (activePulse && pulseSfxCooldown <= 0) {
        const dist = Math.hypot(player.x - s.x, player.y - s.y);
        if (dist <= WAND_PULSE_REACH) {
          spawnText(s.x, s.y - 24, 'Neutral! Transfer N/S first', '#fde047');
          pulseSfxCooldown = 1.1;
        }
      }

      s.vx += fx * dt;
      s.vy += fy * dt;

      // Smooth garden turf damping
      const damping = Math.exp(-1.9 * dt);
      s.vx *= damping;
      s.vy *= damping;

      // Clamp max velocity
      const speed = Math.hypot(s.vx, s.vy);
      if (speed > 315) {
        s.vx = (s.vx / speed) * 315;
        s.vy = (s.vy / speed) * 315;
      }

      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.rotation += (s.vx + s.vy) * 0.015 * dt;

      // Collisions for seeds
      clampToArena(s);

      let bounced = false;
      for (const w of walls) {
        if (w.blockSeed && resolveCircleRect(s, w, 0.55)) {
          bounced = true;
        }
      }
      for (const p of pedestals) {
        if (resolveCircleCircleStatic(s, p, 0.5)) {
          bounced = true;
        }
      }
      for (const b of blockers) {
        const dx = s.x - b.x;
        const dy = s.y - b.y;
        const minDist = s.radius + b.radius;
        const distSq = dx * dx + dy * dy;
        if (distSq < minDist * minDist && distSq > 0.0001) {
          const dist = Math.sqrt(distSq);
          const nx = dx / dist;
          const ny = dy / dist;
          s.x += nx * (minDist - dist);
          s.y += ny * (minDist - dist);
          s.vx = nx * 210 + b.vx * 0.4;
          s.vy = ny * 210 + b.vy * 0.4;
          bounced = true;
          spawnParticles(s.x, s.y, '#fef08a', 8, 110);
        }
      }

      if (bounced && bounceSfxCooldown <= 0 && Math.hypot(s.vx, s.vy) > 45) {
        window.gardenAudio.playBounce();
        bounceSfxCooldown = 0.16;
      }
    }

    if (pulsedAnySeed && pulseSfxCooldown <= 0) {
      window.gardenAudio.playPulse(activePulse);
      pulseSfxCooldown = 0.22;
    }

    // Seed-vs-Seed elastic separation
    for (let i = 0; i < seeds.length; i++) {
      const a = seeds[i];
      if (a.planted) continue;
      for (let j = i + 1; j < seeds.length; j++) {
        const b = seeds[j];
        if (b.planted) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = a.radius + b.radius;
        const distSq = dx * dx + dy * dy;
        if (distSq < minDist * minDist && distSq > 0.0001) {
          const dist = Math.sqrt(distSq);
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = (minDist - dist) * 0.5;
          a.x -= nx * overlap;
          a.y -= ny * overlap;
          b.x += nx * overlap;
          b.y += ny * overlap;
        }
      }
    }

    // 4. Check Plot Planting / Blooming
    for (const s of seeds) {
      if (s.planted) continue;
      for (const pl of plots) {
        if (pl.bloomed) continue;
        const dist = Math.hypot(s.x - pl.x, s.y - pl.y);
        if (dist <= pl.radius - 2) {
          if (s.type === pl.type) {
            // Matching plot! Bloom!
            s.planted = true;
            s.vx = 0;
            s.vy = 0;
            s.x = pl.x;
            s.y = pl.y;
            pl.bloomed = true;
            pl.bloomAnim = 0.05;
            pl.bloomPole = s.pole;
            s.pole = null;

            levelScore += 250;
            window.gardenAudio.playBloom();
            const info = window.SEED_TYPES[pl.type];
            spawnParticles(pl.x, pl.y, info.petal, 24, 185);
            spawnParticles(pl.x, pl.y, '#fef08a', 12, 130);
            spawnText(pl.x, pl.y - 34, `${info.name} Bloomed! +250`, '#fef08a');

            if (selectedEntity && selectedEntity.kind === 'seed' && selectedEntity.id === s.id) {
              selectedEntity = pl.bloomPole ? { kind: 'plot', id: pl.id } : null;
            }
            updateHUD();
            checkLevelCompletion();
            break;
          } else if (s.wrongPlotTimer <= 0) {
            s.wrongPlotTimer = 1.6;
            spawnText(pl.x, pl.y - 32, 'Wrong Plot!', '#fda4af');
          }
        }
      }
    }

    // Smooth bloom animations
    for (const pl of plots) {
      if (pl.bloomed && pl.bloomAnim < 1) {
        pl.bloomAnim = Math.min(1, pl.bloomAnim + dt * 2.2);
      }
    }

    // 5. Update Particles & Floating Texts
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= Math.exp(-3 * dt);
      pt.vy *= Math.exp(-3 * dt);
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.y -= 28 * dt;
      ft.life -= dt;
      if (ft.life <= 0) floatingTexts.splice(i, 1);
    }

    if (currentLevel && currentLevel.isTutorial) {
      checkTutorialProgress();
    }
    updateInspectorUI();
    updateToolButtonsUI();
  }

  function advanceTutorialStep(nextStep, msg, x, y) {
    tutorialStep = nextStep;
    window.gardenAudio.playBloom();
    spawnParticles(x, y, '#fde047', 14, 120);
    spawnText(x, y - 34, msg, '#fef08a');
    updateHUD();
  }

  function checkTutorialProgress() {
    if (!currentLevel || !currentLevel.isTutorial) return;
    const p1 = pedestals[0];
    const s1 = seeds[0];
    const pl1 = plots[0];

    if (tutorialStep === 1 && currentLevel.moveTarget) {
      const mt = currentLevel.moveTarget;
      if (Math.hypot(player.x - mt.x, player.y - mt.y) <= mt.radius) {
        advanceTutorialStep(2, 'Nice walking!', mt.x, mt.y);
      }
    } else if (tutorialStep === 2) {
      if (selectedEntity && selectedEntity.kind === 'pedestal' && selectedEntity.id === 'p1') {
        advanceTutorialStep(3, 'Totem Selected!', p1.x, p1.y);
      }
    } else if (tutorialStep === 3) {
      if (player.wandPole === 'N') {
        advanceTutorialStep(4, 'Borrowed North (+)!', player.x, player.y);
      }
    } else if (tutorialStep === 4) {
      if (s1 && s1.pole === 'N') {
        advanceTutorialStep(5, 'Magnet Transferred!', s1.x, s1.y);
      } else if (!player.wandPole && p1 && p1.pole === 'N' && s1 && !s1.pole) {
        // Gentle recovery if beginner transferred North (+) back onto p1
        tutorialStep = 3;
        updateHUD();
      }
    } else if (tutorialStep === 5) {
      if (!pl1.bloomed && s1 && !s1.pole) {
        if (player.wandPole === 'N') {
          tutorialStep = 4;
          updateHUD();
        } else if (p1 && p1.pole === 'N') {
          tutorialStep = 3;
          updateHUD();
        }
      }
    }
  }

  function checkLevelCompletion() {
    if (!plots.every((p) => p.bloomed)) return;

    if (currentLevel.isTutorial || currentLevel.isPractice) {
      screenState = 'levelComplete';
      window.gardenAudio.playLevelWin();
      if (currentLevel.isTutorial) {
        saveState.tutorialDone = true;
        persistSave();
        syncMenuUI();
        trainingCompleteTitle.textContent = 'Tutorial Completed!';
        trainingCompleteText.textContent =
          'Awesome job! You mastered moving, selecting, borrowing, transferring, and guiding seeds. Try the free Practice Garden or jump straight into Level 1 (EASY)!';
      } else {
        trainingCompleteTitle.textContent = 'Practice Garden Complete!';
        trainingCompleteText.textContent =
          'Great practicing! Ready to test your skills in the three garden levels (EASY, MEDIUM, and HARD)?';
      }
      trainingCompleteModal.classList.remove('hidden');
      return;
    }

    const seedsPoints = plots.length * 250;
    const energyBonus = energyLeft * 50;
    const timeBonus = Math.max(0, 300 - Math.floor(levelElapsed) * 2);
    const total = seedsPoints + energyBonus + timeBonus;
    levelScore = total;
    updateHUD();

    saveState.completed[currentLevelIdx] = true;
    if (total > saveState.bestScores[currentLevelIdx]) {
      saveState.bestScores[currentLevelIdx] = total;
    }
    if (currentLevelIdx < 2 && saveState.unlockedMax < currentLevelIdx + 1) {
      saveState.unlockedMax = currentLevelIdx + 1;
    }
    persistSave();
    syncMenuUI();

    if (currentLevelIdx === 2) {
      // Completed all 3 levels -> GAME COMPLETED!
      screenState = 'gameComplete';
      window.gardenAudio.playGameWin();
      gcScore0.textContent = String(saveState.bestScores[0]);
      gcScore1.textContent = String(saveState.bestScores[1]);
      gcScore2.textContent = String(saveState.bestScores[2]);
      const grand = saveState.bestScores[0] + saveState.bestScores[1] + saveState.bestScores[2];
      gcTotalScore.textContent = String(grand);
      gameCompleteModal.classList.remove('hidden');
    } else {
      screenState = 'levelComplete';
      window.gardenAudio.playLevelWin();
      levelCompleteTitle.textContent = `Level ${currentLevel.number} Completed!`;
      levelCompleteSubtitle.textContent = `${currentLevel.name} is in full bloom!`;
      lcSeedsScore.textContent = `+${seedsPoints}`;
      lcEnergyBonus.textContent = `+${energyBonus}`;
      lcTimeBonus.textContent = `+${timeBonus}`;
      lcTotalScore.textContent = String(total);
      if (lcStars) {
        const used = currentLevel.energyLimit - energyLeft;
        const par = currentLevel.parTransfers || currentLevel.energyLimit;
        const starsCount = used <= par ? 3 : used <= par + 2 ? 2 : 1;
        lcStars.textContent = '★'.repeat(starsCount) + '☆'.repeat(3 - starsCount);
      }
      lcUnlockNote.textContent = `🔓 Level ${currentLevel.number + 1} (${window.LEVELS[currentLevel.number].difficulty}) Unlocked!`;
      levelCompleteModal.classList.remove('hidden');
    }
  }

  // ================= RENDERING =================
  function renderMenuBackground() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    menuCtx.clearRect(0, 0, w, h);

    // Subtle sunlit garden radial glow
    const grad = menuCtx.createRadialGradient(w * 0.5, h * 0.35, 30, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
    grad.addColorStop(0, 'rgba(110, 231, 183, 0.16)');
    grad.addColorStop(1, 'rgba(10, 32, 20, 0.0)');
    menuCtx.fillStyle = grad;
    menuCtx.fillRect(0, 0, w, h);

    for (const p of menuPetals) {
      p.y += p.speedY * 0.016;
      p.x += Math.sin(globalTime * 1.4 + p.phase) * 0.45 + p.speedX * 0.01;
      if (p.y > h + 20) p.y = -20;
      if (p.x > w + 20) p.x = -20;

      menuCtx.save();
      menuCtx.translate(p.x, p.y);
      menuCtx.rotate(globalTime + p.phase);
      menuCtx.fillStyle = p.color;
      menuCtx.globalAlpha = 0.55;
      menuCtx.beginPath();
      menuCtx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
      menuCtx.fill();
      menuCtx.restore();
    }
  }

  function renderArena() {
    if (!currentLevel) return;

    // 1. Lush Garden Turf Background
    const themeColors = {
      meadow: { base: '#74c353', tile: '#6ab84a', border: '#3e7c33' },
      terrace: { base: '#6cc067', tile: '#61b45d', border: '#336b43' },
      conservatory: { base: '#4ca674', tile: '#449869', border: '#255c44' }
    }[currentLevel.theme] || { base: '#74c353', tile: '#6ab84a', border: '#3e7c33' };

    ctx.fillStyle = themeColors.base;
    ctx.fillRect(0, 0, ARENA_W, ARENA_H);

    // Checkerboard grass patches
    const tileSize = 48;
    ctx.fillStyle = themeColors.tile;
    for (let gx = BORDER; gx < ARENA_W - BORDER; gx += tileSize) {
      for (let gy = BORDER; gy < ARENA_H - BORDER; gy += tileSize) {
        if (((gx / tileSize + gy / tileSize) | 0) % 2 === 0) {
          ctx.fillRect(gx, gy, Math.min(tileSize, ARENA_W - BORDER - gx), Math.min(tileSize, ARENA_H - BORDER - gy));
        }
      }
    }

    // Outer wooden/hedge garden border
    ctx.lineWidth = BORDER * 2;
    ctx.strokeStyle = themeColors.border;
    ctx.strokeRect(0, 0, ARENA_W, ARENA_H);

    ctx.lineWidth = 4;
    ctx.strokeStyle = '#9ce07b';
    ctx.strokeRect(BORDER, BORDER, ARENA_W - BORDER * 2, ARENA_H - BORDER * 2);

    // 2. Decorative Swaying Meadow Flowers
    for (const df of decorFlowers) {
      const sway = Math.sin(globalTime * 2.2 + df.phase) * 2.5;
      ctx.save();
      ctx.translate(df.x + sway, df.y);
      for (let i = 0; i < 5; i++) {
        ctx.save();
        ctx.rotate((Math.PI * 2 * i) / 5);
        ctx.fillStyle = df.color;
        ctx.beginPath();
        ctx.ellipse(0, -6, 3.2, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Patrol Tracks for Moving Blockers
    for (const b of blockers) {
      ctx.save();
      ctx.strokeStyle = 'rgba(72, 52, 28, 0.35)';
      ctx.lineWidth = 6;
      ctx.setLineDash([10, 10]);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(b.x1, b.y1);
      ctx.lineTo(b.x2, b.y2);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Pedestal Magnetic Aura Rings & Active Force Lines
    for (const p of pedestals) {
      if (!p.pole) continue;
      const isN = p.pole === 'N';
      const pulseR = 34 + Math.sin(p.pulseAnim) * 6;
      ctx.save();
      ctx.strokeStyle = isN ? 'rgba(239, 68, 68, 0.17)' : 'rgba(59, 130, 246, 0.17)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, PEDESTAL_FIELD_RANGE, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = isN ? 'rgba(239, 68, 68, 0.14)' : 'rgba(59, 130, 246, 0.14)';
      ctx.beginPath();
      ctx.arc(p.x, p.y, pulseR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Active Magnetic Force Lines between Pedestals & Seeds
    for (const s of seeds) {
      if (s.planted || !s.pole) continue;
      for (const p of pedestals) {
        if (!p.pole) continue;
        const dist = Math.hypot(p.x - s.x, p.y - s.y);
        if (dist > PEDESTAL_FIELD_RANGE) continue;
        const attract = p.pole !== s.pole;
        ctx.save();
        ctx.strokeStyle = attract ? 'rgba(16, 185, 129, 0.6)' : 'rgba(244, 63, 94, 0.55)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([7, 7]);
        ctx.lineDashOffset = (attract ? -1 : 1) * globalTime * 42;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 5. Garden Plots
    for (const pl of plots) {
      drawPlot(pl);
    }

    // 6. Walls (Hedges & Seed-Only Gates)
    for (const w of walls) {
      drawWall(w);
    }

    // 7. Pedestals
    for (const p of pedestals) {
      drawPedestal(p);
    }

    // 8. Moving Blockers
    for (const b of blockers) {
      drawBlocker(b);
    }

    // 9. Seeds
    for (const s of seeds) {
      if (!s.planted) {
        drawSeed(s);
      }
    }

    // 10. Player Gardener + Wand Reach Ring + Active Pulse Waves
    drawPlayer();

    // 10b. Interactive Tutorial Highlights, Arrows & Hint Labels
    if (currentLevel.isTutorial) {
      drawTutorialOverlay();
    }

    // 11. Particles & Floating Feedback Texts
    for (const pt of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (const ft of floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, ft.life / 0.45);
      ctx.font = '800 14px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(15, 35, 22, 0.85)';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    // 12. Hover Action Tooltip
    drawHoverTooltip();
  }

  function drawPlot(pl) {
    const info = window.SEED_TYPES[pl.type];
    ctx.save();
    ctx.translate(pl.x, pl.y);

    // Soil bed
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.arc(0, 0, pl.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = 4;
    ctx.strokeStyle = pl.bloomed ? info.petal : info.color;
    if (!pl.bloomed) ctx.setLineDash([8, 6]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Inner soil texture
    ctx.fillStyle = '#523218';
    ctx.beginPath();
    ctx.arc(0, 0, pl.radius - 7, 0, Math.PI * 2);
    ctx.fill();

    if (!pl.bloomed) {
      // Faint matching icon + label
      ctx.fillStyle = info.accent;
      ctx.globalAlpha = 0.78;
      ctx.font = '800 11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(info.name.toUpperCase(), 0, 4);
    } else {
      // Blooming animated flower!
      const scale = 0.2 + 0.8 * pl.bloomAnim;
      ctx.scale(scale, scale);

      // Leaves
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.ellipse(-15, 10, 10, 5, -0.5, 0, Math.PI * 2);
      ctx.ellipse(15, 10, 10, 5, 0.5, 0, Math.PI * 2);
      ctx.fill();

      const sway = Math.sin(globalTime * 2.5 + pl.x) * 0.08;
      ctx.rotate(sway);

      for (let i = 0; i < 8; i++) {
        ctx.save();
        ctx.rotate((Math.PI * 2 * i) / 8);
        ctx.fillStyle = info.petal;
        ctx.beginPath();
        ctx.ellipse(0, -14, 7, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = info.center;
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();

      // If bloomed flower still carries a borrowable pole, show glowing crystal badge
      if (pl.bloomPole) {
        ctx.rotate(-sway);
        drawPoleBadge(0, -24, pl.bloomPole, 10);
      }
    }

    // Selection highlight if selected
    if (selectedEntity && selectedEntity.kind === 'plot' && selectedEntity.id === pl.id) {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, pl.radius + 6, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawWall(w) {
    ctx.save();
    if (w.type === 'seedgate') {
      // Wooden arched Seed-Only Fence (gardener blocked, seeds roll under!)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
      ctx.fillRect(w.x + 3, w.y + 4, w.w, w.h);

      ctx.fillStyle = '#c88b4b';
      ctx.strokeStyle = '#7c4a1d';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(w.x, w.y, w.w, w.h, 6);
      ctx.fill();
      ctx.stroke();

      // Decorative picket stripes to show seeds pass underneath
      ctx.fillStyle = '#f3d2a2';
      if (w.w > w.h) {
        for (let px = w.x + 12; px < w.x + w.w - 10; px += 22) {
          ctx.fillRect(px, w.y + 4, 8, w.h - 8);
        }
      } else {
        for (let py = w.y + 12; py < w.y + w.h - 10; py += 22) {
          ctx.fillRect(w.x + 4, py, w.w - 8, 8);
        }
      }
    } else {
      // Solid lush Garden Hedge
      ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
      ctx.beginPath();
      ctx.roundRect(w.x + 4, w.y + 5, w.w, w.h, 12);
      ctx.fill();

      ctx.fillStyle = '#1f6e38';
      ctx.strokeStyle = '#124722';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(w.x, w.y, w.w, w.h, 12);
      ctx.fill();
      ctx.stroke();

      // Leaf highlights
      ctx.fillStyle = '#2d964d';
      ctx.beginPath();
      ctx.roundRect(w.x + 5, w.y + 5, Math.max(8, w.w - 10), Math.max(8, w.h - 14), 8);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPedestal(p) {
    const isSelected = selectedEntity && selectedEntity.kind === 'pedestal' && selectedEntity.id === p.id;
    const isHovered = hoveredEntity && hoveredEntity.kind === 'pedestal' && hoveredEntity.id === p.id;

    ctx.save();
    ctx.translate(p.x, p.y);

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.beginPath();
    ctx.arc(2, 4, p.radius, 0, Math.PI * 2);
    ctx.fill();

    // Stone Totem Base
    ctx.fillStyle = '#d6d3d1';
    ctx.strokeStyle = '#57534e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner Socket
    if (p.pole === 'N') {
      ctx.fillStyle = '#ef4444';
    } else if (p.pole === 'S') {
      ctx.fillStyle = '#3b82f6';
    } else {
      ctx.fillStyle = '#a8a29e';
    }
    ctx.beginPath();
    ctx.arc(0, 0, p.radius - 7, 0, Math.PI * 2);
    ctx.fill();

    // Pole Symbol
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 14px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(p.pole ? (p.pole === 'N' ? 'N+' : 'S-') : '○', 0, 1);

    if (isSelected || isHovered) {
      ctx.strokeStyle = isSelected ? '#fde047' : '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, p.radius + 5, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawSeed(s) {
    const info = window.SEED_TYPES[s.type];
    const isSelected = selectedEntity && selectedEntity.kind === 'seed' && selectedEntity.id === s.id;
    const isHovered = hoveredEntity && hoveredEntity.kind === 'seed' && hoveredEntity.id === s.id;

    ctx.save();
    ctx.translate(s.x, s.y);

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.beginPath();
    ctx.arc(2, 4, s.radius, 0, Math.PI * 2);
    ctx.fill();

    // Outer magnetic aura if magnetized
    if (s.pole) {
      ctx.strokeStyle = s.pole === 'N' ? 'rgba(239, 68, 68, 0.75)' : 'rgba(59, 130, 246, 0.75)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, s.radius + 4, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Seed Body
    ctx.save();
    ctx.rotate(s.rotation);
    ctx.fillStyle = info.color;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, s.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute seed stripe
    ctx.fillStyle = info.accent;
    ctx.beginPath();
    ctx.ellipse(0, 0, s.radius * 0.42, s.radius * 0.75, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (s.pole) {
      drawPoleBadge(0, -s.radius - 9, s.pole, 9);
    }

    if (isSelected || isHovered) {
      ctx.strokeStyle = isSelected ? '#fde047' : '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, s.radius + 7, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawPoleBadge(x, y, pole, r) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = pole === 'N' ? '#ef4444' : '#3b82f6';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = `900 ${Math.round(r * 1.1)}px "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pole === 'N' ? 'N' : 'S', 0, 1);
    ctx.restore();
  }

  function drawBlocker(b) {
    ctx.save();
    ctx.translate(b.x, b.y);

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.arc(2, 4, b.radius, 0, Math.PI * 2);
    ctx.fill();

    if (b.kind === 'log') {
      // Rolling Timber Blocker
      ctx.fillStyle = '#92400e';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, b.radius - 7, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Cartoon Armored Garden Beetle
      const angle = Math.atan2(b.y2 - b.y1, b.x2 - b.x1) + (b.dir < 0 ? Math.PI : 0);
      ctx.rotate(angle);

      // Legs wiggle
      const legWiggle = Math.sin(globalTime * 18) * 3;
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 3;
      for (const side of [-1, 1]) {
        for (const lx of [-8, 0, 8]) {
          ctx.beginPath();
          ctx.moveTo(lx, side * 12);
          ctx.lineTo(lx + legWiggle * side * 0.4, side * 22);
          ctx.stroke();
        }
      }

      // Shell
      ctx.fillStyle = '#be123c';
      ctx.strokeStyle = '#4c0519';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, b.radius, b.radius * 0.82, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Shell spots & center seam
      ctx.strokeStyle = '#4c0519';
      ctx.beginPath();
      ctx.moveTo(-b.radius + 4, 0);
      ctx.lineTo(b.radius - 6, 0);
      ctx.stroke();

      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.arc(-6, -7, 3.2, 0, Math.PI * 2);
      ctx.arc(-6, 7, 3.2, 0, Math.PI * 2);
      ctx.arc(4, -6, 2.8, 0, Math.PI * 2);
      ctx.arc(4, 6, 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Eyes
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(b.radius - 6, -5, 3, 0, Math.PI * 2);
      ctx.arc(b.radius - 6, 5, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawPlayer() {
    ctx.save();
    ctx.translate(player.x, player.y);

    // Wand reach indicator ring
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, WAND_REACH, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Active Attract / Repel wave rings
    if (player.pulseMode) {
      const isAttract = player.pulseMode === 'attract';
      const wavePhase = (globalTime * 2.4) % 1;
      const r = isAttract ? WAND_PULSE_REACH * (1 - wavePhase) : WAND_PULSE_REACH * wavePhase;
      ctx.strokeStyle = isAttract ? 'rgba(59, 130, 246, 0.55)' : 'rgba(244, 63, 94, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(24, r), 0, Math.PI * 2);
      ctx.stroke();
    }

    // Shadow
    const bob = Math.sin(player.walkPhase) * (player.vx || player.vy ? 2.5 : 0);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 16, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Gardener Body
    ctx.translate(0, -Math.abs(bob));
    ctx.fillStyle = '#059669';
    ctx.strokeStyle = '#064e3b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 2, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Straw Gardener Hat
    ctx.fillStyle = '#fcd34d';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -2, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hat ribbon & crown
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, -2, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(0, -2, 8, 0, Math.PI * 2);
    ctx.fill();

    // Magnet Wand extending in facing direction
    const angle = Math.atan2(player.facingY, player.facingX);
    ctx.save();
    ctx.rotate(angle);
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(10, 8);
    ctx.lineTo(24, 8);
    ctx.stroke();

    const tipColor =
      player.wandPole === 'N' ? '#ef4444' : player.wandPole === 'S' ? '#3b82f6' : '#e5e7eb';
    ctx.fillStyle = tipColor;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(26, 8, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (player.wandPole) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 9px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(player.wandPole, 26, 8.5);
    }
    ctx.restore();

    ctx.restore();
  }

  function drawTutorialBeacon(tx, ty, radius, label, color = '#fde047') {
    const pulse = 1 + Math.sin(globalTime * 5.2) * 0.14;
    const bounce = Math.sin(globalTime * 5.5) * 7;

    ctx.save();
    // Pulsing target ring
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.setLineDash([9, 6]);
    ctx.lineDashOffset = -globalTime * 28;
    ctx.beginPath();
    ctx.arc(tx, ty, radius * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Soft inner glow
    ctx.fillStyle = 'rgba(253, 224, 71, 0.16)';
    ctx.beginPath();
    ctx.arc(tx, ty, radius * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Bouncing arrow above target
    const arrowY = ty - radius - 22 + bounce;
    ctx.fillStyle = color;
    ctx.strokeStyle = '#143322';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(tx, arrowY + 14);
    ctx.lineTo(tx - 12, arrowY - 2);
    ctx.lineTo(tx - 5, arrowY - 2);
    ctx.lineTo(tx - 5, arrowY - 16);
    ctx.lineTo(tx + 5, arrowY - 16);
    ctx.lineTo(tx + 5, arrowY - 2);
    ctx.lineTo(tx + 12, arrowY - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Floating hint pill
    ctx.font = '800 13px "Segoe UI", sans-serif';
    const boxW = ctx.measureText(label).width + 20;
    const boxH = 26;
    const bx = Math.max(10, Math.min(ARENA_W - boxW - 10, tx - boxW / 2));
    const by = Math.max(8, arrowY - 46);

    ctx.fillStyle = 'rgba(20, 51, 34, 0.94)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 9);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, bx + boxW / 2, by + boxH / 2 + 0.5);
    ctx.restore();
  }

  function drawTutorialOverlay() {
    if (!currentLevel || !currentLevel.isTutorial) return;
    const mt = currentLevel.moveTarget;
    const p1 = pedestals[0];
    const s1 = seeds[0];
    const pl1 = plots[0];

    if (tutorialStep === 1 && mt) {
      drawTutorialBeacon(mt.x, mt.y, mt.radius, 'Move here! (WASD / Arrows)', '#4ade80');
    } else if (tutorialStep === 2 && p1) {
      drawTutorialBeacon(p1.x, p1.y, p1.radius + 10, 'Click this object to Select!', '#fde047');
    } else if (tutorialStep === 3 && p1) {
      const msg = isInReach(p1) ? 'Click Borrow (or click Totem)!' : 'Walk closer & Borrow N+!';
      drawTutorialBeacon(p1.x, p1.y, p1.radius + 10, msg, '#fb7185');
    } else if (tutorialStep === 4 && s1) {
      const msg = isInReach(s1) ? 'Transfer the magnet property here!' : 'Walk near Seed & click it!';
      drawTutorialBeacon(s1.x, s1.y, s1.radius + 12, msg, '#fde047');
    } else if (tutorialStep === 5 && pl1 && s1) {
      drawTutorialBeacon(pl1.x, pl1.y, pl1.radius + 8, 'Guide seed here! (Q / E or South -)', '#4ade80');
      if (!s1.planted) {
        ctx.save();
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.85)';
        ctx.lineWidth = 3.5;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = -globalTime * 48;
        ctx.beginPath();
        ctx.moveTo(s1.x, s1.y);
        ctx.lineTo(pl1.x, pl1.y);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function drawHoverTooltip() {
    if (!hoveredEntity || !pointer.inside) return;
    const resolved = resolveEntity(hoveredEntity);
    if (!resolved) return;

    const pole = getEntityPole(resolved);
    let actionLabel = 'Click: Select';
    if (!isInReach(resolved.obj)) {
      actionLabel = 'Walk Closer to Interact';
    } else if (!player.wandPole && pole) {
      actionLabel = `Click: Borrow ${pole === 'N' ? 'N+' : 'S-'}`;
    } else if (player.wandPole && !pole && resolved.kind !== 'plot') {
      actionLabel = `Click: Transfer ${player.wandPole === 'N' ? 'N+' : 'S-'}`;
    }

    const text = `${getEntityLabel(resolved)} • ${actionLabel}`;
    ctx.save();
    ctx.font = '700 12px "Segoe UI", sans-serif';
    const padX = 10;
    const boxW = ctx.measureText(text).width + padX * 2;
    const boxH = 26;
    const bx = Math.max(8, Math.min(ARENA_W - boxW - 8, resolved.obj.x - boxW / 2));
    const by = Math.max(8, resolved.obj.y - 54);

    ctx.fillStyle = 'rgba(20, 42, 28, 0.92)';
    ctx.strokeStyle = '#a7f3d0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + boxW / 2, by + boxH / 2 + 0.5);
    ctx.restore();
  }

  // Main Animation Loop
  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.033, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;

    if (screenState === 'menu') {
      globalTime += dt;
      renderMenuBackground();
    } else {
      updateSimulation(dt);
      renderArena();
    }

    requestAnimationFrame(loop);
  }

  // Coordinate Conversion Helper
  function getCanvasCoords(clientX, clientY) {
    const rect = gameCanvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * ARENA_W,
      y: ((clientY - rect.top) / rect.height) * ARENA_H
    };
  }

  // Event Listeners
  window.addEventListener('resize', resizeMenuCanvas);

  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;

    if (e.code === 'KeyM') {
      handleSoundToggle();
      return;
    }
    if (e.code === 'KeyH' && (screenState === 'menu' || screenState === 'playing' || screenState === 'paused')) {
      toggleHelpModal();
      return;
    }
    if (e.code === 'Escape' && !helpModal.classList.contains('hidden')) {
      closeHelpModal();
      return;
    }

    if (screenState !== 'playing' && screenState !== 'paused') return;

    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }

    if (e.code === 'Escape' || e.code === 'KeyP') {
      togglePause();
    } else if (e.code === 'KeyR' && screenState === 'playing') {
      startLevel(currentLevelIdx);
    } else if (e.code === 'Space' && screenState === 'playing') {
      triggerSpaceAction();
    } else if (e.code === 'KeyB' && screenState === 'playing') {
      activeToolMode = 'borrow';
      updateToolButtonsUI();
    } else if (e.code === 'KeyT' && screenState === 'playing') {
      activeToolMode = 'transfer';
      updateToolButtonsUI();
    } else if (e.code === 'Digit1' && screenState === 'playing') {
      activeToolMode = 'smart';
      updateToolButtonsUI();
    }
  });

  window.addEventListener('keyup', (e) => {
    keys[e.code] = false;
  });

  gameCanvas.addEventListener('mousemove', (e) => {
    const pos = getCanvasCoords(e.clientX, e.clientY);
    pointer.x = pos.x;
    pointer.y = pos.y;
    pointer.inside = true;
    if (screenState === 'playing') {
      hoveredEntity = findObjectAt(pos.x, pos.y);
      const resolved = resolveEntity(hoveredEntity);
      gameCanvas.style.cursor = resolved && isInReach(resolved.obj) ? 'pointer' : 'crosshair';
    }
  });

  gameCanvas.addEventListener('mouseleave', () => {
    pointer.inside = false;
    pointer.rightDown = false;
    hoveredEntity = null;
  });

  gameCanvas.addEventListener('mousedown', (e) => {
    const pos = getCanvasCoords(e.clientX, e.clientY);
    if (e.button === 0) {
      handleCanvasLeftClick(pos.x, pos.y);
    } else if (e.button === 2) {
      pointer.rightDown = true;
      window.gardenAudio.init();
    }
  });

  window.addEventListener('mouseup', (e) => {
    if (e.button === 2) {
      pointer.rightDown = false;
    }
  });

  gameCanvas.addEventListener('contextmenu', (e) => {
    e.preventDefault();
  });

  // UI Buttons
  playTutorialBtn.addEventListener('click', () => startLevel('tutorial'));
  tutorialCardBtn.addEventListener('click', () => startLevel('tutorial'));
  practiceCardBtn.addEventListener('click', () => startLevel('practice'));

  playBtn.addEventListener('click', () => {
    const targetIdx = Math.min(2, saveState.unlockedMax);
    startLevel(targetIdx);
  });

  levelBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      if (idx <= saveState.unlockedMax) {
        startLevel(idx);
      }
    });
  });

  function openHelpModal() {
    window.gardenAudio.playUiClick();
    if (screenState === 'playing') {
      screenState = 'paused';
      helpPausedGame = true;
    }
    helpModal.classList.remove('hidden');
  }

  function closeHelpModal() {
    window.gardenAudio.playUiClick();
    helpModal.classList.add('hidden');
    if (helpPausedGame && screenState === 'paused') {
      helpPausedGame = false;
      screenState = 'playing';
      gameCanvas.focus();
    }
  }

  function toggleHelpModal() {
    if (helpModal.classList.contains('hidden')) openHelpModal();
    else closeHelpModal();
  }

  menuHelpBtn.addEventListener('click', openHelpModal);
  hudHelpBtn.addEventListener('click', openHelpModal);
  closeHelpBtn.addEventListener('click', closeHelpModal);

  function handleSoundToggle() {
    window.gardenAudio.toggle();
    syncMenuUI();
  }

  menuSoundBtn.addEventListener('click', handleSoundToggle);
  hudSoundBtn.addEventListener('click', handleSoundToggle);

  resetProgressBtn.addEventListener('click', () => {
    saveState = {
      unlockedMax: 0,
      tutorialDone: false,
      bestScores: [0, 0, 0],
      completed: [false, false, false]
    };
    persistSave();
    syncMenuUI();
  });

  function togglePause() {
    if (!helpModal.classList.contains('hidden')) {
      closeHelpModal();
      return;
    }
    window.gardenAudio.playUiClick();
    if (screenState === 'playing') {
      screenState = 'paused';
      pauseModal.classList.remove('hidden');
    } else if (screenState === 'paused') {
      screenState = 'playing';
      pauseModal.classList.add('hidden');
      gameCanvas.focus();
    }
  }

  function returnToMenu() {
    hideAllModals();
    screenState = 'menu';
    syncMenuUI();
    showScreen('menu');
  }

  pauseBtn.addEventListener('click', togglePause);
  resumeBtn.addEventListener('click', togglePause);
  restartBtn.addEventListener('click', () => startLevel(currentLevelIdx));
  pauseRestartBtn.addEventListener('click', () => startLevel(currentLevelIdx));
  hudMenuBtn.addEventListener('click', returnToMenu);
  pauseMenuBtn.addEventListener('click', returnToMenu);

  nextLevelBtn.addEventListener('click', () => {
    const next = Math.min(2, currentLevelIdx + 1);
    startLevel(next);
  });
  lcReplayBtn.addEventListener('click', () => startLevel(currentLevelIdx));
  lcMenuBtn.addEventListener('click', returnToMenu);

  gcPlayAgainBtn.addEventListener('click', () => startLevel(0));
  gcMenuBtn.addEventListener('click', returnToMenu);

  tcPracticeBtn.addEventListener('click', () => startLevel('practice'));
  tcEasyBtn.addEventListener('click', () => startLevel(0));
  tcReplayBtn.addEventListener('click', () => startLevel(currentLevelIdx));
  tcMenuBtn.addEventListener('click', returnToMenu);

  // Bottom Tool Deck Actions
  btnModeSelect.addEventListener('click', () => {
    activeToolMode = 'smart';
    updateToolButtonsUI();
  });

  btnBorrow.addEventListener('click', () => {
    const resolved = resolveEntity(selectedEntity);
    if (resolved) {
      borrowFromEntity(resolved);
    } else {
      activeToolMode = 'borrow';
      updateToolButtonsUI();
    }
  });

  btnTransfer.addEventListener('click', () => {
    const resolved = resolveEntity(selectedEntity);
    if (resolved) {
      transferToEntity(resolved);
    } else {
      activeToolMode = 'transfer';
      updateToolButtonsUI();
    }
  });

  // Attract / Repel toggle buttons (plus Q / E / Right-Click hold)
  const bindTogglePulse = (btn, mode) => {
    btn.addEventListener('click', () => {
      window.gardenAudio.init();
      pulseButtonMode = pulseButtonMode === mode ? null : mode;
      updateToolButtonsUI();
    });
  };
  bindTogglePulse(btnAttract, 'attract');
  bindTogglePulse(btnRepel, 'repel');

  // Initialize
  resizeMenuCanvas();
  syncMenuUI();
  showScreen('menu');
  requestAnimationFrame(loop);
})();
