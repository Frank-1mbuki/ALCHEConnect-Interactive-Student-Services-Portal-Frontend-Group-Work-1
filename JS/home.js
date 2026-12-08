document.addEventListener("DOMContentLoaded", () => {
  /* -----------------------------------------
     1. Mobile Hamburger Menu Toggle
     ----------------------------------------- */
  const menuToggle = document.getElementById("menu-toggle");
  const primaryNav = document.getElementById("primary-nav");

  function closeMenu() {
    if (!menuToggle || !primaryNav) return;
    primaryNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
  }

  function openMenu() {
    if (!menuToggle || !primaryNav) return;
    primaryNav.classList.add("is-open");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close navigation menu");
  }

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      if (isExpanded) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && primaryNav.classList.contains("is-open")) {
        closeMenu();
        menuToggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 768) {
        closeMenu();
      }
    });
  }

  /* -----------------------------------------
     2. Auto-Switching Background Hero (4s)
     ----------------------------------------- */
  const bgSlides = Array.from(document.querySelectorAll(".hero-bg-slide"));
  const slideCaption = document.getElementById("hero-slide-caption");

  const heroCaptions = [
    "Highlight: Student Societies & Campus Community",
    "Highlight: Peer Academic Support & Study Circles",
    "Highlight: Sustainability & Coastal Stewardship",
    "Highlight: Campus Wellness, Sports & Culture"
  ];

  let slideIndex = 0;
  const AUTO_INTERVAL_MS = 4000;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function setHeroSlide(index) {
    if (!bgSlides.length) return;
    slideIndex = index % bgSlides.length;

    bgSlides.forEach((slide, i) => {
      slide.classList.toggle("is-active", i === slideIndex);
    });

    if (slideCaption && heroCaptions[slideIndex]) {
      slideCaption.textContent = heroCaptions[slideIndex];
    }
  }

  if (bgSlides.length > 1 && !prefersReducedMotion) {
    window.setInterval(() => {
      setHeroSlide(slideIndex + 1);
    }, AUTO_INTERVAL_MS);
  }

  /* -----------------------------------------
     3. Live Search Bar & Category Filter Pills
     ----------------------------------------- */
  const searchForm = document.getElementById("home-search-form");
  const searchInput = document.getElementById("home-search-input");
  const clearBtn = document.getElementById("clear-search-btn");
  const resetEmptyBtn = document.getElementById("reset-empty-btn");
  const filterPills = Array.from(document.querySelectorAll(".filter-pill"));
  const cards = Array.from(document.querySelectorAll(".opportunity-card"));
  const statusText = document.getElementById("search-result-count");
  const emptyBox = document.getElementById("no-search-results");

  let activeCategory = "all";

  function filterOpportunities() {
    if (!cards.length) return;
    const query = (searchInput?.value || "").trim().toLowerCase();
    let visibleCount = 0;

    cards.forEach((card) => {
      const category = card.dataset.category || "";
      const keywords = (card.dataset.keywords || "").toLowerCase();
      const text = card.textContent.toLowerCase();

      const matchesCategory = activeCategory === "all" || category === activeCategory;
      const matchesQuery = !query || text.includes(query) || keywords.includes(query);

      const isVisible = matchesCategory && matchesQuery;
      card.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    if (clearBtn) {
      clearBtn.hidden = !query && activeCategory === "all";
    }

    if (emptyBox) {
      emptyBox.hidden = visibleCount > 0;
    }

    if (statusText) {
      statusText.textContent =
        visibleCount === cards.length && !query && activeCategory === "all"
          ? `Showing all ${cards.length} featured opportunities`
          : `Showing ${visibleCount} of ${cards.length} featured opportunities`;
    }
  }

  function resetFilters() {
    if (searchInput) searchInput.value = "";
    activeCategory = "all";
    filterPills.forEach((pill) => {
      pill.classList.toggle("is-active", pill.dataset.category === "all");
    });
    filterOpportunities();
  }

  searchForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    filterOpportunities();
  });

  searchInput?.addEventListener("input", filterOpportunities);

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      activeCategory = pill.dataset.category || "all";
      filterPills.forEach((btn) => btn.classList.toggle("is-active", btn === pill));
      filterOpportunities();
    });
  });

  clearBtn?.addEventListener("click", resetFilters);
  resetEmptyBtn?.addEventListener("click", resetFilters);
});