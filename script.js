"use strict";

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const recipient = document.getElementById("name").textContent;
const drawTree = createTree(ctx, recipient);
const card = document.getElementById("card");
const snow = document.getElementById("snow");
const fullscreen = document.getElementById("fullscreen");
const openCard = document.getElementById("open-card");
const header = document.querySelector("header");

document.getElementById("recipient").textContent = recipient;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const touch = matchMedia("(pointer: coarse)");
const pointers = new Map();
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
let rotation = 0.12;
let pitch = 0.155;
let zoom = 1;
let snowing = !reducedMotion.matches;
let width, height, scale, floor;
let time = 0;
let lastFrame = 0;
let frame = 0;
let pixelLimit = 2;
let slowFrames = 0;

const flakes = Array.from({ length: 270 }, () => ({
  x: Math.random(),
  y: Math.random(),
  r: 0.5 + Math.random() ** 2 * 2.4,
  drift: Math.random() * Math.PI * 2,
}));
const stars = [
  [0.105, 0.269, 6], [0.181, 0.435, 4], [0.252, 0.043, 5],
  [0.318, 0.348, 8], [0.404, 0.258, 4], [0.72, 0.212, 7],
  [0.824, 0.076, 4], [0.893, 0.33, 6], [0.68, 0.423, 5],
];

function resize() {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  // Giới hạn số điểm ảnh trên màn hình Retina, giữ nguyên kích thước CSS.
  const ratio = Math.min(devicePixelRatio, pixelLimit, Math.sqrt(2500000 / (width * height)));
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const top = header.getBoundingClientRect().bottom;
  const bottom = openCard.getBoundingClientRect().top;
  // Mặt tuyết ở gần 85% chiều cao của cả hai ảnh nền.
  const snowLine = 0.854;
  floor = Math.min(height * snowLine, bottom - height * 0.058);
  canvas.parentElement.style.setProperty("--village-height", (height - floor) / (1 - snowLine) + "px");
  const star = Math.max(height * 0.268, top + height * 0.067);
  scale = Math.max(0.1, Math.min((floor - star) / 482, width / 372));
  lastFrame = 0;
  schedule();
}

