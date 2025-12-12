
## Project Description

This small project simulates an "El Gordo"-style lottery cage with animated balls on an HTML5 canvas. It is an interactive browser demo that randomly selects and displays drawn numbers and places them into a grid visualization.

## Directory Structure
```
el gordo/
│
├── elgordo.js         
├── index.html         
├── style.css          
└── README.md          
```
## How to Run

- Open the `index.html` file in a modern browser (Chrome, Firefox, Edge). The demo is client-side only and requires no build step.


## UI Controls

- Button: the header button labeled "Sacar número" calls the `getNumber()` function and starts the extraction.
- Display elements: the page contains `#numberLabel` and `#numberLarge` where the extracted number and status messages are shown.

## Program API

- `BALL_COUNT` in `elgordo.js` controls how many balls/numbers are created (default 100).

## Output

- The selected numbers are displayed on the page in `#numberLarge` and visually moved into the right-hand grid on the canvas.

## Notes & Limitations

- The physics are simple and implemented in `elgordo.js` (O(n^2) collision checks) — it is not optimized for very large ball counts.

## Authors

- Jonathan Salomo (@Apfelholz)
