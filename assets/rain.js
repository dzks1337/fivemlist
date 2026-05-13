const canvas = document.getElementById('rain');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const raindrops = [];
for (let i = 0; i < 150; i++) {
  raindrops.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    length: Math.random() * 20 + 10,
    speed: Math.random() * 4 + 4
  });
}

function drawRain() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = 'rgba(174,194,224,0.6)';
  ctx.lineWidth = 1;
  ctx.lineCap = 'round';

  for (let i = 0; i < raindrops.length; i++) {
    const r = raindrops[i];
    ctx.beginPath();
    ctx.moveTo(r.x, r.y);
    ctx.lineTo(r.x, r.y + r.length);
    ctx.stroke();
    r.y += r.speed;
    if (r.y > canvas.height) {
      r.y = -r.length;
      r.x = Math.random() * canvas.width;
    }
  }
  requestAnimationFrame(drawRain);
}

drawRain();