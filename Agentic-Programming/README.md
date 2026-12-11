# Agentic Programming Lab — Global Explorer (Mystery Globe Mini-Game)

* **Development Document:** [DEVELOPMENT_DOC.md](./DEVELOPMENT_DOC.md)
* **Source Code:** [`.`](.)
* **Automated Tests:** [`./tests`](./tests)

## Relation of Model Context Protocol (MCP) to OOP
* **Abstraction & Polymorphism:** Like an OOP interface defining method signatures without exposing internals, MCP provides a universal JSON-RPC contract connecting AI clients to external tools and data sources.
* **Encapsulation:** An MCP server hides internal logic and credentials behind structured Tools, Resources, and Prompts, mirroring private fields and public methods in OOP.
* **Interface Segregation (ISP) & SRP:** MCP promotes small, single-purpose servers so clients depend only on the exact capabilities they require.

## Agent Workflow & Final Application Screenshots
### Agent 1 — Developer (`Implement`)
![Developer Agent](./images/agent1_developer.png)

### Agent 2 — Evaluator (`Evaluate`)
![Evaluator Agent](./images/agent2_evaluator.png)

### Agent 3 — Tester (`Test`)
![Tester Agent](./images/agent3_tester.png)

### Final Game Output
![Global Explorer Game](./images/game_output.png)
