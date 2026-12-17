// ============================================================
// DATA
// ============================================================
const testimonials = [
  {
    quote:
      "Working with Usaid has been an excellent experience. He has a real talent for turning messy, complex datasets into clear, actionable insights that everyone can follow. His expertise in Python and data analysis has often been my go-to resource, and what sets him apart is his patience and willingness to share knowledge. Usaid not only solves problems but also helps elevate the entire team's understanding of the data.",
    author: "Umar Khan",
    title: "Position: Data Analyst at TechCreator",
    date: "Date: November 26, 2024",
  },
  {
    quote:
      "Usaid's approach to structuring and cleaning data impressed us from the very beginning. He built a clear reporting workflow that gave us full visibility into our key metrics, resulting in faster, better-informed decisions. Beyond his technical depth, he communicates clearly and works well with others, which makes collaboration easy. Usaid is a true professional we'd be more than happy to work with again.",
    author: "Muhammad Arsalan",
    title: "Position: ML Engineer (Self-Employed)",
    date: "Date: February 02, 2025",
  },
  {
    quote:
      "Usaid consistently delivers beyond expectations and has been a key asset to our projects. He automated our recurring reporting process, cutting hours of manual spreadsheet work down to minutes, which had a huge impact on the team's productivity.",
    author: "Hamdan Ahmad",
    title: "Position: Project Manager at TechCreator",
    date: "Date: December 30, 2024",
  },
];

// ============================================================
// 2. PARALLAX EFFECT — requestAnimationFrame based
// ============================================================
function initParallax() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const profilePhoto = document.querySelector(".parallax-element");
  const parallaxHeaders = document.querySelectorAll(".parallax-header");

  let ticking = false;
  let lastScrollY = window.scrollY;

  const onScroll = () => {
    lastScrollY = window.scrollY;
    if (!ticking) {
      requestAnimationFrame(() => {
        updateParallax(lastScrollY);
        ticking = false;
      });
      ticking = true;
    }
  };

  const updateParallax = (scrollY) => {
    // Profile photo — subtle upward float
    if (profilePhoto) {
      const rect = profilePhoto.getBoundingClientRect();
      const centerY = rect.top + rect.height / 2;
      const viewH = window.innerHeight;
      const offset = ((centerY - viewH / 2) / viewH) * 14;
      profilePhoto.style.transform = `translateY(${offset}px)`;
    }

    // Section headers — very gentle parallax
    parallaxHeaders.forEach((header) => {
      const rect = header.getBoundingClientRect();
      const centerY = rect.top + rect.height / 2;
      const viewH = window.innerHeight;
      const offset = ((centerY - viewH / 2) / viewH) * 8;
      // Only apply if AOS has already animated it
      if (header.classList.contains("aos-animate")) {
        header.style.transform = `translateY(${offset}px)`;
      }
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });
}

// ============================================================
// 3. MAGNETIC BUTTONS
// ============================================================
function initMagneticButtons() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const magneticBtns = document.querySelectorAll(".magnetic-btn");

  magneticBtns.forEach((btn) => {
    let rafId = null;

    btn.addEventListener("mousemove", (e) => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const rect = btn.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const deltaX = (e.clientX - centerX) * 0.28;
        const deltaY = (e.clientY - centerY) * 0.28;
        btn.style.transform = `translate(${deltaX}px, ${deltaY}px)`;
      });
    });

    btn.addEventListener("mouseleave", () => {
      if (rafId) cancelAnimationFrame(rafId);
      btn.style.transform = "";
    });
  });
}

// ============================================================
// OPTIONAL SECTION REVEAL
// ============================================================
// Reveal secondary sections without hiding the site behind a loading screen.
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.body.classList.add("animate-sections");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      if (!isIntersecting) return;
      target.classList.add("aos-animate");
      observer.unobserve(target);
    });
  }, { threshold: 0.1 });
  document.querySelectorAll("[data-aos]").forEach((element) => observer.observe(element));
}
initParallax();
initMagneticButtons();

// ============================================================
// 6. THEME TOGGLE
// ============================================================
const themeToggleBtn = document.getElementById("mode-toggle");
const currentTheme = localStorage.getItem("theme");

const applyTheme = (isDark) => {
  document.body.classList.toggle("dark-mode", isDark);
  themeToggleBtn.setAttribute("aria-pressed", String(isDark));
};

applyTheme(currentTheme === "dark");

themeToggleBtn.addEventListener("click", () => {
  const isDark = !document.body.classList.contains("dark-mode");
  applyTheme(isDark);
  localStorage.setItem("theme", isDark ? "dark" : "light");
});

// ============================================================
// 7. SHOW MORE / SHOW LESS SKILLS
// ============================================================
const wrapper = document.querySelector(".minor-skills-wrapper");
const showMoreBtn = document.querySelector(".show-more-btn");
const btnContainer = document.querySelector(".show-more-btn-container");
let isExpanded = false;

if (showMoreBtn) {
  showMoreBtn.addEventListener("click", () => {
    wrapper.classList.toggle("expanded");
    isExpanded = !isExpanded;
    showMoreBtn.textContent = isExpanded ? "Show Less" : "Show More";
    showMoreBtn.setAttribute("aria-expanded", isExpanded.toString());

    if (!isExpanded) {
      btnContainer.classList.add("contracting");
      setTimeout(() => btnContainer.classList.remove("contracting"), 700);
    }
  });
}

