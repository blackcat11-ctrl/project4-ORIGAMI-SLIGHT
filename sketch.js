let points = [];
let gridSize = 200;
let cells = 9;
let totalPoints = 10;
let centerX, centerY;
let animationSpeed = 0.002;
let maxRotation = -270;
let isPaused = false;
let progress = 0;
let cellSize;
let time = 0;

// 三摆系统参数
let triplePendulums = [];
let trailPoints = [];
let maxTrailLength = 80;

function setup() {
  createCanvas(400, 400);
  centerX = width / 2;
  centerY = height / 2;
  
  cellSize = gridSize / cells;
  
  // 创建网格点
  for (let i = 0; i < totalPoints; i++) {
    points[i] = [];
    for (let j = 0; j < totalPoints; j++) {
      let x = centerX - gridSize/2 + (gridSize / (totalPoints-1)) * i;
      let y = centerY - gridSize/2 + (gridSize / (totalPoints-1)) * j;
      
      let layer = max(abs(i - 4.5), abs(j - 4.5));
      
      points[i][j] = {
        x: x,
        y: y,
        origX: x,
        origY: y,
        layer: floor(layer),
        i: i,
        j: j
      };
    }
  }
  
  // 初始化三摆系统 - 为每个网格点创建
  initializeTriplePendulums();
}

function initializeTriplePendulums() {
  triplePendulums = [];
  trailPoints = [];
  
  // 计算小网格对角线长度
  let smallGridDiag = dist(0, 0, cellSize, cellSize);
  
  for (let i = 0; i < totalPoints; i++) {
    for (let j = 0; j < totalPoints; j++) {
      let point = points[i][j];
      
      // 使用小网格对角线长度作为摆长基础
      let baseLength = smallGridDiag * 0.15;
      
      // 为每个网格点创建三摆系统
      triplePendulums.push({
        basePoint: point,
        // 三个摆的角度
        angle1: random(TWO_PI),
        angle2: random(TWO_PI),
        angle3: random(TWO_PI),
        // 三个摆的长度
        length1: baseLength * random(0.8, 1.0),
        length2: baseLength * random(0.6, 0.8),
        length3: baseLength * random(0.4, 0.6),
        // 三个摆的角速度
        velocity1: random(-0.01, 0.01),
        velocity2: random(-0.01, 0.01),
        velocity3: random(-0.01, 0.01),
        // 质量
        mass1: 5,
        mass2: 5,
        mass3: 5,
        // 颜色基于网格位置
        color: color(
          map(i, 0, totalPoints-1, 150, 255),
          map(j, 0, totalPoints-1, 150, 255),
          200,
          200
        ),
        // 每个三摆系统有自己的轨迹点数组
        trail: []
      });
    }
  }
}

function draw() {
  background(0);
  
  // 更新时间
  if (!isPaused) {
    time += 0.02;
    progress += animationSpeed;
    progress = constrain(progress, 0, 1);
  }
  
  // 更新网格点位置
  updateGridPoints();
  
  // 更新三摆系统
  updateTriplePendulums();
  
  // 绘制轨迹线（在网格上面）
  drawTrails();
  
  // 绘制网格连线
  stroke(255, 80);
  strokeWeight(0.5);
  
  // 绘制水平线
  for (let i = 0; i < totalPoints; i++) {
    for (let j = 0; j < totalPoints - 1; j++) {
      line(points[i][j].x, points[i][j].y, points[i][j+1].x, points[i][j+1].y);
    }
  }
  
  // 绘制垂直线
  for (let j = 0; j < totalPoints; j++) {
    for (let i = 0; i < totalPoints - 1; i++) {
      line(points[i][j].x, points[i][j].y, points[i+1][j].x, points[i+1][j].y);
    }
  }
  
  // 绘制网格点
  fill(255);
  noStroke();
  for (let i = 0; i < totalPoints; i++) {
    for (let j = 0; j < totalPoints; j++) {
      ellipse(points[i][j].x, points[i][j].y, 2, 2);
    }
  }
  
  // 显示信息
  fill(255);
  textSize(12);
  text("三摆顶点轨迹 - 所有网格点", 10, 20);
  text("进度: " + nf(progress, 1, 2), 10, 35);
  text("按空格键暂停/继续", 10, 50);
  
  if (isPaused) {
    fill(255, 0, 0);
    textSize(20);
    text("PAUSED", width - 80, 30);
  }
}

