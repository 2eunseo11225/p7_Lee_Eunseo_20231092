// =====================================
// STAR TRACE
// Constellation Drawing System
// p5.js
// =====================================


// ---------- 데이터 ----------
let stars = [];
let connections = [];

let bgStars = [];

let drawingPath = [];
let isDrawing = false;

let selectedStar = null;
let lastRightClick = 0;

let dragDistance = 0;


// ---------- UI ----------
let clearButton;
let saveButton;


// ---------- 레이아웃 ----------
let panelWidth = 140;

let drawX;
let drawY;
let drawSize;


// =====================================
// SETUP
// =====================================

function setup() {

  createCanvas(windowWidth, windowHeight);

  document.oncontextmenu = () => false;

  calculateLayout();

  // CLEAR 버튼
  clearButton = createButton("CLEAR");
  clearButton.position(30, 40);

  styleButton(clearButton);

  clearButton.mousePressed(clearCanvas);


  // SAVE 버튼
  saveButton = createButton("SAVE");
  saveButton.position(30, 105);

  styleButton(saveButton);

  saveButton.mousePressed(() => {

    let img = get(
      drawX,
      drawY,
      drawSize,
      drawSize
    );

    save(img, "startrace.png");
  });


  // 배경 별 생성
  for (let i = 0; i < 1600; i++) {

    bgStars.push({

      x: random(width),
      y: random(height),

      size: random(1, 5),

      alpha: random(40, 180),

      offset: random(1000)
    });
  }
}


// =====================================
// 버튼 스타일
// =====================================

function styleButton(button) {

  button.style("background", "rgba(20,30,60,0.45)");

  button.style("color", "white");

  // 테두리 두껍게
  button.style(
    "border",
    "2px solid rgba(140,190,255,0.8)"
  );

  button.style("padding", "14px 26px");

  button.style("font-size", "13px");

  button.style("letter-spacing", "2px");

  button.style("cursor", "pointer");

  button.style("border-radius", "8px");

  button.style("backdrop-filter", "blur(4px)");

  // glow 강화
  button.style(
    "box-shadow",
    "0 0 20px rgba(120,180,255,0.7)"
  );
}


// =====================================
// DRAW
// =====================================

function draw() {

  background(3, 5, 15);

  drawBackgroundStars();

  drawDrawArea();

  drawConnections();

  drawStars();

  drawTracePreview();

  drawTemporaryConnection();
}


// =====================================
// 레이아웃 계산
// =====================================

function calculateLayout() {

  drawSize = min(
    windowWidth - panelWidth - 80,
    windowHeight - 80
  );

  drawX = panelWidth + 40;

  drawY = (height - drawSize) / 2;
}


// =====================================
// 드로잉 영역
// =====================================

function drawDrawArea() {

  noFill();

  // 바깥 glow
  for (let i = 40; i > 0; i--) {

    stroke(
      120,
      180,
      255,
      6
    );

    strokeWeight(2);

    rect(
      drawX - i,
      drawY - i,
      drawSize + i * 2,
      drawSize + i * 2
    );
  }

  // 메인 테두리
  stroke(180, 220, 255, 180);

  strokeWeight(3);

  rect(
    drawX,
    drawY,
    drawSize,
    drawSize
  );
}


// =====================================
// 드로잉 영역 판별
// =====================================

function insideDrawArea(x, y) {

  return (
    x > drawX &&
    x < drawX + drawSize &&
    y > drawY &&
    y < drawY + drawSize
  );
}


// =====================================
// 별 클래스
// =====================================

class Star {

  constructor(x, y, size) {

    this.x = x;
    this.y = y;

    this.size = size;

    this.offset = random(1000);

    this.sparkle = random() < 0.2;
  }


  display() {

    let flicker = map(
      noise(frameCount * 0.01 + this.offset),
      0,
      1,
      180,
      255
    );

    blendMode(ADD);

    noStroke();

    // glow
    for (let i = 16; i > 0; i--) {

      let alpha = map(i, 16, 0, 0, 16);

      fill(120, 180, 255, alpha);

      ellipse(
        this.x,
        this.y,
        this.size * i
      );
    }

    // 중심
    fill(255, 255, 255, flicker);

    ellipse(
      this.x,
      this.y,
      this.size
    );

    // 반짝임 십자 효과
    if (this.sparkle) {

      stroke(255, 100);

      line(
        this.x - this.size * 2,
        this.y,
        this.x + this.size * 2,
        this.y
      );

      line(
        this.x,
        this.y - this.size * 2,
        this.x,
        this.y + this.size * 2
      );
    }

    blendMode(BLEND);
  }
}


// =====================================
// 배경 별
// =====================================

function drawBackgroundStars() {

  noStroke();

  for (let s of bgStars) {

    let flicker = map(
      noise(frameCount * 0.002 + s.offset),
      0,
      1,
      30,
      s.alpha
    );

    fill(255, flicker);

    ellipse(
      s.x,
      s.y,
      s.size
    );
  }
}


// =====================================
// 별 그리기
// =====================================

function drawStars() {

  for (let s of stars) {
    s.display();
  }
}


// =====================================
// 연결선
// =====================================

function drawConnections() {

  stroke(170, 210, 255, 130);

  strokeWeight(1.5);

  for (let c of connections) {

    line(
      c.a.x,
      c.a.y,
      c.b.x,
      c.b.y
    );
  }
}


// =====================================
// 드래그 미리보기 선
// =====================================

function drawTracePreview() {

  if (
    isDrawing &&
    drawingPath.length > 1
  ) {

    stroke(255, 45);

    strokeWeight(2);

    noFill();

    beginShape();

    for (let p of drawingPath) {

      vertex(p.x, p.y);
    }

    endShape();
  }
}


