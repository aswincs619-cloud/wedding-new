// Aarav & Diya — interactions and progressive enhancement
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const entryLoader = $("#entryLoader");
const entryOpen = $("#entryOpen");
const filmHero = $("#filmHero");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let heroRevealStarted = false;
const revealFilmHero = () => {
  if (!filmHero || heroRevealStarted) return;
  heroRevealStarted = true;
  filmHero.classList.add("is-entered");
  window.setTimeout(() => filmHero.classList.add("is-reeling"), prefersReducedMotion ? 0 : 450);
};

if (entryLoader && entryOpen) {
  const pageContent = [$(".site-header"), $("main"), $(".footer")].filter(Boolean);
  document.body.classList.add("entry-locked");
  pageContent.forEach(element => { element.inert = true; });

  const finishOpening = () => {
    entryLoader.remove();
    document.body.classList.remove("entry-locked");
    document.body.classList.remove("entry-opening");
    pageContent.forEach(element => { element.inert = false; });
    revealFilmHero();
    if (filmHero) filmHero.focus({ preventScroll: true });
  };

  if (prefersReducedMotion) {
    entryOpen.addEventListener("click", finishOpening, { once: true });
  } else {
    let openingStarted = false;
    let openingFinished = false;
    const completeOpening = () => {
      if (openingFinished) return;
      openingFinished = true;
      finishOpening();
    };
    const openEnvelope = () => {
      if (openingStarted) return;
      openingStarted = true;
      document.body.classList.add("entry-opening");
      entryLoader.classList.add("is-opening");
      revealFilmHero();
      window.setTimeout(completeOpening, 5000);
    };

    entryLoader.addEventListener("animationend", event => {
      if (event.target === entryLoader && event.animationName === "entryLoaderDismiss") completeOpening();
    });
    entryOpen.addEventListener("click", openEnvelope);
  }

  entryOpen.focus({ preventScroll: true });
} else {
  if (entryLoader) entryLoader.remove();
  revealFilmHero();
}

const enterInvitation = $("#enterInvitation");

const firstSection = $("#story");
if (enterInvitation && firstSection) {
  enterInvitation.addEventListener("click", () => {
    firstSection.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    });
    firstSection.focus({ preventScroll: true });
  });
}

const themeToggle = $("#themeToggle");
const themeColor = $('meta[name="theme-color"]');
function applyTheme(dark, persist) {
  document.body.classList.toggle("theme-dark", dark);
  document.body.classList.toggle("theme-light", !dark);
  if (themeToggle) {
    themeToggle.setAttribute("aria-pressed", String(dark));
    themeToggle.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
  }
  if (themeColor) themeColor.content = dark ? "#171411" : "#f1e5d3";
  if (persist) localStorage.setItem("aa-theme", dark ? "dark" : "light");
}
applyTheme(localStorage.getItem("aa-theme") === "dark", false);
if (themeToggle) themeToggle.addEventListener("click", () => {
  applyTheme(!document.body.classList.contains("theme-dark"), true);
});

const menuToggle = $("#menuToggle");
const mobileNav = $("#mobileNav");
if (menuToggle && mobileNav) {
  menuToggle.addEventListener("click", () => {
    const open = mobileNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });
  $$(".mobile-nav a").forEach(link => link.addEventListener("click", () => {
    mobileNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }));
}

const music = $("#backgroundMusic");
const musicToggle = $("#musicToggle");
const musicStatus = $("#musicStatus");
function setMusicStatus(message) {
  if (musicStatus) {
    musicStatus.textContent = message;
    musicStatus.classList.toggle("visible", Boolean(message));
  }
  const formStatus = $("#formStatus");
  if (formStatus) formStatus.textContent = message;
}
if (music && musicToggle) {
  musicToggle.addEventListener("click", async () => {
    musicToggle.disabled = true;
    try {
      if (music.paused) {
        await music.play();
        musicToggle.classList.add("active");
        musicToggle.setAttribute("aria-pressed", "true");
        musicToggle.setAttribute("aria-label", "Pause background music");
      } else {
        music.pause();
        musicToggle.classList.remove("active");
        musicToggle.setAttribute("aria-pressed", "false");
        musicToggle.setAttribute("aria-label", "Play background music");
      }
      setMusicStatus("");
    } catch (error) {
      console.error("Background music could not be played.", error);
      const missingTrack = music.src.endsWith("/music.mp3") && Boolean(music.error);
      setMusicStatus(missingTrack ? "Add a playable, licensed track at assets/music.mp3 to enable music." : "Music could not be played. Please check the audio file.");
    } finally {
      musicToggle.disabled = false;
    }
  });
}

