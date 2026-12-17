/* ==========================================================================
   EcoTrack Campus — Client-Side Logic (Vanilla JS, Zero Dependencies)
   ========================================================================== */

(function () {
  "use strict";

  const CHECKLIST_STORAGE_KEY = "ecotrack_campus_checklist_v1";
  const CUSTOM_ACTIONS_STORAGE_KEY = "ecotrack_campus_custom_actions_v1";
  const CHALLENGES_STORAGE_KEY = "ecotrack_campus_challenges_v1";
  const ACTION_LOGS_STORAGE_KEY = "ecotrack_campus_action_logs_v1";
  const CUSTOM_CHALLENGES_STORAGE_KEY = "ecotrack_campus_custom_challenges_v1";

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

  const STAMP_THEMES = {
    forest: { accentClass: "accent-forest", colorCream: "#166549", colorDark: "#6EE7B7" },
    amber: { accentClass: "accent-amber", colorCream: "#8A530B", colorDark: "#FCD34D" },
    teal: { accentClass: "accent-teal", colorCream: "#175B57", colorDark: "#5EEAD4" },
    slate: { accentClass: "accent-slate", colorCream: "#33495E", colorDark: "#93C5FD" },
    terracotta: { accentClass: "accent-terracotta", colorCream: "#8C3B27", colorDark: "#FCA5A5" },
    sage: { accentClass: "accent-sage", colorCream: "#36593D", colorDark: "#86EFAC" }
  };

  const VALID_ICON_TYPES = new Set(["bottle", "route", "leaf", "bolt", "utensils", "sprout"]);

  const CHALLENGES = [
    {
      id: "refill-sprint",
      title: "7-Day Refill & Reusables Sprint",
      category: "Reusable Items",
      duration: "7 Days",
      description:
        "Bring a refillable water bottle and a reusable mug or lunch container to campus every day for one full week.",
      stampTitle: "Refill Champ",
      stampLines: ["REFILL", "CHAMP"],
      iconType: "bottle",
      accentClass: "accent-forest",
      colorCream: "#166549",
      colorDark: "#6EE7B7"
    },
    {
      id: "car-free-week",
      title: "Car-Free Commute Week",
      category: "Transport",
      duration: "5 School Days",
      description:
        "Replace solo car trips with walking, cycling, public transit, or the campus shuttle for all weekday lectures.",
      stampTitle: "Green Mover",
      stampLines: ["GREEN", "MOVER"],
      iconType: "route",
      accentClass: "accent-amber",
      colorCream: "#8A530B",
      colorDark: "#FCD34D"
    },
    {
      id: "low-waste-study",
      title: "Low-Waste Study Sessions",
      category: "Waste & Energy",
      duration: "2 Weeks",
      description:
        "Keep library and dorm study blocks paper-light with digital notes, double-sided printing, and zero single-use snack wrappers.",
      stampTitle: "Study Saver",
      stampLines: ["STUDY", "SAVER"],
      iconType: "leaf",
      accentClass: "accent-teal",
      colorCream: "#175B57",
      colorDark: "#5EEAD4"
    },
    {
      id: "lights-off-week",
      title: "Lights-Off Study Room Week",
      category: "Energy",
      duration: "5 School Days",
      description:
        "Switch off lights, projectors, and monitors whenever you are the last student leaving a study room, lab, or dorm lounge.",
      stampTitle: "Power Pro",
      stampLines: ["POWER", "PRO"],
      iconType: "bolt",
      accentClass: "accent-slate",
      colorCream: "#33495E",
      colorDark: "#93C5FD"
    },
    {
      id: "zero-cutlery-lunch",
      title: "Zero-Cutlery Lunch Challenge",
      category: "Waste",
      duration: "7 Days",
      description:
        "Carry a compact reusable fork, spoon, and cloth napkin in your bag to skip disposable utensils and extra wrappers at campus cafés.",
      stampTitle: "Zero Cutlery",
      stampLines: ["ZERO", "CUTLERY"],
      iconType: "utensils",
      accentClass: "accent-terracotta",
      colorCream: "#8C3B27",
      colorDark: "#FCA5A5"
    },
    {
      id: "plant-lunch-day",
      title: "Plant-Forward Lunch Days",
      category: "Food & Climate",
      duration: "3 Days / Week",
      description:
        "Choose lower-impact plant-based or vegetarian meals at campus dining halls three lunches a week to cut food-related emissions.",
      stampTitle: "Green Plate",
      stampLines: ["GREEN", "PLATE"],
      iconType: "sprout",
      accentClass: "accent-sage",
      colorCream: "#36593D",
      colorDark: "#86EFAC"
    }
  ];

  // Application State
  let checkedIds = new Set();
  let activeFilter = "all";
  let storageAvailable = true;
  let customActions = [];
  let editingCustomActionId = null;
  let customChallenges = [];
  let editingCustomChallengeId = null;
  let actionLogs = { daily: {} }; // { daily: { [YYYY-MM-DD]: { actions: string[], isDemo: boolean } } }

  let challengeState = {
    displayName: "",
    active: {}, // { [challengeId]: { joinedAt: ISO string } }
    history: [] // [{ entryId, challengeId, status: "completed", completedAt: ISO string, round }]
  };

  // Share Modal State
  let shareContext = {
    challengeId: null,
    status: "completed", // "active" | "completed"
    dateIso: null,
    round: 1,
    theme: "forest",
    uploadedImage: null,
    note: "",
    includeChecklist: true
  };
  let lastFocusedElement = null;

  // DOM References — Checklist
  const checklistContainer = document.getElementById("checklist-container");
  const completedCountEl = document.getElementById("completed-count");
  const totalCountEl = document.getElementById("total-count");
  const progressPercentEl = document.getElementById("progress-percent");
  const progressFillEl = document.getElementById("progress-fill");
  const progressTrackEl = document.querySelector(".progress-track");
  const trackerStatusEl = document.getElementById("tracker-status");
  const filterButtons = document.querySelectorAll(".filter-btn[data-filter]");

  const resetTriggerBtn = document.getElementById("reset-trigger-btn");
  const resetConfirmBox = document.getElementById("reset-confirm-box");
  const confirmResetBtn = document.getElementById("confirm-reset-btn");
  const cancelResetBtn = document.getElementById("cancel-reset-btn");

  // DOM References — Custom Daily Eco Task Creator
  const toggleCustomTaskBtn = document.getElementById("toggle-custom-task-btn");
  const customTaskFormBox = document.getElementById("custom-task-form-box");
  const customTaskFormHeading = document.getElementById("custom-task-form-heading");
  const customTaskForm = document.getElementById("custom-task-form");
  const customTaskTitle = document.getElementById("custom-task-title");
  const customTaskCategory = document.getElementById("custom-task-category");
  const customTaskHint = document.getElementById("custom-task-hint");
  const customTaskError = document.getElementById("custom-task-error");
  const saveCustomTaskBtn = document.getElementById("save-custom-task-btn");
  const cancelCustomTaskBtn = document.getElementById("cancel-custom-task-btn");

  // DOM References — Eco-Action Statistics
  const loadActionDemoBtn = document.getElementById("load-action-demo-btn");
  const clearActionHistoryTrigger = document.getElementById("clear-action-history-trigger");
  const clearActionHistoryConfirm = document.getElementById("clear-action-history-confirm");
  const confirmClearActionHistory = document.getElementById("confirm-clear-action-history");
  const cancelClearActionHistory = document.getElementById("cancel-clear-action-history");
  const statsStatusEl = document.getElementById("stats-status");
  const statTotalLoggedEl = document.getElementById("stat-total-logged");
  const statActiveDaysEl = document.getElementById("stat-active-days");
  const statCurrentStreakEl = document.getElementById("stat-current-streak");
  const statChallengesCompletedEl = document.getElementById("stat-challenges-completed");
  const statsCategoryBarsEl = document.getElementById("stats-category-bars");
  const statsWeeklyChartEl = document.getElementById("stats-weekly-chart");
  const statsRecentEmptyEl = document.getElementById("stats-recent-empty");
  const statsRecentDaysEl = document.getElementById("stats-recent-days");

  // DOM References — Custom Challenge Creator
  const toggleCustomChallengeBtn = document.getElementById("toggle-custom-challenge-btn");
  const customChallengeFormBox = document.getElementById("custom-challenge-form-box");
  const customFormHeading = document.getElementById("custom-form-heading");
  const customChallengeForm = document.getElementById("custom-challenge-form");
  const customChTitle = document.getElementById("custom-ch-title");
  const customChDuration = document.getElementById("custom-ch-duration");
  const customChCategory = document.getElementById("custom-ch-category");
  const customChTheme = document.getElementById("custom-ch-theme");
  const customChIcon = document.getElementById("custom-ch-icon");
  const customChStamp = document.getElementById("custom-ch-stamp");
  const customChDescription = document.getElementById("custom-ch-description");
  const customFormError = document.getElementById("custom-form-error");
  const saveCustomChallengeBtn = document.getElementById("save-custom-challenge-btn");
  const cancelCustomChallengeBtn = document.getElementById("cancel-custom-challenge-btn");

  // DOM References — Challenges & History
  const challengesGrid = document.getElementById("challenges-grid");
  const challengeStatusEl = document.getElementById("challenge-status");
  const activeCountEl = document.getElementById("active-count");
  const stampsCountEl = document.getElementById("stamps-count");
  const triedCountEl = document.getElementById("tried-count");
  const historyNameInput = document.getElementById("history-name-input");
  const loadDemoBtn = document.getElementById("load-demo-btn");
  const clearHistoryTrigger = document.getElementById("clear-history-trigger");
  const clearHistoryConfirm = document.getElementById("clear-history-confirm");
  const confirmClearHistory = document.getElementById("confirm-clear-history");
  const cancelClearHistory = document.getElementById("cancel-clear-history");
  const activeChallengesSection = document.getElementById("active-challenges-section");
  const activeChallengesList = document.getElementById("active-challenges-list");
  const historyEmptyState = document.getElementById("history-empty-state");
  const historyStampsGrid = document.getElementById("history-stamps-grid");

  // DOM References — Share Modal
  const shareModalBackdrop = document.getElementById("share-modal-backdrop");
  const shareModalTitle = document.getElementById("share-modal-title");
  const closeShareModalBtn = document.getElementById("close-share-modal");
  const shareCardCanvas = document.getElementById("share-card-canvas");
  const themeButtons = document.querySelectorAll(".theme-btn");
  const sharePhotoInput = document.getElementById("share-photo-input");
  const removePhotoBtn = document.getElementById("remove-photo-btn");
  const shareNameInput = document.getElementById("share-name-input");
  const shareNoteInput = document.getElementById("share-note-input");
  const shareIncludeChecklist = document.getElementById("share-include-checklist");
  const downloadCardBtn = document.getElementById("download-card-btn");
  const nativeShareBtn = document.getElementById("native-share-btn");
  const copyCaptionBtn = document.getElementById("copy-caption-btn");
  const shareStatusEl = document.getElementById("share-status");

  // DOM References — Nav & Hero Ledger
  const navToggleBtn = document.getElementById("nav-toggle");
  const primaryNav = document.getElementById("primary-nav");
  const navLinks = document.querySelectorAll(".nav-link");
  const heroLiveHabitsEl = document.getElementById("hero-live-habits");
  const heroLiveStreakEl = document.getElementById("hero-live-streak");
  const heroLiveStampsEl = document.getElementById("hero-live-stamps");
  const heroLivePercentEl = document.getElementById("hero-live-percent");
  const heroLiveProgressBarEl = document.getElementById("hero-live-progress-bar");

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function getAllActions() {
    return customActions.concat(ACTIONS);
  }

  function getAllChallenges() {
    return CHALLENGES.concat(customChallenges);
  }

  function getChallengeById(id) {
    return getAllChallenges().find((ch) => ch.id === id) || null;
  }

  function getLocalDateKey(dateObj) {
    const d = dateObj || new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return year + "-" + month + "-" + day;
  }

  function shiftLocalDateKey(dateKey, deltaDays) {
    const parts = dateKey.split("-");
    const year = Number(parts[0]);
    const month = Number(parts[1]) - 1;
    const day = Number(parts[2]) + deltaDays;
    return getLocalDateKey(new Date(year, month, day));
  }

  function formatDateKeyLabel(dateKey) {
    const todayKey = getLocalDateKey(new Date());
    if (dateKey === todayKey) return "Today";
    if (dateKey === shiftLocalDateKey(todayKey, -1)) return "Yesterday";
    const parts = dateKey.split("-");
    const parsed = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return parsed.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function buildStampLines(label, fallbackTitle) {
    const raw = (label || fallbackTitle || "ECO STAMP").trim().toUpperCase();
    const words = raw.split(/\s+/).filter(Boolean);
    if (words.length === 0) return ["ECO", "STAMP"];
    if (words.length === 1) return [words[0].slice(0, 11), "STAMP"];
    const firstLine = words[0].slice(0, 11);
    const secondLine = words.slice(1).join(" ").slice(0, 11);
    return [firstLine, secondLine];
  }

  function formatDisplayDate(isoString) {
    const parsed = new Date(isoString);
    if (Number.isNaN(parsed.getTime())) {
      return "Today";
    }
    return parsed.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  }

  function formatStampDate(isoString) {
    const parsed = new Date(isoString);
    if (Number.isNaN(parsed.getTime())) {
      return "TODAY";
    }
    return parsed
      .toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      })
      .toUpperCase();
  }

  function getCompletionsForChallenge(challengeId) {
    return challengeState.history.filter((entry) => entry.challengeId === challengeId);
  }

  function updateChallengeStatus(message) {
    if (challengeStatusEl && message) {
      challengeStatusEl.textContent = message;
    }
  }

  /* ------------------------------------------------------------------------
     Safe localStorage Helpers
     ------------------------------------------------------------------------ */
  function loadChecklistFromStorage() {
    try {
      const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (!raw) {
        return new Set();
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return new Set();
      }
      const validIds = new Set(getAllActions().map((item) => item.id));
      return new Set(parsed.filter((id) => validIds.has(id)));
    } catch (error) {
      storageAvailable = false;
      return new Set();
    }
  }

  function loadCustomActionsFromStorage() {
    try {
      const raw = window.localStorage.getItem(CUSTOM_ACTIONS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      const builtInIds = new Set(ACTIONS.map((a) => a.id));
      const validCategories = new Set(CATEGORIES);

      return parsed
        .filter(
          (item) =>
            item &&
            typeof item === "object" &&
            typeof item.id === "string" &&
            item.id.trim() &&
            !builtInIds.has(item.id) &&
            typeof item.title === "string" &&
            item.title.trim()
        )
        .map((item) => ({
          id: item.id.trim(),
          category: validCategories.has(item.category) ? item.category : "Waste",
          title: item.title.trim().slice(0, 80),
          hint: typeof item.hint === "string" ? item.hint.trim().slice(0, 140) : "",
          isCustom: true
        }));
    } catch (error) {
      storageAvailable = false;
      return [];
    }
  }

  function saveCustomActionsToStorage() {
    try {
      window.localStorage.setItem(CUSTOM_ACTIONS_STORAGE_KEY, JSON.stringify(customActions));
      storageAvailable = true;
    } catch (error) {
      storageAvailable = false;
    }
  }

  function saveChecklistToStorage() {
    try {
      window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(Array.from(checkedIds)));
      storageAvailable = true;
    } catch (error) {
      storageAvailable = false;
    }
  }

  function clearChecklistFromStorage() {
    try {
      window.localStorage.removeItem(CHECKLIST_STORAGE_KEY);
    } catch (error) {
      storageAvailable = false;
    }
  }

  function loadChallengesFromStorage() {
    const fallback = { displayName: "", active: {}, history: [] };
    try {
      const raw = window.localStorage.getItem(CHALLENGES_STORAGE_KEY);
      if (!raw) {
        return fallback;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") {
        return fallback;
      }

      const validIds = new Set(getAllChallenges().map((ch) => ch.id));
      const cleanActive = {};
      if (parsed.active && typeof parsed.active === "object") {
        Object.keys(parsed.active).forEach((id) => {
          if (validIds.has(id) && parsed.active[id] && typeof parsed.active[id].joinedAt === "string") {
            cleanActive[id] = {
              joinedAt: parsed.active[id].joinedAt,
              isDemo: Boolean(parsed.active[id].isDemo)
            };
          }
        });
      }

      const cleanHistory = Array.isArray(parsed.history)
        ? parsed.history
            .filter(
              (item) =>
                item &&
                typeof item === "object" &&
                validIds.has(item.challengeId) &&
                typeof item.completedAt === "string"
            )
            .map((item, idx) => ({
              entryId: typeof item.entryId === "string" ? item.entryId : item.challengeId + "-" + idx,
              challengeId: item.challengeId,
              status: "completed",
              completedAt: item.completedAt,
              round: typeof item.round === "number" && item.round > 0 ? item.round : 1,
              isDemo: Boolean(item.isDemo)
            }))
        : [];

      const displayName = typeof parsed.displayName === "string" ? parsed.displayName.slice(0, 32) : "";

      return { displayName, active: cleanActive, history: cleanHistory };
    } catch (error) {
      storageAvailable = false;
      return fallback;
    }
  }

  function saveChallengesToStorage() {
    try {
      window.localStorage.setItem(CHALLENGES_STORAGE_KEY, JSON.stringify(challengeState));
      storageAvailable = true;
    } catch (error) {
      storageAvailable = false;
    }
  }

  function clearChallengesFromStorage() {
    try {
      window.localStorage.removeItem(CHALLENGES_STORAGE_KEY);
    } catch (error) {
      storageAvailable = false;
    }
  }

  function loadCustomChallengesFromStorage() {
    try {
      const raw = window.localStorage.getItem(CUSTOM_CHALLENGES_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      const builtInIds = new Set(CHALLENGES.map((ch) => ch.id));

      return parsed
        .filter(
          (item) =>
            item &&
            typeof item === "object" &&
            typeof item.id === "string" &&
            item.id.trim() &&
            !builtInIds.has(item.id) &&
            typeof item.title === "string" &&
            item.title.trim() &&
            typeof item.description === "string" &&
            item.description.trim()
        )
        .map((item) => {
          const themeKey = item.themeKey && STAMP_THEMES[item.themeKey] ? item.themeKey : "forest";
          const theme = STAMP_THEMES[themeKey];
          const iconType = VALID_ICON_TYPES.has(item.iconType) ? item.iconType : "leaf";
          const title = item.title.trim().slice(0, 60);
          const stampTitle =
            typeof item.stampTitle === "string" && item.stampTitle.trim()
              ? item.stampTitle.trim().slice(0, 22)
              : "Custom Eco";
          return {
            id: item.id.trim(),
            title: title,
            category: typeof item.category === "string" && item.category.trim() ? item.category.trim().slice(0, 32) : "Reusable Items",
            duration: typeof item.duration === "string" && item.duration.trim() ? item.duration.trim().slice(0, 24) : "7 Days",
            description: item.description.trim().slice(0, 160),
            stampTitle: stampTitle,
            stampLines: buildStampLines(stampTitle, title),
            iconType: iconType,
            themeKey: themeKey,
            accentClass: theme.accentClass,
            colorCream: theme.colorCream,
            colorDark: theme.colorDark,
            createdAt: typeof item.createdAt === "string" ? item.createdAt : new Date().toISOString(),
            isCustom: true
          };
        });
    } catch (error) {
      storageAvailable = false;
      return [];
    }
  }

  function saveCustomChallengesToStorage() {
    try {
      window.localStorage.setItem(CUSTOM_CHALLENGES_STORAGE_KEY, JSON.stringify(customChallenges));
      storageAvailable = true;
    } catch (error) {
      storageAvailable = false;
    }
  }

  function loadActionLogsFromStorage() {
    const fallback = { daily: {} };
    try {
      const raw = window.localStorage.getItem(ACTION_LOGS_STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || !parsed.daily || typeof parsed.daily !== "object") {
        return fallback;
      }

      const validActionIds = new Set(getAllActions().map((a) => a.id));
      const cleanDaily = {};
      Object.keys(parsed.daily).forEach((dateKey) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return;
        const entry = parsed.daily[dateKey];
        if (!entry || typeof entry !== "object" || !Array.isArray(entry.actions)) return;
        const uniqueActions = Array.from(new Set(entry.actions.filter((id) => validActionIds.has(id))));
        if (uniqueActions.length > 0) {
          cleanDaily[dateKey] = {
            actions: uniqueActions,
            isDemo: Boolean(entry.isDemo)
          };
        }
      });

      return { daily: cleanDaily };
    } catch (error) {
      storageAvailable = false;
      return fallback;
    }
  }

  function saveActionLogsToStorage() {
    try {
      window.localStorage.setItem(ACTION_LOGS_STORAGE_KEY, JSON.stringify(actionLogs));
      storageAvailable = true;
    } catch (error) {
      storageAvailable = false;
    }
  }

  function clearActionLogsFromStorage() {
    try {
      window.localStorage.removeItem(ACTION_LOGS_STORAGE_KEY);
    } catch (error) {
      storageAvailable = false;
    }
  }

  /* ------------------------------------------------------------------------
     Checklist Rendering & Controls
     ------------------------------------------------------------------------ */
  function renderChecklist() {
    if (!checklistContainer) {
      return;
    }

    checklistContainer.innerHTML = "";
    const allActions = getAllActions();

    CATEGORIES.forEach((category) => {
      const categoryActions = allActions.filter((action) => action.category === category);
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
        listItem.className = "action-item" + (isChecked ? " is-checked" : "") + (action.isCustom ? " is-custom-task" : "");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "action-checkbox";
        checkbox.id = "action-" + action.id;
        checkbox.value = action.id;
        checkbox.checked = isChecked;

        const label = document.createElement("label");
        label.className = "action-label";
        label.setAttribute("for", checkbox.id);

        const titleRow = document.createElement("span");
        titleRow.className = "action-title-row";

        const titleSpan = document.createElement("span");
        titleSpan.className = "action-title";
        titleSpan.textContent = action.title;
        titleRow.appendChild(titleSpan);

        if (action.isCustom) {
          const customTag = document.createElement("span");
          customTag.className = "action-custom-tag";
          customTag.textContent = "Custom";
          titleRow.appendChild(customTag);
        }

        label.appendChild(titleRow);

        if (action.hint) {
          const hintSpan = document.createElement("span");
          hintSpan.className = "action-hint";
          hintSpan.textContent = action.hint;
          label.appendChild(hintSpan);
        }

        checkbox.addEventListener("change", function () {
          handleActionToggle(action.id, checkbox.checked, listItem);
        });

        listItem.appendChild(checkbox);
        listItem.appendChild(label);

        if (action.isCustom) {
          const itemControls = document.createElement("div");
          itemControls.className = "action-item-controls";

          const editBtn = document.createElement("button");
          editBtn.type = "button";
          editBtn.className = "btn btn-ghost btn-sm action-item-btn";
          editBtn.textContent = "Edit";
          editBtn.setAttribute("aria-label", "Edit custom task: " + action.title);
          editBtn.addEventListener("click", function () {
            openCustomTaskForm(action);
          });

          const deleteBtn = document.createElement("button");
          deleteBtn.type = "button";
          deleteBtn.className = "btn btn-outline-danger btn-sm action-item-btn";
          deleteBtn.textContent = "Delete";
          deleteBtn.setAttribute("aria-label", "Delete custom task: " + action.title);
          deleteBtn.addEventListener("click", function () {
            deleteCustomAction(action.id);
          });

          itemControls.appendChild(editBtn);
          itemControls.appendChild(deleteBtn);
          listItem.appendChild(itemControls);
        }

        list.appendChild(listItem);
      });

      card.appendChild(list);
      checklistContainer.appendChild(card);
    });
  }

  function updateCategoryBadges() {
    const allActions = getAllActions();
    CATEGORIES.forEach((category) => {
      const categoryActions = allActions.filter((action) => action.category === category);
      const completedInCategory = categoryActions.filter((action) => checkedIds.has(action.id)).length;
      const badge = checklistContainer.querySelector('[data-category-badge="' + category + '"]');
      if (badge) {
        badge.textContent = completedInCategory + " / " + categoryActions.length;
      }
    });
  }

  function updateProgressUI(statusMessage) {
    const total = getAllActions().length;
    const completed = checkedIds.size;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

    if (completedCountEl) completedCountEl.textContent = String(completed);
    if (totalCountEl) totalCountEl.textContent = String(total);
    if (progressPercentEl) progressPercentEl.textContent = percent + "%";
    if (progressFillEl) progressFillEl.style.width = percent + "%";
    if (progressTrackEl) progressTrackEl.setAttribute("aria-valuenow", String(percent));

    const allFilterBtn = document.querySelector('.filter-btn[data-filter="all"]');
    if (allFilterBtn) {
      allFilterBtn.textContent = "All (" + total + ")";
    }

    if (heroLiveHabitsEl) heroLiveHabitsEl.textContent = completed + " / " + total;
    if (heroLivePercentEl) heroLivePercentEl.textContent = percent + "%";
    if (heroLiveProgressBarEl) heroLiveProgressBarEl.style.width = percent + "%";

    if (resetTriggerBtn) {
      resetTriggerBtn.disabled = completed === 0;
      if (completed === 0) {
        hideConfirmBox(resetConfirmBox, resetTriggerBtn, false);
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

    saveChecklistToStorage();
    syncTodayActionLog();

    const total = getAllActions().length;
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

  function setupFilters() {
    filterButtons.forEach((button) => {
      button.addEventListener("click", function () {
        activeFilter = button.dataset.filter || "all";

        filterButtons.forEach((btn) => {
          const isMatch = btn === button;
          btn.classList.toggle("is-active", isMatch);
          btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
        });

        const categoryCards = checklistContainer.querySelectorAll(".category-card");
        categoryCards.forEach((card) => {
          card.hidden = activeFilter !== "all" && card.dataset.category !== activeFilter;
        });
      });
    });
  }

  function hideConfirmBox(boxEl, triggerEl, returnFocus) {
    if (!boxEl || !triggerEl) return;
    boxEl.hidden = true;
    triggerEl.setAttribute("aria-expanded", "false");
    if (returnFocus && !triggerEl.disabled) {
      triggerEl.focus();
    }
  }

  function showConfirmBox(boxEl, triggerEl, cancelEl) {
    if (!boxEl || !triggerEl) return;
    boxEl.hidden = false;
    triggerEl.setAttribute("aria-expanded", "true");
    if (cancelEl) cancelEl.focus();
  }

  function setupResetControls() {
    if (resetTriggerBtn) {
      resetTriggerBtn.addEventListener("click", function () {
        if (resetConfirmBox.hidden) {
          showConfirmBox(resetConfirmBox, resetTriggerBtn, cancelResetBtn);
        } else {
          hideConfirmBox(resetConfirmBox, resetTriggerBtn, false);
        }
      });
    }

    if (cancelResetBtn) {
      cancelResetBtn.addEventListener("click", function () {
        hideConfirmBox(resetConfirmBox, resetTriggerBtn, true);
      });
    }

    if (confirmResetBtn) {
      confirmResetBtn.addEventListener("click", function () {
        checkedIds.clear();
        clearChecklistFromStorage();
        delete actionLogs.daily[getLocalDateKey(new Date())];
        saveActionLogsToStorage();
        renderChecklist();
        updateProgressUI("Today's checklist reset. Past daily action statistics remain saved below.");
        renderEcoStats();
        hideConfirmBox(resetConfirmBox, resetTriggerBtn, false);
        if (trackerStatusEl) {
          trackerStatusEl.setAttribute("tabindex", "-1");
          trackerStatusEl.focus();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     Custom Daily Eco Task Creator (Local Browser-Only CRUD)
     ------------------------------------------------------------------------ */
  function openCustomTaskForm(actionToEdit) {
    if (!customTaskFormBox || !toggleCustomTaskBtn) return;

    if (customTaskError) {
      customTaskError.hidden = true;
      customTaskError.textContent = "";
    }

    if (actionToEdit) {
      editingCustomActionId = actionToEdit.id;
      if (customTaskFormHeading) customTaskFormHeading.textContent = "Edit Daily Eco Task";
      if (saveCustomTaskBtn) saveCustomTaskBtn.textContent = "Update Task";
      if (customTaskTitle) customTaskTitle.value = actionToEdit.title;
      if (customTaskCategory) customTaskCategory.value = actionToEdit.category;
      if (customTaskHint) customTaskHint.value = actionToEdit.hint || "";
    } else {
      editingCustomActionId = null;
      if (customTaskFormHeading) customTaskFormHeading.textContent = "Create a Daily Eco Task";
      if (saveCustomTaskBtn) saveCustomTaskBtn.textContent = "Save Task";
      if (customTaskForm) customTaskForm.reset();
      if (customTaskCategory && activeFilter !== "all" && CATEGORIES.includes(activeFilter)) {
        customTaskCategory.value = activeFilter;
      }
    }

    customTaskFormBox.hidden = false;
    toggleCustomTaskBtn.setAttribute("aria-expanded", "true");
    if (customTaskTitle) customTaskTitle.focus();
  }

  function closeCustomTaskForm(returnFocus) {
    if (!customTaskFormBox || !toggleCustomTaskBtn) return;
    customTaskFormBox.hidden = true;
    toggleCustomTaskBtn.setAttribute("aria-expanded", "false");
    editingCustomActionId = null;
    if (customTaskError) {
      customTaskError.hidden = true;
      customTaskError.textContent = "";
    }
    if (returnFocus) {
      toggleCustomTaskBtn.focus();
    }
  }

  function deleteCustomAction(actionId) {
    const target = customActions.find((item) => item.id === actionId);
    if (!target) return;

    customActions = customActions.filter((item) => item.id !== actionId);
    checkedIds.delete(actionId);

    Object.keys(actionLogs.daily || {}).forEach((dateKey) => {
      const entry = actionLogs.daily[dateKey];
      if (!entry || !Array.isArray(entry.actions)) return;
      entry.actions = entry.actions.filter((id) => id !== actionId);
      if (entry.actions.length === 0) {
        delete actionLogs.daily[dateKey];
      }
    });

    saveCustomActionsToStorage();
    saveChecklistToStorage();
    saveActionLogsToStorage();

    if (editingCustomActionId === actionId) {
      closeCustomTaskForm(false);
    }

    renderChecklist();
    updateProgressUI('Deleted custom task "' + target.title + '".');
    renderEcoStats();
  }

  function setupCustomTaskControls() {
    if (toggleCustomTaskBtn) {
      toggleCustomTaskBtn.addEventListener("click", function () {
        if (customTaskFormBox && customTaskFormBox.hidden) {
          openCustomTaskForm(null);
        } else {
          closeCustomTaskForm(false);
        }
      });
    }

    if (cancelCustomTaskBtn) {
      cancelCustomTaskBtn.addEventListener("click", function () {
        closeCustomTaskForm(true);
      });
    }

    if (customTaskForm) {
      customTaskForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const title = customTaskTitle ? customTaskTitle.value.trim().slice(0, 80) : "";
        const category = customTaskCategory && CATEGORIES.includes(customTaskCategory.value)
          ? customTaskCategory.value
          : "Waste";
        const hint = customTaskHint ? customTaskHint.value.trim().slice(0, 140) : "";

        if (!title) {
          if (customTaskError) {
            customTaskError.textContent = "Please enter a task title.";
            customTaskError.hidden = false;
          }
          if (customTaskTitle) customTaskTitle.focus();
          return;
        }

        if (editingCustomActionId) {
          const existing = customActions.find((item) => item.id === editingCustomActionId);
          if (existing) {
            existing.title = title;
            existing.category = category;
            existing.hint = hint;
          }
          saveCustomActionsToStorage();
          if (activeFilter !== "all" && activeFilter !== category) {
            activeFilter = "all";
            filterButtons.forEach((btn) => {
              const isAll = btn.dataset.filter === "all";
              btn.classList.toggle("is-active", isAll);
              btn.setAttribute("aria-pressed", isAll ? "true" : "false");
            });
          }
          renderChecklist();
          updateProgressUI('Updated custom task "' + title + '".');
          renderEcoStats();
          closeCustomTaskForm(true);
        } else {
          const newTask = {
            id: "custom-task-" + Date.now(),
            category: category,
            title: title,
            hint: hint,
            isCustom: true
          };
          customActions.unshift(newTask);
          saveCustomActionsToStorage();

          if (activeFilter !== "all" && activeFilter !== category) {
            activeFilter = "all";
            filterButtons.forEach((btn) => {
              const isAll = btn.dataset.filter === "all";
              btn.classList.toggle("is-active", isAll);
              btn.setAttribute("aria-pressed", isAll ? "true" : "false");
            });
          }

          renderChecklist();
          updateProgressUI('Added new daily task "' + title + '" under ' + category + ".");
          renderEcoStats();
          closeCustomTaskForm(true);
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     Eco-Action Timestamped History & Personal Statistics
     ------------------------------------------------------------------------ */
  function syncTodayActionLog() {
    const todayKey = getLocalDateKey(new Date());
    const ids = Array.from(checkedIds);
    if (ids.length > 0) {
      actionLogs.daily[todayKey] = {
        actions: ids,
        isDemo: false
      };
    } else {
      delete actionLogs.daily[todayKey];
    }
    saveActionLogsToStorage();
    renderEcoStats();
  }

  function setStatsStatus(message) {
    if (statsStatusEl && message) {
      statsStatusEl.textContent = message;
    }
  }

  function computeCurrentStreak(dailyMap) {
    const todayKey = getLocalDateKey(new Date());
    const yesterdayKey = shiftLocalDateKey(todayKey, -1);
    let cursorKey = null;

    if (dailyMap[todayKey] && dailyMap[todayKey].actions.length > 0) {
      cursorKey = todayKey;
    } else if (dailyMap[yesterdayKey] && dailyMap[yesterdayKey].actions.length > 0) {
      cursorKey = yesterdayKey;
    } else {
      return 0;
    }

    let streak = 0;
    while (dailyMap[cursorKey] && dailyMap[cursorKey].actions.length > 0) {
      streak += 1;
      cursorKey = shiftLocalDateKey(cursorKey, -1);
    }
    return streak;
  }

  function renderEcoStats() {
    const dailyMap = actionLogs.daily || {};
    const dateKeys = Object.keys(dailyMap).sort().reverse();

    const allActions = getAllActions();
    const actionById = {};
    allActions.forEach((a) => {
      actionById[a.id] = a;
    });

    const categoryTotals = {};
    CATEGORIES.forEach((cat) => {
      categoryTotals[cat] = 0;
    });

    let totalLogged = 0;
    dateKeys.forEach((key) => {
      const entry = dailyMap[key];
      if (!entry || !Array.isArray(entry.actions)) return;
      entry.actions.forEach((actionId) => {
        const action = actionById[actionId];
        if (action) {
          totalLogged += 1;
          categoryTotals[action.category] = (categoryTotals[action.category] || 0) + 1;
        }
      });
    });

    const activeDays = dateKeys.length;
    const streak = computeCurrentStreak(dailyMap);

    const streakLabel = streak + (streak === 1 ? " day" : " days");
    const stampTotal = String(challengeState.history.length);

    if (statTotalLoggedEl) statTotalLoggedEl.textContent = String(totalLogged);
    if (statActiveDaysEl) statActiveDaysEl.textContent = String(activeDays);
    if (statCurrentStreakEl) {
      statCurrentStreakEl.textContent = streakLabel;
    }
    if (statChallengesCompletedEl) {
      statChallengesCompletedEl.textContent = stampTotal;
    }
    if (heroLiveStreakEl) heroLiveStreakEl.textContent = streakLabel;
    if (heroLiveStampsEl) heroLiveStampsEl.textContent = stampTotal;

    if (clearActionHistoryTrigger) {
      clearActionHistoryTrigger.disabled = activeDays === 0;
      if (activeDays === 0) {
        hideConfirmBox(clearActionHistoryConfirm, clearActionHistoryTrigger, false);
      }
    }

    // Category breakdown bars
    if (statsCategoryBarsEl) {
      statsCategoryBarsEl.innerHTML = "";
      CATEGORIES.forEach((category) => {
        const count = categoryTotals[category] || 0;
        const pct = totalLogged > 0 ? Math.round((count / totalLogged) * 100) : 0;

        const row = document.createElement("div");
        row.className = "category-bar-row";

        const head = document.createElement("div");
        head.className = "category-bar-head";
        const nameSpan = document.createElement("span");
        nameSpan.textContent = category;
        const countSpan = document.createElement("span");
        countSpan.className = "category-bar-count";
        countSpan.textContent = count + (totalLogged > 0 ? " (" + pct + "%)" : "");
        head.appendChild(nameSpan);
        head.appendChild(countSpan);

        const track = document.createElement("div");
        track.className = "category-bar-track";
        track.setAttribute("aria-hidden", "true");
        const fill = document.createElement("div");
        fill.className = "category-bar-fill";
        fill.style.width = pct + "%";
        track.appendChild(fill);

        row.appendChild(head);
        row.appendChild(track);
        statsCategoryBarsEl.appendChild(row);
      });
    }

    // Last 7 days vertical bar chart
    if (statsWeeklyChartEl) {
      statsWeeklyChartEl.innerHTML = "";
      const todayKey = getLocalDateKey(new Date());
      const totalAvailableActions = getAllActions().length;
      for (let offset = -6; offset <= 0; offset += 1) {
        const dayKey = shiftLocalDateKey(todayKey, offset);
        const dayEntry = dailyMap[dayKey];
        const count = dayEntry && Array.isArray(dayEntry.actions) ? dayEntry.actions.length : 0;
        const denom = Math.max(totalAvailableActions, count, 1);
        const heightPct = Math.round((count / denom) * 100);

        const parts = dayKey.split("-");
        const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
        const dayLabel = offset === 0 ? "Today" : d.toLocaleDateString("en-US", { weekday: "short" });

        const col = document.createElement("div");
        col.className = "weekly-col";
        col.setAttribute("title", formatDateKeyLabel(dayKey) + ": " + count + " of " + totalAvailableActions + " actions");

        const countEl = document.createElement("span");
        countEl.className = "weekly-count";
        countEl.textContent = count > 0 ? String(count) : "0";

        const wrap = document.createElement("div");
        wrap.className = "weekly-bar-wrap";
        const bar = document.createElement("div");
        bar.className = "weekly-bar" + (offset === 0 ? " is-today" : "");
        bar.style.height = Math.max(count > 0 ? 10 : 3, heightPct) + "%";
        wrap.appendChild(bar);

        const labelEl = document.createElement("span");
        labelEl.className = "weekly-label";
        labelEl.textContent = dayLabel;

        col.appendChild(countEl);
        col.appendChild(wrap);
        col.appendChild(labelEl);
        statsWeeklyChartEl.appendChild(col);
      }
    }

    // Recent daily log (latest 5 active days)
    if (statsRecentEmptyEl && statsRecentDaysEl) {
      statsRecentDaysEl.innerHTML = "";
      if (dateKeys.length === 0) {
        statsRecentEmptyEl.hidden = false;
        statsRecentDaysEl.hidden = true;
      } else {
        statsRecentEmptyEl.hidden = true;
        statsRecentDaysEl.hidden = false;
        dateKeys.slice(0, 5).forEach((dayKey) => {
          const entry = dailyMap[dayKey];
          const li = document.createElement("li");
          li.className = "recent-day-row";

          const dateSpan = document.createElement("span");
          dateSpan.className = "recent-day-date";
          dateSpan.textContent = formatDateKeyLabel(dayKey);
          if (entry.isDemo) {
            const badge = document.createElement("span");
            badge.className = "demo-inline-badge";
            badge.textContent = "Demo";
            dateSpan.appendChild(badge);
          }

          const countSpan = document.createElement("span");
          countSpan.className = "recent-day-summary";
          countSpan.textContent = entry.actions.length + " of " + getAllActions().length + " habits practiced";

          li.appendChild(dateSpan);
          li.appendChild(countSpan);
          statsRecentDaysEl.appendChild(li);
        });
      }
    }
  }

  function loadDemoActionHistory() {
    const todayKey = getLocalDateKey(new Date());
    const sampleSets = [
      { offset: -1, actions: ["waste-sorting", "transport-active", "energy-lights", "reuse-bottle", "reuse-lunch"] },
      { offset: -2, actions: ["waste-sorting", "waste-packaging", "transport-transit", "reuse-bottle"] },
      { offset: -3, actions: ["transport-active", "energy-lights", "energy-devices", "reuse-bottle", "reuse-digital"] },
      { offset: -4, actions: ["waste-sorting", "transport-active", "reuse-bottle"] },
      { offset: -5, actions: ["waste-packaging", "transport-carpool", "energy-devices", "reuse-lunch"] },
      { offset: -6, actions: ["waste-sorting", "transport-active", "energy-lights", "reuse-bottle", "reuse-lunch", "reuse-digital"] },
      { offset: -8, actions: ["transport-transit", "energy-lights", "reuse-bottle"] },
      { offset: -9, actions: ["waste-sorting", "energy-devices", "reuse-bottle", "reuse-digital"] }
    ];

    sampleSets.forEach((sample) => {
      const key = shiftLocalDateKey(todayKey, sample.offset);
      if (!actionLogs.daily[key] || actionLogs.daily[key].isDemo) {
        actionLogs.daily[key] = {
          actions: sample.actions.slice(),
          isDemo: true
        };
      }
    });

    if (!actionLogs.daily[todayKey] && checkedIds.size === 0) {
      const todayDemo = ["waste-sorting", "transport-active", "reuse-bottle", "reuse-digital"];
      todayDemo.forEach((id) => checkedIds.add(id));
      saveChecklistToStorage();
      renderChecklist();
      updateProgressUI("Loaded sample today actions plus 8 past days of demo history.");
      actionLogs.daily[todayKey] = { actions: todayDemo, isDemo: true };
    }

    saveActionLogsToStorage();
    renderEcoStats();
    setStatsStatus("Loaded sample multi-day eco-action history (marked Demo) so you can test streaks and charts.");
  }

  function setupActionStatsControls() {
    if (loadActionDemoBtn) {
      loadActionDemoBtn.addEventListener("click", loadDemoActionHistory);
    }

    if (clearActionHistoryTrigger) {
      clearActionHistoryTrigger.addEventListener("click", function () {
        if (clearActionHistoryConfirm.hidden) {
          showConfirmBox(clearActionHistoryConfirm, clearActionHistoryTrigger, cancelClearActionHistory);
        } else {
          hideConfirmBox(clearActionHistoryConfirm, clearActionHistoryTrigger, false);
        }
      });
    }

    if (cancelClearActionHistory) {
      cancelClearActionHistory.addEventListener("click", function () {
        hideConfirmBox(clearActionHistoryConfirm, clearActionHistoryTrigger, true);
      });
    }

    if (confirmClearActionHistory) {
      confirmClearActionHistory.addEventListener("click", function () {
        actionLogs = { daily: {} };
        clearActionLogsFromStorage();
        if (checkedIds.size > 0) {
          checkedIds.clear();
          clearChecklistFromStorage();
          renderChecklist();
          updateProgressUI("Checklist and action history cleared from this browser.");
        }
        renderEcoStats();
        hideConfirmBox(clearActionHistoryConfirm, clearActionHistoryTrigger, false);
        setStatsStatus("All saved eco-action history and statistics cleared from this browser.");
        if (statsStatusEl) statsStatusEl.focus();
      });
    }
  }

  /* ------------------------------------------------------------------------
     Challenges & History Management
     ------------------------------------------------------------------------ */
  function joinChallenge(challengeId) {
    const challenge = getChallengeById(challengeId);
    if (!challenge || challengeState.active[challengeId]) {
      return;
    }

    challengeState.active[challengeId] = {
      joinedAt: new Date().toISOString(),
      isDemo: false
    };
    saveChallengesToStorage();
    renderChallenges();
    renderHistoryPanel();

    updateChallengeStatus(
      storageAvailable
        ? 'Joined "' + challenge.title + '"! Check My Challenge History below or share your start card.'
        : 'Joined "' + challenge.title + '" for this session.'
    );
  }

  function leaveChallenge(challengeId) {
    const challenge = getChallengeById(challengeId);
    if (!challenge || !challengeState.active[challengeId]) {
      return;
    }

    delete challengeState.active[challengeId];
    saveChallengesToStorage();
    renderChallenges();
    renderHistoryPanel();

    updateChallengeStatus('Left "' + challenge.title + '". Any previously earned stamps are still saved.');
  }

  function completeChallenge(challengeId) {
    const challenge = getChallengeById(challengeId);
    if (!challenge || !challengeState.active[challengeId]) {
      return;
    }

    const existingCount = getCompletionsForChallenge(challengeId).length;
    const completedAt = new Date().toISOString();
    const newEntry = {
      entryId: challengeId + "-" + Date.now(),
      challengeId: challengeId,
      status: "completed",
      completedAt: completedAt,
      round: existingCount + 1,
      isDemo: false
    };

    delete challengeState.active[challengeId];
    challengeState.history.unshift(newEntry);
    saveChallengesToStorage();
    renderChallenges();
    renderHistoryPanel();
    renderEcoStats();

    updateChallengeStatus(
      'Completed "' + challenge.title + '"! Earned the ' + challenge.stampTitle + " stamp."
    );

    openShareModal({
      challengeId: challengeId,
      status: "completed",
      dateIso: completedAt,
      round: newEntry.round
    });
  }

  function renderChallenges() {
    if (!challengesGrid) {
      return;
    }

    challengesGrid.innerHTML = "";

    getAllChallenges().forEach((challenge) => {
      const activeInfo = challengeState.active[challenge.id] || null;
      const completions = getCompletionsForChallenge(challenge.id);
      const completedCount = completions.length;

      const card = document.createElement("article");
      card.className = "challenge-card" + (activeInfo ? " is-active" : "");

      // Meta row
      const meta = document.createElement("div");
      meta.className = "challenge-meta";

      const durationBadge = document.createElement("span");
      durationBadge.className = "duration-badge";
      durationBadge.textContent = challenge.duration;

      const categoryPill = document.createElement("span");
      categoryPill.className = "category-pill";
      categoryPill.textContent = challenge.category;

      meta.appendChild(durationBadge);
      if (challenge.isCustom) {
        const customTag = document.createElement("span");
        customTag.className = "custom-challenge-tag";
        customTag.textContent = "Custom";
        meta.appendChild(customTag);
      }
      meta.appendChild(categoryPill);
      card.appendChild(meta);

      // Title & description
      const title = document.createElement("h3");
      title.textContent = challenge.title;
      card.appendChild(title);

      const desc = document.createElement("p");
      desc.className = "challenge-desc";
      desc.textContent = challenge.description;
      card.appendChild(desc);

      // Stamp reward preview pill
      const stampPill = document.createElement("span");
      stampPill.className = "stamp-reward-pill " + challenge.accentClass;
      stampPill.textContent = "Stamp · " + challenge.stampTitle;
      card.appendChild(stampPill);

      // Personal participation banner
      if (activeInfo) {
        const stateText = document.createElement("p");
        stateText.className = "challenge-personal-state is-joined";
        stateText.textContent =
          "Participating since " +
          formatDisplayDate(activeInfo.joinedAt) +
          (completedCount > 0 ? " • Completed " + completedCount + "x before" : "");
        card.appendChild(stateText);
      } else if (completedCount > 0) {
        const stateText = document.createElement("p");
        stateText.className = "challenge-personal-state is-earned";
        stateText.textContent =
          "Completed " +
          completedCount +
          (completedCount === 1 ? " time" : " times") +
          " • Latest: " +
          formatDisplayDate(completions[0].completedAt);
        card.appendChild(stateText);
      }

      // Buttons
      const actionsRow = document.createElement("div");
      actionsRow.className = "challenge-actions";

      if (activeInfo) {
        const completeBtn = document.createElement("button");
        completeBtn.type = "button";
        completeBtn.className = "btn btn-primary btn-sm";
        completeBtn.textContent = "Mark Completed";
        completeBtn.addEventListener("click", function () {
          completeChallenge(challenge.id);
        });

        const shareStartBtn = document.createElement("button");
        shareStartBtn.type = "button";
        shareStartBtn.className = "btn btn-secondary btn-sm";
        shareStartBtn.textContent = "Get Stamp Card";
        shareStartBtn.addEventListener("click", function () {
          openShareModal({
            challengeId: challenge.id,
            status: "active",
            dateIso: activeInfo.joinedAt,
            round: completedCount + 1
          });
        });

        const leaveBtn = document.createElement("button");
        leaveBtn.type = "button";
        leaveBtn.className = "btn btn-ghost btn-sm";
        leaveBtn.textContent = "Leave";
        leaveBtn.addEventListener("click", function () {
          leaveChallenge(challenge.id);
        });

        actionsRow.appendChild(completeBtn);
        actionsRow.appendChild(shareStartBtn);
        actionsRow.appendChild(leaveBtn);
      } else {
        const joinBtn = document.createElement("button");
        joinBtn.type = "button";
        joinBtn.className = "btn btn-primary btn-sm";
        joinBtn.textContent = completedCount > 0 ? "Join Again" : "Join Challenge";
        joinBtn.addEventListener("click", function () {
          joinChallenge(challenge.id);
        });
        actionsRow.appendChild(joinBtn);

        if (completedCount > 0) {
          const shareLatestBtn = document.createElement("button");
          shareLatestBtn.type = "button";
          shareLatestBtn.className = "btn btn-secondary btn-sm";
          shareLatestBtn.textContent = "Share Stamp";
          shareLatestBtn.addEventListener("click", function () {
            openShareModal({
              challengeId: challenge.id,
              status: "completed",
              dateIso: completions[0].completedAt,
              round: completions[0].round || completedCount
            });
          });
          actionsRow.appendChild(shareLatestBtn);
        }
      }

      card.appendChild(actionsRow);

      // Footer area: local custom challenge controls only
      if (challenge.isCustom) {
        const meter = document.createElement("div");
        meter.className = "challenge-meter";

        const customNote = document.createElement("p");
        customNote.className = "control-note";
        customNote.textContent = "Personal custom challenge • Saved locally in this browser";
        meter.appendChild(customNote);

        const customActions = document.createElement("div");
        customActions.className = "custom-card-actions";

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "btn btn-ghost btn-sm";
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", function () {
          openCustomChallengeForm(challenge);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "btn btn-outline-danger btn-sm";
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click", function () {
          deleteCustomChallenge(challenge.id);
        });

        customActions.appendChild(editBtn);
        customActions.appendChild(deleteBtn);
        meter.appendChild(customActions);
        card.appendChild(meter);
      }

      challengesGrid.appendChild(card);
    });
  }

  function renderHistoryPanel() {
    const activeIds = Object.keys(challengeState.active);
    const historyEntries = challengeState.history;
    const uniqueTriedIds = new Set([...activeIds, ...historyEntries.map((item) => item.challengeId)]);

    if (activeCountEl) activeCountEl.textContent = String(activeIds.length);
    if (stampsCountEl) stampsCountEl.textContent = String(historyEntries.length);
    if (triedCountEl) triedCountEl.textContent = String(uniqueTriedIds.size);

    const hasAnything = activeIds.length > 0 || historyEntries.length > 0;
    if (clearHistoryTrigger) {
      clearHistoryTrigger.disabled = !hasAnything;
      if (!hasAnything) {
        hideConfirmBox(clearHistoryConfirm, clearHistoryTrigger, false);
      }
    }

    // Active Challenges list
    if (activeChallengesSection && activeChallengesList) {
      activeChallengesList.innerHTML = "";
      if (activeIds.length === 0) {
        activeChallengesSection.hidden = true;
      } else {
        activeChallengesSection.hidden = false;
        activeIds.forEach((id) => {
          const challenge = getChallengeById(id);
          const info = challengeState.active[id];
          if (!challenge || !info) return;

          const row = document.createElement("li");
          row.className = "active-row";

          const textWrap = document.createElement("div");
          textWrap.className = "active-row-info";
          const nameEl = document.createElement("strong");
          nameEl.textContent = challenge.title;
          if (info.isDemo) {
            const demoBadge = document.createElement("span");
            demoBadge.className = "demo-inline-badge";
            demoBadge.textContent = "Demo";
            nameEl.appendChild(demoBadge);
          }
          const dateEl = document.createElement("span");
          dateEl.textContent = "Started " + formatDisplayDate(info.joinedAt) + " • " + challenge.duration;
          textWrap.appendChild(nameEl);
          textWrap.appendChild(dateEl);

          const btnWrap = document.createElement("div");
          btnWrap.className = "active-row-actions";

          const finishBtn = document.createElement("button");
          finishBtn.type = "button";
          finishBtn.className = "btn btn-primary btn-sm";
          finishBtn.textContent = "Mark Completed";
          finishBtn.addEventListener("click", function () {
            completeChallenge(challenge.id);
          });

          const shareBtn = document.createElement("button");
          shareBtn.type = "button";
          shareBtn.className = "btn btn-secondary btn-sm";
          shareBtn.textContent = "Share Start Card";
          shareBtn.addEventListener("click", function () {
            openShareModal({
              challengeId: challenge.id,
              status: "active",
              dateIso: info.joinedAt,
              round: getCompletionsForChallenge(challenge.id).length + 1
            });
          });

          btnWrap.appendChild(finishBtn);
          btnWrap.appendChild(shareBtn);
          row.appendChild(textWrap);
          row.appendChild(btnWrap);
          activeChallengesList.appendChild(row);
        });
      }
    }

    // Earned Stamps Grid
    if (historyEmptyState && historyStampsGrid) {
      historyStampsGrid.innerHTML = "";
      if (historyEntries.length === 0) {
        historyEmptyState.hidden = false;
      } else {
        historyEmptyState.hidden = true;
        historyEntries.forEach((entry) => {
          const challenge = getChallengeById(entry.challengeId);
          if (!challenge) return;

          const card = document.createElement("article");
          card.className = "stamp-history-card";

          const seal = document.createElement("div");
          seal.className = "stamp-seal " + challenge.accentClass;
          seal.setAttribute("aria-hidden", "true");

          const sealStatus = document.createElement("span");
          sealStatus.className = "stamp-seal-status";
          sealStatus.textContent = "Completed";

          const sealName = document.createElement("span");
          sealName.className = "stamp-seal-name";
          sealName.textContent = challenge.stampLines.join(" ");

          const sealDate = document.createElement("span");
          sealDate.className = "stamp-seal-date";
          sealDate.textContent = formatStampDate(entry.completedAt);

          seal.appendChild(sealStatus);
          seal.appendChild(sealName);
          seal.appendChild(sealDate);

          const cardTitle = document.createElement("h5");
          cardTitle.className = "stamp-card-title";
          cardTitle.textContent = challenge.title;

          const cardMeta = document.createElement("p");
          cardMeta.className = "stamp-card-meta";
          cardMeta.textContent =
            formatDisplayDate(entry.completedAt) +
            (entry.round ? " • Stamp #" + entry.round : "");
          if (entry.isDemo) {
            const demoBadge = document.createElement("span");
            demoBadge.className = "demo-inline-badge";
            demoBadge.textContent = "Demo";
            cardMeta.appendChild(demoBadge);
          }

          const cardBtn = document.createElement("button");
          cardBtn.type = "button";
          cardBtn.className = "btn btn-secondary btn-sm";
          cardBtn.textContent = "Get Stamp / Photo Card";
          cardBtn.addEventListener("click", function () {
            openShareModal({
              challengeId: challenge.id,
              status: "completed",
              dateIso: entry.completedAt,
              round: entry.round || 1
            });
          });

          card.appendChild(seal);
          card.appendChild(cardTitle);
          card.appendChild(cardMeta);
          card.appendChild(cardBtn);
          historyStampsGrid.appendChild(card);
        });
      }
    }
  }

  function loadDemoStamps() {
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    // Remove previous demo records so repeated clicks stay clean without deleting real user records
    Object.keys(challengeState.active).forEach((id) => {
      if (challengeState.active[id] && challengeState.active[id].isDemo) {
        delete challengeState.active[id];
      }
    });
    challengeState.history = challengeState.history.filter((entry) => !entry.isDemo);

    const sampleActiveIds = ["lights-off-week", "plant-lunch-day"];
    sampleActiveIds.forEach((id, idx) => {
      if (!challengeState.active[id]) {
        challengeState.active[id] = {
          joinedAt: new Date(now - (idx + 1) * dayMs).toISOString(),
          isDemo: true
        };
      }
    });

    const sampleCompleted = [
      { id: "refill-sprint", daysAgo: 2 },
      { id: "car-free-week", daysAgo: 5 },
      { id: "zero-cutlery-lunch", daysAgo: 9 }
    ];

    sampleCompleted.forEach((sample, idx) => {
      const existingCount = getCompletionsForChallenge(sample.id).length;
      challengeState.history.push({
        entryId: "demo-" + sample.id + "-" + now + "-" + idx,
        challengeId: sample.id,
        status: "completed",
        completedAt: new Date(now - sample.daysAgo * dayMs).toISOString(),
        round: existingCount + 1,
        isDemo: true
      });
    });

    challengeState.history.sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));

    saveChallengesToStorage();
    renderChallenges();
    renderHistoryPanel();
    renderEcoStats();
    updateChallengeStatus(
      "Loaded sample test challenges and demo stamps! Try marking one complete, clicking Share Stamp, or using Clear history."
    );
  }

  function setupHistoryControls() {
    if (loadDemoBtn) {
      loadDemoBtn.addEventListener("click", loadDemoStamps);
    }
    if (historyNameInput) {
      historyNameInput.value = challengeState.displayName;
      historyNameInput.addEventListener("input", function () {
        challengeState.displayName = historyNameInput.value.trim().slice(0, 32);
        if (shareNameInput && shareNameInput.value !== historyNameInput.value) {
          shareNameInput.value = historyNameInput.value;
        }
        saveChallengesToStorage();
        if (!shareModalBackdrop.hidden) {
          drawShareCard();
        }
      });
    }

    if (clearHistoryTrigger) {
      clearHistoryTrigger.addEventListener("click", function () {
        if (clearHistoryConfirm.hidden) {
          showConfirmBox(clearHistoryConfirm, clearHistoryTrigger, cancelClearHistory);
        } else {
          hideConfirmBox(clearHistoryConfirm, clearHistoryTrigger, false);
        }
      });
    }

    if (cancelClearHistory) {
      cancelClearHistory.addEventListener("click", function () {
        hideConfirmBox(clearHistoryConfirm, clearHistoryTrigger, true);
      });
    }

    if (confirmClearHistory) {
      confirmClearHistory.addEventListener("click", function () {
        challengeState.active = {};
        challengeState.history = [];
        clearChallengesFromStorage();
        // Keep displayName if user typed one
        if (challengeState.displayName) {
          saveChallengesToStorage();
        }
        renderChallenges();
        renderHistoryPanel();
        renderEcoStats();
        hideConfirmBox(clearHistoryConfirm, clearHistoryTrigger, false);
        updateChallengeStatus("Challenge history and active participations cleared from this browser.");
        if (challengeStatusEl) challengeStatusEl.focus();
      });
    }
  }

  /* ------------------------------------------------------------------------
     Dynamic Custom Challenge Creator (Local Browser-Only CRUD)
     ------------------------------------------------------------------------ */
  function openCustomChallengeForm(challengeToEdit) {
    if (!customChallengeFormBox || !toggleCustomChallengeBtn) return;

    if (customFormError) {
      customFormError.hidden = true;
      customFormError.textContent = "";
    }

    if (challengeToEdit) {
      editingCustomChallengeId = challengeToEdit.id;
      if (customFormHeading) customFormHeading.textContent = "Edit Custom Challenge";
      if (saveCustomChallengeBtn) saveCustomChallengeBtn.textContent = "Update Challenge";
      if (customChTitle) customChTitle.value = challengeToEdit.title;
      if (customChDuration) customChDuration.value = challengeToEdit.duration;
      if (customChCategory) customChCategory.value = challengeToEdit.category;
      if (customChTheme) customChTheme.value = challengeToEdit.themeKey || "forest";
      if (customChIcon) customChIcon.value = challengeToEdit.iconType || "leaf";
      if (customChStamp) customChStamp.value = challengeToEdit.stampTitle || "";
      if (customChDescription) customChDescription.value = challengeToEdit.description;
    } else {
      editingCustomChallengeId = null;
      if (customFormHeading) customFormHeading.textContent = "Create a Custom Campus Challenge";
      if (saveCustomChallengeBtn) saveCustomChallengeBtn.textContent = "Save Challenge";
      if (customChallengeForm) customChallengeForm.reset();
    }

    customChallengeFormBox.hidden = false;
    toggleCustomChallengeBtn.setAttribute("aria-expanded", "true");
    if (customChTitle) customChTitle.focus();
  }

  function closeCustomChallengeForm(returnFocus) {
    if (!customChallengeFormBox || !toggleCustomChallengeBtn) return;
    customChallengeFormBox.hidden = true;
    toggleCustomChallengeBtn.setAttribute("aria-expanded", "false");
    editingCustomChallengeId = null;
    if (customFormError) {
      customFormError.hidden = true;
      customFormError.textContent = "";
    }
    if (returnFocus) {
      toggleCustomChallengeBtn.focus();
    }
  }

  function deleteCustomChallenge(challengeId) {
    const target = customChallenges.find((ch) => ch.id === challengeId);
    if (!target) return;

    customChallenges = customChallenges.filter((ch) => ch.id !== challengeId);
    if (challengeState.active[challengeId]) {
      delete challengeState.active[challengeId];
    }
    challengeState.history = challengeState.history.filter((entry) => entry.challengeId !== challengeId);

    saveCustomChallengesToStorage();
    saveChallengesToStorage();

    if (editingCustomChallengeId === challengeId) {
      closeCustomChallengeForm(false);
    }

    renderChallenges();
    renderHistoryPanel();
    renderEcoStats();
    updateChallengeStatus('Deleted custom challenge "' + target.title + '".');
    if (challengeStatusEl) challengeStatusEl.focus();
  }

  function setupCustomChallengeControls() {
    if (toggleCustomChallengeBtn) {
      toggleCustomChallengeBtn.addEventListener("click", function () {
        if (customChallengeFormBox && customChallengeFormBox.hidden) {
          openCustomChallengeForm(null);
        } else {
          closeCustomChallengeForm(false);
        }
      });
    }

    if (cancelCustomChallengeBtn) {
      cancelCustomChallengeBtn.addEventListener("click", function () {
        closeCustomChallengeForm(true);
      });
    }

    if (customChallengeForm) {
      customChallengeForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const title = customChTitle ? customChTitle.value.trim().slice(0, 60) : "";
        const duration = customChDuration && customChDuration.value.trim()
          ? customChDuration.value.trim().slice(0, 24)
          : "7 Days";
        const category = customChCategory ? customChCategory.value : "Reusable Items";
        const themeKey = customChTheme && STAMP_THEMES[customChTheme.value] ? customChTheme.value : "forest";
        const theme = STAMP_THEMES[themeKey];
        const iconType = customChIcon && VALID_ICON_TYPES.has(customChIcon.value) ? customChIcon.value : "leaf";
        const description = customChDescription ? customChDescription.value.trim().slice(0, 160) : "";
        const rawStamp = customChStamp ? customChStamp.value.trim().slice(0, 22) : "";
        const stampTitle = rawStamp || "Custom Eco";

        if (!title || !description) {
          if (customFormError) {
            customFormError.textContent = "Please enter both a challenge title and a short goal description.";
            customFormError.hidden = false;
          }
          if (!title && customChTitle) customChTitle.focus();
          else if (customChDescription) customChDescription.focus();
          return;
        }

        if (editingCustomChallengeId) {
          const existing = customChallenges.find((ch) => ch.id === editingCustomChallengeId);
          if (existing) {
            existing.title = title;
            existing.duration = duration;
            existing.category = category;
            existing.description = description;
            existing.stampTitle = stampTitle;
            existing.stampLines = buildStampLines(stampTitle, title);
            existing.iconType = iconType;
            existing.themeKey = themeKey;
            existing.accentClass = theme.accentClass;
            existing.colorCream = theme.colorCream;
            existing.colorDark = theme.colorDark;
          }
          saveCustomChallengesToStorage();
          renderChallenges();
          renderHistoryPanel();
          closeCustomChallengeForm(true);
          updateChallengeStatus('Updated custom challenge "' + title + '".');
        } else {
          const newChallenge = {
            id: "custom-" + Date.now(),
            title: title,
            category: category,
            duration: duration,
            description: description,
            stampTitle: stampTitle,
            stampLines: buildStampLines(stampTitle, title),
            iconType: iconType,
            themeKey: themeKey,
            accentClass: theme.accentClass,
            colorCream: theme.colorCream,
            colorDark: theme.colorDark,
            createdAt: new Date().toISOString(),
            isCustom: true
          };
          customChallenges.unshift(newChallenge);
          saveCustomChallengesToStorage();
          renderChallenges();
          renderHistoryPanel();
          closeCustomChallengeForm(true);
          updateChallengeStatus('Created custom challenge "' + title + '"! Click Join Challenge on its card to start.');
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     Strava-Style Canvas Share Card Generator
     ------------------------------------------------------------------------ */
  function drawRoundedRect(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
  }

  function wrapCanvasText(ctx, text, maxWidth) {
    const words = String(text || "").trim().split(/\s+/);
    const lines = [];
    let currentLine = "";

    words.forEach((word) => {
      if (!word) return;
      const testLine = currentLine ? currentLine + " " + word : word;
      if (ctx.measureText(testLine).width <= maxWidth) {
        currentLine = testLine;
      } else {
        if (currentLine) {
          lines.push(currentLine);
        }
        currentLine = word;
      }
    });

    if (currentLine) {
      lines.push(currentLine);
    }
    return lines;
  }

  function drawStampIcon(ctx, type, cx, cy, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (type === "bottle") {
      // Reusable water bottle outline
      drawRoundedRect(ctx, cx - 18, cy - 22, 36, 54, 8);
      ctx.stroke();
      ctx.fillRect(cx - 10, cy - 32, 20, 10);
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy + 4);
      ctx.lineTo(cx + 10, cy + 4);
      ctx.stroke();
    } else if (type === "route") {
      // Winding path & start/end markers
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy + 20);
      ctx.bezierCurveTo(cx - 24, cy - 2, cx + 24, cy + 12, cx + 24, cy - 16);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx - 24, cy + 20, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + 24, cy - 16, 7, 0, Math.PI * 2);
      ctx.stroke();
    } else if (type === "bolt") {
      // Minimal lightning bolt for energy saving
      ctx.beginPath();
      ctx.moveTo(cx + 4, cy - 28);
      ctx.lineTo(cx - 18, cy + 4);
      ctx.lineTo(cx - 2, cy + 4);
      ctx.lineTo(cx - 8, cy + 28);
      ctx.lineTo(cx + 18, cy - 4);
      ctx.lineTo(cx + 2, cy - 4);
      ctx.closePath();
      ctx.stroke();
    } else if (type === "utensils") {
      // Minimal fork and spoon silhouette
      ctx.beginPath();
      ctx.moveTo(cx - 14, cy - 26);
      ctx.lineTo(cx - 14, cy + 26);
      ctx.moveTo(cx - 22, cy - 26);
      ctx.lineTo(cx - 22, cy - 6);
      ctx.lineTo(cx - 6, cy - 6);
      ctx.lineTo(cx - 6, cy - 26);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(cx + 14, cy - 16, 9, 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + 14, cy - 4);
      ctx.lineTo(cx + 14, cy + 26);
      ctx.stroke();
    } else if (type === "sprout") {
      // Minimal two-leaf sprout
      ctx.beginPath();
      ctx.moveTo(cx, cy + 26);
      ctx.lineTo(cx, cy - 8);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy + 4);
      ctx.quadraticCurveTo(cx - 26, cy + 2, cx - 24, cy - 20);
      ctx.quadraticCurveTo(cx - 2, cy - 20, cx, cy + 4);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy - 4);
      ctx.quadraticCurveTo(cx + 26, cy - 6, cx + 24, cy - 26);
      ctx.quadraticCurveTo(cx + 2, cy - 26, cx, cy - 4);
      ctx.stroke();
    } else {
      // Minimal leaf shape
      ctx.beginPath();
      ctx.moveTo(cx - 22, cy + 24);
      ctx.quadraticCurveTo(cx - 26, cy - 22, cx + 24, cy - 26);
      ctx.quadraticCurveTo(cx + 24, cy + 22, cx - 22, cy + 24);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 22, cy + 24);
      ctx.lineTo(cx + 12, cy - 10);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawChallengeStamp(ctx, challenge, options) {
    const { cx, cy, outerR, color, bgFill, statusLabel, dateLabel } = options;

    ctx.save();
    ctx.translate(cx, cy);

    // Crisp flat stamp disc
    ctx.beginPath();
    ctx.arc(0, 0, outerR, 0, Math.PI * 2);
    ctx.fillStyle = bgFill;
    ctx.fill();

    // Outer architectural hairline ring
    ctx.lineWidth = 4;
    ctx.strokeStyle = color;
    ctx.stroke();

    // Inner dashed ring
    ctx.beginPath();
    ctx.arc(0, 0, outerR - 14, 0, Math.PI * 2);
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);

    // Status text
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '600 19px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.fillText(statusLabel, 0, -outerR + 52);

    // Center icon
    drawStampIcon(ctx, challenge.iconType, 0, -24, color);

    // Stamp bold title
    ctx.font = '800 32px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(challenge.stampLines[0] || "", 0, 34);
    ctx.fillText(challenge.stampLines[1] || "", 0, 68);

    // Date line
    ctx.font = '600 18px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.fillText(dateLabel, 0, outerR - 46);

    ctx.restore();
  }

  function drawShareCard() {
    if (!shareCardCanvas) return;
    const challenge = getChallengeById(shareContext.challengeId);
    if (!challenge) return;

    const ctx = shareCardCanvas.getContext("2d");
    const W = shareCardCanvas.width;
    const H = shareCardCanvas.height;
    const hasPhoto = Boolean(shareContext.uploadedImage);
    const isLight = !hasPhoto && shareContext.theme === "cream";

    ctx.clearRect(0, 0, W, H);

    // 1. Background (Architectural solid + hairline structure, no cheap gradients)
    if (hasPhoto) {
      const img = shareContext.uploadedImage;
      const canvasRatio = W / H;
      const imgRatio = img.naturalWidth / img.naturalHeight;
      let sx = 0;
      let sy = 0;
      let sw = img.naturalWidth;
      let sh = img.naturalHeight;

      if (imgRatio > canvasRatio) {
        sw = img.naturalHeight * canvasRatio;
        sx = (img.naturalWidth - sw) / 2;
      } else {
        sh = img.naturalWidth / canvasRatio;
        sy = (img.naturalHeight - sh) / 2;
      }

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, H);

      // Clean readability scrims over user photo
      const topScrim = ctx.createLinearGradient(0, 0, 0, 260);
      topScrim.addColorStop(0, "rgba(17, 22, 20, 0.72)");
      topScrim.addColorStop(1, "rgba(17, 22, 20, 0)");
      ctx.fillStyle = topScrim;
      ctx.fillRect(0, 0, W, 260);

      const bottomScrim = ctx.createLinearGradient(0, 520, 0, H);
      bottomScrim.addColorStop(0, "rgba(17, 22, 20, 0)");
      bottomScrim.addColorStop(0.5, "rgba(17, 22, 20, 0.76)");
      bottomScrim.addColorStop(1, "rgba(17, 22, 20, 0.94)");
      ctx.fillStyle = bottomScrim;
      ctx.fillRect(0, 520, W, H - 520);
    } else if (isLight) {
      ctx.fillStyle = "#F7F7F5";
      ctx.fillRect(0, 0, W, H);

      // Subtle architectural cross-hairlines
      ctx.strokeStyle = "rgba(20, 23, 21, 0.06)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 200);
      ctx.lineTo(W, 200);
      ctx.moveTo(0, 680);
      ctx.lineTo(W, 680);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#111614";
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = "rgba(247, 247, 245, 0.08)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 200);
      ctx.lineTo(W, 200);
      ctx.moveTo(0, 680);
      ctx.lineTo(W, 680);
      ctx.stroke();
    }

    // Colors by theme (no pure #FFFFFF or #000000)
    const primaryText = isLight ? "#141715" : "#F4F5F2";
    const secondaryText = isLight ? "#4D534F" : "#A3ACA7";
    const accentColor = isLight ? challenge.colorCream : challenge.colorDark;
    const hairlineColor = isLight ? "rgba(20, 23, 21, 0.14)" : "rgba(244, 245, 242, 0.16)";

    // Crisp outer hairline frame
    drawRoundedRect(ctx, 44, 44, W - 88, H - 88, 20);
    ctx.lineWidth = 2;
    ctx.strokeStyle = hairlineColor;
    ctx.stroke();

    // 2. Top Brand Row
    const padX = 84;
    const brandBg = isLight ? "#166549" : "#6EE7B7";
    const brandLeaf = isLight ? "#F7F7F5" : "#111614";
    drawRoundedRect(ctx, padX, 88, 48, 48, 10);
    ctx.fillStyle = brandBg;
    ctx.fill();

    // Minimal leaf mark
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(padX + 14, 122);
    ctx.quadraticCurveTo(padX + 12, 99, padX + 35, 97);
    ctx.quadraticCurveTo(padX + 35, 120, padX + 14, 122);
    ctx.fillStyle = brandLeaf;
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = primaryText;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = '700 32px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText("EcoTrack Campus", padX + 64, 113);

    // UN SDGs Mono Label
    ctx.font = '600 20px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    const sdgText = "SDGs 11 · 12 · 13";
    const pillW = ctx.measureText(sdgText).width + 32;
    drawRoundedRect(ctx, W - padX - pillW, 91, pillW, 42, 8);
    ctx.strokeStyle = hairlineColor;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = secondaryText;
    ctx.textAlign = "center";
    ctx.fillText(sdgText, W - padX - pillW / 2, 113);

    // 3. Architectural Stamp Seal
    const isCompleted = shareContext.status === "completed";
    drawChallengeStamp(ctx, challenge, {
      cx: hasPhoto ? 825 : W / 2,
      cy: hasPhoto ? 335 : 440,
      outerR: hasPhoto ? 148 : 178,
      color: accentColor,
      bgFill: hasPhoto
        ? "rgba(17, 22, 20, 0.82)"
        : isLight
          ? "#FCFCFA"
          : "#161C19",
      statusLabel: isCompleted ? "COMPLETED" : "ACTIVE",
      dateLabel: formatStampDate(shareContext.dateIso)
    });

    // 4. Lower Details Block
    let cursorY = hasPhoto ? 775 : 735;

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = accentColor;
    ctx.font = '600 21px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.fillText(
      (isCompleted ? "CHALLENGE COMPLETED" : "CHALLENGE IN PROGRESS") + " / " + challenge.category.toUpperCase(),
      padX,
      cursorY
    );
    cursorY += 44;

    // Wrapped Challenge Title
    ctx.fillStyle = primaryText;
    ctx.font = '700 54px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    const titleLines = wrapCanvasText(ctx, challenge.title, W - padX * 2).slice(0, 2);
    titleLines.forEach((line) => {
      ctx.fillText(line, padX, cursorY);
      cursorY += 64;
    });

    // Minimal hairline rule
    cursorY += 16;
    ctx.beginPath();
    ctx.moveTo(padX, cursorY);
    ctx.lineTo(padX + 96, cursorY);
    ctx.lineWidth = 4;
    ctx.strokeStyle = accentColor;
    ctx.stroke();
    cursorY += 28;

    // Optional personal note
    const noteText = shareContext.note.trim();
    if (noteText) {
      ctx.fillStyle = secondaryText;
      ctx.font = '400 28px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      const noteLines = wrapCanvasText(ctx, "“" + noteText + "”", W - padX * 2).slice(0, 2);
      noteLines.forEach((line) => {
        ctx.fillText(line, padX, cursorY);
        cursorY += 38;
      });
      cursorY += 14;
    } else {
      cursorY += 20;
    }

    // Divider above Stats
    const statsTopY = Math.max(1045, cursorY + 22);
    ctx.beginPath();
    ctx.moveTo(padX, statsTopY - 22);
    ctx.lineTo(W - padX, statsTopY - 22);
    ctx.lineWidth = 2;
    ctx.strokeStyle = hairlineColor;
    ctx.stroke();

    // 3 Stats Columns
    const colW = (W - padX * 2) / 3;
    const stats = [
      { label: "DURATION", value: challenge.duration },
      { label: isCompleted ? "COMPLETED" : "STARTED", value: formatDisplayDate(shareContext.dateIso) },
      shareContext.includeChecklist
        ? { label: "DAILY HABITS", value: checkedIds.size + " / " + getAllActions().length }
        : { label: isCompleted ? "ROUND" : "STATUS", value: isCompleted ? "#" + shareContext.round : "Active" }
    ];

    stats.forEach((stat, idx) => {
      const colX = padX + idx * colW;
      ctx.fillStyle = secondaryText;
      ctx.font = '600 18px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillText(stat.label, colX, statsTopY);

      ctx.fillStyle = primaryText;
      ctx.font = '700 32px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillText(stat.value, colX, statsTopY + 34, colW - 20);

      if (idx < 2) {
        ctx.beginPath();
        ctx.moveTo(colX + colW - 14, statsTopY);
        ctx.lineTo(colX + colW - 14, statsTopY + 78);
        ctx.lineWidth = 2;
        ctx.strokeStyle = hairlineColor;
        ctx.stroke();
      }
    });

    // Footer Metadata
    const footerY = 1220;
    const cleanName = challengeState.displayName.trim();
    ctx.fillStyle = primaryText;
    ctx.textAlign = "left";
    ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(cleanName ? "Participant: " + cleanName : "Student Sustainability Log", padX, footerY);

    ctx.fillStyle = secondaryText;
    ctx.textAlign = "right";
    ctx.font = '500 18px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.fillText("Self-tracked locally", W - padX, footerY + 2);
  }

  function buildShareCaption() {
    const challenge = getChallengeById(shareContext.challengeId);
    if (!challenge) return "";

    const isCompleted = shareContext.status === "completed";
    const namePrefix = challengeState.displayName.trim() ? challengeState.displayName.trim() + ": " : "";
    const parts = [
      namePrefix +
        (isCompleted
          ? "I completed the " + challenge.title + " (" + challenge.duration + ") on EcoTrack Campus and earned the " + challenge.stampTitle + " stamp!"
          : "I just joined the " + challenge.title + " (" + challenge.duration + ") on EcoTrack Campus! Want to try it too?")
    ];

    if (shareContext.includeChecklist) {
      parts.push("Daily checklist progress: " + checkedIds.size + "/" + getAllActions().length + " actions.");
    }
    if (shareContext.note.trim()) {
      parts.push('"' + shareContext.note.trim() + '"');
    }
    parts.push("(Self-tracked student habit project • UN SDGs 11, 12 & 13)");
    return parts.join(" ");
  }

  function setShareStatus(message) {
    if (shareStatusEl) {
      shareStatusEl.textContent = message;
    }
  }

  function openShareModal(opts) {
    if (!shareModalBackdrop) return;
    const challenge = getChallengeById(opts.challengeId);
    if (!challenge) return;

    lastFocusedElement = document.activeElement;

    shareContext.challengeId = opts.challengeId;
    shareContext.status = opts.status || "completed";
    shareContext.dateIso = opts.dateIso || new Date().toISOString();
    shareContext.round = opts.round || 1;
    shareContext.note = "";
    shareContext.includeChecklist = true;

    if (shareModalTitle) {
      shareModalTitle.textContent =
        shareContext.status === "completed"
          ? challenge.stampTitle + " Stamp Card"
          : "Share Your Start Card";
    }
    if (shareNameInput) shareNameInput.value = challengeState.displayName;
    if (shareNoteInput) shareNoteInput.value = "";
    if (shareIncludeChecklist) shareIncludeChecklist.checked = true;

    // Show native share only when browser likely supports file sharing
    if (nativeShareBtn) {
      const canNativeShare = typeof navigator.share === "function" && typeof navigator.canShare === "function";
      nativeShareBtn.hidden = !canNativeShare;
    }

    drawShareCard();
    setShareStatus("Customize your card above, then download the PNG or copy the caption to share with friends.");

    shareModalBackdrop.hidden = false;
    document.body.classList.add("modal-open");
    if (closeShareModalBtn) {
      closeShareModalBtn.focus();
    }
  }

  function closeShareModal() {
    if (!shareModalBackdrop || shareModalBackdrop.hidden) return;
    shareModalBackdrop.hidden = true;
    document.body.classList.remove("modal-open");

    if (lastFocusedElement && document.contains(lastFocusedElement) && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function downloadShareCardPng() {
    const challenge = getChallengeById(shareContext.challengeId);
    if (!shareCardCanvas || !challenge) return;
    const filename = "ecotrack-" + challenge.id + "-" + shareContext.status + ".png";

    try {
      if (shareCardCanvas.toBlob) {
        shareCardCanvas.toBlob(function (blob) {
          if (!blob) {
            setShareStatus("Could not generate PNG file. Try right-clicking or long-pressing the preview image to save.");
            return;
          }
          const url = URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.setTimeout(function () {
            URL.revokeObjectURL(url);
          }, 1500);
          setShareStatus("Downloaded " + filename + "! Share it with classmates or post it to your group chat.");
        }, "image/png");
      } else {
        const dataUrl = shareCardCanvas.toDataURL("image/png");
        const link = document.createElement("a");
        link.href = dataUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setShareStatus("Downloaded " + filename + "!");
      }
    } catch (error) {
      setShareStatus("Export was blocked by the browser. Try removing the photo or right-clicking the preview image to save.");
    }
  }

  function triggerNativeShare() {
    const challenge = getChallengeById(shareContext.challengeId);
    if (!shareCardCanvas || !challenge || typeof navigator.share !== "function") return;
    const filename = "ecotrack-" + challenge.id + ".png";

    try {
      shareCardCanvas.toBlob(function (blob) {
        if (!blob) return;
        const file = new File([blob], filename, { type: "image/png" });
        const payload = { files: [file], text: buildShareCaption() };

        if (navigator.canShare && navigator.canShare(payload)) {
          navigator.share(payload).catch(function () {
            setShareStatus("Share canceled. You can still download the PNG photo or copy the text.");
          });
        } else {
          setShareStatus("Direct image sharing is not supported in this browser. Click Download PNG Photo instead.");
        }
      }, "image/png");
    } catch (error) {
      setShareStatus("Direct image sharing is not supported here. Click Download PNG Photo instead.");
    }
  }

  function copyShareText() {
    const text = buildShareCaption();
    if (!text) return;

    function fallbackCopy() {
      const temp = document.createElement("textarea");
      temp.value = text;
      temp.setAttribute("readonly", "");
      temp.style.position = "fixed";
      temp.style.top = "-9999px";
      document.body.appendChild(temp);
      temp.select();
      try {
        const ok = document.execCommand("copy");
        setShareStatus(
          ok
            ? "Share caption copied! Paste it into LINE, Discord, Instagram, or email."
            : "Copy failed. You can manually select this text: " + text
        );
      } catch (err) {
        setShareStatus("Could not copy automatically. Text: " + text);
      }
      document.body.removeChild(temp);
    }

    if (window.isSecureContext && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () {
          setShareStatus("Share caption copied! Paste it into LINE, Discord, Instagram, or email.");
        },
        fallbackCopy
      );
    } else {
      fallbackCopy();
    }
  }

  function setupShareModal() {
    if (!shareModalBackdrop) return;

    if (closeShareModalBtn) {
      closeShareModalBtn.addEventListener("click", closeShareModal);
    }

    shareModalBackdrop.addEventListener("click", function (event) {
      if (event.target === shareModalBackdrop) {
        closeShareModal();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !shareModalBackdrop.hidden) {
        closeShareModal();
      }
    });

    themeButtons.forEach((btn) => {
      btn.addEventListener("click", function () {
        shareContext.theme = btn.dataset.theme || "forest";
        themeButtons.forEach((item) => {
          const active = item === btn;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-pressed", active ? "true" : "false");
        });
        drawShareCard();
      });
    });

    if (sharePhotoInput) {
      sharePhotoInput.addEventListener("change", function () {
        const file = sharePhotoInput.files && sharePhotoInput.files[0];
        if (!file) return;

        if (!file.type || !file.type.startsWith("image/")) {
          setShareStatus("Please select a valid image file (PNG, JPG, or WebP).");
          sharePhotoInput.value = "";
          return;
        }

        const reader = new FileReader();
        reader.onload = function (loadEvent) {
          const img = new Image();
          img.onload = function () {
            shareContext.uploadedImage = img;
            if (removePhotoBtn) removePhotoBtn.hidden = false;
            drawShareCard();
            setShareStatus("Photo added locally inside your browser! Download PNG to save your card.");
          };
          img.onerror = function () {
            setShareStatus("Could not read that image. Please try another photo.");
          };
          img.src = loadEvent.target.result;
        };
        reader.onerror = function () {
          setShareStatus("Could not open that photo file.");
        };
        reader.readAsDataURL(file);
      });
    }

    if (removePhotoBtn) {
      removePhotoBtn.addEventListener("click", function () {
        shareContext.uploadedImage = null;
        if (sharePhotoInput) sharePhotoInput.value = "";
        removePhotoBtn.hidden = true;
        drawShareCard();
        setShareStatus("Photo removed. Switched back to the graphic stamp theme.");
      });
    }

    if (shareNameInput) {
      shareNameInput.addEventListener("input", function () {
        challengeState.displayName = shareNameInput.value.trim().slice(0, 32);
        if (historyNameInput && historyNameInput.value !== shareNameInput.value) {
          historyNameInput.value = shareNameInput.value;
        }
        saveChallengesToStorage();
        drawShareCard();
      });
    }

    if (shareNoteInput) {
      shareNoteInput.addEventListener("input", function () {
        shareContext.note = shareNoteInput.value.slice(0, 70);
        drawShareCard();
      });
    }

    if (shareIncludeChecklist) {
      shareIncludeChecklist.addEventListener("change", function () {
        shareContext.includeChecklist = shareIncludeChecklist.checked;
        drawShareCard();
      });
    }

    if (downloadCardBtn) {
      downloadCardBtn.addEventListener("click", downloadShareCardPng);
    }

    if (nativeShareBtn) {
      nativeShareBtn.addEventListener("click", triggerNativeShare);
    }

    if (copyCaptionBtn) {
      copyCaptionBtn.addEventListener("click", copyShareText);
    }
  }

  /* ------------------------------------------------------------------------
     Responsive Mobile Navigation & Active Section Highlighting
     ------------------------------------------------------------------------ */
  function closeMobileNav(returnFocus) {
    if (!primaryNav || !navToggleBtn) return;
    primaryNav.classList.remove("is-open");
    navToggleBtn.setAttribute("aria-expanded", "false");
    if (returnFocus) navToggleBtn.focus();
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

    const sections = document.querySelectorAll("main section[id]");
    if ("IntersectionObserver" in window && sections.length > 0) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.getAttribute("id");
              navLinks.forEach((link) => {
                link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
              });
            }
          });
        },
        { rootMargin: "-30% 0px -60% 0px" }
      );

      sections.forEach((section) => observer.observe(section));
    }
  }

  /* ------------------------------------------------------------------------
     Initialize Application
     ------------------------------------------------------------------------ */
  function init() {
    try {
      customActions = loadCustomActionsFromStorage();
      checkedIds = loadChecklistFromStorage();
      customChallenges = loadCustomChallengesFromStorage();
      challengeState = loadChallengesFromStorage();
      actionLogs = loadActionLogsFromStorage();

      // Migrate pre-existing checklist selections into today's action log once if no log history exists yet
      if (checkedIds.size > 0 && Object.keys(actionLogs.daily).length === 0) {
        actionLogs.daily[getLocalDateKey(new Date())] = {
          actions: Array.from(checkedIds),
          isDemo: false
        };
        saveActionLogsToStorage();
      }

      renderChecklist();
      const initialCount = checkedIds.size;
      const totalActions = getAllActions().length;
      updateProgressUI(
        initialCount > 0
          ? "Welcome back! Restored " + initialCount + " of " + totalActions + " saved actions from this browser."
          : "No actions checked yet. Select any habit below to start building your streak."
      );
      renderEcoStats();

      renderChallenges();
      renderHistoryPanel();
      if (challengeState.history.length > 0 || Object.keys(challengeState.active).length > 0) {
        updateChallengeStatus(
          "Welcome back! Restored " +
            Object.keys(challengeState.active).length +
            " active challenge(s) and " +
            challengeState.history.length +
            " earned stamp(s)."
        );
      }

      setupFilters();
      setupResetControls();
      setupCustomTaskControls();
      setupActionStatsControls();
      setupHistoryControls();
      setupCustomChallengeControls();
      setupShareModal();
      setupNavigation();
    } catch (error) {
      updateChallengeStatus("Something went wrong loading saved data: " + (error && error.message ? error.message : String(error)));
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();