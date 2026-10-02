/* Shared interactive engine for professional/index.html and personal/index.html. */

(function () {
  "use strict";

  const page = document.body.dataset.world || "professional";
  const root = document.body.dataset.root || "..";
  const matrix = document.getElementById("worldMatrix");
  const stage = document.getElementById("asciiStage");
  const config = window.WORLD_CONFIG;

  if (!config) return;

  const mentorItem = config.items.find((item) => item.label === "MENTORSHIP");
  if (mentorItem) mentorItem.label = "MENTOR";
  const mentorshipIndex = config.items.findIndex((item) => item.label === "MENTOR");
  const awardsIndex = config.items.findIndex((item) => item.label === "AWARDS & HONORS" || item.label === "AWARDS");
  if (mentorshipIndex >= 0 && awardsIndex > mentorshipIndex) {
    const [awards] = config.items.splice(awardsIndex, 1);
    config.items.splice(mentorshipIndex, 0, awards);
  }

  document.querySelectorAll(".world-footer").forEach((footer) => {
    footer.textContent = "DEEPTHI SUDHARSAN";
  });

  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#%&*+=-:;.,~^<>[]{}·•";
  const matrixCharacters =
    "अआइईउऊएकखगघचछजझटठडढणतथदधनपफबभमयरलवशसह" +
    "அஆஇஈஉஊஎஏகசடதநபமயரலழளறன" +
    "ಅಆಇಈಉಊಎಏಕಖಗಚಜಟಡತದನಪಬಮಯರಲವಶಸಹ" +
    "അആഇഈഉഊഎഏകഗചജടഡതദനപബമയരലവശസഹ" +
    "అఆఇఈఉఊఎఏకఖగచజటడతదనపబమయరలవశసహ" +
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789" +
    "{}[]()<>/\\|=+-*:;,$#@%&_!?~^∆∇λπΣΩ∞≈≠≤≥→←↑↓∫√µ·•°✦+*░▒";
  const pastel = [
    "#9BE7FF", "#AEEBFF", "#C7B5FF", "#D8B4FF", "#FFB6D9", "#FFC1DF",
    "#A8F0D0", "#9DEFD2", "#FFE6A3", "#FFD9A3", "#BFD2FF", "#E7B8FF"
  ];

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
          ctx.fillText(matrixCharacters[Math.floor(Math.random() * matrixCharacters.length)], x, y);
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
      const savedIndex = page === "professional" ? NaN : Number.parseInt(window.localStorage.getItem(`deepthi:${page}:category`), 10);
      this.index = Number.isInteger(savedIndex) && savedIndex >= 0 && savedIndex < items.length ? savedIndex : 0;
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
      if (item.template) {
        this.drawPersonalTemplate(item.template);
      } else if (item.glyph) {
        this.drawGlyphMask(item.glyph);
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

    drawGlyphMask(glyph) {
      const ctx = this.maskCtx;
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      let fontSize = 250;
      ctx.font = `${fontSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;

      while (ctx.measureText(glyph).width > 560) {
        fontSize -= 5;
        ctx.font = `${fontSize}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
      }

      ctx.fillText(glyph, 360, 180);
    }

    drawPersonalTemplate(type) {
      const templates = {
        travel: [
          "                 ##                 ",
          "                 ##                 ",
          "                ####                ",
          "                ####                ",
          "####################                ",
          "###############################     ",
          "       ###########################  ",
          "                 ####               ",
          "                 ####               ",
          "                ######              ",
          "               ########             "
        ],
        books: [
          "     ################    ################     ",
          "   ####################  ####################   ",
          "  #####################  #####################  ",
          " #######################  ####################### ",
          "########################  ########################",
          "########################  ########################",
          "########################  ########################",
          " #######################  ####################### ",
          "  #####################  #####################  ",
          "   ####################  ####################   ",
          "     ################    ################     "
        ],
        community: [
          "       ######        ######        ######       ",
          "      ########      ########      ########      ",
          "      ########      ########      ########      ",
          "       ######        ######        ######       ",
          "                                             ",
          "    ##########      ##########      ##########  ",
          "  ##############  ##############  ##############",
          " ###############  ###############  ###############",
          "  ##############  ##############  ##############",
          "    ##########      ##########      ##########  "
        ],
        hobbies: [
          "          ##################          ",
          "      ##########################      ",
          "    ##############################    ",
          "  ###########      ##################  ",
          " ##########     ######     ########## ",
          "##########     ########     ##########",
          "##########     ##########    #########",
          " ##########      ######     ########  ",
          "  ##################################  ",
          "    ##############################    ",
          "       ########################       "
        ]
      };

      const template = templates[type] || templates.hobbies;
      const width = Math.max(...template.map((row) => row.length));
      const cellSize = Math.min(720 / (width + 2), 360 / (template.length + 2));
      const startX = (720 - width * cellSize) / 2;
      const startY = (360 - template.length * cellSize) / 2;

      template.forEach((row, rowIndex) => {
        [...row].forEach((character, columnIndex) => {
          if (character !== " ") {
            this.maskCtx.fillRect(startX + columnIndex * cellSize, startY + rowIndex * cellSize, cellSize + 1, cellSize + 1);
          }
        });
      });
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

      const polygon = (points, fill = false) => {
        ctx.beginPath();
        points.forEach(([x, y], index) => {
          if (index === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.closePath();
        fill ? ctx.fill() : ctx.stroke();
      };

      switch (shape) {
        case "background":
          // Two open columns represent education and work experience.
          ctx.strokeRect(188, 92, 132, 190);
          ctx.strokeRect(400, 92, 132, 190);
          line(212, 132, 296, 132);
          line(424, 132, 508, 132);
          line(212, 174, 296, 174);
          line(424, 174, 508, 174);
          line(212, 216, 296, 216);
          line(424, 216, 508, 216);
          break;
        case "package":
          // A three-dimensional product box rather than a flat rectangle.
          polygon([[360, 58], [510, 116], [360, 178], [210, 116]]);
          polygon([[210, 116], [360, 178], [360, 314], [210, 250]]);
          polygon([[360, 178], [510, 116], [510, 250], [360, 314]]);
          line(360, 178, 360, 314);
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
          // Two people, a shared baseline, and a visible exchange between them.
          circle(278, 106, 43, true);
          circle(442, 106, 43, true);
          ctx.beginPath();
          ctx.arc(278, 280, 108, Math.PI, Math.PI * 2);
          ctx.arc(442, 280, 108, Math.PI, Math.PI * 2);
          ctx.stroke();
          line(326, 184, 394, 184);
          line(380, 170, 394, 184);
          line(380, 198, 394, 184);
          break;
        case "award":
          // Trophy cup, handles, stem, and weighted base.
          ctx.beginPath();
          ctx.moveTo(292, 76);
          ctx.lineTo(428, 76);
          ctx.lineTo(414, 180);
          ctx.quadraticCurveTo(360, 244, 306, 180);
          ctx.closePath();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(285, 126, 45, Math.PI / 2, Math.PI * 1.5);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(435, 126, 45, -Math.PI / 2, Math.PI / 2);
          ctx.stroke();
          line(360, 244, 360, 304);
          ctx.fillRect(276, 304, 168, 28);
          break;
        case "travel":
          // A bold filled airplane reads at ASCII resolution much better.
          polygon([[164, 198], [316, 182], [286, 72], [316, 82], [376, 178], [550, 154], [576, 174], [402, 216], [470, 294], [432, 286], [354, 228], [238, 258], [260, 218]], true);
          break;
        case "openbook":
          // An open book with a strong centre seam and bookmark.
          polygon([[360, 112], [214, 76], [174, 276], [360, 316], [546, 276], [506, 76]], false);
          line(360, 112, 360, 316);
          break;
        case "suitcase":
          // Suitcase with a handle, latch and two strong travel straps.
          ctx.beginPath();
          ctx.roundRect(214, 106, 292, 194, 24);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(360, 104, 58, Math.PI, 0);
          ctx.stroke();
          line(288, 112, 288, 292);
          line(432, 112, 432, 292);
          ctx.fillRect(342, 184, 36, 42);
          line(250, 302, 250, 326);
          line(470, 302, 470, 326);
          break;
        case "library":
          // A compact bookshelf: shelves plus distinct upright books.
          ctx.strokeRect(180, 74, 360, 252);
          line(180, 150, 540, 150);
          line(180, 226, 540, 226);
          [220, 268, 322, 382, 430, 480].forEach((x, index) => {
            const top = index % 2 === 0 ? 90 : 166;
            const height = index % 2 === 0 ? 60 : 54;
            ctx.fillRect(x, top, 28, height);
          });
          [238, 300, 362, 424, 496].forEach((x, index) => {
            const top = index % 2 === 0 ? 242 : 88;
            const height = index % 2 === 0 ? 62 : 58;
            ctx.fillRect(x, top, 22, height);
          });
          break;
        case "chat":
          // Two overlapping speech bubbles read as conversation and meetups.
          ctx.beginPath();
          ctx.roundRect(168, 82, 246, 142, 28);
          ctx.stroke();
          polygon([[214, 224], [214, 274], [278, 224]], true);
          ctx.beginPath();
          ctx.roundRect(306, 144, 246, 142, 28);
          ctx.stroke();
          polygon([[472, 286], [472, 326], [420, 286]], true);
          break;
        case "community":
          // Keep the old name as a compatibility alias for this new mark.
          polygon([[156, 156], [246, 156], [326, 218], [360, 198], [394, 218], [474, 156], [564, 156], [516, 252], [426, 252], [360, 302], [294, 252], [204, 252]], true);
          break;
        case "camera":
          // Camera body, raised viewfinder, lens, and flash.
          ctx.beginPath();
          ctx.roundRect(178, 116, 364, 198, 28);
          ctx.stroke();
          ctx.beginPath();
          ctx.roundRect(274, 78, 104, 52, 14);
          ctx.stroke();
          ctx.strokeRect(438, 140, 52, 34);
          circle(360, 216, 78);
          circle(360, 216, 48);
          break;
        case "hobbies":
        default:
          // A palette gives hobbies a warmer, more creative signal than a star.
          ctx.beginPath();
          ctx.moveTo(220, 186);
          ctx.quadraticCurveTo(220, 76, 360, 66);
          ctx.quadraticCurveTo(510, 70, 520, 194);
          ctx.quadraticCurveTo(514, 252, 454, 246);
          ctx.arc(412, 210, 29, 0, Math.PI * 2, true);
          ctx.quadraticCurveTo(360, 324, 282, 270);
          ctx.quadraticCurveTo(220, 236, 220, 186);
          ctx.closePath();
          ctx.stroke();
          circle(292, 146, 14, true);
          circle(346, 116, 14, true);
          circle(402, 132, 14, true);
          break;
      }
    }

    next(direction) {
      this.index = (this.index + direction + this.items.length) % this.items.length;
      if (page !== "professional") window.localStorage.setItem(`deepthi:${page}:category`, String(this.index));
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

  class AsciiCategoryArt {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.text = "";
      this.cols = 48;
      this.rows = 7;
      this.cells = Array.from({ length: this.cols * this.rows }, () => ({ char: randomChar(), phase: Math.random() * Math.PI * 2 }));
      this.patterns = {
        A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
        B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
        C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
        D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
        E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
        F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
        G: ["01111", "10000", "10000", "10111", "10001", "10001", "01111"],
        H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
        I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
        J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
        K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
        L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
        M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
        N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
        O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
        P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
        Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
        R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
        S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
        T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
        U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
        V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
        W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
        X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
        Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
        Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
        "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"]
      };
      this.mask = [];
      this.resize();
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

    setText(text) {
      this.text = text.toUpperCase();
      this.canvas.setAttribute("aria-label", `${text} category`);
      const lines = this.text === "MENTOR"
        ? ["MENTOR"]
        : this.text === "MEETUPS / PEOPLE"
          ? ["MEETUPS", "PEOPLE"]
          : [this.text];
      this.asciiLines = [];
      lines.forEach((line, lineIndex) => {
        const source = line.split("").map((letter) => this.patterns[letter] || ["00000", "00000", "00000", "00000", "00000", "00000", "00000"]);
        const patternRows = lines.length === 1 ? [0, 1, 2, 3, 4, 5, 6] : [0, 3, 6];
        patternRows.forEach((patternRow) => {
          this.asciiLines.push(source.map((glyph) => glyph[patternRow]).join(" ").replaceAll("0", " ").replaceAll("1", "#"));
        });
        if (lineIndex < lines.length - 1) this.asciiLines.push("");
      });
    }

    draw(time) {
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const lineHeight = this.height / Math.max(1, this.asciiLines.length);
      ctx.font = `700 ${Math.max(8, Math.min(13, lineHeight * 0.78))}px "Courier New", monospace`;
      this.asciiLines.forEach((line, index) => {
        const shimmer = (Math.sin(time * 0.0015 + index) + 1) / 2;
        const displayLine = line.replace(/#/g, (_, characterIndex) => (Math.floor(time * 0.001 + characterIndex) % 13 === 0 ? "@" : "#"));
        ctx.fillStyle = `rgba(226, 232, 255, ${0.78 + shimmer * 0.18})`;
        ctx.fillText(displayLine, this.width / 2, (index + 0.5) * lineHeight);
      });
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

  }

  function renderCategoryPanel(item) {
    const panel = document.querySelector(".category-panel");
    const title = document.querySelector("[data-category-title]");
    const intro = document.querySelector("[data-category-intro]");
    const kicker = document.querySelector("[data-category-kicker]");
    const items = document.querySelector("[data-category-items]");
    const showcase = document.querySelector("[data-research-showcase]");
    const mentorshipShowcase = document.querySelector("[data-mentorship-showcase]");
    const awardsShowcase = document.querySelector("[data-awards-showcase]");
    const backgroundShowcase = document.querySelector("[data-background-showcase]");
    const mentorshipStats = document.querySelector("[data-mentorship-stats]");
    const mentorshipCountries = document.querySelector("[data-mentorship-countries]");
    const mentorshipProfiles = document.querySelector("[data-mentorship-profiles]");
    const mentorshipTestimonials = document.querySelector("[data-mentorship-testimonials]");
    const standardContent = document.querySelector(".category-content");
    const papers = document.querySelector("[data-research-papers]");
    const talks = document.querySelector("[data-research-talks]");
    const reviewing = document.querySelector("[data-research-reviewing]");

    const content = item.content || { intro: item.description, items: [] };
    const isResearch = item.special === "research";
    const isMentorship = Boolean(content.mentorship);
    const isAwards = item.label === "AWARDS AND HONORS" || item.label === "AWARDS & HONORS";
    const isBackground = item.special === "background";
    if (showcase) showcase.hidden = !isResearch;
    if (mentorshipShowcase) mentorshipShowcase.hidden = !isMentorship;
    if (awardsShowcase) awardsShowcase.hidden = !isAwards;
    if (backgroundShowcase) backgroundShowcase.hidden = !isBackground;
    const talksShowcase = document.querySelector("[data-talks-showcase]");
    if (talksShowcase) talksShowcase.hidden = item.special !== "talks";
    if (standardContent) standardContent.hidden = isResearch || isMentorship || isAwards || isBackground || item.special === "talks";
    if (title) title.textContent = item.label;
    if (intro) intro.textContent = content.intro;
    if (kicker) kicker.textContent = item.label;
    if (items) {
      items.innerHTML = "";
      (content.items || []).forEach(([heading, detail]) => {
        const entry = document.createElement("div");
        entry.className = "category-item";
        const entryHeading = document.createElement("strong");
        const entryDetail = document.createElement("span");
        entryHeading.textContent = heading;
        entryDetail.textContent = detail;
        entry.append(entryHeading, entryDetail);
        items.appendChild(entry);
      });
    }

    if (isBackground && backgroundShowcase) {
      const education = backgroundShowcase.querySelector("[data-background-education]");
      const work = backgroundShowcase.querySelector("[data-background-work]");
      const renderBackground = (target, entries = []) => {
        if (!target) return;
        target.replaceChildren();
        entries.forEach((entry) => {
          const row = document.createElement("div");
          row.className = "background-entry";
          const period = document.createElement("dt");
          period.textContent = entry.period;
          const detail = document.createElement("dd");
          if (entry.image) {
            const image = document.createElement("img");
            image.src = `${root}/${entry.image}`;
            image.alt = `${entry.detail} logo`;
            image.className = "background-logo";
            detail.append(image);
          }
          const title = document.createElement("strong");
          title.textContent = entry.title;
          const organization = document.createElement("span");
          organization.textContent = entry.detail;
          detail.append(title, organization);
          row.append(period, detail);
          target.append(row);
        });
      };
      renderBackground(education, content.background?.education);
      renderBackground(work, content.background?.work);
    }
    if (isMentorship && mentorshipShowcase) {
      const mentorship = content.mentorship;
      const stats = mentorship.stats;
      mentorshipStats.innerHTML = "";
      const countryBreakdown = mentorship.countries.map((country) => `${country.flag} ${country.name} · ${country.count}`).join(" · ");
      const testimonialTotal = mentorship.testimonials.length;
      [["STUDENTS", stats.students, stats.studentsByPlatform.join(" · ")], ["HOURS TAUGHT", stats.hours, stats.hoursByPlatform.join(" · ")], ["COUNTRIES", stats.countries, countryBreakdown], ["RATING · 62 REVIEWS", stats.rating, stats.ratingBreakdown.join(" · ")], ["TESTIMONIALS", testimonialTotal, "Preply · 4 · Topmate · 55 · Unstop · 1"]].forEach(([label, value, tooltip]) => {
        const card = document.createElement("div");
        card.className = "mentorship-stat";
        if (tooltip) {
          card.dataset.tooltip = tooltip;
          card.title = tooltip;
        }
        const number = document.createElement("strong");
        number.textContent = value;
        const caption = document.createElement("span");
        caption.textContent = label;
        card.append(number, caption);
        mentorshipStats.appendChild(card);
      });
      const updated = document.createElement("span");
      updated.className = "mentorship-updated";
      updated.textContent = `STATS LAST UPDATED · ${stats.updated}`;
      mentorshipStats.appendChild(updated);

      mentorshipCountries.innerHTML = "";
      mentorship.countries.forEach((country) => {
        const entry = document.createElement("div");
        entry.className = "mentorship-country";
        entry.innerHTML = `<span class="mentorship-flag" aria-hidden="true">${country.flag}</span><strong>${country.count}</strong><span>${country.name}</span>`;
        mentorshipCountries.appendChild(entry);
      });

      mentorshipProfiles.innerHTML = "";
      mentorship.profiles.forEach((profile) => {
        const card = document.createElement("a");
        card.className = "mentorship-profile";
        card.href = profile.href;
        card.target = "_blank";
        card.rel = "noreferrer";
        card.innerHTML = `<strong>${profile.name} ↗</strong><span>${profile.detail}</span><em>BOOK A SESSION</em>`;
        mentorshipProfiles.appendChild(card);
      });

      let testimonialPage = 0;
      const testimonialsPerPage = 8;
      const renderTestimonials = () => {
        const totalPages = Math.max(1, Math.ceil(mentorship.testimonials.length / testimonialsPerPage));
        testimonialPage = Math.min(testimonialPage, totalPages - 1);
        mentorshipTestimonials.innerHTML = "";
        const label = document.createElement("div");
        label.className = "mentorship-section-label";
        label.textContent = "TESTIMONIALS";
        mentorshipTestimonials.appendChild(label);
        const start = testimonialPage * testimonialsPerPage;
        const pageTestimonials = mentorship.testimonials.slice(start, start + testimonialsPerPage);
        pageTestimonials.forEach((testimonial) => {
          const card = document.createElement("article");
          card.className = "mentorship-testimonial";
          const quote = document.createElement("p");
          quote.textContent = `“${testimonial.quote}”`;
          const footer = document.createElement("footer");
          const person = document.createElement("strong");
          const details = document.createElement("span");
          person.textContent = testimonial.name;
          details.textContent = `${testimonial.country} · ${testimonial.platform} · ${testimonial.rating} · ${testimonial.date}`;
          footer.append(person, details);
          card.append(quote, footer);
          mentorshipTestimonials.appendChild(card);
        });
        for (let index = pageTestimonials.length; index < testimonialsPerPage; index += 1) {
          const spacer = document.createElement("article");
          spacer.className = "mentorship-testimonial mentorship-testimonial-spacer";
          spacer.setAttribute("aria-hidden", "true");
          mentorshipTestimonials.appendChild(spacer);
        }
        const controls = document.createElement("div");
        controls.className = "mentorship-testimonial-controls";
        const previous = document.createElement("button");
        const next = document.createElement("button");
        const page = document.createElement("span");
        previous.type = next.type = "button";
        previous.textContent = "‹";
        next.textContent = "›";
        page.textContent = `PAGE ${testimonialPage + 1}/${totalPages} · ${testimonialTotal} TOTAL`;
        previous.disabled = testimonialPage === 0;
        next.disabled = testimonialPage === totalPages - 1;
        const changeTestimonialPage = (direction, event) => {
          event.preventDefault();
          const scrollPosition = window.scrollY;
          event.currentTarget.blur();
          testimonialPage += direction;
          document.documentElement.style.scrollBehavior = "auto";
          renderTestimonials();
          window.scrollTo(0, scrollPosition);
          requestAnimationFrame(() => window.scrollTo(0, scrollPosition));
          window.setTimeout(() => { document.documentElement.style.scrollBehavior = ""; }, 0);
        };
        previous.addEventListener("click", (event) => changeTestimonialPage(-1, event));
        next.addEventListener("click", (event) => changeTestimonialPage(1, event));
        controls.append(previous, page, next);
        mentorshipTestimonials.appendChild(controls);
        if (!mentorshipTestimonials.dataset.lockedHeight) {
          mentorshipTestimonials.dataset.lockedHeight = "true";
          mentorshipTestimonials.style.minHeight = `${mentorshipTestimonials.offsetHeight}px`;
        }
      };
      renderTestimonials();
    }

    if (isResearch) {
      const addListItem = (parent, entryData) => {
        const [heading, detail] = Array.isArray(entryData)
          ? entryData
          : [entryData.title, entryData.detail];
        const entry = document.createElement("article");
        entry.className = "research-entry";
        if (entryData.image) {
          const image = document.createElement("img");
          image.src = `${root}/${entryData.image}`;
          image.alt = `${heading} talk`;
          entry.appendChild(image);
          entry.classList.add("research-talk");
          entry.tabIndex = 0;
          entry.setAttribute("aria-label", `${heading} preview`);
        }
        const entryHeading = document.createElement("strong");
        const entryDetail = document.createElement("span");
        entryHeading.textContent = heading;
        entryDetail.textContent = detail;
        entry.append(entryHeading);
        if (!entryData.image) entry.appendChild(entryDetail);
        parent.appendChild(entry);
      };

      if (papers) {
        papers.innerHTML = "";
        content.papers.forEach((paper) => {
          const card = document.createElement("article");
          card.className = "research-paper";
          const image = document.createElement("img");
          image.src = `${root}/${paper.image}`;
          image.alt = "";
          const body = document.createElement("div");
          const title = document.createElement("strong");
          const meta = document.createElement("span");
          const authors = document.createElement("span");
          title.textContent = paper.title;
          meta.textContent = paper.meta;
          authors.className = "research-authors";
          authors.textContent = paper.authors || "Authors listed in the linked publication record.";
          body.append(title, meta, authors);
          if (paper.href && paper.href !== "#") {
            const link = document.createElement("a");
            link.href = paper.href;
            link.target = "_blank";
            link.rel = "noreferrer";
            link.textContent = paper.linkLabel || "READ PAPER ↗";
            body.append(link);
          }
          if (paper.poster) {
            const poster = document.createElement("a");
            poster.href = `${root}/${paper.poster}`;
            poster.target = "_blank";
            poster.rel = "noreferrer";
            poster.textContent = "POSTER ↗";
            poster.className = "research-poster-link";
            body.append(poster);
          }
          card.append(image, body);
          papers.appendChild(card);
        });
      }
      [ [talks, content.talks], [reviewing, content.reviewing] ].forEach(([parent, entries]) => {
        if (!parent) return;
        parent.innerHTML = "";
        entries.forEach((entry) => addListItem(parent, entry));
      });
    }
  }

  function setupControls(ascii) {
    const previous = document.querySelector("[data-previous]");
    const next = document.querySelector("[data-next]");

    function updateControls() {
      if (previous) previous.disabled = false;
      if (next) next.disabled = false;
      renderCategoryPanel(config.items[ascii.index]);
    }

    previous?.addEventListener("click", () => { ascii.next(-1); updateControls(); });
    next?.addEventListener("click", () => { ascii.next(1); updateControls(); });
    updateControls();
  }

  function setupTalkPreview() {
    const preview = document.createElement("aside");
    preview.className = "research-talk-preview";
    preview.innerHTML = "<button type=\"button\" aria-label=\"Close image preview\">×</button><img alt=\"\"><strong></strong>";
    document.body.appendChild(preview);
    const image = preview.querySelector("img");
    const title = preview.querySelector("strong");
    const close = preview.querySelector("button");
    let pinned = false;

    const show = (entry) => {
      const source = entry.querySelector("img");
      const heading = entry.querySelector("strong");
      if (!source) return;
      image.src = source.src;
      image.alt = source.alt;
      title.textContent = heading?.textContent || "Research talk";
      preview.classList.add("visible");
    };
    const hide = () => {
      if (!pinned) preview.classList.remove("visible");
    };

    document.addEventListener("mouseover", (event) => {
      const entry = event.target.closest(".research-talk");
      if (entry && !entry.contains(event.relatedTarget)) show(entry);
    });
    document.addEventListener("mouseout", (event) => {
      const entry = event.target.closest(".research-talk");
      if (entry && !entry.contains(event.relatedTarget)) hide();
    });
    document.addEventListener("click", (event) => {
      const entry = event.target.closest(".research-talk");
      if (!entry) return;
      pinned = !pinned;
      show(entry);
      preview.classList.toggle("pinned", pinned);
      if (!pinned) preview.classList.remove("visible");
    });
    close.addEventListener("click", () => {
      pinned = false;
      preview.classList.remove("visible", "pinned");
    });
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

  function setupHonorsTimeline() {
    const timeline = document.querySelector("[data-honors-timeline]");
    if (!timeline || !window.AWARDS_DATA) return;
    const years = Object.keys(window.AWARDS_DATA).sort((a, b) => Number(b) - Number(a));
    const yearNav = timeline.querySelector("[data-honors-years]");
    const list = timeline.querySelector("[data-honors-list]");
    const selectedYear = timeline.querySelector("[data-honors-selected-year]");
    if (!years.length || !yearNav || !list) return;

    const renderMedia = (media = []) => {
      const wrapper = document.createElement("div");
      wrapper.className = "honor-media";
      media.forEach((item) => {
        if (item.type === "image" && item.src) {
          const figure = document.createElement("figure");
          figure.className = "honor-media-image";
          const image = document.createElement("img");
          image.src = item.src;
          image.alt = item.label || "Award media";
          figure.append(image);
          wrapper.append(figure);
        } else if (item.type === "video" && item.href && item.href !== "#") {
          const match = item.href.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|live\/))([^?&/]+)/);
          if (match) {
            const frame = document.createElement("iframe");
            frame.className = "honor-video";
            frame.src = `https://www.youtube.com/embed/${match[1]}`;
            frame.title = item.label || "Award video";
            frame.loading = "lazy";
            frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
            frame.allowFullscreen = true;
            wrapper.append(frame);
          }
          const link = document.createElement("a");
          link.className = "honor-media-link";
          link.href = item.href;
          link.target = "_blank";
          link.rel = "noreferrer";
          link.textContent = `VIDEO ↗  ${item.label || "Open video"}`;
          wrapper.append(link);
        } else if (["linkedin", "article", "social"].includes(item.type) && item.href && item.href !== "#") {
          const link = document.createElement("a");
          link.className = "honor-media-link";
          link.href = item.href;
          link.target = "_blank";
          link.rel = "noreferrer";
          link.textContent = `${item.type.toUpperCase()} ↗  ${item.label || "Open media"}`;
          wrapper.append(link);
        }
      });
      return wrapper.childElementCount ? wrapper : null;
    };

    const renderYear = (year) => {
      selectedYear.textContent = year;
      list.replaceChildren();
      window.AWARDS_DATA[year].forEach((award) => {
        const card = document.createElement("article");
        card.className = "honor-card";
        const meta = document.createElement("div");
        meta.className = "honor-card-meta";
        meta.textContent = `${award.issuer || "Recognition"} · ${award.date || year}`;
        const title = document.createElement("h2");
        title.textContent = award.title;
        card.append(meta, title);
        if (award.description) {
          const description = document.createElement("p");
          description.textContent = award.description;
          card.append(description);
        }
        const media = renderMedia(award.media);
        if (media) card.append(media);
        list.append(card);
      });
      yearNav.querySelectorAll("button").forEach((button) => {
        const selected = button.dataset.year === year;
        button.classList.toggle("is-selected", selected);
        button.setAttribute("aria-selected", String(selected));
      });
    };

    years.forEach((year) => {
      const button = yearNav.querySelector(`button[data-year="${year}"]`) || document.createElement("button");
      button.type = "button";
      button.className = "honors-year";
      button.dataset.year = year;
      button.textContent = year;
      button.setAttribute("aria-selected", "false");
      button.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        renderYear(year);
      });
      if (!button.parentElement) yearNav.append(button);
    });
    renderYear(years[0]);
  }

  function setupTalksTimeline() {
    const timeline = document.querySelector("[data-talks-timeline]");
    if (!timeline) return;
    const talks = config.items.find((item) => item.special === "talks")?.content?.talks || [];
    const grouped = talks.reduce((groups, talk) => {
      (groups[talk.year] ||= []).push(talk);
      return groups;
    }, {});
    const years = Object.keys(grouped).sort((a, b) => Number(b) - Number(a));
    const yearNav = timeline.querySelector("[data-talks-years]");
    const list = timeline.querySelector("[data-talks-list]");
    const selectedYear = timeline.querySelector("[data-talks-selected-year]");
    if (!years.length || !yearNav || !list || !selectedYear) return;

    const renderYear = (year) => {
      selectedYear.textContent = year;
      list.replaceChildren();
      grouped[year].forEach((talk) => {
        const card = document.createElement("article");
        card.className = "honor-card talk-card";
        if (talk.image) {
          const image = document.createElement("img");
          image.className = "talk-image";
          image.src = `${root}/${talk.image}`;
          image.alt = talk.title;
          card.append(image);
        }
        const title = document.createElement("h2");
        title.textContent = talk.title;
        card.append(title);
        list.append(card);
      });
      yearNav.querySelectorAll("button").forEach((button) => {
        const selected = button.dataset.year === year;
        button.classList.toggle("is-selected", selected);
        button.setAttribute("aria-selected", String(selected));
      });
    };

    years.forEach((year) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "honors-year";
      button.dataset.year = year;
      button.textContent = year;
      button.setAttribute("aria-selected", "false");
      button.addEventListener("click", () => renderYear(year));
      yearNav.append(button);
    });
    renderYear(years[0]);
  }

  document.querySelector(".contact-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const subject = encodeURIComponent(`Portfolio contact from ${data.get("name")}`);
    const body = encodeURIComponent([
      `Name: ${data.get("name")}`,
      `Email: ${data.get("email")}`,
      `Contact number or LinkedIn: ${data.get("contact")}`,
      "",
      String(data.get("message") || "")
    ].join("\n"));
    window.location.href = `mailto:deepthi.sudharsan@gmail.com?subject=${subject}&body=${body}`;
    const status = form.querySelector(".form-status");
    if (status) status.textContent = "Opening your email client…";
  });

  startMatrixRain();
  const ascii = stage ? new AsciiStage(stage, config.items) : null;
  const categoryCanvas = document.querySelector("[data-ascii-category]");
  const categoryArt = categoryCanvas ? new AsciiCategoryArt(categoryCanvas) : null;
  window.renderWorld = renderWorld;
  const originalRenderWorld = renderWorld;
  renderWorld = (index) => {
    originalRenderWorld(index);
    if (categoryArt) categoryArt.setText(config.items[index].label);
  };
  renderWorld(ascii ? ascii.index : 0);
  if (ascii) setupControls(ascii);
  setupTalkPreview();
  setupHonorsTimeline();
  setupTalksTimeline();
}());
