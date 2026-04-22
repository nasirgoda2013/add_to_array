// =====================================================
//  Appending to an Array — Code Visualizer Engine
//  Solution: filter coordinates → append → place blocks
// =====================================================

// ---- Code definition (syntax-highlighted) ----

const CODE_LINES = [
  'let allCoordinates = world.allPossibleCoordinates',
  'var blockSet: [Coordinate] = []',
  '',
  'for coordinate in allCoordinates {',
  '    if coordinate.column > 5 || coordinate.row < 4 {',
  '        blockSet.append(coordinate)',
  '    }',
  '}',
  '',
  'for coordinate in blockSet {',
  '    for i in 1...6 {',
  '        world.place(Block(), at: coordinate)',
  '    }',
  '}',
];

// Grid: 8x8 (columns 0-7, rows 0-7) — standard Swift Playgrounds world
const COLS = 8, ROWS = 8;

// ---- Syntax highlighter ----

function hl(text) {
  let s = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Keywords
  s = s.replace(/\b(let|var|for|in|if)\b/g, '<span class="kw">$1</span>');

  // Types
  s = s.replace(/\b(Coordinate|Block)\b/g, '<span class="tp">$1</span>');

  // Type annotation
  s = s.replace(/\[Coordinate\]/g, '[<span class="tp">Coordinate</span>]');

  // Methods / properties
  s = s.replace(/\b(world\.place|world\.allPossibleCoordinates)\b/g, '<span class="mt">$1</span>');
  s = s.replace(/\b(append)\b(?=\()/g, '<span class="mt">$1</span>');

  // Property access
  s = s.replace(/\.(column|row)\b/g, '.<span class="pp">$1</span>');

  // Named params
  s = s.replace(/\b(at)\b(?=:)/g, '<span class="pp">$1</span>');

  // Numbers
  s = s.replace(/\b(\d+)\b/g, '<span class="nm">$1</span>');

  // Variables
  s = s.replace(/\b(allCoordinates|blockSet|coordinate|i)\b/g, (m) => `<span class="vr">${m}</span>`);

  // Operators
  s = s.replace(/(\|\||&gt;|&lt;)/g, '<span class="op">$1</span>');

  // Range
  s = s.replace(/\.\.\./g, '<span class="kw">...</span>');

  // Brackets
  s = s.replace(/([\[\]{}()])/g, '<span class="br">$1</span>');

  return s;
}

// ---- Generate execution steps ----
// Phase 1: iterate allCoordinates, check condition, append if true
// Phase 2: iterate blockSet, stack 6 blocks at each coordinate

function generateSteps() {
  const steps = [];

  // Build allCoordinates (row-major order, as Swift Playgrounds does)
  const allCoords = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      allCoords.push({ col: c, row: r });
    }
  }

  // Step: let allCoordinates = ...
  steps.push({
    line: 0,
    phase: 1,
    log: `<span class="le-s">INIT</span> <span class="le-a">let</span> allCoordinates = world.allPossibleCoordinates <span class="le-v">(${allCoords.length} coordinates)</span>`,
    vars: { allCoordinates: `[${allCoords.length} Coordinates]` },
    action: null,
  });

  // Step: var blockSet = []
  steps.push({
    line: 1,
    phase: 1,
    log: `<span class="le-s">INIT</span> <span class="le-a">var</span> blockSet = [] <span class="le-v">(empty array)</span>`,
    vars: { allCoordinates: `[${allCoords.length} Coordinates]`, blockSet: '[]' },
    action: null,
  });

  // Phase 1: Filter loop
  const blockSet = [];

  for (const coord of allCoords) {
    const { col, row } = coord;
    const passCol = col > 5;
    const passRow = row < 4;
    const pass = passCol || passRow;

    // for coordinate in allCoordinates
    steps.push({
      line: 3,
      phase: 1,
      log: `<span class="le-s">LOOP</span> coordinate = <span class="le-v">(col: ${col}, row: ${row})</span>`,
      vars: {
        allCoordinates: `[${allCoords.length} Coords]`,
        blockSet: `[${blockSet.length} items]`,
        coordinate: `(col: ${col}, row: ${row})`,
      },
      action: { type: 'check-start', col, row },
    });

    // if condition
    const condText = `col ${col} > 5 → ${passCol ? '<span class="le-ok">true</span>' : '<span class="le-no">false</span>'} || row ${row} < 4 → ${passRow ? '<span class="le-ok">true</span>' : '<span class="le-no">false</span>'} → ${pass ? '<span class="le-ok">TRUE</span>' : '<span class="le-no">FALSE</span>'}`;
    steps.push({
      line: 4,
      phase: 1,
      log: `<span class="le-s">IF</span> ${condText}`,
      vars: {
        allCoordinates: `[${allCoords.length} Coords]`,
        blockSet: `[${blockSet.length} items]`,
        coordinate: `(col: ${col}, row: ${row})`,
        'column > 5': String(passCol),
        'row < 4': String(passRow),
      },
      action: { type: 'check-condition', col, row, pass },
      showCondZones: true,
    });

    if (pass) {
      blockSet.push({ col, row });
      // append
      steps.push({
        line: 5,
        phase: 1,
        log: `<span class="le-s">APPEND</span> <span class="le-ok">✓</span> (col: ${col}, row: ${row}) added to blockSet <span class="le-v">[${blockSet.length} items]</span>`,
        vars: {
          allCoordinates: `[${allCoords.length} Coords]`,
          blockSet: `[${blockSet.length} items]`,
          coordinate: `(col: ${col}, row: ${row})`,
        },
        action: { type: 'accept', col, row },
        blockSetSnapshot: [...blockSet],
      });
    } else {
      steps.push({
        line: 6, // closing brace of if — skip
        phase: 1,
        log: `<span class="le-s">SKIP</span> <span class="le-no">✗</span> (col: ${col}, row: ${row}) does not match — skipped`,
        vars: {
          allCoordinates: `[${allCoords.length} Coords]`,
          blockSet: `[${blockSet.length} items]`,
          coordinate: `(col: ${col}, row: ${row})`,
        },
        action: { type: 'reject', col, row },
      });
    }
  }

  // End of phase 1 loop
  steps.push({
    line: 7,
    phase: 1,
    log: `<span class="le-s">DONE</span> Phase 1 complete — blockSet has <span class="le-ok">${blockSet.length} coordinates</span>`,
    vars: {
      blockSet: `[${blockSet.length} items]`,
    },
    action: { type: 'phase1-done' },
    blockSetSnapshot: [...blockSet],
  });

  // Phase 2: Place blocks
  for (let bi = 0; bi < blockSet.length; bi++) {
    const coord = blockSet[bi];

    // outer for
    steps.push({
      line: 9,
      phase: 2,
      log: `<span class="le-s">OUTER</span> coordinate = <span class="le-v">(col: ${coord.col}, row: ${coord.row})</span> — location ${bi + 1}/${blockSet.length}`,
      vars: {
        blockSet: `[${blockSet.length} items]`,
        coordinate: `(col: ${coord.col}, row: ${coord.row})`,
      },
      action: { type: 'place-start', col: coord.col, row: coord.row, index: bi },
    });

    for (let i = 1; i <= 6; i++) {
      // inner for
      steps.push({
        line: 10,
        phase: 2,
        log: `<span class="le-s">INNER</span> i = <span class="le-v">${i}</span>`,
        vars: {
          blockSet: `[${blockSet.length} items]`,
          coordinate: `(col: ${coord.col}, row: ${coord.row})`,
          i: String(i),
        },
        action: null,
      });

      // place block
      steps.push({
        line: 11,
        phase: 2,
        log: `<span class="le-s">PLACE</span> <span class="le-a">Block #${i}</span> at <span class="le-v">(col: ${coord.col}, row: ${coord.row})</span>`,
        vars: {
          blockSet: `[${blockSet.length} items]`,
          coordinate: `(col: ${coord.col}, row: ${coord.row})`,
          i: String(i),
        },
        action: { type: 'place-block', col: coord.col, row: coord.row, count: i },
      });
    }
  }

  // Done
  steps.push({
    line: 13,
    phase: 2,
    log: `<span class="le-s">DONE</span> All blocks placed — <span class="le-ok">${blockSet.length} locations × 6 blocks = ${blockSet.length * 6} total!</span>`,
    vars: { blockSet: `[${blockSet.length} items]` },
    action: { type: 'complete' },
  });

  return { steps, blockSetFinal: blockSet };
}

