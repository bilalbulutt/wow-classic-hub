document.addEventListener("DOMContentLoaded", () => {
  initializeMobileNavigation();
  initializeHome();
  initializeFirstSteps();
  initializeCharacterExplorer();
  initializeLevelingGuide();
  initializeAddonGuide();
  achievements.mount();
  initializeAdventureDashboard();
});

function initializeMobileNavigation() {
  const menuButton = document.querySelector(".nav-toggle");
  const siteNav = document.querySelector(".site-nav");

  if (!menuButton || !siteNav) return;

  const closeMenu = () => {
    menuButton.setAttribute("aria-expanded", "false");
    siteNav.classList.remove("is-open");
  };

  menuButton.addEventListener("click", () => {
    const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isExpanded));
    siteNav.classList.toggle("is-open", !isExpanded);
  });

  document.addEventListener("click", event => {
    if (!siteNav.contains(event.target) && !menuButton.contains(event.target)) closeMenu();
  });

  siteNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && siteNav.classList.contains("is-open")) {
      closeMenu();
      menuButton.focus();
    }
  });
}

// Only IDs validated against characters.json reach the portrait path.
function setHeroArt(element, race, classId = "", label = "") {
  const file = classId ? race + "-" + classId : race;
  element.classList.add("hero-portrait");
  element.style.backgroundImage = `url("img/characters/heroes/${file}.webp")`;
  if (label) {
    element.setAttribute("role", "img");
    element.setAttribute("aria-label", label);
  } else {
    element.setAttribute("aria-hidden", "true");
  }
}

const runeNames = [
  "heart", "paw", "mask", "vial", "bow",
  "frost", "flame", "sun", "moon", "star",
  "chain", "shield", "boot", "claw", "lightning",
  "leaf", "blades", "book", "fist", "trap",
  "skull", "axe", "hammer", "target", "mana",
  "eagle", "helmet", "eye", "serpent", "bear",
  "dagger", "blood", "horn", "armor", "quiver",
  "wand", "orb", "meteor", "wings", "crown",
  "roots", "totem", "wave", "hands", "snowflake",
  "imp", "portal", "wraith", "spark", "feather"
];

function setRune(element, name) {
  const index = runeNames.indexOf(name);
  element.classList.add("rune");
  element.setAttribute("aria-hidden", "true");
  element.style.backgroundPosition = `${(index % 5) * 25}% ${Math.floor(index / 5) * 100 / 9}%`;
}

const treeIcons = {
  Arms: "axe", Fury: "fist", Protection: "shield", Holy: "sun", Retribution: "hammer",
  "Beast Mastery": "paw", Marksmanship: "bow", Survival: "trap",
  Assassination: "vial", Combat: "blades", Subtlety: "mask",
  Discipline: "book", Shadow: "moon", Elemental: "lightning", Enhancement: "fist",
  Restoration: "leaf", Arcane: "star", Fire: "flame", Frost: "frost",
  Affliction: "vial", Demonology: "skull", Destruction: "flame", Balance: "moon", "Feral Combat": "claw"
};

function revealSelection(panel, offset = "translateY(12px)") {
  if (!panel || panel.hidden) return;
  if (appearance.canMove()) {
    panel.animate?.([{ opacity: 0.35, transform: offset }, { opacity: 1, transform: "none" }],
      { duration: 340, easing: "ease-out" });
  }
  const top = panel.getBoundingClientRect().top;
  if (top < -80 || top > window.innerHeight * 0.62) panel.scrollIntoView({ block: "start" });
}

function initializeCharacterExplorer() {
  const explorer = document.querySelector("#character-explorer");
  if (!explorer) return;

  const landscapes = {
    alliance: "img/characters/alliance-landscape.webp",
    horde: "img/characters/horde-landscape.webp"
  };

  const elements = {
    loading: document.querySelector("#character-loading"),
    error: document.querySelector("#character-error"),
    retryButton: document.querySelector("#retry-load"),
    content: document.querySelector("#browser-content"),
    filters: document.querySelector("#character-filters"),
    factionFilter: document.querySelector("#faction-filter"),
    raceFilter: document.querySelector("#race-filter"),
    roleFilter: document.querySelector("#role-filter"),
    resetButton: document.querySelector("#reset-filters"),
    resultCount: document.querySelector("#result-count"),
    breadcrumbs: document.querySelector("#explorer-breadcrumbs"),
    factionChoiceView: document.querySelector("#faction-choice-view"),
    factionChoiceList: document.querySelector("#faction-choice-list"),
    factionDetailView: document.querySelector("#faction-detail-view"),
    factionBanner: document.querySelector(".faction-banner"),
    factionLandscape: document.querySelector("#faction-landscape"),
    factionName: document.querySelector("#faction-detail-name"),
    factionSummary: document.querySelector("#faction-detail-summary"),
    factionRaceCount: document.querySelector("#faction-race-count"),
    raceChoiceList: document.querySelector("#race-choice-list"),
    classStage: document.querySelector("#class-stage"),
    activeRaceName: document.querySelector("#active-race-name"),
    classList: document.querySelector("#class-choice-list"),
    emptyResults: document.querySelector("#empty-results"),
    classDetail: document.querySelector("#class-detail"),
    classArt: document.querySelector("#class-art"),
    portraitCaption: document.querySelector("#portrait-caption"),
    className: document.querySelector("#selected-class-name"),
    classSummary: document.querySelector("#class-summary"),
    raceTags: document.querySelector("#race-tag-list"),
    specializationList: document.querySelector("#specialization-choice-list"),
    specializationFocus: document.querySelector("#specialization-focus"),
    specializationFocusName: document.querySelector("#specialization-focus-name"),
    specializationRoles: document.querySelector("#specialization-roles"),
    specializationDescription: document.querySelector("#specialization-description"),
    specializationNote: document.querySelector("#specialization-note"),
    levelingAdvice: document.querySelector("#leveling-advice-text")
  };

  const state = {
    data: null,
    factionId: "",
    raceId: "",
    classId: "",
    specializationId: "",
    roleId: ""
  };

  let lastKnownHash = window.location.hash;

  const createOption = (value, label) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    return option;
  };

  const getFaction = (factionId) => state.data.factions.find((faction) => faction.id === factionId);
  const getRace = (raceId) => state.data.races.find((race) => race.id === raceId);
  const getClass = (classId) => state.data.classes.find((classData) => classData.id === classId);

  const getSpecialization = (classData, specializationId) =>
    classData?.specializations.find((specialization) => specialization.id === specializationId);

  const roleMatches = (classData) =>
    !state.roleId || classData.specializations.some((specialization) => specialization.roles.includes(state.roleId));

  const getMatchingClasses = (raceId = state.raceId) => {
    return state.data.classes.filter((classData) => {
      const classMatchesFaction = !state.factionId || classData.raceIds.some((classRaceId) => {
        return getRace(classRaceId)?.factionId === state.factionId;
      });
      const classMatchesRace = !raceId || classData.raceIds.includes(raceId);
      return classMatchesFaction && classMatchesRace && roleMatches(classData);
    });
  };

  const createRoleBadge = (roleId) => {
    const role = state.data.roles.find((item) => item.id === roleId);
    if (!role) return document.createElement("span");

    const badge = document.createElement("span");
    badge.classList.add("role-badge", `role-${role.id}`);

    const symbol = document.createElement("span");
    symbol.classList.add("role-symbol");
    symbol.setAttribute("aria-hidden", "true");
    symbol.textContent = role.symbol;

    const name = document.createElement("span");
    name.textContent = role.name;

    badge.append(symbol, name);
    return badge;
  };

  const fillRoleBadges = (container, roleIds) => {
    container.replaceChildren();
    roleIds.forEach((roleId) => container.append(createRoleBadge(roleId)));
  };

  const updateRaceFilter = () => {
    const availableRaces = state.data.races.filter((race) => !state.factionId || race.factionId === state.factionId);
    elements.raceFilter.replaceChildren(createOption("", "Tüm ırklar"));
    availableRaces.forEach((race) => elements.raceFilter.append(createOption(race.id, race.name)));
    elements.raceFilter.disabled = false;
  };

  const populateFilters = () => {
    elements.factionFilter.replaceChildren(createOption("", "Tüm fraksiyonlar"));
    elements.roleFilter.replaceChildren(createOption("", "Tüm roller"));

    state.data.factions.forEach((faction) => {
      elements.factionFilter.append(createOption(faction.id, faction.name));
    });
    state.data.roles.forEach((role) => {
      elements.roleFilter.append(createOption(role.id, role.name));
    });
  };

  const createFactionChoice = (faction) => {
    const button = document.createElement("button");
    button.type = "button";
    button.classList.add("faction-choice", `faction-choice-${faction.id}`);
    button.dataset.selectFaction = faction.id;
    button.setAttribute("aria-pressed", String(state.factionId === faction.id));
    button.setAttribute("aria-label", `${faction.name} fraksiyonunu seç`);

    const image = document.createElement("img");
    image.classList.add("faction-choice-image");
    image.src = landscapes[faction.id];
    image.alt = `${faction.name} için temsili özgün manzara`;
    image.loading = "lazy";

    const copy = document.createElement("span");
    copy.classList.add("faction-choice-copy");

    const label = document.createElement("span");
    label.classList.add("faction-choice-kicker");
    label.textContent = `${faction.raceIds.length} oynanabilir ırk`;

    const title = document.createElement("span");
    title.classList.add("faction-choice-name");
    title.textContent = faction.name;

    const summary = document.createElement("span");
    summary.classList.add("faction-choice-summary");
    summary.textContent = faction.summary;

    const prompt = document.createElement("span");
    prompt.classList.add("faction-choice-prompt");
    prompt.setAttribute("aria-hidden", "true");
    prompt.textContent = "Bu tarafa geç  →";

    const faces = document.createElement("span");
    faces.className = "faction-faces";
    faction.raceIds.forEach(id => {
      const face = document.createElement("span");
      setHeroArt(face, id);
      faces.append(face);
    });
    copy.append(label, title, summary, faces, prompt);
    button.append(image, copy);
    return button;
  };

  const renderFactionChoices = () => {
    elements.factionChoiceList.replaceChildren();
    state.data.factions.forEach((faction) => {
      elements.factionChoiceList.append(createFactionChoice(faction));
    });
  };

  const createRaceChoice = (race) => {
    const button = document.createElement("button");
    button.type = "button";
    button.classList.add("race-choice");
    button.classList.toggle("is-selected", state.raceId === race.id);
    button.dataset.selectRace = race.id;
    button.setAttribute("aria-pressed", String(state.raceId === race.id));

    const portrait = document.createElement("span");
    portrait.classList.add("atlas-portrait", "race-portrait");
    setHeroArt(portrait, race.id);

    const copy = document.createElement("span");
    copy.classList.add("race-choice-copy");

    const name = document.createElement("span");
    name.classList.add("race-choice-name");
    name.textContent = race.name;

    const matchingClassCount = state.data.classes.filter((classData) => {
      return classData.raceIds.includes(race.id) && roleMatches(classData);
    }).length;
    const detail = document.createElement("span");
    detail.classList.add("race-choice-meta");
    detail.textContent = `${matchingClassCount} sınıf`;

    copy.append(name, detail);
    button.append(portrait, copy);
    return button;
  };

  const renderRaceChoices = (faction) => {
    elements.raceChoiceList.replaceChildren();
    state.data.races
      .filter((race) => race.factionId === faction.id)
      .forEach((race) => elements.raceChoiceList.append(createRaceChoice(race)));
  };

  const getClassRoleIds = (classData) => {
    const roleIds = [];
    classData.specializations.forEach((specialization) => {
      specialization.roles.forEach((roleId) => {
        if (!roleIds.includes(roleId)) roleIds.push(roleId);
      });
    });
    return roleIds;
  };

  const createClassChoice = (classData) => {
    const button = document.createElement("button");
    button.type = "button";
    button.classList.add("class-choice");
    button.classList.toggle("is-selected", classData.id === state.classId);
    button.dataset.selectClass = classData.id;
    button.setAttribute("aria-pressed", String(classData.id === state.classId));

    const portrait = document.createElement("span");
    portrait.classList.add("atlas-portrait", "class-choice-portrait");
    setHeroArt(portrait, state.raceId, classData.id);

    const content = document.createElement("span");
    content.classList.add("class-choice-content");

    const name = document.createElement("span");
    name.classList.add("class-choice-name");
    name.textContent = classData.name;

    const roles = document.createElement("span");
    roles.classList.add("class-choice-roles");
    getClassRoleIds(classData).forEach((roleId) => roles.append(createRoleBadge(roleId)));

    const arrow = document.createElement("span");
    arrow.classList.add("class-choice-arrow");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "→";

    content.append(name, roles);
    button.append(portrait, content, arrow);
    return button;
  };

  const renderClassChoices = () => {
    elements.classList.replaceChildren();
    const matchingClasses = getMatchingClasses();

    matchingClasses.forEach((classData) => {
      elements.classList.append(createClassChoice(classData));
    });

    elements.emptyResults.hidden = matchingClasses.length > 0;
    if (state.classId && !matchingClasses.some((classData) => classData.id === state.classId)) {
      state.classId = "";
      state.specializationId = "";
    }
  };

  const renderRaceTags = (classData) => {
    elements.raceTags.replaceChildren();
    classData.raceIds.forEach((raceId) => {
      const race = getRace(raceId);
      if (!race) return;

      const item = document.createElement("li");
      const tag = document.createElement("button");
      tag.type = "button";
      tag.classList.add("race-tag", `race-tag-${race.factionId}`);
      tag.dataset.switchRace = raceId;
      tag.setAttribute("aria-pressed", String(state.raceId === raceId));
      const face = document.createElement("span");
      setHeroArt(face, raceId, classData.id);
      tag.append(face, race.name);
      item.append(tag);
      elements.raceTags.append(item);
    });
  };

  const createSpecializationChoice = (specialization) => {
    const button = document.createElement("button");
    button.type = "button";
    button.classList.add("specialization-choice");
    button.classList.toggle("is-selected", state.specializationId === specialization.id);
    button.dataset.selectSpecialization = specialization.id;
    button.setAttribute("aria-pressed", String(state.specializationId === specialization.id));

    const portrait = document.createElement("span");
    portrait.classList.add("atlas-portrait", "specialization-choice-portrait");
    setRune(portrait, treeIcons[specialization.name] || "star");

    const copy = document.createElement("span");
    copy.classList.add("specialization-choice-copy");

    const name = document.createElement("span");
    name.classList.add("specialization-choice-name");
    name.textContent = specialization.name;

    const roles = document.createElement("span");
    roles.classList.add("role-badge-list");
    specialization.roles.forEach((roleId) => roles.append(createRoleBadge(roleId)));

    copy.append(name, roles);
    button.append(portrait, copy);
    return button;
  };

  const renderSpecializationChoices = (classData) => {
    elements.specializationList.replaceChildren();
    classData.specializations.forEach((specialization) => {
      elements.specializationList.append(createSpecializationChoice(specialization));
    });
  };

  const renderSpecializationFocus = (specialization) => {
    if (!specialization) {
      elements.specializationFocus.hidden = true;
      return;
    }

    elements.specializationFocus.hidden = false;
    elements.specializationFocus.classList.remove("focus-tank", "focus-dps", "focus-healer");
    const primaryRole = specialization.roles[0];
    if (primaryRole) elements.specializationFocus.classList.add(`focus-${primaryRole}`);

    elements.specializationFocusName.textContent = specialization.name;
    elements.specializationDescription.textContent = specialization.description;
    fillRoleBadges(elements.specializationRoles, specialization.roles);

    elements.specializationNote.textContent = specialization.roleNote || "";
    elements.specializationNote.hidden = !specialization.roleNote;
  };

  const renderClassDetail = () => {
    const classData = getClass(state.classId);
    elements.classDetail.hidden = !classData;
    if (!classData) { delete elements.classArt.dataset.aura; return; }

    elements.className.textContent = classData.name;
    elements.classSummary.textContent = classData.summary;
    elements.levelingAdvice.textContent = classData.levelingAdvice;
    const levelingLink = document.querySelector("#class-leveling-link");
    if (levelingLink) {
      const linkHash = new URLSearchParams({ class: classData.id, level: "1" });
      if (state.specializationId) linkHash.set("spec", state.specializationId);
      levelingLink.href = `leveling.html#${linkHash.toString()}`;
    }
    renderRaceTags(classData);
    renderSpecializationChoices(classData);

    const specialization = getSpecialization(classData, state.specializationId);
    const title = `${getRace(state.raceId).name} · ${classData.name}`;
    const art = elements.classArt;
    const previous = art.style.backgroundImage;
    setHeroArt(art, state.raceId, classData.id, title + " portresi");
    if (previous !== art.style.backgroundImage || !art.dataset.aura) {
      showSelectionEffect(art, classData.id, previous);
      art.dataset.aura = classData.id;
    }
    elements.portraitCaption.textContent = specialization ? title + " · " + specialization.name : title;
    renderSpecializationFocus(specialization);
  };

  const createBreadcrumbButton = (label, step) => {
    const button = document.createElement("button");
    button.type = "button";
    button.classList.add("breadcrumb-button");
    button.dataset.stepBack = step;
    button.textContent = label;
    return button;
  };

  const renderBreadcrumbs = () => {
    elements.breadcrumbs.replaceChildren();
    if (!state.factionId) {
      elements.breadcrumbs.hidden = true;
      return;
    }

    elements.breadcrumbs.hidden = false;
    const list = document.createElement("ol");
    const rootItem = document.createElement("li");
    rootItem.append(createBreadcrumbButton("Fraksiyonlar", "all"));
    list.append(rootItem);

    const faction = getFaction(state.factionId);
    const factionItem = document.createElement("li");
    if (state.raceId) {
      factionItem.append(createBreadcrumbButton(faction.name, "faction"));
    } else {
      const currentFaction = document.createElement("span");
      currentFaction.setAttribute("aria-current", "step");
      currentFaction.textContent = faction.name;
      factionItem.append(currentFaction);
    }
    list.append(factionItem);

    if (state.raceId) {
      const race = getRace(state.raceId);
      const raceItem = document.createElement("li");
      if (state.classId) {
        raceItem.append(createBreadcrumbButton(race.name, "race"));
      } else {
        const currentRace = document.createElement("span");
        currentRace.setAttribute("aria-current", "step");
        currentRace.textContent = race.name;
        raceItem.append(currentRace);
      }
      list.append(raceItem);
    }

    if (state.classId) {
      const classData = getClass(state.classId);
      const classItem = document.createElement("li");
      if (state.specializationId) {
        classItem.append(createBreadcrumbButton(classData.name, "class"));
      } else {
        const currentClass = document.createElement("span");
        currentClass.setAttribute("aria-current", "step");
        currentClass.textContent = classData.name;
        classItem.append(currentClass);
      }
      list.append(classItem);
    }

    if (state.specializationId) {
      const specialization = getSpecialization(getClass(state.classId), state.specializationId);
      const specializationItem = document.createElement("li");
      const currentSpecialization = document.createElement("span");
      currentSpecialization.setAttribute("aria-current", "step");
      currentSpecialization.textContent = specialization.name;
      specializationItem.append(currentSpecialization);
      list.append(specializationItem);
    }

    elements.breadcrumbs.append(list);
  };

  const syncFilterControls = () => {
    updateRaceFilter();
    elements.factionFilter.value = state.factionId;
    elements.raceFilter.value = state.raceId;
    elements.roleFilter.value = state.roleId;
  };

  const render = () => {
    syncFilterControls();
    elements.resultCount.textContent = `${getMatchingClasses().length} sınıf eşleşiyor`;
    elements.factionChoiceView.hidden = Boolean(state.factionId);
    elements.factionDetailView.hidden = !state.factionId;
    if (!state.raceId) delete elements.classArt.dataset.aura;
    if (state.factionId && explorer.dataset.faction !== state.factionId) {
      showSelectionEffect(elements.factionBanner, state.factionId);
    }
    explorer.dataset.faction = state.factionId || "none";

    renderFactionChoices();
    renderBreadcrumbs();

    const faction = getFaction(state.factionId);
    if (!faction) return;

    elements.factionLandscape.src = landscapes[faction.id];
    elements.factionLandscape.alt = `${faction.name} için temsili özgün manzara illüstrasyonu`;
    elements.factionBanner.dataset.faction = faction.id;
    elements.factionName.textContent = faction.name;
    elements.factionSummary.textContent = faction.summary;
    elements.factionRaceCount.textContent = `${faction.raceIds.length} oynanabilir ırk`;
    renderRaceChoices(faction);

    const race = getRace(state.raceId);
    elements.classStage.hidden = !race;
    if (!race) return;

    elements.activeRaceName.textContent = race.name;
    renderClassChoices();
    renderClassDetail();
  };

  const stateToHash = () => {
    const parameters = new URLSearchParams();
    if (state.factionId) parameters.set("faction", state.factionId);
    if (state.raceId) parameters.set("race", state.raceId);
    if (state.classId) parameters.set("class", state.classId);
    if (state.specializationId) parameters.set("spec", state.specializationId);
    if (state.roleId) parameters.set("role", state.roleId);
    const value = parameters.toString();
    return value ? `#${value}` : "";
  };

  const writeStateToHistory = () => {
    const nextHash = stateToHash();
    if (nextHash === window.location.hash) return;

    const nextUrl = `${window.location.pathname}${window.location.search}${nextHash}`;
    window.history.pushState(null, "", nextUrl);
    lastKnownHash = nextHash;
  };

  const readStateFromHash = () => {
    const parameters = new URLSearchParams(window.location.hash.slice(1));
    const roleId = parameters.get("role") || "";
    const requestedFactionId = parameters.get("faction") || "";
    const requestedRaceId = parameters.get("race") || "";
    const requestedClassId = parameters.get("class") || "";
    const requestedSpecializationId = parameters.get("spec") || "";

    const nextState = {
      factionId: getFaction(requestedFactionId) ? requestedFactionId : "",
      raceId: "",
      classId: "",
      specializationId: "",
      roleId: state.data.roles.some((role) => role.id === roleId) ? roleId : ""
    };

    const race = getRace(requestedRaceId);
    if (race) {
      if (!nextState.factionId) nextState.factionId = race.factionId;
      if (nextState.factionId === race.factionId) nextState.raceId = race.id;
    }

    const classData = getClass(requestedClassId);
    if (classData && nextState.raceId && classData.raceIds.includes(nextState.raceId)) {
      if (!nextState.roleId || classData.specializations.some((specialization) => specialization.roles.includes(nextState.roleId))) {
        nextState.classId = classData.id;
        const specialization = getSpecialization(classData, requestedSpecializationId);
        if (specialization && (!nextState.roleId || specialization.roles.includes(nextState.roleId))) {
          nextState.specializationId = specialization.id;
        }
      }
    }

    Object.assign(state, nextState);
  };

  const commitSelection = (focusCallback) => {
    writeStateToHistory();
    render();
    if (focusCallback) window.requestAnimationFrame(focusCallback);
  };

  const focusChoice = (attribute, value) => {
    const button = [...explorer.querySelectorAll(`[${attribute}]`)]
      .find((item) => item.getAttribute(attribute) === value);
    button?.focus();
  };

  const focusFirstChoice = (attribute) => {
    explorer.querySelector(`[${attribute}]`)?.focus();
  };

  const loadCharacterData = async () => {
    elements.loading.hidden = false;
    elements.error.hidden = true;
    elements.content.hidden = true;

    try {
      const response = await fetch("data/characters.json");
      if (!response.ok) throw new Error("Character data request failed.");

      state.data = await response.json();
      populateFilters();
      readStateFromHash();
      lastKnownHash = window.location.hash;
      elements.loading.hidden = true;
      elements.content.hidden = false;
      render();
      if (state.specializationId) elements.classDetail.scrollIntoView({behavior:"instant"});
    } catch (error) {
      elements.loading.hidden = true;
      elements.error.hidden = false;
    }
  };

  explorer.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (!target) return;

    if (target.dataset.switchRace) {
      const race = getRace(target.dataset.switchRace);
      if (!race || !getClass(state.classId)?.raceIds.includes(race.id)) return;
      state.factionId = race.factionId;
      state.raceId = race.id;
      commitSelection(() => {
        focusChoice("data-switch-race", race.id);
        revealSelection(elements.classArt, "scale(.94)");
      });
      return;
    }

    if (target.dataset.selectFaction) {
      state.factionId = target.dataset.selectFaction;
      state.raceId = "";
      state.classId = "";
      state.specializationId = "";
      commitSelection(() => focusFirstChoice("data-select-race"));
      return;
    }

    if (target.dataset.selectRace) {
      const race = getRace(target.dataset.selectRace);
      state.factionId = race.factionId;
      state.raceId = race.id;
      state.classId = "";
      state.specializationId = "";
      commitSelection(() => {
        focusChoice("data-select-race", state.raceId);
        revealSelection(elements.classStage);
      });
      return;
    }

    if (target.dataset.selectClass) {
      state.classId = target.dataset.selectClass;
      state.specializationId = "";
      commitSelection(() => {
        focusChoice("data-select-class", state.classId);
        revealSelection(elements.classDetail);
      });
      return;
    }

    if (target.dataset.selectSpecialization) {
      state.specializationId = target.dataset.selectSpecialization;
      commitSelection(() => {
        focusChoice("data-select-specialization", state.specializationId);
        revealSelection(elements.specializationFocus);
      });
      return;
    }

    if (target.dataset.stepBack) {
      const step = target.dataset.stepBack;
      if (step === "all") {
        state.factionId = "";
        state.raceId = "";
        state.classId = "";
        state.specializationId = "";
      } else if (step === "faction") {
        state.raceId = "";
        state.classId = "";
        state.specializationId = "";
      } else if (step === "race") {
        state.classId = "";
        state.specializationId = "";
      } else if (step === "class") {
        state.specializationId = "";
      }
      commitSelection(() => {
        if (step === "all") focusFirstChoice("data-select-faction");
        if (step === "faction") focusFirstChoice("data-select-race");
        if (step === "race") focusFirstChoice("data-select-class");
        if (step === "class") focusFirstChoice("data-select-specialization");
      });
      return;
    }

    if (target.id === "change-race") {
      state.classId = "";
      state.specializationId = "";
      commitSelection(() => focusChoice("data-select-race", state.raceId));
    }
  });

  elements.factionFilter.addEventListener("change", () => {
    state.factionId = elements.factionFilter.value;
    state.raceId = "";
    state.classId = "";
    state.specializationId = "";
    commitSelection();
  });

  elements.filters.addEventListener("submit", (event) => {
    event.preventDefault();
  });

  elements.raceFilter.addEventListener("change", () => {
    state.raceId = elements.raceFilter.value;
    const race = getRace(state.raceId);
    if (race) state.factionId = race.factionId;
    state.classId = "";
    state.specializationId = "";
    commitSelection();
  });

  elements.roleFilter.addEventListener("change", () => {
    state.roleId = elements.roleFilter.value;
    const classData = getClass(state.classId);
    if (classData && !roleMatches(classData)) {
      state.classId = "";
      state.specializationId = "";
    } else if (state.specializationId) {
      const specialization = getSpecialization(classData, state.specializationId);
      if (state.roleId && !specialization?.roles.includes(state.roleId)) state.specializationId = "";
    }
    commitSelection();
  });

  elements.resetButton.addEventListener("click", () => {
    state.factionId = "";
    state.raceId = "";
    state.classId = "";
    state.specializationId = "";
    state.roleId = "";
    commitSelection();
  });

  window.addEventListener("popstate", () => {
    if (window.location.hash === lastKnownHash || !state.data) return;
    lastKnownHash = window.location.hash;
    readStateFromHash();
    render();
  });

  window.addEventListener("hashchange", () => {
    if (window.location.hash === lastKnownHash || !state.data) return;
    lastKnownHash = window.location.hash;
    readStateFromHash();
    render();
  });

  elements.retryButton.addEventListener("click", loadCharacterData);
  loadCharacterData();
}

