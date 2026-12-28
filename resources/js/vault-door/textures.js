import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';

/* Seeded, so the hall looks the same on every visit and matches its poster. */
let seed = 7;
export const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const texture = (width, height, paint, repeatX = 1, repeatY = 1) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    paint(canvas.getContext('2d'), width, height);

    const result = new CanvasTexture(canvas);
    result.wrapS = result.wrapT = RepeatWrapping;
    result.repeat.set(repeatX, repeatY);
    result.anisotropy = 8;
    result.colorSpace = SRGBColorSpace;

    return result;
};

/** Masonry with chipped edges, grain and a few cracks. */
export const masonry = (rows, columns, brightness, repeatX, repeatY) => texture(1024, 1024, (g, w, h) => {
    const blockHeight = h / rows;
    const blockWidth = w / columns;

    g.fillStyle = '#10131c';
    g.fillRect(0, 0, w, h);

    for (let row = 0; row < rows; row++) {
        for (let column = -1; column < columns; column++) {
            const value = brightness + random() * 34;
            const offset = (row % 2) * blockWidth / 2;
            g.fillStyle = `rgb(${value * 0.86},${value * 0.95},${value * 1.2})`;
            g.beginPath();
            g.roundRect(column * blockWidth + offset + 3, row * blockHeight + 3, blockWidth - 6, blockHeight - 6, 7);
            g.fill();
            g.strokeStyle = 'rgba(255,255,255,.10)';
            g.lineWidth = 2;
            g.stroke();
        }
    }

    for (let i = 0; i < 9000; i++) {
        const alpha = random() * 0.16;
        const size = 1 + random() * 4;
        g.fillStyle = random() > 0.5 ? `rgba(255,255,255,${alpha * 0.6})` : `rgba(0,0,0,${alpha * 1.6})`;
        g.fillRect(random() * w, random() * h, size, size);
    }

    g.strokeStyle = 'rgba(0,0,0,.5)';
    for (let i = 0; i < 14; i++) {
        let x = random() * w;
        let y = random() * h;
        g.beginPath();
        g.moveTo(x, y);
        for (let j = 0; j < 6; j++) {
            g.lineTo(x += (random() - 0.5) * 50, y += random() * 30);
        }
        g.lineWidth = 1 + random() * 2;
        g.stroke();
    }
}, repeatX, repeatY);

/** Blue steel, brushed in circles around the centre of the door. */
export const brushedSteel = () => texture(1024, 1024, (g, w, h) => {
    const gradient = g.createRadialGradient(w / 2, h / 2, 30, w / 2, h / 2, w / 2);
    gradient.addColorStop(0, '#3a5580');
    gradient.addColorStop(0.55, '#1f3052');
    gradient.addColorStop(1, '#141f38');
    g.fillStyle = gradient;
    g.fillRect(0, 0, w, h);

    for (let i = 0; i < 2600; i++) {
        const angle = random() * Math.PI * 2;
        const radius = random() * w / 2;
        g.strokeStyle = `rgba(${random() > 0.5 ? '190,215,255' : '0,0,10'},${random() * 0.12})`;
        g.lineWidth = 1 + random();
        g.beginPath();
        g.arc(w / 2, h / 2, radius, angle, angle + 0.1 + random() * 0.5);
        g.stroke();
    }
});

/** Six shelves of book spines. */
export const bookshelves = () => texture(1024, 1024, (g, w, h) => {
    const spines = ['#2b3a5c', '#43331a', '#1c2a48', '#5b4a22', '#3b4256', '#22355a', '#6b5a34'];
    const shelfHeight = h / 6;

    g.fillStyle = '#090c16';
    g.fillRect(0, 0, w, h);

    for (let shelf = 1; shelf <= 6; shelf++) {
        const board = shelf * shelfHeight - 14;

        for (let x = 0; x < w;) {
            const width = 9 + random() * 20;
            const height = shelfHeight * (0.62 + random() * 0.22);
            g.fillStyle = spines[Math.floor(random() * spines.length)];
            g.fillRect(x, board - height, width - 2, height);
            if (random() > 0.4) {
                g.fillStyle = 'rgba(217,185,105,.6)';
                g.fillRect(x + 2, board - height * 0.8, width - 6, 2);
                g.fillRect(x + 2, board - height * 0.25, width - 6, 2);
            }
            x += width;
        }

        g.fillStyle = '#4a3a1c';
        g.fillRect(0, board, w, 12);
        g.fillStyle = 'rgba(255,220,140,.25)';
        g.fillRect(0, board, w, 2);
    }
}, 9, 5);

const cardBlank = (g, w, h, border, ground) => {
    g.fillStyle = border;
    g.beginPath();
    g.roundRect(0, 0, w, h, 16);
    g.fill();
    g.fillStyle = ground;
    g.beginPath();
    g.roundRect(12, 12, w - 24, h - 24, 8);
    g.fill();
};

/** An invented card face; no real card art is reproduced. */
export const cardFace = (sky) => texture(256, 356, (g, w, h) => {
    cardBlank(g, w, h, '#eae3d0', '#0c1526');

    const gradient = g.createLinearGradient(0, 40, 0, 190);
    gradient.addColorStop(0, sky);
    gradient.addColorStop(1, '#0a1226');
    g.fillStyle = gradient;
    g.fillRect(24, 46, w - 48, 140);

    g.fillStyle = '#eae3d0';
    g.fillRect(24, 20, w - 48, 20);
    g.fillRect(24, 196, w - 48, 16);
    g.fillRect(24, 220, w - 48, 108);

    g.fillStyle = '#8a8470';
    for (let i = 0; i < 6; i++) {
        g.fillRect(34, 232 + i * 15, w - 68 - (i % 3) * 30, 4);
    }

    g.fillStyle = '#d9b969';
    g.beginPath();
    [[40, 186], [90, 90], [130, 150], [165, 76], [216, 186]].forEach(([x, y]) => g.lineTo(x, y));
    g.fill();
});

/** The card back carries the seal. */
export const cardBack = () => texture(256, 356, (g, w, h) => {
    const x = w / 2;
    const y = h / 2;
    cardBlank(g, w, h, '#c9a44c', '#0e1a33');

    g.strokeStyle = '#c9a44c';
    [[80, 5], [68, 2]].forEach(([radius, width]) => {
        g.lineWidth = width;
        g.beginPath();
        g.arc(x, y, radius, 0, Math.PI * 2);
        g.stroke();
    });

    g.fillStyle = '#7cc4ff';
    g.beginPath();
    g.moveTo(x, y - 52);
    g.bezierCurveTo(x - 18, y - 20, x - 32, y - 6, x - 32, y + 12);
    g.arc(x, y + 12, 32, Math.PI, 0, true);
    g.bezierCurveTo(x + 32, y - 6, x + 18, y - 20, x, y - 52);
    g.fill();
});

/** Soft round glow for flames and dust. */
export const glow = () => texture(128, 128, (g) => {
    const gradient = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.25, 'rgba(255,255,255,.35)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gradient;
    g.fillRect(0, 0, 128, 128);
});

/** One soft-edged blade of the light shaft. */
export const lightShaft = () => texture(64, 256, (g, w, h) => {
    const gradient = g.createLinearGradient(0, 0, w, 0);
    gradient.addColorStop(0, 'rgba(124,196,255,0)');
    gradient.addColorStop(0.5, 'rgba(124,196,255,.55)');
    gradient.addColorStop(1, 'rgba(124,196,255,0)');
    g.fillStyle = gradient;
    g.fillRect(0, 0, w, h);
});
