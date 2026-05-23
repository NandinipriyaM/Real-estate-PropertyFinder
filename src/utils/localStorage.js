const SEARCHES_KEY = 'savedSearches';
const PREFERENCES_KEY = 'userPreferences';

export function saveSearch(searchData) {
  const searches = loadSearches();
  searches.unshift(searchData);
  localStorage.setItem(SEARCHES_KEY, JSON.stringify(searches));
}

export function loadSearches() {
  try {
    const data = localStorage.getItem(SEARCHES_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading searches:', error);
    return [];
  }
}

export function deleteSearch(id) {
  const searches = loadSearches();
  const filtered = searches.filter(s => s.id !== id);
  localStorage.setItem(SEARCHES_KEY, JSON.stringify(filtered));
}

export function savePreferences(preferences) {
  localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
}

export function loadPreferences() {
  try {
    const data = localStorage.getItem(PREFERENCES_KEY);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Error loading preferences:', error);
    return {};
  }
}