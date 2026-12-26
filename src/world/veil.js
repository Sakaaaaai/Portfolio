const near = 14; // px around the text that stay as faint as under it
const far = 90; // px from the text where the threads are at full strength

// How strong the threads may be in each part of the screen: faint behind text, full where there is none.
// boxes: [left, top, right, bottom, strength behind this text 0..1], in px of the screen (or page when scrollY is passed). Rows run from the bottom up, as WebGL has them.
export function veil(data, columns, rows, boxes, width, height, scrollY = 0) {
  data.fill(255);
  const w = width / columns;
  const h = height / rows;
  const within = (value, last) => Math.max(0, Math.min(last, value));
  for (let i = 0; i < boxes.length; i += 1) {
    const box = boxes[i];
    const top = box[1] - scrollY;
    const bottom = box[3] - scrollY;
    if (bottom < -far || top > height + far) continue;
    const left = box[0];
    const right = box[2];
    const behind = box[4];
    for (let row = within(Math.floor((top - far) / h), rows); row < within(Math.ceil((bottom + far) / h), rows); row += 1) {
      const y = (row + 0.5) * h;
      for (let column = within(Math.floor((left - far) / w), columns); column < within(Math.ceil((right + far) / w), columns); column += 1) {
        const x = (column + 0.5) * w;
        const away = Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom));
        const t = within((away - near) / (far - near), 1);
        const at = (rows - 1 - row) * columns + column;
        data[at] = Math.min(data[at], 255 * (behind + (1 - behind) * t * t * (3 - 2 * t)));
      }
    }
  }
}
