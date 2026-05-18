import { ref, computed } from 'vue';
import { getTemplateDimensions } from '@/utils/ascii-components.js';

export const TOOLS = {
  SELECT: 'select',
  BOX: 'box',
  LINE: 'line',
  TEXT: 'text',
  ERASER: 'eraser',
  COMPONENT: 'component',
};

export const TOOL_META = [
  { id: TOOLS.SELECT, label: 'Select', shortcut: 'V', icon: '⊹' },
  { id: TOOLS.BOX, label: 'Box', shortcut: 'B', icon: '□' },
  { id: TOOLS.LINE, label: 'Line', shortcut: 'L', icon: '─' },
  { id: TOOLS.TEXT, label: 'Text', shortcut: 'T', icon: 'A' },
  { id: TOOLS.ERASER, label: 'Eraser', shortcut: 'E', icon: '⌫' },
  { id: TOOLS.COMPONENT, label: 'Component', shortcut: 'C', icon: '⧉' },
];

export function useDrawingTools (gridApi) {
  const activeTool = ref(TOOLS.BOX);
  const isDragging = ref(false);
  const dragStart = ref(null);
  const dragEnd = ref(null);
  const cursorPos = ref({ col: 0, row: 0 });
  const textCursor = ref(null);
  const selectedComponent = ref(null);
  const componentGhost = ref(null);

  // Preview state: temporary overlay shown while dragging (before committing)
  const previewCells = ref([]);

  // Selection state for the Select tool
  const selectedElement = ref(null);
  const selectionBox = ref(null); // { x, y, width, height } for rendering
  const isMoving = ref(false);
  const moveOffset = ref(null); // { col, row } offset from element origin to click point
  const movePreviewCells = ref([]);

  function clearSelection () {
    selectedElement.value = null;
    selectionBox.value = null;
    isMoving.value = false;
    moveOffset.value = null;
    movePreviewCells.value = [];
  }

  function setTool (tool) {
    activeTool.value = tool;
    textCursor.value = null;
    selectedComponent.value = null;
    componentGhost.value = null;
    previewCells.value = [];
    clearSelection();
  }

  function selectComponent (comp) {
    activeTool.value = TOOLS.COMPONENT;
    textCursor.value = null;
    selectedComponent.value = comp;
    componentGhost.value = null;
    previewCells.value = [];
    clearSelection();
  }

  function computeBoxPreview (x1, y1, x2, y2) {
    const cells = [];
    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    const minY = Math.min(y1, y2);
    const maxY = Math.max(y1, y2);

    if (maxX - minX < 1 || maxY - minY < 1) return cells;

    const c = gridApi.chars.value;

    cells.push({ col: minX, row: minY, char: c.topLeft });
    cells.push({ col: maxX, row: minY, char: c.topRight });
    cells.push({ col: minX, row: maxY, char: c.bottomLeft });
    cells.push({ col: maxX, row: maxY, char: c.bottomRight });

    for (let x = minX + 1; x < maxX; x++) {
      cells.push({ col: x, row: minY, char: c.horizontal });
      cells.push({ col: x, row: maxY, char: c.horizontal });
    }
    for (let y = minY + 1; y < maxY; y++) {
      cells.push({ col: minX, row: y, char: c.vertical });
      cells.push({ col: maxX, row: y, char: c.vertical });
    }

    return cells;
  }

  function computeLinePreview (x1, y1, x2, y2) {
    const cells = [];
    const c = gridApi.chars.value;
    const dx = Math.abs(x2 - x1);
    const dy = Math.abs(y2 - y1);

    if (dx >= dy) {
      const startX = Math.min(x1, x2);
      const endX = Math.max(x1, x2);
      for (let x = startX; x <= endX; x++) {
        cells.push({ col: x, row: y1, char: c.horizontal });
      }
    } else {
      const startY = Math.min(y1, y2);
      const endY = Math.max(y1, y2);
      for (let y = startY; y <= endY; y++) {
        cells.push({ col: x1, row: y, char: c.vertical });
      }
    }

    return cells;
  }

  function computeEraserPreview (x1, y1, x2, y2) {
    const cells = [];
    const minX = Math.min(x1, x2);
    const maxX = Math.max(x1, x2);
    const minY = Math.min(y1, y2);
    const maxY = Math.max(y1, y2);

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        cells.push({ col: x, row: y, char: ' ', eraser: true });
      }
    }
    return cells;
  }

  function computeMovePreview (el, newX, newY) {
    const cells = [];
    const snapshot = gridApi.captureRegion(el.x, el.y, el.width, el.height);
    for (let r = 0; r < snapshot.length; r++) {
      for (let c = 0; c < snapshot[r].length; c++) {
        const char = snapshot[r][c];
        if (char !== ' ') {
          cells.push({ col: newX + c, row: newY + r, char, move: true });
        }
      }
    }
    return cells;
  }

  // --- SELECT tool handlers ---

  function onSelectMouseDown (col, row) {
    const el = gridApi.findElementAt(col, row);
    if (el) {
      if (selectedElement.value && selectedElement.value.id === el.id) {
        // Already selected — start moving
        isMoving.value = true;
        moveOffset.value = { col: col - el.x, row: row - el.y };
      } else {
        // Select this element
        selectedElement.value = el;
        selectionBox.value = { x: el.x, y: el.y, width: el.width, height: el.height };
        // Start dragging immediately for move
        isMoving.value = true;
        moveOffset.value = { col: col - el.x, row: row - el.y };
      }
    } else {
      // Clicked empty space — deselect
      clearSelection();
    }
  }

  function onSelectMouseMove (col, row) {
    if (isMoving.value && selectedElement.value && moveOffset.value) {
      const newX = col - moveOffset.value.col;
      const newY = row - moveOffset.value.row;
      movePreviewCells.value = computeMovePreview(selectedElement.value, newX, newY);
      // Update selection box to follow cursor
      selectionBox.value = {
        x: newX,
        y: newY,
        width: selectedElement.value.width,
        height: selectedElement.value.height,
      };
    }
  }

  function onSelectMouseUp (col, row) {
    if (isMoving.value && selectedElement.value && moveOffset.value) {
      const newX = col - moveOffset.value.col;
      const newY = row - moveOffset.value.row;
      const el = selectedElement.value;

      // Only move if position actually changed
      if (newX !== el.x || newY !== el.y) {
        gridApi.moveElement(el.id, newX, newY);
      }

      // Update selection box to final position
      selectionBox.value = { x: el.x, y: el.y, width: el.width, height: el.height };
      isMoving.value = false;
      moveOffset.value = null;
      movePreviewCells.value = [];
    }
  }

  // --- Main event handlers ---

  function onMouseDown (col, row) {
    if (activeTool.value === TOOLS.SELECT) {
      onSelectMouseDown(col, row);
      return;
    }

    if (activeTool.value === TOOLS.TEXT) {
      textCursor.value = { col, row };
      return;
    }

    if (activeTool.value === TOOLS.COMPONENT && selectedComponent.value) {
      gridApi.saveUndoState();
      gridApi.stampTemplate(col, row, selectedComponent.value.template);
      // Track the placed component as an element
      const dims = getTemplateDimensions(selectedComponent.value.template);
      gridApi.addElement('component', col, row, dims.width, dims.height);
      return;
    }

    isDragging.value = true;
    dragStart.value = { col, row };
    dragEnd.value = { col, row };
    previewCells.value = [];
  }

  function onMouseMove (col, row) {
    cursorPos.value = { col, row };

    if (activeTool.value === TOOLS.SELECT) {
      onSelectMouseMove(col, row);
      return;
    }

    if (activeTool.value === TOOLS.COMPONENT && selectedComponent.value) {
      const lines = selectedComponent.value.template.split('\n');
      const ghost = [];
      for (let r = 0; r < lines.length; r++) {
        const chars = [...lines[r]];
        for (let c = 0; c < chars.length; c++) {
          if (chars[c] !== ' ') {
            ghost.push({ col: col + c, row: row + r, char: chars[c] });
          }
        }
      }
      componentGhost.value = ghost;
    }

    if (!isDragging.value || !dragStart.value) return;
    dragEnd.value = { col, row };

    const { col: x1, row: y1 } = dragStart.value;

    if (activeTool.value === TOOLS.BOX) {
      previewCells.value = computeBoxPreview(x1, y1, col, row);
    } else if (activeTool.value === TOOLS.LINE) {
      previewCells.value = computeLinePreview(x1, y1, col, row);
    } else if (activeTool.value === TOOLS.ERASER) {
      previewCells.value = computeEraserPreview(x1, y1, col, row);
    }
  }

  function onMouseUp (col, row) {
    if (activeTool.value === TOOLS.SELECT) {
      onSelectMouseUp(col, row);
      return;
    }

    if (!isDragging.value || !dragStart.value) return;

    const { col: x1, row: y1 } = dragStart.value;

    gridApi.saveUndoState();

    if (activeTool.value === TOOLS.BOX) {
      gridApi.drawBox(x1, y1, col, row);
      // Track the box as an element
      const minX = Math.min(x1, col);
      const maxX = Math.max(x1, col);
      const minY = Math.min(y1, row);
      const maxY = Math.max(y1, row);
      if (maxX - minX >= 1 && maxY - minY >= 1) {
        gridApi.addElement('box', minX, minY, maxX - minX + 1, maxY - minY + 1);
      }
    } else if (activeTool.value === TOOLS.LINE) {
      gridApi.drawLine(x1, y1, col, row);
      // Track the line as an element
      const dx = Math.abs(col - x1);
      const dy = Math.abs(row - y1);
      if (dx >= dy) {
        const startX = Math.min(x1, col);
        gridApi.addElement('line', startX, y1, Math.abs(col - x1) + 1, 1);
      } else {
        const startY = Math.min(y1, row);
        gridApi.addElement('line', x1, startY, 1, Math.abs(row - y1) + 1);
      }
    } else if (activeTool.value === TOOLS.ERASER) {
      gridApi.eraseArea(x1, y1, col, row);
    }

    isDragging.value = false;
    dragStart.value = null;
    dragEnd.value = null;
    previewCells.value = [];
  }

  function onKeyDown (event) {
    // Delete selected element
    if (activeTool.value === TOOLS.SELECT && selectedElement.value) {
      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        gridApi.deleteElement(selectedElement.value.id);
        clearSelection();
        return;
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        clearSelection();
        return;
      }
    }

    if (activeTool.value === TOOLS.TEXT && textCursor.value) {
      const { col, row } = textCursor.value;

      if (event.key === 'Backspace') {
        event.preventDefault();
        if (col > 0) {
          gridApi.saveUndoState();
          gridApi.setCell(col - 1, row, ' ');
          textCursor.value = { col: col - 1, row };
        }
      } else if (event.key === 'Enter') {
        event.preventDefault();
        textCursor.value = { col: 0, row: row + 1 };
      } else if (event.key === 'Escape') {
        textCursor.value = null;
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        textCursor.value = { col: Math.max(0, col - 1), row };
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        textCursor.value = { col: Math.min(gridApi.cols.value - 1, col + 1), row };
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        textCursor.value = { col, row: Math.max(0, row - 1) };
      } else if (event.key === 'ArrowDown') {
        event.preventDefault();
        textCursor.value = { col, row: Math.min(gridApi.rows.value - 1, row + 1) };
      } else if (event.key.length === 1) {
        event.preventDefault();
        gridApi.saveUndoState();
        gridApi.setCell(col, row, event.key);
        textCursor.value = { col: col + 1, row };
      }
      return;
    }

    // Global keyboard shortcuts (when not typing text)
    if (event.ctrlKey || event.metaKey) {
      if (event.key === 'z' && !event.shiftKey) {
        event.preventDefault();
        gridApi.undo();
        clearSelection();
      } else if ((event.key === 'z' && event.shiftKey) || event.key === 'y') {
        event.preventDefault();
        gridApi.redo();
        clearSelection();
      }
      return;
    }

    // Tool shortcuts
    const toolShortcuts = {
      v: TOOLS.SELECT,
      b: TOOLS.BOX,
      l: TOOLS.LINE,
      t: TOOLS.TEXT,
      e: TOOLS.ERASER,
      c: TOOLS.COMPONENT,
    };
    const tool = toolShortcuts[event.key.toLowerCase()];
    if (tool) {
      setTool(tool);
    }
  }

  const isTextMode = computed(() => activeTool.value === TOOLS.TEXT && textCursor.value !== null);

  return {
    activeTool,
    isDragging,
    dragStart,
    dragEnd,
    cursorPos,
    textCursor,
    selectedComponent,
    componentGhost,
    previewCells,
    selectedElement,
    selectionBox,
    movePreviewCells,
    isTextMode,
    setTool,
    selectComponent,
    onMouseDown,
    onMouseMove,
    onMouseUp,
    onKeyDown,
    TOOLS,
    TOOL_META,
  };
}