function updateGridPoints() {
  let currentOuterSize = gridSize * (1 - progress);
  
  for (let i = 0; i < totalPoints; i++) {
    for (let j = 0; j < totalPoints; j++) {
      let point = points[i][j];
      
      // 计算圈层旋转
      let baseRotation = maxRotation;
      let ratio = 0.6;
      let layerRotation = baseRotation * pow(ratio, point.layer);
      let currentRotation = layerRotation * progress;
      
      // 计算目标位置
      let targetX, targetY;
      
      if (point.i < totalPoints/2 && point.j < totalPoints/2) {
        targetX = centerX - cellSize/2;
        targetY = centerY - cellSize/2;
      } else if (point.i >= totalPoints/2 && point.j < totalPoints/2) {
        targetX = centerX + cellSize/2;
        targetY = centerY - cellSize/2;
      } else if (point.i < totalPoints/2 && point.j >= totalPoints/2) {
        targetX = centerX - cellSize/2;
        targetY = centerY + cellSize/2;
      } else {
        targetX = centerX + cellSize/2;
        targetY = centerY + cellSize/2;
      }
      
      // 计算当前网格位置
      let gridX, gridY;
      
      if (point.i >= 4 && point.i <= 5 && point.j >= 4 && point.j <= 5) {
        gridX = point.origX;
        gridY = point.origY;
      } else {
        gridX = centerX - currentOuterSize/2 + (currentOuterSize / (totalPoints-1)) * point.i;
        gridY = centerY - currentOuterSize/2 + (currentOuterSize / (totalPoints-1)) * point.j;
      }
      
      // 插值计算当前位置
      let currentX = lerp(gridX, targetX, progress);
      let currentY = lerp(gridY, targetY, progress);
      
      // 应用旋转
      let dx = currentX - centerX;
      let dy = currentY - centerY;
      let rotationAngle = radians(currentRotation);
      
      point.x = centerX + dx * cos(rotationAngle) - dy * sin(rotationAngle);
      point.y = centerY + dx * sin(rotationAngle) + dy * cos(rotationAngle);
    }
  }
}

function updateTriplePendulums() {
  for (let p of triplePendulums) {
    // 三摆物理模拟 - 简化版
    let g = 0.2; // 重力常数
    
    // 计算三个摆的加速度（简化公式）
    let acceleration1 = (-g * sin(p.angle1)) / p.length1;
    let acceleration2 = (-g * sin(p.angle2)) / p.length2 + 0.5 * acceleration1;
    let acceleration3 = (-g * sin(p.angle3)) / p.length3 + 0.3 * acceleration2;
    
    // 更新速度和角度
    p.velocity1 += acceleration1;
    p.velocity2 += acceleration2;
    p.velocity3 += acceleration3;
    
    p.angle1 += p.velocity1;
    p.angle2 += p.velocity2;
    p.angle3 += p.velocity3;
    
    // 添加阻尼
    p.velocity1 *= 0.998;
    p.velocity2 *= 0.998;
    p.velocity3 *= 0.998;
    
    // 计算三摆的位置
    let baseX = p.basePoint.x;
    let baseY = p.basePoint.y;
    
    // 第一个摆末端
    let x1 = baseX + p.length1 * sin(p.angle1);
    let y1 = baseY + p.length1 * cos(p.angle1);
    
    // 第二个摆末端
    let x2 = x1 + p.length2 * sin(p.angle2);
    let y2 = y1 + p.length2 * cos(p.angle2);
    
    // 第三个摆末端（最外侧摆的顶点）
    let x3 = x2 + p.length3 * sin(p.angle3);
    let y3 = y2 + p.length3 * cos(p.angle3);
    
    // 为每个三摆系统记录自己的轨迹点
    p.trail.push({
      x: x3,
      y: y3,
      timestamp: time
    });
    
    // 限制每个三摆系统的轨迹点数量
    if (p.trail.length > maxTrailLength) {
      p.trail.shift();
    }
  }
}

function drawTrails() {
  // 为每个三摆系统绘制轨迹线
  for (let p of triplePendulums) {
    // 绘制轨迹线
    for (let i = 1; i < p.trail.length; i++) {
      let current = p.trail[i];
      let previous = p.trail[i-1];
      
      // 计算透明度（基于时间）
      let alpha = map(i, 0, p.trail.length, 50, 200);
      
      // 只绘制距离较近的点
      let distance = dist(previous.x, previous.y, current.x, current.y);
      if (distance < 15) {
        stroke(red(p.color), green(p.color), blue(p.color), alpha);
        strokeWeight(1.2);
        line(previous.x, previous.y, current.x, current.y);
      }
    }
    
    // 可选：绘制轨迹点
    noStroke();
    for (let i = 0; i < p.trail.length; i++) {
      let point = p.trail[i];
      let alpha = map(i, 0, p.trail.length, 30, 120);
      fill(red(p.color), green(p.color), blue(p.color), alpha);
      ellipse(point.x, point.y, 1, 1);
    }
  }
}

// 空格键暂停/继续
function keyPressed() {
  if (key === ' ') {
    isPaused = !isPaused;
  }
  return false;
}

// 重置动画
function mousePressed() {
  if (mouseButton === LEFT) {
    progress = 0;
    time = 0;
    // 重新初始化三摆系统
    initializeTriplePendulums();
    for (let i = 0; i < totalPoints; i++) {
      for (let j = 0; j < totalPoints; j++) {
        let point = points[i][j];
        point.x = point.origX;
        point.y = point.origY;
      }
    }
  }
}