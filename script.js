// Amala & Anjo — interactions and progressive enhancement
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const loadingGate = $("#loading-gate");
const envelopeCard = $("#envelope-card");
const gateOpeningFlap = $("#gate-opening-flap");
const gateTitle = $("#gate-title");
const openInvitationButton = $("#open-invitation-btn");
const loaderProgressRing = $("#loader-progress-ring");
const loaderProgressText = $("#loader-progress-text");
const loaderProgressPercentage = $("#loader-progress-percentage");
const enterInvitation = $("#enterInvitation");
const filmHero = $("#filmHero");

if (loadingGate && envelopeCard && gateOpeningFlap && gateTitle && openInvitationButton &&
    loaderProgressRing && loaderProgressText && loaderProgressPercentage) {
  const backgroundElements = $$("body > :not(#loading-gate):not(script):not(svg)");
  let isOpening = false;
  document.body.classList.add("gate-active");
  backgroundElements.forEach(element => {
    element.inert = true;
    element.setAttribute("aria-hidden", "true");
  });
  gateTitle.focus();

  const imageSources = Array.from(new Set(
    $$(".film-frame img").map(image => image.currentSrc || image.src)
  ));
  let completedImages = 0;
  const failedImages = [];
  const updateGateProgress = () => {
    const progress = imageSources.length
      ? Math.round(completedImages / imageSources.length * 100)
      : 100;
    loaderProgressRing.style.setProperty("--progress", `${progress * 3.6}deg`);
    loaderProgressRing.setAttribute("aria-valuenow", String(progress));
    loaderProgressPercentage.textContent = `${progress}%`;
  };
  const preloadGateImage = source => new Promise(resolve => {
    const image = new Image();
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
    image.src = source;
    if (image.complete) {
      window.setTimeout(() => resolve(image.naturalWidth > 0), 0);
    }
  });

  updateGateProgress();
  Promise.all(imageSources.map(source => preloadGateImage(source).then(loaded => {
    completedImages += 1;
    if (!loaded) failedImages.push(source);
    updateGateProgress();
  }))).then(() => {
    document.body.classList.add("gate-ready");
    loaderProgressText.textContent = failedImages.length
      ? "Some photos could not be loaded. You can still open the invitation."
      : "Your invitation is ready.";
    openInvitationButton.disabled = false;
    openInvitationButton.setAttribute("aria-label", "Break the wax seal to open the invitation");
    openInvitationButton.focus();
  }).catch(error => {
    console.error("Unable to prepare the invitation gate.", error);
    loaderProgressText.textContent = "Unable to prepare the invitation. Please reload.";
  });

  openInvitationButton.addEventListener("click", () => {
    if (isOpening || openInvitationButton.disabled) return;
    isOpening = true;
    envelopeCard.classList.add("is-opening");
    openInvitationButton.setAttribute("aria-label", "Opening the wedding invitation");
    loaderProgressText.textContent = "Opening your invitation…";

    const durationValue = getComputedStyle(gateOpeningFlap).transitionDuration.split(",")[0].trim();
    const duration = parseFloat(durationValue) * (durationValue.endsWith("ms") ? 1 : 1000);
    let hasOpened = false;
    let fallbackTimer;
    const finishOpening = () => {
      if (hasOpened) return;
      hasOpened = true;
      gateOpeningFlap.removeEventListener("transitionend", onFlapOpened);
      window.clearTimeout(fallbackTimer);
      if (filmHero) filmHero.classList.add("is-playing");
      loadingGate.classList.add("is-closing");
      window.setTimeout(() => {
        loadingGate.remove();
        document.body.classList.remove("gate-active", "gate-ready");
        backgroundElements.forEach(element => {
          element.inert = false;
          element.removeAttribute("aria-hidden");
        });
        if (enterInvitation) enterInvitation.focus({ preventScroll: true });
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 550);
    };
    const onFlapOpened = event => {
      if (event.propertyName === "transform") finishOpening();
    };

    gateOpeningFlap.addEventListener("transitionend", onFlapOpened);
    fallbackTimer = window.setTimeout(finishOpening, duration + 100);
  });

  loadingGate.addEventListener("keydown", event => {
    if (event.key === "Tab") {
      event.preventDefault();
      if (openInvitationButton.disabled) gateTitle.focus();
      else openInvitationButton.focus();
    }
  });
}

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

// Countdown to the wedding ceremony: 9 January 2027, 11:00 AM India Standard Time.
const weddingDate = new Date("2027-01-09T11:00:00+05:30").getTime();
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
    const title = item.querySelector("span").textContent.replace(/^\d+\s*\/\s*/, "");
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
    "BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Amala and Anjo//Wedding Invitation//EN",
    "CALSCALE:GREGORIAN","BEGIN:VEVENT","UID:amala-anjo-wedding-20270109@example.com",
    "DTSTAMP:20261129T000000Z","DTSTART:20270109T053000Z","DTEND:20270109T073000Z",
    "SUMMARY:Wedding of Amala Saju and Anjo Thomas",
    "LOCATION:St Antony's Church, Chengalam East P.O., Kottayam, Kerala",
    "DESCRIPTION:Wedding ceremony of Amala Saju and Anjo Thomas. Ceremony begins at 11:00 AM IST.",
    "END:VEVENT","END:VCALENDAR"
  ].join("\\r\\n");
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = "Amala-and-Anjo-Wedding.ics";
  document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
});

// RSVP starter: prepares a message for the guest to share. Connect a backend to collect centrally.
$("#rsvpForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const message = [
    "Wedding RSVP — Amala & Anjo",
    `Name: ${data.get("name")}`,
    `Attendance: ${data.get("attendance")}`,
    `Guests: ${data.get("guests")}`,
    `Message: ${data.get("message") || "—"}`
  ].join("\\n");
  if (navigator.share) {
    try { await navigator.share({ title: "Wedding RSVP — Amala & Anjo", text: message }); }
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
  const shareData = { title: "Amala & Anjo — Wedding Invitation", text: "Join us as we celebrate Amala and Anjo.", url: location.href };
  try {
    if (navigator.share) await navigator.share(shareData);
    else if (navigator.clipboard) {
      await navigator.clipboard.writeText(location.href);
      $("#shareButton").textContent = "Link copied ✓";
    }
  } catch (err) { if (err.name !== "AbortError") $("#shareButton").textContent = "Unable to share right now"; }
});
