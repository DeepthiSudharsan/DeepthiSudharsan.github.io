/* =========================================================
   DEEPTHI SUDHARSAN — PORTAL ANIMATION
   Dense ASCII field + hidden forms
   ========================================================= */

const matrixCanvas = document.getElementById("matrixCanvas");
const professionalCanvas = document.getElementById("professionalArt");
const personalCanvas = document.getElementById("personalArt");

const matrixCtx = matrixCanvas.getContext("2d");
const professionalCtx = professionalCanvas.getContext("2d");
const personalCtx = personalCanvas.getContext("2d");


/* =========================================================
   1. BACKGROUND MATRIX RAIN
   ========================================================= */

const matrixCharacters =
  "अआइईउऊएकखगघचछजझटठडढणतथदधनपफबभमयरलवशसह" +
  "அஆஇஈஉஊஎஏகசடதநபமயரலழளறன" +
  "ಅಆಇಈಉಊಎಏಕಖಗಚಜಟಡತದನಪಬಮಯರಲವಶಸಹ" +
  "അആഇഈഉഊഎഏകഗചജടഡതദനപബമയരലവശസഹ" +
  "అఆఇఈఉఊఎఏకఖగచజటడతదనపబమయరలవశసహ" +
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ" +
  "abcdefghijklmnopqrstuvwxyz" +
  "0123456789" +
  "{}[]()<>/\\|=+-*:;,$#@%&_!?~^" +
  "∆∇λπΣΩ∞≈≠≤≥→←↑↓∫√µ" +
  "·•°✦+*░▒";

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

let matrixWidth = window.innerWidth;
let matrixHeight = window.innerHeight;

let matrixFontSize = 15;
let matrixColumns = 0;
let matrixDrops = [];
let matrixSpeeds = [];
let matrixLengths = [];
let matrixColorIndexes = [];

let mouseX = -1000;
let mouseY = -1000;
let smoothMouseX = -1000;
let smoothMouseY = -1000;

function resizeMatrix() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  matrixWidth = window.innerWidth;
  matrixHeight = window.innerHeight;

  matrixCanvas.width = matrixWidth * dpr;
  matrixCanvas.height = matrixHeight * dpr;

  matrixCanvas.style.width = matrixWidth + "px";
  matrixCanvas.style.height = matrixHeight + "px";

  matrixCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

  matrixColumns = Math.ceil(matrixWidth / matrixFontSize) + 2;

  matrixDrops = [];
  matrixSpeeds = [];
  matrixLengths = [];
  matrixColorIndexes = [];

  for (let i = 0; i < matrixColumns; i++) {
    matrixDrops.push(Math.random() * matrixHeight);
    matrixSpeeds.push(0.35 + Math.random() * 0.85);
    matrixLengths.push(7 + Math.floor(Math.random() * 18));
    matrixColorIndexes.push(
      Math.floor(Math.random() * matrixColors.length)
    );
  }
}

function randomMatrixCharacter() {
  return matrixCharacters[
    Math.floor(Math.random() * matrixCharacters.length)
  ];
}