// ---- State ----

let steps = [];
let blockSetFinal = [];
let stepIdx = -1;
let playing = false;
let timer = null;

// Board: grid[row][col] = { status: 'none'|'accepted'|'rejected', blocks: 0 }
let grid = [];
// Current blockSet (for display)
let currentBlockSet = [];

// ---- DOM ----

const codeArea      = document.getElementById('codeArea');
const logScroll     = document.getElementById('logScroll');
const logEmpty      = document.getElementById('logEmpty');
const logCounter    = document.getElementById('logCounter');
const gridEl        = document.getElementById('grid');
const colNums       = document.getElementById('colNums');
const rowNums       = document.getElementById('rowNums');
const condOverlay   = document.getElementById('condOverlay');
const inspectorGrid = document.getElementById('inspectorGrid');
const arraySetBody  = document.getElementById('arraySetBody');
const arraySetCount = document.getElementById('arraySetCount');
const btnPlay       = document.getElementById('btnPlay');
const btnStep       = document.getElementById('btnStep');
const btnReset      = document.getElementById('btnReset');
const speedRange    = document.getElementById('speedRange');
const speedVal      = document.getElementById('speedVal');
const iconPlay      = document.getElementById('iconPlay');
const iconPause     = document.getElementById('iconPause');
const playLabel     = document.getElementById('playLabel');
const phase1El      = document.getElementById('phase1');
const phase2El      = document.getElementById('phase2');

