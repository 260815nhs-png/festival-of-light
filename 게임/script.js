(function () {
  "use strict";

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;

  const scoreEl = document.getElementById("score");
  const speedEl = document.getElementById("speed");
  const overlay = document.getElementById("overlay");
  const titleEl = document.getElementById("title");
  const messageEl = document.getElementById("message");
  const startBtn = document.getElementById("start-btn");
  const leftBtn = document.getElementById("left-btn");
  const rightBtn = document.getElementById("right-btn");

  const ROAD_LEFT = 60;
  const ROAD_RIGHT = W - 60;
  const ROAD_W = ROAD_RIGHT - ROAD_LEFT;
  const LANE_COUNT = 3;
  const LANE_W = ROAD_W / LANE_COUNT;

  const carImg = makeCarSprite("#ff4b2b");
  const enemyColors = ["#4fc3f7", "#81c784", "#ffd700", "#ba68c8", "#e57373"];

  let player, enemies, lineOffset, score, speed, running, lastTime, spawnTimer;

  function makeCarSprite(color) {
    const c = document.createElement("canvas");
    c.width = 40;
    c.height = 70;
    const x = c.getContext("2d");
    const r = 6;

    x.fillStyle = color;
    roundRect(x, 2, 2, 36, 66, r);
    x.fill();

    x.fillStyle = "rgba(0,0,0,0.25)";
    roundRect(x, 6, 10, 28, 20, 4);
    x.fill();
    roundRect(x, 6, 44, 28, 18, 4);
    x.fill();

    x.fillStyle = "#fff";
    x.fillRect(8, 4, 6, 4);
    x.fillRect(26, 4, 6, 4);
    return c;
  }

  function roundRect(x, px, py, pw, ph, pr) {
    x.beginPath();
    x.moveTo(px + pr, py);
    x.arcTo(px + pw, py, px + pw, py + ph, pr);
    x.arcTo(px + pw, py + ph, px, py + ph, pr);
    x.arcTo(px, py + ph, px, py, pr);
    x.arcTo(px, py, px + pw, py, pr);
    x.closePath();
  }

  function laneX(lane) {
    return ROAD_LEFT + lane * LANE_W + LANE_W / 2;
  }

  function reset() {
    player = {
      x: laneX(1),
      y: H - 100,
      w: 40,
      h: 70,
      targetX: laneX(1),
    };
    enemies = [];
    lineOffset = 0;
    score = 0;
    speed = 220;
    spawnTimer = 0;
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
    messageEl.innerHTML = "점수: " + Math.floor(score) + "<br>다시 도전해보세요!";
    startBtn.textContent = "다시 시작";
    overlay.classList.add("show");
  }

  function spawnEnemy() {
    const lane = Math.floor(Math.random() * LANE_COUNT);
    const color = enemyColors[Math.floor(Math.random() * enemyColors.length)];
    const lastInLane = enemies
      .filter((e) => e.lane === lane)
      .sort((a, b) => a.y - b.y)[0];
    if (lastInLane && lastInLane.y < 140) return;

    enemies.push({
      x: laneX(lane),
      y: -80,
      w: 40,
      h: 70,
      lane,
      color,
      sprite: makeCarSprite(color),
    });
  }

  function update(dt) {
    lineOffset = (lineOffset + speed * dt) % 40;

    const moveSpeed = 360;
    const diff = player.targetX - player.x;
    player.x += diff * Math.min(1, dt * 12);

    score += speed * dt * 0.1;
    speed += dt * 4;
    scoreEl.textContent = Math.floor(score);
    speedEl.textContent = "x" + (speed / 220).toFixed(1);

    spawnTimer -= dt;
    const spawnInterval = Math.max(0.4, 1.1 - speed / 1200);
    if (spawnTimer <= 0) {
      spawnEnemy();
      spawnTimer = spawnInterval;
    }

    const enemySpeed = speed * 0.55;
    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      e.y += enemySpeed * dt;
      if (e.y > H + 80) {
        enemies.splice(i, 1);
      } else if (hit(player, e)) {
        endGame();
        return;
      }
    }
  }

  function hit(a, b) {
    return (
      Math.abs(a.x - b.x) < (a.w + b.w) / 2 - 8 &&
      Math.abs(a.y - b.y) < (a.h + b.h) / 2 - 8
    );
  }

  function draw() {
    ctx.fillStyle = "#2d2d44";
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = "#1f1f33";
    ctx.fillRect(ROAD_LEFT, 0, ROAD_W, H);

    ctx.fillStyle = "#3a3a55";
    ctx.fillRect(ROAD_LEFT - 8, 0, 8, H);
    ctx.fillRect(ROAD_RIGHT, 0, 8, H);

    ctx.strokeStyle = "#ffd700";
    ctx.lineWidth = 3;
    ctx.setLineDash([24, 16]);
    ctx.lineDashOffset = -lineOffset;
    for (let i = 1; i < LANE_COUNT; i++) {
      const x = ROAD_LEFT + i * LANE_W;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    for (const e of enemies) {
      ctx.drawImage(e.sprite, e.x - e.w / 2, e.y - e.h / 2, e.w, e.h);
    }

    ctx.drawImage(carImg, player.x - player.w / 2, player.y - player.h / 2, player.w, player.h);
  }

  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    draw();
    if (running) requestAnimationFrame(loop);
  }

  function setLane(dir) {
    const laneW = LANE_W;
    const idx = Math.round((player.targetX - (ROAD_LEFT + LANE_W / 2)) / laneW);
    const next = Math.max(0, Math.min(LANE_COUNT - 1, idx + dir));
    player.targetX = laneX(next);
  }

  document.addEventListener("keydown", (e) => {
    if (!running) {
      if (e.key === "Enter" || e.key === " ") startGame();
      return;
    }
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") setLane(-1);
    else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") setLane(1);
  });

  function bindHold(btn, dir) {
    let fired = false;
    const press = (ev) => {
      ev.preventDefault();
      if (!running) return;
      if (!fired) {
        setLane(dir);
        fired = true;
      }
    };
    const release = () => { fired = false; };
    btn.addEventListener("touchstart", press, { passive: false });
    btn.addEventListener("touchend", release);
    btn.addEventListener("mousedown", press);
    btn.addEventListener("mouseup", release);
    btn.addEventListener("mouseleave", release);
  }
  bindHold(leftBtn, -1);
  bindHold(rightBtn, 1);

  startBtn.addEventListener("click", startGame);

  reset();
  draw();
})();
