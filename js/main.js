// ============================================
// MATRIX RAIN BACKGROUND
// ============================================

const matrixCanvas = document.getElementById("matrixCanvas");
const matrixCtx = matrixCanvas.getContext("2d");

let matrixWidth;
let matrixHeight;
let matrixColumns;
let matrixStreams = [];

const matrixColors = [
  "#9BE7FF",
  "#AEEBFF",
  "#C7B5FF",
  "#D8B4FF",
  "#FFB6D9",
  "#FFC1DF",
  "#A8F0D0",
  "#9DEFD2",
  "#FFE6A3",
  "#FFD9A3",
  "#BFD2FF",
  "#E7B8FF"
];

const matrixCharacters =
  // Devanagari
  "अआइईउऊएकखगघचछजझटठडढणतथदधनपफबभमयरलवशसह" +

  // Tamil
  "அஆஇஈஉஊஎஏகசடதநபமயரலவழளறன" +

  // Kannada
  "ಅಆಇಈಉಊಎಏಕಖಗಚಜಟಡತದನಪಬಮಯರಲವಶಸಹ" +

  // Malayalam
  "അആഇഈഉഊഎഏകഗചജടഡതദനപബമയരലവശസഹ" +

  // Telugu
  "అఆఇఈఉఊఎఏకఖగచజటడతదనపబమయరలవశసహ" +

  // English
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ" +
  "abcdefghijklmnopqrstuvwxyz" +

  // Numbers
  "0123456789" +

  // Programming / syntax
  "{}[]()<>/\\|=+-*:;,$#@%&_!?~^" +

  // Math / AI / technical
  "∆∇λπΣΩ∞≈≠≤≥→←↑↓∫√µ" +

  // Small decorative set
  "·•°✦+*░▒";


// --------------------------------------------
// Cursor interaction
// --------------------------------------------

let mouseX = -1000;
let mouseY = -1000;

let targetMouseX = -1000;
let targetMouseY = -1000;

const cursorRadius = 220;
const cursorIntensity = 1.25;

window.addEventListener("mousemove", (event) => {
  targetMouseX = event.clientX;
  targetMouseY = event.clientY;
});

window.addEventListener("mouseleave", () => {
  targetMouseX = -1000;
  targetMouseY = -1000;
});


// --------------------------------------------
// Create rain streams
// --------------------------------------------

function createMatrixStream(x) {
  return {
    x: x,

    // Start at random vertical locations
    y: Math.random() * matrixHeight,

    // Different stream lengths
    length: Math.floor(8 + Math.random() * 22),

    // Different speeds
    speed: 0.35 + Math.random() * 0.75,

    // Character size variation
    fontSize: 12 + Math.random() * 4,

    // Slightly different opacity
    opacity: 0.32 + Math.random() * 0.25,

    // Color for this stream
    color:
      matrixColors[Math.floor(Math.random() * matrixColors.length)],

    // Character refresh offset
    characterOffset: Math.floor(Math.random() * 100),

    // Small chance of being a particularly bright stream
    brightStream: Math.random() < 0.12
  };
}


// --------------------------------------------
// Resize
// --------------------------------------------

function resizeMatrix() {
  matrixWidth = matrixCanvas.width = window.innerWidth;
  matrixHeight = matrixCanvas.height = window.innerHeight;

  const columnWidth = 16;

  matrixColumns = Math.ceil(matrixWidth / columnWidth);

  matrixStreams = [];

  for (let i = 0; i < matrixColumns; i++) {
    matrixStreams.push(
      createMatrixStream(i * columnWidth)
    );
  }
}


// --------------------------------------------
// Draw Matrix rain
// --------------------------------------------