// ---- Speed ----
function getDelay() {
  return [1200, 700, 400, 200, 80][parseInt(speedRange.value) - 1];
}
speedRange.addEventListener('input', () => {
  speedVal.textContent = speedRange.value + '×';
});

// ---- Render code ----
function renderCode() {
  codeArea.innerHTML = CODE_LINES.map((line, i) => {
    const content = line.trim() === '' ? '&nbsp;' : hl(line);
    return `<div class="cl" data-ln="${i}"><span class="cl-n">${i + 1}</span><span class="cl-c">${content}</span></div>`;
  }).join('');
}

function highlightLine(idx) {
  codeArea.querySelectorAll('.cl').forEach(el => el.classList.remove('active'));
  if (idx >= 0 && idx < CODE_LINES.length) {
    const el = codeArea.querySelector(`[data-ln="${idx}"]`);
    if (el) {
      el.classList.add('active');
      el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }
}

// ---- Board ----
function initGrid() {
  grid = [];
  for (let r = 0; r < ROWS; r++) {
    grid[r] = [];
    for (let c = 0; c < COLS; c++) {
      grid[r][c] = { status: 'none', blocks: 0 };
    }
  }
  currentBlockSet = [];
  renderGrid();
  renderArraySet();
  hideConditionZones();
}

function renderGrid() {
  colNums.innerHTML = '';
  for (let c = 0; c < COLS; c++) {
    colNums.innerHTML += `<div class="cn">${c}</div>`;
  }
  rowNums.innerHTML = '';
  for (let r = 0; r < ROWS; r++) {
    rowNums.innerHTML += `<div class="rn">${r}</div>`;
  }
  gridEl.style.gridTemplateColumns = `repeat(${COLS}, var(--cell))`;
  gridEl.style.gridTemplateRows    = `repeat(${ROWS}, var(--cell))`;
  gridEl.innerHTML = '';

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.r = r;
      cell.dataset.c = c;
      gridEl.appendChild(cell);
    }
  }

  // Build condition zone overlays
  buildConditionZones();
}

function getCellEl(col, row) {
  return gridEl.querySelector(`[data-r="${row}"][data-c="${col}"]`);
}

function clearCellStates() {
  gridEl.querySelectorAll('.cell').forEach(c => {
    c.classList.remove('checking', 'placing');
  });
}

function setCellChecking(col, row) {
  clearCellStates();
  const el = getCellEl(col, row);
  if (el) el.classList.add('checking');
}

function setCellAccepted(col, row) {
  const el = getCellEl(col, row);
  if (el) {
    el.classList.remove('checking');
    el.classList.add('accepted');
    // Add checkmark
    let mark = el.querySelector('.cell-mark');
    if (mark) mark.remove();
    mark = document.createElement('span');
    mark.className = 'cell-mark check';
    mark.textContent = '✓';
    el.appendChild(mark);
  }
}

