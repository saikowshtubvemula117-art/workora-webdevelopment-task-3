// main.js: the page. It keeps the tasks in one variable, draws them, and turns clicks and key presses into
// the changes in tasks.js. TODOs 7 and 8 are here; everything else is written for you.
import {
  MAX_LENGTH, FILTERS, addTask, toggleTask, editTask, removeTask, clearDone, filterTasks, leftText,
} from './tasks.js';
import { loadTasks, saveTasks } from './storage.js';

const $ = (selector) => document.querySelector(selector);

// The browser can have storage turned off; then even reading localStorage throws. null: nowhere to save.
const storage = (() => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
})();

let tasks = [];
let filter = 'all';
let editingId = null;                 // the id of the task being edited, or null

const EMPTY = {
  all: 'Nothing here yet. Add your first task above.',
  active: 'Nothing left to do.',
  done: 'Nothing ticked off yet.',
};

// ---------------------------------------------------------------- written for you

// Every change goes through here: keep the new array, save it, say what happened, draw the page again.
function update(next, message) {
  tasks = next;
  editingId = null;
  if (saveTasks(storage, tasks)) say(message);
  else say('This browser did not let the board save, so this change will be gone after a refresh.', 'error');
  render();
}

// A line in #status, which screen readers read out (role="status"). kind 'error' shows it in red.
function say(message, kind = 'info') {
  const status = $('#status');
  status.textContent = message;
  status.dataset.kind = kind;
}

// The filter lives in the address (#active), so a refresh, a bookmark and the Back button keep it.
function filterFromAddress() {
  const name = location.hash.slice(1);
  return FILTERS.includes(name) ? name : 'all';
}

// Drawing the list again replaces its elements, and the keyboard focus would be lost with them. render()
// notes which part of which task had the focus, draws, then gives the focus to that part of the new element.
function render() {
  const before = document.activeElement;
  const item = before && before.closest ? before.closest('.task') : null;
  const part = before && before.dataset ? before.dataset.part : null;
  drawList();
  for (const button of document.querySelectorAll('.filters button')) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
  }
  $('#clear-done').hidden = !tasks.some((task) => task.done);
  const editBox = $('#task-list .edit-box');
  if (editBox) {
    editBox.focus();
    editBox.select();
  } else if (item && part) {
    const wanted = part === 'edit-box' ? 'edit' : part;
    const again = $(`#task-list .task[data-id="${item.dataset.id}"] [data-part="${wanted}"]`);
    (again || $('#task-text')).focus();
  }
}

// The filter buttons only change the address; the hashchange event then redraws. Clear done is one update().
function setupFilters() {
  $('.filters').addEventListener('click', (event) => {
    const button = event.target.closest('button[data-filter]');
    if (button) location.hash = button.dataset.filter;
  });
  window.addEventListener('hashchange', () => {
    filter = filterFromAddress();
    render();
  });
  $('#clear-done').addEventListener('click', () => {
    const count = tasks.filter((task) => task.done).length;
    update(clearDone(tasks), `Cleared ${count} done ${count === 1 ? 'task' : 'tasks'}.`);
  });
}

// ---------------------------------------------------------------- TODO 7: drawing the list

// TODO 7: two functions. Build every element with document.createElement and put text in with textContent,
// never with innerHTML: a task called <img src=x onerror=alert(1)> must show those letters, not run them.
//   taskItem(task): one li for one task: class "task" (and "done" as well when task.done), data-id = task.id,
//     holding three things:
//       - an input with type "checkbox", id `task-${task.id}`, checked when done, and data-part "check";
//       - a label whose htmlFor is that id, with the task's text as its textContent;
//       - a span with class "task-actions" holding two buttons (type "button"): Edit (class and data-part
//         "edit") and Delete (class and data-part "delete"). Give each an aria-label that names the task,
//         such as `Edit: ${task.text}`, so a screen reader says which task the button is for.
//     When task.id === editingId, the li holds only an input instead: class "edit-box", type "text", value
//     task.text, maxLength MAX_LENGTH, data-part "edit-box" and aria-label "Edit task".
//   drawList(): empty the list, $('#task-list').replaceChildren(), then append taskItem(task) for each task in
//     filterTasks(tasks, filter). Set $('#count').textContent to leftText(tasks), and $('#empty').textContent
//     to EMPTY[filter] when no task is shown, or to '' when some are.
function taskItem(task) {
  const li = document.createElement('li');
  li.className = task.done ? 'task done' : 'task';
  li.dataset.id = String(task.id);

  if (task.id === editingId) {
    const box = document.createElement('input');
    box.className = 'edit-box';
    box.type = 'text';
    box.value = task.text;
    box.maxLength = MAX_LENGTH;
    box.dataset.part = 'edit-box';
    box.setAttribute('aria-label', 'Edit task');
    li.append(box);
    return li;
  }

  const check = document.createElement('input');
  check.type = 'checkbox';
  check.id = `task-${task.id}`;
  check.checked = task.done;
  check.dataset.part = 'check';

  const label = document.createElement('label');
  label.htmlFor = check.id;
  label.textContent = task.text;               // text, never HTML

  const actions = document.createElement('span');
  actions.className = 'task-actions';

  const edit = document.createElement('button');
  edit.type = 'button';
  edit.className = 'edit';
  edit.dataset.part = 'edit';
  edit.textContent = 'Edit';
  edit.setAttribute('aria-label', `Edit: ${task.text}`);

  const del = document.createElement('button');
  del.type = 'button';
  del.className = 'delete';
  del.dataset.part = 'delete';
  del.textContent = 'Delete';
  del.setAttribute('aria-label', `Delete: ${task.text}`);

  actions.append(edit, del);
  li.append(check, label, actions);
  return li;
}