function getClassPositions() {
  return {
    warrior: { column: 0, row: 0, atlas: 0, color: "#c38f62" },
    paladin: { column: 1, row: 0, atlas: 0, color: "#d5b86e" },
    hunter: { column: 2, row: 0, atlas: 0, color: "#83a86b" },
    rogue: { column: 0, row: 1, atlas: 0, color: "#a6a15c" },
    priest: { column: 1, row: 1, atlas: 0, color: "#d3c99c" },
    shaman: { column: 2, row: 1, atlas: 0, color: "#6c9eae" },
    mage: { column: 0, row: 2, atlas: 0, color: "#8baec7" },
    warlock: { column: 1, row: 2, atlas: 0, color: "#a67cab" },
    druid: { column: 2, row: 2, atlas: 0, color: "#b8844f" }
  };
}

function initializeLevelingGuide() {
  const guide = document.querySelector("#leveling-guide");
  if (!guide) return;

  const portraitPositions = getClassPositions();
  const classModels = {
    warrior: "dwarf", paladin: "human", hunter: "orc", rogue: "gnome", priest: "human",
    shaman: "troll", mage: "undead", warlock: "orc", druid: "night-elf"
  };
  const specPositions = getSpecPositions();
  const atlasClasses = ["leveling-spec-atlas-one", "leveling-spec-atlas-two", "leveling-spec-atlas-three"];
  const elements = {
    loading: document.querySelector("#leveling-loading"),
    error: document.querySelector("#leveling-error"),
    errorMessage: document.querySelector("#leveling-error-message"),
    retry: document.querySelector("#retry-leveling"),
    content: document.querySelector("#leveling-content"),
    classGrid: document.querySelector("#leveling-class-grid"),
    classAssessment: document.querySelector("#class-assessment"),
    classPortrait: document.querySelector("#class-assessment-portrait"),
    classRoleList: document.querySelector("#class-role-list"),
    classReviewName: document.querySelector("#class-review-name"),
    classOverview: document.querySelector("#class-overview"),
    soloDifficulty: document.querySelector("#solo-difficulty"),
    classSolo: document.querySelector("#class-solo"),
    classGroup: document.querySelector("#class-group"),
    classRecommendation: document.querySelector("#class-recommendation"),
    classEndgame: document.querySelector("#class-endgame"),
    classAdvantage: document.querySelector("#class-advantage"),
    classTradeoff: document.querySelector("#class-tradeoff"),
    specializationPicker: document.querySelector("#specialization-picker"),
    specializationCardGrid: document.querySelector("#specialization-card-grid"),
    selectedSpecialization: document.querySelector("#selected-specialization"),
    selectedSpecializationName: document.querySelector("#selected-specialization-name"),
    selectedSpecializationDescription: document.querySelector("#selected-specialization-description"),
    selectedSpecRoleList: document.querySelector("#selected-spec-role-list"),
    alternativeRouteNote: document.querySelector("#alternative-route-note"),
    classSources: document.querySelector("#class-sources"),
    routeContent: document.querySelector("#leveling-route-content"),
    portrait: document.querySelector("#leveling-spec-portrait"),
    slider: document.querySelector("#level-slider"),
    levelReadout: document.querySelector("#level-readout"),
    talentCount: document.querySelector("#talent-count"),
    progress: document.querySelector("#level-progress"),
    progressFill: document.querySelector("#level-progress-fill"),
    quickLevels: document.querySelector(".quick-levels"),
    journey: document.querySelector("#journey-track"),
    journeyStatus: document.querySelector("#journey-status"),
    treeSummary: document.querySelector("#talent-summary"),
    talentMap: document.querySelector("#talent-map"),
    talentInspector: document.querySelector("#talent-inspector"),
    activeRecommendation: document.querySelector("#active-recommendation"),
    resetCallout: document.querySelector("#priest-reset-callout"),
    sourceNote: document.querySelector("#leveling-note"),
    sourceList: document.querySelector("#leveling-source-list"),
    decrease: document.querySelector("#level-decrease"),
    increase: document.querySelector("#level-increase"),
    finalBuild: document.querySelector("#show-final-build")
  };
  const state = { data: null, characterData: null, talentData: null, classId: "", specializationKey: "", level: 1 };
  let currentHash = window.location.hash;
  let renderedClassId = "";

  const make = (tagName, className, text) => {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };

  const getClass = () => state.data.classes.find((classData) => classData.id === state.classId);
  const getCharacterClass = () => state.characterData.classes.find((classData) => classData.id === state.classId);
  const specializationKeyFor = (classId, specializationId) => `${classId}::${specializationId}`;
  const getSpecialization = () => {
    const [classId, specializationId] = state.specializationKey.split("::");
    if (!classId || classId !== state.classId || !specializationId) return null;
    return getCharacterClass()?.specializations.find((item) => item.id === specializationId) || null;
  };
  const getSpecializationRoute = (classData = getClass(), specialization = getSpecialization()) =>
    classData?.specializations.find((item) => item.id === specialization?.id) || null;
  const readHash = () => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const requestedClass = params.get("class");
    state.classId = state.data.classes.some((item) => item.id === requestedClass)
      ? requestedClass
      : "";
    const requestedLevel = Number(params.get("level"));
    state.level = Number.isFinite(requestedLevel) && requestedLevel >= 1
      ? Math.min(state.data.maxLevel, Math.round(requestedLevel))
      : 1;
    const requestedSpecialization = params.get("spec");
    const validSpecialization = getCharacterClass()?.specializations.find((item) => item.id === requestedSpecialization);
    state.specializationKey = validSpecialization ? specializationKeyFor(state.classId, validSpecialization.id) : "";
  };

  const writeHash = (push = true) => {
    if (!state.classId) return;
    const params = new URLSearchParams({ class: state.classId, level: String(state.level) });
    const specialization = getSpecialization();
    if (specialization) params.set("spec", specialization.id);
    const nextHash = `#${params.toString()}`;
    if (window.location.hash === nextHash) return;
    if (push) window.history.pushState(null, "", nextHash);
    else window.history.replaceState(null, "", nextHash);
    currentHash = nextHash;
  };

  const setSpecPortrait = (element, coordinates, label) => {
    element.classList.remove(...atlasClasses);
    const atlasClass = atlasClasses[coordinates.atlas - 1];
    element.classList.add(atlasClass);
    const column = coordinates.column / 2 * 100;
    const row = coordinates.row / 2 * 100;
    element.style.backgroundPosition = `${column}% ${row}%`;
    element.setAttribute("role", "img");
    element.setAttribute("aria-label", label);
  };

  const routeGroups = (routeData, level, finalRoute = false) => {
    if (routeData.reset) {
      const reset = routeData.reset;
      const redistributed = reset.allocation.map((item) => ({ ...item, start: 1, end: item.points, isResetAllocation: true }));
      if (finalRoute) return [...redistributed, ...routeData.groups.filter((group) => group.start > reset.level)];
      if (level < reset.level) return routeData.groups.filter((group) => group.end < reset.level && group.start <= level);
      return [...redistributed, ...routeData.groups.filter((group) => group.start > reset.level && group.start <= level)];
    }
    return routeData.groups.filter((group) => finalRoute || group.start <= level);
  };

  const amountAtLevel = (group, level) => {
    if (group.isResetAllocation) return group.points;
    return Math.max(0, Math.min(group.points, level - group.start + 1));
  };

  const rankMap = (groups, level) => {
    const ranks = new Map();
    groups.forEach((group) => {
      const points = amountAtLevel(group, level);
      if (!points) return;
      const key = String(group.talentId);
      ranks.set(key, (ranks.get(key) || 0) + points);
    });
    return ranks;
  };

  const totalRank = (ranks) => Array.from(ranks.values()).reduce((sum, rank) => sum + rank, 0);
  const keyFor = (group) => String(group.talentId);

  const renderClassCards = () => {
    elements.classGrid.replaceChildren();
    state.data.classes.forEach((classData) => {
      const coordinates = portraitPositions[classData.id];
      const button = make("button", "leveling-class-card");
      button.type = "button";
      button.dataset.levelingClass = classData.id;
      button.setAttribute("aria-pressed", String(classData.id === state.classId));
      button.style.setProperty("--class-accent", coordinates.color);
      const portrait = make("span", "leveling-class-portrait");
      setHeroArt(portrait, classModels[classData.id], classData.id, classData.name + " portresi");
      const copy = make("span", "leveling-class-card-copy");
      copy.append(make("strong", "", classData.name), make("small", "", classData.spec));
      button.append(portrait, copy, make("span", "class-card-arrow", "↗"));
      elements.classGrid.append(button);
    });
  };

  const renderSources = (classData, routeData) => {
    elements.sourceNote.textContent = routeData.kind === "rule-based"
      ? "Bu örnek rota Classic Era’daki puan sınırlarına, kademelere ve ön koşullara göre hazırlandı."
      : "Bu kaynaklar leveling önerilerini destekler. Raid, dungeon ve PvP için oyun sonu dağılımları farklı olabilir.";
    elements.sourceList.replaceChildren();
    (routeData.sources || classData.sources).forEach((source) => {
      const item = make("li");
      const link = make("a", "source-link", source.title);
      link.href = source.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      item.append(link);
      elements.sourceList.append(item);
    });
  };

  const createRoleBadge = (roleId) => {
    const role = state.characterData.roles.find((item) => item.id === roleId);
    if (!role) return make("span", "role-badge");
    const badge = make("span", `role-badge role-${role.id}`);
    const symbol = make("span", "role-symbol", role.symbol);
    symbol.setAttribute("aria-hidden", "true");
    badge.append(symbol, make("span", "", role.name));
    return badge;
  };

  const renderClassAssessment = (classData, characterClass) => {
    const coordinates = portraitPositions[classData.id];
    const profile = classData.profile;
    elements.classAssessment.style.setProperty("--class-accent", coordinates.color);
    elements.classReviewName.textContent = classData.name;
    elements.classOverview.textContent = profile.overview;
    elements.soloDifficulty.textContent = profile.soloDifficulty;
    elements.soloDifficulty.setAttribute("aria-label", `Solo leveling zorluğu: ${profile.soloDifficulty}`);
    elements.classSolo.textContent = profile.solo;
    elements.classGroup.textContent = profile.group;
    elements.classRecommendation.textContent = profile.recommendation;
    elements.classEndgame.textContent = profile.endgame;
    elements.classAdvantage.textContent = profile.advantage;
    elements.classTradeoff.textContent = profile.tradeoff;
    elements.soloDifficulty.classList.remove("difficulty-easy", "difficulty-medium", "difficulty-hard");
    const difficulty = profile.soloDifficulty.toLowerCase();
    elements.soloDifficulty.classList.add(difficulty.startsWith("zor") ? "difficulty-hard" : difficulty.startsWith("kolay") ? "difficulty-easy" : "difficulty-medium");
    setHeroArt(elements.classPortrait, classModels[classData.id], classData.id, classData.name + " portresi");
    elements.classRoleList.replaceChildren();
    const classRoles = [...new Set(characterClass.specializations.flatMap((specialization) => specialization.roles))];
    classRoles.forEach((roleId) => elements.classRoleList.append(createRoleBadge(roleId)));
  };

  const renderSpecializationChoices = (classData, characterClass) => {
    elements.specializationCardGrid.replaceChildren();
    characterClass.specializations.forEach((specialization) => {
      const coordinates = specPositions[classData.id][specialization.id];
      const isRecommended = specialization.id === classData.recommendedSpecId;
      const button = make("button", "specialization-choice-card");
      button.type = "button";
      button.dataset.specializationId = specialization.id;
      button.style.setProperty("--class-accent", portraitPositions[classData.id].color);
      button.setAttribute("aria-pressed", String(specializationKeyFor(classData.id, specialization.id) === state.specializationKey));
      if (isRecommended) button.classList.add("is-leveling-recommendation");
      const portrait = make("span", "specialization-card-portrait");
      setSpecPortrait(portrait, coordinates, `${classData.name} ${specialization.name} için temsili özgün portre`);
      const copy = make("span", "specialization-card-copy");
      copy.append(make("strong", "", specialization.name));
      const roles = make("span", "specialization-card-roles");
      specialization.roles.forEach((roleId) => roles.append(createRoleBadge(roleId)));
      copy.append(roles, make("small", "", specialization.description));
      button.append(portrait, copy);
      if (isRecommended) button.append(make("span", "recommended-marker", "Önerilen"));
      elements.specializationCardGrid.append(button);
    });
  };

  const renderSelectedSpecialization = (classData, specialization, routeData) => {
    const coordinates = specPositions[classData.id][specialization.id];
    const isRecommended = specialization.id === classData.recommendedSpecId;
    elements.selectedSpecialization.style.setProperty("--class-accent", portraitPositions[classData.id].color);
    elements.selectedSpecializationName.textContent = specialization.name;
    elements.selectedSpecializationDescription.textContent = specialization.description;
    setSpecPortrait(elements.portrait, coordinates, `${classData.name} ${specialization.name} için temsili özgün portre`);
    elements.selectedSpecRoleList.replaceChildren();
    specialization.roles.forEach((roleId) => elements.selectedSpecRoleList.append(createRoleBadge(roleId)));
    elements.alternativeRouteNote.hidden = false;
    const pointsByTree = classData.trees
      .filter((tree) => (routeData.finalPoints[tree] || 0) > 0)
      .map((tree) => `${routeData.finalPoints[tree]} puan ${tree}`);
    const routeFocus = { solo: "Solo", grup: "Grup", group: "Grup", pvp: "PvP" }[String(routeData.focus).toLowerCase()] || "Solo";
    elements.alternativeRouteNote.textContent = routeData.kind === "rule-based"
      ? `${routeFocus} leveling için kurallara göre hazırlanmış örnek rota. ${pointsByTree.join(", ")}. Raid, dungeon ve PvP için dağılım değişebilir.`
      : "Bu leveling dağılımı rehber önerilerine dayanır. Raid, dungeon ve PvP için oyun sonu build'i farklı olabilir.";
    elements.alternativeRouteNote.classList.toggle("is-rule-based", routeData.kind === "rule-based");
    elements.alternativeRouteNote.classList.toggle("is-recommended", isRecommended);
    elements.routeContent.hidden = false;
    renderSources(classData, routeData);
  };

  const sheet = document.querySelector("#talent-sheet");
  sheet.addEventListener("click", event => {
    if (event.target !== sheet) return;
    const bounds = sheet.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) sheet.close();
  });
  const compactTrees = matchMedia("(max-width: 900px)");
  let visibleTree = 0;

  function displayTree(index) {
    visibleTree = Math.max(0, index);
    [...elements.treeSummary.children].forEach((card, i) => {
      card.setAttribute("aria-pressed", String(i === visibleTree));
      card.disabled = !compactTrees.matches;
    });
    [...elements.talentMap.children].forEach((column, i) => {
      column.hidden = compactTrees.matches && i !== visibleTree;
    });
    if (sheet.open) sheet.close();
  }

  compactTrees.addEventListener("change", () => displayTree(visibleTree));
  elements.treeSummary.addEventListener("click", event => {
    const button = event.target.closest("[data-tree]");
    if (button && compactTrees.matches) displayTree(Number(button.dataset.tree));
  });

  const renderTreeSummary = (classData, routeData, currentRanks) => {
    elements.treeSummary.replaceChildren();
    classData.trees.forEach((tree) => {
      const current = state.talentData.classes
        .find((item) => item.id === classData.id)?.trees.find((item) => item.name === tree)?.talents
        .reduce((sum, talent) => sum + (currentRanks.get(String(talent.id)) || 0), 0) || 0;
      const total = routeData.finalPoints[tree] || 0;
      const card = make("button", "tree-total");
      card.type = "button";
      card.dataset.tree = String(elements.treeSummary.childElementCount);
      card.setAttribute("aria-controls", "talent-column-" + card.dataset.tree);
      card.append(make("span", "tree-total-name", tree), make("strong", "", `${current} / ${total}`), make("small", "", "yatırıldı / 60. seviye hedefi"));
      elements.treeSummary.append(card);
    });
  };

  const talentDescription = (talent, rank) => {
    const chosenRank = Math.max(1, Math.min(talent.maxRank, rank || 1));
    const sourceDescription = talent.descriptionsTr[chosenRank - 1] || talent.descriptionsTr[0] || "";
    const untranslatedFragment = /\b(?:the|your|you|chance|spell|spells|damage|healing|increases|reduces|decreases|when|while|after|from|with|target|caused|value|effect|casting|silence|stun|freeze|resistance|resistances|armor|maximum|range|radius|cooldown|duration|attack|weapon|combo|melee|ranged)\b/i;
    const generic = /açıklanan|yeni bir saldırı etkisi sağlar|yeni bir grup desteği sağlar|sonraki Presence of Mind/i;
    if (sourceDescription && !untranslatedFragment.test(sourceDescription) && !generic.test(sourceDescription)) {
      return sourceDescription;
    }
    const source = sourceDescription.toLowerCase();
    const effectSummaries = [
      [/mana|clearcasting/, "Mana kullanımını veya yenilenmesini"],
      [/threat/, "tehdit üretimini"],
      [/damage|hasar/, "hasarı"],
      [/healing|heal|iyileştirme/, "iyileştirme etkisini"],
      [/critical|crit/, "kritik vuruş olasılığını veya etkisini"],
      [/cooldown/, "yeteneklerin bekleme süresini"],
      [/casting|cast time|interrupt|silence/, "büyü kullanım hızını veya kesintiye uğrama olasılığını"],
      [/resist|resistance|armor|defense|dodge|parry|block|health/, "savunma değerlerini"],
      [/pet/, "evcil hayvanının gücünü"],
      [/attack|weapon|rage|combo|melee|ranged/, "saldırı gücünü"],
      [/movement|speed|slow|stun|freeze|root/, "hareket ve kontrol etkilerini"],
      [/range|radius|yard/, "büyü menzilini"]
    ].filter(([pattern]) => pattern.test(source)).map(([, summary]) => summary);
    const summary = effectSummaries.slice(0, 2).join(" ve ");
    if (!summary) return "Bu yeteneğin ayrıntılarını oyun içinde inceleyebilirsin.";
    const text = summary + " etkiler.";
    return text[0].toLocaleUpperCase("tr") + text.slice(1);
  };

  const talentTooltipText = (talent, rank, finalRank, active) => {
    const description = talentDescription(talent, rank);
    const current = rank > 0 ? `Verilen puan ${rank}/${talent.maxRank}.` : `Henüz puan verilmedi (0/${talent.maxRank}).`;
    const final = finalRank > 0 ? `60. seviye hedefi ${finalRank}/${talent.maxRank}.` : "60. seviye dağılımında bu yeteneğe puan ayrılmıyor.";
    return `${talent.name}. ${description} ${current} ${final}${active ? " Bu seviyenin önerisi." : ""}`;
  };

  const renderTalentInspector = (talent, rank, finalRank, active, routeData, button) => {
    const title = make("strong", "talent-inspector-name", talent.name);
    title.id = "talent-name";
    const icon = make("span", "");
    setRune(icon, runeNames.includes(talent.icon) ? talent.icon : "star");
    const ranks = make("span", "talent-inspector-rank",
      `Seviye ${state.level} · ${rank}/${talent.maxRank} puan · 60. seviye hedefi ${finalRank}/${talent.maxRank}`);
    const inspector = elements.talentInspector;
    inspector.replaceChildren(icon, title, ranks, make("p", "", talentDescription(talent, rank)));
    const next = routeData.groups.find(group => group.talentId === talent.id && group.end > state.level);
    if (active) {
      inspector.append(make("p", "talent-inspector-active", "Bu seviyede 1 puan öneriliyor."));
    } else if (next) {
      const level = Math.max(state.level + 1, next.start);
      inspector.append(make("p", "talent-inspector-active", `Bu rotada sıradaki puanı ${level}. seviyede ver.`));
    }
    const levels = routeData.groups.filter(group => group.talentId === talent.id)
      .map(group => group.start === group.end ? group.start : `${group.start}–${group.end}`);
    const reset = routeData.reset;
    if (reset?.allocation.some(item => item.talentId === talent.id)) {
      levels.push(reset.level + " (yeniden dağıtım)");
      levels.sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
    }
    const timeline = levels.length ? "Puan verilen seviyeler · " + levels.join(", ") : "Bu rotada puan ayrılmıyor.";
    inspector.append(make("p", "talent-timeline", timeline));
    if (button.classList.contains("is-locked")) {
      const needed = (talent.row - 1) * 5;
      const required = button.closest(".talent-tree-column")
        .querySelector(`[data-talent-id="${talent.prerequisiteId}"]`);
      const prerequisite = required ? " " + required.dataset.name + " tam puan olmalı." : "";
      inspector.append(make("p", "talent-requirement", `Kilitli · Bu ağaca en az ${needed} puan vermelisin.${prerequisite}`));
    }
    sheet.showModal();
    achievements.unlock("study");
  };

  const makeTalentNode = (talent, treeName, currentRanks, finalRanks, activeGroup, treeSpent, talentById, isResetRoute) => {
    const id = String(talent.id);
    const currentRank = currentRanks.get(id) || 0;
    const finalRank = finalRanks.get(id) || 0;
    const isActive = activeGroup?.talentId === talent.id;
    const prerequisite = talentById.get(talent.prerequisiteId);
    const tierUnlocked = treeSpent >= (talent.row - 1) * 5;
    const prerequisiteUnlocked = !prerequisite || (currentRanks.get(String(prerequisite.id)) || 0) >= prerequisite.maxRank;
    const isLocked = currentRank === 0 && (!tierUnlocked || !prerequisiteUnlocked);
    const status = isActive ? "Bu seviyede önerilir" : isLocked ? "Kilitli" : currentRank > 0 ? "Puan yatırıldı" : finalRank > 0 ? "İleride önerilir" : "Açık";
    const tooltip = talentTooltipText(talent, currentRank, finalRank, isActive);
    const button = make("button", "talent-node");
    button.type = "button";
    button.dataset.talentId = id;
    button.dataset.name = talent.name;
    button.setAttribute("aria-haspopup", "dialog");
    button.dataset.column = String(talent.column);
    button.style.gridArea = `${talent.row} / ${talent.column}`;
    button.classList.toggle("is-active", Boolean(isActive));
    button.classList.toggle("is-invested", currentRank > 0);
    button.classList.toggle("is-future", currentRank === 0 && finalRank > 0);
    button.classList.toggle("is-locked", isLocked);
    button.classList.toggle("is-complete", currentRank >= talent.maxRank);
    button.classList.toggle("is-resetting", isResetRoute && currentRank > finalRank);
    button.setAttribute("aria-label", `${status}. ${tooltip}`);
    if (isActive) button.setAttribute("aria-current", "step");
    button.dataset.tooltip = tooltip;
    const icon = make("span", "talent-node-icon");
    setRune(icon, runeNames.includes(talent.icon) ? talent.icon : treeIcons[treeName]);
    const rankBadge = make("span", "talent-rank-badge", `${currentRank}/${talent.maxRank}`);
    rankBadge.setAttribute("aria-hidden", "true");
    button.append(icon, rankBadge);
    if (isActive && appearance.canMove()) {
      icon.animate?.([{filter:"brightness(1)",scale:"1"},
        {filter:"brightness(1.7)",scale:"1.13"}, {filter:"brightness(1)",scale:"1"}],
        {duration:460,easing:"ease-out"});
    }
    return button;
  };

  const renderTalentMap = (classData, routeData, currentRanks, finalRanks, activeGroup) => {
    elements.talentMap.replaceChildren();
    if (sheet.open) sheet.close();
    const talentClass = state.talentData.classes.find((item) => item.id === classData.id);
    const talentById = new Map(talentClass.trees.flatMap((tree) => tree.talents.map((talent) => [talent.id, talent])));
    const resetRoute = routeData.reset && state.level < routeData.reset.level;
    classData.trees.forEach((tree, treeIndex) => {
      const column = make("section", "talent-tree-column");
      column.id = "talent-column-" + treeIndex;
      column.append(make("h3", "talent-tree-title", tree));
      const treeData = talentClass.trees.find((item) => item.name === tree);
      const treeSpent = treeData.talents.reduce((sum, talent) => sum + (currentRanks.get(String(talent.id)) || 0), 0);
      const plot = make("div", "talent-tree-plot");
      plot.setAttribute("role", "group");
      plot.setAttribute("aria-label", `${tree} talent ağacı, 4 sütun ve 7 kademe`);
      const links = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      links.classList.add("talent-prerequisite-links");
      links.setAttribute("viewBox", "0 0 400 700");
      links.setAttribute("preserveAspectRatio", "none");
      links.setAttribute("aria-hidden", "true");
      const markerId = `talent-arrow-${classData.id}-${treeIndex}`;
      const definitions = document.createElementNS("http://www.w3.org/2000/svg", "defs");
      const arrow = document.createElementNS("http://www.w3.org/2000/svg", "marker");
      arrow.setAttribute("id", markerId);
      arrow.setAttribute("viewBox", "0 0 10 10");
      arrow.setAttribute("refX", "9");
      arrow.setAttribute("refY", "5");
      arrow.setAttribute("markerWidth", "6");
      arrow.setAttribute("markerHeight", "6");
      arrow.setAttribute("orient", "auto-start-reverse");
      const arrowHead = document.createElementNS("http://www.w3.org/2000/svg", "path");
      arrowHead.setAttribute("d", "M 0 0 L 10 5 L 0 10 z");
      arrowHead.setAttribute("fill", "#f3d58b");
      arrow.append(arrowHead);
      definitions.append(arrow);
      links.append(definitions);
      treeData.talents.forEach((talent) => {
        const prerequisite = talentById.get(talent.prerequisiteId);
        if (!prerequisite) return;
        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        // The four-by-seven plot uses 100 units per cell. End the arrow at the frame.
        const dx = Math.sign(talent.column - prerequisite.column);
        const dy = Math.sign(talent.row - prerequisite.row);
        line.setAttribute("x1", (prerequisite.column - 0.5) * 100 + dx * 35);
        line.setAttribute("y1", (prerequisite.row - 0.5) * 100 + dy * 35);
        line.setAttribute("x2", (talent.column - 0.5) * 100 - dx * 39);
        line.setAttribute("y2", (talent.row - 0.5) * 100 - dy * 39);
        line.setAttribute("class", "talent-prerequisite-line");
        line.setAttribute("marker-end", `url(#${markerId})`);
        links.append(line);
      });
      plot.append(links);
      treeData.talents.forEach((talent) => plot.append(makeTalentNode(talent, tree, currentRanks, finalRanks, activeGroup, treeSpent, talentById, resetRoute)));
      column.append(plot);
      elements.talentMap.append(column);
    });
  };

  const renderActiveRecommendation = (routeData, activeGroup, currentRanks, finalRanks) => {
    if (routeData.reset && state.level === routeData.reset.level) {
      elements.activeRecommendation.textContent = `Bu rotada Talent puanlarını sıfırla ve ${routeData.reset.allocation.reduce((sum, item) => sum + item.points, 0)} puanı yeni dağılıma yerleştir.`;
      return;
    }
    if (state.level < state.data.firstTalentLevel) {
      elements.activeRecommendation.textContent = `İlk Talent puanını ${state.data.firstTalentLevel}. seviyede alırsın.`;
      return;
    }
    if (!activeGroup) {
      elements.activeRecommendation.textContent = `Bu seviyede yeni bir Talent önerisi yok.`;
      return;
    }
    const rank = currentRanks.get(keyFor(activeGroup)) || 0;
    const finalRank = finalRanks.get(keyFor(activeGroup)) || 0;
    const finalStatus = finalRank > 0
      ? `60. seviye hedefi ${finalRank} puan.`
      : "40. seviyede bu puan yeniden dağıtılacak.";
    elements.activeRecommendation.textContent = `${state.level}. seviye · ${activeGroup.tree} · ${activeGroup.talent} +1 puan. Toplam ${rank} puan. ${finalStatus}`;
  };

  const renderResetCallout = (routeData) => {
    elements.resetCallout.hidden = !routeData.reset || state.level !== routeData.reset.level;
    elements.resetCallout.replaceChildren();
    if (elements.resetCallout.hidden) return;
    elements.resetCallout.append(make("strong", "reset-callout-title", `Seviye ${routeData.reset.level} · Talent reseti`), make("p", "", routeData.reset.note));
    const allocation = make("ul", "reset-allocation");
    routeData.reset.allocation.forEach((item) => allocation.append(make("li", "", `${item.tree} · ${item.talent} · ${item.points} puan`)));
    elements.resetCallout.append(allocation);
    const resetTotal = routeData.reset.allocation.reduce((sum, item) => sum + item.points, 0);
    elements.resetCallout.append(make("p", "reset-total", `${resetTotal} puanlık yeni dağılım gösteriliyor. Seviye 1–39 arasındaki eski puanlar buna eklenmez.`));
  };

  const renderLevel = (classData, routeData) => {
    const accent = portraitPositions[classData.id].color;
    guide.style.setProperty("--class-accent", accent);
    elements.activeRecommendation.style.setProperty("--class-accent", accent);
    const level = state.level;
    const currentGroups = routeGroups(routeData, level);
    const currentRanks = rankMap(currentGroups, level);
    const finalRanks = rankMap(routeGroups(routeData, level, true), state.data.maxLevel);
    const activeGroup = routeData.reset && level === routeData.reset.level
      ? null
      : currentGroups.find((group) => !group.isResetAllocation && group.start <= level && group.end >= level);
    const pointCount = totalRank(currentRanks);
    const progress = (level - 1) / (state.data.maxLevel - 1) * 100;
    elements.slider.value = String(level);
    elements.levelReadout.textContent = `Seviye ${level}`;
    elements.talentCount.textContent = `Talent puanı: ${pointCount} / 51`;
    elements.progress.setAttribute("aria-valuenow", String(level));
    elements.progressFill.style.width = `${progress}%`;
    const chapterIndex = level === 60 ? 3 : level <= 20 ? 0 : level <= 40 ? 1 : 2;
    const chapterNames = ["Başlangıç köyleri", "Geniş vadiler", "Dağlık bölgeler", "Endgame macerası"];
    elements.journeyStatus.textContent = `${chapterNames[chapterIndex]} · Seviye ${level}`;
    elements.journey.querySelectorAll(".journey-stop").forEach((button, index) => {
      const active = index === chapterIndex;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-current", active ? "step" : "false");
    });
    elements.quickLevels.querySelectorAll("button").forEach((button) => {
      if (Number(button.dataset.level) === level) button.setAttribute("aria-pressed", "true");
      else button.setAttribute("aria-pressed", "false");
    });
    renderTreeSummary(classData, routeData, currentRanks);
    renderActiveRecommendation(routeData, activeGroup, currentRanks, finalRanks);
    renderTalentMap(classData, routeData, currentRanks, finalRanks, activeGroup);
    const preferredTree = activeGroup?.tree || getSpecialization()?.name;
    displayTree(classData.trees.indexOf(preferredTree));
    renderResetCallout(routeData);
  };

  const render = () => {
    const classData = getClass();
    elements.classGrid.querySelectorAll("[data-leveling-class]").forEach((button) => {
      const selected = button.dataset.levelingClass === state.classId;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    elements.classAssessment.hidden = !classData;
    elements.specializationPicker.hidden = !classData;
    elements.selectedSpecialization.hidden = true;
    elements.classSources.hidden = true;
    elements.routeContent.hidden = true;
    if (!classData) {
      renderedClassId = "";
      return;
    }

    const characterClass = getCharacterClass();
    if (renderedClassId && renderedClassId !== state.classId) {
      elements.classAssessment.classList.add("is-changing");
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => elements.classAssessment.classList.remove("is-changing")));
    }
    renderClassAssessment(classData, characterClass);
    renderSpecializationChoices(classData, characterClass);
    const specialization = getSpecialization();
    const routeData = getSpecializationRoute(classData, specialization);
    if (specialization && routeData) {
      elements.selectedSpecialization.hidden = false;
      elements.classSources.hidden = false;
      renderSelectedSpecialization(classData, specialization, routeData);
      renderLevel(classData, routeData);
    }
    renderedClassId = state.classId;
  };

  const renderCurrentLevel = () => {
    const classData = getClass();
    const specialization = getSpecialization();
    const routeData = getSpecializationRoute(classData, specialization);
    if (classData && routeData) renderLevel(classData, routeData);
  };

  const chooseLevel = (level, push = true) => {
    state.level = Math.max(1, Math.min(state.data.maxLevel, Math.round(Number(level)) || 1));
    renderCurrentLevel();
    writeHash(push);
  };

  const validateTalentData = (data, characterData, talentData) => {
    if (!Array.isArray(data.classes) || data.classes.length !== 9 || data.maxLevel !== 60 || data.firstTalentLevel !== 10) {
      throw new Error("Leveling JSON şeması veya seviye sınırları geçersiz.");
    }
    if (!Array.isArray(characterData.classes) || !Array.isArray(characterData.roles) || characterData.classes.length !== 9) {
      throw new Error("Karakter JSON şeması beklenen yapıda değil.");
    }
    if (!Array.isArray(talentData.classes) || talentData.classes.length !== 9) {
      throw new Error("Classic Era talent ağacı JSON şeması beklenen yapıda değil.");
    }
    let specializationCount = 0;
    data.classes.forEach((classData) => {
      const characterClass = characterData.classes.find((item) => item.id === classData.id);
      const talentClass = talentData.classes.find((item) => item.id === classData.id);
      if (!characterClass || characterClass.specializations.length !== 3 || !Array.isArray(classData.specializations) || classData.specializations.length !== 3) {
        throw new Error(`${classData.name} için üç uzmanlık route'u bulunamadı.`);
      }
      if (!talentClass || talentClass.trees.length !== 3 || !portraitPositions[classData.id]) {
        throw new Error(`${classData.name} için Classic Era talent ağacı veya portre eşlemesi bulunamadı.`);
      }
      if (classData.trees.some((name, index) => talentClass.trees[index]?.name !== name) ||
          !characterClass.specializations.some((item) => item.id === classData.recommendedSpecId)) {
        throw new Error(`${classData.name} sınıf ve talent ağacı eşleşmesi geçersiz.`);
      }
      const talentById = new Map();
      talentClass.trees.forEach((tree) => {
        const cells = new Set();
        tree.talents.forEach((talent) => {
          if (!Number.isInteger(talent.id) || !Number.isInteger(talent.maxRank) || talent.maxRank < 1 || talent.maxRank > 5 ||
              !Number.isInteger(talent.row) || talent.row < 1 || talent.row > 7 || !Number.isInteger(talent.column) || talent.column < 1 || talent.column > 4 ||
              !Array.isArray(talent.descriptionsTr) || talent.descriptionsTr.length !== talent.maxRank) {
            throw new Error(`${classData.name} / ${talent.name || "Talent"} için talent verisi geçersiz.`);
          }
          const cell = `${talent.row}:${talent.column}`;
          if (cells.has(cell)) throw new Error(`${classData.name} / ${tree.name} ağacında aynı hücreye iki talent yerleşmiş.`);
          cells.add(cell);
          talentById.set(talent.id, { ...talent, tree: tree.name });
        });
      });
      talentClass.trees.forEach((tree) => tree.talents.forEach((talent) => {
        if (talent.prerequisiteId && (!talentById.has(talent.prerequisiteId) || talentById.get(talent.prerequisiteId).tree !== tree.name)) {
          throw new Error(`${classData.name} / ${talent.name} talentının ön koşulu bulunamadı.`);
        }
      }));
      characterClass.specializations.forEach((specialization) => {
        specializationCount += 1;
        if (!specPositions[classData.id]?.[specialization.id]) throw new Error(`${classData.name} / ${specialization.name} portresi bulunamadı.`);
        const route = classData.specializations.find((item) => item.id === specialization.id);
        if (!route || !Array.isArray(route.groups) || !route.finalPoints || !["source-based", "rule-based"].includes(route.kind)) {
          throw new Error(`${classData.name} / ${specialization.name} leveling rotası eksik.`);
        }
        route.groups.forEach((group) => {
          const talent = talentById.get(group.talentId);
          if (!talent || talent.tree !== group.tree || talent.name !== group.talent || group.points < 1 || group.points > talent.maxRank || group.end - group.start + 1 !== group.points) {
            throw new Error(`${classData.name} / ${specialization.name} rotasında ${group.talent} rank veya kademe hatası var.`);
          }
        });
        const applyRouteGroups = (groups, startingRanks = new Map()) => {
          const ranks = new Map(startingRanks);
          const spent = new Map(talentClass.trees.map((tree) => [tree.name, 0]));
          ranks.forEach((rank, id) => {
            const talent = talentById.get(Number(id));
            if (talent) spent.set(talent.tree, spent.get(talent.tree) + rank);
          });
          groups.forEach((group) => {
            const talent = talentById.get(group.talentId);
            for (let point = 0; point < group.points; point += 1) {
              if (spent.get(talent.tree) < (talent.row - 1) * 5) throw new Error(`${classData.name} / ${specialization.name}: ${talent.name} talentı kademe açılmadan seçilmiş.`);
              const prerequisite = talentById.get(talent.prerequisiteId);
              if (prerequisite && (ranks.get(String(prerequisite.id)) || 0) < prerequisite.maxRank) {
                throw new Error(`${classData.name} / ${specialization.name}: ${talent.name} ön koşulu ${prerequisite.name} rank'ı tamamlanmadan seçilmiş.`);
              }
              const nextRank = (ranks.get(String(talent.id)) || 0) + 1;
              if (nextRank > talent.maxRank) throw new Error(`${classData.name} / ${specialization.name}: ${talent.name} için ${nextRank}. rank geçersiz.`);
              ranks.set(String(talent.id), nextRank);
              spent.set(talent.tree, spent.get(talent.tree) + 1);
            }
          });
          return ranks;
        };
        if (route.reset && route.reset.allocation.reduce((sum, item) => sum + item.points, 0) !== route.reset.level - 9) {
          throw new Error(`${classData.name} / ${specialization.name} reset puanları 40. seviye toplamıyla uyuşmuyor.`);
        }
        if (route.reset) {
          applyRouteGroups(route.groups.filter((group) => group.end < route.reset.level));
          const resetRanks = applyRouteGroups(route.reset.allocation);
          applyRouteGroups(route.groups.filter((group) => group.start > route.reset.level), resetRanks);
          route.reset.allocation.forEach((group) => {
            const talent = talentById.get(group.talentId);
            if (!talent || talent.name !== group.talent || talent.tree !== group.tree || group.points > talent.maxRank) {
              throw new Error(`${classData.name} / ${specialization.name}: reset dağılımında geçersiz ${group.talent} rank'ı var.`);
            }
          });
        } else {
          applyRouteGroups(route.groups);
        }
        for (let level = 1; level <= data.maxLevel; level += 1) {
          const activeGroups = routeGroups(route, level);
          const ranks = rankMap(activeGroups, level);
          const expectedPoints = Math.max(0, level - 9);
          if (totalRank(ranks) !== expectedPoints) throw new Error(`${classData.name} / ${specialization.name} seviye ${level}: ${totalRank(ranks)} puan var, ${expectedPoints} olmalı.`);
          const spentByTree = new Map();
          talentClass.trees.forEach((tree) => spentByTree.set(tree.name, 0));
          talentClass.trees.forEach((tree) => tree.talents.forEach((talent) => {
            const rank = ranks.get(String(talent.id)) || 0;
            if (rank > talent.maxRank) throw new Error(`${classData.name} / ${specialization.name} seviye ${level}: ${talent.name} rank sınırı aşıldı.`);
            spentByTree.set(tree.name, spentByTree.get(tree.name) + rank);
          }));
          talentClass.trees.forEach((tree) => tree.talents.forEach((talent) => {
            const rank = ranks.get(String(talent.id)) || 0;
            if (!rank) return;
            const earlierTierPoints = tree.talents
              .filter((item) => item.row < talent.row)
              .reduce((sum, item) => sum + (ranks.get(String(item.id)) || 0), 0);
            if (earlierTierPoints < (talent.row - 1) * 5) throw new Error(`${classData.name} / ${specialization.name} seviye ${level}: ${talent.name} kademe ön koşulu sağlanmıyor.`);
            const prerequisite = talentById.get(talent.prerequisiteId);
            if (prerequisite && (ranks.get(String(prerequisite.id)) || 0) < prerequisite.maxRank) {
              throw new Error(`${classData.name} / ${specialization.name} seviye ${level}: ${talent.name} ön koşulu ${prerequisite.name} tamamlanmamış.`);
            }
          }));
        }
        const finalRanks = rankMap(routeGroups(route, data.maxLevel, true), data.maxLevel);
        if (totalRank(finalRanks) !== 51) throw new Error(`${classData.name} / ${specialization.name} 60. seviye toplamı 51 değil.`);
      });
    });
    if (specializationCount !== 27) throw new Error("27 uzmanlığın tamamı için leveling rotası bulunamadı.");
  };

  const loadLevelingData = async () => {
    elements.loading.hidden = false;
    elements.error.hidden = true;
    elements.content.hidden = true;
    try {
      const fetchJson = async (url) => {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`${url} HTTP ${response.status} ${response.statusText}`.trim());
        try {
          return await response.json();
        } catch (error) {
          throw new Error(`${url} JSON olarak çözümlenemedi: ${error.message}`);
        }
      };
      const [data, characterData, talentData] = await Promise.all([
        fetchJson("data/leveling.json"),
        fetchJson("data/characters.json"),
        fetchJson("data/talent-trees.json")
      ]);
      validateTalentData(data, characterData, talentData);
      state.data = data;
      state.characterData = characterData;
      state.talentData = talentData;
      readHash();
      renderClassCards();
      render();
      elements.loading.hidden = true;
      elements.content.hidden = false;
      if (state.specializationKey) document.querySelector(".level-control").scrollIntoView({behavior:"instant"});
    } catch (error) {
      elements.loading.hidden = true;
      elements.content.hidden = true;
      elements.error.hidden = false;
      elements.errorMessage.textContent = `Leveling verileri yüklenemedi. ${error.message || "Beklenmeyen bir JavaScript hatası oluştu."} Yerel sunucu bağlantısını ve JSON dosyalarını kontrol edip yeniden deneyebilirsin.`;
      console.error("Leveling verisi yüklenemedi:", error);
    }
  };

  document.querySelector(".leveling-hero .button-link").addEventListener("click", event => {
    event.preventDefault();
    document.querySelector("#class-picker").scrollIntoView();
    const chosen = elements.classGrid.querySelector("button[aria-pressed=true]");
    const first = elements.classGrid.querySelector("button");
    (chosen || first)?.focus({ preventScroll: true });
  });

  elements.classGrid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-leveling-class]");
    if (!button || !state.data) return;
    state.classId = button.dataset.levelingClass;
    state.specializationKey = "";
    render();
    revealSelection(elements.classAssessment, "translateX(-12px)");
    writeHash(true);
  });

  elements.specializationCardGrid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-specialization-id]");
    if (!button || !state.data || !getCharacterClass()?.specializations.some((item) => item.id === button.dataset.specializationId)) return;
    state.specializationKey = specializationKeyFor(state.classId, button.dataset.specializationId);
    render();
    revealSelection(elements.selectedSpecialization, "translateX(-12px)");
    writeHash(true);
  });

  elements.slider.addEventListener("input", () => chooseLevel(elements.slider.value, false));
  elements.decrease.addEventListener("click", () => chooseLevel(state.level - 1));
  elements.increase.addEventListener("click", () => chooseLevel(state.level + 1));
  elements.quickLevels.addEventListener("click", (event) => {
    const button = event.target.closest("[data-level]");
    if (button) chooseLevel(button.dataset.level);
  });
  elements.journey.addEventListener("click", (event) => {
    const button = event.target.closest("[data-level]");
    if (button) chooseLevel(button.dataset.level);
  });
  elements.talentMap.addEventListener("click", (event) => {
    const button = event.target.closest("[data-talent-id]");
    if (!button || !state.talentData) return;
    const talentClass = state.talentData.classes.find((item) => item.id === state.classId);
    const talent = talentClass?.trees.flatMap((tree) => tree.talents).find((item) => String(item.id) === button.dataset.talentId);
    if (!talent) return;
    const classData = getClass();
    const routeData = getSpecializationRoute(classData, getSpecialization());
    if (!routeData) return;
    const ranks = rankMap(routeGroups(routeData, state.level), state.level);
    const finalRanks = rankMap(routeGroups(routeData, state.level, true), state.data.maxLevel);
    const activeGroup = routeData.reset && state.level === routeData.reset.level
      ? null
      : routeGroups(routeData, state.level).find((group) => !group.isResetAllocation && group.talentId === talent.id && group.start <= state.level && group.end >= state.level);
    renderTalentInspector(talent, ranks.get(String(talent.id)) || 0, finalRanks.get(String(talent.id)) || 0, Boolean(activeGroup), routeData, button);
  });
  elements.finalBuild.addEventListener("click", () => chooseLevel(state.data.maxLevel));
  elements.retry.addEventListener("click", loadLevelingData);
  window.addEventListener("popstate", () => {
    if (!state.data || window.location.hash === currentHash) return;
    currentHash = window.location.hash;
    readHash();
    render();
  });
  window.addEventListener("hashchange", () => {
    if (!state.data || window.location.hash === currentHash) return;
    currentHash = window.location.hash;
    readHash();
    render();
  });

  loadLevelingData();
}

