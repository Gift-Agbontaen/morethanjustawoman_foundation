document.addEventListener("DOMContentLoaded", () => {
  // Mobile Nav with Auto-Close on link click
  const navToggle = document.querySelector(".nav-toggle");
  const siteNav = document.querySelector(".site-nav");
  if (navToggle && siteNav) {
    navToggle.addEventListener("click", () => {
      const isExpanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", !isExpanded);
      siteNav.classList.toggle("open");
    });
    document.querySelectorAll(".site-nav a").forEach((link) => {
      link.addEventListener("click", () => {
        navToggle.setAttribute("aria-expanded", "false");
        siteNav.classList.remove("open");
      });
    });
    document.addEventListener("click", (e) => {
      if (!navToggle.contains(e.target) && !siteNav.contains(e.target)) {
        navToggle.setAttribute("aria-expanded", "false");
        siteNav.classList.remove("open");
      }
    });
  }

  // Interactive Impact Stats (Circle + Counting)
  const metricItems = document.querySelectorAll(".metric-item");
  if (metricItems.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            const numEl = entry.target.querySelector(".counter-value");
            if (numEl && !numEl.classList.contains("counted")) {
              numEl.classList.add("counted");
              const target = parseInt(numEl.getAttribute("data-target"));
              let count = 0;
              const duration = 2000;
              const increment = target / (duration / 16);
              const timer = setInterval(() => {
                count += increment;
                if (count >= target) {
                  clearInterval(timer);
                  numEl.textContent = target;
                } else {
                  numEl.textContent = Math.floor(count);
                }
              }, 16);
            }
          }
        });
      },
      { threshold: 0.3 },
    );
    metricItems.forEach((item) => observer.observe(item));
  }

  // Bulletproof Gallery Hiding
  const galleries = document.querySelectorAll(".gallery-grid");
  galleries.forEach((gallery) => {
    const images = gallery.querySelectorAll("img");
    if (images.length === 0) {
      gallery.classList.add("hidden-gallery");
      return;
    }
    let loadedImages = 0;
    images.forEach((img) => {
      if (!img.getAttribute("src") || img.getAttribute("src").trim() === "") {
        img.closest(".gallery-item")?.remove();
      } else {
        loadedImages++;
        img.addEventListener("error", function () {
          this.closest(".gallery-item")?.remove();
          if (gallery.querySelectorAll(".gallery-item").length === 0) {
            gallery.classList.add("hidden-gallery");
          }
        });
      }
    });
    if (loadedImages === 0) {
      gallery.classList.add("hidden-gallery");
    }
  });

  // Dedicated Form Submissions
  const formsConfig = [
    {
      id: "volunteer-form",
      endpoint: "https://formspree.io/f/xgaodlka",
      btnText: "APPLY TO VOLUNTEER",
      hasCheck: true,
      checkName: "areas_of_interest",
    },
    {
      id: "partnership-form",
      endpoint: "https://formspree.io/f/xeaenred",
      btnText: "SEND PARTNERSHIP INQUIRY",
      hasCheck: true,
      checkName: "partnership_interests",
    },
    {
      id: "support-form",
      endpoint: "https://formspree.io/f/xeaenlyb",
      btnText: "SUBMIT YOUR OFFER OF SUPPORT",
      hasCheck: false,
    },
  ];

  formsConfig.forEach((config) => {
    const formElement = document.getElementById(config.id);
    if (!formElement) return;

    formElement.addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = formElement.querySelector('button[type="submit"]');
      const statusMsg = formElement.querySelector(".form-status-msg");

      if (statusMsg) {
        statusMsg.classList.remove("error");
        statusMsg.textContent = "";
      }
      if (config.hasCheck) {
        const checked = formElement.querySelectorAll(
          `input[name="${config.checkName}"]:checked`,
        );
        if (checked.length === 0) {
          if (statusMsg) {
            statusMsg.classList.add("error");
            statusMsg.textContent =
              "Please select at least one area of interest.";
          }
          return;
        }
      }
      if (!formElement.checkValidity()) {
        formElement.reportValidity();
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = "SUBMITTING...";
      const formData = new FormData(formElement);

      try {
        const response = await fetch(config.endpoint, {
          method: "POST",
          body: formData,
          headers: { Accept: "application/json" },
        });
        if (response.ok) {
          window.location.href = "thank-you.html";
        } else {
          submitBtn.disabled = false;
          submitBtn.textContent = config.btnText;
          if (statusMsg) {
            statusMsg.classList.add("error");
            statusMsg.textContent =
              "Your submission could not be completed. Please check your connection and try again.";
          }
        }
      } catch (error) {
        submitBtn.disabled = false;
        submitBtn.textContent = config.btnText;
        if (statusMsg) {
          statusMsg.classList.add("error");
          statusMsg.textContent =
            "Your submission could not be completed. Please check your connection and try again.";
        }
      }
    });
  });

  const toggleOther = (checkboxId, targetId) => {
    const cb = document.getElementById(checkboxId);
    const container = document.getElementById(targetId);
    if (cb && container) {
      cb.addEventListener("change", () => {
        container.style.display = cb.checked ? "block" : "none";
      });
    }
  };
  toggleOther("vol-interest-other", "vol-other-specify-group");
  toggleOther("partner-interest-other", "partner-other-specify-group");
});
