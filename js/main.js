// ============================================
// DEEPTHI SUDHARSAN PORTFOLIO
// MAIN LANDING PAGE
// ============================================


// ============================================
// MATRIX RAIN BACKGROUND
// ============================================

const matrixCanvas = document.getElementById("matrixCanvas");
const matrixCtx = matrixCanvas.getContext("2d");

let matrixWidth;
let matrixHeight;
let matrixColumns;
let matrixStreams = [];


// --------------------------------------------
// Matrix character palette
// Indian scripts + English + numbers + code
// --------------------------------------------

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

  // Math / AI
  "∆∇λπΣΩ∞≈≠≤≥→←↑↓∫√µ" +

  // Decorative
  "·•°✦+*░▒";


// --------------------------------------------
// Pastel colors
// --------------------------------------------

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
// Create rain stream
// --------------------------------------------

function createMatrixStream(x) {

  return {
    x: x,

    y:
      Math.random() *
      matrixHeight,

    length:
      Math.floor(
        8 + Math.random() * 22
      ),

    speed:
      0.35 +
      Math.random() * 0.75,

    fontSize:
      12 +
      Math.random() * 4,

    opacity:
      0.32 +
      Math.random() * 0.25,

    color:
      matrixColors[
        Math.floor(
          Math.random() *
          matrixColors.length
        )
      ],

    brightStream:
      Math.random() < 0.12
  };
}


// --------------------------------------------
// Resize Matrix
// --------------------------------------------

