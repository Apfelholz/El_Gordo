// Simple El Gordo lottery cage animation
const canvas = document.getElementById('myCanvas');
const ctx = canvas.getContext('2d');

// HiDPI scaling
function scaleCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
scaleCanvas();
window.addEventListener('resize', scaleCanvas);

// Ball model
function Ball(x, y, r, number) {
    this.x = x;
    this.y = y;
    this.vx = (Math.random() - 0.5) * 2;
    this.vy = (Math.random() - 0.5) * 2;
    this.r = r;
    this.number = number;
    this.highlight = false;
}

Ball.prototype.draw = function(ctx) {
    ctx.save();
    ctx.beginPath();
    ctx.fillStyle = this.highlight ? '#FFD700' : '#FFFFFF';
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#000';
    ctx.font = `${Math.max(4, this.r)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.number, this.x, this.y);
    ctx.restore();
};

// create balls inside the circular cage
const balls = [];
const drawnBalls = []; // balls that have been drawn and placed in the grid
// expose for UI hooks (lista en la página)
window.drawnBalls = drawnBalls;
const BALL_COUNT = 100;
function initBalls() {
    balls.length = 0;
    const w = canvas.width / (window.devicePixelRatio || 1);
    const h = canvas.height / (window.devicePixelRatio || 1);
    // left half is the cage
    const leftW = w * 0.5;
    const cx = leftW / 2;
    const cy = h / 2;
    const cageR = Math.min(leftW, h) / 2 - 10; // cage radius inside left half
    for (let i = 0; i < BALL_COUNT; i++) {
        const r = 5;
        // random position inside circle (uniform)
        const a = Math.random() * Math.PI * 2;
        const rad = Math.sqrt(Math.random()) * (cageR - r - 2);
        const x = cx + Math.cos(a) * rad;
        const y = cy + Math.sin(a) * rad;
        const b = new Ball(x, y, r, i + 1);
        // small random initial velocity
        b.vx = (Math.random() - 0.5) * 2;
        b.vy = (Math.random() - 0.5) * 2;
        balls.push(b);
    }
}
initBalls();

// physics
function update(dt) {
    const w = canvas.width / (window.devicePixelRatio || 1);
    const h = canvas.height / (window.devicePixelRatio || 1);
    // cage parameters (left half)
    const leftW = w * 0.5;
    const cx = leftW / 2;
    const cy = h / 2;
    const cageR = Math.min(leftW, h) / 2 - 10; // matches drawing radius

    for (const b of balls) {
        b.vy += 0.05; // gentle gravity
        b.x += b.vx * dt;
        b.y += b.vy * dt;

        // collision with circular cage: if outside, reflect along normal
        const dx = b.x - cx;
        const dy = b.y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy) || 0.0001;
        const allowed = cageR - b.r;
        if (dist > allowed) {
            // push back to surface
            const nx = dx / dist;
            const ny = dy / dist;
            b.x = cx + nx * allowed;
            b.y = cy + ny * allowed;
            // reflect velocity along normal (simple)
            const vDotN = b.vx * nx + b.vy * ny;
            b.vx -= 1.8 * vDotN * nx; // 1.8 to add some bounce
            b.vy -= 1.8 * vDotN * ny;
            // small restitution damping
            b.vx *= 0.95;
            b.vy *= 0.95;
        }

        // small friction
        b.vx *= 0.998;
        b.vy *= 0.998;
    }

    // handle ball-ball collisions (simple O(n^2))
    for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
            const a = balls[i];
            const b = balls[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist2 = dx * dx + dy * dy;
            const rSum = a.r + b.r;
            if (dist2 <= rSum * rSum) {
                const dist = Math.sqrt(dist2) || 0.0001;
                // minimum translation distance to separate balls
                const overlap = rSum - dist;
                const nx = dx / dist;
                const ny = dy / dist;
                // push each ball away proportionally to mass (assume equal mass)
                const pushX = nx * (overlap / 2);
                const pushY = ny * (overlap / 2);
                a.x -= pushX;
                a.y -= pushY;
                b.x += pushX;
                b.y += pushY;

                // relative velocity
                const rvx = b.vx - a.vx;
                const rvy = b.vy - a.vy;
                const relVelAlongNormal = rvx * nx + rvy * ny;
                if (relVelAlongNormal > 0) continue; // moving apart

                // simple impulse resolution
                const restitution = 0.9; // bounciness
                const jImpulse = -(1 + restitution) * relVelAlongNormal / 2; // /2 for equal mass
                const ix = jImpulse * nx;
                const iy = jImpulse * ny;
                a.vx -= ix;
                a.vy -= iy;
                b.vx += ix;
                b.vy += iy;
            }
        }
    }
}

let last = performance.now();
let animating = true;
function loop(ts) {
    const dt = Math.min(16, ts - last) / 16;
    last = ts;
    // logical canvas size (CSS pixels)
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.width / dpr;
    const h = canvas.height / dpr;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // cage parameters for drawing
    const leftW = w * 0.5;
    const cx = leftW / 2;
    const cy = h / 2;
    const cageR = Math.min(leftW, h) / 2 - 10;

    // draw cage on the left half
    ctx.save();
    ctx.beginPath();
    ctx.strokeStyle = '#8B4513';
    ctx.lineWidth = 4;
    ctx.arc(cx, cy, cageR + 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // draw grid on the right half (slots for numbers 1..BALL_COUNT)
    drawGrid(ctx, w, h);

    update(dt);
    for (const b of balls) b.draw(ctx);
    // draw already drawn balls in the grid
    for (const db of drawnBalls) db.draw(ctx);

    if (animating) requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// drawNumber triggers a picking animation and highlights the chosen ball
let pickAnimationRunning = false;
function drawNumber(target) {
    if (pickAnimationRunning) return;
    pickAnimationRunning = true;
    // reset
    for (const b of balls) { b.highlight = false; }

    // spin-up: add random velocities for a short burst
    for (const b of balls) {
        b.vx += (Math.random() - 0.5) * 20;
        b.vy += (Math.random() - 0.5) * 20 - 5;
    }

    const spinTime = 1200; // ms
    const settleTime = 1200;
    const total = spinTime + settleTime;
    const start = performance.now();

    function pickLoop(now) {
        const elapsed = now - start;
        // during spin, keep the physics lively
        if (elapsed < spinTime) {
            // force random nudges so balls keep moving
            for (const b of balls) {
                b.vx += (Math.random() - 0.5) * 0.6;
                b.vy += (Math.random() - 0.5) * 0.6;
            }
        } else if (elapsed < total) {
            // start slowing down
            const t = (elapsed - spinTime) / settleTime; // 0..1
            // apply damping
            for (const b of balls) {
                b.vx *= 0.95; b.vy *= 0.95;
            }
        }

        // end
        if (elapsed >= total) {
            // find ball with matching number (numbers are 1..BALL_COUNT)
            const chosen = balls.find(b => b.number == target) || balls[Math.floor(Math.random() * balls.length)];
            // highlight and pop it to the top center
            chosen.highlight = true;
            animateChosen(chosen, function() {
                // after animation completes, archive the chosen ball into drawnBalls and remove from balls
                if (drawnBalls.indexOf(chosen) === -1) drawnBalls.push(chosen);
                const idx = balls.indexOf(chosen);
                if (idx !== -1) balls.splice(idx, 1);
                pickAnimationRunning = false;
                const labelEl = document.getElementById('numberLabel');
                const bigEl = document.getElementById('numberLarge');
                if (labelEl) labelEl.textContent = 'Número extraído:';
                if (bigEl) bigEl.textContent = chosen.number;
            });
            return;
        }

        requestAnimationFrame(pickLoop);
    }
    requestAnimationFrame(pickLoop);
}

function animateChosen(ball, cb) {
    // Place the chosen ball immediately at its grid cell (no animation)
    const w = canvas.width / (window.devicePixelRatio || 1);
    const h = canvas.height / (window.devicePixelRatio || 1);
    const cell = gridCellPosition(ball.number, w, h);
    ball.x = cell.x;
    ball.y = cell.y;
    // keep radius as-is (or adjust if desired)
    ball.r = ball.r;
    if (cb) cb();
}

// draw the right-half grid for BALL_COUNT numbers
function drawGrid(ctx, w, h) {
    const rightX = w * 0.5;
    const gridW = w - rightX;
    const cols = 5; // columns in grid
    const rows = Math.ceil(BALL_COUNT / cols);
    const cellW = gridW / cols - 1;
    const cellH = h / rows - 1;

    ctx.save();
    ctx.translate(rightX, 0);
    ctx.strokeStyle = '#ccc';
    ctx.lineWidth = 1;
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#fdf4f4ff';
    const paddingX = 4;
    const paddingY = 4;
    ctx.textBaseline = 'top';

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const idx = r * cols + c;
            if (idx >= BALL_COUNT) break;
            const x = c * (cellW + 1) + paddingX;
            const y = r * (cellH + 1) + paddingY;
            ctx.fillText((idx + 1).toString() + ":", x, y);
        }
    }

    ctx.restore();
}

// return center position of a numbered cell (1-based) in canvas coordinates
function gridCellPosition(number, w, h) {
    const rightX = w * 0.5;
    const gridW = w - rightX;
    const cols = 5;
    const rows = Math.ceil(BALL_COUNT / cols);
    // match the drawGrid calculations (account for the 1px gap)
    const cellW = gridW / cols - 1;
    const cellH = h / rows - 1;
    const idx = number - 1;
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    // left/top of the cell in canvas coords (drawGrid uses these with a +1 gap)
    // include the same padding used when drawing the text so centers match
    const paddingX = 4;
    const paddingY = 4;
    const left = rightX + c * (cellW + 1) + paddingX;
    const top = r * (cellH + 1) + paddingY;
    // center of the cell (account for padding)
    const x = left + (cellW - paddingX * 2) / 2;
    const y = top + (cellH - paddingY * 2) / 2;
    return { x, y };
}

// UI helper
function getNumber() {
    if (balls.length === 0) {
        const labelEl = document.getElementById('numberLabel');
        const bigEl = document.getElementById('numberLarge');
        if (labelEl) labelEl.textContent = 'No quedan más bolas';
        if (bigEl) bigEl.textContent = '—';
        return;
    }
    // pick a random remaining ball
    const b = balls[Math.floor(Math.random() * balls.length)];
    const labelEl2 = document.getElementById('numberLabel');
    const bigEl2 = document.getElementById('numberLarge');
    if (labelEl2) labelEl2.textContent = 'Extrayendo...';
    if (bigEl2) bigEl2.textContent = '—';
    drawNumber(b.number);
}

// expose drawNumber globally
window.drawNumber = drawNumber;
window.getNumber = getNumber;