function getSpecPositions() {
  return {
    warrior: { arms: { atlas: 1, column: 0, row: 0 }, fury: { atlas: 1, column: 1, row: 0 }, protection: { atlas: 1, column: 2, row: 0 } },
    paladin: { holy: { atlas: 1, column: 0, row: 1 }, protection: { atlas: 1, column: 1, row: 1 }, retribution: { atlas: 1, column: 2, row: 1 } },
    hunter: { "beast-mastery": { atlas: 1, column: 0, row: 2 }, marksmanship: { atlas: 1, column: 1, row: 2 }, survival: { atlas: 1, column: 2, row: 2 } },
    rogue: { assassination: { atlas: 2, column: 0, row: 0 }, combat: { atlas: 2, column: 1, row: 0 }, subtlety: { atlas: 2, column: 2, row: 0 } },
    priest: { discipline: { atlas: 2, column: 0, row: 1 }, holy: { atlas: 2, column: 1, row: 1 }, shadow: { atlas: 2, column: 2, row: 1 } },
    shaman: { elemental: { atlas: 2, column: 0, row: 2 }, enhancement: { atlas: 2, column: 1, row: 2 }, restoration: { atlas: 2, column: 2, row: 2 } },
    mage: { arcane: { atlas: 3, column: 0, row: 0 }, fire: { atlas: 3, column: 1, row: 0 }, frost: { atlas: 3, column: 2, row: 0 } },
    warlock: { affliction: { atlas: 3, column: 0, row: 1 }, demonology: { atlas: 3, column: 1, row: 1 }, destruction: { atlas: 3, column: 2, row: 1 } },
    druid: { balance: { atlas: 3, column: 0, row: 2 }, "feral-combat": { atlas: 3, column: 1, row: 2 }, restoration: { atlas: 3, column: 2, row: 2 } }
  };
}

