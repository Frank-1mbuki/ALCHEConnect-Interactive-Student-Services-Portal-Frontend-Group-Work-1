/* ALCHEConnect — Register Interest
   Vanilla JS. Mirrors the explore page's nav-toggle behaviour
   so the shared header works identically on every page. */

(function () {
  "use strict";

  /* ---------- Regex ---------- */
  var REGEX_NAME       = /^[A-Za-z\s'\-]{2,50}$/;
  var REGEX_STUDENT_ID = /^ALC-\d{6}$/;
  var REGEX_EMAIL      = /^[A-Za-z0-9._%+\-]+@(student\.)?alche\.edu(\.au)?$/i;

  /* ---------- Elements ---------- */
  var form = document.getElementById("registration-form");

  var inputName    = document.getElementById("student-name");
  var inputId      = document.getElementById("student-id");
  var inputEmail   = document.getElementById("student-email");
  var inputMotiv   = document.getElementById("motivation-statement");
  var inputConsent = document.getElementById("conduct-consent");

  var selectActivity = document.getElementById("activity-selector");
  var selectYear     = document.getElementById("year-of-study");
  var selectFaculty  = document.getElementById("faculty-program");

  var iconName  = document.getElementById("name-status-icon");
  var iconId    = document.getElementById("id-status-icon");
  var iconEmail = document.getElementById("email-status-icon");

  var fbName      = document.getElementById("name-feedback");
  var fbId        = document.getElementById("id-feedback");
  var fbEmail     = document.getElementById("email-feedback");
  var fbYear      = document.getElementById("year-feedback");
  var fbFaculty   = document.getElementById("faculty-feedback");
  var fbInterests = document.getElementById("interests-feedback");
  var fbConsent   = document.getElementById("consent-feedback");

  var cardActivityTitle = document.getElementById("card-activity-title");
  var interestContainer = document.getElementById("interest-pill-container");
  var charCounter       = document.getElementById("char-counter");

  var btnReset           = document.getElementById("btn-reset");
  var btnRegisterAnother = document.getElementById("btn-register-another");
  var btnCalendarSync    = document.getElementById("btn-calendar-sync");

  var confirmationView = document.getElementById("confirmation-view");
  var confActivity     = document.getElementById("conf-activity");
  var confApplicant    = document.getElementById("conf-applicant");
  var confEmail        = document.getElementById("conf-email");
  var confRefId        = document.getElementById("conf-ref-id");

  /* ---------- Helpers ---------- */
  function setFeedback(el, msg) { if (el) el.textContent = msg || ""; }

  function setFieldState(input, icon, state) {
    input.classList.remove("is-valid", "is-invalid");
    if (icon) icon.classList.remove("is-valid", "is-invalid");

    if (state === "valid") {
      input.classList.add("is-valid");
      if (icon) { icon.textContent = "✓"; icon.classList.add("is-valid"); }
    } else if (state === "invalid") {
      input.classList.add("is-invalid");
      if (icon) { icon.textContent = "✕"; icon.classList.add("is-invalid"); }
    } else if (icon) {
      icon.textContent = "";
    }
  }

  function generateReferenceId() {
    return "ALC-REG-" + Math.floor(100000 + Math.random() * 900000);
  }

  /* ---------- Validators ---------- */
  function validateName() {
    var v = inputName.value.trim();
    if (!v) { setFieldState(inputName, iconName, "idle"); setFeedback(fbName, ""); return false; }
    if (REGEX_NAME.test(v)) {
      setFieldState(inputName, iconName, "valid");
      setFeedback(fbName, "");
      return true;
    }
    setFieldState(inputName, iconName, "invalid");
    setFeedback(fbName, "Enter 2–50 characters using letters, spaces, apostrophes or hyphens.");
    return false;
  }

  function validateStudentId() {
    var v = inputId.value.toUpperCase();
    inputId.value = v;
    if (!v) { setFieldState(inputId, iconId, "idle"); setFeedback(fbId, ""); return false; }
    if (REGEX_STUDENT_ID.test(v)) {
      setFieldState(inputId, iconId, "valid");
      setFeedback(fbId, "");
      return true;
    }
    setFieldState(inputId, iconId, "invalid");
    setFeedback(fbId, "Student ID must follow ALC-###### (ALC- plus 6 digits).");
    return false;
  }

  function validateEmail() {
    var v = inputEmail.value.trim();
    if (!v) { setFieldState(inputEmail, iconEmail, "idle"); setFeedback(fbEmail, ""); return false; }
    if (REGEX_EMAIL.test(v)) {
      setFieldState(inputEmail, iconEmail, "valid");
      setFeedback(fbEmail, "");
      return true;
    }
    setFieldState(inputEmail, iconEmail, "invalid");
    setFeedback(fbEmail, "Use a valid institutional email (@alche.edu or @student.alche.edu).");
    return false;
  }

  function validateYear() {
    var ok = Boolean(selectYear.value);
    setFeedback(fbYear, ok ? "" : "Please select your academic level.");
    return ok;
  }
  function validateFaculty() {
    var ok = Boolean(selectFaculty.value);
    setFeedback(fbFaculty, ok ? "" : "Please select your faculty / program.");
    return ok;
  }
  function validateInterests() {
    var ok = interestContainer.querySelectorAll("input[type=checkbox]:checked").length > 0;
    setFeedback(fbInterests, ok ? "" : "Please select at least one area of interest.");
    return ok;
  }
  function validateConsent() {
    var ok = inputConsent.checked;
    setFeedback(fbConsent, ok ? "" : "You must consent to the Student Code of Conduct.");
    return ok;
  }

  /* ---------- Field listeners ---------- */
  inputName.addEventListener("input", validateName);
  inputName.addEventListener("blur",  validateName);

  inputId.addEventListener("input", function () {
    var upper = inputId.value.toUpperCase();
    if (upper.length === 3 && !upper.includes("-")) inputId.value = upper + "-";
    validateStudentId();
  });
  inputId.addEventListener("blur", validateStudentId);

  inputEmail.addEventListener("input", validateEmail);
  inputEmail.addEventListener("blur",  validateEmail);

  selectYear.addEventListener("change",    validateYear);
  selectFaculty.addEventListener("change", validateFaculty);

  interestContainer.addEventListener("change", validateInterests);
  inputConsent.addEventListener("change", validateConsent);

  inputMotiv.addEventListener("input", function () {
    charCounter.textContent = inputMotiv.value.length + " / 300";
  });

  selectActivity.addEventListener("change", function () {
    cardActivityTitle.textContent = selectActivity.value;
  });

  /* ---------- Submit ---------- */
  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var results = [
      validateName(),
      validateStudentId(),
      validateEmail(),
      validateYear(),
      validateFaculty(),
      validateInterests(),
      validateConsent()
    ];
    var allValid = results.every(Boolean);

    if (!allValid) {
      var firstInvalid =
        !results[0] ? inputName :
        !results[1] ? inputId :
        !results[2] ? inputEmail :
        !results[3] ? selectYear :
        !results[4] ? selectFaculty :
        !results[5] ? interestContainer.querySelector("input") :
        inputConsent;
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    confActivity.textContent  = selectActivity.value;
    confApplicant.textContent = inputName.value.trim() + " (" + inputId.value.trim() + ")";
    confEmail.textContent     = inputEmail.value.trim();
    confRefId.textContent     = generateReferenceId();

    confirmationView.classList.remove("hidden");
  });

  /* ---------- Reset / Register Another / Calendar ---------- */
  function clearAllStates() {
    setFieldState(inputName,  iconName,  "idle");
    setFieldState(inputId,    iconId,    "idle");
    setFieldState(inputEmail, iconEmail, "idle");
    setFeedback(fbName, "");
    setFeedback(fbId, "");
    setFeedback(fbEmail, "");
    setFeedback(fbYear, "");
    setFeedback(fbFaculty, "");
    setFeedback(fbInterests, "");
    setFeedback(fbConsent, "");
    charCounter.textContent = "0 / 300";
  }

  btnReset.addEventListener("click", function () {
    window.setTimeout(clearAllStates, 0);
  });

  btnRegisterAnother.addEventListener("click", function () {
    form.reset();
    clearAllStates();
    cardActivityTitle.textContent = selectActivity.value;
    confirmationView.classList.add("hidden");
  });

  btnCalendarSync.addEventListener("click", function () {
    var original = btnCalendarSync.innerHTML;
    btnCalendarSync.disabled = true;
    btnCalendarSync.textContent = "Added to calendar";
    window.setTimeout(function () {
      btnCalendarSync.innerHTML = original;
      btnCalendarSync.disabled = false;
    }, 3000);
  });

  /* ---------- Shared header: nav toggle (same logic as explore) ---------- */
  var navToggle = document.querySelector(".nav-toggle");
  var primaryNavigation = document.querySelector("#primary-navigation");

  function closeNavigation() {
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open navigation");
    primaryNavigation.classList.remove("is-open");
  }

  navToggle.addEventListener("click", function () {
    var isExpanded = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isExpanded));
    navToggle.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
    primaryNavigation.classList.toggle("is-open", !isExpanded);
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
})();