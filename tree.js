"use strict";

// Tọa độ theo trục cây. Z dương hướng ra người xem.
function createTree(ctx, name) {
  const TAU = 2 * Math.PI;
  const top = -232;
  const height = 410;
  const ground = 235;
  const radius = t => 6 + 182 * t ** 0.86;
  const turnRate = TAU * 5.1;
  const spiral = t => 1.4 - turnRate * t;
  const branches = [];
  const ornaments = [];
  const lights = [];
  const letters = [];
  const presents = [];
  let yaw, sinX, cosX;

  // Dùng cùng một cách bố trí mỗi lần mở thiệp.
  let seed = 2412;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }

  // Vẽ sẵn các chi tiết nhiều nét để mỗi khung hình chỉ cần ghép và chiếu chúng.
  function texture(width, height, paint) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    paint(canvas.getContext("2d"));
    return canvas;
  }

  function glow(stops, size = 128) {
    return texture(size, size, c => {
      const r = size / 2;
      const tint = c.createRadialGradient(r, r, 0, r, r, r);
      for (const [offset, color] of stops) tint.addColorStop(offset, color);
      c.fillStyle = tint;
      c.fillRect(0, 0, size, size);
    });
  }

  const halo = glow([[0, "#fff4a5"], [0.09, "#ffca48bf"], [0.32, "#ff961e54"], [1, "#ff9c1000"]]);
  const light = glow([[0, "#fff"], [0.11, "#fffbe0"], [0.18, "#ffbd49"], [0.38, "#ff801769"], [1, "#ff8b0000"]], 48);
  const shade = glow([[0, "#000e28ea"], [0.6, "#000e28a1"], [1, "#00163600"]]);
  const reflection = glow([[0, "#fff4c2ef"], [0.45, "#ffc44aa8"], [1, "#ffa82a00"]]);
  const sparkle = texture(192, 192, c => {
    c.scale(2, 2);
    c.translate(48, 48);
    for (let i = 0; i < 4; i++) {
      const ray = c.createLinearGradient(0, 0, 0, -48);
      ray.addColorStop(0, "#fffff1");
      ray.addColorStop(0.45, "#fff5b0ec");
      ray.addColorStop(1, "#ffce6200");
      c.fillStyle = ray;
      c.beginPath();
      c.moveTo(-6, 0);
      c.quadraticCurveTo(-1, -2, 0, -48);
      c.quadraticCurveTo(1, -2, 6, 0);
      c.fill();
      c.rotate(Math.PI / 2);
    }
  });

  function stamp(texture, x, y, rx, ry = rx) {
    ctx.drawImage(texture, x - rx, y - ry, rx * 2, ry * 2);
  }

  function pineBranch(tone) {
    const greens = [
      ["#001023", "#012a2d", "#07443a", "#13664f"],
      ["#002633", "#033d39", "#0f634d", "#48906c"],
      ["#013336", "#115840", "#377f60", "#71ad88"],
    ][tone];
    return texture(162, 126, c => {
      c.scale(0.6, 0.6);
      c.translate(4, 105);
      c.lineCap = "round";
      function sprig(x, y, angle, length, level) {
        const dx = Math.cos(angle) * length;
        const dy = Math.sin(angle) * length;
        c.strokeStyle = greens[level];
        c.lineWidth = level * 4 + 1.2;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + dx, y + dy);
        c.stroke();

        const count = level ? 14 : 25;
        for (let n = 0; n < count; n++) {
          const t = (n + random() * 0.6) / count;
          const ax = x + t * dx;
          const ay = y + t * dy;
          const a = angle + (n % 2 ? 1 : -1) * (0.45 + random() * 0.6) * (1.2 - 0.65 * t);
          const size = (0.65 + random() * 0.35) * (1.15 - t * 0.65);
          if (level) {
            sprig(ax, ay, a, length * size * (level === 2 ? 0.48 : 0.58), level - 1);
          } else {
            const needle = 17 * size;
            c.strokeStyle = greens[Math.floor(random() * 3 + t)];
            c.lineWidth = 1 + random() * 1.5;
            c.beginPath();
            c.moveTo(ax, ay);
            c.lineTo(ax + needle * Math.cos(a), ay + needle * Math.sin(a));
            c.stroke();
          }
        }
      }
      sprig(0, 0, 0, 225, 2);
    });
  }

  const foliage = Array.from({ length: 9 }, (_, i) => pineBranch(i % 3));
  for (let row = 0; row < 17; row++) {
    const t = 1 - row / 17;
    const count = Math.round(8 + 19 * t);
    const tier = row % 2 === 0;
    for (let j = 0; j < count; j++) {
      const length = 20 + 68 * t;
      branches.push({
        angle: TAU * (j + random() * 0.6) / count + row * 2.4,
        radius: radius(t) - length * ((tier ? 0.55 : 0.78) + random() * 0.25),
        y: top + t * height - length * 0.57 + random() * 12,
        length, slope: 0.38 + random() * 0.34,
        image: foliage[3 * Math.floor(random() * 3) + Math.floor(random() * (tier ? 3 : 2))],
      });
    }
  }

  function bauble(colors) {
    return texture(96, 96, c => {
      c.translate(48, 52);
      c.fillStyle = "#f5c469";
      c.fillRect(-8, -45, 16, 11);
      c.strokeStyle = "#ffe394";
      c.lineWidth = 2;
      c.beginPath();
      c.arc(0, -46, 5, 0, TAU);
      c.stroke();
      const gloss = c.createRadialGradient(-14, -17, 1, -4, -5, 47);
      colors.forEach((col, i) => gloss.addColorStop([0, 0.18, 0.5, 0.85, 1][i], col));
      c.fillStyle = gloss;
      c.beginPath();
      c.arc(0, 0, 39, 0, TAU);
      c.fill();
      c.fillStyle = "#ffffffdf";
      c.beginPath();
      c.ellipse(-13, -20, 9, 4, -0.6, 0, TAU);
      c.fill();
      c.beginPath();
      c.arc(18, 14, 4, 0, TAU);
      c.fill();
    });
  }

  const red = bauble(["#fff0c4", "#ff8368", "#ef1321", "#7c0018", "#fc5534"]);
  const gold = bauble(["#fffffa", "#fff7aa", "#ffbe31", "#b15b0d", "#ffe494"]);
  const pearl = bauble(["#ffffff", "#fffcee", "#ffedc3", "#b38a61", "#fff7d2"]);
  // Đặt châu giữa hai vòng đèn, giữ khoảng cách theo chiều dài đường xoắn.
  function step(t, distance) {
    return distance / Math.hypot(turnRate * radius(t), height);
  }
  const colors = [red, gold, red, pearl, gold];
  for (let t = 0.09; t < 0.985; t += step(t, 41 + random() * 22)) {
    ornaments.push({
      angle: spiral(t) + Math.PI, y: top + height * t - 17 + random() * 20,
      radius: radius(t) - 1, image: colors[ornaments.length % colors.length],
      size: (8 + 6 * random()) * (0.68 + t * 0.41),
    });
  }
  for (let t = 0.018; t < 1; t += step(t, 6.6)) {
    lights.push({
      angle: spiral(t), radius: radius(t) + 6, y: top + height * t,
      phase: random() * TAU, size: 6 + 5 * random(), glitter: random() < 0.16,
    });
  }
  for (let i = 0; i < 260; i++) {
    const t = Math.sqrt(random());
    lights.push({
      angle: random() * TAU, radius: radius(t) * (0.8 + random() * 0.25),
      y: top + height * t, phase: random() * TAU, size: 3 + random() * 8, glitter: i % 10 === 0,
    });
  }

  const phrase = name + "   ✦   ";
  const glyphs = new Map();
  ctx.font = "italic 17px Georgia, 'Times New Roman', serif";
  let cursor = 0;
  for (let t = 0.99; t > 0.37;) {
    const ch = phrase[cursor++ % phrase.length];
    if (!glyphs.has(ch)) {
      glyphs.set(ch, texture(96, 96, c => {
        c.font = "italic 51px Georgia, 'Times New Roman', serif";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.shadowColor = "#071911";
        c.shadowBlur = 8;
        c.strokeStyle = "#0a241ca8";
        c.lineWidth = 4;
        c.strokeText(ch, 48, 49);
        c.fillStyle = "#fff6c1";
        c.fillText(ch, 48, 49);
      }));
    }
    const advance = step(t, ctx.measureText(ch).width + 1.4);
    if (ch !== " ") {
      letters.push({
        angle: spiral(t - advance / 2), radius: radius(t) + 6,
        y: top + height * t - 15, image: glyphs.get(ch),
      });
    }
    t -= advance;
  }

  function project(item) {
    const a = item.angle + yaw;
    item.side = Math.sin(a);
    item.front = Math.cos(a);
    item.x = item.radius * item.side;
    item.z = item.radius * item.front;
    item.screenY = item.y * cosX + item.z * sinX;
    return item;
  }

  function drawFoliage() {
    ctx.fillStyle = "#412024";
    ctx.fillRect(-16, 135 * cosX, 32, (ground - 135) * cosX);
    ctx.fillStyle = "#022b2b";
    ctx.beginPath();
    ctx.moveTo(0, top * cosX);
    ctx.lineTo(157, 165 * cosX);
    ctx.quadraticCurveTo(0, 203 * cosX, -157, 165 * cosX);
    ctx.fill();
    branches.forEach(project);
    branches.sort((a, b) => a.z - b.z);
    for (const b of branches) {
      // Các cành phía sau thân cây đã bị tán phía trước che khuất.
      if (b.front < -0.56) continue;
      const dx = b.length * b.side * 0.76;
      const dy = b.length * (b.slope * cosX + b.front * sinX * 0.76);
      const h = b.length * 0.84;
      ctx.save();
      ctx.translate(b.x, b.screenY);
      ctx.rotate(Math.atan2(dy, dx));
      ctx.drawImage(b.image, 0, -h / 2, Math.hypot(dx, dy) * 1.17, h);
      ctx.restore();
    }
  }

  function drawDecorations(time, aspect) {
    for (const ball of ornaments) {
      project(ball);
      if (ball.front < 0) continue;
      ctx.globalAlpha = Math.min(1, ball.front * 6);
      const { x, screenY: y, size } = ball;
      stamp(shade, x + 2, y + 4, size * 1.5);
      stamp(ball.image, x, y, size / aspect, size);
    }
    ctx.globalCompositeOperation = "lighter";
    for (const bulb of lights) {
      project(bulb);
      if (bulb.front < 0) continue;
      const { x, screenY: y, size } = bulb;
      const intensity = 0.76 + 0.24 * Math.sin(time * 2.8 + bulb.phase);
      ctx.globalAlpha = intensity * Math.min(1, bulb.front * 4);
      stamp(light, x, y, size * intensity);
      if (bulb.glitter && intensity > 0.8) {
        stamp(sparkle, x, y, size * (intensity - 0.8) * 6);
      }
    }
    ctx.globalCompositeOperation = "source-over";
    for (const letter of letters) {
      project(letter);
      if (letter.front < 0.22) continue;
      ctx.globalAlpha = Math.min(1, (letter.front - 0.22) * 3);
      ctx.save();
      ctx.translate(letter.x, letter.screenY);
      ctx.rotate(Math.atan2(-height / (turnRate * letter.radius) - sinX * letter.side, letter.front));
      stamp(letter.image, 0, 0, 16 * letter.front, 16);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function drawStar(time, aspect) {
    const y = -252 * cosX;
    const strength = 0.8 + Math.sin(time * 2.3) * 0.12;
    ctx.save();
    ctx.translate(0, y);
    ctx.scale(1 / aspect, 1);
    ctx.globalCompositeOperation = "lighter";
    stamp(halo, 0, 0, 128 * strength);
    stamp(sparkle, 0, 0, 78 * strength, 65 * strength);
    ctx.globalCompositeOperation = "source-over";
    const facets = ["#ffefa3", "#f9a421", "#ffe477", "#fffbce", "#ffbd32",
      "#e88810", "#ffe47f", "#fffbc7", "#ffcc45", "#fff5ab"];
    const points = facets.map((_, i) => {
      const a = i * Math.PI / 5;
      const r = i % 2 ? 12.3 : 28;
      return [Math.sin(a) * r, -Math.cos(a) * r];
    });
    ctx.lineWidth = 0.7;
    ctx.strokeStyle = "#ffdd80";
    facets.forEach((fill, i) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(...points[i]);
      ctx.lineTo(...points[(i + 1) % 10]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    stamp(light, -4, -5, 15 * strength);
    ctx.restore();
  }

  // Hộp quà và nơ. Các mặt cùng chia sẻ phép chiếu với cành thông.
  const ruby = ["#ec3140", "#8a001a", "#ffdb76", "#d28a1f"];
  const ivory = ["#fff1c6", "#c2904c", "#e42837", "#a1071c"];
  const blue = ["#227680", "#072a49", "#ffdb84", "#d2922c"];
  const papers = [ruby, ivory, blue, ruby, ivory, blue, ruby, ivory, ruby, blue, ivory, ruby];
  papers.forEach((paper, i) => {
    const width = 39 + random() * 21;
    presents.push({
      angle: TAU * i / papers.length, radius: i % 2 ? 124 : 142, y: ground,
      width, height: i % 2 ? 42 + random() * 17 : 27 + random() * 10,
      turn: (random() - 0.5) * 1.3, paper,
    });
  });

  function drawGift(box) {
    const { width: w, height: h, x, screenY: y, paper } = box;
    const half = w / 2;
    const angle = box.angle + yaw + box.turn;
    const sin = Math.sin(angle);
    const cos = Math.cos(angle);
    function point(u, v, z) {
      return [x + u * cos + z * sin, y + (z * cos - u * sin) * sinX - v * cosX];
    }
    function quad(color, a, b, c, d) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(...a);
      ctx.lineTo(...b);
      ctx.lineTo(...c);
      ctx.lineTo(...d);
      ctx.fill();
    }

    const corners = [[-half, half], [half, half], [half, -half], [-half, -half]];
    const lid = corners.map(([u, z]) => point(u, h, z));
    corners.forEach(([u, z], i) => {
      const [u2, z2] = corners[(i + 1) % 4];
      const dx = u2 - u;
      const dz = z2 - z;
      const visibility = (dx * cos + dz * sin) / w;
      if (visibility <= 0) return;
      const face = (s, v) => point(u + dx * s, v, z + dz * s);
      function strip(color, from, to, bottom, top) {
        quad(color, face(from, bottom), face(to, bottom), face(to, top), face(from, top));
      }
      const gradient = ctx.createLinearGradient(x, y - h, x, y + 3);
      gradient.addColorStop(0, paper[0]);
      gradient.addColorStop(1, paper[1]);
      strip(gradient, 0, 1, 0, h);
      strip("#27031966", 0, 1, h - 8, h - 4);
      strip(paper[0], -0.02, 1.02, h - 6, h);
      strip(paper[3], 0.38, 0.62, 0, h);
      strip(paper[2], 0.41, 0.6, 0, h);
      strip("#fff9c856", 0.42, 0.45, 0, h);
      ctx.globalAlpha = (1 - visibility) * 0.55;
      strip("#0c1332", 0, 1, 0, h);
      ctx.globalAlpha = 1;
    });

    quad(paper[0], ...lid);
    quad("#fff6bb52", ...lid);
    for (const [u, z] of [[w * 0.11, half], [half, w * 0.11]]) {
      quad(paper[2], point(-u, h, z), point(u, h, z), point(u, h, -z), point(-u, h, -z));
    }
    ctx.save();
    ctx.translate(x, y - h * cosX);
    ctx.scale(w / 48, w / 48);
    for (const sign of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(5 * sign, -15, 16 * sign, -13, 14 * sign, -5);
      ctx.quadraticCurveTo(12 * sign, 0, 0, 0);
      ctx.strokeStyle = paper[3];
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.strokeStyle = paper[2];
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = paper[2];
    ctx.fillRect(-3, -5, 6, 6);
    ctx.restore();
  }

  return function draw(rotation, pitch, time, aspect) {
    yaw = rotation;
    sinX = Math.sin(pitch);
    cosX = Math.cos(pitch);
    const floor = ground * cosX;
    stamp(reflection, 0, floor, 269, 66);
    stamp(shade, 0, floor, 199, 44);
    presents.forEach(project);
    presents.sort((a, b) => a.z - b.z);
    for (const box of presents) {
      stamp(shade, box.x, box.screenY, box.width, 12);
      if (box.z < 0) drawGift(box);
    }
    drawFoliage();
    drawDecorations(time, aspect);
    for (const box of presents) {
      if (box.z >= 0) drawGift(box);
    }
    drawStar(time, aspect);
  };
}
