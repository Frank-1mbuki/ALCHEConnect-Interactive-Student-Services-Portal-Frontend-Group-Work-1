(() => {
  const activities = window.ALCHE_ACTIVITIES;
  const shortlist = window.ALCHE_SHORTLIST;
  const container = document.querySelector("#activity-details");
  const addButton = document.querySelector("#add-to-activities");

  if (!container) return;

  const activityId = new URLSearchParams(window.location.search).get("id");

  if (!activityId) {
    showError(container, "No activity was selected.", "Browse activities");
    if (addButton) addButton.hidden = true;
    return;
  }

  const activity = activities.find((item) => item.id === activityId);

  if (!activity) {
    showError(container, "This activity could not be found.", "Browse activities");
    if (addButton) addButton.hidden = true;
    return;
  }

  renderActivity(container, activity);
  document.title = `${activity.title} | ALCHEConnect`;

  if (addButton) {
    updateSaveButton(addButton, activity.id);

    addButton.addEventListener("click", () => {
      const savedIds = shortlist.getSavedIds();
      const isSaved = savedIds.includes(activity.id);

      shortlist.setSavedIds(
        isSaved
          ? savedIds.filter((id) => id !== activity.id)
          : [...savedIds, activity.id]
      );

      updateSaveButton(addButton, activity.id);
    });

    window.addEventListener("storage", (event) => {
      if (event.key === shortlist.storageKey) {
        updateSaveButton(addButton, activity.id);
      }
    });
  }
})();

function renderActivity(container, activity) {
  container.replaceChildren();

  const article = document.createElement("article");
  article.className = "activity-detail";

  const category = document.createElement("p");
  category.className = "activity-category";
  category.textContent = activity.categoryLabel;

  const heading = document.createElement("h1");
  heading.textContent = activity.title;

  const description = document.createElement("p");
  description.className = "activity-description";
  description.textContent = activity.description;

  if (activity.image) {
    const image = document.createElement("img");
    image.className = "activity-detail-image";
    image.src = activity.image;
    image.alt = activity.imageAlt || "";
    image.loading = "lazy";
    image.decoding = "async";
    article.append(image);
  }

  const tags = document.createElement("ul");
  tags.className = "activity-tags";

  (activity.tags || []).forEach((tag) => {
    const item = document.createElement("li");
    item.textContent = tag;
    tags.append(item);
  });

  article.append(category, heading, description);

  if (activity.dateTime) {
    const date = document.createElement("p");
    date.textContent = `Date: ${activity.dateTime}`;
    article.append(date);
  }

  if (activity.location) {
    const location = document.createElement("p");
    location.textContent = `Location: ${activity.location}`;
    article.append(location);
  }

  if ((activity.tags || []).length) article.append(tags);

  if (activity.sourceUrl) {
    const sourceLink = document.createElement("a");
    sourceLink.className = "details-link";
    sourceLink.href = activity.sourceUrl;
    sourceLink.target = "_blank";
    sourceLink.rel = "noopener noreferrer";
    sourceLink.textContent = "Learn more";
    article.append(sourceLink);
  }

  container.append(article);
}

function showError(container, message, actionLabel) {
  container.replaceChildren();

  const placeholder = document.createElement("div");
  placeholder.className = "details-placeholder";
  placeholder.setAttribute("role", "alert");

  const heading = document.createElement("h1");
  heading.textContent = "Activity unavailable";

  const description = document.createElement("p");
  description.textContent = message;

  const link = document.createElement("a");
  link.href = "explore.html";
  link.textContent = actionLabel;

  placeholder.append(heading, description, link);
  container.append(placeholder);
}

function updateSaveButton(button, activityId) {
  const isSaved = window.ALCHE_SHORTLIST.getSavedIds().includes(activityId);
  button.textContent = isSaved
    ? "Remove from My Activities"
    : "Add to My Activities";
  button.setAttribute("aria-pressed", String(isSaved));
}