function initializeAdventureDashboard() {
  const dashboard = document.querySelector("#adventure-dashboard");
  if (!dashboard) return;
  const byId = id => document.getElementById(id);
  const list = byId("dashboard-task-list");
  const input = byId("dashboard-task-input");
  const error = byId("dashboard-task-error");
  const status = byId("dashboard-save-status");
  const pins = [...dashboard.querySelectorAll(".journal-pin")];
  const roads = dashboard.querySelectorAll(".journey-road path");
  const chapters = [
    { title: "İlk adımlar", hint: "Arkadaşlarınla oynayacaksanız aynı sunucuyu ve tarafı seçin.", example: "Örn. Bir loncaya katıl", angle: 222 },
    { title: "Seviye atlama", hint: "Görevleri teslim etmek için kasabaya döndüğünde çantanda yer aç.", example: "Örn. Yeni bir çanta al", angle: 316 },
    { title: "İlk zindanın", hint: "Zindana girmeden önce grupta kimin tanklık ve şifacılık yapacağını konuşun.", example: "Örn. Grup kur", angle: 128 },
    { title: "Raid hazırlığı", hint: "İlk denemeden önce kimin nerede duracağını netleştirin.", example: "Örn. İksir al", angle: 47 }
  ];
  const goals = [
    ["realm", 0, "Sunucunu seç", "getting-started.html#choose-realm"],
    ["choose-character", 0, "Irkını ve sınıfını seç", "characters.html#character-explorer"],
    ["learn-basics", 0, "İlk görevini tamamla", "getting-started.html#first-play"],
    ["review-leveling", 1, "İlk Talent puanını ver", "leveling.html"],
    ["interface", 1, "İşine yarayan addonları listene ekle", "addons.html#addon-selection"],
    ["landmark", 1, "Yeni bir uçuş noktası keşfet"],
    ["role", 2, "Gruptaki rolünü belirle", "characters.html#character-explorer"],
    ["boss", 2, "Boss uyarılarını ayarla", "addons.html?stage=dungeon#addon-selection"],
    ["dungeon", 2, "Grubunla ilk zindanı bitir"],
    ["group", 3, "Raid saatini ve görevini öğren"],
    ["check", 3, "Ekibinin kullandığı addonları kontrol et", "addons.html?stage=raid#addon-selection"],
    ["gear", 3, "Ekipmanını tamir et ve iksirlerini hazırla"]
  ];
  const starterTasks = () => goals.map(([id, chapter, text]) => ({ id, chapter, text, done: false }));
  const key = "wowClassicHub.journal.v3";
  const validTask = task => task && typeof task.id === "string" && typeof task.text === "string" && typeof task.done === "boolean";
  const validIndex = n => Number.isInteger(n) && n >= 0 && n < chapters.length;
  const validTasks = items => Array.isArray(items) && items.every(task => validTask(task) && validIndex(task.chapter));
  const portraits = getSpecPositions();
  const validHero = h => h && Number.isInteger(h.level) && h.level >= 1 && h.level <= 60
    && Object.hasOwn(portraits, h.class) && Object.hasOwn(portraits[h.class], h.spec);
  const ranges = ["1–9", "10–19", "20–59", "60"];
  const stopFor = n => n < 10 ? 0 : n < 20 ? 1 : n < 60 ? 2 : 3;
  const stopName = i => siteLanguage.source(pins[i].querySelector("b"));
  let tasks = starterTasks();
  let current = 0;
  let hero = null;
  let removed = null;
  let storageBlocked = false;
  const drafts = chapters.map(() => "");
  const undo = byId("undo-task");
  const profiles = [];
  let active = -1;
  const selectedProfile = () => profiles[active];
  const recommended = () => hero ? stopFor(hero.level) : current;

  // Her profilin görevleri ve seviye başına Talent işaretleri ayrı saklanır.
  function makeProfile(character, name, items) {
    const insertBefore = (before, id, text) => {
      const index = items.findIndex(task => task.id === before);
      items.splice(index < 0 ? items.length : index, 0, { id, chapter: 2, text, done: false });
    };
    items.unshift({ id: "next-talent", chapter: 2, text: "Sıradaki Talent puanını planla", done: false });
    insertBefore("boss", "role-addon", "Rolüne uygun addonları incele");
    insertBefore("dungeon", "supplies", "Çantanı hazırla");
    return { hero: character, name, tasks: items, reviewed: [] };
  }

  try {
    const saved = JSON.parse(localStorage.getItem(key));
    const record = saved ? null : JSON.parse(localStorage.getItem("wowClassicHub.journal.v2"));
    if (saved) {
      if (!Array.isArray(saved.profiles) || !saved.profiles.every(p => validHero(p.hero) &&
          typeof p.name === "string" && validTasks(p.tasks) && Array.isArray(p.reviewed)) ||
          !Number.isInteger(saved.active) || saved.active < -1 || saved.active >= saved.profiles.length ||
          (saved.active === -1 && !validTasks(saved.tasks))) throw new Error();
      profiles.push(...saved.profiles);
      active = saved.active;
      hero = selectedProfile()?.hero || null;
      tasks = selectedProfile()?.tasks || saved.tasks;
      current = hero ? recommended() : validIndex(saved.current) ? saved.current : 0;
    } else if (record) {
      if (!validTasks(record.tasks) || (record.hero && !validHero(record.hero))) throw new Error();
      tasks = record.tasks;
      if (validIndex(record.current)) current = record.current;
      if (record.hero) {
        hero = record.hero;
        profiles.push(makeProfile(hero, "", tasks));
        active = 0;
        current = recommended();
      }
    } else {
      // Eski üç görevdeki işaretleri ve kişisel notları koru.
      const old = JSON.parse(localStorage.getItem("wowClassicHubAdventureTasks"));
      if (Array.isArray(old) && old.every(validTask)) {
        for (const task of old) {
          const preset = tasks.find(item => item.id === task.id);
          if (preset) preset.done = task.done;
          else tasks.push({ ...task, chapter: 0 });
        }
        tasks = tasks.filter(task => !["choose-character", "learn-basics", "review-leveling"].includes(task.id)
          || old.some(item => item.id === task.id));
      }
    }
  } catch {
    storageBlocked = true;
    status.textContent = "Eski kayıt okunamadı. Değişiklikler şimdilik bu sekmede kalacak.";
  }

  function save(message) {
    try {
      if (storageBlocked) throw new Error();
      if (hero) selectedProfile().tasks = tasks;
      localStorage.setItem(key, JSON.stringify({ active, profiles, current, tasks: hero ? undefined : tasks }));
      status.textContent = message || "İlerlemen bu tarayıcıda saklanır. Oyunla otomatik eşleşmez.";
    } catch {
      status.textContent = "Kaydedilemedi. Değişiklikler bu sekmede geçerli.";
    }
    byId("journal-removal").hidden = !removed || removed.task.chapter !== current;
  }

  // Haritada başka bir durağı incelemek, sıradaki hedefi değiştirmez.
  const guidance = {
    realm: ["Diğer oyuncularla açık dünyada savaşmak istiyor musun? Sunucu seçerken bunu düşün.", "Sunucuları karşılaştır"],
    "choose-character": ["Yakından mı, uzaktan mı savaşmak istersin? Sınıfların rollerine göz at.", "Sınıfları tanı"],
    "learn-basics": ["Başının üstünde sarı ünlem olan bir karakterle konuş.", "İlk görevine bak"],
    "review-leveling": ["10. seviyede ilk puanını alırsın. Seçtiğin uzmanlık için önerilen yeteneğe bak.", "Talent ağacını aç"],
    interface: ["Görev yerlerini bulmakta zorlanıyorsan Questie ile başla.", "Addonları keşfet"],
    landmark: ["Yeni bir kasabaya geldiğinde uçuş görevlisiyle konuş."],
    role: ["Gruba katılırken tank, şifacı veya DPS rollerinden hangisini üstleneceğini söyle.", "Rolleri incele"],
    boss: ["İlk boss dövüşünden önce sesli uyarılarını dene.", "Zindan addonları"],
    dungeon: ["İlk kez giriyorsan gruba söyle. Yolu bilen biri önden gitsin."],
    group: ["Loncana buluşma yerini ve senden ne beklediklerini sor."],
    check: ["Raid liderinin önerdiği eklentileri kendi listenle karşılaştır.", "Raid addonları"],
    gear: ["Yola çıkmadan önce tamirciye uğra ve çantanda boş yer bırak."]
  };
  const resume = byId("resume-goal");
  const guide = byId("goal-guide");
  let upcoming;
  const rolePlans = {
    healer: {
      addon: "Şifa ve arındırma ayarlarını kontrol et", supplies: "Su ve mana iksirlerini hazırla",
      gear: "Şifa ekipmanını kontrol et", raid: "Hangi grubu iyileştireceğini öğren",
      tip: "Grup çerçevelerini kolayca görebileceğin bir yere taşı. Temizleyebildiğin etkiler için Decursive’i incele."
    },
    tank: {
      addon: "Tehdit takibini ayarla", supplies: "Zırhını tamir et ve can iksiri al",
      gear: "Tank ekipmanını kontrol et", raid: "Hangi düşmanı tutacağını öğren",
      tip: "ThreatClassic2 ile düşmanın kimi hedef alabileceğini takip et. Yeni gruba geçmeden önce şifacının manasına bak."
    },
    dps: {
      addon: "Hasar ve tehdit takibini ayarla", supplies: "Ekipmanını tamir et ve bandaj al",
      gear: "Hasar ekipmanını kontrol et", raid: "Öncelikli hedefini öğren",
      tip: "Details! ile hasarını incele. Tehdit seviyen tanka yaklaşıyorsa saldırılarını yavaşlat."
    },
    hybrid: {
      addon: "Tank ve DPS için tehdit takibini ayarla", supplies: "Ayı ve Kedi formu için ekipmanını hazırla",
      gear: "İki rol için de ekipmanını kontrol et", raid: "Tank mı DPS mi olacağını netleştir",
      tip: "Ayı formunda tank, Kedi formunda DPS oynayabilirsin. Grubun hangi role ihtiyaç duyduğunu sor."
    }
  };
  function characterInfo() {
    const cls = classes.find(c => c.id === hero?.class);
    const spec = cls?.specializations.find(s => s.id === hero.spec);
    if (!spec) return null;
    const plan = rolePlans[spec.roles.length > 1 ? "hybrid" : spec.roles[0]];
    return { cls, spec, plan };
  }

  const reviewLevel = () => Math.min(60, Math.max(21, hero.level + 1));
  function details(task) {
    const [tip, action] = guidance[task.id] || [];
    const info = characterInfo();
    const base = { text: task.text, tip, action, href: goals.find(([id]) => task.id === id)?.[3] };
    if (!info) return base;
    const { cls, spec, plan } = info;
    const talent = nextPoint(hero.class, hero.spec, hero.level);
    const addonRoute = "addons.html?stage=dungeon#addon-selection";
    const targetLevel = reviewLevel();
    const personal = {
      "choose-character": { text: cls.name + " için ırkını seç", tip: "Karakterler sayfasında hangi ırkların " + cls.name + " oynayabildiğine bak." },
      "review-leveling": { text: spec.name + " Talent dağılımını incele", tip: talent, href: byId("hero-link").href },
      "next-talent": {
        text: targetLevel + ". seviye için Talent önerisine bak",
        tip: nextPoint(hero.class, hero.spec, targetLevel - 1), action: "Öneriyi aç",
        href: "leveling.html#" + new URLSearchParams({ ...hero, level: targetLevel })
      },
      role: { text: rolesFor(spec) + " rolünü grubuna bildir", tip: spec.description },
      "role-addon": { text: plan.addon, tip: plan.tip, href: addonRoute, action: "Zindan addonları" },
      supplies: { text: plan.supplies, tip: "Zindana girmeden çantanda ganimet için yer bırak." },
      dungeon: { text: "Grubunla bir zindanı tamamla", tip: hero.level >= 50 ? "İlk raid’in için gereken ekipmanları şimdiden araştır." : base.tip },
      group: { text: plan.raid, tip: "Raid saatini ve " + spec.name + " olarak görevini liderinle netleştir." },
      gear: { text: plan.gear, tip: "Yola çıkmadan önce tamirini yap ve iksirlerini al." }
    };
    return { ...base, ...personal[task.id] };
  }

  function suggestGoal() {
    const home = recommended();
    const target = hero ? home : chapters.findIndex((_, i) => tasks.some(t => t.chapter === i && !t.done));
    upcoming = tasks.find(t => t.chapter === target && !t.done);
    const here = target === current;
    const info = characterInfo();
    const place = stopName(home);
    const onTrack = current === home;
    const jump = byId("profile-shortcut");
    jump.textContent = hero
      ? [selectedProfile().name, info?.cls.name, info?.spec.name, "Seviye " + hero.level, place].filter(Boolean).join(" · ")
      : "Karakter seç";
    const hints = chapters.map(c => c.hint);
    if (info) {
      hints[1] = info.spec.name + " için Talent ağacını karakter kartından açabilirsin.";
      hints[2] = hero.level >= 50 && hero.level < 60
        ? "Raid’e hazırlanırken " + rolesFor(info.spec) + " ekipmanını hangi zindandan alabileceğine bak."
        : info.cls.name + " · " + info.spec.name + " ile gruptaki rolün " + rolesFor(info.spec) + ".";
      hints[3] = info.plan.raid + ". Raid saatini teyit et.";
    }
    byId("chapter-title").textContent = current === 2 && hero?.level >= 50 ? "Zindan hazırlığı" : chapters[current].title;
    byId("chapter-hint").textContent = hints[current];
    byId("chapter-index").textContent = stopName(current) + " · " + ranges[current] + ". seviye" + (hero && !onTrack ? " · Ön izleme" : "");
    const allDone = tasks.length && tasks.every(t => t.done);
    const label = byId("next-label");
    const title = byId("next-goal");
    const tip = byId("next-tip");
    guide.hidden = true;
    resume.hidden = true;
    if (upcoming) {
      const item = details(upcoming);
      label.textContent = "Sıradaki hedefin · " + stopName(target);
      title.toggleAttribute("data-user",upcoming.id.startsWith("custom-"));
      title.textContent = item.text;
      tip.textContent = item.tip || "Tamamladığında bu hedefi listende işaretle.";
      if (here && item.href) {
        guide.textContent = item.action;
        guide.href = item.href;
        guide.hidden = false;
      } else {
        resume.hidden = false;
        resume.textContent = here ? "Hedefi göster ↓" : ["Kampa dön", "Köye git", "Zindana git", "Kaleye git"][target];
      }
    } else {
      const empty = !tasks.some(t => t.chapter === home);
      label.textContent = hero ? "Seviyene uygun durak · " + place : "Yolculuğun";
      title.removeAttribute("data-user");
      title.textContent = allDone ? "Tüm hedeflerini tamamladın!" : empty ? "Kendi hedefini ekle" : place + " hedeflerini tamamladın!";
      tip.textContent = hero && home < 3 ? [ "10. seviyede Köy", "20. seviyede Zindan", "60. seviyede Kale" ][home] +
        " önerilecek. Dilersen şimdiden haritadan incele." : "Yeni bir hedef ekleyebilir veya diğer duraklara göz atabilirsin.";
      if (!onTrack) {
        resume.hidden = false;
        resume.textContent = "Durağıma dön";
      }
    }
    const index = tasks.filter(t => t.chapter === current).indexOf(upcoming);
    [...list.children].forEach((row, i) => row.classList.toggle("is-upcoming", i === index));
  }
  resume.addEventListener("click", () => {
    if (!upcoming) { showChapter(recommended()); input.focus(); return; }
    if (current !== upcoming.chapter) showChapter(upcoming.chapter);
    list.querySelector(".is-upcoming input")?.focus();
  });

  function updateProgress() {
    suggestGoal();
    const cleared = chapters.map((_, index) => {
      const group = tasks.filter(task => task.chapter === index);
      return group.length > 0 && group.every(task => task.done);
    });
    achievements.unlock(hero && "hero", cleared[0] && "camp", cleared[2] && "dungeon",
      cleared.every(Boolean) && "legend");
    const done = tasks.filter(task => task.done).length;
    const percent = tasks.length ? Math.floor(100 * done / tasks.length) : 0;
    byId("journey-percent").textContent = "%" + percent;
    byId("journey-ring").style.strokeDashoffset = 100 - percent;
    byId("dashboard-summary").textContent = tasks.length ? done + " / " + tasks.length + " görev tamamlandı" : "Henüz görev yok";
    byId("compass-needle").style.transform = "rotate(" + chapters[current].angle + "deg)";
    pins.forEach((pin, index) => {
      const group = tasks.filter(task => task.chapter === index);
      const count = group.filter(task => task.done).length;
      const complete = group.length > 0 && count === group.length;
      pin.setAttribute("aria-pressed", index === current);
      if (hero && recommended() === index) pin.setAttribute("aria-current", "step");
      else pin.removeAttribute("aria-current");
      pin.setAttribute("aria-label", stopName(index) + " · Seviye " + ranges[index] + " · " + count + "/" + group.length + " görev");
      pin.style.setProperty("--stop-progress", group.length ? count / group.length : 0);
      pin.classList.toggle("is-finished", complete);
      pin.querySelector("span").textContent = complete ? "✓" : index + 1;
      roads[index]?.classList.toggle("is-travelled", complete);
      if (index !== current) return;
      byId("chapter-progress").textContent = complete ? "✓ Durak tamamlandı" : count + " / " + group.length + " görev";
      byId("dashboard-empty").hidden = group.length > 0;
      byId("chapter-message").textContent = percent === 100 ? "Tüm görevler tamam!" : complete ? "Durak tamamlandı!" : "";
      byId("chapter-book").classList.toggle("is-finished", complete);
    });
    const atEnd = current === chapters.length - 1;
    byId("previous-chapter").disabled = current === 0;
    byId("next-chapter").querySelector("span").textContent = atEnd ? "Kampa dön" : "Sonraki durak";
  }

  function renderTasks() {
    list.replaceChildren();
    for (const task of tasks.filter(item => item.chapter === current)) {
      const item = document.createElement("li");
      const label = document.createElement("label");
      const box = document.createElement("input");
      box.type = "checkbox";
      if (hero && task.id === "next-talent") task.done = selectedProfile().reviewed.includes(reviewLevel());
      box.checked = task.done;
      const text = document.createElement("span");
      const itemInfo = details(task);
      if (task.id.startsWith("custom-")) text.dataset.user = "";
      text.textContent = itemInfo.text;
      label.append(box, text);
      item.append(label);
      box.addEventListener("change", () => {
        task.done = box.checked;
        if (hero && task.id === "next-talent") {
          const profile = selectedProfile();
          const at = reviewLevel();
          profile.reviewed = profile.reviewed.filter(n => n !== at);
          if (task.done) profile.reviewed.push(at);
        }
        updateProgress();
        save();
      });
      const route = itemInfo.href;
      if (route) {
        const link = document.createElement("a");
        link.href = route;
        link.className = "journal-link";
        link.title = "Rehberi aç";
        link.setAttribute("aria-label", itemInfo.text + " · Rehberi aç");
        if (task.id === "review-leveling") link.id = "task-leveling";
        item.append(link);
      }
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "×";
      remove.setAttribute("aria-label", itemInfo.text + " görevini sil");
      remove.title = "Görevi sil";
      remove.addEventListener("click", () => {
        const index = tasks.indexOf(task);
        removed = { task, index };
        tasks.splice(index, 1);
        renderTasks();
        save();
        undo.focus();
      });
      item.append(remove);
      list.append(item);
    }
    updateProgress();
  }

  // Haritadaki ışık, seçilen iki durak arasındaki eğrileri sırayla izler.
  let travelFrame;
  const beacon = byId("journey-light");
  beacon.style.filter = "drop-shadow(0 0 6px #ffba3b)";
  const trail = Array.from({length: 9}, (_, i) => {
    const dot = beacon.cloneNode(false);
    dot.removeAttribute("id");
    dot.setAttribute("r", 6 - i * .55);
    dot.setAttribute("fill", "#ffc452");
    beacon.before(dot);
    return dot;
  });
  let arrival;
  function travel(from, to) {
    const light = byId("journey-light");
    cancelAnimationFrame(travelFrame);
    arrival?.cancel();
    trail.forEach(dot => dot.setAttribute("opacity", 0));
    light.setAttribute("opacity", 0);
    if (from === to) return;
    const path = [...roads].slice(Math.min(from, to), Math.max(from, to));
    if (from > to) path.reverse();
    const lengths = path.map(segment => segment.getTotalLength());
    const start = performance.now();
    function draw(time) {
      const step = Math.max(0, (time - start) / (path.length === 1 ? 580 : 350));
      if (step >= path.length || !appearance.canMove()) {
        trail.forEach(dot => dot.setAttribute("opacity", 0));
        if (appearance.canMove()) {
          arrival = pins[to].querySelector("span").animate?.([
            { boxShadow:"0 0 0 0 #ffdd89" }, { boxShadow:"0 0 0 18px transparent" }
          ], { duration:480, easing:"ease-out" });
        }
        light.setAttribute("opacity", 0);
        return;
      }
      trail.forEach((dot, index) => {
        const offset = step - (index + 1) * .021;
        if (offset < 0) return;
        const segment = Math.floor(offset);
        const progress = offset - segment;
        const pos = path[segment].getPointAtLength(lengths[segment] * (from > to ? 1 - progress : progress));
        dot.setAttribute("cx", pos.x);
        dot.setAttribute("cy", pos.y);
        dot.setAttribute("opacity", .94 - index * .095);
      });
      const i = Math.floor(step);
      const fraction = from > to ? 1 - (step - i) : step - i;
      const point = path[i].getPointAtLength(fraction * lengths[i]);
      light.setAttribute("cx", point.x);
      light.setAttribute("cy", point.y);
      light.setAttribute("opacity", 1);
      travelFrame = requestAnimationFrame(draw);
    }
    travelFrame = requestAnimationFrame(draw);
  }

  function showChapter(index, animate = true) {
    if (!validIndex(index)) return;
    const previous = current;
    drafts[current] = input.value;
    current = index;
    const chapter = chapters[index];
    byId("chapter-book").style.setProperty("--scene", (index / 3 * 100) + "%");
    input.placeholder = chapter.example;
    input.value = drafts[current];
    clearError();
    renderTasks();
    if (!animate) return;
    save();
    if (appearance.canMove()) {
      travel(previous, current);
      dashboard.querySelector(".chapter-art").animate?.([
        { clipPath: "inset(0 90% 0 0)" }, { clipPath: "inset(0)" }
      ], { duration: 390, easing: "ease-out" });
      [...list.children].slice(0, 6).forEach((row, i) => row.animate?.([
        { opacity: 0, transform: "translateX(15px)" }, { opacity: 1, transform: "none" }
      ], { duration: 270, delay: 55 * Math.min(i, 4), fill: "backwards" }));
    }
  }

  pins.forEach((pin, index) => pin.addEventListener("click", () => {
    if (index !== current) showChapter(index);
    if (matchMedia("(max-width: 1000px)").matches) {
      byId("chapter-book").scrollIntoView({ block: "nearest" });
    }
  }));
  byId("previous-chapter").addEventListener("click", () => showChapter(current - 1));
  byId("next-chapter").addEventListener("click", () => showChapter((current + 1) % chapters.length));
  undo.addEventListener("click", () => {
    if (!removed) return;
    const { task, index } = removed;
    removed = null;
    tasks.splice(index, 0, task);
    showChapter(task.chapter);
    save("Görev geri alındı.");
    input.focus();
  });

  function clearError() {
    error.hidden = true;
    input.removeAttribute("aria-invalid");
  }
  input.addEventListener("input", clearError);
  byId("dashboard-task-form").addEventListener("submit", event => {
    event.preventDefault();
    const text = input.value.trim().replace(/\s+/g, " ");
    const duplicate = tasks.some(task => task.chapter === current && details(task).text.toLocaleLowerCase("tr") === text.toLocaleLowerCase("tr"));
    if (text.length < 3 || text.length > 100 || duplicate) {
      error.textContent = duplicate ? "Bu görev zaten listede." : "Görevini 3–100 karakterle yaz.";
      error.hidden = false;
      input.setAttribute("aria-invalid", "true");
      input.focus();
      return;
    }
    tasks.push({ id: "custom-" + Date.now(), text, chapter: current, done: false });
    input.value = "";
    clearError();
    renderTasks();
    save("Görev eklendi.");
    input.focus();
  });

  const resetDialog = byId("reset-dialog");
  byId("reset-dashboard").addEventListener("click", () => {
    resetDialog.returnValue = "";
    resetDialog.showModal();
  });
  resetDialog.addEventListener("close", () => {
    if (resetDialog.returnValue !== "reset") return;
    tasks = starterTasks();
    if (hero) {
      profiles[active] = makeProfile(hero, selectedProfile().name, tasks);
    }
    removed = null;
    input.value = "";
    drafts.fill("");
    storageBlocked = false;
    showChapter(hero ? recommended() : 0);
    save("Görevler sıfırlandı.");
  });

  function showAddons() {
    const catalog = getAddonCatalog();
    let saved;
    try {
      const ids = JSON.parse(localStorage.getItem(addonStorageKey) || "[]");
      saved = catalog.filter(item => Array.isArray(ids) && ids.includes(item.id));
    } catch {
      byId("journal-addons").textContent = "Addon listen okunamadı.";
      return;
    }
    if (saved.length >= 5) achievements.unlock("pack");
    byId("journal-addons").textContent = saved.length
      ? saved.slice(0, 2).map(item => item.name).join(", ") + (saved.length > 2 ? " +" + (saved.length - 2) : "")
      : "Beğendiğin addonları burada bul.";
    const link = byId("journal-addon-link");
    link.textContent = saved.length ? "Listem (" + saved.length + ")" : "Keşfet";
    link.href = saved.length ? "addons.html?stage=saved#addon-selection" : "addons.html#addon-selection";
    setAddonArt(byId("journal-addon-art"), saved[0]?.art ?? 2);
  }
  window.addEventListener("pageshow", showAddons);
  window.addEventListener("storage", event => {
    if (!event.key || event.key === addonStorageKey) showAddons();
  });

  // Rehberdeki sınıf ve uzmanlık kimliklerini doğrudan kullan.
  const heroDialog = byId("hero-dialog");
  const classSelect = byId("hero-class");
  const specSelect = byId("hero-spec");
  const level = byId("hero-level");
  const edit = byId("edit-hero");
  let classes = [];

  const slider = byId("hero-range");
  let plans = [];
  let planStatus = "Talent önerisi yükleniyor…";

  function paintSpec(element, cls, specialization) {
    const { atlas, row, column } = portraits[cls][specialization];
    element.classList.add("has-spec");
    element.style.backgroundImage = "url(img/characters/spec-portraits-" + atlas + ".webp)";
    element.style.backgroundPosition = column * 50 + "% " + row * 50 + "%";
  }
  function nextPoint(cls, specialization, value) {
    const route = plans.find(c => c.id === cls)?.specializations.find(s => s.id === specialization);
    const next = Math.max(value + 1, 10);
    if (value === 60) return "Seviye sınırına ulaştın. 51 puanın dağılımını incele.";
    if (!route) return planStatus;
    if (route.reset?.level === next) return next + ". seviyede rehber 31 puanı yeniden dağıtmayı öneriyor.";
    const group = route.groups.find(g => g.start <= next && g.end >= next);
    return group ? next + ". seviye önerisi · " + group.talent + " (" + group.tree + ")" : "Dağılımı Talent ağacından incele.";
  }
  const rolesFor = spec => spec.roles.map(role => ({ tank: "Tank", healer: "Healer", dps: "DPS" })[role]).join(" / ");
  function previewHero() {
    const cls = classes.find(c => c.id === classSelect.value);
    const spec = cls?.specializations.find(s => s.id === specSelect.value);
    if (!spec) return;
    paintSpec(byId("hero-preview"), cls.id, spec.id);
    byId("hero-name").textContent = cls.name + " · " + spec.name;
    byId("hero-role").textContent = rolesFor(spec) + (level.validity.valid ? " · " + stopName(stopFor(level.valueAsNumber)) : "");
    byId("hero-example").textContent = level.validity.valid ? nextPoint(cls.id, spec.id, level.valueAsNumber) : "1–60 arasında bir seviye gir.";
  }
  async function loadPlans() {
    try {
      const response = await fetch("data/leveling.json");
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (!Array.isArray(data.classes)) throw new Error();
      plans = data.classes;
    } catch {
      planStatus = "Talent önerisi yüklenemedi.";
    }
    if (classes.length) showHero();
    if (heroDialog.open) previewHero();
  }
  function changeLevel(value) {
    if (!hero || value < 1 || value > 60) return;
    hero.level = value;
    syncHero();
    save("Seviyen bu tarayıcıya kaydedildi.");
  }
  slider.addEventListener("input", () => changeLevel(slider.valueAsNumber));
  byId("hero-down").addEventListener("click", () => changeLevel(hero.level - 1));
  byId("hero-up").addEventListener("click", () => changeLevel(hero.level + 1));
  level.addEventListener("input", previewHero);

  function syncHero() {
    const talentTask = tasks.find(t => t.id === "next-talent");
    if (talentTask) talentTask.done = selectedProfile().reviewed.includes(reviewLevel());

    showHero();
    const stop = recommended();
    if (current !== stop) showChapter(stop);
    else renderTasks();
  }

  function showHero() {
    if (!hero) {
      byId("journal-hero").textContent = "Karakterim";
      byId("hero-hint").textContent = "Uzmanlığını ve seviyeni seç, sıradaki Talent önerini gör.";
      byId("hero-controls").hidden = true;
      byId("hero-link").hidden = true;
      byId("hero-link").href = "leveling.html";
      byId("hero-plan").textContent = "";
      const portrait = byId("journal-portrait");
      portrait.classList.remove("has-spec");
      portrait.style.removeProperty("background-image");
      portrait.style.removeProperty("background-position");
      edit.textContent = "Karakter seç";
      return;
    }
    const chosen = classes.find(entry => entry.id === hero?.class);
    const spec = chosen?.specializations.find(entry => entry.id === hero.spec);
    if (!spec || !Number.isInteger(hero.level) || hero.level < 1 || hero.level > 60) return;
    byId("journal-hero").textContent = [selectedProfile().name, chosen.name, spec.name].filter(Boolean).join(" · ");
    byId("hero-hint").textContent = "Seviye " + hero.level + " · " + rolesFor(spec) + " · " + Math.max(0, hero.level - 9) + " Talent puanı";
    paintSpec(byId("journal-portrait"), chosen.id, spec.id);
    byId("hero-controls").hidden = false;
    slider.value = hero.level;
    slider.style.setProperty("--filled", (hero.level - 1) / 59 * 100 + "%");
    byId("hero-down").disabled = hero.level === 1;
    byId("hero-up").disabled = hero.level === 60;
    byId("hero-plan").textContent = nextPoint(chosen.id, spec.id, hero.level);
    const link = byId("hero-link");
    link.href = "leveling.html#" + new URLSearchParams(hero);
    link.hidden = false;
    if (byId("task-leveling")) byId("task-leveling").href = link.href;
    edit.textContent = "Düzenle";
    suggestGoal();
  }
  const chooser = byId("profile-list");
  const nickname = byId("profile-name");
  const deleteProfile = byId("delete-profile");
  const deleteDialog = byId("delete-dialog");
  // Seçilen kayıt sabit kalır. Sadece yeni karakter seçeneğinin değeri -1.
  function updateSpecs() {
    const chosen = classes.find(c => c.id === classSelect.value);
    specSelect.replaceChildren(...chosen.specializations.map(item => new Option(item.name, item.id)));
  }
  function populateProfile(index) {
    const profile = profiles[index];
    byId("hero-heading").textContent = profile ? "Karakteri düzenle" : "Yeni karakter";
    byId("profile-help").textContent = profile
      ? "Adını, sınıfını veya uzmanlığını değiştirdiğinde görevlerin korunur."
      : "Kaydettikten sonra bu karakterin görevlerini ayrı takip edebilirsin.";
    byId("save-profile").textContent = profile ? "Kaydet" : "Oluştur";
    deleteProfile.hidden = !profile;
    classSelect.value = profile?.hero.class || classes[0].id;
    updateSpecs();
    if (profile) specSelect.value = profile.hero.spec;
    nickname.value = profile?.name || "";
    level.value = profile?.hero.level || 1;
    previewHero();
  }
  function populateChooser() {
    const options = profiles.map((p, index) => {
      const cls = classes.find(c => c.id === p.hero.class);
      const spec = cls.specializations.find(s => s.id === p.hero.spec);
      return new Option([p.name, cls.name, spec.name, "Sv. " + p.hero.level].filter(Boolean).join(" · "), index);
    });
    // Önceden oluşturulan isimsiz ve aynı özellikteki kayıtlar da ayırt edilebilsin.
    const labels = options.map(option => option.text);
    options.forEach((option, index) => {
      if (labels.indexOf(option.text) !== labels.lastIndexOf(option.text)) {
        option.text = "#" + (index + 1) + " · " + option.text;
      }
    });
    chooser.replaceChildren(...options, new Option("+ Yeni karakter", "-1"));
    chooser.value = String(active);
    byId("profile-picker").hidden = !profiles.length;
    populateProfile(active);
  }
  chooser.addEventListener("change", () => {
    populateProfile(Number(chooser.value));
    if (chooser.value === "-1") nickname.focus();
  });
  async function loadHeroes() {
    edit.disabled = true;
    byId("profile-shortcut").disabled = true;
    edit.textContent = "Yükleniyor…";
    try {
      const response = await fetch("data/characters.json");
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (!data.classes?.length || !data.classes.every(entry => getClassPositions()[entry.id] && entry.specializations?.length)) throw new Error();
      classes = data.classes;
      classSelect.replaceChildren(...classes.map(item => new Option(item.name, item.id)));
      showHero();
      renderTasks();
    } catch {
      classes = [];
      byId("hero-hint").textContent = "Sınıflar yüklenemedi.";
      edit.textContent = "Tekrar dene";
    } finally {
      edit.disabled = false;
      byId("profile-shortcut").disabled = false;
    }
  }
  edit.addEventListener("click", async () => {
    if (!classes.length) await loadHeroes();
    if (!classes.length) return;
    populateChooser();
    heroDialog.showModal();
  });
  byId("profile-shortcut").addEventListener("click", () => edit.click());
  classSelect.addEventListener("change", () => { updateSpecs(); previewHero(); });
  specSelect.addEventListener("change", previewHero);
  byId("cancel-hero").addEventListener("click", () => heroDialog.close());

  function activateProfile(index, message) {
    const previous = hero;
    active = index;
    hero = selectedProfile()?.hero || null;
    tasks = selectedProfile()?.tasks || starterTasks();
    if (previous !== hero) {
      removed = null;
      drafts.fill("");
      input.value = "";
      clearError();
      byId("journal-removal").hidden = true;
    }
    heroDialog.close();
    if (hero) syncHero();
    else {
      showHero();
      showChapter(0, false);
    }
    save(message);
  }

  deleteProfile.addEventListener("click", () => {
    if (!profiles[Number(chooser.value)]) return;
    byId("delete-name").textContent = siteLanguage.source(chooser.selectedOptions[0]);
    deleteDialog.returnValue = "";
    deleteDialog.showModal();
  });
  deleteDialog.addEventListener("close", () => {
    const index = Number(chooser.value);
    if (deleteDialog.returnValue !== "delete" || !profiles[index]) return;
    const previous = selectedProfile();
    profiles.splice(index, 1);
    const next = profiles.indexOf(previous);
    activateProfile(next >= 0 ? next : Math.min(index, profiles.length - 1), "Karakter silindi.");
  });

  byId("hero-form").addEventListener("submit", event => {
    event.preventDefault();
    const index = Number(chooser.value);
    const character = { class: classSelect.value, level: level.valueAsNumber, spec: specSelect.value };
    const name = nickname.value.trim();
    if (index === -1) {
      const items = profiles.length ? starterTasks() : tasks;
      profiles.push(makeProfile(character, name, items));
      activateProfile(profiles.length - 1, "Karakter oluşturuldu.");
    } else {
      // Görevler, Talent işaretleri ve seviye bu kayda ait kalır.
      profiles[index].name = name;
      Object.assign(profiles[index].hero, character);
      activateProfile(index, "Karakter kaydedildi.");
    }
  });

  showChapter(current, false);
  loadHeroes();
  loadPlans();
}

