# Agentic Programming Lab — Global Explorer (Interactive Mystery Globe)

* **Development Document (3+ Revisions):** [DEVELOPMENT_DOC.md](./DEVELOPMENT_DOC.md)
* **Evaluator Audit Report:** [EVALUATOR_AGENT.md](./EVALUATOR_AGENT.md)
* **Source Code:** [`./Source Code`](./Source%20Code)
* **Automated Test Suite:** [`./tests`](./tests)

---

## 1. Project Overview
**Global Explorer** is an interactive, object-oriented **"Guess the Country"** web mini-game inspired by [Globle](https://globle-game.com), [GeoGuessr](https://geoguessr.com), and the grand-strategy world map aesthetic of [Rise of Nations](https://roblox.com). 

Players explore an interactive, rotatable 3D world globe containing **~245 countries and inhabited territories** (all 195 UN-recognized sovereign states, Taiwan, Kosovo, and dependent territories) and identify hidden targets using proximity distance feedback, compass bearing arrows, and progressive clues.

---

## 2. Object-Oriented Design (SOLID Principles)
Acting as the **Software Architect**, I designed the application around strict OOP modularity before delegating implementation to the AI coding agents:

* **Single Responsibility Principle (SRP):**
  * `Country`: Encapsulates immutable nation/territory attributes (name, ISO code, capital, region, sovereign status, latitude, longitude, and 3 progressive clues).
  * `CountryRepository`: Manages loading, indexing, and filtering the ~245-entity dataset without handling game rules or rendering.
  * `GeoCalculator`: Pure mathematical utility responsible exclusively for Haversine distance (km), compass bearing arrows, and proximity heat-map tiers.
  * `ScoreManager`: Tracks guess counts, streaks, and scoring state independently from UI controls.
  * `GlobeRenderer`: Handles HTML5 Canvas / D3-geo orthographic globe projection, drag rotation, zoom, and territory rendering.
  * `GameEngine`: Coordinates round lifecycle states (`MENU`, `ACTIVE_ROUND`, `ROUND_RESULT`, `GAME_OVER`) and enforces failure thresholds.
* **Interface Segregation Principle (ISP):**
  * Small, role-specific contracts (`Locatable`, `Hintable`, and `ChallengeMode`) ensure classes only depend on the exact methods they require.
* **Inheritance & Polymorphism:**
  * `BaseChallenge` defines the shared challenge contract extended by specialized game modes (`MysteryGlobeChallenge` and `CapitalChallenge`).

---

## 3. Multi-Agent Pipeline (Human-in-the-Loop)
Rather than relying on a single monolithic prompt, I orchestrated three specialized Codex agents mirroring the **Single Responsibility Principle**:

```text
Architect (Human) -> DEVELOPMENT_DOC.md
                         |
                         v
      [Agent 1: Developer] ---> Implements OOP classes in .
               ^                        |
               |                        v
      [Agent 3: Tester] <---> [Agent 2: Evaluator]
   (Runs unit tests in tests/)   (Audits SOLID & edge cases)
```

1. **Agent 1 — Developer (`Implement`):** Built the modular ES6 classes, ~245-country/territory repository, and interactive globe UI strictly following `DEVELOPMENT_DOC.md`.
2. **Agent 2 — Evaluator (`Evaluate`):** Audited `.` against `DEVELOPMENT_DOC.md` to verify SRP/ISP separation, coordinate bounds, and failure thresholds without modifying production code directly.
3. **Agent 3 — Tester (`Test`):** Created and executed automated unit tests in `./tests` validating dataset completeness, Haversine math, duplicate-guess protection, and `GAME_OVER` input locks.

---

## 4. Relation of Model Context Protocol (MCP) to OOP
The **Model Context Protocol (MCP)** is an open standard that connects AI clients (such as Codex, Claude, or ChatGPT) to external tools, files, and data sources. Its architecture maps directly to core Object-Oriented Programming principles:

1. **Abstraction & Polymorphism (Standardized Interfaces):** Just as an OOP `interface` defines method signatures without exposing internal implementation details, MCP defines a universal JSON-RPC protocol so any AI host can interact with any MCP server uniformly.
2. **Encapsulation:** An MCP server hides internal business logic, database queries, and API credentials behind structured **Tools**, **Resources**, and **Prompts**—mirroring how an OOP class protects private fields behind public methods.
3. **Interface Segregation Principle (ISP) & Single Responsibility Principle (SRP):** Rather than building one bloated monolithic server, MCP encourages small, focused servers (e.g., a GitHub server, a filesystem server, a calendar server) so AI agents connect only to the exact capabilities they need.
4. **Dependency Inversion Principle (DIP):** High-level AI agents and low-level external integrations both depend on the open MCP protocol specification (the abstraction) rather than tight coupling to concrete implementations.

---

## 5. Multi-Agent Workflow & Application Output

### Agent 1 — Developer Agent (`Implement`)
![Developer Agent Chat](./images/Agent1_developer.png)

### Agent 2 — Evaluator Agent (`Evaluate`)
![Evaluator Agent Chat](./images/Agent2_evaluator.png)

### Agent 3 — Tester Agent (`Test`)
![Tester Agent Chat & Passing Tests](./images/Agent3_tester.png)

### Final Application Output — Global Explorer
![Global Explorer Running Game](./images/game_output_final.png)
