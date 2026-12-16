/**
 * The pictures on the home cards. Each one is drawn flat on a 200×200 canvas in shades of grey
 * (brighter = denser characters, black = a hole), then given thickness as a cloud of points.
 */

type Pen = CanvasRenderingContext2D;

const BRIGHT = '#fff', MID = '#808080', DIM = '#4a4a4a', HOLE = '#000';

const box = (g: Pen, color: string, x: number, y: number, w: number, h: number, r = 0) => {
  g.fillStyle = color;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
};
const oval = (g: Pen, color: string, x: number, y: number, rx: number, ry = rx) => {
  g.fillStyle = color;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
};
const poly = (g: Pen, color: string, ...points: [number, number][]) => {
  g.fillStyle = color;
  g.beginPath();
  points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
  g.fill();
};

const SHAPES = {
  website(g: Pen) {
    box(g, BRIGHT, 14, 38, 172, 24, 7);
    box(g, MID, 14, 72, 44, 90);
    box(g, BRIGHT, 74, 76, 112, 40);
    box(g, MID, 74, 128, 50, 34);
    box(g, MID, 136, 128, 50, 34);
  },
  phone(g: Pen) {
    box(g, BRIGHT, 50, 10, 100, 180, 16);
    box(g, HOLE, 64, 32, 72, 128);
    box(g, BRIGHT, 74, 42, 52, 40);
    box(g, MID, 74, 94, 52, 20);
    box(g, MID, 74, 126, 52, 20);
  },
  shop(g: Pen) {
    box(g, MID, 34, 84, 132, 88);
    for (let i = 0; i < 6; i++) {
      const color = i % 2 ? DIM : BRIGHT;
      poly(g, color, [40 + i * 20, 34], [60 + i * 20, 34], [44 + i * 28, 82], [16 + i * 28, 82]);
      oval(g, color, 30 + i * 28, 82, 14);
    }
    box(g, HOLE, 50, 110, 50, 38);
    box(g, HOLE, 116, 110, 32, 62);
  },
  person(g: Pen) {
    oval(g, BRIGHT, 100, 62, 34, 40);
    g.fillStyle = MID;
    g.beginPath();
    g.moveTo(22, 184);
    g.bezierCurveTo(24, 126, 62, 114, 100, 114);
    g.bezierCurveTo(138, 114, 176, 126, 178, 184);
    g.fill();
  },
  bulb(g: Pen) {
    oval(g, BRIGHT, 100, 72, 60);
    poly(g, BRIGHT, [56, 108], [144, 108], [124, 142], [76, 142]);
    // Filament
    g.strokeStyle = HOLE;
    g.lineWidth = 12;
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(88, 142);
    g.lineTo(76, 78);
    g.lineTo(100, 96);
    g.lineTo(124, 78);
    g.lineTo(112, 142);
    g.stroke();
    box(g, MID, 74, 151, 52, 14, 4);
    box(g, MID, 82, 173, 36, 15, 6);
  },
  smile(g: Pen) {
    oval(g, BRIGHT, 100, 100, 80);
    oval(g, HOLE, 70, 76, 12, 19);
    oval(g, HOLE, 130, 76, 12, 19);
    g.strokeStyle = HOLE;
    g.lineWidth = 18;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(100, 96, 45, 0.3, Math.PI - 0.3);
    g.stroke();
  },
  bag(g: Pen) {
    g.strokeStyle = BRIGHT;
    g.lineWidth = 14;
    g.beginPath();
    g.moveTo(68, 76);
    g.lineTo(68, 52);
    g.arc(100, 52, 32, Math.PI, 0);
    g.lineTo(132, 76);
    g.stroke();
    poly(g, MID, [40, 68], [160, 68], [174, 186], [26, 186]);
    poly(g, BRIGHT, [40, 68], [160, 68], [163, 94], [37, 94]);
    oval(g, HOLE, 68, 82, 7);
    oval(g, HOLE, 132, 82, 7);
  },
  bolt(g: Pen) {
    poly(g, BRIGHT, [118, 10], [46, 108], [92, 108], [76, 190], [156, 82], [106, 82]);
  },
  gear(g: Pen) {
    g.fillStyle = BRIGHT;
    for (let i = 0; i < 8; i++) {
      g.save();
      g.translate(100, 100);
      g.rotate((i * Math.PI) / 4);
      g.fillRect(-15, -86, 30, 40);
      g.restore();
    }
    oval(g, BRIGHT, 100, 100, 62);
    oval(g, MID, 100, 100, 44);
    oval(g, HOLE, 100, 100, 25);
  },
  envelope(g: Pen) {
    box(g, MID, 14, 44, 172, 114, 6);
    g.strokeStyle = HOLE;
    g.lineWidth = 17;
    g.beginPath();
    g.moveTo(6, 50);
    g.lineTo(100, 120);
    g.lineTo(194, 50);
    g.stroke();
    poly(g, BRIGHT, [30, 44], [170, 44], [100, 98]);
  },
  chat(g: Pen) {
    box(g, BRIGHT, 16, 32, 168, 104, 26);
    poly(g, BRIGHT, [48, 126], [92, 126], [46, 174]);
    [56, 100, 144].forEach((x) => oval(g, HOLE, x, 84, 16));
  },
  plane(g: Pen) {
    poly(g, BRIGHT, [188, 18], [12, 88], [72, 114]);
    poly(g, MID, [188, 18], [84, 122], [134, 168]);
    poly(g, DIM, [188, 18], [72, 114], [74, 170], [92, 134]);
  },
};

