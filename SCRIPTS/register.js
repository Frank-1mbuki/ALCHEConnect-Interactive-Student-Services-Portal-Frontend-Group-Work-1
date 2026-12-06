(function () {
  "use strict";

  const STORAGE_KEY = "alcheconnect-student-profile";

  const form = document.getElementById("registration-form");
  if (!form) return;

  const fields = {
    name: document.getElementById("student-name"),
    id: document.getElementById("student-id"),
    email: document.getElementById("student-email"),
    phone: document.getElementById("phone-number"),
    dob: document.getElementById("date-of-birth"),
    preferredName: document.getElementById("preferred-name"),
    programme: document.getElementById("academic-programme"),
    year: document.getElementById("year-of-study"),
    campus: document.getElementById("campus"),
    graduation: document.getElementById("expected-graduation"),
    consent: document.getElementById("conduct-consent")
  };

  const icons = {
    name: document.getElementById("name-status-icon"),
    id: document.getElementById("id-status-icon"),
    email: document.getElementById("email-status-icon"),
    phone: document.getElementById("phone-status-icon")
  };

  const feedback = {
    name: document.getElementById("name-feedback"),
    id: document.getElementById("id-feedback"),
    email: document.getElementById("email-feedback"),
    phone: document.getElementById("phone-feedback"),
    dob: document.getElementById("dob-feedback"),
    programme: document.getElementById("programme-feedback"),
    year: document.getElementById("year-feedback"),
    campus: document.getElementById("campus-feedback"),
    graduation: document.getElementById("graduation-feedback"),
    consent: document.getElementById("consent-feedback")
  };

  const confirmation = document.getElementById("confirmation-view");
  const editProfileButton = document.getElementById("edit-profile");

  const patterns = {
    name: /^[A-Za-zÀ-ÖØ-öø-ÿ' .-]{2,50}$/,
    studentId: /^ALC-\d{6}$/,
    email: /^[A-Za-z0-9](?:[A-Za-z0-9._%+-]*[A-Za-z0-9])?@(?:student\.)?alche\.edu$/i,
    phone: /^\+(?:[1-9]\d{7,14})$/
  };

  function setFieldState(field, icon, state) {
    if (!field) return;

    field.classList.remove("is-valid", "is-invalid");
    if (icon) icon.classList.remove("is-valid", "is-invalid");
    field.removeAttribute("aria-invalid");

    if (state === "valid") {
      field.classList.add("is-valid");
      if (icon) {
        icon.textContent = "✓";
        icon.classList.add("is-valid");
      }
    } else if (state === "invalid") {
      field.classList.add("is-invalid");
      field.setAttribute("aria-invalid", "true");
      if (icon) {
        icon.textContent = "✕";
        icon.classList.add("is-invalid");
      }
    } else if (icon) {
      icon.textContent = "";
    }
  }

  function setFeedback(element, message) {
    if (element) element.textContent = message || "";
  }

  function validateName() {
    const value = fields.name.value.trim().replace(/\s+/g, " ");
    if (!value) {
      setFieldState(fields.name, icons.name, "idle");
      setFeedback(feedback.name, "");
      return false;
    }
    if (!patterns.name.test(value)) {
      setFieldState(fields.name, icons.name, "invalid");
      setFeedback(feedback.name, "Enter 2–50 characters using letters, spaces, apostrophes, dots or hyphens.");
      return false;
    }
    fields.name.value = value;
    setFieldState(fields.name, icons.name, "valid");
    setFeedback(feedback.name, "");
    return true;
  }

  function validateStudentId() {
    const value = fields.id.value.trim().toUpperCase();
    fields.id.value = value;
    if (!value) {
      setFieldState(fields.id, icons.id, "idle");
      setFeedback(feedback.id, "");
      return false;
    }
    if (!patterns.studentId.test(value)) {
      setFieldState(fields.id, icons.id, "invalid");
      setFeedback(feedback.id, "Use ALC- followed by exactly 6 digits.");
      return false;
    }
    setFieldState(fields.id, icons.id, "valid");
    setFeedback(feedback.id, "");
    return true;
  }

  function validateEmail() {
    const value = fields.email.value.trim();
    if (!value) {
      setFieldState(fields.email, icons.email, "idle");
      setFeedback(feedback.email, "");
      return false;
    }
    const [localPart] = value.split("@");
    const hasInvalidLocalDots =
      localPart &&
      (localPart.startsWith(".") ||
        localPart.endsWith(".") ||
        localPart.includes(".."));
    if (
      value.length > 100 ||
      !patterns.email.test(value) ||
      hasInvalidLocalDots ||
      localPart.length > 64
    ) {
      setFieldState(fields.email, icons.email, "invalid");
      setFeedback(feedback.email, "Use a valid ALCHE address ending in @alche.edu or @student.alche.edu.");
      return false;
    }
    setFieldState(fields.email, icons.email, "valid");
    setFeedback(feedback.email, "");
    return true;
  }

  function validatePhone() {
    const raw = fields.phone.value.trim();
    const normalized = raw.replace(/[\s()-]/g, "");
    fields.phone.value = normalized;
    if (!normalized) {
      setFieldState(fields.phone, icons.phone, "idle");
      setFeedback(feedback.phone, "");
      return false;
    }
    if (!patterns.phone.test(normalized)) {
      setFieldState(fields.phone, icons.phone, "invalid");
      setFeedback(feedback.phone, "Enter an international number, for example +230 5 123 4567.");
      return false;
    }
    setFieldState(fields.phone, icons.phone, "valid");
    setFeedback(feedback.phone, "");
    return true;
  }

  function validateDateOfBirth() {
    if (!fields.dob.value) {
      fields.dob.removeAttribute("aria-invalid");
      setFeedback(feedback.dob, "");
      return false;
    }

    const birthDate = new Date(fields.dob.value + "T00:00:00");
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDifference = today.getMonth() - birthDate.getMonth();
    if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < birthDate.getDate())) {
      age -= 1;
    }

    if (Number.isNaN(birthDate.getTime()) || birthDate > today) {
      fields.dob.setAttribute("aria-invalid", "true");
      setFeedback(feedback.dob, "Enter a valid date of birth.");
      return false;
    }
    if (age < 16) {
      fields.dob.setAttribute("aria-invalid", "true");
      setFeedback(feedback.dob, "Students must be at least 16 years old.");
      return false;
    }
    if (age > 100) {
      fields.dob.setAttribute("aria-invalid", "true");
      setFeedback(feedback.dob, "Check the date of birth entered.");
      return false;
    }

    fields.dob.removeAttribute("aria-invalid");
    setFeedback(feedback.dob, "");
    return true;
  }

  function validateSelect(field, feedbackElement, message) {
    const valid = Boolean(field.value);
    if (valid) {
      field.removeAttribute("aria-invalid");
      setFeedback(feedbackElement, "");
      field.classList.add("is-valid");
      field.classList.remove("is-invalid");
    } else {
      field.setAttribute("aria-invalid", "true");
      setFeedback(feedbackElement, message);
      field.classList.remove("is-valid");
      field.classList.add("is-invalid");
    }
    return valid;
  }

  function validateGraduation() {
    if (!fields.graduation.value) {
      fields.graduation.removeAttribute("aria-invalid");
      fields.graduation.classList.remove("is-valid");
      setFeedback(feedback.graduation, "");
      return false;
    }

    const [year, month] = fields.graduation.value.split("-").map(Number);
    const now = new Date();
    const graduationDate = new Date(year, month - 1, 1);
    const earliest = new Date(now.getFullYear(), now.getMonth(), 1);
    const latest = new Date(now.getFullYear() + 8, now.getMonth(), 1);

    if (graduationDate < earliest || graduationDate > latest) {
      fields.graduation.setAttribute("aria-invalid", "true");
      fields.graduation.classList.remove("is-valid");
      setFeedback(feedback.graduation, "Select a realistic graduation date from now up to 8 years ahead.");
      return false;
    }

    fields.graduation.removeAttribute("aria-invalid");
    fields.graduation.classList.add("is-valid");
    setFeedback(feedback.graduation, "");
    return true;
  }

  function validateConsent() {
    const valid = fields.consent.checked;
    if (valid) {
      fields.consent.removeAttribute("aria-invalid");
      setFeedback(feedback.consent, "");
    } else {
      fields.consent.setAttribute("aria-invalid", "true");
      setFeedback(feedback.consent, "Confirm that your details are accurate before saving.");
    }
    return valid;
  }

  fields.name.addEventListener("input", validateName);
  fields.name.addEventListener("blur", validateName);

  fields.id.addEventListener("input", function () {
    const current = fields.id.value.toUpperCase();
    if (current.length === 3 && current.endsWith("ALC")) {
      fields.id.value = current + "-";
    } else {
      fields.id.value = current;
    }
    validateStudentId();
  });
  fields.id.addEventListener("blur", validateStudentId);

  fields.email.addEventListener("input", validateEmail);
  fields.email.addEventListener("blur", validateEmail);
  fields.phone.addEventListener("input", validatePhone);
  fields.phone.addEventListener("blur", validatePhone);
  fields.dob.addEventListener("change", validateDateOfBirth);
  fields.programme.addEventListener("change", function () {
    validateSelect(fields.programme, feedback.programme, "Select your academic programme.");
  });
  fields.year.addEventListener("change", function () {
    validateSelect(fields.year, feedback.year, "Select your year of study.");
  });
  fields.campus.addEventListener("change", function () {
    validateSelect(fields.campus, feedback.campus, "Select your campus.");
  });
  fields.graduation.addEventListener("change", validateGraduation);
  fields.consent.addEventListener("change", validateConsent);

  function generateProfileReference() {
    const datePart = new Date().getFullYear();
    const randomPart = Math.floor(1000 + Math.random() * 9000);
    return "ALC-STU-" + datePart + "-" + randomPart;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const valid = [
      validateName(),
      validateStudentId(),
      validateEmail(),
      validatePhone(),
      validateDateOfBirth(),
      validateSelect(fields.programme, feedback.programme, "Select your academic programme."),
      validateSelect(fields.year, feedback.year, "Select your year of study."),
      validateSelect(fields.campus, feedback.campus, "Select your campus."),
      validateGraduation(),
      validateConsent()
    ].every(Boolean);

    if (!valid) {
      const firstInvalid = form.querySelector('[aria-invalid="true"], input:invalid, select:invalid');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const profile = {
      name: fields.name.value.trim(),
      preferredName: fields.preferredName.value.trim(),
      studentId: fields.id.value.trim(),
      email: fields.email.value.trim(),
      phone: fields.phone.value.trim(),
      dateOfBirth: fields.dob.value,
      programme: fields.programme.value,
      year: fields.year.value,
      campus: fields.campus.value,
      graduation: fields.graduation.value,
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));

    document.getElementById("conf-applicant").textContent =
      profile.preferredName ? profile.preferredName + " (" + profile.name + ")" : profile.name;
    document.getElementById("conf-id").textContent = profile.studentId;
    document.getElementById("conf-email").textContent = profile.email;
    document.getElementById("conf-programme").textContent = profile.programme;
    document.getElementById("conf-year").textContent = profile.year;
    document.getElementById("conf-ref-id").textContent = generateProfileReference();

    form.classList.add("hidden");
    confirmation.classList.remove("hidden");
    confirmation.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  form.addEventListener("reset", function () {
    window.setTimeout(function () {
      Object.entries(fields).forEach(function ([, field]) {
        if (!field) return;
        field.classList.remove("is-valid", "is-invalid");
        field.removeAttribute("aria-invalid");
      });
      Object.values(icons).forEach(function (icon) {
        if (icon) {
          icon.textContent = "";
          icon.classList.remove("is-valid", "is-invalid");
        }
      });
      Object.values(feedback).forEach(function (element) {
        if (element) element.textContent = "";
      });
    }, 0);
  });

  if (editProfileButton) {
    editProfileButton.addEventListener("click", function () {
      confirmation.classList.add("hidden");
      form.classList.remove("hidden");
      fields.name.focus();
    });
  }

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && typeof saved === "object") {
      fields.name.value = saved.name || "";
      fields.preferredName.value = saved.preferredName || "";
      fields.id.value = saved.studentId || "";
      fields.email.value = saved.email || "";
      fields.phone.value = saved.phone || "";
      fields.dob.value = saved.dateOfBirth || "";
      fields.programme.value = saved.programme || "";
      fields.year.value = saved.year || "";
      fields.campus.value = saved.campus || "";
      fields.graduation.value = saved.graduation || "";
    }
  } catch (error) {
    localStorage.removeItem(STORAGE_KEY);
  }

  const navToggle = document.querySelector(".nav-toggle");
  const primaryNavigation = document.querySelector("#primary-navigation");

  function closeNavigation() {
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open navigation");
    primaryNavigation.classList.remove("is-open");
  }

  if (navToggle && primaryNavigation) {
    navToggle.addEventListener("click", function () {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
      primaryNavigation.classList.toggle("is-open", !isOpen);
    });
    primaryNavigation.addEventListener("click", function (event) {
      if (event.target instanceof Element && event.target.closest("a")) closeNavigation();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        closeNavigation();
        navToggle.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 850) closeNavigation();
    });
  }
})();
