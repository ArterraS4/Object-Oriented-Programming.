# Agentic Programming Lab — Global Explorer (Mystery Globe Mini-Game)

* **Architecture & Design Document:** [DEVELOPMENT_DOC.md](./DEVELOPMENT_DOC.md)
* **Source Code:** [`.`](.)
* **Automated Tests:** [`./tests`](./tests)

## 1. Project Overview
**Global Explorer** is an interactive object-oriented "Guess the Country" web mini-game inspired by Globle and GeoGuessr. Built with modular ES6 classes following SOLID principles (Single Responsibility Principle, Interface Segregation Principle, and Inheritance), players explore an interactive 3D world globe and identify countries and territories using proximity distance feedback and progressive clues.

## 2. Relation of Model Context Protocol (MCP) to OOP
* **Abstraction & Polymorphism:** Just as an OOP interface defines strict method signatures without exposing implementation details, MCP provides a standardized JSON-RPC protocol so any AI client can communicate with external tools and data sources uniformly.
* **Encapsulation:** An MCP server hides internal logic, state, and credentials behind well-defined **Tools, Resources, and Prompts**, mirroring private fields and public methods in OOP.
* **Interface Segregation Principle (ISP) & Single Responsibility Principle (SRP):** Rather than building one monolithic tool server, MCP encourages focused, single-purpose servers (e.g., filesystem, database, calendar) so clients depend only on the exact capabilities they need.
* **Dependency Inversion Principle (DIP):** Both high-level AI agents and low-level external tools depend on the open MCP protocol abstraction rather than concrete implementations.

## 3. Multi-Agent Pipeline & Output Screenshots

### Agent 1 — Developer Agent (`Implement`)
![Developer Agent Chat](./images/agent1_developer.png)

### Agent 2 — Evaluator Agent (`Evaluate`)
![Evaluator Agent Chat](./images/agent2_evaluator.png)

### Agent 3 — Tester Agent (`Test`)
![Tester Agent Chat & Passing Tests](./images/agent3_tester.png)

### Final Application Output
![Global Explorer Running Game](./images/game_output.png)
