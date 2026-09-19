/* Shared interactive engine for professional/index.html and personal/index.html. */

(function () {
  "use strict";

  const page = document.body.dataset.world || "professional";
  const root = document.body.dataset.root || "..";
  const matrix = document.getElementById("worldMatrix");
  const stage = document.getElementById("asciiStage");
  const config = window.WORLD_CONFIG;

  if (!config) return;

  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#%&*+=-:;.,~^<>[]{}·•";
  const pastel = ["#bcecff", "#d8c6ff", "#ffc6df", "#c8f4dd", "#ffe5a8"];

  function randomChar() { return chars[Math.floor(Math.random() * chars.length)]; }

  function startMatrixRain() {
    if (!matrix) return;
    const ctx = matrix.getContext("2d");
    const fontSize = 15;
    let width = 0;
    let height = 0;
    let columns = 0;
    let drops = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      matrix.width = width * dpr;
      matrix.height = height * dpr;
      matrix.style.width = width + "px";
      matrix.style.height = height + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      columns = Math.ceil(width / fontSize) + 2;
      drops = Array.from({ length: columns }, () => Math.random() * height);
    }

    function draw() {
      ctx.fillStyle = "rgba(5, 6, 11, 0.09)";
      ctx.fillRect(0, 0, width, height);
      ctx.font = `${fontSize}px "Courier New", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";

      drops.forEach((drop, column) => {
        const x = column * fontSize;
        const length = 8 + Math.floor(Math.random() * 13);
        for (let trail = 0; trail < length; trail++) {
          const y = drop - trail * fontSize;
          if (y < -20 || y > height + 20) continue;
          ctx.globalAlpha = Math.max(0.025, 0.16 - trail * 0.009);
          ctx.fillStyle = pastel[(column + trail) % pastel.length];
          ctx.fillText(randomChar(), x, y);
        }
        drops[column] += 0.35 + Math.random() * 0.7;
        if (drops[column] > height + 180) drops[column] = -Math.random() * 300;
      });
      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    draw();
  }

  class AsciiStage {
    constructor(canvas, items) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.items = items;
      this.index = 0;
      this.maskCanvas = document.createElement("canvas");
      this.maskCtx = this.maskCanvas.getContext("2d");
      this.cells = [];
      for (let i = 0; i < 52 * 24; i++) this.cells.push({ char: randomChar(), next: randomChar(), at: 0, phase: Math.random() * Math.PI * 2 });
      this.resize();
      this.setMask();
      window.addEventListener("resize", () => this.resize());
      requestAnimationFrame((time) => this.draw(time));
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = rect.width;
      this.height = rect.height;
      this.canvas.width = this.width * dpr;
      this.canvas.height = this.height * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    setMask() {
      const item = this.items[this.index];
      this.maskCanvas.width = 720;
      this.maskCanvas.height = 360;
      this.maskCtx.clearRect(0, 0, 720, 360);
      this.maskCtx.fillStyle = "#fff";
      this.maskCtx.textAlign = "center";
      this.maskCtx.textBaseline = "middle";
      let size = item.art.length > 2 ? 126 : 210;
      this.maskCtx.font = `900 ${size}px Arial, sans-serif`;
      while (this.maskCtx.measureText(item.art).width > 620) {
        size -= 5;
        this.maskCtx.font = `900 ${size}px Arial, sans-serif`;
      }
      this.maskCtx.fillText(item.art, 360, 180);
      this.mask = this.maskCtx.getImageData(0, 0, 720, 360).data;
    }

    next(direction) {
      this.index = (this.index + direction + this.items.length) % this.items.length;
      this.setMask();
      renderWorld(this.index);
    }

    draw(time) {
      const ctx = this.ctx;
      const cols = 52;
      const rows = 24;
      const fieldWidth = this.width * 0.88;
      const fieldHeight = this.height * 0.78;
      const cellWidth = fieldWidth / cols;
      const cellHeight = fieldHeight / rows;
      const startX = (this.width - fieldWidth) / 2;
      const startY = (this.height - fieldHeight) / 2 - 12;
      const fontSize = Math.min(cellHeight * 1.08, cellWidth / 0.62);
      ctx.clearRect(0, 0, this.width, this.height);
      ctx.font = `${fontSize}px "Courier New", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const cell = this.cells[row * cols + col];
          if (time > cell.at) { cell.char = cell.next; cell.next = randomChar(); cell.at = time + 100 + Math.random() * 600; }
          const px = Math.min(719, Math.floor((col + 0.5) * 720 / cols));
          const py = Math.min(359, Math.floor((row + 0.5) * 360 / rows));
          const shape = this.mask[(py * 720 + px) * 4 + 3] / 255;
          const shimmer = (Math.sin(time * 0.001 + cell.phase) + 1) / 2;
          const alpha = Math.min(0.96, 0.025 + shimmer * 0.025 + shape * 0.9);
          ctx.fillStyle = shape > 0.12 ? `rgba(226, 232, 255, ${alpha})` : `rgba(185, 204, 235, ${alpha})`;
          ctx.fillText(cell.char, startX + col * cellWidth + cellWidth / 2, startY + row * cellHeight + cellHeight / 2);
        }
      }
      requestAnimationFrame((nextTime) => this.draw(nextTime));
    }
  }

  function renderWorld(index) {
    if (!config.items.length) return;
    const item = config.items[index];
    const copy = document.querySelector(".stage-category");
    const description = document.querySelector(".stage-description");
    if (copy) copy.textContent = item.label;
    if (description) description.textContent = item.description;

    document.querySelectorAll(".halo-image").forEach((image, imageIndex) => {
      const itemIndex = (index + imageIndex - 2 + config.items.length) % config.items.length;
      const source = config.items[itemIndex];
      const angle = -90 + imageIndex * 72;
      const radiusX = Math.min(39, 27 + window.innerWidth / 160);
      const radiusY = Math.min(34, 24 + window.innerWidth / 210);
      image.src = `${root}/${source.image}`;
      image.alt = source.label;
      image.classList.toggle("is-current", itemIndex === index);
      image.style.left = `${50 + Math.cos(angle * Math.PI / 180) * radiusX}%`;
      image.style.top = `${50 + Math.sin(angle * Math.PI / 180) * radiusY}%`;
      image.style.setProperty("--tilt", `${(imageIndex - 2) * 5}deg`);
    });
  }

  function setupControls(ascii) {
    let locked = false;
    const lockButton = document.querySelector("[data-lock]");
    const previous = document.querySelector("[data-previous]");
    const next = document.querySelector("[data-next]");

    function updateControls() {
      if (lockButton) lockButton.textContent = locked ? "🔒 LOCKED" : "🔓 AUTO";
      if (previous) previous.disabled = !locked;
      if (next) next.disabled = !locked;
    }

    lockButton?.addEventListener("click", () => { locked = !locked; updateControls(); });
    previous?.addEventListener("click", () => { if (locked) ascii.next(-1); });
    next?.addEventListener("click", () => { if (locked) ascii.next(1); });
    stage?.addEventListener("click", (event) => {
      if (event.target.closest("button")) return;
      window.location.href = `${root}/${config.items[ascii.index].page}`;
    });
    setInterval(() => { if (!locked) ascii.next(1); }, 4800);
    updateControls();
  }

  function setupAboutPreview() {
    const preview = document.createElement("div");
    preview.className = "about-preview";
    preview.innerHTML = "<img alt=\"\"><span></span>";
    document.body.appendChild(preview);
    const image = preview.querySelector("img");
    const text = preview.querySelector("span");
    document.querySelectorAll(".about-link").forEach((link) => {
      link.addEventListener("mouseenter", () => { image.src = `${root}/${link.dataset.image}`; text.textContent = link.dataset.preview; preview.classList.add("visible"); });
      link.addEventListener("mousemove", (event) => { preview.style.left = `${event.clientX + 18}px`; preview.style.top = `${event.clientY + 18}px`; });
      link.addEventListener("mouseleave", () => preview.classList.remove("visible"));
    });
  }

  document.querySelector(".contact-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const status = document.querySelector(".form-status");
    if (status) status.textContent = "Message saved for now — connect links below are live soon.";
    event.target.reset();
  });

  startMatrixRain();
  const ascii = stage ? new AsciiStage(stage, config.items) : null;
  window.renderWorld = renderWorld;
  renderWorld(0);
  if (ascii) setupControls(ascii);
  setupAboutPreview();
}());
