
const header = document.querySelector(".site-header");
const scrollProgress = document.querySelector(".scroll-progress");
const navItems = document.querySelectorAll(".nav-links a");
const sections = document.querySelectorAll("main section[id]");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
        const isOpen = menuToggle.classList.toggle("open");
        navLinks.classList.toggle("open", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });
    navItems.forEach((link) => {
        link.addEventListener("click", () => {
            menuToggle.classList.remove("open");
            navLinks.classList.remove("open");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open navigation");
        });
    });
}

const updateScrollState = () => {
    header.classList.toggle("scrolled", window.scrollY > 50);
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 0;
    scrollProgress.style.width = `${progress}%`;

    let currentSection = sections[0].id;
    sections.forEach((section) => {
        if (window.scrollY >= section.offsetTop - header.offsetHeight - 80) {
            currentSection = section.id;
        }
    });
    navItems.forEach((link) => {
        const isCurrent = link.getAttribute("href") === `#${currentSection}`;
        link.classList.toggle("active", isCurrent);
        if (isCurrent) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    });
};

window.addEventListener("scroll", updateScrollState, { passive: true });
window.addEventListener("load", updateScrollState, { once: true });
updateScrollState();

document.querySelector("#year").textContent = new Date().getFullYear();

const revealTargets = document.querySelectorAll(
    ".section-heading, .about-grid, .skills-grid, .projects-grid, .document-grid, .contact-card"
);
const textTargets = document.querySelectorAll(
    "header .logo, header .nav-links a, main h1, main h2, main h3, main p, main .btn, " +
    "main .hero-stats strong, main .hero-stats span, main .about-card .number, main .project-index, " +
    "main .tag, main .project-link, main .document-icon, main .arrow, main .scroll-cue, " +
    "main .contact-link, footer p, footer a"
);

if ("IntersectionObserver" in window) {
    document.body.classList.add("js-motion");
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    revealTargets.forEach((target) => {
        target.classList.add("motion-reveal");
        if (target.matches(".about-grid, .document-grid")) {
            target.classList.add("reveal-left");
        } else if (target.matches(".skills-grid")) {
            target.classList.add("reveal-right");
        } else if (target.matches(".contact-card")) {
            target.classList.add("reveal-zoom");
        } else {
            target.classList.add("reveal-up");
        }
        revealObserver.observe(target);
    });

    textTargets.forEach((target) => {
        const siblingIndex = Array.prototype.indexOf.call(target.parentElement.children, target);
        target.classList.add("text-reveal");
        if (target.matches(".section-heading h2, .about-card h3, .skills-grid h3, .project-card h3, .document-card h3, .contact-card h3")) {
            target.classList.add("blur-reveal");
        }
        target.style.setProperty("--text-delay", `${Math.min(siblingIndex * 65, 260)}ms`);
        revealObserver.observe(target);
    });
}

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const hasFinePointer = window.matchMedia("(pointer: fine)").matches;

if (!prefersReducedMotion && hasFinePointer) {
    const hero = document.querySelector(".hero");
    const tiltCards = document.querySelectorAll(".skills-grid article, .project-card, .document-card");
    let heroFrame = 0;

    hero.addEventListener("pointermove", (event) => {
        const bounds = hero.getBoundingClientRect();
        const offsetX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 18;
        const offsetY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 14;
        cancelAnimationFrame(heroFrame);
        heroFrame = requestAnimationFrame(() => {
            hero.style.setProperty("--pointer-x", `${offsetX}px`);
            hero.style.setProperty("--pointer-y", `${offsetY}px`);
            hero.style.setProperty("--pointer-reverse-x", `${offsetX * -0.5}px`);
            hero.style.setProperty("--pointer-reverse-y", `${offsetY * -0.5}px`);
            heroFrame = 0;
        });
    }, { passive: true });

    hero.addEventListener("pointerleave", () => {
        cancelAnimationFrame(heroFrame);
        heroFrame = 0;
        hero.style.removeProperty("--pointer-x");
        hero.style.removeProperty("--pointer-y");
        hero.style.removeProperty("--pointer-reverse-x");
        hero.style.removeProperty("--pointer-reverse-y");
    });

    tiltCards.forEach((card) => {
        card.addEventListener("pointermove", (event) => {
            const bounds = card.getBoundingClientRect();
            const horizontal = (event.clientX - bounds.left) / bounds.width;
            const vertical = (event.clientY - bounds.top) / bounds.height;
            const rotateX = (0.5 - vertical) * 7;
            const rotateY = (horizontal - 0.5) * 9;
            card.style.setProperty("--tilt-x", `${rotateY}deg`);
            card.style.setProperty("--tilt-y", `${rotateX}deg`);
            card.style.setProperty("--glow-x", `${horizontal * 100}%`);
            card.style.setProperty("--glow-y", `${vertical * 100}%`);
            card.classList.add("tilt-active");
        }, { passive: true });

        card.addEventListener("pointerleave", () => {
            card.classList.remove("tilt-active");
            card.style.removeProperty("--tilt-x");
            card.style.removeProperty("--tilt-y");
            card.style.removeProperty("--glow-x");
            card.style.removeProperty("--glow-y");
        });
    });
}