function drawMatrix() {
  matrixCtx.clearRect(
    0,
    0,
    matrixWidth,
    matrixHeight
  );

  // Smooth cursor movement
  mouseX += (targetMouseX - mouseX) * 0.08;
  mouseY += (targetMouseY - mouseY) * 0.08;

  matrixStreams.forEach((stream, streamIndex) => {

    const fontSize = stream.fontSize;

    matrixCtx.font =
      `${fontSize}px "Courier New", monospace`;

    for (let i = 0; i < stream.length; i++) {

      const y =
        stream.y -
        i * fontSize;

      // Don't draw off-screen characters
      if (y < -fontSize || y > matrixHeight + fontSize) {
        continue;
      }

      const x = stream.x;

      // ----------------------------------------
      // Trail fade
      // ----------------------------------------

      const trailPosition =
        1 - i / stream.length;

      let alpha =
        stream.opacity *
        Math.pow(trailPosition, 1.35);

      // The leading character is brighter
      if (i === 0) {
        alpha *= stream.brightStream ? 1.8 : 1.45;
      }

      // ----------------------------------------
      // Cursor proximity
      // ----------------------------------------

      const dx = x - mouseX;
      const dy = y - mouseY;

      const distance =
        Math.sqrt(dx * dx + dy * dy);

      const proximity =
        Math.max(
          0,
          1 - distance / cursorRadius
        );

      // Soft cursor glow
      const cursorGlow =
        Math.pow(proximity, 2.0);

      alpha +=
        cursorGlow *
        cursorIntensity *
        trailPosition;

      alpha = Math.min(alpha, 1);

      // ----------------------------------------
      // Character
      // ----------------------------------------

      const character =
        matrixCharacters[
          Math.floor(
            Math.random() *
            matrixCharacters.length
          )
        ];

      matrixCtx.globalAlpha = alpha;
      matrixCtx.fillStyle = stream.color;

      // Cursor glow
      if (cursorGlow > 0.08) {

        matrixCtx.shadowBlur =
          5 + cursorGlow * 14;

        matrixCtx.shadowColor =
          stream.color;

      } else {

        matrixCtx.shadowBlur = 0;
      }

      matrixCtx.fillText(
        character,
        x,
        y
      );
    }

    // ----------------------------------------
    // Move stream downward
    // ----------------------------------------

    stream.y += stream.speed * 2.2;

    // ----------------------------------------
    // Reset once the complete trail
    // leaves the screen
    // ----------------------------------------

    if (
      stream.y -
      stream.length *
      stream.fontSize >
      matrixHeight
    ) {

      stream.y =
        -Math.random() *
        matrixHeight *
        0.35;

      stream.length =
        Math.floor(
          8 + Math.random() * 22
        );

      stream.speed =
        0.35 + Math.random() * 0.75;

      stream.color =
        matrixColors[
          Math.floor(
            Math.random() *
            matrixColors.length
          )
        ];

      stream.brightStream =
        Math.random() < 0.12;
    }
  });

  matrixCtx.globalAlpha = 1;
  matrixCtx.shadowBlur = 0;

  requestAnimationFrame(drawMatrix);
}


// --------------------------------------------
// Start Matrix
// --------------------------------------------

window.addEventListener(
  "resize",
  resizeMatrix
);

resizeMatrix();
drawMatrix();


// ============================================
// ASCII ART INSTALLATIONS
// ============================================

class ASCIIArt {

  constructor(canvas, artworks) {

    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");

    this.artworks = artworks;

    this.currentArtwork = 0;
    this.nextArtwork = 1;

    this.progress = 1;

    this.transitionDuration = 1100;
    this.displayDuration = 3000;

    this.lastChange = performance.now();

    this.resize();

    window.addEventListener(
      "resize",
      () => this.resize()
    );

    this.animate();
  }


  resize() {

    const rect =
      this.canvas.getBoundingClientRect();

    this.canvas.width =
      rect.width * window.devicePixelRatio;

    this.canvas.height =
      rect.height * window.devicePixelRatio;

    this.ctx.setTransform(
      window.devicePixelRatio,
      0,
      0,
      window.devicePixelRatio,
      0,
      0
    );
  }


  getArtworkPoints(artwork) {

    const points = [];

    for (
      let row = 0;
      row < artwork.length;
      row++
    ) {

      for (
        let col = 0;
        col < artwork[row].length;
        col++
      ) {

        if (
          artwork[row][col] !== " "
        ) {

          points.push({
            x: col,
            y: row
          });
        }
      }
    }

    return points;
  }


  drawArtwork(artwork, opacity) {

    const rect =
      this.canvas.getBoundingClientRect();

    const points =
      this.getArtworkPoints(artwork);

    if (!points.length) return;

    const rows = artwork.length;
    const cols = artwork[0].length;

    const cellWidth =
      rect.width / (cols + 2);

    const cellHeight =
      rect.height / (rows + 2);

    this.ctx.font =
      `${Math.min(cellWidth, cellHeight) * 0.9}px monospace`;

    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "middle";

    points.forEach((point) => {

      const x =
        cellWidth * (point.x + 1.5);

      const y =
        cellHeight * (point.y + 1.5);

      const characters =
        ["·", ":", "+", "*", "░", "▒", "█"];

      const character =
        characters[
          Math.floor(
            Math.random() *
            characters.length
          )
        ];

      this.ctx.globalAlpha =
        opacity *
        (0.55 + Math.random() * 0.45);

      this.ctx.fillStyle =
        "#D8F5FF";

      this.ctx.fillText(
        character,
        x,
        y
      );
    });
  }