function setCellRejected(col, row) {
  const el = getCellEl(col, row);
  if (el) {
    el.classList.remove('checking');
    el.classList.add('rejected');
    let mark = el.querySelector('.cell-mark');
    if (mark) mark.remove();
    mark = document.createElement('span');
    mark.className = 'cell-mark cross';
    mark.textContent = '✗';
    el.appendChild(mark);
  }
}

function setCellPlacing(col, row) {
  clearCellStates();
  const el = getCellEl(col, row);
  if (el) el.classList.add('placing');
}

function placeBlock(col, row, count) {
  const el = getCellEl(col, row);
  if (!el) return;
  grid[row][col].blocks = count;

  // Remove old stack
  el.querySelectorAll('.block-stack, .block-badge').forEach(x => x.remove());

  const stack = document.createElement('div');
  stack.className = 'block-stack';
  for (let i = 0; i < count; i++) {
    const layer = document.createElement('div');
    layer.className = 'block-layer';
    layer.style.animationDelay = `${i * 0.04}s`;
    stack.appendChild(layer);
  }
  el.appendChild(stack);

  const badge = document.createElement('div');
  badge.className = 'block-badge';
  badge.textContent = `×${count}`;
  el.appendChild(badge);
}

// ---- Condition zone overlays ----
function buildConditionZones() {
  condOverlay.innerHTML = '';
  const cellSize = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--cell'));

  // column > 5 → columns 6, 7
  const colZone = document.createElement('div');
  colZone.className = 'cond-zone col-zone';
  colZone.id = 'colZone';
  colZone.style.left   = `${6 * cellSize}px`;
  colZone.style.top    = '0';
  colZone.style.width  = `${2 * cellSize}px`;
  colZone.style.height = `${ROWS * cellSize}px`;
  const colLabel = document.createElement('div');
  colLabel.className = 'cond-label col-label';
  colLabel.textContent = 'column > 5';
  colZone.appendChild(colLabel);
  condOverlay.appendChild(colZone);

  // row < 4 → rows 0, 1, 2, 3
  const rowZone = document.createElement('div');
  rowZone.className = 'cond-zone row-zone';
  rowZone.id = 'rowZone';
  rowZone.style.left   = '0';
  rowZone.style.top    = '0';
  rowZone.style.width  = `${COLS * cellSize}px`;
  rowZone.style.height = `${4 * cellSize}px`;
  const rowLabel = document.createElement('div');
  rowLabel.className = 'cond-label row-label';
  rowLabel.textContent = 'row < 4';
  rowZone.appendChild(rowLabel);
  condOverlay.appendChild(rowZone);
}

function showConditionZones() {
  const cz = document.getElementById('colZone');
  const rz = document.getElementById('rowZone');
  if (cz) cz.classList.add('show');
  if (rz) rz.classList.add('show');
}

function hideConditionZones() {
  const cz = document.getElementById('colZone');
  const rz = document.getElementById('rowZone');
  if (cz) cz.classList.remove('show');
  if (rz) rz.classList.remove('show');
}

// ---- Log ----
let logCount = 0;

function clearLog() {
  logScroll.innerHTML = '<p class="log-empty" id="logEmpty">Press <kbd>Play</kbd> or <kbd>Step</kbd> to begin execution...</p>';
  logCount = 0;
  logCounter.textContent = '0 steps';
}

function addLog(html) {
  const empty = document.getElementById('logEmpty');
  if (empty) empty.remove();
  const entry = document.createElement('div');
  entry.className = 'le';
  entry.innerHTML = html;
  logScroll.appendChild(entry);
  logScroll.scrollTop = logScroll.scrollHeight;
  logCount++;
  logCounter.textContent = `${logCount} steps`;
}

// ---- Inspector ----
function clearInspector() {
  inspectorGrid.innerHTML = '<div class="insp-empty">No variables yet</div>';
}

function updateInspector(vars) {
  if (!vars || Object.keys(vars).length === 0) {
    clearInspector();
    return;
  }
  inspectorGrid.innerHTML = Object.entries(vars).map(([k, v]) =>
    `<div class="iv"><span class="iv-n">${k}</span><span class="iv-e">=</span><span class="iv-v">${v}</span></div>`
  ).join('');
}

// ---- ArraySet display ----
function renderArraySet() {
  if (currentBlockSet.length === 0) {
    arraySetBody.innerHTML = '<span class="arrayset-empty">Empty array — items will appear as they are appended</span>';
    arraySetCount.textContent = '0 items';
    return;
  }
  arraySetBody.innerHTML = currentBlockSet.map((c, i) =>
    `<span class="as-chip" id="asc-${i}">(${c.col},${c.row})</span>`
  ).join('');
  arraySetCount.textContent = `${currentBlockSet.length} items`;
}

