"use strict";

document.documentElement.classList.add("js");

const cinematicIntro = document.querySelector(".cinematic-intro");
const introSkip = document.querySelector(".intro-skip");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const closeCinematicIntro = () => {
  if (!cinematicIntro || cinematicIntro.classList.contains("hidden")) return;
  cinematicIntro.classList.add("hidden");
  document.body.classList.remove("intro-active");
  document.querySelector(".site-header").removeAttribute("inert");
  document.querySelector("main").removeAttribute("inert");
  document.querySelector(".brand").focus();

  window.setTimeout(() => {
    cinematicIntro.classList.add("closed");
  }, prefersReducedMotion.matches ? 20 : 900);

  try {
    sessionStorage.setItem("portfolio-intro-seen", "true");
  } catch (error) {
    // The intro can still close when session storage is unavailable.
  }
};

if (cinematicIntro) {
  let hasSeenIntro = false;
  try {
    hasSeenIntro = sessionStorage.getItem("portfolio-intro-seen") === "true";
  } catch (error) {
    hasSeenIntro = false;
  }

  if (hasSeenIntro || prefersReducedMotion.matches) {
    cinematicIntro.classList.add("closed");
  } else {
    document.body.classList.add("intro-active");
    document.querySelector(".site-header").setAttribute("inert", "");
    document.querySelector("main").setAttribute("inert", "");
    introSkip.focus();
    introSkip.addEventListener("click", closeCinematicIntro);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !cinematicIntro.classList.contains("closed")) {
        closeCinematicIntro();
      } else if (event.key === "Tab" && !cinematicIntro.classList.contains("closed")) {
        event.preventDefault();
        introSkip.focus();
      }
    });
    window.setTimeout(closeCinematicIntro, 4200);
  }
}

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");
const header = document.querySelector(".site-header");
const backToTop = document.querySelector(".back-to-top");
const copyButton = document.querySelector(".copy-email");
const copyStatus = document.querySelector(".copy-status");
const navItems = document.querySelectorAll(".nav-links a");
const sections = document.querySelectorAll("main section[id]");
const scrollProgress = document.querySelector(".scroll-progress span");

document.getElementById("year").textContent = new Date().getFullYear();

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
  navLinks.classList.toggle("open", !isOpen);
});

navLinks.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    navLinks.classList.remove("open");
  }
});

window.addEventListener("scroll", () => {
  const atTop = window.scrollY > 20;
  header.classList.toggle("scrolled", atTop);
  backToTop.classList.toggle("visible", window.scrollY > 500);

  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
  scrollProgress.style.transform = "scaleX(" + Math.min(progress, 1) + ")";
}, { passive: true });

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: prefersReducedMotion.matches ? "auto" : "smooth" });
});

copyButton.addEventListener("click", async () => {
  const email = copyButton.dataset.email;

  try {
    await navigator.clipboard.writeText(email);
    copyStatus.textContent = "Email copied to clipboard.";
  } catch (error) {
    copyStatus.textContent = "Email: " + email;
  }
});

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      navItems.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
      });
    }
  });
}, { rootMargin: "-35% 0px -55% 0px" });

sections.forEach((section) => sectionObserver.observe(section));

const revealItems = document.querySelectorAll(".reveal, .reveal-hero");
const staggerItems = document.querySelectorAll(".stagger-card");

staggerItems.forEach((item, index) => {
  item.style.setProperty("--card-index", index % 5);
});

if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

  revealItems.forEach((item) => revealObserver.observe(item));
  staggerItems.forEach((item) => revealObserver.observe(item));
} else {
  [...revealItems, ...staggerItems].forEach((item) => item.classList.add("is-visible"));
}

document.querySelectorAll(".project-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const details = document.getElementById(button.getAttribute("aria-controls"));
    const isOpen = button.getAttribute("aria-expanded") === "true";

    button.setAttribute("aria-expanded", String(!isOpen));
    button.childNodes[0].textContent = isOpen ? "Details " : "Close ";
    details.classList.toggle("open", !isOpen);
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navLinks.classList.contains("open")) {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
    navLinks.classList.remove("open");
    menuToggle.focus();
  }
});

window.dispatchEvent(new Event("scroll"));