// Countdown to the wedding ceremony: 13 February 2027, 11:00 AM India Standard Time.
const weddingDate = new Date("2027-02-13T11:00:00+05:30").getTime();
function updateCountdown() {
  let distance = weddingDate - Date.now();
  if (distance <= 0) {
    $("#days").textContent = "00"; $("#hours").textContent = "00";
    $("#minutes").textContent = "00"; $("#seconds").textContent = "00"; return;
  }
  const days = Math.floor(distance / 86400000); distance %= 86400000;
  const hours = Math.floor(distance / 3600000); distance %= 3600000;
  const minutes = Math.floor(distance / 60000); distance %= 60000;
  const seconds = Math.floor(distance / 1000);
  $("#days").textContent = String(days).padStart(2, "0");
  $("#hours").textContent = String(hours).padStart(2, "0");
  $("#minutes").textContent = String(minutes).padStart(2, "0");
  $("#seconds").textContent = String(seconds).padStart(2, "0");
}
updateCountdown(); setInterval(updateCountdown, 1000);

// Reveal page content as it enters the viewport.
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.13 });
$$(".reveal").forEach(el => revealObserver.observe(el));

const scrollProgress = $("#scrollProgress");
if (scrollProgress) {
  let progressFrame = 0;
  const updateScrollProgress = () => {
    if (progressFrame) return;
    progressFrame = window.requestAnimationFrame(() => {
      const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
      scrollProgress.style.transform = `scaleX(${progress})`;
      progressFrame = 0;
    });
  };
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  window.addEventListener("resize", updateScrollProgress);
  updateScrollProgress();
}

const navigationSections = ["story", "events", "gallery", "rsvp"]
  .map(id => document.getElementById(id))
  .filter(Boolean);
const sectionNavigationLinks = $$("nav a[href^='#']");
const sectionNavigationObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    sectionNavigationLinks.forEach(link => {
      if (link.hash === `#${entry.target.id}`) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  });
}, { rootMargin: "-42% 0px -50% 0px" });
navigationSections.forEach(section => sectionNavigationObserver.observe(section));