function drawMatrix() {
  smoothMouseX += (mouseX - smoothMouseX) * 0.075;
  smoothMouseY += (mouseY - smoothMouseY) * 0.075;

  matrixCtx.fillStyle = "rgba(5, 6, 11, 0.075)";
  matrixCtx.fillRect(0, 0, matrixWidth, matrixHeight);

  matrixCtx.font =
    `${matrixFontSize}px "Courier New", monospace`;

  matrixCtx.textAlign = "center";
  matrixCtx.textBaseline = "top";

  for (let column = 0; column < matrixColumns; column++) {
    const x = column * matrixFontSize;

    matrixDrops[column] += matrixSpeeds[column];

    if (matrixDrops[column] > matrixHeight + 250) {
      matrixDrops[column] = -Math.random() * 400;
      matrixSpeeds[column] = 0.35 + Math.random() * 0.85;
      matrixLengths[column] = 7 + Math.floor(Math.random() * 18);
      matrixColorIndexes[column] =
        Math.floor(Math.random() * matrixColors.length);
    }

    const headY = matrixDrops[column];
    const trailLength = matrixLengths[column];

    for (let trail = 0; trail < trailLength; trail++) {
      const y = headY - trail * matrixFontSize;

      if (y < -30 || y > matrixHeight + 30) {
        continue;
      }

      const distanceFromMouse = Math.hypot(
        x - smoothMouseX,
        y - smoothMouseY
      );

      const cursorInfluence = Math.max(
        0,
        1 - distanceFromMouse / 220
      );

      const trailFade = 1 - trail / trailLength;

      let alpha =
        0.055 +
        trailFade * 0.13 +
        cursorInfluence * 0.45;

      if (trail === 0) {
        alpha += 0.2;
      }

      const color =
        matrixColors[matrixColorIndexes[column]];

      matrixCtx.fillStyle = color;

      matrixCtx.globalAlpha = Math.min(alpha, 0.9);

      if (cursorInfluence > 0.08) {
        matrixCtx.shadowColor = color;
        matrixCtx.shadowBlur = 8 + cursorInfluence * 14;
      } else {
        matrixCtx.shadowBlur = 0;
      }

      matrixCtx.fillText(
        randomMatrixCharacter(),
        x,
        y
      );
    }
  }

  matrixCtx.globalAlpha = 1;
  matrixCtx.shadowBlur = 0;

  requestAnimationFrame(drawMatrix);
}


/* =========================================================
   2. DENSE ASCII ART FIELD
   ========================================================= */

/*
   IMPORTANT:

   This is NOT conventional ASCII art.

   Every cell in the grid is always occupied.

   The "shape" is represented only by the opacity
   of each cell.

   dark character = part of the hidden image
   faint character = surrounding ASCII atmosphere
*/


const FIELD_CHARS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ" +
  "abcdefghijklmnopqrstuvwxyz" +
  "0123456789" +
  "@#$%&*+=-:;.,~^" +
  "∆λπΣΩ∞<>[]{}" +
  "·•";


// Keep the grid dense enough to feel like a texture, but not so dense that
// the characters become unreadable inside the cards.
const FIELD_WIDTH = 52;
const FIELD_HEIGHT = 26;

const FIELD_BASE_ALPHA = 0.035;
const FIELD_SHAPE_ALPHA = 0.92;

const SHAPE_DISPLAY_TIME = 2400;
const SHAPE_TRANSITION_TIME = 1500;


/* ---------------------------------------------------------
   Utility
   --------------------------------------------------------- */

function randomFieldCharacter() {
  return FIELD_CHARS[
    Math.floor(Math.random() * FIELD_CHARS.length)
  ];
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}


/* =========================================================
   3. SHAPE MASK GENERATION
   ========================================================= */

/*
   Each shape is a FIELD_WIDTH x FIELD_HEIGHT grid.

   Values:

      0 = background
      1 = full shape

   We then blur the edges slightly so the shape feels
   organic rather than like a blocky pixel font.
*/


function createEmptyMask() {
  return Array.from(
    { length: FIELD_HEIGHT },
    () => new Float32Array(FIELD_WIDTH)
  );
}


/* ---------------------------------------------------------
   Text mask
   --------------------------------------------------------- */