function resizeMatrix() {

  matrixWidth =
    matrixCanvas.width =
    window.innerWidth;

  matrixHeight =
    matrixCanvas.height =
    window.innerHeight;

  const columnWidth = 16;

  matrixColumns =
    Math.ceil(
      matrixWidth /
      columnWidth
    );

  matrixStreams = [];

  for (
    let i = 0;
    i < matrixColumns;
    i++
  ) {

    matrixStreams.push(
      createMatrixStream(
        i * columnWidth
      )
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

  mouseX +=
    (targetMouseX - mouseX) *
    0.08;

  mouseY +=
    (targetMouseY - mouseY) *
    0.08;


  matrixStreams.forEach(
    (stream) => {

      const fontSize =
        stream.fontSize;


      matrixCtx.font =
        `${fontSize}px "Courier New", monospace`;


      for (
        let i = 0;
        i < stream.length;
        i++
      ) {

        const y =
          stream.y -
          i * fontSize;


        if (
          y < -fontSize ||
          y > matrixHeight + fontSize
        ) {
          continue;
        }


        const x =
          stream.x;


        // Trail fade

        const trailPosition =
          1 -
          i / stream.length;


        let alpha =
          stream.opacity *
          Math.pow(
            trailPosition,
            1.35
          );


        // Bright leading character

        if (i === 0) {

          alpha *=
            stream.brightStream
              ? 1.8
              : 1.45;
        }


        // Cursor proximity

        const dx =
          x - mouseX;

        const dy =
          y - mouseY;

        const distance =
          Math.sqrt(
            dx * dx +
            dy * dy
          );


        const proximity =
          Math.max(
            0,
            1 -
              distance /
                cursorRadius
          );


        const cursorGlow =
          Math.pow(
            proximity,
            2
          );


        alpha +=
          cursorGlow *
          cursorIntensity *
          trailPosition;


        alpha =
          Math.min(
            alpha,
            1
          );


        // Random character

        const character =
          matrixCharacters[
            Math.floor(
              Math.random() *
              matrixCharacters.length
            )
          ];


        matrixCtx.globalAlpha =
          alpha;

        matrixCtx.fillStyle =
          stream.color;


        // Cursor glow

        if (
          cursorGlow > 0.08
        ) {

          matrixCtx.shadowBlur =
            5 +
            cursorGlow * 14;

          matrixCtx.shadowColor =
            stream.color;

        } else {

          matrixCtx.shadowBlur =
            0;
        }


        matrixCtx.fillText(
          character,
          x,
          y
        );
      }


      // Move stream

      stream.y +=
        stream.speed * 2.2;


      // Reset stream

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
            8 +
            Math.random() * 22
          );


        stream.speed =
          0.35 +
          Math.random() * 0.75;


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
    }
  );


  matrixCtx.globalAlpha = 1;
  matrixCtx.shadowBlur = 0;


  requestAnimationFrame(
    drawMatrix
  );
}


window.addEventListener(
  "resize",
  resizeMatrix
);

resizeMatrix();
drawMatrix();


// ============================================
// MAIN LANDING PAGE ASCII ART
// ============================================
//
// Professional:
// 9 — 5  <->  Neural Network
//
// Personal:
// 5 — 9  <->  Heart
//
// The characters themselves form the artwork.
// ============================================


// --------------------------------------------
// Character palette for the large artwork
// --------------------------------------------

const artCharacters =
  " .·:+*#%@";


// --------------------------------------------
// PROFESSIONAL ARTWORK
// --------------------------------------------

// Large 9 — 5 pixel-art mask

const professionalNineFive = [

  "    ██████       ██████    ",
  "   ██    ██     ██          ",
  "  ██      ██   ██           ",
  "  ██      ██   ██           ",
  "   ██    ██     ██████      ",
  "    ██████           ██     ",
  "         ██           ██    ",
  "         ██           ██    ",
  "  ██████████    ██████      ",
  "                              ",
  "       9       —       5      "
];


// Neural network

const professionalNetwork = [

  "             ●              ",
  "            /|\\             ",
  "           / | \\            ",
  "          ●  |  ●           ",
  "         / \\ | / \\          ",
  "        /   \\|/   \\         ",
  "       ●─────●─────●        ",
  "        \\   /|\\   /         ",
  "         \\ / | \\ /          ",
  "          ●  |  ●           ",
  "           \\ | /            ",
  "            \\|/             ",
  "             ●              ",
  "                            ",
  "        NEURAL NETWORK       "
];


// --------------------------------------------
// PERSONAL ARTWORK
// --------------------------------------------

// Large 5 — 9 pixel-art mask

const personalFiveNine = [

  "  ██████       ██████       ",
  " ██             ██   ██     ",
  " ██             ██    ██    ",
  " ██             ██    ██    ",
  "  ██████         ██████     ",
  "       ██       ██   ██     ",
  "        ██      ██    ██    ",
  "        ██      ██   ██     ",
  "  ██████         ██████     ",
  "                              ",
  "       5       —       9      "
];


// Heart

const personalHeart = [

  "       ♥     ♥       ",
  "     ♥♥♥♥   ♥♥♥♥     ",
  "    ♥♥♥♥♥♥ ♥♥♥♥♥♥    ",
  "   ♥♥♥♥♥♥♥♥♥♥♥♥♥♥♥   ",
  "   ♥♥♥♥♥♥♥♥♥♥♥♥♥♥♥   ",
  "    ♥♥♥♥♥♥♥♥♥♥♥♥♥    ",
  "     ♥♥♥♥♥♥♥♥♥♥♥     ",
  "      ♥♥♥♥♥♥♥♥♥      ",
  "       ♥♥♥♥♥♥♥       ",
  "        ♥♥♥♥♥        ",
  "         ♥♥♥         ",
  "          ♥          "
];


// ============================================
// ASCII ART ENGINE
// ============================================

class LandingASCIIArt {

  constructor(
    canvas,
    artworks
  ) {

    this.canvas = canvas;

    this.ctx =
      canvas.getContext("2d");

    this.artworks =
      artworks;

    this.currentArtwork = 0;

    this.nextArtwork = 1;

    this.lastTransition =
      performance.now();

    this.holdDuration =
      2800;

    this.transitionDuration =
      1300;

    this.resize();

    window.addEventListener(
      "resize",
      () => this.resize()
    );

    this.animate();
  }


  // ------------------------------------------
  // Resize canvas
  // ------------------------------------------

  resize() {

    const rect =
      this.canvas.getBoundingClientRect();

    const dpr =
      window.devicePixelRatio || 1;


    this.canvas.width =
      rect.width * dpr;

    this.canvas.height =
      rect.height * dpr;


    this.ctx.setTransform(
      dpr,
      0,
      0,
      dpr,
      0,
      0
    );
  }


  // ------------------------------------------
  // Normalize mask
  // ------------------------------------------

  normalizeArtwork(
    artwork
  ) {

    const maxLength =
      Math.max(
        ...artwork.map(
          row => row.length
        )
      );


    return artwork.map(
      row =>
        row.padEnd(
          maxLength,
          " "
        )
    );
  }


  // ------------------------------------------
  // Draw one artwork
  // ------------------------------------------

  drawArtwork(
    artwork,
    opacity,
    transitionAmount = 0
  ) {

    artwork =
      this.normalizeArtwork(
        artwork
      );


    const rect =
      this.canvas.getBoundingClientRect();


    const rows =
      artwork.length;

    const cols =
      artwork[0].length;


    // Fit artwork nicely inside card

    const horizontalPadding =
      rect.width * 0.08;

    const verticalPadding =
      rect.height * 0.08;


    const availableWidth =
      rect.width -
      horizontalPadding * 2;

    const availableHeight =
      rect.height -
      verticalPadding * 2;


    const cellWidth =
      availableWidth /
      cols;

    const cellHeight =
      availableHeight /
      rows;


    const cellSize =
      Math.min(
        cellWidth,
        cellHeight
      );


    const artworkWidth =
      cellSize * cols;

    const artworkHeight =
      cellSize * rows;


    const startX =
      (rect.width -
        artworkWidth) /
      2;

    const startY =
      (rect.height -
        artworkHeight) /
      2;


    // Make characters large

    this.ctx.font =
      `${Math.max(
        12,
        cellSize * 0.9
      )}px "Courier New", monospace`;


    this.ctx.textAlign =
      "center";

    this.ctx.textBaseline =
      "middle";


    // Draw each pixel/character

    for (
      let row = 0;
      row < rows;
      row++
    ) {

      for (
        let col = 0;
        col < cols;
        col++
      ) {

        const pixel =
          artwork[row][col];


        if (
          pixel === " "
        ) {
          continue;
        }


        // Slight randomness makes
        // the installation feel alive

        const character =
          artCharacters[
            Math.floor(
              Math.random() *
              artCharacters.length
            )
          ];


        const x =
          startX +
          col * cellSize +
          cellSize / 2;


        const y =
          startY +
          row * cellSize +
          cellSize / 2;


        // Small breathing/flicker effect

        const flicker =
          0.75 +
          Math.random() *
          0.25;


        this.ctx.globalAlpha =
          opacity *
          flicker;


        this.ctx.fillStyle =
          "#F2F7FF";


        // Slight glow during transition

        if (
          transitionAmount > 0.15
        ) {

          this.ctx.shadowBlur =
            4 +
            transitionAmount * 8;

          this.ctx.shadowColor =
            "#C7B5FF";

        } else {

          this.ctx.shadowBlur =
            0;
        }


        this.ctx.fillText(
          character,
          x,
          y
        );
      }
    }
  }


  // ------------------------------------------
  // Animation
  // ------------------------------------------

  animate() {

    const now =
      performance.now();


    const elapsed =
      now -
      this.lastTransition;


    const rect =
      this.canvas.getBoundingClientRect();


    this.ctx.clearRect(
      0,
      0,
      rect.width,
      rect.height
    );


    // ----------------------------------------
    // HOLD current artwork
    // ----------------------------------------

    if (
      elapsed <
      this.holdDuration
    ) {

      this.drawArtwork(
        this.artworks[
          this.currentArtwork
        ],
        1
      );

    }

    // ----------------------------------------
    // TRANSITION
    // ----------------------------------------

    else {

      const transitionProgress =
        Math.min(
          1,
          (
            elapsed -
            this.holdDuration
          ) /
          this.transitionDuration
        );


      // Smooth easing

      const eased =
        transitionProgress *
        transitionProgress *
        (
          3 -
          2 *
          transitionProgress
        );


      // Current dissolves

      this.drawArtwork(
        this.artworks[
          this.currentArtwork
        ],
        1 - eased,
        eased
      );


      // Next emerges

      this.drawArtwork(
        this.artworks[
          this.nextArtwork
        ],
        eased,
        eased
      );


      // Start next cycle

      if (
        transitionProgress >= 1
      ) {

        this.currentArtwork =
          this.nextArtwork;


        this.nextArtwork =
          (
            this.nextArtwork +
            1
          ) %
          this.artworks.length;


        this.lastTransition =
          now;
      }
    }


    this.ctx.globalAlpha = 1;

    this.ctx.shadowBlur = 0;


    requestAnimationFrame(
      () => this.animate()
    );
  }
}


// ============================================
// START PROFESSIONAL ART
// ============================================

const professionalCanvas =
  document.getElementById(
    "professionalArt"
  );


if (professionalCanvas) {

  new LandingASCIIArt(
    professionalCanvas,
    [
      professionalNineFive,
      professionalNetwork
    ]
  );
}


// ============================================
// START PERSONAL ART
// ============================================

const personalCanvas =
  document.getElementById(
    "personalArt"
  );


if (personalCanvas) {

  new LandingASCIIArt(
    personalCanvas,
    [
      personalFiveNine,
      personalHeart
    ]
  );
}


// ============================================
// CARD INTERACTION
// ============================================
//
// Makes the two cards feel like selectable
// game/world portals.
// ============================================

const worldCards =
  document.querySelectorAll(
    ".world-card"
  );


worldCards.forEach(
  (card) => {

    // ----------------------------------------
    // Mouse movement / tilt
    // ----------------------------------------

    card.addEventListener(
      "mousemove",
      (event) => {

        const rect =
          card.getBoundingClientRect();


        const x =
          event.clientX -
          rect.left;


        const y =
          event.clientY -
          rect.top;


        const centerX =
          rect.width / 2;


        const centerY =
          rect.height / 2;


        const rotateX =
          (
            (y - centerY) /
            centerY
          ) * -2;


        const rotateY =
          (
            (x - centerX) /
            centerX
          ) * 2;


        card.style.transform =
          `perspective(1000px)
           rotateX(${rotateX}deg)
           rotateY(${rotateY}deg)
           translateY(-6px)`;
      }
    );


    // ----------------------------------------
    // Hover
    // ----------------------------------------

    card.addEventListener(
      "mouseenter",
      () => {

        worldCards.forEach(
          (otherCard) => {

            if (
              otherCard !== card
            ) {

              otherCard.style.opacity =
                "0.62";

              otherCard.style.filter =
                "brightness(0.75)";
            }
          }
        );
      }
    );


    // ----------------------------------------
    // Leave
    // ----------------------------------------

    card.addEventListener(
      "mouseleave",
      () => {

        card.style.transform =
          "";

        worldCards.forEach(
          (otherCard) => {

            otherCard.style.opacity =
              "";

            otherCard.style.filter =
              "";
          }
        );
      }
    );
  }
);


// ============================================
// KEYBOARD SELECTION
// ============================================
//
// Optional game-like interaction:
//
// ← / → selects a world
// Enter enters the selected world
// ============================================

let selectedCardIndex = 0;


function updateSelectedCard() {

  worldCards.forEach(
    (card, index) => {

      if (
        index === selectedCardIndex
      ) {

        card.style.transform =
          "translateY(-6px)";

        card.style.filter =
          "brightness(1.12)";
      }
    }
  );
}


if (worldCards.length > 0) {

  window.addEventListener(
    "keydown",
    (event) => {

      if (
        event.key === "ArrowRight"
      ) {

        selectedCardIndex =
          Math.min(
            selectedCardIndex + 1,
            worldCards.length - 1
          );

        updateSelectedCard();
      }


      if (
        event.key === "ArrowLeft"
      ) {

        selectedCardIndex =
          Math.max(
            selectedCardIndex - 1,
            0
          );

        updateSelectedCard();
      }


      if (
        event.key === "Enter"
      ) {

        worldCards[
          selectedCardIndex
        ].click();
      }
    }
  );
}