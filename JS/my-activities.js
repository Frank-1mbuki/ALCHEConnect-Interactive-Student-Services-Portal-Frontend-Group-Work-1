const STORAGE_KEY = "alcheconnect-shortlist";
const STORAGE_VERSION_KEY = "alcheconnect-shortlist-version";

const activityCatalog = [
  {
    id: "robotics-club",
    title: "Robotics Club",
    category: "Club",
    description: "Build robots, learn coding, and collaborate on hands-on engineering projects.",
    date: "Every Wednesday, 5:30 PM",
    location: "Engineering Lab"
  },
  {
    id: "campus-orientation",
    title: "Campus Orientation",
    category: "Service",
    description: "Discover campus services, key support teams, and essential student resources.",
    date: "Friday, 12:00 PM",
    location: "Student Hub"
  },
  {
    id: "creative-writing",
    title: "Creative Writing Circle",
    category: "Club",
    description: "Share original work, exchange feedback, and develop your writing in a friendly group.",
    date: "Every Tuesday, 4:00 PM",
    location: "Library Seminar Room"
  },
  {
    id: "career-fair",
    title: "Student Career Fair",
    category: "Event",
    description: "Meet employers, explore opportunities, and practice networking with industry guests.",
    date: "Saturday, 10:00 AM",
    location: "Main Auditorium"
  },
  {
    id: "wellness-workshop",
    title: "Wellness Workshop",
    category: "Service",
    description: "Learn practical strategies for managing stress, study habits, and healthy routines.",
    date: "Thursday, 3:00 PM",
    location: "Wellness Centre"
  },
  {
    id: "football-club",
    title: "Football Club",
    category: "Club",
    description: "Train with teammates, improve your skills, and take part in friendly matches.",
    date: "Monday and Friday, 5:00 PM",
    location: "Campus Sports Field"
  },
  {
    id: "coding-society",
    title: "Coding Society",
    category: "Club",
    description: "Work on coding challenges, share projects, and learn with fellow student developers.",
    date: "Every Wednesday, 6:00 PM",
    location: "Technology Lab"
  },
  {
    id: "photography-club",
    title: "Photography Club",
    category: "Club",
    description: "Explore campus through photography and improve your visual storytelling skills.",
    date: "Every Saturday, 9:30 AM",
    location: "Arts Studio"
  },
  {
    id: "debate-society",
    title: "Debate Society",
    category: "Event",
    description: "Practise public speaking, critical thinking, and respectful discussion.",
    date: "Every Thursday, 5:00 PM",
    location: "Conference Room"
  },
  {
    id: "peer-tutoring",
    title: "Peer Tutoring",
    category: "Service",
    description: "Get friendly academic support or volunteer to help classmates succeed.",
    date: "Monday to Friday, 2:00 PM",
    location: "Learning Commons"
  }
];

const activitiesList = document.querySelector("#activities-list");
const emptyState = document.querySelector("#empty-state");
const listActions = document.querySelector("#list-actions");
const activityCount = document.querySelector("#activity-count");
const clearAllButton = document.querySelector("#clear-all");
const headingCount = document.querySelector("#heading-count");
const filterButtons = document.querySelectorAll(".filter-button");
const navToggle = document.querySelector(".nav-toggle");
const primaryNav = document.querySelector("#primary-navigation");
let activeFilter = "All";

