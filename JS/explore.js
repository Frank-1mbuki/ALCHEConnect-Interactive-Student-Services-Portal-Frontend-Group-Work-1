(() => {
  const activities = window.ALCHE_ACTIVITIES;
  const shortlist = window.ALCHE_SHORTLIST;
  const grid = document.querySelector("#activity-grid");
  const searchInput = document.querySelector("#activity-search");
  const count = document.querySelector("#activity-count");
  const emptyState = document.querySelector("#activities-empty");
  const sortSelect = document.querySelector("#activity-sort");
  const filterButtons = document.querySelectorAll(".activity-filter");
  const navToggle = document.querySelector(".nav-toggle");
  const primaryNavigation = document.querySelector("#primary-navigation");
  const activeFilters = new Set(["all"]);
  const cardsById = new Map();

  function normalizeWhitespace(value) {
    return value.replace(/\s+/g, " ").trim();
  }

  function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function setHighlightedText(element, value, escapedQuery) {
    element.replaceChildren();
    if (!escapedQuery) {
      element.append(document.createTextNode(value));
      return;
    }

    const pattern = new RegExp(escapedQuery, "gi");
    let lastIndex = 0;
    let match;

    while ((match = pattern.exec(value)) !== null) {
      element.append(document.createTextNode(value.slice(lastIndex, match.index)));
      const highlight = document.createElement("mark");
      highlight.textContent = match[0];
      element.append(highlight);
      lastIndex = pattern.lastIndex;
    }

    element.append(document.createTextNode(value.slice(lastIndex)));
  }

  function createActivityCard(activity) {
    const descriptionText = normalizeWhitespace(activity.description);
    const card = document.createElement("article");
    card.className = "activity-card";
    card.dataset.activityId = activity.id;
    card.dataset.category = activity.category;
    card.dataset.search = normalizeWhitespace([
      activity.title,
      activity.categoryLabel,
      descriptionText,
      ...(activity.tags || [])
    ].join(" ")).toLowerCase();

    const imageContainer = document.createElement("div");
    imageContainer.className = "activity-card-image";

    const image = document.createElement("img");
    image.src = activity.image;
    image.alt = activity.imageAlt;
    image.loading = "lazy";
    image.decoding = "async";
    imageContainer.append(image);

    const content = document.createElement("div");
    content.className = "activity-card-content";

    const category = document.createElement("p");
    category.className = "activity-card-category";
    const categoryText = normalizeWhitespace(
      `${activity.categoryLabel}${activity.isSample ? " · Sample" : ""}`
    );
    category.textContent = categoryText;

    const title = document.createElement("h3");
    title.textContent = activity.title;

    const description = document.createElement("p");
    description.textContent = descriptionText;
    card._searchableText = { categoryText, title: activity.title, descriptionText };
    card._searchableElements = { category, title, description };

    const detailsLink = document.createElement("a");
    detailsLink.href = `details.html?id=${encodeURIComponent(activity.id)}`;
    detailsLink.className = "activity-details-link";
    detailsLink.setAttribute("aria-label", `View details for ${activity.title}`);
    detailsLink.append(document.createTextNode("View activity details "));

    const arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "→";
    detailsLink.append(arrow);

    const saveButton = document.createElement("button");
    saveButton.className = "activity-save-button";
    saveButton.type = "button";
    saveButton.dataset.savedActivityId = activity.id;
    saveButton.setAttribute("aria-label", `Add ${activity.title} to My Activities`);

    content.append(category, title, description, detailsLink, saveButton);
    card.append(imageContainer, content);
    return card;
  }

  function updateSaveButtons() {
    const savedIds = new Set(shortlist.getSavedIds());
    grid.querySelectorAll("[data-saved-activity-id]").forEach((button) => {
      const activity = activities.find((item) => item.id === button.dataset.savedActivityId);
      const isSaved = savedIds.has(button.dataset.savedActivityId);
      button.textContent = isSaved ? "Remove from My Activities" : "Add to My Activities";
      button.setAttribute("aria-pressed", String(isSaved));
      if (activity) {
        button.setAttribute(
          "aria-label",
          `${isSaved ? "Remove" : "Add"} ${activity.title} ${isSaved ? "from" : "to"} My Activities`
        );
      }
    });
  }

  function getSortedActivities() {
    const sortedActivities = [...activities];

    if (sortSelect.value === "title-desc") {
      sortedActivities.sort((a, b) => b.title.localeCompare(a.title));
    } else if (sortSelect.value === "category") {
      sortedActivities.sort((a, b) =>
        a.categoryLabel.localeCompare(b.categoryLabel) || a.title.localeCompare(b.title)
      );
    } else if (sortSelect.value === "title-asc") {
      sortedActivities.sort((a, b) => a.title.localeCompare(b.title));
    }

    return sortedActivities;
  }

  function updateActivities() {
    const query = normalizeWhitespace(searchInput.value);
    const escapedQuery = escapeRegex(query);
    const searchPattern = query ? new RegExp(escapedQuery, "i") : null;
    let visibleCount = 0;

    getSortedActivities().forEach((activity) => {
      const card = cardsById.get(activity.id);
      const matchesCategory = activeFilters.has("all") || activeFilters.has(activity.category);
      const matchesSearch = !searchPattern || searchPattern.test(card.dataset.search);
      const isVisible = matchesCategory && matchesSearch;

      const { categoryText, title, descriptionText } = card._searchableText;
      const { category, title: titleElement, description } = card._searchableElements;
      setHighlightedText(category, categoryText, escapedQuery);
      setHighlightedText(titleElement, title, escapedQuery);
      setHighlightedText(description, descriptionText, escapedQuery);
      card.hidden = !isVisible;
      grid.append(card);
      if (isVisible) visibleCount += 1;
    });

    count.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? "activity" : "activities"}`;
    emptyState.hidden = visibleCount > 0;
  }

  function closeNavigation() {
    if (!navToggle || !primaryNavigation) return;
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open navigation");
    primaryNavigation.classList.remove("is-open");
  }

  activities.forEach((activity) => {
    const card = createActivityCard(activity);
    cardsById.set(activity.id, card);
  });

  searchInput.addEventListener("input", updateActivities);
  sortSelect.addEventListener("change", updateActivities);

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const category = button.dataset.filter;

      if (category === "all") {
        activeFilters.clear();
        activeFilters.add("all");
      } else {
        activeFilters.delete("all");
        if (activeFilters.has(category)) {
          activeFilters.delete(category);
        } else {
          activeFilters.add(category);
        }
        if (activeFilters.size === 0) activeFilters.add("all");
      }

      filterButtons.forEach((filter) => {
        const isActive = activeFilters.has(filter.dataset.filter);
        filter.classList.toggle("is-active", isActive);
        filter.setAttribute("aria-pressed", String(isActive));
      });

      updateActivities();
    });
  });

  grid.addEventListener("click", (event) => {
    const saveButton = event.target.closest("[data-saved-activity-id]");
    if (saveButton) {
      const activityId = saveButton.dataset.savedActivityId;
      const savedIds = shortlist.getSavedIds();
      shortlist.setSavedIds(
        savedIds.includes(activityId)
          ? savedIds.filter((id) => id !== activityId)
          : [...savedIds, activityId]
      );
      updateSaveButtons();
      return;
    }

    // Allow clicking any non-control part of a card to open its details.
    if (event.target.closest("a, button")) return;
    const card = event.target.closest(".activity-card[data-activity-id]");
    if (!card || card.hidden) return;

    window.location.href = `details.html?id=${encodeURIComponent(card.dataset.activityId)}`;
  });

  window.addEventListener("storage", (event) => {
    if (event.key === shortlist.storageKey) updateSaveButtons();
  });

  if (navToggle && primaryNavigation) {
    navToggle.addEventListener("click", () => {
      const isExpanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!isExpanded));
      navToggle.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
      primaryNavigation.classList.toggle("is-open", !isExpanded);
    });

    primaryNavigation.addEventListener("click", (event) => {
      if (event.target instanceof Element && event.target.closest("a")) {
        closeNavigation();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        closeNavigation();
        navToggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 850) closeNavigation();
    });
  }

  updateActivities();
  updateSaveButtons();
})();
