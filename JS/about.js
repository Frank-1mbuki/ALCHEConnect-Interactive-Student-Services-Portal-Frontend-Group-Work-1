document.addEventListener("DOMContentLoaded", () => {
  /* -----------------------------------------
     1. Mobile Hamburger Menu Toggle
     ----------------------------------------- */
  const menuToggle = document.getElementById("menu-toggle");
  const primaryNav = document.getElementById("primary-nav");

  function closeMenu() {
    if (!menuToggle || !primaryNav) return;
    primaryNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
  }

  function openMenu() {
    if (!menuToggle || !primaryNav) return;
    primaryNav.classList.add("is-open");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close navigation menu");
  }

  if (menuToggle && primaryNav) {
    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      if (isExpanded) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && primaryNav.classList.contains("is-open")) {
        closeMenu();
        menuToggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 768) {
        closeMenu();
      }
    });
  }

  /* -----------------------------------------
     2. Regex Text Normalisation & Capitalisation Helpers
     ----------------------------------------- */
  // Regex 1: Email format check (local-part @ domain . top-level-domain)
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  // Regex 2: Ensures text contains at least one letter or number (not punctuation/spaces only)
  const meaningfulTextPattern = /[a-z0-9]/i;

  // Regex 3: Validates that a name uses letters, spaces, hyphens, or apostrophes
  const validNamePattern = /^[a-zA-ZÀ-ÿ' -]+$/;

  /**
   * Normalises a full name:
   * - Collapses repeated spaces via /\s+/g
   * - Capitalises each word segment separated by spaces, hyphens, or apostrophes
   */
  function normaliseName(raw) {
    const collapsed = raw.trim().replace(/\s+/g, " ");
    if (!collapsed) return "";
    return collapsed
      .toLowerCase()
      .replace(/(^|[\s'-])([a-zÀ-ÿ])/g, (_, separator, char) => separator + char.toUpperCase());
  }

  /**
   * Normalises an email address:
   * - Removes surrounding/accidental whitespace and converts to lowercase
   */
  function normaliseEmail(raw) {
    return raw.trim().replace(/\s+/g, "").toLowerCase();
  }

  /**
   * Normalises message spacing and sentence capitalisation:
   * - Collapses repeated horizontal spaces/tabs via /[ \t]+/g
   * - Limits consecutive blank lines via /\n{3,}/g
   * - Capitalises the first letter of the message and letters following . ! ?
   */
  function normaliseMessage(raw) {
    const cleaned = raw
      .trim()
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n");

    if (!cleaned) return "";

    return cleaned.replace(
      /(^\s*[a-zÀ-ÿ])|([.!?]\s+[a-zÀ-ÿ])/g,
      (match) => match.toUpperCase()
    );
  }

  /* -----------------------------------------
     3. Inquiry & Complaint Form Validation
     ----------------------------------------- */
  const form = document.getElementById("contact-form");
  if (!form) return;

  const nameInput = document.getElementById("contact-name");
  const emailInput = document.getElementById("contact-email");
  const topicInput = document.getElementById("contact-topic");
  const messageInput = document.getElementById("contact-message");
  const charCounter = document.getElementById("char-counter");

  const nameError = document.getElementById("name-error");
  const emailError = document.getElementById("email-error");
  const messageError = document.getElementById("message-error");
  const statusBox = document.getElementById("contact-status");

  function updateCounter() {
    if (!charCounter || !messageInput) return;
    const maxLen = messageInput.getAttribute("maxlength") || 400;
    charCounter.textContent = `${messageInput.value.length} / ${maxLen}`;
  }

  function setFieldError(input, errorEl, message) {
    if (!input || !errorEl) return;
    errorEl.textContent = message;
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function validateName(applyFormat = false) {
    const formatted = normaliseName(nameInput.value);
    if (applyFormat) {
      nameInput.value = formatted;
    }

    if (!formatted) {
      setFieldError(nameInput, nameError, "Please enter your full name.");
      return false;
    }
    if (formatted.length < 2) {
      setFieldError(nameInput, nameError, "Please enter at least 2 characters for your name.");
      return false;
    }
    if (!validNamePattern.test(formatted)) {
      setFieldError(nameInput, nameError, "Name should contain letters, spaces, hyphens, or apostrophes only.");
      return false;
    }

    setFieldError(nameInput, nameError, "");
    return true;
  }

  function validateEmail(applyFormat = false) {
    const formatted = normaliseEmail(emailInput.value);
    if (applyFormat) {
      emailInput.value = formatted;
    }

    if (!formatted) {
      setFieldError(emailInput, emailError, "Please enter an email address.");
      return false;
    }
    if (!emailPattern.test(formatted)) {
      setFieldError(
        emailInput,
        emailError,
        "Please enter a valid email address (for example, a.ntsabineli@alustudent.com)."
      );
      return false;
    }

    setFieldError(emailInput, emailError, "");
    return true;
  }

  function validateMessage(applyFormat = false) {
    const formatted = normaliseMessage(messageInput.value);
    if (applyFormat) {
      messageInput.value = formatted;
      updateCounter();
    }

    if (formatted.length < 10) {
      setFieldError(
        messageInput,
        messageError,
        "Please enter at least 10 characters so the team has clear context."
      );
      return false;
    }
    if (!meaningfulTextPattern.test(formatted)) {
      setFieldError(
        messageInput,
        messageError,
        "Please include letters or numbers so your message is readable."
      );
      return false;
    }

    setFieldError(messageInput, messageError, "");
    return true;
  }

  updateCounter();

  // Normalise capitalisation & spacing when leaving each field
  nameInput.addEventListener("blur", () => validateName(true));
  emailInput.addEventListener("blur", () => validateEmail(true));
  messageInput.addEventListener("blur", () => validateMessage(true));

  // Clear or update errors smoothly while typing if already flagged invalid
  nameInput.addEventListener("input", () => {
    if (nameInput.getAttribute("aria-invalid") === "true") {
      validateName(false);
    }
  });

  emailInput.addEventListener("input", () => {
    if (emailInput.getAttribute("aria-invalid") === "true") {
      validateEmail(false);
    }
  });

  messageInput.addEventListener("input", () => {
    updateCounter();
    if (messageInput.getAttribute("aria-invalid") === "true") {
      validateMessage(false);
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    // Apply final capitalisation and whitespace normalisation before validating
    const isNameValid = validateName(true);
    const isEmailValid = validateEmail(true);
    const isMessageValid = validateMessage(true);

    if (!isNameValid || !isEmailValid || !isMessageValid) {
      if (statusBox) statusBox.hidden = true;
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const senderName = nameInput.value;
    const selectedTopic = topicInput ? topicInput.value : "General Feedback";

    if (statusBox) {
      statusBox.hidden = false;
      statusBox.textContent = `Confirmed locally: Thank you, ${senderName}. Your "${selectedTopic}" message was formatted and validated in your browser (this front-end portal does not send to a remote server).`;
      statusBox.focus();
    }

    form.reset();
    updateCounter();
    [nameInput, emailInput, messageInput].forEach((el) => el.setAttribute("aria-invalid", "false"));
  });
});