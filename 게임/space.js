(function () {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;

  const scoreEl = document.getElementById("score");
  const livesEl = document.getElementById("lives");
  const overlay = document.getElementById("overlay");
  const titleEl = document.getElementById("title");
  const messageEl = document.getElementById("message");
  const startBtn = document.getElementById("start-btn");

  let player, bullets, enemies, particles, stars;
  let score, lives, running, lastTime, spawnTimer, enemySpeed, fireCooldown;

  const keys = {};

  function reset() {
    player = { x: W / 2, y: H - 70, w: 44, h: 44, speed: 340 };
    bullets = [];
    enemies = [];
    particles = [];
    stars = makeStars();
    score = 0;
    lives = 3;
    spawnTimer = 0;
    enemySpeed = 90;
    fireCooldown = 0;
    updateHud();
  }

  function makeStars() {
    const arr = [];
    for (let i = 0; i < 80; i++) {
      arr.push({
        x: Math.random() * W,
        y: Math.random() * H,
        z: Math.random() * 0.8 + 0.2,
        size: Math.random() * 1.6 + 0.4,
      });
    }
    return arr;
  }

  function updateHud() {
    scoreEl.textContent = score;
    livesEl.textContent = lives > 0 ? "♥".repeat(lives) : "—";
  }

  function startGame() {
    reset();
    overlay.classList.remove("show");
    running = true;
    lastTime = performance.now();
    requestAnimationFrame(loop);
  }

  function endGame() {
    running = false;
    titleEl.textContent = "게임 오버";
    messageEl.innerHTML = "점수: " + score + "<br>다시 도전해보세요!";
    startBtn.textContent = "다시 시작";
    overlay.classList.add("show");
  }

  function spawnEnemy() {
    const types = [
      { w: 40, h: 40, hp: 1, color: "#ff5252", score: 10, speed: 1 },
      { w: 56, h: 56, hp: 2, color: "#ab47bc", score: 25, speed: 0.7 },
    ];
    const t = types[Math.random() < 0.75 ? 0 : 1];
    enemies.push({
      x: 40 + Math.random() * (W - 80),
      y: -t.h,
      w: t.w,
      h: t.h,
      hp: t.hp,
      maxHp: t.hp,
      color: t.color,
      score: t.score,
      speedMul: t.speed,
      wobble: Math.random() * Math.PI * 2,
    });
  }

  function fire() {
    if (fireCooldown > 0) return;
    bullets.push({ x: player.x, y: player.y - 24, vy: -640, w: 4, h: 16 });
    fireCooldown = 0.18;
  }

  function explode(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = Math.random() * 180 + 40;
      particles.push({
        x, y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        life: 0.5 + Math.random() * 0.3,
        maxLife: 0.8,
        color,
        size: Math.random() * 3 + 1,
      });
    }
  }

  function hit(a, b) {
    return (
      Math.abs(a.x - b.x) < (a.w + b.w) / 2 &&
      Math.abs(a.y - b.y) < (a.h + b.h) / 2
    );
  }

  function update(dt) {
    fireCooldown -= dt;

    if (keys.left) player.x -= player.speed * dt;
    if (keys.right) player.x += player.speed * dt;
    player.x = Math.max(player.w / 2, Math.min(W - player.w / 2, player.x));

    if (keys.fire) fire();

    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.y += b.vy * dt;
      if (b.y < -20) bullets.splice(i, 1);
    }

    spawnTimer -= dt;
    enemySpeed += dt * 5;
    if (spawnTimer <= 0) {
      spawnEnemy();
      spawnTimer = Math.max(0.35, 1.0 - enemySpeed / 800);
    }

    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      e.y += enemySpeed * e.speedMul * dt;
      e.wobble += dt * 3;
      e.x += Math.sin(e.wobble) * 30 * dt;

      for (let j = bullets.length - 1; j >= 0; j--) {
        if (hit(bullets[j], e)) {
          bullets.splice(j, 1);
          e.hp--;
          explode(bullets[j].x, bullets[j].y, e.color, 6);
          if (e.hp <= 0) {
            score += e.score;
            explode(e.x, e.y, e.color, 20);
            enemies.splice(i, 1);
            updateHud();
            break;
          }
        }
      }

      if (e.y > H + 60) {
        enemies.splice(i, 1);
      } else if (hit(player, e)) {
        lives--;
        explode(e.x, e.y, e.color, 20);
        explode(player.x, player.y, "#00d4ff", 15);
        enemies.splice(i, 1);
        updateHud();
        if (lives <= 0) {
          endGame();
          return;
        }
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.95;
      p.vy *= 0.95;
      p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }

    for (const s of stars) {
      s.y += (40 + s.z * 120) * dt;
      if (s.y > H) {
        s.y = 0;
        s.x = Math.random() * W;
      }
    }
  }

  function drawShip(x, y, color, glow) {
    ctx.save();
    ctx.translate(x, y);
    if (glow) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.lineTo(18, 18);
    ctx.lineTo(6, 12);
    ctx.lineTo(-6, 12);
    ctx.lineTo(-18, 18);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath();
    ctx.arc(0, -4, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffeb3b";
    ctx.shadowColor = "#ff9800";
    ctx.shadowBlur = 8;
    ctx.fillRect(-4, 12, 8, 6);
    ctx.restore();
  }

  function drawEnemy(e) {
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.shadowColor = e.color;
    ctx.shadowBlur = 10;
    ctx.fillStyle = e.color;
    ctx.beginPath();
    ctx.moveTo(0, e.h / 2);
    ctx.lineTo(e.w / 2, -e.h / 4);
    ctx.lineTo(e.w / 3, -e.h / 2);
    ctx.lineTo(-e.w / 3, -e.h / 2);
    ctx.lineTo(-e.w / 2, -e.h / 4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#fff";
    ctx.shadowBlur = 0;
    ctx.fillRect(-6, -4, 4, 4);
    ctx.fillRect(2, -4, 4, 4);

    if (e.hp < e.maxHp) {
      const bw = e.w;
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      ctx.fillRect(-bw / 2, -e.h / 2 - 8, bw, 4);
      ctx.fillStyle = "#4caf50";
      ctx.fillRect(-bw / 2, -e.h / 2 - 8, bw * (e.hp / e.maxHp), 4);
    }
    ctx.restore();
  }

  function draw() {
    ctx.fillStyle = "#050510";
    ctx.fillRect(0, 0, W, H);

    for (const s of stars) {
      ctx.fillStyle = "rgba(255,255,255," + s.z + ")";
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }

    ctx.fillStyle = "#00d4ff";
    ctx.shadowColor = "#00d4ff";
    ctx.shadowBlur = 8;
    for (const b of bullets) {
      ctx.fillRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h);
    }
    ctx.shadowBlur = 0;

    for (const e of enemies) drawEnemy(e);

    drawShip(player.x, player.y, "#00d4ff", true);

    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    draw();
    if (running) requestAnimationFrame(loop);
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
      keys.left = true;
      e.preventDefault();
    } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
      keys.right = true;
      e.preventDefault();
    } else if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
      keys.fire = true;
      e.preventDefault();
      if (!running && (e.key === " " || e.key === "Enter")) startGame();
    } else if (e.key === "Enter") {
      if (!running) startGame();
    }
  });

  document.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
    else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
    else if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") keys.fire = false;
  });

  let touchActive = false;
  canvas.addEventListener("touchstart", (e) => {
    e.preventDefault();
    if (!running) { startGame(); return; }
    touchActive = true;
    keys.fire = true;
    handleTouch(e);
  }, { passive: false });
  canvas.addEventListener("touchmove", (e) => {
    e.preventDefault();
    if (touchActive) handleTouch(e);
  }, { passive: false });
  canvas.addEventListener("touchend", (e) => {
    e.preventDefault();
    touchActive = false;
    keys.fire = false;
    keys.left = false;
    keys.right = false;
  }, { passive: false });

  function handleTouch(e) {
    const t = e.touches[0];
    if (!t) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const tx = (t.clientX - rect.left) * scaleX;
    if (tx < player.x - 8) { keys.left = true; keys.right = false; }
    else if (tx > player.x + 8) { keys.right = true; keys.left = false; }
    else { keys.left = false; keys.right = false; }
  }

  startBtn.addEventListener("click", startGame);

  reset();
  draw();
})();
