(() => {
  "use strict";

  const REGISTRATIONS_KEY = "alcheconnect-interest-registrations";
  const SHORTLIST_KEY = "alcheconnect-shortlist";
  const activities = Array.isArray(window.ALCHE_ACTIVITIES) ? window.ALCHE_ACTIVITIES : [];
  const registerCategoryLabels = new Map([
    ["build", "Build & create"],
    ["global", "Global experiences"],
    ["hands-on", "Hands-on learning"],
    ["events", "Events"],
    ["outdoors", "Outdoors"]
  ]);

  const activityPicker = document.querySelector("#activity-picker");
  const activitySearch = document.querySelector("#activity-search");
  const activityCount = document.querySelector("#activity-count");
  const activityGroups = document.querySelector("#activity-groups");
  const activityEmpty = document.querySelector("#activity-empty");
  const activityFeedback = document.querySelector("#activity-feedback");
  const activityExperience = document.querySelector("#activity-experience");
  const activityCard = document.querySelector("#activity-card");
  const activityImageWrap = document.querySelector("#activity-image-wrap");
  const activityImage = document.querySelector("#activity-image");
  const activityCategory = document.querySelector("#activity-category");
  const activityTitle = document.querySelector("#activity-title");
  const activityDescription = document.querySelector("#activity-description");
  const activitySchedule = document.querySelector("#activity-schedule");
  const activityLocation = document.querySelector("#activity-location");
  const activityResources = document.querySelector("#activity-resources");
  const registerInterestButton = document.querySelector("#register-interest-button");
  const relatedCategory = document.querySelector("#related-category");
  const relatedList = document.querySelector("#related-list");
  const relatedEmpty = document.querySelector("#related-empty");
  const pageMessage = document.querySelector("#page-message");
  const form = document.querySelector("#registration-form");
  const closeRegistrationForm = document.querySelector("#close-registration-form");
  const formActivityThumbnail = document.querySelector("#form-activity-thumbnail");
  const formActivityCategory = document.querySelector("#form-activity-category");
  const formActivityTitle = document.querySelector("#form-activity-title");
  const formStepNumber = document.querySelector("#form-step-number");
  const formProgress = document.querySelector("#form-progress");
  const formStepStatus = document.querySelector("#form-step-status");
  const detailsStep = document.querySelector("#details-step");
  const interestStep = document.querySelector("#interest-step");
  const detailsStepTitle = document.querySelector("#details-step-title");
  const interestStepTitle = document.querySelector("#interest-step-title");
  const interestStepIntro = document.querySelector("#interest-step-intro");
  const previousStepButton = document.querySelector("#previous-step-button");
  const continueStepButton = document.querySelector("#continue-step-button");
  const submitInterestButton = document.querySelector("#submit-interest-button");
  const formHeading = document.querySelector("#form-heading");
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

  const feedbackByField = new Map([
    [fields.name, feedback.name],
    [fields.studentId, feedback.studentId],
    [fields.email, feedback.email],
    [fields.programme, feedback.programme],
    [fields.cohort, feedback.cohort],
    [fields.year, feedback.year],
    [fields.consent, feedback.consent]
  ]);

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
  let currentFormStep = 1;
  let recoveredBrowserData = false;

  function setFeedback(element, message) {
    if (element) element.textContent = message || "";
  }

  function normalizeWhitespace(value) {
    return typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
  }

  function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function createSearchPattern(query) {
    return query ? new RegExp(escapeRegExp(query), "i") : null;
  }

  function getScrollBehavior() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  }

  function renderHighlightedText(element, text, searchPattern) {
    if (!searchPattern) {
      element.textContent = text;
      return;
    }

    const matcher = new RegExp(searchPattern.source, `${searchPattern.flags}g`);
    const fragment = document.createDocumentFragment();
    let lastIndex = 0;
    let match;

    while ((match = matcher.exec(text)) !== null) {
      fragment.append(document.createTextNode(text.slice(lastIndex, match.index)));
      const highlight = document.createElement("mark");
      highlight.className = "activity-search-match";
      highlight.textContent = match[0];
      fragment.append(highlight);
      lastIndex = matcher.lastIndex;
    }

    fragment.append(document.createTextNode(text.slice(lastIndex)));
    element.replaceChildren(fragment);
  }

  function setFormStep(step, moveFocus = false) {
    currentFormStep = step === 2 ? 2 : 1;
    const isDetailsStep = currentFormStep === 1;
    detailsStep.hidden = !isDetailsStep;
    interestStep.hidden = isDetailsStep;
    formProgress.value = currentFormStep;
    formStepStatus.textContent = isDetailsStep
      ? "Step 1 of 2: Your details"
      : "Step 2 of 2: Your interest";
    formProgress.textContent = isDetailsStep ? "Step 1 of 2" : "Step 2 of 2";
    formStepNumber.textContent = isDetailsStep ? "01" : "02";
    previousStepButton.hidden = isDetailsStep;
    continueStepButton.hidden = !isDetailsStep;
    submitInterestButton.hidden = isDetailsStep;

    if (moveFocus) {
      const heading = isDetailsStep ? detailsStepTitle : interestStepTitle;
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ behavior: getScrollBehavior(), block: "start" });
    }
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

  function createActivityThumbnail(activity, className) {
    const thumbnail = document.createElement("span");
    thumbnail.className = className;
    thumbnail.setAttribute("aria-hidden", "true");

    const categoryInitial = getActivityCategory(activity).label.charAt(0).toLocaleUpperCase();
    const imageUrl = safeHttpUrl(activity.image);
    if (!imageUrl) {
      thumbnail.classList.add("is-placeholder");
      thumbnail.textContent = categoryInitial;
      return thumbnail;
    }

    const image = document.createElement("img");
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    image.src = imageUrl;
    image.onerror = () => {
      image.remove();
      thumbnail.classList.add("is-placeholder");
      thumbnail.textContent = categoryInitial;
    };
    thumbnail.append(image);
    return thumbnail;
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
      interestStepIntro.textContent = "Tell the club what draws you to the community. Membership is subject to confirmation by its organizers.";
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
      interestStepIntro.textContent = "Let the organizers know whether you plan to attend.";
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
    interestStepIntro.textContent = "Share a little about what interests you and how you would like to take part.";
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
    activityPicker.classList.remove("is-invalid");
    activityGroups.removeAttribute("aria-invalid");
    activityResources.replaceChildren();
    setPageMessage("", false);

    if (!activity) {
      activityExperience.classList.add("hidden");
      activityCard.classList.add("hidden");
      form.classList.add("hidden");
      setFormStep(1);
      registerInterestButton.hidden = true;
      registerInterestButton.setAttribute("aria-expanded", "false");
      registerInterestButton.innerHTML = 'Register interest <span aria-hidden="true">→</span>';
      relatedList.replaceChildren();
      formActivityThumbnail.replaceChildren();
      formActivityCategory.textContent = "";
      formActivityTitle.textContent = "";
      return;
    }

    activityExperience.classList.remove("hidden");
    activityCard.classList.remove("hidden");
    form.classList.add("hidden");
    setFormStep(1);
    registerInterestButton.hidden = true;
    registerInterestButton.setAttribute("aria-expanded", "false");
    registerInterestButton.innerHTML = 'Register interest <span aria-hidden="true">→</span>';
    const category = getActivityCategory(activity);
    const title = normalizeWhitespace(activity.title) || "Selected activity";
    activityCategory.textContent =
      category.label +
      (activity.isSample ? " · Sample listing" : "");
    activityTitle.textContent = title;
    activityDescription.textContent = normalizeWhitespace(activity.description);
    formActivityThumbnail.replaceChildren(
      createActivityThumbnail(activity, "form-activity-thumbnail-image")
    );
    formActivityCategory.textContent = category.label;
    formActivityTitle.textContent = title;

    const schedule = activity.dateTime || activity.date;
    activitySchedule.textContent = schedule
      ? "When: " + normalizeWhitespace(schedule)
      : "Schedule details are not available yet";
    activityLocation.textContent = activity.location
      ? "Where: " + normalizeWhitespace(activity.location)
      : "Location details are not available yet";

    const imageUrl = safeHttpUrl(activity.image);
    if (imageUrl) {
      activityImage.alt = activity.imageAlt || activity.title || "Activity image";
      activityImageWrap.classList.remove("hidden");
      activityImage.onerror = () => activityImageWrap.classList.add("hidden");
      activityImage.src = imageUrl;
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

    renderRelatedActivities(activity);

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
    form.classList.remove("submitted");
    registerInterestButton.hidden = false;
  }

  function renderRelatedActivities(activity) {
    const category = getActivityCategory(activity);
    const relatedActivities = [...activityMap.values()]
      .filter((candidate) =>
        candidate.id !== activity.id &&
        getActivityCategory(candidate).id === category.id
      )
      .sort((a, b) => String(a.title || "").localeCompare(String(b.title || "")));

    relatedCategory.textContent = category.label;
    relatedList.replaceChildren();
    relatedActivities.forEach((relatedActivity) => {
      const button = document.createElement("button");
      button.className = "related-opportunity";
      button.type = "button";
      button.dataset.activityId = relatedActivity.id;
      button.setAttribute("aria-label", `View ${relatedActivity.title || relatedActivity.id}`);

      const thumbnail = createActivityThumbnail(relatedActivity, "related-opportunity-thumbnail");
      const copy = document.createElement("span");
      copy.className = "related-opportunity-copy";

      const title = document.createElement("span");
      title.className = "related-opportunity-title";
      title.textContent = relatedActivity.title || relatedActivity.id;
      copy.append(title);

      if (relatedActivity.description) {
        const description = document.createElement("span");
        description.className = "related-opportunity-description";
        description.textContent = normalizeWhitespace(relatedActivity.description);
        copy.append(description);
      }

      button.append(thumbnail, copy);
      relatedList.append(button);
    });
    relatedEmpty.hidden = relatedActivities.length > 0;
  }

  function setRegistrationFormExpanded(expanded, focusForm = false) {
    form.classList.toggle("hidden", !expanded);
    registerInterestButton.setAttribute("aria-expanded", String(expanded));
    registerInterestButton.innerHTML = expanded
      ? 'Continue to registration <span aria-hidden="true">↓</span>'
      : 'Register interest <span aria-hidden="true">→</span>';

    if (expanded && focusForm) {
      form.scrollIntoView({ behavior: getScrollBehavior(), block: "start" });
      const heading = currentFormStep === 1 ? detailsStepTitle : interestStepTitle;
      heading.focus({ preventScroll: true });
    }
  }

  function updateActivityQuery(id) {
    const url = new URL(window.location.href);
    if (id) url.searchParams.set("id", id);
    else url.searchParams.delete("id");
    window.history.replaceState({}, "", url);
  }

  function getActivityCategory(activity) {
    const categoryId =
      typeof activity.category === "string" ? activity.category.trim().toLocaleLowerCase() : "";
    const categoryLabel =
      typeof activity.categoryLabel === "string" ? activity.categoryLabel.trim() : "";
    const fallbackLabel = categoryId
      ? categoryId.replace(/[-_]+/g, " ").replace(/\b[a-z]/g, (letter) => letter.toLocaleUpperCase())
      : "Other opportunities";

    return {
      id: categoryId || "other",
      label: registerCategoryLabels.get(categoryId) || categoryLabel || fallbackLabel
    };
  }

  function getActivitySearchText(activity, categoryLabel) {
    const searchableValues = [
      activity.title,
      activity.categoryLabel,
      categoryLabel,
      activity.description,
      ...(Array.isArray(activity.tags) ? activity.tags : [])
    ];
    return searchableValues
      .map(normalizeWhitespace)
      .filter(Boolean)
      .join(" ");
  }

  function updateActivityGroups(groups) {
    const query = normalizeWhitespace(activitySearch.value);
    const searchPattern = createSearchPattern(query);
    if (
      searchPattern &&
      selectedActivity &&
      !searchPattern.test(getActivitySearchText(
        selectedActivity,
        getActivityCategory(selectedActivity).label
      ))
    ) {
      const selectedRadio = [...activityGroups.querySelectorAll('input[name="activity-selection"]')]
        .find((radio) => radio.value === selectedActivity.id);
      if (selectedRadio) selectedRadio.checked = false;
      activityGroups.querySelectorAll(".activity-option.is-selected").forEach((option) => {
        option.classList.remove("is-selected");
      });
      renderActivity(null);
      updateActivityQuery("");
    }

    const selectedCategoryId = selectedActivity
      ? getActivityCategory(selectedActivity).id
      : "";
    let visibleActivityCount = 0;
    let visibleCategoryCount = 0;

    groups.forEach((group) => {
      let matchingCount = 0;
      group.options.forEach((option) => {
        const isVisible = !searchPattern || searchPattern.test(option.searchText);
        option.label.hidden = !isVisible;
        renderHighlightedText(option.titleElement, option.titleText, searchPattern);
        if (option.descriptionElement) {
          renderHighlightedText(
            option.descriptionElement,
            option.descriptionText,
            searchPattern
          );
        }
        if (isVisible) matchingCount += 1;
      });

      group.details.hidden = matchingCount === 0;
      group.count.textContent = query
        ? `${matchingCount} of ${group.total}`
        : String(group.total);
      group.count.setAttribute(
        "aria-label",
        query
          ? `${matchingCount} matching ${matchingCount === 1 ? "opportunity" : "opportunities"}`
          : `${group.total} ${group.total === 1 ? "opportunity" : "opportunities"}`
      );

      if (matchingCount > 0) {
        visibleActivityCount += matchingCount;
        visibleCategoryCount += 1;
      }

      group.details.open = searchPattern
        ? matchingCount > 0
        : Boolean(selectedCategoryId) && group.categoryId === selectedCategoryId;

    });

    const activityLabel = visibleActivityCount === 1 ? "opportunity" : "opportunities";
    const categoryLabel = visibleCategoryCount === 1 ? "category" : "categories";
    activityCount.textContent = query
      ? `Showing ${visibleActivityCount} matching ${activityLabel} across ${visibleCategoryCount} ${categoryLabel}.`
      : `Showing ${visibleActivityCount} ${activityLabel} across ${visibleCategoryCount} ${categoryLabel}.`;
    activityEmpty.hidden = !query || groups.length === 0 || visibleActivityCount > 0;
  }

  function populateActivityGroups() {
    const uniqueActivities = new Map();
    activities.forEach((activity) => {
      if (activity && typeof activity.id === "string" && activity.id.trim()) {
        if (!uniqueActivities.has(activity.id)) uniqueActivities.set(activity.id, activity);
      }
    });

    const categories = new Map();
    uniqueActivities.forEach((activity) => {
      const category = getActivityCategory(activity);
      if (!categories.has(category.id)) {
        categories.set(category.id, {
          id: category.id,
          label: category.label,
          activities: []
        });
      }
      categories.get(category.id).activities.push(activity);
    });

    const groups = [];
    const radiosByActivityId = new Map();
    let optionIndex = 0;
    activityGroups.replaceChildren();

    categories.forEach((category) => {
      const details = document.createElement("details");
      details.className = "activity-category-group";
      details.dataset.categoryId = category.id;

      const summary = document.createElement("summary");
      summary.className = "activity-category-summary";

      const title = document.createElement("span");
      title.className = "activity-category-title";
      title.textContent = category.label;

      const count = document.createElement("span");
      count.className = "activity-category-count";

      const toggleIcon = document.createElement("span");
      toggleIcon.className = "activity-category-toggle";
      toggleIcon.setAttribute("aria-hidden", "true");
      summary.append(title, count, toggleIcon);

      const optionsList = document.createElement("div");
      optionsList.className = "activity-option-list";
      const options = [];

      category.activities
        .sort((a, b) => String(a.title || "").localeCompare(String(b.title || "")))
        .forEach((activity) => {
          const optionId = `activity-option-${optionIndex}`;
          optionIndex += 1;

          const label = document.createElement("label");
          label.className = "activity-option";
          label.htmlFor = optionId;

          const radio = document.createElement("input");
          radio.type = "radio";
          radio.name = "activity-selection";
          radio.id = optionId;
          radio.value = activity.id;

          const thumbnail = createActivityThumbnail(activity, "activity-option-thumbnail");
          const copy = document.createElement("span");
          copy.className = "activity-option-copy";

          const activityTitle = document.createElement("span");
          activityTitle.className = "activity-option-title";
          const titleText = normalizeWhitespace(activity.title || activity.id);
          activityTitle.textContent = titleText;
          copy.append(activityTitle);

          const descriptionText = normalizeWhitespace(activity.description);
          let descriptionElement = null;
          if (descriptionText) {
            const activityDescription = document.createElement("span");
            activityDescription.className = "activity-option-description";
            activityDescription.textContent = descriptionText;
            copy.append(activityDescription);
            descriptionElement = activityDescription;
          }

          if (activity.isSample) {
            const sampleBadge = document.createElement("span");
            sampleBadge.className = "activity-option-badge";
            sampleBadge.textContent = "Sample listing";
            copy.append(sampleBadge);
          }

          label.append(radio, thumbnail, copy);
          optionsList.append(label);
          options.push({
            label,
            titleElement: activityTitle,
            titleText,
            descriptionElement,
            descriptionText,
            searchText: getActivitySearchText(activity, category.label)
          });
          radiosByActivityId.set(activity.id, radio);
        });

      details.append(summary, optionsList);
      activityGroups.append(details);
      groups.push({
        categoryId: category.id,
        details,
        count,
        options,
        total: options.length
      });
    });

    updateActivityGroups(groups);
    return { activityMap: uniqueActivities, groups, radiosByActivityId };
  }

  function selectActivity(activity, radiosByActivityId, updateUrl, scrollToDetails = false) {
    const radio = activity ? radiosByActivityId.get(activity.id) : null;
    if (activity && radio) {
      radio.checked = true;
      const categoryGroup = radio.closest(".activity-category-group");
      if (categoryGroup) categoryGroup.open = true;
    }

    activityGroups.querySelectorAll(".activity-option").forEach((option) => {
      const optionRadio = option.querySelector('input[name="activity-selection"]');
      option.classList.toggle("is-selected", Boolean(optionRadio && optionRadio.checked));
    });

    activityPicker.classList.remove("is-invalid");
    activityGroups.removeAttribute("aria-invalid");
    setFeedback(activityFeedback, "");
    renderActivity(activity || null);

    if (updateUrl) updateActivityQuery(activity ? activity.id : "");
    if (activity && scrollToDetails) {
      activityExperience.scrollIntoView({
        behavior: getScrollBehavior(),
        block: "start"
      });
    }
  }

  function validateField(field) {
    const value = field.type === "checkbox" ? field.checked : field.value.trim();
    const messageElement = feedbackByField.get(field) ||
      document.getElementById(field.id + "-feedback");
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

  function validateFormStep(step) {
    let isValid = true;
    if (step === 1) updateStudyYear();
    const section = step === 1 ? detailsStep : interestStep;
    const requiredFields = [...section.querySelectorAll("[required]")];
    requiredFields.forEach((field) => {
      if (!validateField(field)) isValid = false;
    });
    if (step === 1 && !validateField(fields.year)) isValid = false;
    return isValid;
  }

  function validateForm() {
    if (!validateFormStep(1)) {
      setFormStep(1);
      return false;
    }

    if (!validateFormStep(2)) {
      setFormStep(2);
      return false;
    }

    if (!selectedActivity) {
      activityPicker.classList.add("is-invalid");
      activityGroups.setAttribute("aria-invalid", "true");
      setFeedback(activityFeedback, "Choose an activity before sending your interest.");
      return false;
    }
    return true;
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

    confirmation.scrollIntoView({ behavior: getScrollBehavior(), block: "start" });
  }

  const { activityMap, groups, radiosByActivityId } = populateActivityGroups();
  updateStudyYear();
  const requestedId = new URLSearchParams(window.location.search).get("id");
  if (activityMap.size === 0) {
    setPageMessage("Activity information is unavailable right now. Please try again later.", true);
    activitySearch.disabled = true;
  } else if (requestedId) {
    const activity = activityMap.get(requestedId);
    if (activity) {
      selectActivity(activity, radiosByActivityId, false);
    } else {
      setFeedback(
        activityFeedback,
        "That opportunity could not be found. Choose one from the available categories."
      );
      activityPicker.classList.add("is-invalid");
      activityGroups.setAttribute("aria-invalid", "true");
    }
  }

  activitySearch.addEventListener("input", () => {
    updateActivityGroups(groups);
  });

  activityGroups.addEventListener("change", (event) => {
    const radio = event.target;
    if (!(radio instanceof HTMLInputElement) || radio.name !== "activity-selection") return;
    const activity = activityMap.get(radio.value);
    if (activity) selectActivity(activity, radiosByActivityId, true, true);
  });

  registerInterestButton.addEventListener("click", () => {
    setRegistrationFormExpanded(true, true);
  });

  continueStepButton.addEventListener("click", () => {
    if (validateFormStep(1)) {
      setFormStep(2, true);
      return;
    }

    const firstInvalid = detailsStep.querySelector('[aria-invalid="true"]');
    if (firstInvalid) firstInvalid.focus();
  });

  previousStepButton.addEventListener("click", () => {
    setFormStep(1, true);
  });

  closeRegistrationForm.addEventListener("click", () => {
    setRegistrationFormExpanded(false);
    registerInterestButton.focus();
  });

  relatedList.addEventListener("click", (event) => {
    const button = event.target instanceof Element
      ? event.target.closest("button[data-activity-id]")
      : null;
    if (!button) return;
    const activity = activityMap.get(button.dataset.activityId);
    if (activity) selectActivity(activity, radiosByActivityId, true, true);
  });

  activityGroups.addEventListener("click", (event) => {
    const summary =
      event.target instanceof Element ? event.target.closest("summary") : null;
    if (!summary || activitySearch.value.trim()) return;
    const selectedGroup = summary.parentElement;
    groups.forEach((group) => {
      if (group.details !== selectedGroup) group.details.open = false;
    });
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

    if (currentFormStep === 1) {
      if (validateFormStep(1)) {
        setFormStep(2, true);
      } else {
        const firstInvalid = detailsStep.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
      }
      return;
    }

    if (!validateForm()) {
      const firstInvalid = activityPicker.classList.contains("is-invalid")
        ? activitySearch
        : (currentFormStep === 1 ? detailsStep : interestStep)
          .querySelector('[aria-invalid="true"]');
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
      setFormStep(1);
      updateStudyYear();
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
