// tasks.js: the tasks as plain data, and every change you can make to them. Nothing here touches the page,
// so check.mjs can test each function on its own; main.js draws the result.
//
// A task is an object: { id: 3, text: 'Push the landing page', done: false }. The board is an array of them,
// in the order they were added. No function here changes the array or the tasks it is given: each one
// returns a new array, and main.js swaps its old one for it: tasks = addTask(tasks, text).

export const MAX_LENGTH = 120;
export const FILTERS = ['all', 'active', 'done'];

// TODO 3: the words of a task, and adding one.
// Trim both ends, turn every run of white space into one space, and refuse empty or too long text.
export function cleanText(text) {
  const clean = String(text).trim().replace(/\s+/g, ' ');
  if (clean === '') {
    throw new Error('Write a few words first.');
  }
  if (clean.length > MAX_LENGTH) {
    throw new Error(`Keep it to ${MAX_LENGTH} characters: this one has ${clean.length}.`);
  }
  return clean;
}

// A new array with one more task at the end. The id is one more than the largest so far (1 when empty).
export function addTask(tasks, text) {
  const clean = cleanText(text);
  const id = Math.max(0, ...tasks.map((task) => task.id)) + 1;
  return [...tasks, { id, text: clean, done: false }];
}

// TODO 4: four more changes, each returning a new array and leaving the old one alone.
export function toggleTask(tasks, id) {
  return tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task));
}

export function editTask(tasks, id, text) {
  const clean = cleanText(text);              // throws first, so a bad edit changes nothing
  return tasks.map((task) => (task.id === id ? { ...task, text: clean } : task));
}

export function removeTask(tasks, id) {
  return tasks.filter((task) => task.id !== id);
}

export function clearDone(tasks) {
  return tasks.filter((task) => !task.done);
}

// TODO 5: what the page shows.
export function filterTasks(tasks, filter) {
  if (filter === 'active') return tasks.filter((task) => !task.done);
  if (filter === 'done') return tasks.filter((task) => task.done);
  return [...tasks];                          // 'all', and anything else typed into the address
}

export function leftText(tasks) {
  if (tasks.length === 0) return 'No tasks yet';
  const left = tasks.filter((task) => !task.done).length;
  if (left === 0) return 'All done';
  return left === 1 ? '1 task left' : `${left} tasks left`;
}
