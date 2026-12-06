const STORAGE_KEY = "alcheconnect-shortlist";
const STORAGE_VERSION_KEY = "alcheconnect-shortlist-version";

// IDs correspond to the data-activity-id values added to Explore cards.
const activities = [
  { id: "student-venture-program", title: "Student Venture Program", category: "Build & create", description: "Get support to develop an idea and make a positive mark in your community.", location: "ALCHE campus, Beau Plan", date: "See program schedule", time: "Contact ALCHE for upcoming sessions", image: "https://alcheducation.com/wp-content/uploads/2025/04/Untitled-8.png", imageAlt: "ALCHE alumni and founders of the Rwazi platform" },
  { id: "study-abroad-exchange", title: "Study abroad & exchange", category: "Global experiences", description: "Broaden your worldview through immersive study abroad and exchange experiences.", location: "International partner campuses", date: "Dates vary by program", time: "See program details", image: "https://alcheducation.com/wp-content/uploads/2024/07/Yuri.jpeg", imageAlt: "ALCHE alumnus Yuri Coret, a study abroad participant" },
  { id: "internships-work-experience", title: "Internships & work experience", category: "Hands-on learning", description: "Take learning into the workplace through real-world internship experience.", location: "Partner workplaces", date: "Dates vary by placement", time: "See placement details", image: "https://alcheducation.com/wp-content/uploads/2024/07/Arinze.jpeg", imageAlt: "ALCHE alumnus Arinze Obiezue" },
  { id: "conferences-talks", title: "Conferences & talks", category: "Events & community", description: "Explore event announcements and recaps, including conferences and community talks.", location: "ALCHE campus and event venues", date: "Check the ALCHE events calendar", time: "Varies by event", image: "https://alcheducation.com/wp-content/uploads/2026/10/TED-ALCHE-1024x678.jpg", imageAlt: "ALCHE's TEDx event" },
  { id: "masterclasses", title: "Masterclasses", category: "Global experiences", description: "Learn from visiting experts and take part in focused masterclass experiences.", location: "ALCHE campus", date: "Dates vary by masterclass", time: "See event details", image: "https://alcheducation.com/wp-content/uploads/2024/07/Diana.jpeg", imageAlt: "ALCHE alumna Diana Nyaama Asilga" },
  { id: "volunteer-activities", title: "Volunteer activities", category: "Global experiences", description: "Take part in volunteer activities and contribute to meaningful work in the community.", location: "Community locations", date: "Dates vary by opportunity", time: "See opportunity details", image: "https://alcheducation.com/wp-content/uploads/2026/11/MG_1753-1024x683.jpg", imageAlt: "Students joining the ALCHE community" },
  { id: "career-preparation", title: "Career preparation", category: "Global experiences", description: "Build confidence for your next steps through career preparation experiences.", location: "ALCHE campus", date: "See career development schedule", time: "Varies by session", image: "https://alcheducation.com/wp-content/uploads/2022/05/Re-imagine-University-Freds-Speech.jpg", imageAlt: "A speaker sharing ideas at an ALCHE event" },
  { id: "interview-experts", title: "Interview experts", category: "Hands-on learning", description: "Hear directly from experts and industry professionals as you explore your interests.", location: "ALCHE campus or online", date: "Dates vary by session", time: "See session details", image: "https://alcheducation.com/wp-content/uploads/2026/10/devfest-alche-117-scaled.jpg", imageAlt: "A community event at ALCHE" },
  { id: "field-studies", title: "Field studies", category: "Hands-on learning", description: "Explore questions in context through field studies shaped around your learning goals.", location: "Campus and field locations", date: "Dates vary by study", time: "See study details", image: "https://alcheducation.com/wp-content/uploads/2026/07/Campus-3-1024x684.jpg", imageAlt: "Buildings and grounds at the ALCHE campus" },
  { id: "shadow-professionals", title: "Shadow professionals", category: "Hands-on learning", description: "See how professionals work and connect your studies with real-world practice.", location: "Partner workplaces", date: "Dates arranged with host", time: "See placement details", image: "https://alcheducation.com/wp-content/uploads/2022/05/shutterstock_729348985-1.jpeg", imageAlt: "Professionals collaborating in a work setting" },
  { id: "off-campus-projects", title: "Off-campus projects", category: "Hands-on learning", description: "Apply your learning beyond campus through practical, real-world projects.", location: "Project locations vary", date: "Dates vary by project", time: "See project details", image: "https://alcheducation.com/wp-content/uploads/2026/10/SmarVe.jpg", imageAlt: "A project featured by ALCHE" },
  { id: "explore-mauritius", title: "Explore Mauritius", category: "Outdoors", description: "Discover outdoor activities across Mauritius, from forests and beaches to mountain peaks.", location: "Across Mauritius", date: "Dates vary by activity", time: "See activity details", image: "assets/images/explore/alche%20img.jpg", imageAlt: "Green outdoor spaces at the ALCHE campus" }
];