function readShortlist() {
  const currentValue = localStorage.getItem(STORAGE_KEY);
  const initialIds = [
    "robotics-club",
    "campus-orientation",
    "creative-writing",
    "career-fair",
    "wellness-workshop",
    "football-club",
    "coding-society",
    "photography-club",
    "debate-society",
    "peer-tutoring"
  ];

  if (currentValue !== null) {
    try {
      const parsed = JSON.parse(currentValue);
      if (Array.isArray(parsed)) {
        if (localStorage.getItem(STORAGE_VERSION_KEY) !== "2") {
          const expandedList = [...new Set([...parsed, ...initialIds])];
          localStorage.setItem(STORAGE_KEY, JSON.stringify(expandedList));
          localStorage.setItem(STORAGE_VERSION_KEY, "2");
          return expandedList;
        }
        return parsed;
      }
    } catch (error) {
      return [];
    }
  }

  for (const legacyKey of ["shortlist", "myActivities", "alcheconnectShortlist"]) {
    const legacyValue = localStorage.getItem(legacyKey);
    if (legacyValue !== null) {
      try {
        const parsed = JSON.parse(legacyValue);
        if (Array.isArray(parsed)) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
          return parsed;
        }
      } catch (error) {
        // Ignore malformed legacy data.
      }
    }
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(initialIds));
  localStorage.setItem(STORAGE_VERSION_KEY, "2");
  return initialIds;
}

function saveShortlist(ids) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
}

function createCard(activity) {
  const card = document.createElement("article");
  card.className = "activity-card";
  card.dataset.activityId = activity.id;

  const accent = document.createElement("div");
  accent.className = "card-accent";
  accent.setAttribute("aria-hidden", "true");

  const content = document.createElement("div");
  content.className = "card-content";

  const category = document.createElement("span");
  category.className = "card-category";
  category.textContent = activity.category;

  const title = document.createElement("h2");
  title.textContent = activity.title;

  const description = document.createElement("p");
  description.textContent = activity.description;

  const meta = document.createElement("div");
  meta.className = "card-meta";

  const date = document.createElement("span");
  date.textContent = `Date: ${activity.date}`;

  const location = document.createElement("span");
  location.textContent = `Location: ${activity.location}`;

  meta.append(date, location);

  const actions = document.createElement("div");
  actions.className = "card-actions";

  const detailsLink = document.createElement("a");
  detailsLink.className = "details-link";
  detailsLink.href = `details.html?id=${encodeURIComponent(activity.id)}`;
  detailsLink.textContent = "View details";

  const removeButton = document.createElement("button");
  removeButton.className = "remove-button";
  removeButton.type = "button";
  removeButton.dataset.removeId = activity.id;
  removeButton.textContent = "Remove";
  removeButton.setAttribute("aria-label", `Remove ${activity.title} from My Activities`);

  actions.append(detailsLink, removeButton);
  content.append(category, title, description, meta, actions);
  card.append(accent, content);
  return card;
}

function render() {
  const shortlist = readShortlist();
  const savedActivities = shortlist
    .map((id) => activityCatalog.find((activity) => activity.id === id))
    .filter(Boolean);
  const visibleActivities = activeFilter === "All"
    ? savedActivities
    : savedActivities.filter((activity) => activity.category === activeFilter);

  activitiesList.replaceChildren();

  for (const activity of visibleActivities) {
    activitiesList.append(createCard(activity));
  }

  const count = savedActivities.length;
  activityCount.textContent = `${count} ${count === 1 ? "activity" : "activities"} saved`;
  headingCount.textContent = String(count);
  emptyState.hidden = count !== 0;
  listActions.hidden = count === 0;

  if (count > 0 && activeFilter !== "All" && visibleActivities.length === 0) {
    const noMatches = document.createElement("p");
    noMatches.className = "empty-filter-message";
    noMatches.textContent = `No saved ${activeFilter.toLowerCase()} activities.`;
    activitiesList.append(noMatches);
  }
}

activitiesList.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove-id]");
  if (!removeButton) {
    return;
  }

  const shortlist = readShortlist();
  const id = removeButton.dataset.removeId;
  saveShortlist(shortlist.filter((savedId) => savedId !== id));
  render();
});

clearAllButton.addEventListener("click", () => {
  saveShortlist([]);
  localStorage.setItem(STORAGE_VERSION_KEY, "2");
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

navToggle.addEventListener("click", () => {
  const isOpen = navToggle.getAttribute("aria-expanded") === "true";
  navToggle.setAttribute("aria-expanded", String(!isOpen));
  primaryNav.classList.toggle("open", !isOpen);
});

window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY) {
    render();
  }
});

render();