function highlightArrayChip(index) {
  arraySetBody.querySelectorAll('.as-chip').forEach(ch => ch.classList.remove('placing'));
  const chip = document.getElementById(`asc-${index}`);
  if (chip) {
    chip.classList.add('placing');
    chip.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
}

// ---- Phase indicator ----
function setPhase(phase) {
  phase1El.classList.remove('active', 'done');
  phase2El.classList.remove('active', 'done');
  if (phase === 1) {
    phase1El.classList.add('active');
  } else if (phase === 2) {
    phase1El.classList.add('done');
    phase2El.classList.add('active');
  } else {
    phase1El.classList.add('done');
    phase2El.classList.add('done');
  }
}

// ---- Execute step ----
function executeStep() {
  if (stepIdx >= steps.length - 1) {
    stopPlay();
    return false;
  }
  stepIdx++;
  const step = steps[stepIdx];

  // Phase
  setPhase(step.phase);

  // Code highlight
  highlightLine(step.line);

  // Log
  addLog(step.log);

  // Inspector
  updateInspector(step.vars);

  // Condition zones
  if (step.showCondZones) {
    showConditionZones();
  } else if (step.phase === 2) {
    hideConditionZones();
  }

  // Action
  if (step.action) {
    const a = step.action;
    switch (a.type) {
      case 'check-start':
        setCellChecking(a.col, a.row);
        break;
      case 'check-condition':
        // keep checking state, the next step will resolve
        break;
      case 'accept':
        setCellAccepted(a.col, a.row);
        currentBlockSet.push({ col: a.col, row: a.row });
        renderArraySet();
        break;
      case 'reject':
        setCellRejected(a.col, a.row);
        break;
      case 'phase1-done':
        clearCellStates();
        hideConditionZones();
        break;
      case 'place-start':
        setCellPlacing(a.col, a.row);
        highlightArrayChip(a.index);
        break;
      case 'place-block':
        setCellPlacing(a.col, a.row);
        placeBlock(a.col, a.row, a.count);
        break;
      case 'complete':
        clearCellStates();
        break;
    }
  }

  // blockSet snapshot
  if (step.blockSetSnapshot) {
    currentBlockSet = [...step.blockSetSnapshot];
    renderArraySet();
  }

  updateBtns();
  return stepIdx < steps.length - 1;
}

// ---- Controls ----
function updateBtns() {
  const done = stepIdx >= steps.length - 1;
  btnPlay.disabled = done;
  btnStep.disabled = done;
  if (playing) {
    iconPlay.style.display = 'none';
    iconPause.style.display = '';
    playLabel.textContent = 'Pause';
  } else {
    iconPlay.style.display = '';
    iconPause.style.display = 'none';
    playLabel.textContent = 'Play';
  }
}

function startPlay() {
  if (stepIdx >= steps.length - 1) return;
  playing = true;
  updateBtns();
  tick();
}

function stopPlay() {
  playing = false;
  clearTimeout(timer);
  timer = null;
  updateBtns();
}

function tick() {
  if (!playing) return;
  const more = executeStep();
  if (more) {
    timer = setTimeout(tick, getDelay());
  } else {
    stopPlay();
  }
}

function reset() {
  stopPlay();
  const result = generateSteps();
  steps = result.steps;
  blockSetFinal = result.blockSetFinal;
  stepIdx = -1;
  currentBlockSet = [];
  renderCode();
  initGrid();
  clearLog();
  clearInspector();
  setPhase(1);
  updateBtns();
}

btnPlay.addEventListener('click', () => {
  playing ? stopPlay() : startPlay();
});

btnStep.addEventListener('click', () => {
  stopPlay();
  executeStep();
});

btnReset.addEventListener('click', reset);

// Keyboard
document.addEventListener('keydown', (e) => {
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    playing ? stopPlay() : startPlay();
  }
  if (e.key === 'ArrowRight' || e.key === 'n') {
    e.preventDefault();
    stopPlay();
    executeStep();
  }
  if (e.key === 'r' || e.key === 'R') {
    e.preventDefault();
    reset();
  }
});

// ---- Init ----
reset();
