const BACKGROUND_MUSIC_SRC = "assets/background.mp3";

const MEMORIES = [
  { name: "Just us", file: "01", caption: "kyot ta diri!" },
  { name: "Night out", file: "02", caption: "our first ever cinema date oh HAHAHAHAH" },
  { name: "Caught on camera", file: "03", caption: "kamsami sa dinner ani nga time 🥰" },
  { name: "Mirror check", file: "04", caption: "u always buy me uniqlo shirt" },
  { name: "On the go", file: "05", caption: "night walks sa boulevard nya pan os diay imong taho" },
  { name: "Grocery date", file: "06", caption: "grocery para naay ma kaon" },
  { name: "Too spicy", file: "07", caption: "we had to order milk kay halang kaayo ang sili lmao" },
];

const EXTENSIONS = ["jpg", "jpeg", "png", "webp", "JPG", "JPEG", "PNG", "WEBP"];

const sky = document.getElementById("sky");
const fireworks = document.getElementById("fireworks");
const skyCtx = sky.getContext("2d");
const fwCtx = fireworks.getContext("2d");

const scenes = [...document.querySelectorAll(".scene")];
const photoFrame = document.getElementById("photoFrame");
const monthPhoto = document.getElementById("monthPhoto");
const monthName = document.getElementById("monthName");
const monthCaption = document.getElementById("monthCaption");
const monthCount = document.getElementById("monthCount");
const monthDots = document.getElementById("monthDots");
const polaroid = document.getElementById("polaroid");
const envelopeBtn = document.getElementById("envelopeBtn");
const letter = document.getElementById("letter");

let monthIndex = 0;
let renderId = 0;
let stars = [];
let particles = [];
let rockets = [];
let skyRunning = true;
let touchStartX = 0;

function resizeCanvas(canvas) {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  canvas.getContext("2d").setTransform(ratio, 0, 0, ratio, 0, 0);
}

function makeStars() {
  stars = Array.from({ length: 70 }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    size: Math.random() > 0.8 ? 2 : 1,
    twinkle: Math.random() * Math.PI * 2,
  }));
}

function drawSky(time) {
  skyCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  const gradient = skyCtx.createLinearGradient(0, 0, 0, window.innerHeight);
  gradient.addColorStop(0, "#0a1d3d");
  gradient.addColorStop(0.55, "#071428");
  gradient.addColorStop(1, "#0d2748");
  skyCtx.fillStyle = gradient;
  skyCtx.fillRect(0, 0, window.innerWidth, window.innerHeight);

  stars.forEach((star) => {
    const alpha = 0.35 + Math.abs(Math.sin(time / 700 + star.twinkle)) * 0.65;
    skyCtx.fillStyle = `rgba(210, 232, 255, ${alpha})`;
    skyCtx.fillRect(star.x, star.y, star.size, star.size);
  });

  skyCtx.fillStyle = "#d7ecff";
  skyCtx.beginPath();
  skyCtx.arc(window.innerWidth - 58, 72, 18, 0, Math.PI * 2);
  skyCtx.fill();
  skyCtx.fillStyle = "#0a1d3d";
  skyCtx.beginPath();
  skyCtx.arc(window.innerWidth - 50, 68, 16, 0, Math.PI * 2);
  skyCtx.fill();
}

function spawnRocket(x = Math.random() * window.innerWidth) {
  rockets.push({
    x,
    y: window.innerHeight + 10,
    vx: (Math.random() - 0.5) * 1.4,
    vy: -(7 + Math.random() * 3.5),
    hue: Math.random() > 0.5 ? 205 : 190,
  });
}

function explode(x, y, hue) {
  const count = 42 + Math.floor(Math.random() * 18);
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count;
    const speed = 1.6 + Math.random() * 3.4;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1,
      hue: hue + Math.random() * 20,
      size: Math.random() > 0.7 ? 3 : 2,
    });
  }
}

function drawFireworks() {
  fwCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  rockets = rockets.filter((rocket) => {
    rocket.x += rocket.vx;
    rocket.y += rocket.vy;
    rocket.vy += 0.045;
    fwCtx.fillStyle = `hsl(${rocket.hue} 100% 72%)`;
    fwCtx.fillRect(rocket.x, rocket.y, 3, 8);
    if (rocket.vy >= -1.2) {
      explode(rocket.x, rocket.y, rocket.hue);
      return false;
    }
    return true;
  });

  particles = particles.filter((particle) => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += 0.035;
    particle.life -= 0.016;
    fwCtx.globalAlpha = Math.max(particle.life, 0);
    fwCtx.fillStyle = `hsl(${particle.hue} 100% 70%)`;
    fwCtx.fillRect(particle.x, particle.y, particle.size, particle.size);
    fwCtx.globalAlpha = 1;
    return particle.life > 0;
  });
}

function loop(time) {
  if (!skyRunning) return;
  drawSky(time);
  drawFireworks();
  requestAnimationFrame(loop);
}

