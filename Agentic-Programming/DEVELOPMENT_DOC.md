# Development Document (v2.0) — Global Explorer: 245-Country & Territory Mystery Globe

## 1. Purpose
* **Goal:** Build an interactive browser-based "Guess the Country" mini-game featuring all ~245 world countries and inhabited territories (195 UN-recognized states, Taiwan, Kosovo, and dependent territories) on a clickable/rotatable world globe. Players identify a hidden target using hot/cold proximity colors, Haversine distance (km), compass bearing arrows, and progressive clues.
* **References & Inspiration:**
  * [Globle](https://globle-game.com) – Heat-map proximity coloring and mystery country guessing mechanics.
  * [GeoGuessr](https://geoguessr.com) – Interactive global geography exploration and distance feedback.
  * [Phaser](https://phaser.io) – Modular scene/state game loop architecture.

## 2. OOP System Design (SOLID Principles)
### SOLID Breakdown
* **Single Responsibility Principle (SRP):**
  * `Country`: Immutable data entity storing ISO code, name, capital, continent, sovereign status/parent country, coordinates (`lat`, `lon`), and 3 progressive clues.
  * `CountryRepository`: Stores, filters (with/without dependent territories), and indexes all ~245 entries.
  * `GeoCalculator`: Pure math utility computing Haversine distance (km), compass bearing (`N, NE, E, SE, S, SW, W, NW`), and heat-map tier (`FREEZING`, `COLD`, `WARM`, `HOT`, `EXACT`).
  * `ScoreManager`: Manages player guesses/lives, streak multipliers, and total score.
  * `GlobeRenderer`: Handles HTML5 Canvas / SVG globe projection, drag rotation, zoom, markers, and heat-map color rendering.
  * `GameEngine`: Orchestrates game loop states (`MENU`, `ACTIVE_ROUND`, `ROUND_RESULT`, `GAME_OVER`).
* **Interface Segregation Principle (ISP):**
  * `Locatable`: Exposes `getCoordinates()` for distance/bearing math.
  * `Hintable`: Exposes `getHint(attemptIndex)` for progressive clues.
  * `ChallengeMode`: Exposes `generatePrompt(country)` and `validateGuess(guessCountry, targetCountry)`.
* **Inheritance & Polymorphism:**
  * Abstract `BaseChallenge` extended by `MysteryGlobeChallenge`, `CapitalChallenge`, and `ContinentChallenge`.

### UML Class Diagram
```text
+--------------------+      +--------------------+      +---------------------------+

|   <<interface>>    |      |   <<interface>>    |      |       <<interface>>       |
|     Locatable      |      |      Hintable      |      |       ChallengeMode       |
+--------------------+      +--------------------+      +---------------------------+

| + getCoordinates() |      | + getHint(idx)     |      | + generatePrompt(c)       |
+--------------------+      +--------------------+      | + validateGuess(g, t)     |
          ^                           ^                 +---------------------------+

          |                           |                               ^
+------------------------------------------------+                    |

|                    Country                     |      +---------------------------+
+------------------------------------------------+      | <<abstract>> BaseChallenge|

| - name, capital, region, status, lat, lon, clues|     +---------------------------+
+------------------------------------------------+                    ^
                       ^                                              |
                       | manages (~245)           +-------------------+-------------------+
+------------------------------------------------+ |                   |                   |

|               CountryRepository                | | MysteryGlobeChal. |   CapitalChal.    |
+------------------------------------------------+ +-------------------+-------------------+
                       ^
                       | coordinates
+------------------------------------------------+      +---------------------------+

|                   GameEngine                   |----->|       ScoreManager        |
+------------------------------------------------+      +---------------------------+

| - state: GameState                             |      | - score, lives, streak    |
| + startRound(), submitGuess(name)              |      +---------------------------+
+------------------------------------------------+
```

## 3. Inputs, Expected Outputs & Failure Thresholds
* **Inputs:** Globe marker click, autocomplete search input, territory filter toggle, mode selection, and restart action.
* **Expected Outputs:** Heat-map color highlight on guessed country/territory, exact distance in km + compass arrow (e.g., `1,420 km NW ↖`), unlocked progressive clue, and updated score/lives HUD.
* **Failure Thresholds (Must Be Avoided):**
  * **Dataset Integrity:** `CountryRepository` must contain >= 235 valid entries (all 195 UN states + Taiwan + Kosovo + inhabited dependent territories) with valid latitude (`-90` to `90`) and longitude (`-180` to `180`).
  * **No Back-to-Back Duplicates:** A target country cannot repeat immediately in consecutive rounds.
  * **Input Validation:** Unrecognized names or duplicate guesses within the same round must be rejected without deducting a life.
  * **State Bounds:** Lives must never drop below `0`, and `submitGuess()` must be blocked once state reaches `GAME_OVER`.

## 4. Multi-Agent Pipeline (Human-in-the-Loop)
Pipeline: `Implement (Developer) -> Evaluate (Evaluator) <-> Test (Tester)`

1. **Agent 1 — Developer (`source-code/`):** Implements all OOP classes, ~245-entry dataset, and canvas globe UI matching Sections 2 & 3.
2. **Agent 2 — Evaluator (Audit Only):** Reviews `source-code/` against `DEVELOPMENT_DOC.md` for SRP/ISP violations, coordinate validity, and state-bound enforcement without editing files.
3. **Agent 3 — Tester (`tests/`):** Writes and runs automated unit tests verifying Haversine math, dataset integrity, duplicate guess protection, and `GAME_OVER` guards.

## 5. Relation of Model Context Protocol (MCP) to OOP
* **Standardized Interfaces (Polymorphism):** Like an OOP interface defining method signatures without exposing internals, MCP defines a universal JSON-RPC contract connecting AI clients to external tools and data sources.
* **Encapsulation:** An MCP server encapsulates private logic and credentials behind structured Tools, Resources, and Prompts, mirroring private fields and public methods in OOP.
* **Interface Segregation (ISP) & SRP:** MCP encourages small, single-purpose servers (e.g., filesystem, database) so clients depend only on the exact capabilities they require.

## Final Submission Notes (v3.1)
* **Verified Multi-Agent Pipeline:** Implemented via Developer Agent (`$SRC_DIR`), audited via Evaluator Agent (`EVALUATION_REPORT.md`), and verified via Tester Agent (`tests/`).
* **Deliverables Complete:** Embedded agent workflow screenshots, final application output, and MCP-to-OOP architectural analysis in `README.md`.

## Final Submission (v3.1)
* Verified multi-agent implementation (`.`), evaluation (`EVALUATION_REPORT.md`), and automated tests (`tests/`).