function drawList() {
  const shown = filterTasks(tasks, filter);
  $('#task-list').replaceChildren(...shown.map(taskItem));
  $('#count').textContent = leftText(tasks);
  $('#empty').textContent = shown.length === 0 ? EMPTY[filter] : '';
}

// ---------------------------------------------------------------- TODO 8: the events

// TODO 8: three listeners. Each one makes a change with a function from tasks.js and hands it to update().
//   1. The form's submit: event.preventDefault() first (or the browser reloads the page), then
//      update(addTask(tasks, box.value), `Added: ...`) and empty the box. addTask throws on empty or long
//      text: catch it and say(err.message, 'error'). Keep the focus in the box, ready for the next task.
//   2. One click listener on the whole list, not one per task: render() replaces the li elements, but the
//      ul stays. Find the task with event.target.closest('.task'); its dataset.id is text, so Number() it.
//      Then by event.target.dataset.part: 'check' calls toggleTask, 'delete' calls removeTask
//      (`Deleted: ...`), and 'edit' sets editingId to that id and calls render().
//   3. A keydown listener on the list, for the edit box: Enter saves with editTask (catch its error as the
//      form does), Escape cancels: editingId = null, then render().
function setupEvents() {
  const form = $('#new-task');
  const box = $('#task-text');

  // 1. Add a task: the Add button and Enter in the box both send the form.
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    try {
      const next = addTask(tasks, box.value);
      const added = next[next.length - 1];
      update(next, `Added: ${added.text}`);
      box.value = '';
    } catch (err) {
      say(err.message, 'error');
    }
    box.focus();
  });

  const list = $('#task-list');

  // 2. One click listener for every task, including ones drawn later.
  list.addEventListener('click', (event) => {
    const item = event.target.closest('.task');
    const part = event.target.dataset.part;
    if (!item || !part) return;                    // a click on a label, or between tasks
    const id = Number(item.dataset.id);            // data-id is text: '3', not 3
    const task = tasks.find((t) => t.id === id);
    if (!task) return;

    if (part === 'check') {
      update(toggleTask(tasks, id), `${task.done ? 'Not done' : 'Done'}: ${task.text}`);
    } else if (part === 'delete') {
      update(removeTask(tasks, id), `Deleted: ${task.text}`);
    } else if (part === 'edit') {
      editingId = id;
      render();
    }
  });

  // 3. The edit box: Enter saves, Escape puts the old words back.
  list.addEventListener('keydown', (event) => {
    if (!event.target.classList.contains('edit-box')) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      const id = Number(event.target.closest('.task').dataset.id);
      try {
        const next = editTask(tasks, id, event.target.value);
        const saved = next.find((t) => t.id === id);
        update(next, `Saved: ${saved.text}`);
      } catch (err) {
        say(err.message, 'error');                 // stay in the edit box so it can be fixed
      }
    } else if (event.key === 'Escape') {
      event.preventDefault();
      editingId = null;
      say('Edit cancelled.');
      render();
    }
  });
}

// ---------------------------------------------------------------- starting up (written for you)

// A TODO that is not written yet: say so at the bottom of the page. The note keeps the earliest TODO.
let shownTodo = Infinity;
function showProblem(err) {
  const box = $('#todo-note');
  const todo = /^TODO (\d+)/.exec(err.message);
  if (todo && Number(todo[1]) > shownTodo) return;
  if (todo) shownTodo = Number(todo[1]);
  box.textContent = todo
    ? `${err.message}. Write it, save, and reload the page. node check.mjs shows what it must do.`
    : `Something went wrong: ${err.message}. Press F12 and open the Console to see where.`;
  box.hidden = false;
}

function start() {
  $('#today').textContent = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
  if (!$('#new-task') || !$('#task-text') || !$('#status')) {
    throw new Error('TODO 1: the form and #status are not in index.html yet');
  }
  for (const selector of ['.filters', '#task-list', '#empty', '#count', '#clear-done']) {
    if (!$(selector)) throw new Error(`TODO 2: ${selector} is not in index.html yet`);
  }
  try {
    tasks = loadTasks(storage);
  } catch (err) {
    showProblem(err);
  }
  filter = filterFromAddress();
  setupFilters();
  setupEvents();
  render();
}

try {
  start();
} catch (err) {
  showProblem(err);
}
window.dayBoard = { get tasks() { return tasks; } };        // type dayBoard.tasks in the Console