const lightbox = $("#lightbox"), lightboxImage = $("#lightboxImage");
const galleryTrack = $("#galleryTrack");
const galleryPrevious = $("#galleryPrevious"), galleryNext = $("#galleryNext");
const galleryCounter = $("#galleryCounter");
const galleryItems = $$(".gallery-item");
let galleryIndex = 0;
let galleryPointerStart = null;
let suppressGalleryClickUntil = 0;
function updateGallery() {
  galleryItems.forEach((item, index) => {
    let offset = index - galleryIndex;
    if (offset > galleryItems.length / 2) offset -= galleryItems.length;
    if (offset < -galleryItems.length / 2) offset += galleryItems.length;
    const visible = Math.abs(offset) <= 2;
    const title = item.dataset.title;
    item.dataset.position = visible ? String(offset) : "hidden";
    item.setAttribute("aria-hidden", String(!visible));
    item.setAttribute("aria-current", String(offset === 0));
    item.setAttribute("aria-label", `${offset === 0 ? "Open" : "Select"} photo ${index + 1} of ${galleryItems.length}: ${title}`);
    item.tabIndex = visible ? 0 : -1;
  });
  galleryCounter.textContent = `${String(galleryIndex + 1).padStart(2, "0")} / ${String(galleryItems.length).padStart(2, "0")}`;
  galleryTrack.setAttribute("aria-label", `Wedding photo gallery, photo ${galleryIndex + 1} of ${galleryItems.length}`);
}
function slideGallery(direction) {
  galleryIndex = (galleryIndex + direction + galleryItems.length) % galleryItems.length;
  updateGallery();
}
galleryPrevious.addEventListener("click", () => slideGallery(-1));
galleryNext.addEventListener("click", () => slideGallery(1));
galleryTrack.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    slideGallery(-1);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    slideGallery(1);
  }
});
galleryTrack.addEventListener("pointerdown", event => {
  if (event.pointerType === "mouse" && event.button !== 0) return;
  galleryPointerStart = { x: event.clientX, y: event.clientY };
});
galleryTrack.addEventListener("pointerup", event => {
  if (!galleryPointerStart) return;
  const deltaX = event.clientX - galleryPointerStart.x;
  const deltaY = event.clientY - galleryPointerStart.y;
  galleryPointerStart = null;
  if (Math.abs(deltaX) < 45 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
  suppressGalleryClickUntil = performance.now() + 400;
  slideGallery(deltaX < 0 ? 1 : -1);
});
galleryTrack.addEventListener("pointercancel", () => { galleryPointerStart = null; });
galleryItems.forEach((item, index) => item.addEventListener("click", () => {
  if (performance.now() < suppressGalleryClickUntil) return;
  if (index !== galleryIndex) {
    galleryIndex = index;
    updateGallery();
    return;
  }
  lightboxImage.src = item.dataset.full;
  lightboxImage.alt = item.querySelector("img").alt;
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
}));
updateGallery();
function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  lightboxImage.src = "";
}
$("#lightboxClose").addEventListener("click", closeLightbox);
lightbox.addEventListener("click", e => { if (e.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeLightbox(); });

// Download a calendar invitation (.ics) for the wedding ceremony.
$("#calendarButton").addEventListener("click", () => {
  const ics = [
    "BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Aarav and Diya//Wedding Invitation//EN",
    "CALSCALE:GREGORIAN","BEGIN:VEVENT","UID:aarav-diya-wedding-20270213@example.com",
    "DTSTAMP:20261225T000000Z","DTSTART:20270213T053000Z","DTEND:20270213T073000Z",
    "SUMMARY:Wedding of Aarav Menon and Diya Nair",
    "LOCATION:Willowbrook Chapel, Garden Lane, Mysuru, Karnataka",
    "DESCRIPTION:Wedding ceremony of Aarav Menon and Diya Nair. Ceremony begins at 11:00 AM IST.",
    "END:VEVENT","END:VCALENDAR"
  ].join("\\r\\n");
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = "Aarav-and-Diya-Wedding.ics";
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
});

// RSVP starter: prepares a message for the guest to share. Connect a backend to collect centrally.
$("#rsvpForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const message = [
    "Wedding RSVP — Aarav & Diya",
    `Name: ${data.get("name")}`,
    `Attendance: ${data.get("attendance")}`,
    `Guests: ${data.get("guests")}`,
    `Message: ${data.get("message") || "—"}`
  ].join("\\n");
  if (navigator.share) {
    try { await navigator.share({ title: "Wedding RSVP — Aarav & Diya", text: message }); }
    catch (err) { if (err.name !== "AbortError") $("#formStatus").textContent = "Your RSVP message is ready, but sharing was unavailable."; }
  } else if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(message);
      $("#formStatus").textContent = "RSVP copied. Please send it to the couple or family.";
    } catch { $("#formStatus").textContent = message; }
  } else {
    $("#formStatus").textContent = message;
  }
});

// Share the invitation URL.
$("#shareButton").addEventListener("click", async () => {
  const shareData = { title: "Aarav & Diya — Wedding Invitation", text: "Join us as we celebrate Aarav and Diya.", url: location.href };
  try {
    if (navigator.share) await navigator.share(shareData);
    else if (navigator.clipboard) {
      await navigator.clipboard.writeText(location.href);
      $("#shareButton").textContent = "Link copied ✓";
    }
  } catch (err) { if (err.name !== "AbortError") $("#shareButton").textContent = "Unable to share right now"; }
});
