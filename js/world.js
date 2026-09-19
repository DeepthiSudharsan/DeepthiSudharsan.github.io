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
      this.cols = 48;
      this.rows = 22;
      this.cells = [];
      for (let i = 0; i < this.cols * this.rows; i++) this.cells.push({ char: randomChar(), next: randomChar(), at: 0, phase: Math.random() * Math.PI * 2 });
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
      // Use the same high-resolution approach as the successful 9—5 artwork:
      // draw a clean typographic mark or silhouette first, then reduce it into
      // the ASCII grid.
      if (item.artText) {
        this.drawTextMask(item.artText);
      } else {
        this.drawShape(item.shape);
      }

      const pixels = this.maskCtx.getImageData(0, 0, 720, 360).data;
      this.maskGrid = new Float32Array(this.cols * this.rows);
      const samplesPerCell = 8;

      for (let row = 0; row < this.rows; row++) {
        for (let col = 0; col < this.cols; col++) {
          const left = Math.floor(col * 720 / this.cols);
          const top = Math.floor(row * 360 / this.rows);
          const right = Math.floor((col + 1) * 720 / this.cols);
          const bottom = Math.floor((row + 1) * 360 / this.rows);
          const stepX = Math.max(1, Math.floor((right - left) / samplesPerCell));
          const stepY = Math.max(1, Math.floor((bottom - top) / samplesPerCell));
          let total = 0;
          let count = 0;

          for (let y = top; y < bottom; y += stepY) {
            for (let x = left; x < right; x += stepX) {
              total += pixels[(y * 720 + x) * 4 + 3] / 255;
              count++;
            }
          }

          this.maskGrid[row * this.cols + col] = Math.min(1, total / count * 1.65);
        }
      }
    }

    drawTextMask(text) {
      const ctx = this.maskCtx;
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      let fontSize = text.length > 5 ? 150 : 210;
      ctx.font = `900 ${fontSize}px Arial Black, Arial, sans-serif`;

      while (ctx.measureText(text).width > 620) {
        fontSize -= 5;
        ctx.font = `900 ${fontSize}px Arial Black, Arial, sans-serif`;
      }

      ctx.fillText(text, 360, 180 + fontSize * 0.03);
    }

    drawAsciiShape(shape) {
      /*
         Kept as a reference for the shape vocabulary. The active artwork is
         now generated by drawShape(), which produces smoother silhouettes.
      */
      const templates = {
        package: [
          "       ###########       ",
          "     ###         ###     ",
          "   ###               ###   ",
          "  #######################  ",
          "  #          #          #  ",
          "  #          #          #  ",
          "  #          #          #  ",
          "  #          #          #  ",
          "  #          #          #  ",
          "  #######################  "
        ],
        research: [
          "          #######          ",
          "       ###       ###       ",
          "     ##             ##     ",
          "    ##               ##    ",
          "    ##               ##    ",
          "     ##             ##     ",
          "       ###       ###       ",
          "          #######          ",
          "              ####         ",
          "                 #######   "
        ],
        podcast: [
          "           #####           ",
          "        ###     ###        ",
          "       #           #       ",
          "       #           #       ",
          "       #           #       ",
          "       #           #       ",
          "       #           #       ",
          "        ###     ###        ",
          "           #####           ",
          "      ####       ####      ",
          "          #######          ",
          "            ###            ",
          "       ###########         "
        ],
        mentorship: [
          "       ####       ####     ",
          "      ######     ######    ",
          "      ######     ######    ",
          "       ####       ####     ",
          "                         ",
          "     ########   ########   ",
          "   ############ ############",
          "   #######        #######  ",
          "   #######        #######  ",
          "    #####          #####   "
        ],
        award: [
          "        #############      ",
          "       ##           ##      ",
          "       ##           ##      ",
          "        #############       ",
          "          #########         ",
          "            #####           ",
          "            #####           ",
          "       ###############      ",
          "      #################     "
        ],
        travel: [
          "             ##            ",
          "             ##            ",
          "             ##            ",
          "             ##            ",
          " ##############            ",
          "       ###########          ",
          "             #######        ",
          "             ##            ",
          "             ##            ",
          "             ##            "
        ],
        books: [
          "  ######################   ",
          "  #                    #   ",
          "  ######################   ",
          "  ######################   ",
          "  #                    #   ",
          "  ######################   ",
          "  ######################   ",
          "  #                    #   ",
          "  ######################   "
        ],
        community: [
          "            ####            ",
          "           ######           ",
          "           ######           ",
          "            ####            ",
          "  ####                  #### ",
          " ######                ######",
          " ######                ######",
          "  ####                  #### ",
          "        ############        ",
          "      ################      "
        ],
        hobbies: [
          "             ##             ",
          "             ##             ",
          "       ##    ####    ##     ",
          "        ##  ######  ##      ",
          "  ############ ############  ",
          "   ########################  ",
          "        ##  ######  ##      ",
          "       ##    ####    ##     ",
          "             ##             ",
          "             ##             "
        ]
      };

      const template = templates[shape] || templates.hobbies;
      const width = Math.max(...template.map((row) => row.length));
      const height = template.length;
      const cellSize = Math.min(720 / (width + 2), 360 / (height + 2));
      const startX = (720 - width * cellSize) / 2;
      const startY = (360 - height * cellSize) / 2;

      template.forEach((row, rowIndex) => {
        [...row].forEach((character, columnIndex) => {
          if (character !== " ") {
            this.maskCtx.fillRect(startX + columnIndex * cellSize, startY + rowIndex * cellSize, cellSize + 1, cellSize + 1);
          }
        });
      });
    }

    drawShape(shape) {
      const ctx = this.maskCtx;
      ctx.strokeStyle = "#fff";
      ctx.fillStyle = "#fff";
      ctx.lineWidth = 26;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const line = (x1, y1, x2, y2) => {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      };

      const circle = (x, y, radius, fill = false) => {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        fill ? ctx.fill() : ctx.stroke();
      };

      switch (shape) {
        case "package":
          ctx.strokeRect(220, 96, 280, 190);
          line(220, 96, 360, 156);
          line(500, 96, 360, 156);
          line(360, 156, 360, 286);
          break;
        case "research":
          circle(312, 148, 96);
          line(380, 218, 500, 306);
          break;
        case "podcast":
          ctx.beginPath();
          ctx.roundRect(288, 62, 144, 218, 72);
          ctx.stroke();
          line(360, 280, 360, 324);
          line(292, 324, 428, 324);
          ctx.beginPath();
          ctx.arc(360, 182, 132, 0.2, Math.PI - 0.2);
          ctx.stroke();
          break;
        case "mentorship":
          circle(292, 120, 48, true);
          circle(428, 120, 48, true);
          ctx.beginPath();
          ctx.arc(292, 286, 104, Math.PI, Math.PI * 2);
          ctx.arc(428, 286, 104, Math.PI, Math.PI * 2);
          ctx.stroke();
          line(292, 168, 292, 226);
          line(428, 168, 428, 226);
          break;
        case "award":
          ctx.beginPath();
          ctx.moveTo(270, 94);
          ctx.lineTo(450, 94);
          ctx.lineTo(426, 204);
          ctx.quadraticCurveTo(360, 270, 294, 204);
          ctx.closePath();
          ctx.stroke();
          line(360, 270, 360, 312);
          ctx.fillRect(278, 312, 164, 24);
          break;
        case "travel":
          ctx.beginPath();
          ctx.moveTo(180, 208);
          ctx.lineTo(540, 150);
          ctx.lineTo(400, 210);
          ctx.lineTo(540, 270);
          ctx.lineTo(180, 208);
          ctx.closePath();
          ctx.stroke();
          line(306, 188, 270, 76);
          line(306, 188, 270, 340);
          break;
        case "books":
          ctx.strokeRect(196, 214, 328, 74);
          ctx.strokeRect(224, 136, 300, 74);
          ctx.strokeRect(196, 58, 328, 74);
          line(244, 96, 470, 96);
          line(270, 174, 470, 174);
          line(242, 252, 470, 252);
          break;
        case "community":
          circle(360, 92, 44, true);
          circle(232, 194, 40, true);
          circle(488, 194, 40, true);
          circle(360, 286, 42, true);
          line(330, 124, 258, 166);
          line(390, 124, 462, 166);
          line(266, 224, 330, 266);
          line(454, 224, 390, 266);
          break;
        case "hobbies":
        default:
          ctx.beginPath();
          for (let point = 0; point < 16; point++) {
            const radius = point % 2 === 0 ? 132 : 56;
            const angle = -Math.PI / 2 + point * Math.PI / 8;
            const x = 360 + Math.cos(angle) * radius;
            const y = 190 + Math.sin(angle) * radius;
            point === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.stroke();
          circle(360, 190, 28);
          break;
      }
    }

    next(direction) {
      this.index = (this.index + direction + this.items.length) % this.items.length;
      this.setMask();
      renderWorld(this.index);
    }

    draw(time) {
      const ctx = this.ctx;
      const cols = this.cols;
      const rows = this.rows;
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
          const shape = this.maskGrid[row * cols + col];
          const shimmer = (Math.sin(time * 0.001 + cell.phase) + 1) / 2;
          const alpha = Math.min(0.98, 0.008 + shimmer * 0.012 + shape * 0.96);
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
      const gallery = source.gallery || [source.image];
      const angle = -Math.PI / 2 + imageIndex * (Math.PI * 2 / document.querySelectorAll(".halo-image").length) + orbitRotation;
      const orbitBounds = document.querySelector(".world-stage")?.getBoundingClientRect();
      const radius = Math.min(orbitBounds?.width || 700, orbitBounds?.height || 680) * 0.39;
      const imageSource = `${root}/${gallery[imageIndex % gallery.length]}`;
      if (image.dataset.source !== imageSource) {
        image.src = imageSource;
        image.dataset.source = imageSource;
      }
      image.alt = source.label;
      image.classList.toggle("is-current", itemIndex === index);
      image.style.left = `calc(50% + ${Math.cos(angle) * radius}px)`;
      // Lift the orbit slightly so its lower arc stays clear of the label panel.
      image.style.top = `calc(43% + ${Math.sin(angle) * radius}px)`;
    });
  }

  let orbitRotation = 0;
  let lastOrbitTime = 0;

  function animateOrbit(time) {
    if (lastOrbitTime) orbitRotation += (time - lastOrbitTime) * 0.00018;
    lastOrbitTime = time;
    if (config.items.length) renderWorld(ascii?.index || 0);
    requestAnimationFrame(animateOrbit);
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
  requestAnimationFrame(animateOrbit);
  if (ascii) setupControls(ascii);
  setupAboutPreview();
}());