// ============================================================
// 8. MODAL HELPERS
// ============================================================
const lockBodyScroll = (lock) => {
  document.body.style.overflow = lock ? "hidden" : "";
};

const openModal = (modal) => {
  const content = modal.querySelector(".modal-content");
  modal.style.display = "block";
  content.classList.remove("closing");
  modal.removeAttribute("aria-hidden");
  setTimeout(() => modal.classList.add("show"), 10);
  lockBodyScroll(true);
  // Focus first focusable element
  const focusable = modal.querySelector(
    "button, [href], input, select, textarea",
  );
  if (focusable) setTimeout(() => focusable.focus(), 100);
};

const closeModal = (modal, duration = 380) => {
  const content = modal.querySelector(".modal-content");
  modal.classList.remove("show");
  content.classList.add("closing");
  modal.setAttribute("aria-hidden", "true");
  setTimeout(() => {
    modal.style.display = "none";
    content.classList.remove("closing");
    lockBodyScroll(false);
  }, duration);
};

// ============================================================
// 9. TESTIMONIAL CAROUSEL + MODAL
// ============================================================
document.addEventListener("DOMContentLoaded", () => {
  const slider = document.querySelector(".slider");
  const slides = document.querySelectorAll(".slide");
  const prevBtn = document.querySelector(".carousel-btn.prev");
  const nextBtn = document.querySelector(".carousel-btn.next");
  const dots = document.querySelectorAll(".carousel-dot");

  if (slider && slides.length > 0 && prevBtn && nextBtn) {
    let currentIndex = 0;
    const slideCount = slides.length;
    let autoplayInterval = null;

    const updateCarousel = (index) => {
      currentIndex = (index + slideCount) % slideCount;
      slider.style.transform = `translateX(-${currentIndex * 100}%)`;

      // Update dots
      dots.forEach((dot, i) => {
        dot.classList.toggle("active", i === currentIndex);
        dot.setAttribute(
          "aria-selected",
          i === currentIndex ? "true" : "false",
        );
      });

      // Update aria-live for screen readers
      slides.forEach((slide, i) => {
        slide.setAttribute(
          "aria-hidden",
          i !== currentIndex ? "true" : "false",
        );
      });
    };

    const startAutoplay = () => {
      autoplayInterval = setInterval(() => {
        updateCarousel(currentIndex + 1);
      }, 5000);
    };

    const resetAutoplay = () => {
      clearInterval(autoplayInterval);
      startAutoplay();
    };

    nextBtn.addEventListener("click", () => {
      updateCarousel(currentIndex + 1);
      resetAutoplay();
    });

    prevBtn.addEventListener("click", () => {
      updateCarousel(currentIndex - 1);
      resetAutoplay();
    });

    // Dot navigation
    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        updateCarousel(parseInt(dot.dataset.index));
        resetAutoplay();
      });
    });

    // Touch/swipe support
    let touchStartX = 0;
    let touchEndX = 0;

    slider.parentElement.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.changedTouches[0].screenX;
      },
      { passive: true },
    );

    slider.parentElement.addEventListener(
      "touchend",
      (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 40) {
          updateCarousel(diff > 0 ? currentIndex + 1 : currentIndex - 1);
          resetAutoplay();
        }
      },
      { passive: true },
    );

    // Initialize
    updateCarousel(0);
    startAutoplay();

    // Pause autoplay on hover
    const carouselEl = document.querySelector(".carousel");
    carouselEl.addEventListener("mouseenter", () =>
      clearInterval(autoplayInterval),
    );
    carouselEl.addEventListener("mouseleave", startAutoplay);

    // ---- Testimonial Modal ----
    const tModal = document.getElementById("testimonial-modal");
    const tModalText = document.getElementById("modal-text");
    const tModalAuthorInfo = document.getElementById("modal-author-info");
    const tCloseBtn = document.getElementById("modal-close-btn");

    const openTModal = (testimonialId) => {
      const testimonial = testimonials[testimonialId];
      if (!testimonial) return;
      tModalText.textContent = testimonial.quote;
      tModalAuthorInfo.innerHTML = `
        <p><strong>${testimonial.author}</strong></p>
        <p>${testimonial.title}</p>
        <p>${testimonial.date}</p>
      `;
      openModal(tModal);
    };

    // Open via slide click or Read More button
    slides.forEach((slide) => {
      slide.addEventListener("click", (e) => {
        // Don't open modal if clicking the Read More button (it handles its own click)
        if (e.target.classList.contains("read-more-link")) {
          openTModal(parseInt(slide.dataset.testimonialId));
          return;
        }
        openTModal(parseInt(slide.dataset.testimonialId));
      });

      // Keyboard accessibility
      slide.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openTModal(parseInt(slide.dataset.testimonialId));
        }
      });
    });

    tCloseBtn.addEventListener("click", () => closeModal(tModal));
    tModal.addEventListener("click", (e) => {
      if (e.target === tModal) closeModal(tModal);
    });

    // Global Escape key
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        if (tModal.classList.contains("show")) closeModal(tModal);
      }
    });
  }
});
