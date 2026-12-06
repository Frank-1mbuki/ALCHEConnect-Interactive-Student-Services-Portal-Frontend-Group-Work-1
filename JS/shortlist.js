(() => {
  const STORAGE_KEY = "alcheconnect-shortlist";
  const LEGACY_KEYS = ["shortlist", "myActivities", "alcheconnectShortlist"];
  const activities = window.ALCHE_ACTIVITIES;
  const validIds = new Set(activities.map((activity) => activity.id));

  function parseIds(value, key) {
    try {
      const parsed = JSON.parse(value);
      if (!Array.isArray(parsed)) {
        console.warn(`Ignoring invalid saved activity data in "${key}": expected an array.`);
        return [];
      }

      return [...new Set(parsed.filter((id) => typeof id === "string" && validIds.has(id)))];
    } catch (error) {
      console.warn(`Ignoring invalid saved activity data in "${key}".`, error);
      return [];
    }
  }

  function getSavedIds() {
    let sourceKey = STORAGE_KEY;
    let value = localStorage.getItem(STORAGE_KEY);

    if (value === null) {
      sourceKey = LEGACY_KEYS.find((key) => localStorage.getItem(key) !== null);
      if (!sourceKey) return [];
      value = localStorage.getItem(sourceKey);
    }

    const ids = parseIds(value, sourceKey);
    if (sourceKey !== STORAGE_KEY || JSON.stringify(ids) !== value) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    }
    return ids;
  }

  function setSavedIds(ids) {
    const validSavedIds = [...new Set(ids.filter((id) => typeof id === "string" && validIds.has(id)))];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(validSavedIds));
    return validSavedIds;
  }

  window.ALCHE_SHORTLIST = { getSavedIds, setSavedIds, storageKey: STORAGE_KEY };
})();