// Panel ve rehber aynı addon listesini ve görsel koordinatlarını paylaşır.
const addonStorageKey = "wow-classic-hub.addons.v1";

function setAddonArt(node, art) {
  node.classList.toggle("addon-extra-art", art >= 9);
  if (art >= 9) {
    const tile = art - 9;
    node.style.setProperty("--icon-x", ["0.8%", "33.6%", "66.4%", "99.2%"][tile % 4]);
    node.style.setProperty("--icon-y", ["1.2%", "50%", "98.8%"][Math.floor(tile / 4)]);
    return;
  }
  node.style.setProperty("--icon-x", ["1%", "50%", "99%"][art % 3]);
  node.style.setProperty("--icon-y", ["1%", "49%", "99%"][Math.floor(art / 3)]);
}

function getAddonCatalog() {
  return [
    {
      id: "questie", name: "Questie", topic: "Görev takibi", art: 0, groups: ["picks", "map"], keywords: "quest görev",
      description: "Görevi nereden alacağını, hedefleri ve görevi kime teslim edeceğini haritada gösterir.",
      question: "Görev için gereken son yaratığı bulamadın mı?",
      example: "Haritada görev simgesinin üzerine gel. Hedefin bulunduğu bölgeyi kontrol et. Görev tamamlanınca teslim işaretine git.",
      extra: ["Elle kurulum için QuestieDB", "questiedb"]
    },
    {
      id: "plater-nameplates", name: "Plater Nameplates", topic: "Düşman can barları", art: 9,
      groups: ["picks", "ui"], keywords: "isim plakası aggro tehdit",
      description: "Düşmanların başındaki can barlarını düzenler. Renklerden hangi düşmanın sana saldırdığını daha kolay anlarsın.",
      question: "Kalabalık bir grupta hedefini kaybediyor musun?",
      example: "Savaş dışında barları küçült, savaşta büyüt. Tehdit renklerini rolüne göre ayarla. Tankla DPS için aynı renk farklı anlamlara gelebilir."
    },
    {
      id: "pawn", name: "Pawn", topic: "Eşya karşılaştırma", art: 10,
      groups: ["picks", "gear"], keywords: "item ekipman zırh silah stat upgrade",
      description: "Yeni eşyayı üzerindekiyle karşılaştırır. Seçtiğin role göre hangi parçanın daha iyi olabileceğini gösterir.",
      question: "İki görev ödülü arasında mı kaldın?",
      example: "Rolüne uygun özellik ağırlıklarını seç ve imleci ödüllerin üzerine getir. Örneğin %8 artış, eşyanın puanını anlatır. Bu, hasarının da %8 artacağı anlamına gelmez."
    },
    {
      id: "titan-panel", name: "Titan Panel", topic: "Bilgi çubuğu", art: 11,
      groups: ["ui"], keywords: "titanbar titan bar fps xp gold para",
      description: "Altınını, boş çanta yerini, konumunu ve deneyim puanını ekranın üstünde veya altında ince bir çubukta toplar.",
      question: "Görev yaparken çantanda ne kadar yer kaldığını merak mı ediyorsun?",
      example: "Çubuğu üste taşı. Çanta, altın ve deneyim göstergelerini açık bırak. Haritada koordinatların zaten görünüyorsa konum göstergesini kapatabilirsin."
    },
    {
      id: "bartender4", name: "Bartender4", topic: "Yetenek çubukları", art: 12,
      groups: ["ui"], keywords: "bar tuş kısayol actionbar",
      description: "Yetenek çubuklarını taşıyabilir, küçültebilir ve tuşlarını değiştirebilirsin. Sık kullandığın beceriler gözünün önünde kalır.",
      question: "Ekranın altı simgelerle mi doldu?",
      example: "Sohbete /bt yaz. Savaşta kullandığın becerileri ortaya, binek ve meslekleri daha küçük bir yan çubuğa taşı. Tuş atamak için /kb yaz."
    },
    {
      id: "omni-cc", name: "OmniCC", topic: "Bekleme süreleri", art: 13,
      groups: ["ui"], keywords: "cooldown sayaç",
      description: "Yetenek ve eşya simgelerinin üzerine kalan süreyi yazar. Bir büyüyü tekrar ne zaman kullanacağını tek bakışta görürsün.",
      question: "Sıradaki büyüyü kesmeye yetişir misin?",
      example: "Kesme yeteneğinin simgesindeki sayaca bak. Süre yetmeyecekse gruptan birinin sırayı almasını iste. Aynı sayıyı iki kez görürsen diğer sayacı kapat."
    },
    {
      id: "sexymap", name: "SexyMap", topic: "Mini harita görünümü", art: 14,
      groups: ["map"], keywords: "minimap arayüz çerçeve",
      description: "Mini haritanın çerçevesini ve konumunu değiştirir. Etrafındaki düğmeleri yalnızca imleci yaklaştırınca gösterebilirsin.",
      question: "Haritanın etrafı addon simgeleriyle mi dolu?",
      example: "Sade bir çerçeve seç. Düğmeleri imleç üzerine gelince görünecek şekilde ayarla. İmleci çektiğinde haritanın çevresi yeniden boşalır."
    },
    {
      id: "tomtom", name: "TomTom", topic: "Yol tarifi", art: 15,
      groups: ["map"], keywords: "yön ok koordinat navigasyon rota",
      description: "Haritada işaretlediğin hedefin yönünü bir okla gösterir. Yürürken sürekli haritayı açmana gerek kalmaz.",
      question: "Arkadaşın sana 42, 65 koordinatını mı verdi?",
      example: "Aynı bölgedeysen sohbete /tway 42 65 Buluşma yaz. Ok hedefin yönünü gösterir. Dağ veya nehir varsa geçidi kendin seçmen gerekir."
    },
    {
      id: "atlasloot-classic-fork", name: "AtlasLoot Classic", topic: "Boss ganimetleri", art: 16,
      groups: ["gear"], keywords: "item loot drop dungeon raid silah zırh",
      description: "Hangi boss’tan hangi eşyaların düşebileceğini gösterir. İstediğin silah için hangi dungeon’a gideceğini önceden seçebilirsin.",
      question: "Yeni silah ararken hangi gruba katılmalısın?",
      example: "Dungeon listesinden girebileceğin yerleri aç. Boss’ların ganimetlerini karşılaştır ve istediğin silahı favorilerine ekle. İndirme bağlantısı Classic Era destekli AtlasLoot Classic (fork) sürümünü açar."
    },
    {
      id: "auctionator", name: "Auctionator", topic: "Pazar fiyatları", art: 17,
      groups: ["gear"], keywords: "altın ticaret satış müzayede auction house ah fiyat",
      description: "Müzayede evindeki fiyatları tarar. Bir eşyanın üzerine geldiğinde son taramadaki değerini görürsün.",
      question: "Topladığın madenleri satıcıya vermeli misin?",
      example: "Müzayede evinde Auctionator sekmesinden Full Scan’i çalıştır. Cevherin birim fiyatını satıcının teklifiyle karşılaştır. Eski taramalardaki fiyatlar değişmiş olabilir."
    },
    {
      id: "leatrix-plus", name: "Leatrix Plus", topic: "Satış ve tamir", art: 18,
      groups: ["comfort"], keywords: "otomatik satıcı gri çöp repair yazı",
      description: "Gri eşyaları satmayı ve ekipmanını tamir etmeyi otomatikleştirir. Görev metinlerini büyütmek gibi küçük ayarları da tek yerde toplar.",
      question: "Kasabaya her dönüşünde aynı işlemleri mi yapıyorsun?",
      example: "Sohbete /ltp yaz. Otomatik satış ve tamiri ayrı ayrı açabilirsin. Tamir için uygun bir satıcıya gitmen ve yeterli paran olması gerekir."
    },
    {
      id: "whats-training", name: "What’s Training?", topic: "Sınıf eğitmeni", art: 19,
      groups: ["comfort"], keywords: "trainer yetenek büyü skill eğitim",
      description: "Büyü kitabında eğitmenden öğrenebileceğin yetenekleri gösterir. Şehre dönmeye değip değmeyeceğine karar vermeni kolaylaştırır.",
      question: "Seviye atladın, hemen eğitmene gitmeli misin?",
      example: "Büyü kitabındaki listeye bak. Sık kullandığın bir büyünün yeni seviyesi açıldıysa uğra. Diğerlerini bir sonraki şehir ziyaretine bırakabilirsin."
    },
    {
      id: "immersion", name: "Immersion", topic: "Görev diyalogları", art: 20,
      groups: ["comfort"], keywords: "npc hikaye diyalog konuşma arayüz",
      description: "Uzun görev metinlerini portreli, kısa diyaloglar hâlinde sunar. Hikâyeyi takip ederken oyun dünyası görünür kalır.",
      question: "Görevleri okumadan kabul ettiğini mi fark ettin?",
      example: "Bir karakterle konuşup diyaloğu kendi hızında ilerlet. Görevleri otomatik kabul eden bir ayarın varsa kapat ki konuşmaları kaçırmayasın."
    },
    {
      id: "leatrix-maps", name: "Leatrix Maps", topic: "Harita", art: 1, groups: ["map"], keywords: "harita koordinat",
      description: "Haritana koordinatları, uçuş noktalarını ve dungeon girişlerini ekler. Hangi işaretleri göreceğini sen seçersin.",
      question: "Grubun buluşma noktasını “42, 65” diye mi yazdı?",
      example: "Koordinatları etkinleştir. Haritada imleci o değerlere getir ve kendi konumunla karşılaştır. İkinizin de aynı bölgenin haritasına baktığından emin ol."
    },
    {
      id: "baganator", name: "Baganator", topic: "Çanta düzeni", art: 2, groups: ["gear"], keywords: "bag envanter",
      description: "Tüm çantalarını tek pencerede toplar. Eşyaları türüne göre ayırabilir veya adını yazarak arayabilirsin.",
      question: "Çantaların dolu, iksirlerin nerede?",
      example: "Arama kutusuna iksirin adını yaz. Eşleşen eşyaları bir arada görürsün. Benzer eşyaları sık arıyorsan kategori görünümünü dene.",
      extra: ["Gerekli ek paket · Syndicator", "syndicator"]
    },
    {
      id: "deadly-boss-mods", name: "Deadly Boss Mods", topic: "Boss uyarıları", art: 6, stages: ["dungeon", "raid"],
      description: "DBM, boss’un önemli yeteneklerini sayaç ve sesli uyarılarla haber verir. Saldırı gelmeden pozisyon almanı kolaylaştırır.",
      question: "Alan saldırısı başlamadan ne zaman hareket etmelisin?",
      example: "Sayaç azaldığında güvenli bir yer seç. Uyarı geldiğinde saldırı alanından çık. DBM kuruluysa gireceğin içerik için gereken modülün de etkin olduğunu kontrol et.",
      dungeon: ["Dungeon modülü", "deadly-boss-mods-dbm-dungeons"],
      raid: ["Classic Era raid modülü", "dbm-vanilla"]
    },
    {
      id: "threatclassic2", name: "ThreatClassic2", topic: "Tehdit takibi", art: 4, stages: ["dungeon"],
      description: "Seçtiğin düşmanın tehdit listesini gösterir. DPS oynarken düşmanın tanktan sana dönmek üzere olduğunu fark edebilirsin.",
      question: "Düşman neden sürekli sana dönüyor?",
      example: "Tehdit seviyen tankınkine yaklaştığında saldırılarını yavaşlat. Tank yeniden fark açınca devam et. Hedef değiştirdiğinde yeni düşmanın listesini kontrol et."
    },
    {
      id: "details", name: "Details!", topic: "Savaş analizi", art: 3, stages: ["dungeon"],
      description: "Savaşta verdiğin hasarı ve yaptığın iyileştirmeyi gösterir. Ölüm kaydından son darbeleri inceleyebilirsin.",
      question: "Boss dövüşünde tank bir anda mı düştü?",
      example: "Dövüşten sonra son karşılaşmanın ölüm kaydını aç. Tankın hangi saldırılardan ne kadar hasar aldığını inceleyip bir sonraki denemede savunma zamanlamasını planlayın."
    },
    {
      id: "decursive", name: "Decursive", topic: "Zararlı etkiler", art: 5, stages: ["dungeon"],
      description: "Sınıfının kaldırabildiği zararlı etkileri grup üyeleri üzerinde işaretler. İlgili kutuya tıklayarak temizleme büyünü kullanabilirsin.",
      question: "Aynı anda birkaç kişiye lanet mi geldi?",
      example: "Lanet kaldırabilen bir sınıf oynuyorsan işaretlenen oyuncuları kontrol et. Menzilindeki öncelikli hedefin kutusuna tıklayarak büyünü kullan."
    },
    {
      id: "method-raid-tools", name: "Method Raid Tools", topic: "Ekip düzeni", art: 7, stages: ["raid"],
      description: "Raid liderinin paylaştığı görevleri ekranda tutar. Hangi sırada kimin hangi yeteneği kullanacağını takip edersin.",
      question: "İkinci kesme sırası kime aitti?",
      example: "Liderin paylaştığı notta kendi adını ve sıranı kontrol et. Önündeki oyuncu boss’un büyüsünü kestikten sonra sıradaki büyü için hazır bekle."
    },
    {
      id: "nova-world-buffs", name: "Nova World Buffs", topic: "Raid hazırlığı", art: 8, stages: ["raid"],
      description: "World buff adı verilen geçici güçlendirmelerin ne zaman yenileneceğini gösterir. Raid öncesi hangi bölgeye uğrayacağını planlarsın.",
      question: "Raid öncesi Songflower almaya vakit var mı?",
      example: "Sohbete /sf map yazıp haritadaki sayaçlara bak. Yenilenme süresini yolculuk süren ve raid saatinle karşılaştır."
    }
  ];
}

