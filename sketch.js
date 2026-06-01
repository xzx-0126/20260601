let particles = [];
let lastSpawnTime = 0;
let autoSpawnCount = 10; // 追蹤自動產生的數量

function setup() {
  createCanvas(windowWidth, windowHeight);
  // 初始產生 10 個物件
  for (let i = 0; i < 10; i++) {
    particles.push(new StarParticle());
  }
}

function draw() {
  background(30);

  // 每 2 秒產生一個新物件，上限為 40 個（自動產生部分）
  if (millis() - lastSpawnTime > 2000 && autoSpawnCount < 40) {
    particles.push(new StarParticle());
    lastSpawnTime = millis();
    autoSpawnCount++;
  }

  // 更新並顯示所有物件
  for (let p of particles) {
    p.update();
    p.display();
  }
}

function mousePressed() {
  // 滑鼠點擊產生新星星，不計入自動產生的上限
  particles.push(new StarParticle());
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

class StarParticle {
  constructor() {
    this.x = random(width);
    this.y = random(height);
    this.size = random(80, 150); // 整體放大
    this.color = color(random(255), random(255), random(255));
    this.points = 5; // 星星的角數

    // 初始化移動方向與速度
    let angle = random(TWO_PI);
    this.initialSpeed = random(1, 3);
    this.vx = cos(angle) * this.initialSpeed;
    this.vy = sin(angle) * this.initialSpeed;
  }

  update() {
    // 1. 滑鼠靠近時加速逃跑
    let dx = this.x - mouseX;
    let dy = this.y - mouseY;
    let d = sqrt(dx * dx + dy * dy);
    
    if (d < 150) {
      let force = map(d, 0, 150, 1, 0); // 越靠近推力越大
      this.vx += (dx / d) * force;
      this.vy += (dy / d) * force;
    }

    // 2. 緩慢回到初始速度
    let currentSpeed = sqrt(this.vx * this.vx + this.vy * this.vy);
    let nextSpeed = lerp(currentSpeed, this.initialSpeed, 0.05);
    this.vx = (this.vx / currentSpeed) * nextSpeed;
    this.vy = (this.vy / currentSpeed) * nextSpeed;

    // 3. 更新位置與邊界檢查
    this.x += this.vx;
    this.y += this.vy;

    // 3. 邊界反彈檢查
    if (this.x < this.size / 2) {
      this.x = this.size / 2;
      this.vx *= -1;
    } else if (this.x > width - this.size / 2) {
      this.x = width - this.size / 2;
      this.vx *= -1;
    }
    if (this.y < this.size / 2) {
      this.y = this.size / 2;
      this.vy *= -1;
    } else if (this.y > height - this.size / 2) {
      this.y = height - this.size / 2;
      this.vy *= -1;
    }
  }

  display() {
    let d = dist(mouseX, mouseY, this.x, this.y);
    let isNear = d < 100;

    push();
    translate(this.x, this.y);
    
    // 繪製主體：滑鼠靠近變圓圈，否則為星形
    fill(this.color);
    noStroke();
    if (isNear) {
      ellipse(0, 0, this.size, this.size);
    } else {
      this.drawStar(0, 0, this.size * 0.5, this.size * 0.2, this.points);
    }

    // 繪製白色眼睛
    fill(255);
    let eyeSize = this.size * 0.3;
    let eyeY = -this.size * 0.1;
    ellipse(0, eyeY, eyeSize, eyeSize);

    // 繪製黑色眼珠 (隨鼠標移動)
    let angle = atan2(mouseY - (this.y + eyeY), mouseX - this.x);
    let pupilDist = eyeSize * 0.25;
    let pupilX = cos(angle) * pupilDist;
    let pupilY = eyeY + sin(angle) * pupilDist;
    fill(0);
    ellipse(pupilX, pupilY, eyeSize * 0.4, eyeSize * 0.4);

    // 繪製圓弧笑嘴
    noFill();
    stroke(0);
    strokeWeight(2);
    arc(0, this.size * 0.15, this.size * 0.4, this.size * 0.2, 0, PI);
    
    pop();
  }

  // 繪製星星的輔助函式
  drawStar(x, y, radius1, radius2, npoints) {
    let angle = TWO_PI / npoints;
    let halfAngle = angle / 2.0;
    beginShape();
    for (let a = -PI/2; a < TWO_PI - PI/2; a += angle) {
      let sx = x + cos(a) * radius1;
      let sy = y + sin(a) * radius1;
      vertex(sx, sy);
      sx = x + cos(a + halfAngle) * radius2;
      sy = y + sin(a + halfAngle) * radius2;
      vertex(sx, sy);
    }
    endShape(CLOSE);
  }
}