const details = document.querySelector("#activity-details");
const loadingState = document.querySelector("#details-loading");
const content = document.querySelector("#details-content");
const missingState = document.querySelector("#details-missing");
const addButton = document.querySelector("#add-to-activities");
const feedback = document.querySelector("#action-feedback");
const actions = document.querySelector("#details-actions");
let selectedActivity = null;

function renderActivity(activity) {
  document.querySelector("#activity-category").textContent = activity.category;
  document.querySelector("#activity-title").textContent = activity.title;
  document.querySelector("#activity-description").textContent = activity.description;
  document.querySelector("#activity-location").textContent = activity.location;
  document.querySelector("#activity-date").textContent = activity.date;
  document.querySelector("#activity-time").textContent = activity.time;
  const image = document.querySelector("#activity-image");
  image.src = activity.image;
  image.alt = activity.imageAlt;
  image.hidden = !activity.image;
  document.title = `${activity.title} | ALCHEConnect`;
  selectedActivity = activity;
  loadingState.hidden = true;
  missingState.hidden = true;
  content.hidden = false;
  details.dataset.state = "populated";
  details.setAttribute("aria-busy", "false");
  addButton.disabled = false;
  const saved = getSavedIds().includes(activity.id);
  updateAddedState(saved);
}

function showMissingActivity() {
  loadingState.hidden = true;
  content.hidden = true;
  missingState.hidden = false;
  actions.hidden = true;
  details.dataset.state = "missing";
  details.setAttribute("aria-busy", "false");
  document.title = "Activity Not Found | ALCHEConnect";
}

function getSavedIds() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function updateAddedState(isAdded) {
  addButton.textContent = isAdded ? "Added to My Activities" : "Add to My Activities";
  addButton.classList.toggle("is-added", isAdded);
  addButton.setAttribute("aria-pressed", String(isAdded));
  addButton.dataset.state = isAdded ? "added" : "ready";
  if (isAdded) feedback.textContent = `${selectedActivity.title} is in My Activities.`;
}

addButton.addEventListener("click", () => {
  if (!selectedActivity) return;
  const savedIds = getSavedIds();
  if (!savedIds.includes(selectedActivity.id)) savedIds.push(selectedActivity.id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds));
    localStorage.setItem(STORAGE_VERSION_KEY, "2");
    updateAddedState(true);
  } catch {
    feedback.textContent = "Your browser couldn’t save this activity. Check your storage settings and try again.";
  }
});

const activityId = new URLSearchParams(window.location.search).get("id");
const activity = activities.find((item) => item.id === activityId);
if (activity) renderActivity(activity);
else showMissingActivity();

const navToggle = document.querySelector(".nav-toggle");
const primaryNavigation = document.querySelector("#primary-navigation");
navToggle.addEventListener("click", () => {
  const expanded = navToggle.getAttribute("aria-expanded") === "true";
  navToggle.setAttribute("aria-expanded", String(!expanded));
  navToggle.setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
  primaryNavigation.classList.toggle("is-open", !expanded);
});
primaryNavigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open navigation");
    primaryNavigation.classList.remove("is-open");
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
    navToggle.click();
    navToggle.focus();
  }
});