function createTextMask(text) {
  const mask = createEmptyMask();

  const offscreen = document.createElement("canvas");

  // Render at a higher resolution, then average each grid cell. Sampling one
  // pixel per cell made thin parts of letters disappear unpredictably.
  const scale = 8;

  offscreen.width = FIELD_WIDTH * scale;
  offscreen.height = FIELD_HEIGHT * scale;

  const ctx = offscreen.getContext("2d");

  ctx.clearRect(
    0,
    0,
    offscreen.width,
    offscreen.height
  );

  ctx.fillStyle = "white";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const maxFontSize = offscreen.height * 0.78;
  let fontSize = maxFontSize;

  ctx.font =
    `900 ${fontSize}px "Arial Black", Arial, sans-serif`;

  const measuredWidth = ctx.measureText(text).width;

  if (measuredWidth > offscreen.width * 0.88) {
    fontSize *= (offscreen.width * 0.88) / measuredWidth;
    ctx.font =
      `900 ${fontSize}px "Arial Black", Arial, sans-serif`;
  }

  ctx.fillText(
    text,
    offscreen.width / 2,
    offscreen.height / 2 + fontSize * 0.04
  );

  const pixels = ctx.getImageData(0, 0, offscreen.width, offscreen.height);

  for (let row = 0; row < FIELD_HEIGHT; row++) {
    for (let col = 0; col < FIELD_WIDTH; col++) {
      let alphaTotal = 0;

      for (let sampleY = 0; sampleY < scale; sampleY++) {
        for (let sampleX = 0; sampleX < scale; sampleX++) {
          const px = col * scale + sampleX;
          const py = row * scale + sampleY;
          alphaTotal += pixels.data[(py * offscreen.width + px) * 4 + 3];
        }
      }

      const averageAlpha = alphaTotal / (255 * scale * scale);

      // Increase separation between the faint atmosphere and the actual form.
      mask[row][col] = Math.pow(averageAlpha, 0.72);
    }
  }

  // The supersampled average already gives the letters anti-aliased edges.
  // Do not blur it a second time: that makes the 9 and the separator merge.
  return mask;
}


/* ---------------------------------------------------------
   Heart mask
   --------------------------------------------------------- */

function createHeartMask() {
  const mask = createEmptyMask();

  for (let row = 0; row < FIELD_HEIGHT; row++) {
    for (let col = 0; col < FIELD_WIDTH; col++) {

      const x =
        (col / (FIELD_WIDTH - 1)) * 2.8 - 1.4;

      // The mathematical heart uses positive Y upwards. Canvas Y points
      // downwards, so invert the row mapping to keep the point at the bottom.
      const y =
        1.2 - (row / (FIELD_HEIGHT - 1)) * 2.4;

      /*
         Classic implicit heart equation.
      */

      const value =
        Math.pow(
          x * x + y * y - 1,
          3
        ) -
        x * x * Math.pow(y, 3);

      mask[row][col] =
        value < 0 ? 1 : 0;
    }
  }

  return softenMask(mask);
}


/* ---------------------------------------------------------
   Neural network mask
   --------------------------------------------------------- */

function createNetworkMask() {
  const mask = createEmptyMask();

  function point(x, y, radius = 1.9) {
    for (let row = 0; row < FIELD_HEIGHT; row++) {
      for (let col = 0; col < FIELD_WIDTH; col++) {

        const dx = col - x;
        const dy = row - y;

        const distance =
          Math.sqrt(dx * dx + dy * dy);

        if (distance <= radius) {
          mask[row][col] = 1;
        }
      }
    }
  }

  function line(x1, y1, x2, y2, thickness = 1.05) {

    const steps = 100;

    for (let i = 0; i <= steps; i++) {

      const t = i / steps;

      const x =
        x1 + (x2 - x1) * t;

      const y =
        y1 + (y2 - y1) * t;

      for (let row = 0; row < FIELD_HEIGHT; row++) {
        for (let col = 0; col < FIELD_WIDTH; col++) {

          const dx = col - x;
          const dy = row - y;

          if (
            Math.sqrt(dx * dx + dy * dy) <=
            thickness
          ) {
            mask[row][col] = Math.max(
              mask[row][col],
              0.72
            );
          }
        }
      }
    }
  }


  /*
       ●────●
      / \    \
     ●   ●────●
      \ /    /
       ●────●

       Deliberately irregular so it feels like
       a neural network rather than a generic icon.
  */

  const nodes = [
    [9, 7],
    [20, 4],
    [34, 6],
    [47, 9],

    [15, 14],
    [28, 12],
    [40, 15],

    [10, 21],
    [23, 20],
    [36, 22],
    [48, 19]
  ];

  const edges = [
    [0, 1],
    [0, 4],
    [1, 2],
    [1, 5],
    [2, 3],
    [2, 5],
    [2, 6],
    [3, 6],

    [4, 5],
    [4, 7],
    [4, 8],

    [5, 6],
    [5, 8],
    [5, 9],

    [6, 9],
    [6, 10],

    [7, 8],
    [8, 9],
    [8, 10],
    [9, 10]
  ];

  edges.forEach(([a, b]) => {
    line(
      nodes[a][0],
      nodes[a][1],
      nodes[b][0],
      nodes[b][1],
      1.05
    );
  });

  nodes.forEach(([x, y]) => {
    point(x, y, 2.0);
  });

  return softenMask(mask);
}


