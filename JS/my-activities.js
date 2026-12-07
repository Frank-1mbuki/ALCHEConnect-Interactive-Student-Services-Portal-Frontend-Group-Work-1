const activities = window.ALCHE_ACTIVITIES;
const shortlist = window.ALCHE_SHORTLIST;
const activitiesList = document.querySelector("#activities-list");
const emptyState = document.querySelector("#empty-state");
const listActions = document.querySelector("#list-actions");
const activityCount = document.querySelector("#activity-count");
const clearAllButton = document.querySelector("#clear-all");
const headingCount = document.querySelector("#heading-count");
const filterButtons = document.querySelectorAll(".filter-button");
const searchInput = document.querySelector("#activity-search");
const sortSelect = document.querySelector("#activity-sort");
const navToggle = document.querySelector(".nav-toggle");
const primaryNav = document.querySelector("#primary-navigation");
let activeFilter = "all";

function createCard(activity) {
  const card = document.createElement("article");
  card.className = "activity-card";
  card.dataset.activityId = activity.id;

  const accent = document.createElement("div");
  accent.className = "card-accent";
  accent.setAttribute("aria-hidden", "true");

  const imageContainer = document.createElement("div");
  imageContainer.className = "activity-card-image";
  const image = document.createElement("img");
  image.src = activity.image;
  image.alt = activity.imageAlt;
  image.loading = "lazy";
  image.decoding = "async";
  imageContainer.append(image);

  const content = document.createElement("div");
  content.className = "card-content";

  const category = document.createElement("span");
  category.className = "card-category";
  category.textContent = `${activity.categoryLabel}${activity.isSample ? " · Sample" : ""}`;

  const title = document.createElement("h2");
  title.textContent = activity.title;

  const description = document.createElement("p");
  description.textContent = activity.description;

  const actions = document.createElement("div");
  actions.className = "card-actions";

  if (activity.sourceUrl) {
    const sourceLink = document.createElement("a");
    sourceLink.className = "details-link";
    sourceLink.href = activity.sourceUrl;
    sourceLink.target = "_blank";
    sourceLink.rel = "noopener noreferrer";
    sourceLink.textContent = "Learn more";
    actions.append(sourceLink);
  } else {
    const sampleNote = document.createElement("span");
    sampleNote.className = "sample-note";
    sampleNote.textContent = "Sample listing";
    actions.append(sampleNote);
  }

  const removeButton = document.createElement("button");
  removeButton.className = "remove-button";
  removeButton.type = "button";
  removeButton.dataset.removeId = activity.id;
  removeButton.textContent = "Remove";
  removeButton.setAttribute("aria-label", `Remove ${activity.title} from My Activities`);
  actions.append(removeButton);

  content.append(category, title, description, actions);
  card.append(accent, imageContainer, content);
  return card;
}

function getVisibleActivities(savedActivities) {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const matchingActivities = savedActivities.filter((activity) => {
    const matchesCategory = activeFilter === "all" || activity.category === activeFilter;
    const searchableText = [
      activity.title,
      activity.categoryLabel,
      activity.description,
      ...(activity.tags || [])
    ].join(" ").toLocaleLowerCase();
    return matchesCategory && searchableText.includes(query);
  });

  if (sortSelect.value === "title-desc") {
    matchingActivities.sort((a, b) => b.title.localeCompare(a.title));
  } else if (sortSelect.value === "category") {
    matchingActivities.sort((a, b) =>
      a.categoryLabel.localeCompare(b.categoryLabel) || a.title.localeCompare(b.title)
    );
  } else {
    matchingActivities.sort((a, b) => a.title.localeCompare(b.title));
  }

  return matchingActivities;
}

function render() {
  const savedActivities = shortlist.getSavedIds()
    .map((id) => activities.find((activity) => activity.id === id))
    .filter(Boolean);
  const visibleActivities = getVisibleActivities(savedActivities);

  activitiesList.replaceChildren();
  visibleActivities.forEach((activity) => activitiesList.append(createCard(activity)));

  const savedCount = savedActivities.length;
  headingCount.textContent = String(savedCount);
  activityCount.textContent = `Showing ${visibleActivities.length} of ${savedCount} saved ${savedCount === 1 ? "opportunity" : "opportunities"}`;
  emptyState.hidden = savedCount !== 0;
  listActions.hidden = savedCount === 0;

  if (savedCount > 0 && visibleActivities.length === 0) {
    const noMatches = document.createElement("p");
    noMatches.className = "empty-filter-message";
    noMatches.textContent = "No saved opportunities match these filters. Try another search or category.";
    activitiesList.append(noMatches);
  }
}

activitiesList.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove-id]");
  if (!removeButton) return;

  const savedIds = shortlist.getSavedIds();
  shortlist.setSavedIds(savedIds.filter((id) => id !== removeButton.dataset.removeId));
  render();
});

clearAllButton.addEventListener("click", () => {
  shortlist.setSavedIds([]);
  render();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;

    filterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });

    render();
  });
});

searchInput.addEventListener("input", render);
sortSelect.addEventListener("change", render);

navToggle.addEventListener("click", () => {
  const isOpen = navToggle.getAttribute("aria-expanded") === "true";
  navToggle.setAttribute("aria-expanded", String(!isOpen));
  primaryNav.classList.toggle("open", !isOpen);
});

window.addEventListener("storage", (event) => {
  if (event.key === shortlist.storageKey) render();
});

render();