function showScene(name) {
  scenes.forEach((scene) => {
    scene.classList.toggle("is-active", scene.dataset.scene === name);
  });
}

function burstShow(times = 8) {
  for (let i = 0; i < times; i += 1) {
    setTimeout(() => spawnRocket(40 + Math.random() * (window.innerWidth - 80)), i * 180);
  }
}

function photoCandidates(file) {
  return EXTENSIONS.map((ext) => `photos/${file}.${ext}`);
}

function loadMonthPhoto(file) {
  return new Promise((resolve) => {
    const candidates = photoCandidates(file);
    const tryNext = (index) => {
      if (index >= candidates.length) {
        resolve(null);
        return;
      }
      const image = new Image();
      image.onload = () => resolve(candidates[index]);
      image.onerror = () => tryNext(index + 1);
      image.src = candidates[index];
    };
    tryNext(0);
  });
}

async function renderMonth() {
  const id = ++renderId;
  const memory = MEMORIES[monthIndex];
  monthName.textContent = memory.name;
  monthCaption.textContent = memory.caption;
  monthCount.textContent = `${monthIndex + 1} / ${MEMORIES.length}`;
  monthPhoto.alt = memory.name;
  polaroid.style.animation = "none";
  void polaroid.offsetWidth;
  polaroid.style.animation = "";

  [...monthDots.children].forEach((dot, index) => {
    dot.classList.toggle("is-on", index === monthIndex);
  });

  const src = await loadMonthPhoto(memory.file);
  if (id !== renderId) return;
  if (src) {
    monthPhoto.src = src;
    photoFrame.classList.add("has-photo");
  } else {
    monthPhoto.removeAttribute("src");
    photoFrame.classList.remove("has-photo");
  }
}

function goMonth(nextIndex) {
  monthIndex = (nextIndex + MEMORIES.length) % MEMORIES.length;
  renderMonth();
}

function buildDots() {
  monthDots.innerHTML = MEMORIES.map(() => "<span></span>").join("");
}

const bgMusic = document.getElementById("bgMusic");
const songToggle = document.getElementById("songToggle");

if (bgMusic) {
  bgMusic.src = BACKGROUND_MUSIC_SRC;
  bgMusic.volume = 0.5;
}

function updateSongToggle(isPlaying) {
  songToggle.hidden = false;
  songToggle.textContent = isPlaying ? "❚❚" : "♪";
  songToggle.setAttribute("aria-label", isPlaying ? "Pause music" : "Play music");
}

async function startSong() {
  if (!bgMusic) return;
  try {
    bgMusic.volume = 0.5;
    await bgMusic.play();
    updateSongToggle(true);
  } catch (error) {
    updateSongToggle(false);
  }
}

function toggleSong() {
  if (bgMusic.paused) {
    startSong();
    return;
  }
  bgMusic.pause();
  updateSongToggle(false);
}

function openCapsule() {
  startSong();
  burstShow(10);
  showScene("sky");
}

function openLetter() {
  envelopeBtn.hidden = true;
  letter.hidden = false;
}

function resetExperience() {
  monthIndex = 0;
  envelopeBtn.hidden = false;
  letter.hidden = true;
  renderMonth();
  showScene("seal");
  if (bgMusic && !bgMusic.paused) {
    bgMusic.currentTime = 0;
  }
}

document.getElementById("openBtn").addEventListener("click", openCapsule);
document.getElementById("heartBtn").addEventListener("click", openCapsule);
songToggle.addEventListener("click", toggleSong);
document.getElementById("burstBtn").addEventListener("click", () => {
  burstShow(12);
  setTimeout(() => showScene("memories"), 900);
});
document.getElementById("nextMonth").addEventListener("click", () => {
  if (monthIndex === MEMORIES.length - 1) {
    showScene("letter");
    return;
  }
  goMonth(monthIndex + 1);
});
document.getElementById("finaleBtn").addEventListener("click", () => {
  burstShow(14);
  showScene("finale");
});
document.getElementById("replayBtn").addEventListener("click", resetExperience);
envelopeBtn.addEventListener("click", openLetter);

document.getElementById("scene-sky").addEventListener("click", (event) => {
  if (event.target.closest("button")) return;
  spawnRocket(event.clientX);
});

const stage = document.getElementById("polaroidStage");
stage.addEventListener("touchstart", (event) => {
  touchStartX = event.changedTouches[0].clientX;
}, { passive: true });
stage.addEventListener("touchend", (event) => {
  const delta = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(delta) < 40) return;
  if (delta < 0) {
    if (monthIndex === MEMORIES.length - 1) showScene("letter");
    else goMonth(monthIndex + 1);
  } else {
    goMonth(monthIndex - 1);
  }
}, { passive: true });

window.addEventListener("resize", () => {
  resizeCanvas(sky);
  resizeCanvas(fireworks);
  makeStars();
});

resizeCanvas(sky);
resizeCanvas(fireworks);
makeStars();
buildDots();
renderMonth();
requestAnimationFrame(loop);
