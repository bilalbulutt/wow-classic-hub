document.addEventListener("DOMContentLoaded", () => {
  initializeMobileNavigation();
  initializeCharacterExplorer();
  initializeLevelingGuide();
  initializeAddonGuide();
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

  siteNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
}

function initializeCharacterExplorer() {
  const explorer = document.querySelector("#character-explorer");
  if (!explorer) return;

  const portraitCatalog = {
    factions: {
      alliance: "img/characters/alliance-landscape.webp",
      horde: "img/characters/horde-landscape.webp"
    },
    races: {
      human: { column: 0, row: 0 },
      dwarf: { column: 1, row: 0 },
      gnome: { column: 2, row: 0 },
      "night-elf": { column: 3, row: 0 },
      orc: { column: 0, row: 1 },
      tauren: { column: 1, row: 1 },
      troll: { column: 2, row: 1 },
      undead: { column: 3, row: 1 }
    },
    classes: {
      warrior: { column: 0, row: 0 },
      paladin: { column: 1, row: 0 },
      hunter: { column: 2, row: 0 },
      rogue: { column: 0, row: 1 },
      priest: { column: 1, row: 1 },
      shaman: { column: 2, row: 1 },
      mage: { column: 0, row: 2 },
      warlock: { column: 1, row: 2 },
      druid: { column: 2, row: 2 }
    },
    specializations: {
      warrior: {
        arms: { atlas: 1, column: 0, row: 0 },
        fury: { atlas: 1, column: 1, row: 0 },
        protection: { atlas: 1, column: 2, row: 0 }
      },
      paladin: {
        holy: { atlas: 1, column: 0, row: 1 },
        protection: { atlas: 1, column: 1, row: 1 },
        retribution: { atlas: 1, column: 2, row: 1 }
      },
      hunter: {
        "beast-mastery": { atlas: 1, column: 0, row: 2 },
        marksmanship: { atlas: 1, column: 1, row: 2 },
        survival: { atlas: 1, column: 2, row: 2 }
      },
      rogue: {
        assassination: { atlas: 2, column: 0, row: 0 },
        combat: { atlas: 2, column: 1, row: 0 },
        subtlety: { atlas: 2, column: 2, row: 0 }
      },
      priest: {
        discipline: { atlas: 2, column: 0, row: 1 },
        holy: { atlas: 2, column: 1, row: 1 },
        shadow: { atlas: 2, column: 2, row: 1 }
      },
      shaman: {
        elemental: { atlas: 2, column: 0, row: 2 },
        enhancement: { atlas: 2, column: 1, row: 2 },
        restoration: { atlas: 2, column: 2, row: 2 }
      },
      mage: {
        arcane: { atlas: 3, column: 0, row: 0 },
        fire: { atlas: 3, column: 1, row: 0 },
        frost: { atlas: 3, column: 2, row: 0 }
      },
      warlock: {
        affliction: { atlas: 3, column: 0, row: 1 },
        demonology: { atlas: 3, column: 1, row: 1 },
        destruction: { atlas: 3, column: 2, row: 1 }
      },
      druid: {
        balance: { atlas: 3, column: 0, row: 2 },
        "feral-combat": { atlas: 3, column: 1, row: 2 },
        restoration: { atlas: 3, column: 2, row: 2 }
      }
    }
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

  const applyPortrait = (element, atlasType, coordinates, label) => {
    const atlasClasses = [
      "portrait-race-atlas",
      "portrait-class-atlas",
      "portrait-spec-one-atlas",
      "portrait-spec-two-atlas",
      "portrait-spec-three-atlas"
    ];
    element.classList.remove(...atlasClasses);

    const columns = atlasType === "race" ? 4 : 3;
    const rows = atlasType === "race" ? 2 : 3;
    const columnPosition = coordinates.column / (columns - 1) * 100;
    const rowPosition = coordinates.row / (rows - 1) * 100;

    if (atlasType === "race") element.classList.add("portrait-race-atlas");
    if (atlasType === "class") element.classList.add("portrait-class-atlas");
    if (atlasType === "spec-1") element.classList.add("portrait-spec-one-atlas");
    if (atlasType === "spec-2") element.classList.add("portrait-spec-two-atlas");
    if (atlasType === "spec-3") element.classList.add("portrait-spec-three-atlas");

    element.style.backgroundPosition = `${columnPosition}% ${rowPosition}%`;
    element.setAttribute("role", "img");
    element.setAttribute("aria-label", label);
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
    image.src = portraitCatalog.factions[faction.id];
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

    copy.append(label, title, summary, prompt);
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
    applyPortrait(portrait, "race", portraitCatalog.races[race.id], `${race.name} için temsili özgün portre`);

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
    applyPortrait(portrait, "class", portraitCatalog.classes[classData.id], `${classData.name} sınıfı için temsili özgün portre`);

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

      const tag = document.createElement("li");
      tag.classList.add("race-tag", `race-tag-${race.factionId}`);
      tag.textContent = race.name;
      elements.raceTags.append(tag);
    });
  };

  const getSpecializationAtlas = (classId, specializationId) => {
    const coordinates = portraitCatalog.specializations[classId]?.[specializationId];
    if (!coordinates) return null;
    return { ...coordinates, type: `spec-${coordinates.atlas}` };
  };

  const createSpecializationChoice = (classData, specialization) => {
    const button = document.createElement("button");
    button.type = "button";
    button.classList.add("specialization-choice");
    button.classList.toggle("is-selected", state.specializationId === specialization.id);
    button.dataset.selectSpecialization = specialization.id;
    button.setAttribute("aria-pressed", String(state.specializationId === specialization.id));

    const sprite = getSpecializationAtlas(classData.id, specialization.id);
    const portrait = document.createElement("span");
    portrait.classList.add("atlas-portrait", "specialization-choice-portrait");
    if (sprite) {
      applyPortrait(portrait, sprite.type, sprite, `${classData.name} ${specialization.name} uzmanlığı için temsili özgün portre`);
    }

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
      elements.specializationList.append(createSpecializationChoice(classData, specialization));
    });
  };

  const renderSpecializationFocus = (classData, specialization) => {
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

    const sprite = getSpecializationAtlas(classData.id, specialization.id);
    if (sprite) {
      applyPortrait(
        elements.classArt,
        sprite.type,
        sprite,
        `${classData.name} ${specialization.name} uzmanlığı için temsili özgün portre`
      );
      elements.portraitCaption.textContent = `${specialization.name} · temsili özgün illüstrasyon`;
    }
  };

  const renderClassDetail = () => {
    const classData = getClass(state.classId);
    elements.classDetail.hidden = !classData;
    if (!classData) return;

    elements.className.textContent = classData.name;
    elements.classSummary.textContent = classData.summary;
    elements.levelingAdvice.textContent = classData.levelingAdvice;
    const levelingLink = document.querySelector("#class-leveling-link");
    if (levelingLink) {
      const linkHash = new URLSearchParams({ class: classData.id, level: "1" });
      levelingLink.href = `leveling.html#${linkHash.toString()}`;
    }
    renderRaceTags(classData);
    renderSpecializationChoices(classData);

    const specialization = getSpecialization(classData, state.specializationId);
    if (!specialization) {
      applyPortrait(
        elements.classArt,
        "class",
        portraitCatalog.classes[classData.id],
        `${classData.name} sınıfı için temsili özgün portre`
      );
      elements.portraitCaption.textContent = `${classData.name} · temsili özgün illüstrasyon`;
      elements.specializationFocus.hidden = true;
      elements.specializationFocus.classList.remove("focus-tank", "focus-dps", "focus-healer");
      return;
    }

    renderSpecializationFocus(classData, specialization);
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
    explorer.dataset.faction = state.factionId || "none";

    renderFactionChoices();
    renderBreadcrumbs();

    const faction = getFaction(state.factionId);
    if (!faction) return;

    elements.factionLandscape.src = portraitCatalog.factions[faction.id];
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
    } catch (error) {
      elements.loading.hidden = true;
      elements.error.hidden = false;
    }
  };

  explorer.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (!target) return;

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
      commitSelection(() => focusChoice("data-select-race", state.raceId));
      return;
    }

    if (target.dataset.selectClass) {
      state.classId = target.dataset.selectClass;
      state.specializationId = "";
      commitSelection(() => focusChoice("data-select-class", state.classId));
      return;
    }

    if (target.dataset.selectSpecialization) {
      state.specializationId = target.dataset.selectSpecialization;
      commitSelection(() => focusChoice("data-select-specialization", state.specializationId));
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

function initializeLevelingGuide() {
  const guide = document.querySelector("#leveling-guide");
  if (!guide) return;

  const portraitPositions = {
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
  const specPositions = {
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
  const talentIconFor = (talent, treeName) => {
    const meaning = `${talent.name} ${talent.descriptionsTr.join(" ")}`.toLowerCase();
    const iconRules = [
      [/heal|healing|healer|iyileştirme|prayer|renew|mend|holy light|flash of light|healing touch/, "icon-heart"],
      [/beast|pet|bestial|tame|hawk|wolf|scorpid|serpent|wyvern|animal/, "icon-paw"],
      [/stealth|sneak|vanish|subtlety|deception|ambush|backstab|shadowstep|sap|pick pocket|ghostly/, "icon-mask"],
      [/poison|venom|serpent sting|envenom|poisoning/, "icon-vial"],
      [/marksmanship|ranged|bow|arrow|shot|aim|eagle eye|scatter|range/, "icon-bow"],
      [/frost|ice|chill|winter|frozen|frostbolt|cold/, "icon-frost"],
      [/fire|flame|burning|pyro|ignite|fireball|scorch/, "icon-flame"],
      [/holy|light|blessing|divine|judgement|consecration|sanctity/, "icon-sun"],
      [/shadow|curse|demon|drain|fear|affliction|dark|soul/, "icon-moon"],
      [/arcane|clearcasting|mana|meditation|intellect|spirit|spell power/, "icon-star"],
      [/stun|root|slow|silence|interrupt|snare|trap|hamstring|counterspell/, "icon-chain"],
      [/shield|armor|defen[cs]e|resist|parry|dodge|block|health|toughness|survival/, "icon-shield"],
      [/charge|sprint|swiftness|movement|speed|dash|travel form/, "icon-boot"],
      [/feral|cat form|bear form|shapeshift|claw|bite|furor|primal/, "icon-claw"],
      [/lightning|storm|thunder|shock|totem|elemental|earth|windfury/, "icon-lightning"],
      [/nature|root|thorn|wild|balance|moonfire|regrowth|restoration/, "icon-leaf"],
      [/bleed|rend|rupture|wound|hemorrhage|slice and dice/, "icon-blades"],
      [/rage|weapon|strike|attack|critical|crit|fury|combat|sword|axe|mace|dagger/, "icon-blades"],
      [/focus|concentration|mind|knowledge|training|tactics|mastery/, "icon-book"]
    ];
    const match = iconRules.find(([pattern]) => pattern.test(meaning));
    if (match) return match[1];
    const treeIcons = {
      Arms: "icon-blades", Fury: "icon-fist", Protection: "icon-shield",
      Holy: "icon-sun", Retribution: "icon-blades",
      "Beast Mastery": "icon-paw", Marksmanship: "icon-bow", Survival: "icon-trap",
      Assassination: "icon-vial", Combat: "icon-blades", Subtlety: "icon-mask",
      Discipline: "icon-book", Shadow: "icon-moon",
      Elemental: "icon-lightning", Enhancement: "icon-fist", Restoration: "icon-heart",
      Arcane: "icon-star", Fire: "icon-flame", Frost: "icon-frost",
      Affliction: "icon-moon", Demonology: "icon-skull", Destruction: "icon-flame",
      Balance: "icon-moon", "Feral Combat": "icon-claw"
    };
    return treeIcons[treeName] || "icon-star";
  };
  const atlasClasses = ["leveling-class-atlas", "leveling-spec-atlas-one", "leveling-spec-atlas-two", "leveling-spec-atlas-three"];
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

  const setAtlas = (element, atlasType, coordinates, label) => {
    element.classList.remove(...atlasClasses);
    const atlasClass = atlasType === "class" ? atlasClasses[0] : atlasClasses[coordinates.atlas];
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
      setAtlas(portrait, "class", coordinates, `${classData.name} sınıfı için temsili özgün portre`);
      const copy = make("span", "leveling-class-card-copy");
      copy.append(make("strong", "", classData.name), make("small", "", classData.spec));
      button.append(portrait, copy, make("span", "class-card-arrow", "↗"));
      elements.classGrid.append(button);
    });
  };

  const renderSources = (classData, routeData) => {
    elements.sourceNote.textContent = routeData.kind === "rule-based"
      ? "Bu örneğin puan sırası hazır bir leveling rehberinden alınmadı; Classic Era rank, kademe ve ön koşullarına göre düzenlendi."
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
    setAtlas(elements.classPortrait, "class", coordinates, `${classData.name} sınıfı için temsili özgün portre`);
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
      setAtlas(portrait, `spec-${coordinates.atlas}`, coordinates, `${classData.name} ${specialization.name} için temsili özgün portre`);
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
    setAtlas(elements.portrait, `spec-${coordinates.atlas}`, coordinates, `${classData.name} ${specialization.name} için temsili özgün portre`);
    elements.selectedSpecRoleList.replaceChildren();
    specialization.roles.forEach((roleId) => elements.selectedSpecRoleList.append(createRoleBadge(roleId)));
    elements.alternativeRouteNote.hidden = false;
    const pointsByTree = classData.trees
      .filter((tree) => (routeData.finalPoints[tree] || 0) > 0)
      .map((tree) => `${routeData.finalPoints[tree]} puan ${tree}`);
    const routeFocus = { solo: "Solo", grup: "Grup", group: "Grup", pvp: "PvP" }[String(routeData.focus).toLowerCase()] || "Solo";
    elements.alternativeRouteNote.textContent = routeData.kind === "rule-based"
      ? `${routeFocus} leveling için örnek dağılım: ${pointsByTree.join(", ")}. Raid, dungeon ve PvP için build farklı olabilir.`
      : "Bu leveling dağılımı rehber önerilerine dayanır. Raid, dungeon ve PvP için oyun sonu build'i farklı olabilir.";
    elements.alternativeRouteNote.classList.toggle("is-rule-based", routeData.kind === "rule-based");
    elements.alternativeRouteNote.classList.toggle("is-recommended", isRecommended);
    elements.routeContent.hidden = false;
    renderSources(classData, routeData);
  };

  const renderTreeSummary = (classData, routeData, currentRanks) => {
    elements.treeSummary.replaceChildren();
    classData.trees.forEach((tree) => {
      const current = state.talentData.classes
        .find((item) => item.id === classData.id)?.trees.find((item) => item.name === tree)?.talents
        .reduce((sum, talent) => sum + (currentRanks.get(String(talent.id)) || 0), 0) || 0;
      const total = routeData.finalPoints[tree] || 0;
      const card = make("div", "tree-total");
      card.append(make("span", "tree-total-name", tree), make("strong", "", `${current} / ${total}`), make("small", "", "yatırıldı / 60. seviye hedefi"));
      elements.treeSummary.append(card);
    });
  };

  const talentDescription = (talent, rank, finalRank) => {
    const chosenRank = Math.max(1, Math.min(talent.maxRank, rank || 1));
    const sourceDescription = talent.descriptionsTr[chosenRank - 1] || talent.descriptionsTr[0] || "";
    const untranslatedFragment = /\b(?:the|your|you|chance|spell|spells|damage|healing|increases|reduces|decreases|when|while|after|from|with|target|caused|value|effect|casting|silence|stun|freeze|resistance|resistances|armor|maximum|range|radius|cooldown|duration|attack|weapon|combo|melee|ranged)\b/i;
    if (sourceDescription && !untranslatedFragment.test(sourceDescription)) return sourceDescription;
    const source = sourceDescription.toLowerCase();
    const effectSummaries = [
      [/mana|clearcasting/, "Mana kullanımını veya yenilenmesini"],
      [/threat/, "Threat üretimini"],
      [/damage|hasar/, "hasar miktarını ya da hasar etkileşimini"],
      [/healing|heal|iyileştirme/, "iyileştirme etkisini"],
      [/critical|crit/, "kritik vuruş olasılığını veya etkisini"],
      [/cooldown/, "yeteneklerin bekleme süresini"],
      [/casting|cast time|interrupt|silence/, "büyü kullanım hızını veya kesintiye uğrama olasılığını"],
      [/resist|resistance|armor|defense|dodge|parry|block|health/, "savunma değerlerini"],
      [/pet/, "pet etkisini"],
      [/attack|weapon|rage|combo|melee|ranged/, "saldırı etkisini"],
      [/movement|speed|slow|stun|freeze|root/, "hareket ve kontrol etkilerini"],
      [/range|radius|yard/, "büyü menzilini"]
    ].filter(([pattern]) => pattern.test(source)).map(([, summary]) => summary);
    const summary = effectSummaries.length ? effectSummaries.slice(0, 2).join(" ve ") : "talent etkisini";
    const rankCopy = talent.maxRank === 1
      ? "Tek rank ile alınır."
      : `${talent.maxRank} rank'a kadar geliştirilebilir.`;
    const finalCopy = finalRank > 0 ? ` 60. seviye hedefi ${finalRank}/${talent.maxRank} rank içerir.` : " 60. seviye hedefinde kullanılmaz.";
    return `${talent.name}, ${summary} etkiler. ${rankCopy}${finalCopy}`;
  };

  const talentTooltipText = (talent, rank, finalRank, active) => {
    const description = talentDescription(talent, rank, finalRank);
    const current = rank > 0 ? `Yatırılan rank ${rank}/${talent.maxRank}.` : `Henüz puan verilmedi (0/${talent.maxRank}).`;
    const final = finalRank > 0 ? `60. seviye hedefi ${finalRank}/${talent.maxRank}.` : "60. seviye dağılımında bu talent kullanılmıyor.";
    return `${talent.name}. ${description} ${current} ${final}${active ? " Bu seviyede bir puan daha ver." : ""}`;
  };

  const renderTalentInspector = (talent, rank, finalRank, active) => {
    elements.talentInspector.replaceChildren();
    elements.talentInspector.hidden = false;
    elements.talentInspector.append(
      make("strong", "talent-inspector-name", talent.name),
      make("span", "talent-inspector-rank", `Rank ${rank}/${talent.maxRank}${finalRank ? ` · 60. seviye: ${finalRank}/${talent.maxRank}` : ""}`),
      make("p", "", talentDescription(talent, rank, finalRank))
    );
    if (active) elements.talentInspector.append(make("span", "talent-inspector-active", "Bu seviyede önerilen +1 puan"));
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
    button.dataset.column = String(talent.column);
    button.style.gridArea = `${talent.row} / ${talent.column}`;
    button.classList.toggle("is-active", Boolean(isActive));
    button.classList.toggle("is-invested", currentRank > 0);
    button.classList.toggle("is-future", currentRank === 0 && finalRank > 0);
    button.classList.toggle("is-locked", isLocked);
    button.classList.toggle("is-complete", currentRank >= talent.maxRank);
    button.classList.toggle("is-resetting", isResetRoute && currentRank > finalRank);
    button.setAttribute("aria-label", `${talent.name}. ${status}. Rank ${currentRank}/${talent.maxRank}. ${tooltip}`);
    button.setAttribute("aria-pressed", String(Boolean(isActive)));
    button.dataset.tooltip = tooltip;
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.classList.add("talent-node-icon");
    icon.setAttribute("viewBox", "0 0 48 48");
    icon.setAttribute("aria-hidden", "true");
    icon.setAttribute("focusable", "false");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    const iconReference = `img/talents/talent-icons.svg#${talentIconFor(talent, treeName)}`;
    use.setAttribute("href", iconReference);
    use.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", iconReference);
    icon.append(use);
    const rankBadge = make("span", "talent-rank-badge", `${currentRank}/${talent.maxRank}`);
    rankBadge.setAttribute("aria-hidden", "true");
    button.append(icon, rankBadge);
    return button;
  };

  const renderTalentMap = (classData, routeData, currentRanks, finalRanks, activeGroup) => {
    elements.talentMap.replaceChildren();
    elements.talentInspector.hidden = true;
    const talentClass = state.talentData.classes.find((item) => item.id === classData.id);
    const talentById = new Map(talentClass.trees.flatMap((tree) => tree.talents.map((talent) => [talent.id, talent])));
    const resetRoute = routeData.reset && state.level < routeData.reset.level;
    classData.trees.forEach((tree, treeIndex) => {
      const column = make("section", "talent-tree-column");
      column.append(make("h3", "talent-tree-title", tree));
      const treeData = talentClass.trees.find((item) => item.name === tree);
      const treeSpent = treeData.talents.reduce((sum, talent) => sum + (currentRanks.get(String(talent.id)) || 0), 0);
      const plot = make("div", "talent-tree-plot");
      plot.setAttribute("role", "group");
      plot.setAttribute("aria-label", `${tree} talent ağacı, 4 sütun ve 7 kademe`);
      const links = make("svg", "talent-prerequisite-links");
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
        if (!prerequisite || prerequisite.row >= talent.row) return;
        const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
        line.setAttribute("x1", String((prerequisite.column - 0.5) * 100));
        line.setAttribute("y1", String((prerequisite.row - 0.5) * 100));
        line.setAttribute("x2", String((talent.column - 0.5) * 100));
        line.setAttribute("y2", String((talent.row - 0.5) * 100));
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
      elements.activeRecommendation.textContent = `Öneri: Talent puanlarını sıfırla ve ${routeData.reset.allocation.reduce((sum, item) => sum + item.points, 0)} puanı yeni dağılıma yerleştir.`;
      return;
    }
    if (state.level < state.data.firstTalentLevel) {
      elements.activeRecommendation.textContent = `Seviye ${state.level}: Talent puanı açılmadı. İlk puan seviye ${state.data.firstTalentLevel}’da gelir.`;
      return;
    }
    if (!activeGroup) {
      elements.activeRecommendation.textContent = `Seviye ${state.level}: Bu seviyede yeni bir talent önerisi yok.`;
      return;
    }
    const rank = currentRanks.get(keyFor(activeGroup)) || 0;
    const finalRank = finalRanks.get(keyFor(activeGroup)) || 0;
    const withinGroup = Math.max(1, Math.min(activeGroup.points, state.level - activeGroup.start + 1));
    const finalStatus = finalRank > 0
      ? `60. seviyedeki hedef rank ${finalRank}/${finalRank}`
      : "bu puan 40. seviye resetinde kaldırılır";
    elements.activeRecommendation.textContent = `Seviye ${state.level} · ${activeGroup.tree}: ${activeGroup.talent}. Önceki ${Math.max(0, rank - 1)} rank üzerine bu seviyede +1 önerilir; yatırılan rank ${rank}. ${finalStatus} (bu sıradaki rank: ${withinGroup}/${activeGroup.points}).`;
  };

  const renderResetCallout = (routeData) => {
    elements.resetCallout.hidden = !routeData.reset || state.level !== routeData.reset.level;
    elements.resetCallout.replaceChildren();
    if (elements.resetCallout.hidden) return;
    elements.resetCallout.append(make("strong", "reset-callout-title", `Seviye ${routeData.reset.level} · Talent reseti`), make("p", "", routeData.reset.note));
    const allocation = make("ul", "reset-allocation");
    routeData.reset.allocation.forEach((item) => allocation.append(make("li", "", `${item.tree} · ${item.talent} ${item.points}/${item.points}`)));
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
    } catch (error) {
      elements.loading.hidden = true;
      elements.content.hidden = true;
      elements.error.hidden = false;
      elements.errorMessage.textContent = `Leveling verileri yüklenemedi. ${error.message || "Beklenmeyen bir JavaScript hatası oluştu."} Yerel sunucu bağlantısını ve JSON dosyalarını kontrol edip yeniden deneyebilirsin.`;
      console.error("Leveling verisi yüklenemedi:", error);
    }
  };

  elements.classGrid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-leveling-class]");
    if (!button || !state.data) return;
    state.classId = button.dataset.levelingClass;
    state.specializationKey = "";
    render();
    writeHash(true);
  });

  elements.specializationCardGrid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-specialization-id]");
    if (!button || !state.data || !getCharacterClass()?.specializations.some((item) => item.id === button.dataset.specializationId)) return;
    state.specializationKey = specializationKeyFor(state.classId, button.dataset.specializationId);
    render();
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
    renderTalentInspector(talent, ranks.get(String(talent.id)) || 0, finalRanks.get(String(talent.id)) || 0, Boolean(activeGroup));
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

