// Get canvas and context
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');
// Set canvas size
function setCanvasSize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
setCanvasSize();
window.addEventListener('resize', setCanvasSize);
// Settings
let settings = {
    particleCount: 100,
    connectionDistance: 150,
    particleSpeed: 1.0,
    mouseRadius: 200,
    mouseRepel: false,
    showFPS: true,
    isPaused: false
};
// Track mouse
const mousePos = {
    x: null,
    y: null,
    radius: settings.mouseRadius
};
// Particle object
class Particle {
    constructor(x, y) {
        this.x = x || Math.random() * canvas.width;
        this.y = y || Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 2 * settings.particleSpeed;
        this.vy = (Math.random() - 0.5) * 2 * settings.particleSpeed;
        this.size = Math.random() * 2 + 1;
        this.alpha = Math.random() * 0.5 + 0.5;
    }
    update() {
        // Wall collision
        if (this.x + this.size > canvas.width || this.x - this.size < 0) {
            this.vx = -this.vx;
        }
        if (this.y + this.size > canvas.height || this.y - this.size < 0) {
            this.vy = -this.vy;
        }

        // Mouse effect
        if (mousePos.x !== null && mousePos.y !== null) {
            const dx = mousePos.x - this.x;
            const dy = mousePos.y - this.y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < mousePos.radius) {
                const strength = (mousePos.radius - dist) / mousePos.radius;
                const angle = Math.atan2(dy, dx);
                
                if (settings.mouseRepel) {
                    this.vx -= Math.cos(angle) * strength * 2;
                    this.vy -= Math.sin(angle) * strength * 2;
                } else {
                    this.vx += Math.cos(angle) * strength * 0.5;
                    this.vy += Math.sin(angle) * strength * 0.5;
                }
            }
        }
        // Move particle
        this.x += this.vx * settings.particleSpeed;
        this.y += this.vy * settings.particleSpeed;

        // Slow down
        this.vx *= 0.99;
        this.vy *= 0.99;

