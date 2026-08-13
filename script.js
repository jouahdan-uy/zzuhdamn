// ==========================================
// 1. SYSTEM INITIALIZATION & SPA LOGIC
// ==========================================
// Menghilangkan loader buku di awal[cite: 1]
window.addEventListener('load', () => {
    const loaderWrapper = document.querySelector('.loader-wrapper');
    setTimeout(() => {
        loaderWrapper.classList.add('hidden');
    }, 1200); 
});

// Logika Navigasi Tanpa Reload (SPA)[cite: 1]
const navLinks = document.querySelectorAll('.nav-link');
const pages = document.querySelectorAll('.page');

navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault(); 
        const targetId = link.getAttribute('data-target');
        
        navLinks.forEach(nav => nav.classList.remove('active'));
        pages.forEach(page => page.classList.remove('active'));
        
        link.classList.add('active');
        document.getElementById(targetId).classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
});

// ==========================================
// 2. THEME ENGINE (DARK/LIGHT MODE)
// ==========================================
const themeToggle = document.querySelector('.theme-toggle');
const themeOverlay = document.querySelector('.theme-overlay');
const body = document.body;

themeToggle.addEventListener('click', () => {
    themeOverlay.classList.add('active');
    setTimeout(() => {
        if (body.getAttribute('data-theme') === 'light') {
            body.removeAttribute('data-theme');
            themeToggle.textContent = '🌙';
        } else {
            body.setAttribute('data-theme', 'light');
            themeToggle.textContent = '☀️';
        }
        setTimeout(() => {
            themeOverlay.classList.remove('active');
        }, 1000);
    }, 1000); 
});

// ==========================================
// 3. INTERACTIVE PHYSICS (CURSOR, 3D TILT, MAGNETIC)
// ==========================================
const fluidCursor = document.querySelector('.fluid-cursor');
let mouseX = 0, mouseY = 0;

window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX; mouseY = e.clientY;
    fluidCursor.style.left = `${mouseX}px`;
    fluidCursor.style.top = `${mouseY}px`;
});

const hoverElements = document.querySelectorAll('a, button, .note-card, .glass-profile-card');
hoverElements.forEach(el => {
    el.addEventListener('mouseenter', () => {
        fluidCursor.style.width = '60px'; fluidCursor.style.height = '60px';
        fluidCursor.style.backgroundColor = '#ffffff';
    });
    el.addEventListener('mouseleave', () => {
        fluidCursor.style.width = '20px'; fluidCursor.style.height = '20px';
        fluidCursor.style.backgroundColor = 'var(--accent-green)';
    });
});

// 3D Hover Tilt 
const cards = document.querySelectorAll('.note-card, .glass-profile-card');
cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const rotateX = ((e.clientY - centerY) / (rect.height / 2)) * -8; 
        const rotateY = ((e.clientX - centerX) / (rect.width / 2)) * 8;
        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
        card.style.transition = 'none'; 
    });
    card.addEventListener('mouseleave', () => {
        card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)`;
        card.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
    });
});

// Magnetic Buttons 
const magnetics = document.querySelectorAll('.submit-btn, .nav-link');
magnetics.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - (rect.left + rect.width / 2)) * 0.3;
        const y = (e.clientY - (rect.top + rect.height / 2)) * 0.3;
        btn.style.transform = `translate(${x}px, ${y}px)`;
        btn.style.transition = 'none';
    });
    btn.addEventListener('mouseleave', () => {
        btn.style.transform = `translate(0px, 0px)`;
        btn.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
    });
});

// ==========================================
// 4. BACKGROUND PARTICLE NETWORK
// ==========================================
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth; canvas.height = window.innerHeight;

let particles = [];
let mouse = { x: null, y: null };

window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
window.addEventListener('mouseout', () => { mouse.x = null; mouse.y = null; });

class Particle {
    constructor() {
        this.x = Math.random() * canvas.width; this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2 + 1;
        this.speedX = Math.random() * 1.5 - 0.75; this.speedY = Math.random() * 1.5 - 0.75;
    }
    update() {
        this.x += this.speedX; this.y += this.speedY;
        if (this.x > canvas.width || this.x < 0) this.speedX *= -1;
        if (this.y > canvas.height || this.y < 0) this.speedY *= -1;
    }
    draw() {
        ctx.fillStyle = 'rgba(127, 209, 174, 0.5)';
        ctx.beginPath(); ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2); ctx.fill();
    }
}

for (let i = 0; i < 70; i++) particles.push(new Particle());

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
        p.update(); p.draw();
        if (mouse.x) {
            let dx = mouse.x - p.x; let dy = mouse.y - p.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < 150) {
                ctx.beginPath();
                // Warna jaring menyesuaikan tema (Hijau terang)
                ctx.strokeStyle = `rgba(127, 209, 174, ${1 - distance/150})`;
                ctx.lineWidth = 1;
                ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
            }
        }
    });
    requestAnimationFrame(animateParticles);
}
animateParticles();
window.addEventListener('resize', () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; });

// ==========================================
// 5. AUDIO MICROINTERACTIONS (Web Audio API)
// ==========================================
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function playSound(type) {
    if (!audioCtx) audioCtx = new AudioContext();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination);

    const now = audioCtx.currentTime;

    if (type === 'hover') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(250, now); osc.frequency.exponentialRampToValueAtTime(120, now + 0.06);
        gain.gain.setValueAtTime(0.02, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.start(now); osc.stop(now + 0.06);
    } else if (type === 'click') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(500, now); osc.frequency.exponentialRampToValueAtTime(150, now + 0.04);
        gain.gain.setValueAtTime(0.05, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        osc.start(now); osc.stop(now + 0.04);
    }
}

hoverElements.forEach(el => {
    el.addEventListener('mouseenter', () => playSound('hover'));
    el.addEventListener('click', () => playSound('click'));
});

// ==========================================
// 6. HACKER TEXT EFFECT (CYBER SCRAMBLE)
// ==========================================
const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ!@#$%^&*";
const hackerText = document.querySelector(".hacker-text");

// Efek ini jalan tiap kali kursor nyentuh teks gedenya
hackerText.addEventListener("mouseover", event => {
    let iteration = 0;
    
    // Hapus interval sebelumnya kalo masih jalan
    clearInterval(hackerText.interval);
    
    hackerText.interval = setInterval(() => {
        event.target.innerText = event.target.innerText
            .split("")
            .map((letter, index) => {
                if(index < iteration) {
                    // Balikin ke huruf aslinya dari data-value
                    return event.target.dataset.value[index];
                }
                // Kasih huruf/simbol random
                return letters[Math.floor(Math.random() * letters.length)];
            })
            .join("");
        
        // Kalo udah kelar semua hurufnya, stop
        if(iteration >= event.target.dataset.value.length){
            clearInterval(hackerText.interval);
        }
        
        // Kecepatan ngerapihin hurufnya (makin kecil makin lambat)
        iteration += 1 / 3; 
    }, 30);
});

// Triger efeknya otomatis pas web baru pertama kali diload
setTimeout(() => {
    const mouseOverEvent = new Event('mouseover');
    hackerText.dispatchEvent(mouseOverEvent);
}, 1500); // Jalanin setelah loader buku 3D lu selesai (1.5 detik)