function initializeAddonGuide() {
  const guide = document.querySelector(".addon-page");
  if (!guide) return;
  const addons = getAddonCatalog();
  const beginnerTips = {
    picks: "İlk görevlerin için Questie, daha net can barları için Plater, iki eşya arasında kaldığında Pawn işine yarar.",
    ui: "Bilgileri Titan Panel’de topla, yetenek çubuklarını Bartender4 ile düzenle. Düşmanları ayırt etmekte zorlanıyorsan Plater ile başla.",
    map: "Görevleri Questie ile bul. Dünya haritası için Leatrix Maps’i, mini harita için SexyMap’i seç. Koordinata gitmek için TomTom’u kullan.",
    gear: "Hangi eşyayı takacağına Pawn ile karar verebilir, nereden düştüğünü AtlasLoot’ta bulabilirsin. Satmadan önce Auctionator ile fiyatına bak.",
    comfort: "Şehre dönmeden önce öğrenebileceğin büyülere bak. Satış ve tamiri hızlandırmak için Leatrix Plus’ı, görevleri okumak için Immersion’ı dene.",
    all: "Hepsini kurman gerekmiyor. İlgini çekenleri kartın köşesindeki yer imiyle listene ekleyebilirsin."
  };
  const tips = {
    dungeon: "İlk dungeon için DBM ile başla. Tank ve DPS için tehdit takibi, zararlı etkileri kaldırabilen sınıflar için Decursive faydalı.",
    raid: "Önce ekibinin istediği addonları sor. DBM’nin raid modülünü kontrol et. Dungeon’da kullandığın tehdit ve hasar takibi burada da işine yarar."
  };
  const grid = guide.querySelector("#addon-grid");
  const tip = guide.querySelector("#addon-tip");
  const count = guide.querySelector("#addon-count");
  function packItem(button) {
    const art = button.closest(".addon-card").querySelector(".addon-item-art");
    const bag = guide.querySelector(".addon-list-button svg");
    const end = bag.getBoundingClientRect();
    const start = art.getBoundingClientRect();
    const visible = end.top >= 0 && end.bottom <= innerHeight && start.bottom > 0;
    const badge = art.cloneNode(false);
    const x = visible ? start.left + start.width / 2 : innerWidth - 36;
    const y = visible ? start.top + start.height / 2 : 85;
    const dx = visible ? end.left + end.width / 2 - x : 0;
    const dy = visible ? end.top + end.height / 2 - y : -42;
    Object.assign(badge.style, { position:"fixed", left:x-21+"px", top:y-21+"px",
      width:"42px", height:"42px", zIndex:999, pointerEvents:"none", boxShadow:"0 0 16px #ffc263" });
    document.body.append(badge);
    const flight = badge.animate([
      {transform:"scale(.8)",opacity:0},
      {transform:"translate("+dx*.45+"px,"+(dy*.45-24)+"px)",opacity:1,offset:.45},
      {transform:"translate("+dx+"px,"+dy+"px) scale(.28)",opacity:0}
    ], {duration:510,easing:"ease-in-out"});
    flight.onfinish = flight.oncancel = () => badge.remove();
    const target = visible ? bag : button;
    target.animate([{transform:"none"},{transform:"rotate(-12deg) scale(1.2)"},
      {transform:"rotate(9deg)"},{transform:"none"}],{delay:340,duration:300});
  }

  const notice = guide.querySelector("#addon-notice");
  const buttons = guide.querySelectorAll("[data-stage]");
  const modal = guide.querySelector("#addon-example");
  const key = addonStorageKey;
  const requestedStage = new URLSearchParams(location.search).get("stage");
  let stage = ["saved", "dungeon", "raid"].includes(requestedStage) ? requestedStage : "start";
  let lastStage = stage === "saved" ? "start" : stage;
  let group = "picks";
  const tools = guide.querySelector("#addon-tools");
  const filters = tools.querySelectorAll("[data-group]");
  const search = tools.querySelector("#addon-search");
  let saved = new Set();
  try {
    const ids = JSON.parse(localStorage.getItem(key) || "[]");
    if (Array.isArray(ids)) saved = new Set(ids.filter(id => addons.some(item => item.id === id)));
  } catch {
    notice.textContent = "Kayıtlar okunamadı. Yeni bir listeyle devam edebilirsin.";
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function download(label, slug, name) {
    const link = element("a", "addon-download", label);
    link.href = "https://www.curseforge.com/wow/addons/" + slug;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", name + " · " + label + " (yeni sekme)");
    return link;
  }

  function fillLinks(container, item) {
    container.replaceChildren(download("CurseForge’dan indir", item.id, item.name));
    if (item.extra) container.append(download(...item.extra, item.name));
    // Kayıtlı listede ortak DBM kartı her iki modüle de erişim sağlar.
    for (const mode of ["dungeon", "raid"]) {
      if (item[mode] && (stage === "saved" || stage === mode)) {
        container.append(download(...item[mode], item.name));
      }
    }
  }

  function showExample(item) {
    setAddonArt(modal.querySelector(".addon-item-art"), item.art);
    modal.querySelector("#example-title").textContent = item.name;
    modal.querySelector("#example-question").textContent = item.question;
    modal.querySelectorAll("[data-sample]").forEach(sample => {
      sample.hidden = sample.dataset.sample !== item.id;
    });
    modal.querySelector("#example-answer").textContent = item.example;
    fillLinks(modal.querySelector(".addon-links"), item);
    modal.showModal();
  }

  function updateSaveButton(button, item) {
    const active = saved.has(item.id);
    button.setAttribute("aria-pressed", String(active));
    button.setAttribute("aria-label", item.name + " · Listeme ekle");
    button.title = active ? "Listemden çıkar" : "Listeme ekle";
    if (saved.size >= 5) achievements.unlock("pack");
    count.textContent = saved.size;
  }

  function toggleSaved(item, button, index) {
    if (saved.has(item.id)) saved.delete(item.id);
    else saved.add(item.id);
    try {
      localStorage.setItem(key, JSON.stringify([...saved]));
      notice.textContent = "";
    } catch {
      notice.textContent = "Tarayıcı kayıt izni vermedi. Listen bu sayfa açıkken kullanılabilir.";
    }
    updateSaveButton(button, item);
    if (appearance.canMove()) {
      if (saved.has(item.id) && button.animate) packItem(button);
      count.animate?.([{transform: "scale(1.5)"}, {transform: "scale(1)"}], {duration: 260});
    }
    if (stage === "saved") {
      render();
      const remaining = grid.querySelectorAll(".addon-save");
      (remaining[Math.min(index, remaining.length - 1)] || guide.querySelector(".addon-list-button")).focus();
    }
  }

  function createCard(item, index) {
    const card = element("article", "addon-card");
    card.style.setProperty("--delay", Math.min(index, 3) * 55 + "ms");
    const header = element("div", "addon-card-head");
    const picture = element("div", "addon-item-art");
    picture.setAttribute("aria-hidden", "true");
    setAddonArt(picture, item.art);
    const copy = element("div", "addon-name");
    copy.append(element("p", "addon-topic", item.topic), element("h3", "", item.name));
    const save = element("button", "addon-save");
    save.type = "button";
    save.append(element("span", "addon-bookmark"));
    updateSaveButton(save, item);
    save.addEventListener("click", () => toggleSaved(item, save, index));
    header.append(picture, copy, save);
    const example = element("button", "addon-open", "Örneği gör");
    example.type = "button";
    example.setAttribute("aria-label", item.name + " için örneği gör");
    example.setAttribute("aria-haspopup", "dialog");
    example.addEventListener("click", () => showExample(item));
    const links = element("div", "addon-links");
    fillLinks(links, item);
    card.append(header, element("p", "addon-description", item.description), example, links);
    return card;
  }

  function normalizeSearch(value) {
    return value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/ı/g, "i").replace(/[^a-z0-9]/g, "");
  }

  function render() {
    buttons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.stage === stage)));
    if (saved.size >= 5) achievements.unlock("pack");
    count.textContent = saved.size;
    tools.hidden = stage !== "start";
    let list;
    if (stage === "start") {
      const term = normalizeSearch(search.value);
      filters.forEach(button => button.setAttribute("aria-pressed", String(!term && button.dataset.group === group)));
      list = addons.filter(item => {
        if (!item.groups) return false;
        if (!term) return group === "all" || item.groups.includes(group);
        const fields = [item.name, item.topic, item.keywords, item.description];
        return fields.some(field => field && (normalizeSearch(field).includes(term) || normalizeSearch(siteLanguage.translate(field)).includes(term)));
      });
      tip.textContent = beginnerTips[group];
      if (term) {
        tip.textContent = list.length ? list.length + " addon bulundu."
          : "Eşleşme bulunamadı. Başka bir ad dene veya yukarıdan bir kategori seç.";
      }
    } else if (stage === "saved") {
      list = addons.filter(item => saved.has(item.id));
      tip.textContent = saved.size ? "Bu tarayıcıda kaydettiğin addonlar. Listeden çıkarmak için yer imine tekrar bas."
        : "Listen boş. Bir oyun aşaması seçip istediğin addonun yer imi simgesine bas.";
    } else {
      list = addons.filter(item => item.stages?.includes(stage));
      tip.textContent = tips[stage];
    }
    grid.classList.toggle("addon-pairs", list.length === 4 || list.length === 2);
    grid.replaceChildren(...list.map(createCard));
  }

  search.addEventListener("input", render);
  filters.forEach(button => button.addEventListener("click", () => {
    group = button.dataset.group;
    search.value = "";
    render();
  }));
  buttons.forEach(button => button.addEventListener("click", () => {
    const next = button.dataset.stage;
    if (next === stage && stage !== "saved") return;
    if (next !== "saved") lastStage = next;
    stage = stage === next ? lastStage : next;
    render();
  }));
  guide.querySelector("#addon-close").addEventListener("click", () => modal.close());
  modal.addEventListener("click", event => {
    if (event.target !== modal) return;
    const box = modal.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) modal.close();
  });
  render();
}

