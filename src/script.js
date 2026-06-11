"use strict";

const stars = [];
let keymap = [];
let ctx;
let ship;
let score = 0;
let speed = 20;
let timer = NaN;

let stage = 1;          // 現在のステージ
let stageTimer = 0;     // ステージ経過時間（tickでカウント）
let stageChanged = false;

function Ship(x, y) {
  this.x = x;
  this.y = y;

  this.keydown = function (e) {
    keymap[e.keyCode] = true;
  };
  this.keyup = function (e) {
    keymap[e.keyCode] = false;
  };

  this.move = function () {
    if (keymap[37]) this.x -= 30;
    else if (keymap[39]) this.x += 30;

    if (keymap[38]) this.y -= 30;
    else if (keymap[40]) this.y += 30;

    this.x = Math.max(-800, Math.min(800, this.x));
    this.y = Math.max(-800, Math.min(800, this.y));
  };
}

function random(v) {
  return Math.floor(Math.random() * v);
}

function init() {
  // 隕石生成
  for (let i = 0; i < 200; i++) {
    stars.push({
      x: random(800 * 4) - 1600,
      y: random(800 * 4) - 1600,
      z: random(4095),
      r: random(360),
      w: random(10) - 5,
    });
  }

  ship = new Ship(200, 200);
  onkeydown = ship.keydown;
  onkeyup = ship.keyup;

  let space = document.getElementById("space");
  ctx = space.getContext("2d");
  ctx.font = "40pt Arial";

  repaint();
}

function go() {
  let space = document.getElementById("space");
  space.onmousedown = mymousedown;
  space.onmouseup = mymouseup;
  space.oncontextmenu = (e) => e.preventDefault();

  space.addEventListener("touchstart", mymousedown);
  space.addEventListener("touchend", mymouseup);

  document.body.addEventListener(
    "touchmove",
    (event) => event.preventDefault(),
    false
  );

  document.getElementById("START").style.display = "none";
  document.getElementById("bgm").play();

  timer = setInterval(tick, 50);
}

function mymousedown(e) {
  let mouseX =
    (!isNaN(e.offsetX) ? e.offsetX : e.touches[0].clientX) - 400;
  let mouseY =
    (!isNaN(e.offsetY) ? e.offsetY : e.touches[0].clientY) - 400;

  if (Math.abs(mouseX) > Math.abs(mouseY)) {
    keymap[mouseX > 0 ? 37 : 39] = true;
  } else {
    keymap[mouseY > 0 ? 38 : 40] = true;
  }
}

function mymouseup(e) {
  keymap = [];
}

function tick() {
  stageTimer++;

  // 30秒経過でステージ進行（600 tick）
  if (stageTimer >= 600 && stage < 3) {
    stage++;
    stageTimer = 0;
    stageChanged = true;

    if (stage === 2) speed = 30;
    if (stage === 3) speed = 40;
  }

  // 隕石処理
  stars.forEach((s) => {
    s.z -= speed;
    s.r += s.w;

    if (s.z < 64) {
      if (Math.abs(s.x - ship.x) < 50 && Math.abs(s.y - ship.y) < 50) {
        clearInterval(timer);
        timer = NaN;
        document.getElementById("bgm").pause();
        return;
      }

      s.x = random(800 * 4) - 1600;
      s.y = random(800 * 4) - 1600;
      s.z = 4095;
    }
  });

  score++;
  ship.move();
  repaint();
}

function repaint() {
  // 背景切り替え
  let bg;
  if (stage === 1) bg = bg1;
  else if (stage === 2) bg = bg2;
  else bg = bg3;

  ctx.drawImage(bg, 0, 0, 800, 800);

  // 隕石描画
  stars.sort((a, b) => b.z - a.z);
  stars.forEach((s) => {
    let z = s.z;
    let x = ((s.x - ship.x) * 512) / z + 400;
    let y = ((s.y - ship.y) * 512) / z + 400;
    let size = (50 * 512) / z;

    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = 1 - z / 4096;
    ctx.rotate((s.r * Math.PI) / 180);
    ctx.drawImage(rockImg, -size / 2, -size / 2, size, size);
    ctx.restore();
  });

  // スコープとスコア
  ctx.drawImage(scope, 0, 0, 800, 800);
  ctx.fillStyle = "#5aFFFF";
  ctx.fillText(("0000000" + score).slice(-7), 550, 60);

  // ステージ表示
  ctx.fillText("STAGE " + stage, 50, 60);

  if (isNaN(timer)) {
    ctx.fillText("GAME OVER", 250, 350);
  }
}
