/* ==================================================================
   ALCHEConnect — Register Interest
   Vanilla JS. Read top-to-bottom. Each section is numbered.

   Flow:
     - User types in a field  →  validate that field on input/blur
     - User clicks Submit     →  validate everything, then show confirmation
     - User clicks Reset      →  clear visual states
     - User clicks Register Another → clear form + hide confirmation
   ================================================================== */

(function () {
  "use strict";


  /* ----------------------------------------------------------------
     1. REGEX PATTERNS (the rules we test user input against)
     ---------------------------------------------------------------- */

  // Name: letters, spaces, apostrophes, hyphens — 2 to 50 characters
  var REGEX_NAME = /^[A-Za-z\s'\-]{2,50}$/;

  // Student ID: exactly "ALC-" followed by 6 digits
  var REGEX_STUDENT_ID = /^ALC-\d{6}$/;

  // Email: must be @alche.edu, @student.alche.edu, or their .au versions
  var REGEX_EMAIL = /^[A-Za-z0-9._%+\-]+@(student\.)?alche\.edu(\.au)?$/i;


  /* ----------------------------------------------------------------
     2. ELEMENT REFERENCES (grab every element we'll touch)
     ---------------------------------------------------------------- */

  // main elements
  var form = document.getElementById("registration-form");

  // inputs
  var inputName    = document.getElementById("student-name");
  var inputId      = document.getElementById("student-id");
  var inputEmail   = document.getElementById("student-email");
  var inputMotiv   = document.getElementById("motivation-statement");
  var inputConsent = document.getElementById("conduct-consent");

  // selects
  var selectActivity = document.getElementById("activity-selector");
  var selectYear     = document.getElementById("year-of-study");
  var selectFaculty  = document.getElementById("faculty-program");

  // status icons (check / cross inside inputs)
  var iconName  = document.getElementById("name-status-icon");
  var iconId    = document.getElementById("id-status-icon");
  var iconEmail = document.getElementById("email-status-icon");

  // error message paragraphs
  var fbName      = document.getElementById("name-feedback");
  var fbId        = document.getElementById("id-feedback");
  var fbEmail     = document.getElementById("email-feedback");
  var fbYear      = document.getElementById("year-feedback");
  var fbFaculty   = document.getElementById("faculty-feedback");
  var fbInterests = document.getElementById("interests-feedback");
  var fbConsent   = document.getElementById("consent-feedback");

  // other bits
  var cardActivityTitle = document.getElementById("card-activity-title");
  var interestContainer = document.getElementById("interest-pill-container");
  var charCounter       = document.getElementById("char-counter");

  // buttons
  var btnReset           = document.getElementById("btn-reset");
  var btnRegisterAnother = document.getElementById("btn-register-another");
  var btnCalendarSync    = document.getElementById("btn-calendar-sync");

  // confirmation overlay + display fields
  var confirmationView = document.getElementById("confirmation-view");
  var confActivity     = document.getElementById("conf-activity");
  var confApplicant    = document.getElementById("conf-applicant");
  var confEmail        = document.getElementById("conf-email");
  var confRefId        = document.getElementById("conf-ref-id");


  /* ----------------------------------------------------------------
     3. HELPERS (small reusable functions)
     ---------------------------------------------------------------- */

  // Write a message into an error paragraph (empty string clears it)
  function setFeedback(el, message) {
    if (el) el.textContent = message || "";
  }

  // Turn an input's valid/invalid look on or off.
  // state = "valid" | "invalid" | "idle"
  function setFieldState(input, icon, state) {
    input.classList.remove("is-valid", "is-invalid");
    if (icon) icon.classList.remove("is-valid", "is-invalid");

    if (state === "valid") {
      input.classList.add("is-valid");
      if (icon) { icon.textContent = "check_circle"; icon.classList.add("is-valid"); }
    } else if (state === "invalid") {
      input.classList.add("is-invalid");
      if (icon) { icon.textContent = "cancel"; icon.classList.add("is-invalid"); }
    } else {
      if (icon) icon.textContent = "";
    }
  }

  // Make a fake reference number, e.g. "ALC-REG-482913"
  function generateReferenceId() {
    return "ALC-REG-" + Math.floor(100000 + Math.random() * 900000);
  }


  /* ----------------------------------------------------------------
     4. VALIDATORS (one per field — each returns true/false)
     ---------------------------------------------------------------- */

  function validateName() {
    var v = inputName.value.trim();
    if (!v) { setFieldState(inputName, iconName, "idle"); setFeedback(fbName, ""); return false; }
    if (REGEX_NAME.test(v)) {
      setFieldState(inputName, iconName, "valid"); setFeedback(fbName, ""); return true;
    }
    setFieldState(inputName, iconName, "invalid");
    setFeedback(fbName, "Please enter 2–50 characters using standard name characters.");
    return false;
  }

  function validateStudentId() {
    var v = inputId.value.toUpperCase();   // force uppercase
    inputId.value = v;
    if (!v) { setFieldState(inputId, iconId, "idle"); setFeedback(fbId, ""); return false; }
    if (REGEX_STUDENT_ID.test(v)) {
      setFieldState(inputId, iconId, "valid"); setFeedback(fbId, ""); return true;
    }
    setFieldState(inputId, iconId, "invalid");
    setFeedback(fbId, "Student ID must follow the format ALC-123456 (ALC- + 6 digits).");
    return false;
  }

  function validateEmail() {
    var v = inputEmail.value.trim();
    if (!v) { setFieldState(inputEmail, iconEmail, "idle"); setFeedback(fbEmail, ""); return false; }
    if (REGEX_EMAIL.test(v)) {
      setFieldState(inputEmail, iconEmail, "valid"); setFeedback(fbEmail, ""); return true;
    }
    setFieldState(inputEmail, iconEmail, "invalid");
    setFeedback(fbEmail, "Must be a valid institutional email (@alche.edu or @student.alche.edu).");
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
    var checked = interestContainer.querySelectorAll("input[type=checkbox]:checked");
    var ok = checked.length > 0;
    setFeedback(fbInterests, ok ? "" : "Please select at least one area of interest.");
    return ok;
  }

  function validateConsent() {
    var ok = inputConsent.checked;
    setFeedback(fbConsent, ok ? "" : "You must consent to the Student Code of Conduct.");
    return ok;
  }


  /* ----------------------------------------------------------------
     5. EVENT LISTENERS (re-validate as the user interacts)
     ---------------------------------------------------------------- */

  // Name
  inputName.addEventListener("input", validateName);
  inputName.addEventListener("blur",  validateName);

  // Student ID — also auto-inserts the hyphen after "ALC"
  inputId.addEventListener("input", function () {
    var upper = inputId.value.toUpperCase();
    if (upper.length === 3 && !upper.includes("-")) inputId.value = upper + "-";
    validateStudentId();
  });
  inputId.addEventListener("blur", validateStudentId);

  // Email
  inputEmail.addEventListener("input", validateEmail);
  inputEmail.addEventListener("blur",  validateEmail);

  // Selects
  selectYear.addEventListener("change",    validateYear);
  selectFaculty.addEventListener("change", validateFaculty);

  // Interests (any checkbox change re-checks the group)
  interestContainer.addEventListener("change", validateInterests);

  // Consent
  inputConsent.addEventListener("change", validateConsent);

  // Motivation character counter
  inputMotiv.addEventListener("input", function () {
    charCounter.textContent = inputMotiv.value.length + " / 300";
  });

  // Keep the activity title in sync with the dropdown
  selectActivity.addEventListener("change", function () {
    cardActivityTitle.textContent = selectActivity.value;
  });


  /* ----------------------------------------------------------------
     6. SUBMIT (validate everything, then show confirmation)
     ---------------------------------------------------------------- */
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
      // put the cursor on the first bad field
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

    // fill the confirmation card
    confActivity.textContent  = selectActivity.value;
    confApplicant.textContent = inputName.value.trim() + " (" + inputId.value.trim() + ")";
    confEmail.textContent     = inputEmail.value.trim();
    confRefId.textContent     = generateReferenceId();

    confirmationView.classList.remove("hidden");
  });


  /* ----------------------------------------------------------------
     7. RESET / REGISTER ANOTHER / CALENDAR
     ---------------------------------------------------------------- */

  // Clear all visual states (used by both reset buttons)
  function clearAllFieldStates() {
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

  // Reset button: native reset clears values; we clear our styles
  btnReset.addEventListener("click", function () {
    window.setTimeout(clearAllFieldStates, 0);
  });

  // Register Another: reset everything and hide confirmation
  btnRegisterAnother.addEventListener("click", function () {
    form.reset();
    clearAllFieldStates();
    cardActivityTitle.textContent = selectActivity.value;
    confirmationView.classList.add("hidden");
  });

  // Add to Calendar (MVP placeholder): show "Added" for 3 seconds
  btnCalendarSync.addEventListener("click", function () {
    var original = btnCalendarSync.innerHTML;
    btnCalendarSync.disabled = true;
    btnCalendarSync.innerHTML =
      '<span class="material-symbols-outlined">check</span><span>Added to Calendar</span>';

    window.setTimeout(function () {
      btnCalendarSync.innerHTML = original;
      btnCalendarSync.disabled = false;
    }, 3000);
  });

})();