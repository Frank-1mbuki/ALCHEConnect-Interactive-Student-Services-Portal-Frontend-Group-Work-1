(() => {
  const activities = Array.isArray(window.ALCHE_ACTIVITIES)
    ? window.ALCHE_ACTIVITIES
    : [];
  const shortlist = window.ALCHE_SHORTLIST;
  const container = document.querySelector("#activity-details");
  const actions = document.querySelector(".details-actions");
  const registerLink = document.querySelector("#register-interest");
  const addButton = document.querySelector("#add-to-activities");
  const status = document.querySelector("#details-status");
  const navToggle = document.querySelector(".menu-toggle");
  const primaryNavigation = document.querySelector("#primary-navigation");

  if (!container) return;

  const activityId = new URLSearchParams(window.location.search).get("id");
  const activity = activities.find((item) => item.id === activityId);

  if (!activityId) {
    showError(container, "No activity was selected.");
    hideActions();
    finishLoading();
    return;
  }

  if (!activity) {
    showError(container, "This activity could not be found.");
    hideActions();
    finishLoading();
    return;
  }

  renderActivity(container, activity);
  document.title = `${activity.title} | ALCHEConnect`;
  if (registerLink) {
    registerLink.href = `register.html?id=${encodeURIComponent(activity.id)}`;
    registerLink.setAttribute("aria-label", `Register interest in ${activity.title}`);
  }
  if (actions) actions.hidden = false;

  if (addButton) {
    if (!shortlist?.getSavedIds || !shortlist?.setSavedIds) {
      addButton.disabled = true;
      addButton.setAttribute("aria-label", "Shortlist is unavailable");
      if (status) status.textContent = "Saving activities is currently unavailable.";
    } else {
      updateSaveButton(addButton, activity.id);
      addButton.addEventListener("click", () => {
        try {
          const savedIds = shortlist.getSavedIds();
          const isSaved = savedIds.includes(activity.id);
          shortlist.setSavedIds(
            isSaved
              ? savedIds.filter((id) => id !== activity.id)
              : [...savedIds, activity.id]
          );
          updateSaveButton(addButton, activity.id);
          if (status) {
            status.textContent = isSaved
              ? `${activity.title} removed from My Activities.`
              : `${activity.title} added to My Activities.`;
          }
        } catch {
          if (status) status.textContent = "Unable to update My Activities. Please try again.";
        }
      });

      window.addEventListener("storage", (event) => {
        if (event.key === shortlist.storageKey) {
          try {
            updateSaveButton(addButton, activity.id);
          } catch {
            if (status) status.textContent = "Unable to refresh your saved activities.";
          }
        }
      });
    }
  }

  initialiseNavigation();
  finishLoading();

  function hideActions() {
    if (actions) actions.hidden = true;
  }

  function finishLoading() {
    container.setAttribute("aria-busy", "false");
  }

  function initialiseNavigation() {
    if (!navToggle || !primaryNavigation) return;

    function closeNavigation(returnFocus = false) {
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open navigation");
      primaryNavigation.classList.remove("is-open");
      if (returnFocus) navToggle.focus();
    }

    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      navToggle.setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
      primaryNavigation.classList.toggle("is-open", !expanded);
    });

    primaryNavigation.addEventListener("click", (event) => {
      if (event.target instanceof Element && event.target.closest("a")) closeNavigation();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        closeNavigation(true);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 768) closeNavigation();
    });
  }
})();

function renderActivity(container, activity) {
  container.replaceChildren();

  const article = document.createElement("article");
  article.className = "activity-detail";

  const category = document.createElement("p");
  category.className = "activity-category";
  category.textContent = activity.categoryLabel || activity.category || "Activity";

  const heading = document.createElement("h2");
  heading.textContent = activity.title || "Untitled activity";

  const description = document.createElement("p");
  description.className = "activity-description";
  description.textContent = activity.description || "No description is available yet.";

  article.append(category, heading);

  if (activity.isSample) {
    const sampleNote = document.createElement("p");
    sampleNote.className = "activity-sample-note";
    sampleNote.textContent = "Sample listing — details may not represent a confirmed activity.";
    article.append(sampleNote);
  }

  if (activity.image) {
    const image = document.createElement("img");
    image.className = "activity-detail-image";
    image.src = activity.image;
    image.alt = activity.imageAlt || "";
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => image.remove(), { once: true });
    article.append(image);
  }

  article.append(description);

  const details = document.createElement("dl");
  details.className = "activity-meta";
  appendDetail(details, "Date and time", activity.dateTime || "Not specified");
  appendDetail(details, "Location", activity.location || "Not specified");
  appendDetail(details, "Duration", activity.duration || "Not specified");
  appendDetail(details, "Who can take part", activity.audience || "Not specified");
  appendDetail(details, "Cost", activity.cost || "Not specified");
  article.append(details);

  if (Array.isArray(activity.tags) && activity.tags.length > 0) {
    const tagsHeading = document.createElement("h3");
    tagsHeading.className = "activity-tags-heading";
    tagsHeading.textContent = "Topics";

    const tags = document.createElement("ul");
    tags.className = "activity-tags";
    activity.tags.forEach((tag) => {
      const item = document.createElement("li");
      item.textContent = String(tag);
      tags.append(item);
    });
    article.append(tagsHeading, tags);
  }

  if (activity.sourceUrl) {
    try {
      const sourceUrl = new URL(activity.sourceUrl, window.location.href);
      if (["https:", "http:"].includes(sourceUrl.protocol)) {
        const sourceLink = document.createElement("a");
        sourceLink.className = "details-link";
        sourceLink.href = sourceUrl.href;
        sourceLink.target = "_blank";
        sourceLink.rel = "noopener noreferrer";
        sourceLink.textContent = "Learn more (opens in a new tab)";
        article.append(sourceLink);
      }
    } catch {
      // Ignore malformed source URLs rather than rendering a broken link.
    }
  }

  container.append(article);
}

function appendDetail(list, label, value) {
  const term = document.createElement("dt");
  term.textContent = label;
  const description = document.createElement("dd");
  description.textContent = value;
  list.append(term, description);
}

function showError(container, message) {
  container.replaceChildren();

  const placeholder = document.createElement("div");
  placeholder.className = "details-placeholder";
  placeholder.setAttribute("role", "alert");

  const heading = document.createElement("h2");
  heading.textContent = "Activity unavailable";
  const description = document.createElement("p");
  description.textContent = message;
  const link = document.createElement("a");
  link.href = "explore.html";
  link.textContent = "Browse activities";

  placeholder.append(heading, description, link);
  container.append(placeholder);
}

function updateSaveButton(button, activityId) {
  const isSaved = window.ALCHE_SHORTLIST.getSavedIds().includes(activityId);
  button.textContent = isSaved ? "Remove from My Activities" : "Add to My Activities";
  button.setAttribute("aria-pressed", String(isSaved));
  button.setAttribute(
    "aria-label",
    `${isSaved ? "Remove" : "Add"} ${document.querySelector(".activity-detail h2")?.textContent || "activity"} ${isSaved ? "from" : "to"} My Activities`
  );
}
