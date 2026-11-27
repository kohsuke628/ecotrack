/* ==========================================================================
   EcoTrack Campus — Client-Side Logic (Vanilla JS, Zero Dependencies)
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "ecotrack_campus_checklist_v1";

  const ACTIONS = [
    {
      id: "waste-sorting",
      category: "Waste",
      title: "Sort recycling and compost into the right campus bins",
      hint: "Check bin labels before tossing coffee lids, food scraps, or cans."
    },
    {
      id: "waste-packaging",
      category: "Waste",
      title: "Choose low-packaging meals and snacks on campus",
      hint: "Skip extra plastic cutlery, napkins, and condiment packets you will not use."
    },
    {
      id: "transport-active",
      category: "Transport",
      title: "Walk, cycle, or scoot to campus or between buildings",
      hint: "Active trips cut local traffic and support cleaner air around campus."
    },
    {
      id: "transport-transit",
      category: "Transport",
      title: "Take public transit or the campus shuttle",
      hint: "Share the ride instead of driving solo for longer commutes."
    },
    {
      id: "transport-carpool",
      category: "Transport",
      title: "Combine errands or carpool with classmates",
      hint: "Plan off-campus trips together to reduce solo car journeys."
    },
    {
      id: "energy-lights",
      category: "Energy",
      title: "Switch off lights and screens when leaving an empty room",
      hint: "Do a quick check before stepping out of study rooms or lounges."
    },
    {
      id: "energy-devices",
      category: "Energy",
      title: "Enable sleep mode and unplug idle chargers",
      hint: "Keep laptops and phone chargers from drawing standby power between classes."
    },
    {
      id: "reuse-bottle",
      category: "Reusable Items",
      title: "Bring a refillable water bottle to campus",
      hint: "Use campus hydration stations instead of buying single-use bottles."
    },
    {
      id: "reuse-lunch",
      category: "Reusable Items",
      title: "Pack lunch or leftovers in a reusable container",
      hint: "Bring food from home or ask campus eateries to pack into your container."
    },
    {
      id: "reuse-digital",
      category: "Reusable Items",
      title: "Use digital notes or double-sided printing",
      hint: "Review readings on screen and print only essential pages two-sided."
    }
  ];

  const CATEGORIES = ["Waste", "Transport", "Energy", "Reusable Items"];

  let checkedIds = new Set();
  let activeFilter = "all";
  let storageAvailable = true;

  // DOM References
  const checklistContainer = document.getElementById("checklist-container");
  const completedCountEl = document.getElementById("completed-count");
  const totalCountEl = document.getElementById("total-count");
  const progressPercentEl = document.getElementById("progress-percent");
  const progressFillEl = document.getElementById("progress-fill");
  const progressTrackEl = document.querySelector(".progress-track");
  const trackerStatusEl = document.getElementById("tracker-status");
  const filterButtons = document.querySelectorAll(".filter-btn");

  const resetTriggerBtn = document.getElementById("reset-trigger-btn");
  const resetConfirmBox = document.getElementById("reset-confirm-box");
  const confirmResetBtn = document.getElementById("confirm-reset-btn");
  const cancelResetBtn = document.getElementById("cancel-reset-btn");

  const navToggleBtn = document.getElementById("nav-toggle");
  const primaryNav = document.getElementById("primary-nav");
  const navLinks = document.querySelectorAll(".nav-link");

  /* ------------------------------------------------------------------------
     Safe localStorage Helpers
     ------------------------------------------------------------------------ */
  function loadProgressFromStorage() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return new Set();
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return new Set();
      }
      const validIds = new Set(ACTIONS.map((item) => item.id));
      return new Set(parsed.filter((id) => validIds.has(id)));
    } catch (error) {
      storageAvailable = false;
      return new Set();
    }
  }

  function saveProgressToStorage() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(checkedIds)));
      storageAvailable = true;
    } catch (error) {
      storageAvailable = false;
    }
  }

  function clearProgressFromStorage() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      storageAvailable = false;
    }
  }

  /* ------------------------------------------------------------------------
     Render Checklist Categories & Items
     ------------------------------------------------------------------------ */
  function renderChecklist() {
    if (!checklistContainer) {
      return;
    }

    checklistContainer.innerHTML = "";

    CATEGORIES.forEach((category) => {
      const categoryActions = ACTIONS.filter((action) => action.category === category);
      const completedInCategory = categoryActions.filter((action) => checkedIds.has(action.id)).length;

      const card = document.createElement("section");
      card.className = "category-card";
      card.dataset.category = category;
      card.setAttribute("aria-label", category + " actions");

      if (activeFilter !== "all" && activeFilter !== category) {
        card.hidden = true;
      }

      const header = document.createElement("div");
      header.className = "category-card-header";

      const title = document.createElement("h3");
      title.textContent = category;

      const badge = document.createElement("span");
      badge.className = "category-badge";
      badge.dataset.categoryBadge = category;
      badge.textContent = completedInCategory + " / " + categoryActions.length;

      header.appendChild(title);
      header.appendChild(badge);
      card.appendChild(header);

      const list = document.createElement("ul");
      list.className = "action-list";

      categoryActions.forEach((action) => {
        const isChecked = checkedIds.has(action.id);

        const listItem = document.createElement("li");
        listItem.className = "action-item" + (isChecked ? " is-checked" : "");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "action-checkbox";
        checkbox.id = "action-" + action.id;
        checkbox.value = action.id;
        checkbox.checked = isChecked;

        const label = document.createElement("label");
        label.className = "action-label";
        label.setAttribute("for", checkbox.id);

        const titleSpan = document.createElement("span");
        titleSpan.className = "action-title";
        titleSpan.textContent = action.title;

        const hintSpan = document.createElement("span");
        hintSpan.className = "action-hint";
        hintSpan.textContent = action.hint;

        label.appendChild(titleSpan);
        label.appendChild(hintSpan);

        checkbox.addEventListener("change", function () {
          handleActionToggle(action.id, checkbox.checked, listItem);
        });

        listItem.appendChild(checkbox);
        listItem.appendChild(label);
        list.appendChild(listItem);
      });

      card.appendChild(list);
      checklistContainer.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------------
     Update Progress Bar, Badges, and Status Announcements
     ------------------------------------------------------------------------ */
  function updateCategoryBadges() {
    CATEGORIES.forEach((category) => {
      const categoryActions = ACTIONS.filter((action) => action.category === category);
      const completedInCategory = categoryActions.filter((action) => checkedIds.has(action.id)).length;
      const badge = checklistContainer.querySelector('[data-category-badge="' + category + '"]');
      if (badge) {
        badge.textContent = completedInCategory + " / " + categoryActions.length;
      }
    });
  }

  function updateProgressUI(statusMessage) {
    const total = ACTIONS.length;
    const completed = checkedIds.size;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

    if (completedCountEl) {
      completedCountEl.textContent = String(completed);
    }
    if (totalCountEl) {
      totalCountEl.textContent = String(total);
    }
    if (progressPercentEl) {
      progressPercentEl.textContent = percent + "%";
    }
    if (progressFillEl) {
      progressFillEl.style.width = percent + "%";
    }
    if (progressTrackEl) {
      progressTrackEl.setAttribute("aria-valuenow", String(percent));
    }

    if (resetTriggerBtn) {
      resetTriggerBtn.disabled = completed === 0;
      if (completed === 0) {
        hideResetConfirmation(false);
      }
    }

    updateCategoryBadges();

    if (trackerStatusEl && statusMessage) {
      trackerStatusEl.textContent = statusMessage;
    }
  }

  function handleActionToggle(actionId, isChecked, listItemEl) {
    if (isChecked) {
      checkedIds.add(actionId);
      listItemEl.classList.add("is-checked");
    } else {
      checkedIds.delete(actionId);
      listItemEl.classList.remove("is-checked");
    }

    saveProgressToStorage();

    const total = ACTIONS.length;
    const completed = checkedIds.size;
    let message = "";

    if (completed === 0) {
      message = "No actions checked yet. Select any habit below to start building your streak.";
    } else if (completed === total) {
      message = storageAvailable
        ? "All " + total + " actions completed! Your progress is saved in this browser."
        : "All " + total + " actions completed!";
    } else {
      message = storageAvailable
        ? "Progress saved in this browser (" + completed + " of " + total + " completed)."
        : "Updated (" + completed + " of " + total + " completed).";
    }

    updateProgressUI(message);
  }

  /* ------------------------------------------------------------------------
     Category Filtering
     ------------------------------------------------------------------------ */
  function setupFilters() {
    filterButtons.forEach((button) => {
      button.addEventListener("click", function () {
        const selected = button.dataset.filter || "all";
        activeFilter = selected;

        filterButtons.forEach((btn) => {
          const isMatch = btn === button;
          btn.classList.toggle("is-active", isMatch);
          btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
        });

        const categoryCards = checklistContainer.querySelectorAll(".category-card");
        categoryCards.forEach((card) => {
          const matchesFilter = activeFilter === "all" || card.dataset.category === activeFilter;
          card.hidden = !matchesFilter;
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     Reset Progress with Accessible Two-Step Confirmation
     ------------------------------------------------------------------------ */
  function showResetConfirmation() {
    if (!resetConfirmBox || !resetTriggerBtn) {
      return;
    }
    resetConfirmBox.hidden = false;
    resetTriggerBtn.setAttribute("aria-expanded", "true");
    if (cancelResetBtn) {
      cancelResetBtn.focus();
    }
  }

  function hideResetConfirmation(returnFocus) {
    if (!resetConfirmBox || !resetTriggerBtn) {
      return;
    }
    resetConfirmBox.hidden = true;
    resetTriggerBtn.setAttribute("aria-expanded", "false");
    if (returnFocus && !resetTriggerBtn.disabled) {
      resetTriggerBtn.focus();
    }
  }

  function setupResetControls() {
    if (resetTriggerBtn) {
      resetTriggerBtn.addEventListener("click", function () {
        if (resetConfirmBox && resetConfirmBox.hidden) {
          showResetConfirmation();
        } else {
          hideResetConfirmation(false);
        }
      });
    }

    if (cancelResetBtn) {
      cancelResetBtn.addEventListener("click", function () {
        hideResetConfirmation(true);
      });
    }

    if (confirmResetBtn) {
      confirmResetBtn.addEventListener("click", function () {
        checkedIds.clear();
        clearProgressFromStorage();
        renderChecklist();
        updateProgressUI("Progress reset. All actions have been cleared.");
        hideResetConfirmation(false);
        if (resetTriggerBtn) {
          resetTriggerBtn.focus();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     Responsive Mobile Navigation & Active Section Highlighting
     ------------------------------------------------------------------------ */
  function closeMobileNav(returnFocus) {
    if (!primaryNav || !navToggleBtn) {
      return;
    }
    primaryNav.classList.remove("is-open");
    navToggleBtn.setAttribute("aria-expanded", "false");
    if (returnFocus) {
      navToggleBtn.focus();
    }
  }

  function setupNavigation() {
    if (navToggleBtn && primaryNav) {
      navToggleBtn.addEventListener("click", function () {
        const isOpen = primaryNav.classList.toggle("is-open");
        navToggleBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
      });

      navLinks.forEach((link) => {
        link.addEventListener("click", function () {
          closeMobileNav(false);
        });
      });

      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && primaryNav.classList.contains("is-open")) {
          closeMobileNav(true);
        }
      });
    }

    // Highlight active section link while scrolling
    const sections = document.querySelectorAll("main section[id]");
    if ("IntersectionObserver" in window && sections.length > 0) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.getAttribute("id");
              navLinks.forEach((link) => {
                const isCurrent = link.getAttribute("href") === "#" + id;
                link.classList.toggle("is-active", isCurrent);
              });
            }
          });
        },
        {
          rootMargin: "-30% 0px -60% 0px"
        }
      );

      sections.forEach((section) => observer.observe(section));
    }
  }

  /* ------------------------------------------------------------------------
     Initialize Application
     ------------------------------------------------------------------------ */
  function init() {
    checkedIds = loadProgressFromStorage();
    renderChecklist();

    const initialCount = checkedIds.size;
    let initialMessage = "No actions checked yet. Select any habit below to start building your streak.";
    if (initialCount > 0) {
      initialMessage =
        "Welcome back! Restored " +
        initialCount +
        " of " +
        ACTIONS.length +
        " saved actions from this browser.";
    }

    updateProgressUI(initialMessage);
    setupFilters();
    setupResetControls();
    setupNavigation();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();