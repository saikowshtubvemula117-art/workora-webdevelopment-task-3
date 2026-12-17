// storage.js: keeping the tasks after a refresh. In the page, storage is the browser's localStorage; check.mjs
// passes a stand-in with the same two methods, so these functions can be tested without a browser.
//
// localStorage keeps text only, one value per key, for this site, in this browser. Every page on the same
// address shares it (all your GitHub Pages projects live on YOUR-NAME.github.io), so the key starts with
// the app's name.

export const STORAGE_KEY = 'day-board.tasks';

// TODO 6: saving and loading.
// Store the array as JSON. setItem throws when storage is full or turned off: report that with false.
export function saveTasks(storage, tasks) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch {
    return false;
  }
}

// Read the tasks back, trusting nothing: any sign of trouble gives [], and bad entries are dropped.
export function loadTasks(storage) {
  let text;
  try {
    text = storage.getItem(STORAGE_KEY);
  } catch {
    return [];
  }
  if (text === null || text === undefined) return [];

  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];

  return data.filter(
    (entry) =>
      entry !== null &&
      typeof entry === 'object' &&
      Number.isInteger(entry.id) &&
      typeof entry.text === 'string' &&
      entry.text.trim() !== '' &&
      typeof entry.done === 'boolean',
  );
}