        // Speed limit
        const maxSpeed = 5 * settings.particleSpeed;
        const currentSpeed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        if (currentSpeed > maxSpeed) {
            this.vx = (this.vx / currentSpeed) * maxSpeed;
            this.vy = (this.vy / currentSpeed) * maxSpeed;
        }
    }
    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(102, 126, 234, ${this.alpha})`;
        ctx.fill();
        
        ctx.shadowBlur = 15;
        ctx.shadowColor = 'rgba(102, 126, 234, 0.5)';
        ctx.fill();
        ctx.shadowBlur = 0;
    }
}
let particleList = [];

function createParticles() {
    particleList = [];
    for (let i = 0; i < settings.particleCount; i++) {
        particleList.push(new Particle());
    }
}
function drawConnections() {
    let count = 0;
    
    for (let i = 0; i < particleList.length; i++) {
        for (let j = i + 1; j < particleList.length; j++) {
            const dx = particleList[i].x - particleList[j].x;
            const dy = particleList[i].y - particleList[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < settings.connectionDistance) {
                count++;
                const alpha = (1 - dist / settings.connectionDistance) * 0.5;
                
                ctx.beginPath();
                ctx.strokeStyle = `rgba(118, 75, 162, ${alpha})`;
                ctx.lineWidth = 1;
                ctx.moveTo(particleList[i].x, particleList[i].y);
                ctx.lineTo(particleList[j].x, particleList[j].y);
                ctx.stroke();
            }
        }
    }
    return count;
}
function drawMouseArea() {
    if (mousePos.x !== null && mousePos.y !== null) {
        ctx.beginPath();
        ctx.arc(mousePos.x, mousePos.y, mousePos.radius, 0, Math.PI * 2);
        ctx.strokeStyle = settings.mouseRepel 
            ? 'rgba(234, 67, 102, 0.3)' 
            : 'rgba(102, 234, 200, 0.3)';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
}
let fpsValue = 0;
let frames = 0;
let lastFrameTime = performance.now();

function calculateFPS() {
    frames++;
    const now = performance.now();
    
    if (now >= lastFrameTime + 1000) {
        fpsValue = Math.round((frames * 1000) / (now - lastFrameTime));
        frames = 0;
        lastFrameTime = now;
        
        if (settings.showFPS) {
            document.getElementById('fps').textContent = fpsValue;
        }
    }
}
function loop() {
    requestAnimationFrame(loop);
    if (settings.isPaused) return;
    ctx.fillStyle = 'rgba(10, 10, 10, 0.1)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    particleList.forEach(p => {
        p.update();
        p.draw();
    });
    const connections = drawConnections();
    document.getElementById('connections').textContent = connections;
    drawMouseArea();
    calculateFPS();
}
canvas.addEventListener('mousemove', (e) => {
    mousePos.x = e.x;
    mousePos.y = e.y;
});
canvas.addEventListener('mouseleave', () => {
    mousePos.x = null;
    mousePos.y = null;
});
canvas.addEventListener('click', (e) => {
    for (let i = 0; i < 10; i++) {
        const p = new Particle(e.x, e.y);
        const a = (Math.PI * 2 * i) / 10;
        p.vx = Math.cos(a) * 5;
        p.vy = Math.sin(a) * 5;
        particleList.push(p);
    }
    while (particleList.length > settings.particleCount) {
        particleList.shift();
    }
});
document.getElementById('particleCount').addEventListener('input', (e) => {
    settings.particleCount = parseInt(e.target.value);
    document.getElementById('particleCountValue').textContent = e.target.value;
    
    while (particleList.length < settings.particleCount) {
        particleList.push(new Particle());
    }
    while (particleList.length > settings.particleCount) {
        particleList.pop();
    }
});
document.getElementById('connectionDistance').addEventListener('input', (e) => {
    settings.connectionDistance = parseInt(e.target.value);
    document.getElementById('connectionDistanceValue').textContent = e.target.value;
});
document.getElementById('particleSpeed').addEventListener('input', (e) => {
    settings.particleSpeed = parseFloat(e.target.value);
    document.getElementById('particleSpeedValue').textContent = e.target.value;
});
document.getElementById('mouseRadius').addEventListener('input', (e) => {
    settings.mouseRadius = parseInt(e.target.value);
    mousePos.radius = settings.mouseRadius;
    document.getElementById('mouseRadiusValue').textContent = e.target.value;
});
document.getElementById('showFPS').addEventListener('change', (e) => {
    settings.showFPS = e.target.checked;
    document.getElementById('stats').style.display = e.target.checked ? 'block' : 'none';
});
document.getElementById('mouseRepel').addEventListener('change', (e) => {
    settings.mouseRepel = e.target.checked;
});
document.getElementById('resetBtn').addEventListener('click', () => {
    createParticles();
});
document.getElementById('pauseBtn').addEventListener('click', (e) => {
    settings.isPaused = !settings.isPaused;
    e.target.textContent = settings.isPaused ? 'Resume' : 'Pause';
    e.target.style.background = settings.isPaused 
        ? 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' 
        : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
});
document.getElementById('explosionBtn').addEventListener('click', () => {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    particleList.forEach(p => {
        const dx = p.x - centerX;
        const dy = p.y - centerY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const force = 10;
        if (dist > 0) {
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
        }
    });
});
document.addEventListener('keydown', (e) => {
    if (e.key === ' ') {
        e.preventDefault();
        document.getElementById('pauseBtn').click();
    } else if (e.key === 'r') {
        document.getElementById('resetBtn').click();
    } else if (e.key === 'e') {
        document.getElementById('explosionBtn').click();
    }
});
createParticles();
loop();
console.log('Particle system ready!');
console.log('Controls: Space=Pause, R=Reset, E=Explosion');
console.log('Click anywhere to spawn particles');