// =====================================
// 임시 연결선
// =====================================

function drawTemporaryConnection() {

  if (selectedStar) {

    stroke(255, 80);

    strokeWeight(2);

    line(
      selectedStar.x,
      selectedStar.y,
      mouseX,
      mouseY
    );
  }
}


// =====================================
// 마우스 클릭
// =====================================

function mousePressed() {

  if (!insideDrawArea(mouseX, mouseY)) return;

  dragDistance = 0;

  drawingPath = [];

  isDrawing = true;

  // 우클릭
  if (mouseButton === RIGHT) {

    let clickedStar =
      findNearbyStar(mouseX, mouseY);

    // 별 삭제
    if (
      clickedStar &&
      millis() - lastRightClick < 300
    ) {

      deleteStar(clickedStar);

      return;
    }

    lastRightClick = millis();

    selectedStar = clickedStar;
  }
}


// =====================================
// 마우스 드래그
// =====================================

function mouseDragged() {

  if (!insideDrawArea(mouseX, mouseY)) return;

  if (
    mouseButton === LEFT &&
    isDrawing
  ) {

    drawingPath.push({

      x: mouseX,
      y: mouseY
    });

    dragDistance += dist(
      mouseX,
      mouseY,
      pmouseX,
      pmouseY
    );
  }
}


// =====================================
// 마우스 릴리즈
// =====================================

function mouseReleased() {

  // 좌클릭
  if (
    mouseButton === LEFT &&
    insideDrawArea(mouseX, mouseY)
  ) {

    // 짧은 클릭 = 별 생성
    if (dragDistance < 10) {

      stars.push(
        new Star(
          mouseX,
          mouseY,
          random(4, 7)
        )
      );

      autoConnect();
    }

    // 드래그 = 별자리 생성
    else {

      generateConstellation();
    }

    drawingPath = [];

    isDrawing = false;
  }


  // 우클릭 드래그 연결 수정
  if (mouseButton === RIGHT) {

    let targetStar =
      findNearbyStar(mouseX, mouseY);

    if (
      selectedStar &&
      targetStar &&
      selectedStar !== targetStar
    ) {

      toggleConnection(
        selectedStar,
        targetStar
      );
    }

    selectedStar = null;
  }
}


// =====================================
// 별자리 생성
// =====================================

function generateConstellation() {

  if (drawingPath.length < 5) return;

  let importantPoints = [];

  importantPoints.push(
    drawingPath[0]
  );

  // 경로 단순화
  for (
    let i = 2;
    i < drawingPath.length - 2;
    i += 4
  ) {

    let prev = drawingPath[i - 2];
    let current = drawingPath[i];
    let next = drawingPath[i + 2];

    let angle1 =
      atan2(
        current.y - prev.y,
        current.x - prev.x
      );

    let angle2 =
      atan2(
        next.y - current.y,
        next.x - current.x
      );

    let difference =
      abs(angle1 - angle2);

    if (difference > 0.35) {

      importantPoints.push(current);
    }
  }

  importantPoints.push(
    drawingPath[drawingPath.length - 1]
  );

  // 별 개수 제한
  if (importantPoints.length > 10) {

    importantPoints =
      importantPoints.filter(
        (p, i) => i % 2 === 0
      );
  }

  let createdStars = [];

  // 별 생성
  for (let p of importantPoints) {

    let s = new Star(
      p.x,
      p.y,
      random(4, 7)
    );

    stars.push(s);

    createdStars.push(s);
  }

  // 연결선 생성
  for (
    let i = 0;
    i < createdStars.length - 1;
    i++
  ) {

    connections.push({

      a: createdStars[i],
      b: createdStars[i + 1]
    });
  }
}


// =====================================
// 자동 연결
// =====================================

function autoConnect() {

  if (stars.length < 2) return;

  let newest = stars[stars.length - 1];

  let nearby = [];

  for (let s of stars) {

    if (s === newest) continue;

    let d = dist(
      newest.x,
      newest.y,
      s.x,
      s.y
    );

    if (d < 180) {

      nearby.push({

        star: s,
        distance: d
      });
    }
  }

  nearby.sort((a, b) => {
    return a.distance - b.distance;
  });

  for (
    let i = 0;
    i < min(2, nearby.length);
    i++
  ) {

    connections.push({

      a: newest,
      b: nearby[i].star
    });
  }
}


// =====================================
// 연결선 토글
// =====================================

function toggleConnection(a, b) {

  for (
    let i = 0;
    i < connections.length;
    i++
  ) {

    let c = connections[i];

    if (
      (c.a === a && c.b === b) ||
      (c.a === b && c.b === a)
    ) {

      connections.splice(i, 1);

      return;
    }
  }

  connections.push({
    a: a,
    b: b
  });
}


// =====================================
// 별 삭제
// =====================================

function deleteStar(star) {

  stars =
    stars.filter(s => s !== star);

  connections =
    connections.filter(c => {

      return (
        c.a !== star &&
        c.b !== star
      );
    });
}


// =====================================
// 가까운 별 찾기
// =====================================

function findNearbyStar(x, y) {

  for (let s of stars) {

    let d = dist(
      x,
      y,
      s.x,
      s.y
    );

    if (d < 20) {

      return s;
    }
  }

  return null;
}


// =====================================
// 전체 삭제
// =====================================

function clearCanvas() {

  stars = [];

  connections = [];

  drawingPath = [];
}


// =====================================
// 창 크기 변경
// =====================================

function windowResized() {

  resizeCanvas(
    windowWidth,
    windowHeight
  );

  calculateLayout();
}