function initializeHome() {
  const hero = document.querySelector(".home-hero");
  if (!hero) return;
  const controls = hero.querySelector(".scene-controls");
  const copy = hero.querySelector(".hero-copy");
  const title = copy.querySelector("h1");
  const note = copy.querySelector(".hero-note");
  const action = copy.querySelector(".button-link");
  const scenes = [
    [title.firstChild.textContent, title.lastChild.textContent, note.textContent, action.textContent, action.href],
    ["Alliance’ın ", "saflarına katıl.", "İnsan, cüce, gnom veya gece elfi. Paladin oynamak istiyorsan yolculuğun burada başlıyor.", "Alliance ırklarını gör →", "characters.html#faction=alliance"],
    ["Horde’un ", "izini sür.", "Ork, tauren, troll veya Undead. Shaman’ın element gücünü keşfetmek için bu tarafı seç.", "Horde ırklarını gör →", "characters.html#faction=horde"]
  ];
  controls.hidden = false;
  controls.addEventListener("click", event => {
    const button = event.target.closest("[data-scene]");
    if (!button || button.getAttribute("aria-pressed") === "true") return;
    const index = Number(button.dataset.scene);
    controls.querySelectorAll("[data-scene]").forEach(item => item.setAttribute("aria-pressed", String(button === item)));
    hero.querySelectorAll(".hero-image").forEach((image, i) => image.classList.toggle("current-scene", i === index));
    const [firstLine, secondLine, description, text, url] = scenes[index];
    title.firstChild.textContent = firstLine;
    title.lastChild.textContent = secondLine;
    note.textContent = description;
    action.href = url;
    action.textContent = text;
    copy.querySelector(".text-link").hidden = index !== 0;
    if (appearance.canMove()) {
      copy.animate?.([{opacity: 0, transform: "translateX(-16px)"}, {opacity: 1, transform: "none"}], {duration: 420});
    }
  });

  // Read the same local profile as the dashboard, without changing its tasks.
  const heading = document.querySelector("#journal-title");
  const summary = document.querySelector("#home-progress");
  const defaultTitle = heading.textContent;
  const defaultSummary = summary.textContent;
  function updateJournal() {
    heading.textContent = defaultTitle;
    summary.textContent = defaultSummary;
    try {
      const record = JSON.parse(localStorage.getItem("wowClassicHub.journal.v3"));
      const profile = record?.profiles?.[record.active];
      const tasks = profile?.tasks || record?.tasks;
      if (!Array.isArray(tasks)) return;
      const className = profile?.hero?.class;
      const name = profile?.name || (className && className[0].toUpperCase() + className.slice(1));
      heading.textContent = name ? name + " · Seviye " + profile.hero.level : "Kaldığın yerden devam et";
      summary.textContent = tasks.filter(item => item.done).length + " / " + tasks.length + " hedef tamamlandı.";
    } catch {
      // The default panel link also works without local storage.
    }
  }
  updateJournal();
  window.addEventListener("pageshow", updateJournal);
  window.addEventListener("storage", updateJournal);
}

