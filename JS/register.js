(() => {
  "use strict";

  const REGISTRATIONS_KEY = "alcheconnect-interest-registrations";
  const SHORTLIST_KEY = "alcheconnect-shortlist";
  const activities = Array.isArray(window.ALCHE_ACTIVITIES) ? window.ALCHE_ACTIVITIES : [];

  const activitySelect = document.querySelector("#activity-select");
  const activityFeedback = document.querySelector("#activity-feedback");
  const activityCard = document.querySelector("#activity-card");
  const activityImageWrap = document.querySelector("#activity-image-wrap");
  const activityImage = document.querySelector("#activity-image");
  const activityCategory = document.querySelector("#activity-category");
  const activityTitle = document.querySelector("#activity-title");
  const activityDescription = document.querySelector("#activity-description");
  const activitySchedule = document.querySelector("#activity-schedule");
  const activityLocation = document.querySelector("#activity-location");
  const activityResources = document.querySelector("#activity-resources");
  const pageMessage = document.querySelector("#page-message");
  const form = document.querySelector("#registration-form");
  const formHeading = document.querySelector("#form-heading");
  const formIntro = document.querySelector("#form-intro");
  const typeSpecificFields = document.querySelector("#type-specific-fields");
  const availabilityFeedback = document.querySelector("#availability-feedback");
  const availabilityInputs = [...document.querySelectorAll('input[name="availability"]')];
  const submissionFeedback = document.querySelector("#submission-feedback");
  const confirmation = document.querySelector("#confirmation-view");
  const confirmationMessage = document.querySelector("#confirmation-message");

  const fields = {
    name: document.querySelector("#student-name"),
    studentId: document.querySelector("#student-id"),
    email: document.querySelector("#student-email"),
    programme: document.querySelector("#academic-programme"),
    cohort: document.querySelector("#student-cohort"),
    year: document.querySelector("#year-of-study"),
    consent: document.querySelector("#interest-consent")
  };

  const feedback = {
    name: document.querySelector("#name-feedback"),
    studentId: document.querySelector("#id-feedback"),
    email: document.querySelector("#email-feedback"),
    programme: document.querySelector("#programme-feedback"),
    cohort: document.querySelector("#cohort-feedback"),
    year: document.querySelector("#year-feedback"),
    consent: document.querySelector("#consent-feedback")
  };

  const patterns = {
    name: /^[\p{L}][\p{L}\p{M}'’ .-]{1,59}$/u,
    studentId: /^ALC-\d{6}$/,
    email: /^[A-Z0-9](?:[A-Z0-9._%+-]*[A-Z0-9])?@(?:alueducation|alustudent|alustaff)\.com$/i
  };

  const programmeDurations = new Map([
    ["Bachelor of Software Engineering", 3],
    ["BSc. (Hons) Entrepreneurial Leadership", 3],
    ["BSc. (Hons) Computer Science", 4],
    ["BSc. (Hons) International Business and Trade", 4]
  ]);
  const cohortStartDates = new Map([
    ["2025-02", { year: 2025, month: 2 }],
    ["2025-10", { year: 2025, month: 10 }],
    ["2026-02", { year: 2026, month: 2 }],
    ["2026-10", { year: 2026, month: 10 }]
  ]);

  let selectedActivity = null;
  let selectedKind = "opportunity";
  let recoveredBrowserData = false;

  function setFeedback(element, message) {
    if (element) element.textContent = message || "";
  }

  function setInvalid(field, message, feedbackElement) {
    field.classList.toggle("is-invalid", Boolean(message));
    field.classList.toggle("is-valid", !message && Boolean(field.value || field.checked));
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
    setFeedback(feedbackElement, message);
    return !message;
  }

  function updateStudyYear() {
    const duration = programmeDurations.get(fields.programme.value);
    const cohortStart = cohortStartDates.get(fields.cohort.value);
    if (!duration || !cohortStart) {
      fields.year.value = "";
      return;
    }

    const today = new Date();
    const completedYears =
      today.getFullYear() -
      cohortStart.year -
      (today.getMonth() + 1 < cohortStart.month ? 1 : 0);

    if (completedYears < 0) {
      fields.year.value = "";
    } else if (completedYears >= duration) {
      fields.year.value = "Completed";
    } else {
      fields.year.value = `Year ${completedYears + 1}`;
    }
  }

  function updateAvailability(changedInput) {
    const flexibleInput = availabilityInputs.find((input) => input.value === "Flexible");

    if (changedInput.value === "Flexible" && changedInput.checked) {
      availabilityInputs.forEach((input) => {
        if (input !== changedInput) input.checked = false;
      });
    } else if (changedInput.checked) {
      if (flexibleInput) flexibleInput.checked = false;
      const selectedSpecificOptions = availabilityInputs.filter(
        (input) => input.checked && input.value !== "Flexible"
      );
      if (selectedSpecificOptions.length > 2) {
        changedInput.checked = false;
        setFeedback(availabilityFeedback, "Choose no more than two specific availability options.");
        return;
      }
    }

    setFeedback(availabilityFeedback, "");
  }

  function getKind(activity) {
    const rawKind = String(
      activity.type || activity.activityType || activity.engagementType || activity.kind || ""
    ).toLowerCase();
    const category = String(activity.category || "").toLowerCase();
    const categoryLabel = String(activity.categoryLabel || "").toLowerCase();

    if (rawKind.includes("club") || category === "clubs" || category === "club" || categoryLabel.includes("club")) {
      return "club";
    }
    if (rawKind.includes("event") || category === "events" || category === "event") {
      return "event";
    }
    if (rawKind.includes("resource") || rawKind.includes("document")) {
      return "resource";
    }
    return "opportunity";
  }

  function setPageMessage(message, isError) {
    pageMessage.textContent = message || "";
    pageMessage.classList.toggle("is-error", Boolean(isError));
  }

  function safeHttpUrl(value) {
    if (typeof value !== "string" || !value.trim()) return null;
    try {
      const url = new URL(value, window.location.href);
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
    } catch {
      return null;
    }
  }

  function addResourceLink(label, value, className) {
    const url = safeHttpUrl(value);
    if (!url) return false;

    const link = document.createElement("a");
    link.className = className || "activity-resource-link";
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = label;
    activityResources.append(link);
    return true;
  }

  function appendQuestion({ label, id, name, type, required, placeholder, options, hint }) {
    const wrapper = document.createElement("div");
    wrapper.className = "field";

    const fieldLabel = document.createElement("label");
    fieldLabel.className = "field-label";
    fieldLabel.htmlFor = id;
    fieldLabel.textContent = label + (required ? " *" : "");

    let control;
    let controlContainer;
    if (type === "select") {
      controlContainer = document.createElement("div");
      controlContainer.className = "select-wrap";
      control = document.createElement("select");
      control.className = "input select";
      const placeholderOption = document.createElement("option");
      placeholderOption.value = "";
      placeholderOption.textContent = "Choose an option";
      control.append(placeholderOption);
      options.forEach((option) => {
        const element = document.createElement("option");
        element.value = option;
        element.textContent = option;
        control.append(element);
      });
      const caret = document.createElement("span");
      caret.className = "select-caret";
      caret.setAttribute("aria-hidden", "true");
      caret.textContent = "▾";
      controlContainer.append(control, caret);
    } else {
      control = document.createElement("textarea");
      control.className = "input textarea";
      control.rows = 4;
      control.maxLength = 600;
      control.placeholder = placeholder || "";
      if (required) control.minLength = 10;
    }
    control.id = id;
    control.name = name;
    control.required = Boolean(required);
    control.setAttribute("aria-describedby", id + "-hint " + id + "-feedback");

    const hintElement = document.createElement("p");
    hintElement.className = "field-hint";
    hintElement.id = id + "-hint";
    hintElement.textContent = hint || "";

    const errorElement = document.createElement("p");
    errorElement.className = "field-feedback";
    errorElement.id = id + "-feedback";
    errorElement.setAttribute("aria-live", "polite");

    wrapper.append(fieldLabel, controlContainer || control, hintElement, errorElement);
    typeSpecificFields.append(wrapper);
  }

  function renderTypeSpecificFields(activity) {
    typeSpecificFields.replaceChildren();
    selectedKind = getKind(activity);

    if (selectedKind === "club") {
      formHeading.textContent = "Club membership interest";
      formIntro.textContent = "Tell the club what draws you to the community. Membership is subject to confirmation by its organizers.";
      appendQuestion({
        label: "What interests you about joining this club?",
        id: "club-motivation",
        name: "motivation",
        type: "textarea",
        required: true,
        placeholder: "Share what you hope to learn, contribute, or enjoy...",
        hint: "A few sentences help the club understand your interests."
      });
      return;
    }

    if (selectedKind === "event") {
      formHeading.textContent = "Event interest";
      formIntro.textContent = "Let the organizers know whether you plan to attend.";
      appendQuestion({
        label: "Your response",
        id: "event-response",
        name: "eventResponse",
        type: "select",
        required: true,
        options: ["I plan to attend", "I am interested, but not sure yet", "I would like more information"],
        hint: "You can update the organizers if your plans change."
      });
      return;
    }

    formHeading.textContent = "Opportunity interest";
    formIntro.textContent = "Share a little about what interests you and how you would like to take part.";
    appendQuestion({
      label: "Why are you interested in this opportunity?",
      id: "opportunity-motivation",
      name: "motivation",
      type: "textarea",
      required: true,
      placeholder: "Tell us what caught your attention...",
      hint: "A few sentences are enough."
    });
  }

  function renderActivity(activity) {
    selectedActivity = activity;
    confirmation.classList.add("hidden");
    activityFeedback.textContent = "";
    activitySelect.classList.remove("is-invalid");
    activitySelect.removeAttribute("aria-invalid");
    activityResources.replaceChildren();
    setPageMessage("", false);

    if (!activity) {
      activityCard.classList.add("hidden");
      form.classList.add("hidden");
      return;
    }

    activityCard.classList.remove("hidden");
    activityCategory.textContent =
      (activity.categoryLabel || activity.category || "ALCHE activity") +
      (activity.isSample ? " · Sample listing" : "");
    activityTitle.textContent = activity.title || "Selected activity";
    activityDescription.textContent = activity.description || "";

    const schedule = activity.dateTime || activity.date;
    activitySchedule.textContent = schedule ? "When: " + schedule : "Schedule: To be confirmed";
    activityLocation.textContent = activity.location ? "Where: " + activity.location : "Location: To be confirmed";

    if (activity.image) {
      activityImage.src = activity.image;
      activityImage.alt = activity.imageAlt || activity.title || "Activity image";
      activityImageWrap.classList.remove("hidden");
      activityImage.onerror = () => activityImageWrap.classList.add("hidden");
    } else {
      activityImage.removeAttribute("src");
      activityImageWrap.classList.add("hidden");
    }

    const documentUrl = activity.documentUrl || activity.resourceUrl;
    const hasDocument = addResourceLink("Read the activity document", documentUrl);
    if (!hasDocument && activity.sourceUrl) {
      addResourceLink("More information from ALCHE", activity.sourceUrl);
    }

    if (
      activity.attendeeListPublic === true &&
      activity.attendeeListUrl
    ) {
      addResourceLink("View attendees who opted in", activity.attendeeListUrl);
    } else if (Number.isFinite(activity.attendeeCount) && activity.attendeeCount >= 0) {
      const count = document.createElement("p");
      count.className = "activity-meta";
      count.textContent = activity.attendeeCount + " attending";
      activityResources.append(count);
    }

    const kind = getKind(activity);
    const registrationEnabled =
      activity.registrationEnabled === true ||
      (activity.registration && activity.registration.enabled === true);
    if (kind === "resource" && !registrationEnabled) {
      form.classList.add("hidden");
      setPageMessage(
        hasDocument || activity.sourceUrl
          ? "This listing is a resource rather than a sign-up. Use the reading link above."
          : "This resource does not have a reading link yet. Please check back later.",
        false
      );
      return;
    }

    renderTypeSpecificFields(activity);
    form.classList.remove("hidden");
    form.classList.remove("submitted");
  }

  function updateActivityQuery(id) {
    const url = new URL(window.location.href);
    if (id) url.searchParams.set("id", id);
    else url.searchParams.delete("id");
    window.history.replaceState({}, "", url);
  }

  function populateActivityOptions() {
    const uniqueActivities = new Map();
    activities.forEach((activity) => {
      if (activity && typeof activity.id === "string" && activity.id.trim()) {
        if (!uniqueActivities.has(activity.id)) uniqueActivities.set(activity.id, activity);
      }
    });

    [...uniqueActivities.values()]
      .sort((a, b) => String(a.title || "").localeCompare(String(b.title || "")))
      .forEach((activity) => {
        const option = document.createElement("option");
        option.value = activity.id;
        option.textContent = activity.title || activity.id;
        activitySelect.append(option);
      });

    return uniqueActivities;
  }

  function validateField(field) {
    const value = field.type === "checkbox" ? field.checked : field.value.trim();
    const messageElement = document.getElementById(
      field.id === "student-id" ? "id-feedback" :
      field.id === "academic-programme" ? "programme-feedback" :
      field.id === "student-cohort" ? "cohort-feedback" :
      field.id === "year-of-study" ? "year-feedback" :
      field.id === "interest-consent" ? "consent-feedback" :
      field.id + "-feedback"
    );
    let message = "";

    if (field.id === "year-of-study" && !value) {
      message = "Select your programme and cohort to calculate your year of study.";
    } else if (field.required && !value) {
      message = field.type === "checkbox" ? "Please confirm before sending your interest." : "This field is required.";
    } else if (field.id === "student-name" && !patterns.name.test(value)) {
      message = "Enter a name between 2 and 60 characters using letters, spaces, apostrophes, dots or hyphens.";
    } else if (field.id === "student-id") {
      field.value = field.value.trim().toUpperCase();
      if (!patterns.studentId.test(field.value)) message = "Use ALC- followed by exactly 6 digits.";
    } else if (field.id === "year-of-study" && value === "Completed") {
      message = "This cohort has completed the selected programme duration.";
    } else if (field.id === "student-email") {
      const email = field.value.trim();
      const [localPart] = email.split("@");
      if (
        email.length > 100 ||
        !patterns.email.test(email) ||
        localPart.length > 64 ||
        localPart.startsWith(".") ||
        localPart.endsWith(".") ||
        localPart.includes("..")
      ) {
        message = "Enter a valid address ending in @alueducation.com, @alustudent.com, or @alustaff.com.";
      }
    } else if (field.tagName === "TEXTAREA" && field.required && value.length < field.minLength) {
      message = "Please add a little more detail (at least 10 characters).";
    }

    return setInvalid(field, message, messageElement);
  }

  function validateForm() {
    let isValid = true;
    updateStudyYear();
    const requiredFields = [...form.querySelectorAll("[required]")];
    requiredFields.forEach((field) => {
      if (!validateField(field)) isValid = false;
    });
    if (!validateField(fields.year)) isValid = false;

    if (!activitySelect.value || !selectedActivity) {
      activitySelect.setAttribute("aria-invalid", "true");
      activitySelect.classList.add("is-invalid");
      setFeedback(activityFeedback, "Choose an activity before sending your interest.");
      isValid = false;
    }
    return isValid;
  }

  function readStoredArray(key) {
    const stored = window.localStorage.getItem(key);
    if (stored === null) return [];

    let value;
    try {
      value = JSON.parse(stored);
    } catch {
      recoveredBrowserData = true;
      console.warn(`Replacing unreadable saved browser data in "${key}" with an empty list.`);
      return [];
    }

    if (Array.isArray(value)) return value;
    recoveredBrowserData = true;
    console.warn(`Replacing invalid saved browser data in "${key}" with an empty list.`);
    return [];
  }

  function saveRegistration() {
    const registrations = readStoredArray(REGISTRATIONS_KEY);
    const shortlist = readStoredArray(SHORTLIST_KEY);
    const submittedFormData = new FormData(form);
    const formData = Object.fromEntries(submittedFormData.entries());
    formData.availability = submittedFormData.getAll("availability");
    const studentId = fields.studentId.value.trim().toUpperCase();
    const record = {
      activityId: selectedActivity.id,
      studentId,
      answers: formData,
      status: selectedKind === "event" ? formData.eventResponse : "Pending organizer confirmation",
      submittedAt: new Date().toISOString()
    };

    const duplicateIndex = registrations.findIndex(
      (entry) => entry.activityId === selectedActivity.id && entry.studentId === studentId
    );
    if (duplicateIndex >= 0) registrations[duplicateIndex] = record;
    else registrations.push(record);

    if (!shortlist.includes(selectedActivity.id)) shortlist.push(selectedActivity.id);

    window.localStorage.setItem(REGISTRATIONS_KEY, JSON.stringify(registrations));
    window.localStorage.setItem(SHORTLIST_KEY, JSON.stringify(shortlist));
    return record;
  }

  function showConfirmation(record) {
    form.classList.add("hidden");
    confirmation.classList.remove("hidden");
    document.querySelector("#confirmation-activity").textContent = selectedActivity.title || selectedActivity.id;
    document.querySelector("#confirmation-student").textContent = record.answers.name;
    document.querySelector("#confirmation-id").textContent = record.studentId;
    document.querySelector("#confirmation-status").textContent = record.status;

    confirmationMessage.textContent =
      selectedKind === "event"
        ? "Your event response has been saved."
        : selectedKind === "club"
          ? "Your club interest has been saved and is awaiting organizer confirmation."
          : "Your interest in this opportunity has been saved.";

    if (recoveredBrowserData) {
      confirmationMessage.textContent +=
        " Some previous saved browser data was unreadable and could not be restored.";
    }

    confirmation.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const activityMap = populateActivityOptions();
  updateStudyYear();
  const requestedId = new URLSearchParams(window.location.search).get("id");
  if (activities.length === 0) {
    setPageMessage("Activity information is unavailable right now. Please try again later.", true);
    activitySelect.disabled = true;
  } else if (requestedId) {
    const activity = activityMap.get(requestedId);
    if (activity) {
      activitySelect.value = activity.id;
      renderActivity(activity);
    } else {
      setFeedback(activityFeedback, "That activity could not be found. Choose an activity from the list.");
      activitySelect.classList.add("is-invalid");
    }
  }

  activitySelect.addEventListener("change", () => {
    const activity = activityMap.get(activitySelect.value);
    renderActivity(activity || null);
    updateActivityQuery(activity ? activity.id : "");
  });

  form.addEventListener("input", (event) => {
    if (event.target.matches("input, textarea, select")) {
      if (event.target.id === "academic-programme" || event.target.id === "student-cohort") {
        updateStudyYear();
        validateField(fields.year);
      }
      validateField(event.target);
      setFeedback(submissionFeedback, "");
    }
  });
  form.addEventListener("change", (event) => {
    if (event.target.matches("input, textarea, select")) {
      if (event.target.name === "availability") updateAvailability(event.target);
      if (event.target.id === "academic-programme" || event.target.id === "student-cohort") {
        updateStudyYear();
        validateField(fields.year);
      }
      validateField(event.target);
      setFeedback(submissionFeedback, "");
    }
  });
  form.addEventListener("blur", (event) => {
    if (event.target.matches("input, textarea, select")) validateField(event.target);
  }, true);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    setFeedback(submissionFeedback, "");

    if (!validateForm()) {
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    try {
      const record = saveRegistration();
      showConfirmation(record);
    } catch (error) {
      setFeedback(
        submissionFeedback,
        "We couldn’t save this interest in your browser. Check available storage and try again."
      );
      console.error("Could not save the interest registration.", error);
    }
  });

  form.addEventListener("reset", () => {
    window.setTimeout(() => {
      form.querySelectorAll(".is-invalid, .is-valid").forEach((field) => {
        field.classList.remove("is-invalid", "is-valid");
        field.removeAttribute("aria-invalid");
      });
      form.querySelectorAll(".field-feedback").forEach((element) => {
        element.textContent = "";
      });
      setFeedback(submissionFeedback, "");
    }, 0);
  });

  const navToggle = document.querySelector(".nav-toggle");
  const primaryNavigation = document.querySelector("#primary-navigation");

  function closeNavigation() {
    if (!navToggle || !primaryNavigation) return;
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open navigation");
    primaryNavigation.classList.remove("is-open");
  }

  if (navToggle && primaryNavigation) {
    navToggle.addEventListener("click", () => {
      const isExpanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!isExpanded));
      navToggle.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
      primaryNavigation.classList.toggle("is-open", !isExpanded);
    });
    primaryNavigation.addEventListener("click", (event) => {
      if (event.target instanceof Element && event.target.closest("a")) closeNavigation();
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
})();