function initializeAdventureDashboard() {
  const dashboard = document.querySelector("#adventure-dashboard");
  if (!dashboard) return;

  const elements = {
    form: document.querySelector("#dashboard-task-form"),
    input: document.querySelector("#dashboard-task-input"),
    error: document.querySelector("#dashboard-task-error"),
    list: document.querySelector("#dashboard-task-list"),
    empty: document.querySelector("#dashboard-empty"),
    summary: document.querySelector("#dashboard-summary"),
    status: document.querySelector("#dashboard-save-status"),
    reset: document.querySelector("#reset-dashboard")
  };
  const storageKey = "wowClassicHubAdventureTasks";
  const starterTasks = [
    { id: "choose-character", text: "Sınıfını ve karakterini seç", done: false },
    { id: "learn-basics", text: "Başlangıç görevleriyle temel kontrolleri öğren", done: false },
    { id: "review-leveling", text: "Leveling rehberinde önerilen talent dağılımına göz at", done: false }
  ];
  let tasks = starterTasks.map((task) => ({ ...task }));
  let nextTaskId = Date.now();

  try {
    const storedTasks = JSON.parse(window.localStorage.getItem(storageKey));
    if (Array.isArray(storedTasks) && storedTasks.every((task) => task && typeof task.id === "string" && typeof task.text === "string" && typeof task.done === "boolean")) {
      tasks = storedTasks;
    }
  } catch (error) {
    elements.status.textContent = "Kaydedilmiş liste okunamadı; başlangıç listesi gösteriliyor.";
    console.warn("Macera listesi okunamadı:", error);
  }

  const saveTasks = () => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(tasks));
      elements.status.textContent = "Listen bu cihazda kaydedildi.";
    } catch (error) {
      elements.status.textContent = "Tarayıcı bu cihazda listeyi kaydedemedi.";
      console.warn("Macera listesi kaydedilemedi:", error);
    }
  };

  const renderTasks = () => {
    elements.list.replaceChildren();
    elements.empty.hidden = tasks.length > 0;
    const completed = tasks.filter((task) => task.done).length;
    elements.summary.textContent = tasks.length ? `${completed} / ${tasks.length} görev tamamlandı.` : "Henüz görev yok.";

    tasks.forEach((task) => {
      const item = document.createElement("li");
      item.className = "dashboard-task-item";
      item.classList.toggle("is-complete", task.done);
      item.dataset.taskId = task.id;
      const label = document.createElement("label");
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = task.done;
      checkbox.id = `dashboard-task-${task.id}`;
      checkbox.setAttribute("aria-label", `${task.text} görevi tamamlandı`);
      label.htmlFor = checkbox.id;
      const taskText = document.createElement("span");
      taskText.textContent = task.text;
      label.append(checkbox, taskText);
      const deleteButton = document.createElement("button");
      deleteButton.type = "button";
      deleteButton.className = "dashboard-task-delete";
      deleteButton.dataset.deleteTask = task.id;
      deleteButton.setAttribute("aria-label", `${task.text} görevini sil`);
      deleteButton.textContent = "×";
      item.append(label, deleteButton);
      elements.list.append(item);
    });
  };

  elements.form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = elements.input.value.trim();
    if (text.length < 3) {
      elements.error.textContent = "Görev en az 3 karakter olmalı.";
      elements.error.hidden = false;
      elements.input.setAttribute("aria-invalid", "true");
      elements.input.focus();
      return;
    }
    elements.input.setCustomValidity("");
    elements.input.removeAttribute("aria-invalid");
    elements.error.hidden = true;
    tasks.push({ id: String(nextTaskId++), text, done: false });
    elements.form.reset();
    renderTasks();
    saveTasks();
    elements.input.focus();
  });

  elements.input.addEventListener("input", () => {
    elements.input.setCustomValidity("");
    elements.input.removeAttribute("aria-invalid");
    elements.error.hidden = true;
  });

  elements.list.addEventListener("change", (event) => {
    if (event.target.type !== "checkbox") return;
    const task = tasks.find((item) => item.id === event.target.closest(".dashboard-task-item")?.dataset.taskId);
    if (!task) return;
    task.done = event.target.checked;
    renderTasks();
    saveTasks();
  });

  elements.list.addEventListener("click", (event) => {
    const button = event.target.closest("[data-delete-task]");
    if (!button) return;
    tasks = tasks.filter((task) => task.id !== button.dataset.deleteTask);
    renderTasks();
    saveTasks();
  });

  elements.reset.addEventListener("click", () => {
    tasks = starterTasks.map((task) => ({ ...task }));
    renderTasks();
    saveTasks();
  });

  renderTasks();
}

// Addon rehberi: art değeri, iki görseldeki çizimlerin soldan sağa sırasını belirtir.
function initializeAddonGuide() {
  const guide = document.querySelector(".addon-page");
  if (!guide) return;

  const addons = [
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
  const notice = guide.querySelector("#addon-notice");
  const buttons = guide.querySelectorAll("[data-stage]");
  const modal = guide.querySelector("#addon-example");
  const key = "wow-classic-hub.addons.v1";
  let stage = "start";
  let lastStage = stage;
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

  function setArt(node, art) {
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
    setArt(modal.querySelector(".addon-item-art"), item.art);
    modal.querySelector("#example-title").textContent = item.name;
    modal.querySelector("#example-question").textContent = item.question;
    modal.querySelector("#example-answer").textContent = item.example;
    fillLinks(modal.querySelector(".addon-links"), item);
    modal.showModal();
  }

  function updateSaveButton(button, item) {
    const active = saved.has(item.id);
    button.setAttribute("aria-pressed", String(active));
    button.setAttribute("aria-label", item.name + " · Listeme ekle");
    button.title = active ? "Listemden çıkar" : "Listeme ekle";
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
    setArt(picture, item.art);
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
        return fields.some(field => field && normalizeSearch(field).includes(term));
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
