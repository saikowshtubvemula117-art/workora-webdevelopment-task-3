# Day Board

A to-do board in plain JavaScript: add, edit, tick off, delete and filter tasks, kept in the browser after a refresh.

**Built for:** Workora Web Development, Task 3 (Interactive Task Board in JavaScript)

**See it live:** https://YOUR-NAME.github.io/YOUR-REPO/  <!-- replace with your GitHub Pages address -->

![Day Board in a browser](screenshot.png)

## What it does

- Add a task with Enter or the Add button; an empty or too long task gets a clear message
- Tick a task off, edit its words in place, or delete it
- Filters for All, Active and Done, kept in the address so a refresh keeps them
- Tasks saved in localStorage as JSON, and checked when they are read back
- Words always shown as text with textContent, never run as HTML
- Works with the keyboard alone, and a screen reader hears every change

## Running it locally

You need Node.js 20 or newer for the small web server and the checks. There is nothing to install with npm.

1. In this folder, run `node serve.mjs`.
2. Open http://localhost:8080 in your browser.
3. Run the checks: `node check.mjs`.

Opening `index.html` by double-clicking also works: browsers block ES modules from a `file:` address, so the page then loads `main.classic.js`, a one-file copy made by `node build-classic.mjs`. Run that command again after changing `tasks.js`, `storage.js` or `main.js`.

## How I checked it

- `node check.mjs` runs the checks that came with the task: 26 of 26 pass.

  ![node check.mjs with every line PASS](screenshot-checks.png)

- By hand, in the browser: added a task with Enter and with the Add button; tried only spaces and a 131-character task (red message, nothing added); ticked, edited and deleted tasks; used All, Active and Done and reloaded on `#done`; added `<b>hi</b>` and saw the letters, not bold text.
- With the keyboard alone: Tab to a checkbox and Space to tick it, Tab to Edit, Enter to change the words and Enter to save, Escape to cancel. The focus stays on the same task after every change.
- Broke the saved data on purpose in the Local storage panel (not valid JSON, and entries that are not tasks): the board starts empty or drops the bad entries instead of crashing.

## What this project taught me

Keeping one array as the single source of truth was new to me: every change makes a new array, saves it and draws the list again, so the page can never disagree with the data. The hardest part was the keyboard focus, because drawing the list again throws away the element that had it. Next I would add an Undo button for the last delete and a due date for each task.
