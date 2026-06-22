const CONFIG = {
  girlfriendName: "乖乖",
  birthdayDate: "1993-06-29",
  titleLines: ["Happy Birthday", "FOR 乖乖"],
  wishLines: [
    "乖乖，生日快乐",
    "愿你永远自由、明亮、温柔、、像小朋友也没有关系~",
  ],
  finalGiftTitle: "给乖乖的生日礼物",
  finalGiftText:
    "这里先留给真正的生日信。等我写好之后，就把最想说的话放在这里。",
  particleColors: {
    cake: ["#2fbfff", "#53e1ff", "#168cff", "#a6f7ff"],
    icing: ["#d9fbff", "#7defff", "#b8f4ff"],
    candle: "#dcf8ff",
    flame: ["#fff1a1", "#ffc55a", "#ff7a2f"],
    heart: "#ff8fc7",
    star: "#e6fbff",
    splash: "#77e7ff",
  },
  candleCount: 3,
  enableCameraMode: true,
  mediapipePath: "./assets/vendor/mediapipe/",
  waveSecondsToWish: 1.8,
};

class ParticleCake {
  constructor(canvas, config) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: true });
    this.config = config;
    this.mode = "start";
    this.particles = [];
    this.bursts = [];
    this.stars = [];
    this.bubbles = [];
    this.waveRings = [];
    this.candles = [];
    this.performanceScale = this.getPerformanceScale();
    this.lastTime = performance.now();
    this.pointerX = 0.5;
    this.pointerY = 0.5;
    this.successStarted = false;
    this.resize();
    this.createBackground();
    this.createCakeParticles();
    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
    window.addEventListener("resize", () => {
      this.resize();
      this.createBackground();
      this.createCakeParticles();
    });
  }

  getPerformanceScale() {
    const memory = navigator.deviceMemory || 4;
    const cores = navigator.hardwareConcurrency || 4;
    const smallScreen = Math.min(window.innerWidth, window.innerHeight) < 430;
    if (memory <= 2 || cores <= 4) return smallScreen ? 0.58 : 0.68;
    if (smallScreen) return 0.78;
    return 1;
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  createBackground() {
    const starCount = Math.floor((this.width * this.height) / 7600);
    const bubbleCount = Math.floor(26 * this.performanceScale);
    this.stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      r: Math.random() * 1.35 + 0.25,
      a: Math.random() * 0.7 + 0.18,
      pulse: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.1 + 0.03,
    }));
    this.bubbles = Array.from({ length: bubbleCount }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      r: Math.random() * 5 + 2,
      a: Math.random() * 0.16 + 0.05,
      speed: Math.random() * 0.24 + 0.08,
      wobble: Math.random() * Math.PI * 2,
    }));
  }

  createCakeParticles() {
    const targets = this.buildCakeTargets();
    this.particles = targets.map((target, index) => {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.max(this.width, this.height) * (0.28 + Math.random() * 0.38);
      const previewDrift = (Math.random() - 0.5) * 24;
      return {
        x: this.width / 2 + Math.cos(angle) * radius,
        y: this.height * 0.5 + Math.sin(angle) * radius,
        tx: target.x,
        ty: target.y,
        baseX: target.x,
        baseY: target.y,
        vx: 0,
        vy: 0,
        size: target.size,
        color: target.color,
        kind: target.kind,
        alpha: target.alpha,
        phase: Math.random() * Math.PI * 2,
        previewX: target.x + previewDrift,
        previewY: target.y + (Math.random() - 0.5) * 18,
        explode: false,
        drag: 0.9 + Math.random() * 0.04,
        delay: index / targets.length,
      };
    });
    this.candles = this.buildCandles();
    this.successStarted = false;
    if (this.mode === "start") {
      this.particles.forEach((particle) => {
        particle.x = particle.previewX + (Math.random() - 0.5) * 30;
        particle.y = particle.previewY + (Math.random() - 0.5) * 30;
      });
    }
  }

  buildCakeTargets() {
    const targets = [];
    const colors = this.config.particleColors;
    const count = Math.floor((this.width < 480 ? 980 : 1380) * this.performanceScale);
    const cx = this.width / 2;
    const cy = this.mode === "start" ? this.height * 0.5 : this.height * 0.48;
    const cakeWidth = Math.min(this.width * 0.74, 330);
    const baseH = cakeWidth * 0.27;
    const topW = cakeWidth * 0.58;
    const topH = cakeWidth * 0.2;
    const baseY = cy + cakeWidth * 0.22;
    const topY = cy - cakeWidth * 0.02;

    const add = (x, y, size, color, kind, alpha = 1) => {
      targets.push({ x, y, size, color, kind, alpha });
    };

    const pick = (list) => list[Math.floor(Math.random() * list.length)];

    for (let i = 0; i < count; i += 1) {
      const layer = Math.random();
      if (layer < 0.5) {
        const x = cx + (Math.random() - 0.5) * cakeWidth;
        const y = baseY + (Math.random() - 0.5) * baseH;
        const edge = Math.abs((x - cx) / (cakeWidth / 2));
        const curve = Math.sqrt(Math.max(0, 1 - edge * edge)) * 10;
        add(x, y + curve * (Math.random() - 0.48), Math.random() * 1.45 + 0.9, pick(colors.cake), "cake", 0.82);
      } else if (layer < 0.78) {
        const x = cx + (Math.random() - 0.5) * topW;
        const y = topY + (Math.random() - 0.5) * topH;
        const edge = Math.abs((x - cx) / (topW / 2));
        const curve = Math.sqrt(Math.max(0, 1 - edge * edge)) * 8;
        add(x, y + curve * (Math.random() - 0.48), Math.random() * 1.4 + 0.85, pick(colors.cake), "cake", 0.88);
      } else if (layer < 0.91) {
        const ring = Math.random() < 0.5 ? cakeWidth : topW;
        const y = Math.random() < 0.5 ? baseY - baseH * 0.55 : topY - topH * 0.55;
        const theta = Math.random() * Math.PI;
        const x = cx + Math.cos(theta) * ring * 0.5;
        add(x, y + Math.sin(theta) * 12, Math.random() * 1.3 + 0.8, pick(colors.icing), "icing", 0.95);
      } else {
        const candle = Math.floor(Math.random() * this.config.candleCount);
        const spacing = topW / (this.config.candleCount + 1);
        const x = cx - topW / 2 + spacing * (candle + 1) + (Math.random() - 0.5) * 10;
        const y = topY - topH * 0.7 - Math.random() * 46;
        add(x, y, Math.random() * 1.1 + 0.75, colors.candle, "candle", 0.9);
      }
    }

    for (let i = 0; i < 90 * this.performanceScale; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const r = Math.random() * cakeWidth * 0.55;
      add(
        cx + Math.cos(angle) * r,
        baseY + baseH * 0.58 + Math.sin(angle) * 7,
        Math.random() * 1.2 + 0.7,
        pick(colors.icing),
        "reflection",
        0.34,
      );
    }

    return targets;
  }

  buildCandles() {
    const cx = this.width / 2;
    const cakeWidth = Math.min(this.width * 0.74, 330);
    const topW = cakeWidth * 0.58;
    const topY = (this.mode === "start" ? this.height * 0.5 : this.height * 0.48) - cakeWidth * 0.02;
    const spacing = topW / (this.config.candleCount + 1);
    return Array.from({ length: this.config.candleCount }, (_, index) => ({
      x: cx - topW / 2 + spacing * (index + 1),
      y: topY - cakeWidth * 0.21,
      lit: true,
      flame: 1,
      flicker: Math.random() * Math.PI * 2,
      extinguishing: false,
    }));
  }

  setMode(mode) {
    this.mode = mode;
    if (mode === "start" || mode === "play") {
      this.reset(mode === "start" ? "preview" : "scattered");
    }
  }

  reset(kind = "scattered") {
    this.bursts = [];
    this.waveRings = [];
    this.successStarted = false;
    this.createCakeParticles();
    this.candles.forEach((candle) => {
      candle.lit = true;
      candle.flame = 1;
      candle.extinguishing = false;
    });
    this.particles.forEach((particle) => {
      particle.explode = false;
      particle.vx = (Math.random() - 0.5) * 1.2;
      particle.vy = (Math.random() - 0.5) * 1.2;
      if (kind === "preview") {
        particle.x = particle.previewX + (Math.random() - 0.5) * 22;
        particle.y = particle.previewY + (Math.random() - 0.5) * 22;
      } else {
        particle.x = Math.random() * this.width;
        particle.y = Math.random() * this.height;
      }
    });
  }

  wakeCake() {
    if (this.mode !== "success") {
      this.mode = "assemble";
    }
  }

  setWaveProgress(progress) {
    const clamped = Math.max(0, Math.min(1, progress));
    const extinguished = Math.floor(clamped * this.config.candleCount + 0.0001);
    for (let i = 0; i < extinguished; i += 1) {
      this.extinguishCandle(i);
    }
    this.candles.forEach((candle, index) => {
      if (index >= extinguished && candle.lit) {
        candle.flame = Math.max(0.25, 1 - clamped * 0.45);
      }
    });
    if (clamped >= 1 && !this.successStarted) {
      this.completeWish();
    }
  }

  extinguishCandle(index) {
    const candle = this.candles[index];
    if (!candle || !candle.lit) return;
    candle.lit = false;
    candle.extinguishing = true;
    candle.flame = 0;
    for (let i = 0; i < 22 * this.performanceScale; i += 1) {
      this.bursts.push({
        x: candle.x + (Math.random() - 0.5) * 8,
        y: candle.y - 24 + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 0.55,
        vy: -Math.random() * 1.3 - 0.35,
        life: 1,
        decay: Math.random() * 0.014 + 0.012,
        size: Math.random() * 2.4 + 1,
        color: this.config.particleColors.flame[Math.floor(Math.random() * this.config.particleColors.flame.length)],
        shape: "spark",
      });
    }
  }

  addWave(x = this.width / 2, y = this.height * 0.48, strength = 1) {
    this.waveRings.push({
      x,
      y,
      r: 8,
      life: 1,
      strength,
    });
    for (let i = 0; i < 8 * this.performanceScale; i += 1) {
      this.bursts.push({
        x,
        y: y + (Math.random() - 0.5) * 80,
        vx: (Math.random() - 0.5) * 3.2 * strength,
        vy: (Math.random() - 0.5) * 0.8,
        life: 1,
        decay: 0.018 + Math.random() * 0.012,
        size: Math.random() * 2.2 + 0.8,
        color: this.config.particleColors.splash,
        shape: "splash",
      });
    }
  }

  completeWish() {
    if (this.successStarted) return;
    this.mode = "success";
    this.successStarted = true;
    this.candles.forEach((_, index) => this.extinguishCandle(index));
    this.particles.forEach((particle) => {
      const angle = Math.atan2(particle.y - this.height * 0.47, particle.x - this.width / 2) + (Math.random() - 0.5) * 0.9;
      const speed = 1.8 + Math.random() * 5.2;
      particle.explode = true;
      particle.vx = Math.cos(angle) * speed;
      particle.vy = Math.sin(angle) * speed - Math.random() * 1.6;
      particle.kind = Math.random() < 0.22 ? "heart" : Math.random() < 0.48 ? "star" : "splash";
      particle.color =
        particle.kind === "heart"
          ? this.config.particleColors.heart
          : particle.kind === "star"
            ? this.config.particleColors.star
            : this.config.particleColors.splash;
      particle.size += Math.random() * 1.5;
    });
    for (let i = 0; i < 140 * this.performanceScale; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 5.8;
      const shape = Math.random() < 0.34 ? "heart" : Math.random() < 0.62 ? "star" : "splash";
      this.bursts.push({
        x: this.width / 2,
        y: this.height * 0.44,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        life: 1,
        decay: Math.random() * 0.008 + 0.008,
        size: Math.random() * 4 + 2,
        color:
          shape === "heart"
            ? this.config.particleColors.heart
            : shape === "star"
              ? this.config.particleColors.star
              : this.config.particleColors.splash,
        shape,
      });
    }
  }

  animate(now) {
    const dt = Math.min(32, now - this.lastTime) / 16.67;
    this.lastTime = now;
    this.draw(dt, now * 0.001);
    requestAnimationFrame(this.animate);
  }

  draw(dt, t) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);
    this.drawBackground(ctx, t, dt);
    this.updateParticles(ctx, t, dt);
    this.drawCandles(ctx, t, dt);
    this.updateBursts(ctx, dt);
    this.updateWaveRings(ctx, dt);
  }

  drawBackground(ctx, t, dt) {
    const gradient = ctx.createLinearGradient(0, 0, 0, this.height);
    gradient.addColorStop(0, "#02040b");
    gradient.addColorStop(0.48, "#031426");
    gradient.addColorStop(1, "#020713");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, this.width, this.height);

    const glow = ctx.createRadialGradient(
      this.width / 2,
      this.height * 0.42,
      0,
      this.width / 2,
      this.height * 0.42,
      Math.min(this.width * 0.78, 360),
    );
    glow.addColorStop(0, "rgba(35, 166, 255, 0.18)");
    glow.addColorStop(0.55, "rgba(14, 80, 183, 0.07)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    this.stars.forEach((star) => {
      star.pulse += star.speed * dt;
      const alpha = star.a * (0.55 + Math.sin(star.pulse + t) * 0.35);
      ctx.fillStyle = `rgba(180, 240, 255, ${Math.max(0.05, alpha)})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    });

    this.bubbles.forEach((bubble) => {
      bubble.y -= bubble.speed * dt;
      bubble.x += Math.sin(t * 0.8 + bubble.wobble) * 0.18;
      if (bubble.y < -20) {
        bubble.y = this.height + 20;
        bubble.x = Math.random() * this.width;
      }
      ctx.strokeStyle = `rgba(90, 217, 255, ${bubble.a})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(bubble.x, bubble.y, bubble.r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.strokeStyle = "#46d9ff";
    ctx.lineWidth = 1;
    for (let i = 0; i < 5; i += 1) {
      const y = this.height * (0.66 + i * 0.045);
      ctx.beginPath();
      for (let x = -20; x <= this.width + 20; x += 18) {
        const wave = Math.sin(x * 0.018 + t * 1.35 + i) * (5 + i * 0.8);
        if (x === -20) ctx.moveTo(x, y + wave);
        else ctx.lineTo(x, y + wave);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  updateParticles(ctx, t, dt) {
    const assembleLike = this.mode === "assemble" || this.mode === "play" || this.mode === "success";
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const particle of this.particles) {
      particle.phase += 0.016 * dt;
      if (particle.explode) {
        particle.vy += 0.018 * dt;
        particle.vx *= 0.992;
        particle.vy *= 0.995;
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.alpha *= 0.997;
      } else if (this.mode === "start") {
        const waterX = Math.sin(t * 1.25 + particle.phase) * 4;
        const waterY = Math.cos(t * 1.1 + particle.phase) * 3;
        particle.x += (particle.previewX + waterX - particle.x) * 0.035 * dt;
        particle.y += (particle.previewY + waterY - particle.y) * 0.035 * dt;
      } else if (assembleLike) {
        const shimmerX = Math.sin(t * 1.8 + particle.phase) * (particle.kind === "reflection" ? 5 : 2.6);
        const shimmerY = Math.cos(t * 1.4 + particle.phase) * (particle.kind === "reflection" ? 2.5 : 1.8);
        const attraction = this.mode === "assemble" ? 0.072 : 0.05;
        particle.vx += (particle.baseX + shimmerX - particle.x) * attraction * dt;
        particle.vy += (particle.baseY + shimmerY - particle.y) * attraction * dt;
        particle.vx *= 0.78;
        particle.vy *= 0.78;
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
      } else {
        particle.x += Math.sin(t + particle.phase) * 0.22 * dt + particle.vx;
        particle.y += Math.cos(t * 0.9 + particle.phase) * 0.18 * dt + particle.vy;
        if (particle.x < -20) particle.x = this.width + 20;
        if (particle.x > this.width + 20) particle.x = -20;
        if (particle.y < -20) particle.y = this.height + 20;
        if (particle.y > this.height + 20) particle.y = -20;
      }

      const pulse = 0.72 + Math.sin(t * 2.2 + particle.phase) * 0.22;
      const alpha = Math.max(0, Math.min(1, particle.alpha * pulse));
      ctx.fillStyle = this.toRgba(particle.color, alpha);
      this.drawParticleShape(ctx, particle.x, particle.y, particle.size, particle.kind);
    }
    ctx.restore();
  }

  drawCandles(ctx, t, dt) {
    if (this.mode !== "assemble" && this.mode !== "play" && this.mode !== "success") return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    this.candles.forEach((candle) => {
      if (!candle.lit || candle.flame <= 0.02) return;
      candle.flicker += 0.16 * dt;
      const wobble = Math.sin(candle.flicker + t * 5) * 5;
      const flameSize = candle.flame * (1 + Math.sin(t * 12 + candle.flicker) * 0.13);
      const x = candle.x + wobble * 0.26;
      const y = candle.y - 31;
      const gradient = ctx.createRadialGradient(x, y, 1, x, y, 28 * flameSize);
      gradient.addColorStop(0, "rgba(255, 248, 179, 0.95)");
      gradient.addColorStop(0.38, "rgba(255, 193, 75, 0.75)");
      gradient.addColorStop(1, "rgba(255, 95, 31, 0)");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, 28 * flameSize, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 217, 104, ${0.88 * flameSize})`;
      ctx.beginPath();
      ctx.moveTo(x, y - 17 * flameSize);
      ctx.bezierCurveTo(x + 13 * flameSize, y - 3 * flameSize, x + 6 * flameSize, y + 12 * flameSize, x, y + 15 * flameSize);
      ctx.bezierCurveTo(x - 9 * flameSize, y + 7 * flameSize, x - 11 * flameSize, y - 4 * flameSize, x, y - 17 * flameSize);
      ctx.fill();
    });
    ctx.restore();
  }

  updateBursts(ctx, dt) {
    if (!this.bursts.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = this.bursts.length - 1; i >= 0; i -= 1) {
      const burst = this.bursts[i];
      burst.life -= burst.decay * dt;
      burst.vy += 0.01 * dt;
      burst.x += burst.vx * dt;
      burst.y += burst.vy * dt;
      if (burst.life <= 0) {
        this.bursts.splice(i, 1);
        continue;
      }
      ctx.fillStyle = this.toRgba(burst.color, Math.max(0, burst.life));
      this.drawParticleShape(ctx, burst.x, burst.y, burst.size, burst.shape);
    }
    ctx.restore();
  }

  updateWaveRings(ctx, dt) {
    if (!this.waveRings.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = this.waveRings.length - 1; i >= 0; i -= 1) {
      const ring = this.waveRings[i];
      ring.r += 5.4 * dt * ring.strength;
      ring.life -= 0.032 * dt;
      if (ring.life <= 0) {
        this.waveRings.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(111, 232, 255, ${ring.life * 0.24})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(ring.x, ring.y, ring.r * 1.6, ring.r * 0.46, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawParticleShape(ctx, x, y, size, kind) {
    if (kind === "heart") {
      const s = size * 0.8;
      ctx.beginPath();
      ctx.moveTo(x, y + s);
      ctx.bezierCurveTo(x - 2.4 * s, y - 0.8 * s, x - 1.2 * s, y - 3 * s, x, y - 1.5 * s);
      ctx.bezierCurveTo(x + 1.2 * s, y - 3 * s, x + 2.4 * s, y - 0.8 * s, x, y + s);
      ctx.fill();
      return;
    }
    if (kind === "star") {
      ctx.beginPath();
      for (let i = 0; i < 10; i += 1) {
        const r = i % 2 === 0 ? size * 1.7 : size * 0.65;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const px = x + Math.cos(a) * r;
        const py = y + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      return;
    }
    if (kind === "splash") {
      ctx.beginPath();
      ctx.ellipse(x, y, size * 1.8, size * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }

  toRgba(hex, alpha) {
    const value = hex.replace("#", "");
    const r = parseInt(value.slice(0, 2), 16);
    const g = parseInt(value.slice(2, 4), 16);
    const b = parseInt(value.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
}

class GestureController {
  constructor(video, callbacks, config) {
    this.video = video;
    this.callbacks = callbacks;
    this.config = config;
    this.hands = null;
    this.stream = null;
    this.running = false;
    this.touchMode = false;
    this.palmSeen = false;
    this.handDetected = false;
    this.gesturePhase = "wake";
    this.waveProgress = 0;
    this.waveStartedAt = 0;
    this.lastX = null;
    this.lastMoveAt = 0;
    this.lastWaveEmit = 0;
    this.lastDirection = 0;
    this.directionChanges = 0;
    this.success = false;
    this.pointerActive = false;
    this.touchEnabled = false;
    this.touchActive = false;
    this.touchLastX = null;
    this.touchWaveStartedAt = 0;
    this.touchTarget = null;
    this.lastNativeTouchAt = 0;
    this.boundPointerDown = this.handlePointerDown.bind(this);
    this.boundPointerMove = this.handlePointerMove.bind(this);
    this.boundPointerUp = this.handlePointerUp.bind(this);
    this.boundTouchStart = this.handleTouchStart.bind(this);
    this.boundTouchMove = this.handleTouchMove.bind(this);
    this.boundTouchEnd = this.handleTouchEnd.bind(this);
  }

  async startCamera() {
    if (!this.config.enableCameraMode) {
      throw new Error("摄像头模式已关闭");
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("当前浏览器不支持摄像头");
    }
    if (!window.Hands) {
      throw new Error("MediaPipe Hands 没有加载成功");
    }

    this.touchMode = false;
    this.callbacks.onModeChange?.("手势识别中");
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: "user",
        width: { ideal: 640 },
        height: { ideal: 480 },
      },
    });
    this.video.srcObject = this.stream;
    await this.video.play();
    this.callbacks.onVideoState?.("playing");

    this.hands = new window.Hands({
      locateFile: (file) => `${this.config.mediapipePath}${file}`,
    });
    this.hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 0,
      minDetectionConfidence: 0.64,
      minTrackingConfidence: 0.6,
    });
    this.hands.onResults((results) => this.handleResults(results));
    this.running = true;
    this.success = false;
    this.callbacks.onDebug?.({ phase: this.gesturePhase, progress: this.waveProgress });
    this.loop();
  }

  async loop() {
    if (!this.running || !this.hands) return;
    if (this.video.readyState >= 2) {
      this.callbacks.onVideoState?.(this.video.paused ? "paused" : "playing");
      try {
        await this.hands.send({ image: this.video });
      } catch (error) {
        this.callbacks.onStatus?.("手势识别有点害羞，试试触摸许愿");
      }
    }
    requestAnimationFrame(() => this.loop());
  }

  stopCamera() {
    this.running = false;
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
    if (this.video) {
      this.video.srcObject = null;
    }
  }

  handleResults(results) {
    if (this.success) return;
    const landmarks = results.multiHandLandmarks?.[0];
    if (!landmarks) {
      if (this.handDetected) {
        this.handDetected = false;
        this.callbacks.onHandState?.("not detected");
      }
      this.decayWave();
      return;
    }

    this.handDetected = true;
    this.callbacks.onHandState?.("detected");
    if (!this.palmSeen) {
      this.palmSeen = true;
      this.callbacks.onPalmOpen?.();
    }

    const center = this.getPalmCenter(landmarks);
    this.detectWave(1 - center.x, center.y, performance.now());
  }

  getPalmCenter(landmarks) {
    const palmIndexes = [0, 5, 9, 13, 17];
    const sum = palmIndexes.reduce(
      (acc, index) => {
        const point = landmarks[index];
        acc.x += point.x;
        acc.y += point.y;
        return acc;
      },
      { x: 0, y: 0 },
    );
    return {
      x: sum.x / palmIndexes.length,
      y: sum.y / palmIndexes.length,
    };
  }

  isOpenPalm(landmarks) {
    const wrist = landmarks[0];
    const indexTip = landmarks[8];
    const middleTip = landmarks[12];
    const ringTip = landmarks[16];
    const pinkyTip = landmarks[20];
    const indexBase = landmarks[5];
    const pinkyBase = landmarks[17];
    const palmWidth = this.distance(indexBase, pinkyBase);
    const tipSpread = this.distance(indexTip, pinkyTip);
    const reach =
      (this.distance(wrist, indexTip) +
        this.distance(wrist, middleTip) +
        this.distance(wrist, ringTip) +
        this.distance(wrist, pinkyTip)) /
      4;
    return tipSpread > palmWidth * 1.55 && reach > palmWidth * 1.72;
  }

  detectWave(x, y, now) {
    if (this.lastX === null) {
      this.lastX = x;
      this.lastMoveAt = now;
      this.callbacks.onDebug?.({ phase: this.gesturePhase, progress: this.waveProgress });
      return;
    }
    const dx = x - this.lastX;
    const absDx = Math.abs(dx);
    if (absDx > 0.025) {
      const elapsed = this.lastMoveAt ? now - this.lastMoveAt : 80;
      const movementMs = Math.min(160, Math.max(55, elapsed));
      const distanceBoost = Math.min(0.08, (absDx - 0.025) * 1.4);
      const increment = movementMs / (this.config.waveSecondsToWish * 1000) + distanceBoost;
      this.addWaveProgress({
        x,
        y,
        strength: Math.min(1.5, 0.72 + absDx * 18),
        increment,
        source: "hand",
      });
      this.lastMoveAt = now;
      this.lastX = x;
    } else if (now - this.lastMoveAt > 900) {
      this.decayWave();
    }
  }

  addWaveProgress({ x, y, strength = 1, increment, source }) {
    if (this.success) return;
    if (!this.palmSeen) {
      this.palmSeen = true;
      this.callbacks.onPalmOpen?.();
    }
    this.gesturePhase = "waving";
    this.waveProgress = Math.min(1, this.waveProgress + increment);
    this.callbacks.onDebug?.({
      phase: this.gesturePhase,
      touch: this.touchActive ? "active" : "idle",
      progress: this.waveProgress,
    });
    this.callbacks.onWave?.({
      x,
      y,
      strength,
      progress: this.waveProgress,
      source,
    });
    if (this.waveProgress >= 1) this.finish();
  }

  decayWave() {
    if (this.success) return;
    if (this.waveStartedAt && performance.now() - this.lastMoveAt > 1000) {
      this.waveStartedAt = 0;
      this.callbacks.onWaveIdle?.();
    }
  }

  enableTouchMode(target = document) {
    this.touchEnabled = true;
    if (this.touchTarget === target) return;
    if (this.touchTarget) {
      this.touchTarget.removeEventListener("pointerdown", this.boundPointerDown);
      this.touchTarget.removeEventListener("pointermove", this.boundPointerMove);
      this.touchTarget.removeEventListener("pointerup", this.boundPointerUp);
      this.touchTarget.removeEventListener("pointercancel", this.boundPointerUp);
      this.touchTarget.removeEventListener("touchstart", this.boundTouchStart);
      this.touchTarget.removeEventListener("touchmove", this.boundTouchMove);
      this.touchTarget.removeEventListener("touchend", this.boundTouchEnd);
      this.touchTarget.removeEventListener("touchcancel", this.boundTouchEnd);
    }
    target.addEventListener("pointerdown", this.boundPointerDown, { passive: true });
    target.addEventListener("pointermove", this.boundPointerMove, { passive: true });
    target.addEventListener("pointerup", this.boundPointerUp, { passive: true });
    target.addEventListener("pointercancel", this.boundPointerUp, { passive: true });
    target.addEventListener("touchstart", this.boundTouchStart, { passive: false });
    target.addEventListener("touchmove", this.boundTouchMove, { passive: false });
    target.addEventListener("touchend", this.boundTouchEnd, { passive: true });
    target.addEventListener("touchcancel", this.boundTouchEnd, { passive: true });
    this.touchTarget = target;
  }

  handlePointerDown(event) {
    if (this.isInteractiveTarget(event.target)) return;
    if (performance.now() - this.lastNativeTouchAt < 700) return;
    this.startTouchWave(event.clientX, event.clientY);
  }

  handlePointerMove(event) {
    if (this.isInteractiveTarget(event.target)) return;
    if (performance.now() - this.lastNativeTouchAt < 700) return;
    this.moveTouchWave(event.clientX, event.clientY);
  }

  handlePointerUp() {
    this.endTouchWave();
  }

  handleTouchStart(event) {
    if (!event.touches?.length) return;
    if (this.isInteractiveTarget(event.target)) return;
    this.lastNativeTouchAt = performance.now();
    if (this.canInteract()) event.preventDefault();
    const touch = event.touches[0];
    this.startTouchWave(touch.clientX, touch.clientY);
  }

  handleTouchMove(event) {
    if (!event.touches?.length) return;
    if (this.isInteractiveTarget(event.target)) return;
    this.lastNativeTouchAt = performance.now();
    if (this.canInteract()) event.preventDefault();
    const touch = event.touches[0];
    this.moveTouchWave(touch.clientX, touch.clientY);
  }

  handleTouchEnd() {
    this.endTouchWave();
  }

  startTouchWave(clientX, clientY) {
    if (!this.touchEnabled || this.success || !this.canInteract()) return;
    this.pointerActive = true;
    this.touchActive = true;
    this.touchMode = true;
    this.touchLastX = clientX;
    this.touchWaveStartedAt = performance.now();
    this.callbacks.onModeChange?.("触摸模式");
    this.callbacks.onTouchState?.("active");
    if (!this.palmSeen) {
      this.palmSeen = true;
      this.callbacks.onPalmOpen?.();
    }
    this.callbacks.onTouchPrompt?.();
    this.callbacks.onDebug?.({ touch: "active", phase: this.gesturePhase, progress: this.waveProgress });
  }

  moveTouchWave(clientX, clientY) {
    if (!this.pointerActive || this.success || !this.canInteract()) return;
    if (this.touchLastX === null) {
      this.touchLastX = clientX;
      return;
    }
    const now = performance.now();
    const dx = clientX - this.touchLastX;
    const absDx = Math.abs(dx);
    if (absDx > 8) {
      const elapsed = this.lastMoveAt ? now - this.lastMoveAt : 80;
      const movementMs = Math.min(150, Math.max(55, elapsed));
      const distanceBoost = Math.min(0.08, absDx / Math.max(360, window.innerWidth) * 0.9);
      const increment = movementMs / (this.config.waveSecondsToWish * 1000) + distanceBoost;
      this.lastMoveAt = now;
      this.callbacks.onTouchPrompt?.();
      this.addWaveProgress({
        x: clientX / window.innerWidth,
        y: clientY / window.innerHeight,
        strength: Math.min(1.5, 0.85 + absDx / 90),
        increment,
        source: "touch",
      });
      this.touchLastX = clientX;
    }
  }

  endTouchWave() {
    this.pointerActive = false;
    this.touchActive = false;
    this.touchLastX = null;
    this.callbacks.onTouchState?.("idle");
    this.callbacks.onDebug?.({ touch: "idle", phase: this.gesturePhase, progress: this.waveProgress });
  }

  canInteract() {
    return this.callbacks.canInteract?.() ?? true;
  }

  isInteractiveTarget(target) {
    return Boolean(target?.closest?.("button,a,input,textarea,select"));
  }

  finish() {
    if (this.success) return;
    this.success = true;
    this.gesturePhase = "complete";
    this.waveProgress = 1;
    this.callbacks.onDebug?.({ phase: "complete", progress: 1, touch: this.touchActive ? "active" : "idle" });
    this.callbacks.onSuccess?.();
  }

  forceComplete() {
    if (this.success) return;
    this.palmSeen = true;
    this.gesturePhase = "waving";
    this.addWaveProgress({
      x: 0.5,
      y: 0.45,
      strength: 1.4,
      increment: 1,
      source: "skip",
    });
  }

  reset() {
    this.palmSeen = false;
    this.handDetected = false;
    this.gesturePhase = "wake";
    this.waveProgress = 0;
    this.waveStartedAt = 0;
    this.lastX = null;
    this.lastMoveAt = 0;
    this.lastDirection = 0;
    this.directionChanges = 0;
    this.success = false;
    this.touchWaveStartedAt = 0;
    this.pointerActive = false;
    this.touchActive = false;
    this.touchLastX = null;
    this.callbacks.onHandState?.("not detected");
    this.callbacks.onTouchState?.("idle");
    this.callbacks.onDebug?.({ phase: "wake", progress: 0, touch: "idle" });
  }

  distance(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
}

const screens = {
  start: document.getElementById("screenStart"),
  permission: document.getElementById("screenPermission"),
  play: document.getElementById("screenPlay"),
  surprise: document.getElementById("screenSurprise"),
};

const canvas = document.getElementById("sceneCanvas");
const video = document.getElementById("cameraVideo");
const statusText = document.getElementById("statusText");
const modeLabel = document.getElementById("modeLabel");
const progressBar = document.getElementById("wishProgressBar");
const fallbackPanel = document.getElementById("fallbackPanel");
const cameraErrorText = document.getElementById("cameraErrorText");
const successPanel = document.getElementById("successPanel");
const accessTitle = document.getElementById("accessTitle");
const accessAddress = document.getElementById("accessAddress");
const deviceHint = document.getElementById("deviceHint");
const accessQrCanvas = document.getElementById("accessQrCanvas");
const skipGestureButton = document.getElementById("skipGestureButton");
const debugVideo = document.getElementById("debugVideo");
const debugHand = document.getElementById("debugHand");
const debugPhase = document.getElementById("debugPhase");
const debugTouch = document.getElementById("debugTouch");
const debugProgress = document.getElementById("debugProgress");

applyCopyConfig();
initAccessPanel();

const cake = new ParticleCake(canvas, CONFIG);
const gesture = new GestureController(
  video,
  {
    canInteract() {
      return screens.play.classList.contains("is-active") && successPanel.hidden;
    },
    onModeChange(label) {
      modeLabel.textContent = label;
    },
    onVideoState(state) {
      updateDebug({ video: state });
    },
    onHandState(state) {
      updateDebug({ hand: state });
    },
    onTouchState(state) {
      updateDebug({ touch: state });
    },
    onDebug(nextState) {
      updateDebug(nextState);
    },
    onStatus(message) {
      setStatus(message);
    },
    onTouchPrompt() {
      setStatus("继续滑动，蜡烛快灭啦");
    },
    onPalmOpen() {
      cake.wakeCake();
      updateDebug({ phase: "waving" });
      setStatus(gesture.touchMode ? "继续滑动，蜡烛快灭啦" : "左右挥手，吹灭蜡烛");
    },
    onWave({ x, y, strength, progress }) {
      const px = x * window.innerWidth;
      const py = Math.max(window.innerHeight * 0.28, Math.min(window.innerHeight * 0.68, y * window.innerHeight));
      cake.addWave(px, py, strength);
      cake.setWaveProgress(progress);
      progressBar.style.width = `${Math.round(progress * 100)}%`;
      updateDebug({ phase: progress >= 1 ? "complete" : "waving", progress });
      if (progress < 1) {
        setStatus(getBlowPrompt());
      }
    },
    onWaveIdle() {
      if (!gesture.success) setStatus(getBlowPrompt());
    },
    onSuccess() {
      if (cake.mode !== "success") cake.completeWish();
      progressBar.style.width = "100%";
      skipGestureButton.hidden = true;
      updateDebug({ phase: "complete", progress: 1 });
      setStatus("愿望已经被星星收到");
      setTimeout(() => {
        successPanel.hidden = false;
      }, 780);
    },
  },
  CONFIG,
);

function showScreen(name) {
  Object.entries(screens).forEach(([key, screen]) => {
    screen.classList.toggle("is-active", key === name);
  });
  if (name === "start") cake.setMode("start");
  if (name === "play") cake.setMode("play");
}

function applyCopyConfig() {
  const birthdayText = document.getElementById("birthdayText");
  const heroTitleMain = document.getElementById("heroTitleMain");
  const heroTitleSub = document.getElementById("heroTitleSub");
  const successTitle = document.getElementById("successTitle");
  const successMessage = document.getElementById("successMessage");
  const finalGiftTitle = document.getElementById("finalGiftTitle");
  const finalGiftText = document.getElementById("finalGiftText");

  document.title = `${CONFIG.titleLines[0]} ${CONFIG.titleLines[1]}`;
  birthdayText.textContent = CONFIG.birthdayDate.replace(/-/g, ".");
  heroTitleMain.textContent = CONFIG.titleLines[0];
  heroTitleSub.textContent = CONFIG.titleLines[1];
  successTitle.textContent = CONFIG.wishLines[0];
  successMessage.textContent = CONFIG.wishLines[1];
  finalGiftTitle.textContent = CONFIG.finalGiftTitle;
  finalGiftText.textContent = CONFIG.finalGiftText;
}

function initAccessPanel() {
  const currentUrl = window.location.href;
  const desktop = isDesktopVisit();
  const localhost = /^(localhost|127\.0\.0\.1|\[::1\])$/i.test(window.location.hostname);

  accessTitle.textContent = desktop ? "手机访问二维码" : "当前访问地址";
  accessAddress.textContent = currentUrl;
  deviceHint.textContent = desktop
    ? localhost
      ? "电脑端请用手机访问同一地址；localhost 仅本机可用，请换成局域网 IP"
      : "电脑端请用手机访问同一地址"
    : "手机端可直接开始；触摸模式左右滑动 3 秒";

  renderAccessQr(currentUrl);
}

function isDesktopVisit() {
  const mobileUserAgent = /Android|iPhone|iPad|iPod|Mobile|Windows Phone/i.test(navigator.userAgent);
  return !mobileUserAgent && window.innerWidth >= 720;
}

function renderAccessQr(text) {
  const qrFactory = typeof window.qrcode === "function" ? window.qrcode : typeof qrcode === "function" ? qrcode : null;
  if (!accessQrCanvas || !qrFactory) return;
  const qr = qrFactory(0, "M");
  qr.addData(text);
  qr.make();

  const ctx = accessQrCanvas.getContext("2d");
  const size = accessQrCanvas.width;
  const count = qr.getModuleCount();
  const quiet = 4;
  const cell = size / (count + quiet * 2);

  ctx.clearRect(0, 0, size, size);
  ctx.fillStyle = "#f3fdff";
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = "#031526";

  for (let row = 0; row < count; row += 1) {
    for (let col = 0; col < count; col += 1) {
      if (!qr.isDark(row, col)) continue;
      const x = Math.round((col + quiet) * cell);
      const y = Math.round((row + quiet) * cell);
      const w = Math.ceil(cell);
      ctx.fillRect(x, y, w, w);
    }
  }
}

function setStatus(message) {
  statusText.textContent = message;
}

function updateDebug(nextState = {}) {
  if (nextState.video !== undefined) debugVideo.textContent = nextState.video;
  if (nextState.hand !== undefined) debugHand.textContent = nextState.hand;
  if (nextState.phase !== undefined) debugPhase.textContent = nextState.phase;
  if (nextState.touch !== undefined) debugTouch.textContent = nextState.touch;
  if (nextState.progress !== undefined) {
    debugProgress.textContent = `${Math.round(nextState.progress * 100)}%`;
  }
}

function getBlowPrompt() {
  return gesture.touchMode ? "继续滑动，蜡烛快灭啦" : "左右挥手，吹灭蜡烛";
}

function showFallback(message) {
  cameraErrorText.textContent = message || "摄像头暂时不可用，用手指滑动也可以完成许愿。";
  fallbackPanel.hidden = false;
}

async function beginGestureMode() {
  fallbackPanel.hidden = true;
  successPanel.hidden = true;
  skipGestureButton.hidden = false;
  progressBar.style.width = "0%";
  setStatus("张开手掌，唤醒蛋糕");
  showScreen("play");
  gesture.reset();
  gesture.touchMode = false;
  gesture.enableTouchMode(document.body);
  try {
    await gesture.startCamera();
  } catch (error) {
    beginTouchMode();
  }
}

function beginTouchMode() {
  fallbackPanel.hidden = true;
  successPanel.hidden = true;
  skipGestureButton.hidden = false;
  progressBar.style.width = "0%";
  gesture.stopCamera();
  gesture.reset();
  gesture.touchMode = true;
  showScreen("play");
  gesture.enableTouchMode(document.body);
  modeLabel.textContent = "触摸模式";
  cake.wakeCake();
  setStatus("左右滑动 3 秒，吹灭蜡烛");
  updateDebug({ video: "idle", hand: "not detected", phase: "waving", touch: "idle", progress: 0 });
}

function replayCake() {
  successPanel.hidden = true;
  skipGestureButton.hidden = false;
  progressBar.style.width = "0%";
  gesture.reset();
  cake.reset("scattered");
  showScreen("play");
  if (gesture.touchMode) {
    cake.wakeCake();
    setStatus("左右滑动 3 秒，吹灭蜡烛");
    updateDebug({ phase: "waving", progress: 0 });
  } else {
    setStatus("张开手掌，唤醒蛋糕");
    modeLabel.textContent = gesture.running ? "手势识别中" : "等待手势";
  }
}

document.getElementById("startWishButton").addEventListener("click", () => {
  showScreen("permission");
});

document.getElementById("startGestureButton").addEventListener("click", beginGestureMode);
document.getElementById("touchFallbackButton").addEventListener("click", beginTouchMode);
skipGestureButton.addEventListener("click", () => {
  cake.wakeCake();
  setStatus("愿望已经被星星收到");
  gesture.forceComplete();
});
document.getElementById("openSurpriseButton").addEventListener("click", () => {
  showScreen("surprise");
});
document.getElementById("replayButton").addEventListener("click", replayCake);

window.addEventListener("blur", () => {
  if (!gesture.success) progressBar.style.width = "0%";
});

window.addEventListener("resize", initAccessPanel);
