A1_Schmucknachrichten

Project Description

This small project simulates an "El Gordo"-style lottery cage with animated balls on an HTML5 canvas. It is an interactive browser demo that randomly selects and displays drawn numbers and places them into a grid visualization.

Directory Structure

el gordo/
│
├── elgordo.js         # Main JavaScript animation and logic
├── index.html         # Page that runs the demo and contains UI elements
├── style.css          # Visual styling for the demo
└── README.md          # This document

How to Run

- Open the `index.html` file in a modern browser (Chrome, Firefox, Edge). The demo is client-side only and requires no build step.
- For best results run a local HTTP server (recommended). From the project folder run one of the commands below in PowerShell:

```powershell
# if you have Python 3 installed
python -m http.server 8000; # then open http://localhost:8000/el%20gordo/

# or using PowerShell's built-in listener (PowerShell 5.x):
# start a simple file server with https://github.com/timhall/static-server or use any static-file server
```

UI Controls

- Button: the header button labeled "Sacar número" calls the `getNumber()` function and starts the extraction.
- Display elements: the page contains `#numberLabel` and `#numberLarge` where the extracted number and status messages are shown.

Program API / Developer Notes

- The core script is `elgordo.js`.
- Publicly exposed functions and variables (for debugging or integration):
  - `window.getNumber()` — start extracting a random remaining ball.
  - `window.drawNumber(number)` — programmatically request a specific number to be drawn (1..BALL_COUNT).
  - `window.drawnBalls` — array of balls already drawn (keeps their objects so they are shown in the grid).
- Configuration:
  - `BALL_COUNT` in `elgordo.js` controls how many balls/numbers are created (default 100).

Input / Interaction Format

- There is no file input: interaction is done through the UI button or by calling the exposed JS functions from the browser console.

Output

- The selected numbers are displayed on the page in `#numberLarge` and visually moved into the right-hand grid on the canvas.

Notes & Limitations

- The demo uses a canvas with HiDPI scaling for sharper rendering on high-DPI displays.
- The drawn number rendering and Unicode in the small text areas should be fine in recent browsers. If you need to script or log results, inspect `window.drawnBalls` from the console.
- The physics are simple and implemented in `elgordo.js` (O(n^2) collision checks) — it is not optimized for very large ball counts.

References

- The UI layout is in `index.html` and styling in `style.css`.

Authors

- Jonathan Salomo (@Apfelholz)