  animate() {

    const now =
      performance.now();

    const elapsed =
      now - this.lastChange;

    this.ctx.clearRect(
      0,
      0,
      this.canvas.width,
      this.canvas.height
    );

    if (
      elapsed >
      this.displayDuration
    ) {

      this.progress =
        Math.min(
          1,
          (elapsed - this.displayDuration) /
          this.transitionDuration
        );

      const fade =
        Math.sin(
          this.progress * Math.PI
        );

      this.drawArtwork(
        this.artworks[this.currentArtwork],
        1 - fade
      );

      this.drawArtwork(
        this.artworks[this.nextArtwork],
        fade
      );

      if (this.progress >= 1) {

        this.currentArtwork =
          this.nextArtwork;

        this.nextArtwork =
          (this.nextArtwork + 1) %
          this.artworks.length;

        this.lastChange = now;
        this.progress = 0;
      }

    } else {

      this.drawArtwork(
        this.artworks[this.currentArtwork],
        1
      );
    }

    this.ctx.globalAlpha = 1;

    requestAnimationFrame(
      () => this.animate()
    );
  }
}


// ============================================
// Artwork masks
// ============================================

const professionalArt = [

  [
    "   █████   ",
    "  ██   ██  ",
    " ██     ██ ",
    " ██     ██ ",
    " ██     ██ ",
    " ██     ██ ",
    "  ██   ██  ",
    "   █████   "
  ],

  [
    "    ████████    ",
    "  ██        ██  ",
    " ██  ▄▄▄▄▄   ██ ",
    " ██  █████   ██ ",
    " ██          ██ ",
    "  ██        ██  ",
    "    ████████    "
  ],

  [
    "       ●       ",
    "      /|\\      ",
    "   ●───●───●   ",
    "   │   │   │   ",
    "   ●───●───●   ",
    "      /|\\      ",
    "       ●       "
  ],

  [
    "  ┌──────────┐ ",
    "  │ $ npm run│ ",
    "  │ > build  │ ",
    "  │ > deploy │ ",
    "  └──────────┘ "
  ]
];


const personalArt = [

  [
    "   █████   ",
    "  ██   ██  ",
    " ██     ██ ",
    " ██     ██ ",
    " ██     ██ ",
    " ██     ██ ",
    "  ██   ██  ",
    "   █████   "
  ],

  [
    "    ████    ",
    "   ██  ██   ",
    "  ██    ██  ",
    " ██      ██ ",
    " ██      ██ ",
    "  ██    ██  ",
    "   ██████   "
  ],

  [
    "      ✈      ",
    "   ───┼───   ",
    "      │      ",
    "   ───┼───   ",
    "      │      "
  ],

  [
    "   ┌──────┐  ",
    "   │ ●  ● │  ",
    "   │  ◉   │  ",
    "   │      │  ",
    "   └──────┘  "
  ]
];


// ============================================
// Start ASCII installations
// ============================================

new ASCIIArt(
  document.getElementById("professionalArt"),
  professionalArt
);

new ASCIIArt(
  document.getElementById("personalArt"),
  personalArt
);


// ============================================
// Card tilt
// ============================================

document
  .querySelectorAll(".world-card")
  .forEach((card) => {

    card.addEventListener(
      "mousemove",
      (event) => {

        const rect =
          card.getBoundingClientRect();

        const x =
          event.clientX - rect.left;

        const y =
          event.clientY - rect.top;

        const centerX =
          rect.width / 2;

        const centerY =
          rect.height / 2;

        const rotateX =
          ((y - centerY) / centerY) * -2;

        const rotateY =
          ((x - centerX) / centerX) * 2;

        card.style.transform =
          `perspective(900px)
           rotateX(${rotateX}deg)
           rotateY(${rotateY}deg)
           translateY(-3px)`;
      }
    );


    card.addEventListener(
      "mouseleave",
      () => {

        card.style.transform =
          "";
      }
    );
  });