function drawSky() {
  ctx.fillStyle = "#fff3c8";
  for (const [x, y, size] of stars) {
    const pulse = 0.8 + Math.sin(time * 1.7 + x * 100) * 0.2;
    ctx.globalAlpha = pulse;
    ctx.save();
    ctx.translate(width * x, height * y);
    const r = Math.min(size, width * 0.01) * pulse;
    ctx.scale(r, r * 1.45);
    ctx.beginPath();
    ctx.moveTo(0, -1);
    ctx.quadraticCurveTo(0.1, -0.08, 1, 0);
    ctx.quadraticCurveTo(0.1, 0.08, 0, 1);
    ctx.quadraticCurveTo(-0.1, 0.08, -1, 0);
    ctx.quadraticCurveTo(-0.1, -0.08, 0, -1);
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function drawSnow() {
  const count = clamp(Math.floor(width * height / 5400), 90, flakes.length);
  ctx.fillStyle = "#f8fcff";
  for (let i = 0; i < count; i++) {
    const f = flakes[i];
    const x = f.x * width + Math.sin(time * 0.52 + f.drift) * (10 + f.r * 4);
    const y = (height * f.y + time * (8 + f.r * 15)) % (height + 12) - 6;
    const r = f.r * (width < 600 ? 0.74 : 1);
    ctx.globalAlpha = 0.54 + 0.2 * Math.sin(f.drift + time);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function schedule() {
  if (!frame && !document.hidden && !card.open) frame = requestAnimationFrame(render);
}

function render(now) {
  frame = 0;
  if (card.open || document.hidden) return;
  // Trên điện thoại, giới hạn 30 khung/giây khi không chạm.
  if (touch.matches && !pointers.size && now - lastFrame < 31 && !reducedMotion.matches) {
    schedule();
    return;
  }
  const elapsed = lastFrame ? Math.min((now - lastFrame) / 1000, 0.12) : 0;
  // Chỉ giảm độ phân giải nếu máy liên tục vẽ chậm hơn 20 khung/giây.
  if (touch.matches && pixelLimit > 1.5) {
    slowFrames = elapsed > 0.05 ? slowFrames + 1 : 0;
    if (slowFrames >= 8) {
      pixelLimit = 1.5;
      resize();
    }
  }
  lastFrame = now;
  if (!reducedMotion.matches) {
    time += elapsed;
    if (!pointers.size) rotation += elapsed * 0.14;
  }
  ctx.clearRect(0, 0, width, height);
  drawSky();
  ctx.save();
  // Giữ gốc cây trên tuyết cho đến khi ngôi sao sắp chạm mép màn hình.
  const projectedScale = scale * zoom * Math.cos(pitch);
  const centerY = Math.max(floor - 235 * projectedScale, height * 0.1 + 252 * projectedScale);
  const aspect = Math.min(1, width / (492 * scale));
  ctx.translate(width / 2, centerY);
  ctx.scale(scale * aspect * zoom, scale * zoom);
  drawTree(rotation, pitch, time, aspect);
  ctx.restore();
  if (snowing) drawSnow();
  if (!reducedMotion.matches) schedule();
}

function changeZoom(factor) {
  zoom = clamp(zoom * factor, 0.7, 1.65);
  header.style.opacity = clamp((1.1 - zoom) / 0.09, 0, 1);
  schedule();
}

function rotate(dx, dy) {
  rotation += dx;
  pitch = clamp(pitch + dy, 0.04, 0.36);
  schedule();
}

function distance() {
  const [a, b] = pointers.values();
  return Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY));
}

canvas.addEventListener("pointerdown", event => {
  if (event.button !== 0 || pointers.size >= 2) return;
  canvas.setPointerCapture(event.pointerId);
  pointers.set(event.pointerId, event);
});

canvas.addEventListener("pointermove", event => {
  const previous = pointers.get(event.pointerId);
  if (!previous) return;
  const before = pointers.size === 2 ? distance() : 0;
  pointers.set(event.pointerId, event);
  if (before) {
    changeZoom(distance() / before);
  } else {
    rotate((event.clientX - previous.clientX) * 0.01, (event.clientY - previous.clientY) * 0.003);
  }
});

for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
  canvas.addEventListener(type, event => pointers.delete(event.pointerId));
}
canvas.addEventListener("wheel", event => {
  event.preventDefault();
  changeZoom(Math.exp(-event.deltaY * 0.0012));
}, { passive: false });
canvas.addEventListener("keydown", event => {
  switch (event.key) {
    case "ArrowLeft": rotate(-0.15, 0); break;
    case "ArrowRight": rotate(0.15, 0); break;
    case "ArrowUp": rotate(0, -0.04); break;
    case "ArrowDown": rotate(0, 0.04); break;
    case "+": case "=": changeZoom(1.1); break;
    case "-": changeZoom(1 / 1.1); break;
    default: return;
  }
  event.preventDefault();
});

function setSnow(enabled) {
  snowing = enabled;
  snow.setAttribute("aria-pressed", String(enabled));
  snow.title = enabled ? "Tắt tuyết rơi" : "Bật tuyết rơi";
  schedule();
}
snow.addEventListener("click", () => setSnow(!snowing));
reducedMotion.addEventListener("change", () => setSnow(!reducedMotion.matches));

openCard.addEventListener("click", () => card.showModal());
card.addEventListener("click", event => {
  if (event.target !== card) return;
  const rect = card.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) card.close();
});
card.addEventListener("close", schedule);

if (document.fullscreenEnabled) {
  fullscreen.hidden = false;
  fullscreen.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      fullscreen.hidden = true;
    }
  });
  document.addEventListener("fullscreenchange", () => {
    fullscreen.title = document.fullscreenElement ? "Thoát toàn màn hình" : "Toàn màn hình";
    fullscreen.setAttribute("aria-label", fullscreen.title);
  });
}

document.addEventListener("visibilitychange", () => {
  pointers.clear();
  schedule();
});
window.addEventListener("resize", resize);
document.fonts.ready.then(resize);
resize();
setSnow(snowing);

// Chỉ GitHub Pages mới xử lý mẫu sw.js. Khi xem trực tiếp trên máy, bỏ qua bước này.
if (location.hostname === "dkhanh19110025.github.io" && "serviceWorker" in navigator) {
  const workers = navigator.serviceWorker;
  let controlled = Boolean(workers.controller);
  workers.addEventListener("controllerchange", () => {
    if (controlled) {
      if (card.open) history.replaceState({ reopenCard: true }, "");
      location.reload();
    }
    controlled = true;
  });

  if (history.state?.reopenCard) {
    history.replaceState(null, "");
    card.showModal();
  }

  workers.register("./sw.js", { updateViaCache: "none" }).then(registration => {
    function checkVersion() {
      if (!document.hidden && navigator.onLine) {
        registration.update().catch(() => {}); // Thử lại ở lần kiểm tra tiếp theo.
      }
    }
    setInterval(checkVersion, 30000);
    document.addEventListener("visibilitychange", checkVersion);
  }).catch(error => console.warn("Không thể bật tự cập nhật thiệp", error));
}
