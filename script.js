
// EDIT THESE MAP LINKS: paste the Google Maps URLs for each venue.
const MAP_LINKS = {
  engagement: "",
  wedding: "",
  reception: ""
};

// Countdown times use India Standard Time (UTC+05:30).
const EVENT_DATES = {
  engagement: "2027-02-17T18:00:00+05:30",
  wedding: "2027-02-18T09:00:00+05:30",
  reception: "2027-02-21T18:00:00+05:30"
};

const opening = document.getElementById("opening");
const envelope = document.getElementById("envelope");
const site = document.getElementById("site");
const music = document.getElementById("music");
const musicButton = document.getElementById("music-toggle");
const canvas = document.getElementById("fireworks");
const ctx = canvas.getContext("2d");

let particles = [];
let raf = null;

// Venue map links stay inactive until you add a URL above.
document.querySelectorAll("[data-map]").forEach(link => {
  const url = MAP_LINKS[link.dataset.map];

  if (url.trim()) {
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  } else {
    link.addEventListener("click", e => {
      e.preventDefault();
      alert("Add this venue's Google Maps URL in the MAP_LINKS section at the top of script.js.");
    });
  }
});

// Opening animation. Audio starts only after visitor interaction.
document.getElementById("open").addEventListener("click", () => {
  envelope.classList.add("open");
  burst(100);

  setTimeout(() => {
    opening.classList.add("hide");
    site.classList.add("visible");
    site.setAttribute("aria-hidden", "false");
    document.body.classList.remove("locked");

    musicButton.classList.add("visible");
    revealOnScroll();
    beginPetals();

    music.play()
      .then(() => musicState(true))
      .catch(() => musicState(false));
  }, 1250);
});

// Music toggle.
function musicState(playing) {
  musicButton.classList.toggle("playing", playing);
  musicButton.setAttribute(
    "aria-label",
    playing ? "Turn music off" : "Turn music on"
  );
}

musicButton.addEventListener("click", async () => {
  if (music.paused) {
    try {
      await music.play();
      musicState(true);
    } catch {
      alert(
        "Add your instrumental track at assets/music/wedding-instrumental.mp3 first."
      );
    }
  } else {
    music.pause();
    musicState(false);
  }
});

music.addEventListener("pause", () => musicState(false));

// Live countdowns.
function updateClocks() {
  const now = Date.now();

  document.querySelectorAll("[data-clock]").forEach(el => {
    let diff = Math.max(
      0,
      new Date(EVENT_DATES[el.dataset.clock]).getTime() - now
    );

    const days = Math.floor(diff / 86400000);
    diff %= 86400000;

    const hours = Math.floor(diff / 3600000);
    diff %= 3600000;

    const minutes = Math.floor(diff / 60000);
    diff %= 60000;

    const seconds = Math.floor(diff / 1000);

    const values = [
      [days, "DAYS"],
      [hours, "HOURS"],
      [minutes, "MINS"],
      [seconds, "SECS"]
    ];

    el.innerHTML = values.map((v, i) => `
      <span>
        <strong>${String(v[0]).padStart(i === 0 ? 3 : 2, "0")}</strong>
        <small>${v[1]}</small>
      </span>
      ${i < 3 ? "<i>:</i>" : ""}
    `).join("");
  });
}

updateClocks();
setInterval(updateClocks, 1000);

// Reveal sections as they enter the viewport.
function revealOnScroll() {
  const items = document.querySelectorAll(".reveal:not(.shown)");

  if (!("IntersectionObserver" in window)) {
    items.forEach(item => item.classList.add("shown"));
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("shown");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  items.forEach(item => observer.observe(item));
}

// Gentle falling gold petals.
function beginPetals() {
  const layer = document.getElementById("petals");

  setInterval(() => {
    if (document.hidden) return;

    const petal = document.createElement("i");
    petal.className = "petal";

    petal.style.left = Math.random() * 100 + "%";
    petal.style.setProperty(
      "--drift",
      (Math.random() * 180 - 90) + "px"
    );
    petal.style.animationDuration =
      (7 + Math.random() * 7) + "s";

    layer.appendChild(petal);

    setTimeout(() => petal.remove(), 15000);
  }, 850);
}

// Canvas gold particle fireworks.
function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = window.innerWidth * ratio;
  canvas.height = window.innerHeight * ratio;

  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function burst(count = 60) {
  const x = window.innerWidth * (0.2 + Math.random() * 0.6);
  const y = window.innerHeight * (0.2 + Math.random() * 0.35);

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1 + Math.random() * 5;

    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 50 + Math.random() * 45,
      max: 95,
      size: 1 + Math.random() * 2.4
    });
  }

  if (!raf) animate();
}

function animate() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  particles = particles.filter(particle => particle.life > 0);

  particles.forEach(particle => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += 0.035;
    particle.vx *= 0.992;
    particle.life--;

    ctx.beginPath();
    ctx.fillStyle =
      `rgba(231,194,122,${particle.life / particle.max})`;

    ctx.shadowBlur = 10;
    ctx.shadowColor = "#d8ad61";

    ctx.arc(
      particle.x,
      particle.y,
      particle.size,
      0,
      Math.PI * 2
    );

    ctx.fill();
  });

  ctx.shadowBlur = 0;

  if (particles.length) {
    raf = requestAnimationFrame(animate);
  } else {
    cancelAnimationFrame(raf);
    raf = null;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}

// Accessible gallery lightbox with keyboard navigation.
const photos = [
  ...document.querySelectorAll(".gallery-photo")
];

const lightbox = document.getElementById("lightbox");
const large = document.getElementById("large-photo");

let current = 0;

function showPhoto(index) {
  current = (index + photos.length) % photos.length;

  large.src = photos[current].dataset.photo;
  large.alt = photos[current].querySelector("img").alt;
}

function openPhoto(index) {
  showPhoto(index);
  lightbox.classList.add("open");
  document.body.classList.add("locked");
}

function closePhoto() {
  lightbox.classList.remove("open");
  document.body.classList.remove("locked");
}

photos.forEach((photo, index) => {
  photo.addEventListener("click", () => openPhoto(index));
});

document
  .getElementById("close-lightbox")
  .addEventListener("click", closePhoto);

document
  .getElementById("prev-photo")
  .addEventListener("click", () => showPhoto(current - 1));

document
  .getElementById("next-photo")
  .addEventListener("click", () => showPhoto(current + 1));

lightbox.addEventListener("click", event => {
  if (event.target === lightbox) closePhoto();
});

document.addEventListener("keydown", event => {
  if (!lightbox.classList.contains("open")) return;

  if (event.key === "Escape") closePhoto();
  if (event.key === "ArrowLeft") showPhoto(current - 1);
  if (event.key === "ArrowRight") showPhoto(current + 1);
});

// Interactive diya lighting.
document
  .getElementById("light-diya")
  .addEventListener("click", () => {
    document.getElementById("diya").classList.add("lit");
    burst(65);
  });
