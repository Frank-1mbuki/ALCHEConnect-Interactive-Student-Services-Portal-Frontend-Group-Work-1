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
     2. Inquiry & Complaint Form Validation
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

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function updateCounter() {
    if (!charCounter || !messageInput) return;
    const maxLen = messageInput.getAttribute("maxlength") || 400;
    charCounter.textContent = `${messageInput.value.length} / ${maxLen}`;
  }

  function setFieldError(input, errorEl, message) {
    errorEl.textContent = message;
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function validateName() {
    const value = nameInput.value.trim();
    if (!value) {
      setFieldError(nameInput, nameError, "Please enter your full name.");
      return false;
    }
    setFieldError(nameInput, nameError, "");
    return true;
  }

  function validateEmail() {
    const value = emailInput.value.trim();
    if (!value) {
      setFieldError(emailInput, emailError, "Please enter an email address.");
      return false;
    }
    if (!emailPattern.test(value)) {
      setFieldError(emailInput, emailError, "Please enter a valid email address (for example, name@domain.com).");
      return false;
    }
    setFieldError(emailInput, emailError, "");
    return true;
  }

  function validateMessage() {
    const value = messageInput.value.trim();
    if (value.length < 10) {
      setFieldError(messageInput, messageError, "Please enter at least 10 characters so the team has clear context.");
      return false;
    }
    setFieldError(messageInput, messageError, "");
    return true;
  }

  updateCounter();

  nameInput.addEventListener("input", validateName);
  emailInput.addEventListener("input", validateEmail);
  messageInput.addEventListener("input", () => {
    updateCounter();
    validateMessage();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const isNameValid = validateName();
    const isEmailValid = validateEmail();
    const isMessageValid = validateMessage();

    if (!isNameValid || !isEmailValid || !isMessageValid) {
      statusBox.hidden = true;
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const senderName = nameInput.value.trim();
    const selectedTopic = topicInput.value;

    statusBox.hidden = false;
    statusBox.textContent = `Confirmed locally: Thank you, ${senderName}. Your "${selectedTopic}" submission passed validation in your browser (this front-end portal does not send to a remote server).`;

    form.reset();
    updateCounter();
    [nameInput, emailInput, messageInput].forEach((el) => el.setAttribute("aria-invalid", "false"));
  });
});