/* ---------------------------------------------------------
   Softening
   --------------------------------------------------------- */

function softenMask(mask) {

  const result = createEmptyMask();

  for (let row = 0; row < FIELD_HEIGHT; row++) {
    for (let col = 0; col < FIELD_WIDTH; col++) {

      let total = 0;
      let weight = 0;

      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {

          const y = row + dy;
          const x = col + dx;

          if (
            y < 0 ||
            y >= FIELD_HEIGHT ||
            x < 0 ||
            x >= FIELD_WIDTH
          ) {
            continue;
          }

          const distance =
            Math.abs(dx) + Math.abs(dy);

          const w =
            distance === 0 ? 1 :
            distance === 1 ? 0.55 :
            0.25;

          total += mask[y][x] * w;
          weight += w;
        }
      }

      result[row][col] =
        clamp(total / weight, 0, 1);
    }
  }

  return result;
}


/* =========================================================
   4. SHAPE SEQUENCES
   ========================================================= */

const professionalShapes = [
  createTextMask("9 - 5"),
  createTextMask("AI")
];

const personalShapes = [
  createTextMask("5 - 9"),
  createHeartMask()
];


/* =========================================================
   5. ASCII FIELD CLASS
   ========================================================= */

class ASCIIField {

  constructor(canvas, shapes, seedOffset = 0) {

    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");

    this.shapes = shapes;
    this.shapeIndex = seedOffset;

    this.currentMask =
      shapes[this.shapeIndex];

    this.nextMask =
      shapes[
        (this.shapeIndex + 1) %
        shapes.length
      ];

    this.transitionStart = performance.now();
    this.state = "display";

    this.displayStart = performance.now();

    this.cells = [];

    for (let row = 0; row < FIELD_HEIGHT; row++) {
      for (let col = 0; col < FIELD_WIDTH; col++) {

        this.cells.push({
          char: randomFieldCharacter(),

          nextChar: randomFieldCharacter(),

          charChangeAt:
            performance.now() +
            Math.random() * 500,

          phase:
            Math.random() * Math.PI * 2,

          speed:
            0.4 + Math.random() * 1.4
        });
      }
    }

    this.resize();

    window.addEventListener(
      "resize",
      () => this.resize()
    );

    requestAnimationFrame(
      (time) => this.animate(time)
    );
  }


  resize() {

    const rect =
      this.canvas.getBoundingClientRect();

    const dpr =
      Math.min(window.devicePixelRatio || 1, 2);

    this.width = rect.width;
    this.height = rect.height;

    this.canvas.width =
      this.width * dpr;

    this.canvas.height =
      this.height * dpr;

    this.ctx.setTransform(
      dpr,
      0,
      0,
      dpr,
      0,
      0
    );
  }


  changeCharacter(cell, time) {

    if (time >= cell.charChangeAt) {

      cell.char =
        cell.nextChar;

      cell.nextChar =
        randomFieldCharacter();

      cell.charChangeAt =
        time +
        90 +
        Math.random() * 500;
    }
  }


