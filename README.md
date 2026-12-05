# Borrow Magnet Gardens (G1063)

A colorful, beginner-friendly 2D magnetic puzzle-garden simulation built with vanilla HTML5 Canvas, CSS3, and JavaScript.

**Play Online:** https://karnikasrinivasan.github.io/Borrow-Magnet-Garden/

## Overview

Guide garden seeds into their matching flower plots by **borrowing** magnetic polarities (`North +` and `South -`) from garden totems and **transferring** them onto seeds or empty totems. Opposite poles attract (`N <-> S`) and same poles repel (`N <-> N`, `S <-> S`), while neutral seeds remain still until magnetized.

## Controls & Mechanics

| Input | Action |
| :--- | :--- |
| **WASD / Arrow Keys** | Move the Gardener |
| **Left-Click Object** | Select / Borrow / Transfer within wand reach |
| **Borrow (`B`) / Transfer (`T`) / `Space`** | Borrow charge into Wand or Transfer to target |
| **Hold `Q` or Attract Button** | Pull magnetized seeds toward your Wand |
| **Hold `E` / Right-Click or Repel Button** | Push magnetized seeds away from your Wand |
| **`P` / `Esc`** | Pause or Resume |
| **`R`** | Restart current garden |
| **`H`** | Open beginner Help modal |

## Game Modes & Levels

- **Interactive Tutorial:** Step-by-step guided introduction covering movement, selection, borrowing, transferring, and guiding seeds into plots.
- **Practice Garden:** Free sandbox with unlimited Magnet Energy (`∞`) to experiment with all controls.
- **Level 1 — EASY (`Sprouting Meadow`):** 2 seeds, open meadow, and gentle hedge layout.
- **Level 2 — MEDIUM (`Breezy Terrace`):** 3 seeds, patrolling Garden Beetles, and a Seed-Only Fence.
- **Level 3 — HARD (`Clockwork Conservatory`):** 4 seeds, 3 moving blockers, 2 Seed-Only Fences, and a tight 10-transfer energy budget.

## Running Locally & Testing

Open `index.html` directly in any modern web browser, or run the automated syntax and gameplay verification suite with Node.js:

```bash
npm test
```
