/* ==========================================================================
   CareBridge Health Initiative — shared behavior
   Mobile nav toggle, scroll stats counter, form validation.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  initMobileNav();
  initStatsCounter();
  initVolunteerForm();
  initContactForm();
  initDonationAmounts();
  setActiveNavLink();
});

/* ---- Mobile nav toggle ---- */
function initMobileNav() {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("main-nav");

  if (!toggle || !nav) return;

  toggle.addEventListener("click", function () {
    var isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });

  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* ---- Highlight current page in nav ---- */
function setActiveNavLink() {
  var links = document.querySelectorAll(".main-nav a");
  var current = window.location.pathname.split("/").pop() || "index.html";

  links.forEach(function (link) {
    var href = link.getAttribute("href");
    if (href === current) {
      link.setAttribute("aria-current", "page");
    }
  });
}

/* ---- Impact stats counter, triggered on scroll into view ---- */
function initStatsCounter() {
  var counters = document.querySelectorAll("[data-count-to]");
  if (!counters.length) return;

  var animate = function (el) {
    var target = parseInt(el.getAttribute("data-count-to"), 10) || 0;
    var duration = 1400;
    var start = null;

    var step = function (timestamp) {
      if (!start) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = Math.floor(eased * target);
      el.textContent = value.toLocaleString();
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString();
      }
    };

    window.requestAnimationFrame(step);
  };

  if (!("IntersectionObserver" in window)) {
    counters.forEach(animate);
    return;
  }

  var observer = new IntersectionObserver(
    function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animate(entry.target);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach(function (counter) {
    observer.observe(counter);
  });
}

/* ---- Donation amount buttons: custom amount field syncing ---- */
function initDonationAmounts() {
  var group = document.getElementById("donation-amounts");
  var customInput = document.getElementById("custom-amount");
  if (!group || !customInput) return;

  var radios = group.querySelectorAll('input[type="radio"]');

  radios.forEach(function (radio) {
    radio.addEventListener("change", function () {
      if (radio.value !== "custom") {
        customInput.value = "";
      }
    });
  });

  customInput.addEventListener("input", function () {
    var customRadio = document.getElementById("amount-custom");
    if (customRadio && customInput.value) {
      customRadio.checked = true;
    }
  });
}

/* ---- Generic field helpers ---- */
function showError(field, message) {
  var wrapper = field.closest(".field");
  if (!wrapper) return;
  wrapper.classList.add("invalid");
  var errorEl = wrapper.querySelector(".error-message");
  if (errorEl) errorEl.textContent = message;
}

function clearError(field) {
  var wrapper = field.closest(".field");
  if (!wrapper) return;
  wrapper.classList.remove("invalid");
  var errorEl = wrapper.querySelector(".error-message");
  if (errorEl) errorEl.textContent = "";
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isValidPhone(value) {
  return /^[0-9+()\-\s]{7,20}$/.test(value);
}

/* ---- Volunteer sign-up form validation ---- */
function initVolunteerForm() {
  var form = document.getElementById("volunteer-form");
  if (!form) return;

  var status = document.getElementById("volunteer-status");

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var valid = true;

    var name = form.querySelector("#v-name");
    var email = form.querySelector("#v-email");
    var phone = form.querySelector("#v-phone");
    var interests = form.querySelectorAll('input[name="interest"]:checked');
    var availability = form.querySelector("#v-availability");
    var agree = form.querySelector("#v-agree");

    if (!name.value.trim()) {
      showError(name, "Please enter your full name.");
      valid = false;
    } else {
      clearError(name);
    }

    if (!email.value.trim() || !isValidEmail(email.value.trim())) {
      showError(email, "Please enter a valid email address.");
      valid = false;
    } else {
      clearError(email);
    }

    if (phone.value.trim() && !isValidPhone(phone.value.trim())) {
      showError(phone, "Please enter a valid phone number.");
      valid = false;
    } else {
      clearError(phone);
    }

    if (!interests.length) {
      showError(document.getElementById("v-interest-group"), "Please select at least one area of interest.");
      valid = false;
    } else {
      clearError(document.getElementById("v-interest-group"));
    }

    if (!availability.value) {
      showError(availability, "Please select your availability.");
      valid = false;
    } else {
      clearError(availability);
    }

    if (!agree.checked) {
      showError(agree, "Please confirm you agree to be contacted.");
      valid = false;
    } else {
      clearError(agree);
    }

    if (!valid) {
      status.className = "form-status error";
      status.textContent = "Please fix the highlighted fields and try again.";
      status.focus();
      return;
    }

    status.className = "form-status success";
    status.textContent =
      "Thank you, " + name.value.trim().split(" ")[0] + "! Your volunteer application was received. Our team will reach out within 3-5 business days.";
    status.setAttribute("tabindex", "-1");
    status.focus();
    form.reset();
  });
}

/* ---- Contact form validation ---- */
function initContactForm() {
  var form = document.getElementById("contact-form");
  if (!form) return;

  var status = document.getElementById("contact-status");

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var valid = true;

    var name = form.querySelector("#c-name");
    var email = form.querySelector("#c-email");
    var subject = form.querySelector("#c-subject");
    var message = form.querySelector("#c-message");

    if (!name.value.trim()) {
      showError(name, "Please enter your name.");
      valid = false;
    } else {
      clearError(name);
    }

    if (!email.value.trim() || !isValidEmail(email.value.trim())) {
      showError(email, "Please enter a valid email address.");
      valid = false;
    } else {
      clearError(email);
    }

    if (!subject.value) {
      showError(subject, "Please choose a topic.");
      valid = false;
    } else {
      clearError(subject);
    }

    if (!message.value.trim() || message.value.trim().length < 10) {
      showError(message, "Please enter a message of at least 10 characters.");
      valid = false;
    } else {
      clearError(message);
    }

    if (!valid) {
      status.className = "form-status error";
      status.textContent = "Please fix the highlighted fields and try again.";
      status.focus();
      return;
    }

    status.className = "form-status success";
    status.textContent = "Thanks for reaching out! We've received your message and will respond within 2 business days.";
    status.setAttribute("tabindex", "-1");
    status.focus();
    form.reset();
  });
}