export type ShapeName = keyof typeof SHAPES;

/** Every shape has the same number of points, so any one can turn into any other */
export const POINTS = 5200;
/** Numbers per point: x, y, z, normal x, normal y, normal z, brightness */
export const STRIDE = 7;

const SIZE = 200, STEP = 3, DEPTH = 10, BAND = 12;
const cache = new Map<ShapeName, Float32Array>();

/** Browser only: needs a canvas to draw on. Each shape is built once and reused. */
export function shapePoints(name: ShapeName): Float32Array {
  const cached = cache.get(name);
  if (cached) return cached;

  const out = new Float32Array(POINTS * STRIDE);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const g = canvas.getContext('2d', { willReadFrequently: true });
  if (!g) return out;
  g.fillStyle = HOLE;
  g.fillRect(0, 0, SIZE, SIZE);
  SHAPES[name](g);

  const pixels = g.getImageData(0, 0, SIZE, SIZE).data;
  const shade = (x: number, y: number) =>
    x < 0 || y < 0 || x >= SIZE || y >= SIZE ? 0 : pixels[(y * SIZE + x) * 4] / 255;

  const points: number[][] = [];
  for (let y = 1; y < SIZE; y += STEP) {
    for (let x = 1; x < SIZE; x += STEP) {
      const here = shade(x, y);
      if (here < 0.15) continue;
      const px = x - SIZE / 2, py = SIZE / 2 - y;
      points.push([px, py, DEPTH, 0, 0, 1, here], [px, py, -DEPTH, 0, 0, -1, here]);

      const l = shade(x - STEP, y), r = shade(x + STEP, y), u = shade(x, y - STEP), d = shade(x, y + STEP);
      if (Math.min(l, r, u, d) >= 0.15) continue;
      // On an edge: add the side wall, facing away from the shape and a little darker
      const nx = l - r, ny = d - u, length = Math.hypot(nx, ny) || 1;
      for (let z = 4 - DEPTH; z < DEPTH; z += 4) points.push([px, py, z, nx / length, ny / length, 0, here * 0.6]);
    }
  }

  // Sorted in bands from top to bottom, so each point moves to a nearby spot in the next shape and
  // the change looks like it flows
  points.sort((p, q) => Math.round(q[1] / BAND) - Math.round(p[1] / BAND) || p[0] - q[0] || p[2] - q[2]);
  for (let i = 0; i < POINTS; i++) out.set(points[Math.floor((i * points.length) / POINTS)], i * STRIDE);
  cache.set(name, out);
  return out;
}
