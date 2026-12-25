// Optional edge-flip / clamp helper for showDialog.
// To disable this behavior, remove this file and the applyEdgeFlip call in showDialog.js.

const OPPOSITE = {
  start: 'end',
  end: 'start',
  top: 'bottom',
  bottom: 'top',
  center: 'center',
};

const EDGE_MARGIN = 8;

function overflowAmount(position, size, viewport, margin) {
  return Math.max(0, margin - position)
    + Math.max(0, position + size - (viewport - margin));
}

function flipAxis(dialogPos, anchorPos) {
  return [OPPOSITE[dialogPos] ?? dialogPos, OPPOSITE[anchorPos] ?? anchorPos];
}

function offsetSign(dialogPos, anchorPos, map) {
  return (map[dialogPos] ?? 0.5) > (map[anchorPos] ?? 0.5) ? -1 : 1;
}

function clampToViewport(dialog, x, y) {
  const maxX = Math.max(EDGE_MARGIN, window.innerWidth - dialog.offsetWidth - EDGE_MARGIN);
  const maxY = Math.max(EDGE_MARGIN, window.innerHeight - dialog.offsetHeight - EDGE_MARGIN);
  return {
    x: Math.min(Math.max(x, EDGE_MARGIN), maxX),
    y: Math.min(Math.max(y, EDGE_MARGIN), maxY),
  };
}

export function applyEdgeFlip(dialog, dialogConfig, anchorConfig, { x, y, offX, offY, anchorRect, map }) {
  const anchorSelector = anchorConfig?.[0];

  // Body anchors use document coordinates, so viewport clamping would be wrong.
  if (anchorSelector === 'body') return { x, y };
  if (anchorSelector === 'viewport') return clampToViewport(dialog, x, y);

  // Element-anchored dialogs must stay attached to their anchor. Once the anchor
  // scrolls out of view, clamping would pin the dialog to the viewport edge instead
  // of letting it scroll away with the anchor.
  const anchorBottom = anchorRect.bottom ?? (anchorRect.top + anchorRect.height);
  const anchorRight = anchorRect.right ?? (anchorRect.left + anchorRect.width);
  const anchorInView = anchorBottom > 0 && anchorRect.top < window.innerHeight
    && anchorRight > 0 && anchorRect.left < window.innerWidth;
  if (!anchorInView) return { x, y };

  const posStr = dialogConfig?.[1] ?? 'start-center';
  const anchorPosStr = anchorConfig?.[1] ?? 'end-center';
  const [dPosX, dPosY] = posStr.split('-');
  const [aPosX, aPosY] = anchorPosStr.split('-');

  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const dialogWidth = dialog.offsetWidth;
  const dialogHeight = dialog.offsetHeight;

  let finalX = x;
  let finalY = y;

  const [flippedDX, flippedAX] = flipAxis(dPosX, aPosX);
  const flippedX = anchorRect.left + (anchorRect.width * map[flippedAX])
    - (dialogWidth * map[flippedDX]) + (offX * offsetSign(flippedDX, flippedAX, map));
  if (overflowAmount(flippedX, dialogWidth, viewportWidth, EDGE_MARGIN)
    < overflowAmount(finalX, dialogWidth, viewportWidth, EDGE_MARGIN)) {
    finalX = flippedX;
  }

  const [flippedDY, flippedAY] = flipAxis(dPosY, aPosY);
  const flippedY = anchorRect.top + (anchorRect.height * map[flippedAY])
    - (dialogHeight * map[flippedDY]) + (offY * offsetSign(flippedDY, flippedAY, map));
  if (overflowAmount(flippedY, dialogHeight, viewportHeight, EDGE_MARGIN)
    < overflowAmount(finalY, dialogHeight, viewportHeight, EDGE_MARGIN)) {
    finalY = flippedY;
  }

  return clampToViewport(dialog, finalX, finalY);
}
