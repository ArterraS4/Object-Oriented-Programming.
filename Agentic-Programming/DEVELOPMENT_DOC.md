# Development Document (v1.0) — Global Explorer: Interactive Globe & Countries Mini-Game

## 1. Purpose
* **Goal:** Build an interactive web-based mini-game where players explore an interactive world globe/map, identify countries by capitals, regions, and progressive clues, and build streak multipliers before running out of lives.
* **References & Inspiration:**
  * [Phaser](https://phaser.io) – Event-driven HTML5 game loop and scene state architecture.
  * [GeoGuessr](https://geoguessr.com) & [Globle](https://globle-game.com) – Interactive global geography guessing mechanics with distance/direction feedback.

## 2. OOP System Design (SOLID Principles)
* **Single Responsibility Principle (SRP):**
  * `Country`: Encapsulates immutable country attributes (name, ISO code, capital, continent, latitude, longitude, fun fact).
  * `CountryRepository`: Loads and filters the dataset of countries; never handles game rules or UI rendering.
  * `ScoreManager`: Tracks score, lives (max 3), and streak multipliers.
  * `GameEngine`: Manages game loop states (`MENU`, `ACTIVE_ROUND`, `ROUND_RESULT`, `GAME_OVER`).
* **Interface Segregation Principle (ISP):**
  * `Locatable`: Exposes `getCoordinates()` for distance/bearing calculations.
  * `Hintable`: Exposes `getHint(attemptNumber)` for progressive clues.
  * `ChallengeMode`: Exposes `generatePrompt(country)` and `validateAnswer(guess, country)`.
* **Inheritance & Polymorphism:**
  * Abstract base class `BaseChallenge` extended by `CapitalChallenge`, `ContinentChallenge`, and `MysteryClueChallenge`.

## 3. Inputs, Expected Outputs & Failure Thresholds
* **Inputs:** Player country click on the interactive globe/map or text/dropdown selection, game mode selection, and restart commands.
* **Expected Outputs:** Highlighted country pin/marker on the globe, directional/distance feedback ("Warmer/Colder" or km away), live score/lives HUD, and end-of-game summary.
* **Failure Thresholds (Must Be Avoided):**
  * Duplicate countries appearing back-to-back within the same 10-round session.
  * Invalid/empty player guesses crashing the round validator or deducting multiple lives for a single click.
  * Lives dropping below `0` or game continuing past `GAME_OVER` state.

## 4. Multi-Agent Pipeline (Human-in-the-Loop)
Pipeline: `Implement (Developer) -> Evaluate (Evaluator) <-> Test (Tester)`

1. **Agent 1 — Developer (`src/`):** Builds the modular JavaScript/HTML5 classes strictly matching Sections 2 & 3.
2. **Agent 2 — Evaluator (Review Only):** Reviews `src/` against this document to verify SRP, ISP, inheritance, and failure thresholds without modifying files.
3. **Agent 3 — Tester (`tests/`):** Writes and runs automated unit tests verifying distance math, duplicate prevention, life bounds, and round validation.

## 5. Relation of Model Context Protocol (MCP) to OOP
* **Standardized Interfaces (Polymorphism):** Just as an OOP interface defines method contracts without exposing implementation details, MCP provides a universal protocol connecting AI clients to external tools and data sources.
* **Encapsulation:** An MCP server hides internal logic behind structured Tools, Resources, and Prompts, mirroring private fields and public methods in OOP.
* **Interface Segregation (ISP) & SRP:** MCP promotes small, focused servers (e.g., filesystem, database) so clients only connect to the exact capabilities they need.