function initializeFirstSteps() {
  const navigation = document.querySelector(".guide-nav");
  if (!navigation) return;
  const links = [...navigation.querySelectorAll("a")];
  const steps = links.map(link => document.getElementById(link.hash.slice(1)));
  const jump = navigation.querySelector("#step-jump");
  links.forEach(link => jump.add(new Option([...link.children].map(span => span.textContent).join(" · "), link.hash)));
  jump.addEventListener("change", () => { location.hash = jump.value; });
  jump.hidden = false;
  navigation.classList.add("has-jump");
  let lastStep = -1;
  function trackReading() {
    const threshold = window.innerHeight * 0.32;
    let index = 0;
    steps.forEach((step, i) => {
      if (step.getBoundingClientRect().top <= threshold) index = i;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) index = steps.length - 1;
    if (index === lastStep) return;
    lastStep = index;
    links.forEach((link, i) => {
      if (i === index) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
      steps[i].classList.toggle("reading", i === index);
    });
    jump.selectedIndex = index;
    navigation.querySelector("#step-count").textContent = (index + 1) + " / " + links.length;
    navigation.style.setProperty("--read", (index + 1) / links.length);
  }
  window.addEventListener("scroll", trackReading, {passive: true});
  window.addEventListener("resize", trackReading);
  window.addEventListener("pageshow", trackReading);
  trackReading();

  const quiz = document.querySelector(".realm-quiz");
  const choices = document.querySelectorAll(".realm-item");
  const pvp = quiz.querySelector("#realm-pvp");
  const rp = quiz.querySelector("#realm-rp");
  const result = quiz.querySelector("output");
  function recommendRealm() {
    const choice = choices[Number(pvp.checked) + 2 * Number(rp.checked)];
    const name = document.createElement("strong");
    name.textContent = choice.querySelector("dt").textContent;
    result.replaceChildren(name, " · ", siteLanguage.source(choice.querySelector("dd")));
  }
  quiz.hidden = false;
  quiz.addEventListener("change", recommendRealm);
  recommendRealm();
}

// Keep the controls and text still while the landscape follows the pointer.
function initializeHarbor(hero) {
  const water = document.createElement("div");
  water.className = "water-glints";
  for (let i = 0; i < 32; i++) {
    const light = document.createElement("i");
    Object.assign(light.style, {
      left: (i * 37 % 94) + "%", top: (i * 19 % 97) + "%",
      width: (10 + i * 13 % 32) + "px",
      animationDuration: (2.6 + i % 6 * .47) + "s",
      animationDelay: -(i * .73) + "s"
    });
    water.append(light);
  }
  hero.querySelector(".sea-air").append(water);
  hero.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || !appearance.canMove()) return;
    const rect = hero.getBoundingClientRect();
    hero.style.setProperty("--view-x", (.8 - 1.6 * (event.clientX - rect.left) / rect.width) + "%");
    hero.style.setProperty("--view-y", (.7 - 1.4 * (event.clientY - rect.top) / rect.height) + "%");
  });
  hero.addEventListener("pointerleave", () => {
    hero.style.removeProperty("--view-x");
    hero.style.removeProperty("--view-y");
  });
}
document.querySelectorAll(".home-hero").forEach(initializeHarbor);

// One short effect per selection. Changing specialization keeps the same portrait.
function showSelectionEffect(host, kind, previous) {
  host.querySelector(".selection-fx")?.remove();
  if (!appearance.canMove()) return;
  const layer = document.createElement("span");
  layer.className = "selection-fx fx-" + kind;
  layer.setAttribute("aria-hidden", "true");
  if (previous) {
    const cover = document.createElement("span");
    cover.className = "previous-hero";
    cover.style.backgroundImage = previous;
    layer.append(cover);
  }
  const amounts = { alliance: 2, horde: 22, hunter: 7, mage: 14, paladin: 5,
    priest: 8, warrior: 15, rogue: 5, warlock: 6, druid: 12, shaman: 4 };
  for (let i = 0; i < amounts[kind]; i++) {
    const mote = document.createElement("i");
    const edge = 3 + (i * 7 % 19);
    const x = kind === "horde" ? 3 + (i * 43 % 94) : i % 2 ? 100 - edge : edge;
    mote.style.left = x + "%";
    mote.style.top = (16 + i * 23 % 65) + "%";
    mote.style.setProperty("--sway", (i % 2 ? -1 : 1) * (6 + i * 9 % 21) + "px");
    mote.style.animationDelay = (i * 137 % 720) + "ms";
    layer.append(mote);
  }
  host.append(layer);
  setTimeout(() => layer.remove(), 3000);
}

// Permanent, browser-wide awards. Only store achievement IDs, never profile data.
const achievements = (() => {
  const key = "wowClassicHub.achievements.v1";
  const badges = [
    ["hero","🌱","İlk Adım","İlk karakterini kaydet.","First Step","Save your first character."],
    ["camp","🧭","Kâşif","Kamp görevlerini tamamla.","Explorer","Finish the Camp tasks."],
    ["study","📚","Bilgi Avcısı","Talent ağacında bir yeteneği aç.","Knowledge Seeker","Inspect a talent in the tree."],
    ["pack","🎒","Hazırlıklı Maceracı","Listene 5 farklı addon ekle.","Prepared Adventurer","Save 5 different addons."],
    ["dungeon","⚔️","Zindan Gezgini","Zindan görevlerini tamamla.","Dungeon Explorer","Finish the Dungeon tasks."],
    ["legend","👑","Azeroth Efsanesi","Dört durağı da tamamla.","Legend of Azeroth","Complete all four stops."]
  ];
  const earned = new Set();
  let board, toast, timer;
  let recent = [];
  const english = () => document.documentElement.lang === "en";
  function read() {
    try {
      const ids = JSON.parse(localStorage.getItem(key) || "[]");
      if (Array.isArray(ids)) for (const [id] of badges) if (ids.includes(id)) earned.add(id);
    } catch { /* Private browsing can block storage. */ }
  }
  function paint() {
    const en = english();
    if (toast) toast.textContent = (en ? "Achievement unlocked · " : "Başarım kazandın · ") +
      recent.map(b => b[1] + " " + b[en ? 4 : 2]).join(" · ");
    if (!board) return;
    const heading = document.createElement("h2");
    heading.textContent = (en ? "Achievements" : "Başarımlar") + " · " + earned.size + " / 6";
    const list = document.createElement("ul");
    for (const badge of badges) {
      const won = earned.has(badge[0]);
      const row = document.createElement("li");
      row.classList.toggle("earned", won);
      const icon = document.createElement("span");
      icon.setAttribute("aria-hidden","true");
      icon.textContent = badge[1];
      const title = document.createElement("strong");
      title.textContent = badge[en ? 4 : 2] + (won ? " ✓" : "");
      const status = won ? (en ? "Unlocked" : "Kazanıldı") : (en ? "Locked" : "Kilitli");
      row.setAttribute("aria-label", status + " · " + title.textContent + " · " + badge[en ? 5 : 3]);
      row.append(icon, title, badge[en ? 5 : 3]);
      list.append(row);
    }
    board.replaceChildren(heading,list);
  }
  function mount() {
    read();
    const bottom = document.querySelector(".journal-bottom");
    if (bottom) {
      board = document.createElement("section");
      board.className = "badge-shelf";
      board.dataset.user = "";
      bottom.before(board);
    }
    paint();
    document.addEventListener("site-language",paint);
    const refresh = () => { read(); paint(); };
    window.addEventListener("pageshow",refresh);
    window.addEventListener("storage",e => { if (e.key === key) refresh(); });
    document.addEventListener("close",e => {
      if (toast && e.target.contains(toast)) document.body.append(toast);
    },true);
  }
  function unlock(...ids) {
    if (!ids.some(id => id && !earned.has(id))) return;
    read();
    const fresh = badges.filter(b => ids.includes(b[0]) && !earned.has(b[0]));
    if (!fresh.length) return;
    fresh.forEach(b => earned.add(b[0]));
    try { localStorage.setItem(key,JSON.stringify([...earned])); } catch { /* Keep in memory. */ }
    clearTimeout(timer);
    recent = fresh;
    toast?.remove();
    toast = document.createElement("div");
    toast.className = "badge-toast";
    toast.dataset.user = "";
    toast.setAttribute("role","status");
    (document.querySelector("dialog[open]") || document.body).append(toast);
    paint();
    timer = setTimeout(() => { toast.remove(); toast = null; }, 3500);
  }
  return {mount,unlock};
})();