  getShapeIntensity(time) {

    const elapsed =
      time - this.displayStart;


    /* ------------------------------
       Shape sitting still
       ------------------------------ */

    if (
      this.state === "display" &&
      elapsed < SHAPE_DISPLAY_TIME
    ) {

      return {
        progress: 1,
        from: this.currentMask,
        to: this.currentMask
      };
    }


    /* ------------------------------
       Start transition
       ------------------------------ */

    if (this.state === "display") {

      this.state = "transition";

      this.transitionStart =
        time;

      this.nextMask =
        this.shapes[
          (this.shapeIndex + 1) %
          this.shapes.length
        ];
    }


    /* ------------------------------
       Transition
       ------------------------------ */

    const transitionElapsed =
      time - this.transitionStart;

    let progress =
      transitionElapsed /
      SHAPE_TRANSITION_TIME;

    progress =
      clamp(progress, 0, 1);


    /*
       This is the important part.

       First:
          current shape fades away.

       Then:
          new shape gradually appears.
    */

    let dissolve;

    if (progress < 0.5) {

      dissolve =
        1 -
        progress * 2;

    } else {

      dissolve =
        (progress - 0.5) * 2;
    }


    if (progress >= 1) {

      this.shapeIndex =
        (this.shapeIndex + 1) %
        this.shapes.length;

      this.currentMask =
        this.shapes[this.shapeIndex];

      this.nextMask =
        this.shapes[
          (this.shapeIndex + 1) %
          this.shapes.length
        ];

      this.displayStart =
        time;

      this.state = "display";

      return {
        progress: 1,
        from: this.currentMask,
        to: this.currentMask
      };
    }


    return {
      progress,
      from: this.currentMask,
      to: this.nextMask,
      dissolve
    };
  }


  animate(time) {

    this.draw(time);

    requestAnimationFrame(
      (nextTime) =>
        this.animate(nextTime)
    );
  }


  draw(time) {

    const ctx = this.ctx;

    ctx.clearRect(
      0,
      0,
      this.width,
      this.height
    );


    /*
       Leave a little breathing room around the field.
    */

    const fieldWidth =
      this.width * 0.88;

    const fieldHeight =
      this.height * 0.82;

    const startX =
      (this.width - fieldWidth) / 2;

    const startY =
      (this.height - fieldHeight) / 2;


    const cellWidth =
      fieldWidth / FIELD_WIDTH;

    const cellHeight =
      fieldHeight / FIELD_HEIGHT;


    /*
       Monospace font.

       Each character occupies exactly one grid cell.
    */

    const fontSize =
      Math.min(
        cellHeight * 1.08,
        cellWidth / 0.62
      );

    ctx.font =
      `${fontSize}px "Courier New", monospace`;

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";


    const shape =
      this.getShapeIntensity(time);


    for (
      let row = 0;
      row < FIELD_HEIGHT;
      row++
    ) {

      for (
        let col = 0;
        col < FIELD_WIDTH;
        col++
      ) {

        const index =
          row * FIELD_WIDTH + col;

        const cell =
          this.cells[index];

        this.changeCharacter(
          cell,
          time
        );


        /*
           Small organic movement in brightness.

           This keeps the background from looking
           completely static while still maintaining
           the grid.
        */

        const shimmer =
          (
            Math.sin(
              time * 0.001 * cell.speed +
              cell.phase
            ) + 1
          ) * 0.5;


        let shapeStrength;


        if (this.state === "display") {

          shapeStrength =
            this.currentMask[row][col];

        } else {

          const oldStrength =
            shape.from[row][col];

          const newStrength =
            shape.to[row][col];

          if (shape.progress < 0.5) {

            shapeStrength =
              oldStrength *
              (1 - shape.progress * 2);

          } else {

            shapeStrength =
              newStrength *
              ((shape.progress - 0.5) * 2);
          }
        }


        /*
           Most of the field is almost invisible.

           Shape characters become substantially darker.
        */

        let alpha =
          FIELD_BASE_ALPHA +
          shimmer * 0.018;

        alpha +=
          shapeStrength *
          FIELD_SHAPE_ALPHA;


        /*
           Slightly vary individual characters so
           the shape doesn't look mechanically stamped.
        */

        alpha *=
          0.86 +
          shimmer * 0.2;


        alpha =
          clamp(alpha, 0.025, 0.96);


        const x =
          startX +
          col * cellWidth +
          cellWidth / 2;

        const y =
          startY +
          row * cellHeight +
          cellHeight / 2;


        /*
           Brightness varies subtly across the field.
        */

        const hueShift =
          (
            Math.sin(
              col * 0.23 +
              row * 0.17
            ) + 1
          ) / 2;


        if (shapeStrength > 0.16) {

          /*
             Shape characters:
             almost white / very pale lavender.
          */

          const r =
            222 + Math.floor(hueShift * 28);

          const g =
            225 + Math.floor(hueShift * 24);

          const b =
            245 + Math.floor(hueShift * 10);

          ctx.fillStyle =
            `rgba(${r}, ${g}, ${b}, ${alpha})`;

          ctx.shadowColor =
            `rgba(${r}, ${g}, ${b}, ${alpha * 0.35})`;

          ctx.shadowBlur =
            shapeStrength * 4;

        } else {

          /*
             Background ASCII:
             extremely faint.
          */

          ctx.fillStyle =
            `rgba(185, 194, 220, ${alpha})`;

          ctx.shadowBlur = 0;
        }


        ctx.fillText(
          cell.char,
          x,
          y
        );
      }
    }

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }
}


