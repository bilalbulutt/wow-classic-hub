document.addEventListener("DOMContentLoaded", () => {
  initializeMobileNavigation();
  initializeCharacterExplorer();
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
