import { ref, computed } from 'vue';

const EMPTY_CHAR = ' ';

// Unicode box-drawing characters
export const BOX_CHARS = {
  topLeft: '┌',
  topRight: '┐',
  bottomLeft: '└',
  bottomRight: '┘',
  horizontal: '─',
  vertical: '│',
  teeDown: '┬',
  teeUp: '┴',
  teeRight: '├',
  teeLeft: '┤',
  cross: '┼',
};

// ASCII fallback characters
export const ASCII_CHARS = {
  topLeft: '+',
  topRight: '+',
  bottomLeft: '+',
  bottomRight: '+',
  horizontal: '-',
  vertical: '|',
  teeDown: '+',
  teeUp: '+',
  teeRight: '+',
  teeLeft: '+',
  cross: '+',
};

function createEmptyGrid (cols, rows) {
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => EMPTY_CHAR),
  );
}

export function useAsciiGrid (initialCols = 80, initialRows = 30) {
  const cols = ref(initialCols);
  const rows = ref(initialRows);
  const grid = ref(createEmptyGrid(initialCols, initialRows));
  const useUnicode = ref(true);
  const undoStack = ref([]);
  const redoStack = ref([]);
  const maxUndoSteps = 50;

  // Element tracking layer for select/move/delete
  const elements = ref([]);
  let nextElementId = 1;

  const chars = computed(() => (useUnicode.value ? BOX_CHARS : ASCII_CHARS));

  function cloneGrid (g) {
    return g.map(row => [...row]);
  }

  function cloneElements (els) {
    return els.map(el => ({ ...el }));
  }

  function saveUndoState () {
    undoStack.value.push({
      grid: cloneGrid(grid.value),
      elements: cloneElements(elements.value),
    });
    if (undoStack.value.length > maxUndoSteps) {
      undoStack.value.shift();
    }
    redoStack.value = [];
  }

  function undo () {
    if (undoStack.value.length === 0) return;
    redoStack.value.push({
      grid: cloneGrid(grid.value),
      elements: cloneElements(elements.value),
    });
    const state = undoStack.value.pop();
    grid.value = state.grid;
    elements.value = state.elements;
  }

  function redo () {
    if (redoStack.value.length === 0) return;
    undoStack.value.push({
      grid: cloneGrid(grid.value),
      elements: cloneElements(elements.value),
    });
    const state = redoStack.value.pop();
    grid.value = state.grid;
    elements.value = state.elements;
  }

  function getCell (col, row) {
    if (row >= 0 && row < rows.value && col >= 0 && col < cols.value) {
      return grid.value[row][col];
    }
    return EMPTY_CHAR;
  }

  function setCell (col, row, char) {
    if (row >= 0 && row < rows.value && col >= 0 && col < cols.value) {
      grid.value[row][col] = char;
    }
  }

  function drawBox (x1, y1, x2, y2) {
    const minX = Math.max(0, Math.min(x1, x2));
    const maxX = Math.min(cols.value - 1, Math.max(x1, x2));
    const minY = Math.max(0, Math.min(y1, y2));
    const maxY = Math.min(rows.value - 1, Math.max(y1, y2));

    if (maxX - minX < 1 || maxY - minY < 1) return;

    const c = chars.value;

    // Corners
    setCell(minX, minY, c.topLeft);
    setCell(maxX, minY, c.topRight);
    setCell(minX, maxY, c.bottomLeft);
    setCell(maxX, maxY, c.bottomRight);

    // Top and bottom edges
    for (let x = minX + 1; x < maxX; x++) {
      setCell(x, minY, c.horizontal);
      setCell(x, maxY, c.horizontal);
    }

    // Left and right edges
    for (let y = minY + 1; y < maxY; y++) {
      setCell(minX, y, c.vertical);
      setCell(maxX, y, c.vertical);
    }
  }

  function drawLine (x1, y1, x2, y2) {
    const c = chars.value;
    const dx = Math.abs(x2 - x1);
    const dy = Math.abs(y2 - y1);

    // Snap to horizontal or vertical
    if (dx >= dy) {
      // Horizontal line
      const startX = Math.max(0, Math.min(x1, x2));
      const endX = Math.min(cols.value - 1, Math.max(x1, x2));
      const y = y1;
      if (y >= 0 && y < rows.value) {
        for (let x = startX; x <= endX; x++) {
          setCell(x, y, c.horizontal);
        }
      }
    } else {
      // Vertical line
      const startY = Math.max(0, Math.min(y1, y2));
      const endY = Math.min(rows.value - 1, Math.max(y1, y2));
      const x = x1;
      if (x >= 0 && x < cols.value) {
        for (let y = startY; y <= endY; y++) {
          setCell(x, y, c.vertical);
        }
      }
    }
  }

  function placeText (x, y, text) {
    for (let i = 0; i < text.length; i++) {
      setCell(x + i, y, text[i]);
    }
  }

  function stampTemplate (x, y, template) {
    const lines = template.split('\n');
    for (let row = 0; row < lines.length; row++) {
      for (let col = 0; col < lines[row].length; col++) {
        const char = lines[row][col];
        if (char !== undefined) {
          setCell(x + col, y + row, char);
        }
      }
    }
  }

  function eraseArea (x1, y1, x2, y2) {
    const minX = Math.max(0, Math.min(x1, x2));
    const maxX = Math.min(cols.value - 1, Math.max(x1, x2));
    const minY = Math.max(0, Math.min(y1, y2));
    const maxY = Math.min(rows.value - 1, Math.max(y1, y2));

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        setCell(x, y, EMPTY_CHAR);
      }
    }
  }

  function addElement (type, x, y, width, height) {
    const id = nextElementId++;
    elements.value.push({ id, type, x, y, width, height });
    return id;
  }

  function findElementAt (col, row) {
    // Search in reverse so the most recently placed element wins
    for (let i = elements.value.length - 1; i >= 0; i--) {
      const el = elements.value[i];
      if (col >= el.x && col < el.x + el.width && row >= el.y && row < el.y + el.height) {
        return el;
      }
    }
    return null;
  }

  function captureRegion (x, y, w, h) {
    const snapshot = [];
    for (let r = 0; r < h; r++) {
      const row = [];
      for (let c = 0; c < w; c++) {
        row.push(getCell(x + c, y + r));
      }
      snapshot.push(row);
    }
    return snapshot;
  }

  function pasteRegion (x, y, snapshot) {
    for (let r = 0; r < snapshot.length; r++) {
      for (let c = 0; c < snapshot[r].length; c++) {
        setCell(x + c, y + r, snapshot[r][c]);
      }
    }
  }

  function moveElement (id, newX, newY) {
    const el = elements.value.find(e => e.id === id);
    if (!el) return;

    saveUndoState();

    // Capture current chars at element position
    const snapshot = captureRegion(el.x, el.y, el.width, el.height);

    // Erase old position
    eraseArea(el.x, el.y, el.x + el.width - 1, el.y + el.height - 1);

    // Paste at new position
    pasteRegion(newX, newY, snapshot);

    // Update element metadata
    el.x = newX;
    el.y = newY;
  }

  function deleteElement (id) {
    const idx = elements.value.findIndex(e => e.id === id);
    if (idx === -1) return;

    saveUndoState();

    const el = elements.value[idx];
    eraseArea(el.x, el.y, el.x + el.width - 1, el.y + el.height - 1);
    elements.value.splice(idx, 1);
  }

  function clearGrid () {
    saveUndoState();
    grid.value = createEmptyGrid(cols.value, rows.value);
    elements.value = [];
  }

  function resizeGrid (newCols, newRows) {
    saveUndoState();
    const newGrid = createEmptyGrid(newCols, newRows);
    const copyRows = Math.min(rows.value, newRows);
    const copyCols = Math.min(cols.value, newCols);
    for (let y = 0; y < copyRows; y++) {
      for (let x = 0; x < copyCols; x++) {
        newGrid[y][x] = grid.value[y][x];
      }
    }
    grid.value = newGrid;
    cols.value = newCols;
    rows.value = newRows;
  }

  const outputText = computed(() => {
    return grid.value
      .map(row => row.join('').trimEnd())
      .join('\n')
      .trimEnd();
  });

  const trimmedOutput = computed(() => {
    const lines = grid.value.map(row => row.join(''));

    // Find bounds of non-empty content
    let minRow = lines.length;
    let maxRow = -1;
    let minCol = cols.value;
    let maxCol = -1;

    for (let y = 0; y < lines.length; y++) {
      for (let x = 0; x < lines[y].length; x++) {
        if (lines[y][x] !== EMPTY_CHAR) {
          minRow = Math.min(minRow, y);
          maxRow = Math.max(maxRow, y);
          minCol = Math.min(minCol, x);
          maxCol = Math.max(maxCol, x);
        }
      }
    }

    if (maxRow === -1) return '';

    return lines
      .slice(minRow, maxRow + 1)
      .map(line => line.substring(minCol, maxCol + 1).trimEnd())
      .join('\n');
  });

  const canUndo = computed(() => undoStack.value.length > 0);
  const canRedo = computed(() => redoStack.value.length > 0);

  return {
    grid,
    cols,
    rows,
    useUnicode,
    chars,
    elements,
    getCell,
    setCell,
    drawBox,
    drawLine,
    placeText,
    stampTemplate,
    eraseArea,
    addElement,
    findElementAt,
    captureRegion,
    moveElement,
    deleteElement,
    clearGrid,
    resizeGrid,
    saveUndoState,
    undo,
    redo,
    canUndo,
    canRedo,
    outputText,
    trimmedOutput,
  };
}