/* =========================================================
   6. START THE TWO WORLDS
   ========================================================= */

const professionalField =
  new ASCIIField(
    professionalCanvas,
    professionalShapes,
    0
  );

const personalField =
  new ASCIIField(
    personalCanvas,
    personalShapes,
    0
  );


/* =========================================================
   7. CARD INTERACTION
   ========================================================= */

const cards =
  document.querySelectorAll(".world-card");


cards.forEach((card) => {

  card.addEventListener(
    "mousemove",
    (event) => {

      const rect =
        card.getBoundingClientRect();

      const x =
        event.clientX - rect.left;

      const y =
        event.clientY - rect.top;

      const rotateX =
        ((y / rect.height) - 0.5) *
        -2.5;

      const rotateY =
        ((x / rect.width) - 0.5) *
        2.5;

      card.style.transform =
        `translateY(-8px) scale(1.012)
         perspective(1000px)
         rotateX(${rotateX}deg)
         rotateY(${rotateY}deg)`;
    }
  );


  card.addEventListener(
    "mouseleave",
    () => {
      card.style.transform = "";
    }
  );


  card.addEventListener(
    "mouseenter",
    () => {

      cards.forEach((other) => {

        if (other !== card) {
          other.style.opacity = "0.68";
        }

      });

    }
  );


  card.addEventListener(
    "mouseleave",
    () => {

      cards.forEach((other) => {
        other.style.opacity = "";
      });

    }
  );
});


/* =========================================================
   8. CURSOR TRACKING FOR MATRIX RAIN
   ========================================================= */

window.addEventListener(
  "mousemove",
  (event) => {

    mouseX = event.clientX;
    mouseY = event.clientY;
  }
);


window.addEventListener(
  "mouseleave",
  () => {

    mouseX = -1000;
    mouseY = -1000;
  }
);


/* =========================================================
   9. KEYBOARD NAVIGATION
   ========================================================= */

document.addEventListener(
  "keydown",
  (event) => {

    if (
      event.key === "ArrowLeft" ||
      event.key === "ArrowRight"
    ) {

      event.preventDefault();

      if (event.key === "ArrowLeft") {
        cards[0].focus();
      } else {
        cards[1].focus();
      }
    }


    if (event.key === "Enter") {

      const focused =
        document.activeElement;

      if (
        focused &&
        focused.classList.contains("world-card")
      ) {
        focused.click();
      }
    }
  }
);


/* =========================================================
   10. INITIALIZE
   ========================================================= */

resizeMatrix();

drawMatrix();

/* =========================================================
   11. LANDING ABOUT LINK PREVIEWS
   ========================================================= */

const landingPreviewLinks = document.querySelectorAll(".landing-about a[data-preview]");

if (landingPreviewLinks.length) {
  const landingPreview = document.createElement("div");
  landingPreview.className = "landing-preview";
  document.body.appendChild(landingPreview);

  landingPreviewLinks.forEach((link) => {
    link.addEventListener("mouseenter", () => {
      landingPreview.textContent = link.dataset.preview;
      landingPreview.classList.add("visible");
    });

    link.addEventListener("mousemove", (event) => {
      landingPreview.style.left = `${event.clientX + 16}px`;
      landingPreview.style.top = `${event.clientY + 16}px`;
    });

    link.addEventListener("mouseleave", () => {
      landingPreview.classList.remove("visible");
    });
  });
}
