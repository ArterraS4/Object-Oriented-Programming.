import { feedbackFor } from './GeoCalculator.js';
import { GAME_STATES } from './GameStates.js';

export { GAME_STATES };

export class GameEngine {
  constructor(repository, scoreManager, modes, callbacks = {}) { this.repository = repository; this.scoreManager = scoreManager; this.modes = modes; this.callbacks = callbacks; this.sessionSize = 10; this.reset(); }
  reset() { this.state = GAME_STATES.MENU; this.round = 0; this.attempts = 0; this.target = null; this.mode = this.modes[0]; this.recentTargets = new Set(); this.guessedThisRound = new Set(); this.lastResult = null; this.scoreManager.reset(); this.emit(); }
  start(modeId, includeTerritories = true) { this.includeTerritories = includeTerritories; this.mode = this.modes.find((mode) => mode.id === modeId) || this.modes[0]; this.scoreManager.reset(); this.round = 0; this.recentTargets.clear(); this.state = GAME_STATES.ACTIVE_ROUND; this.nextRound(); }
  nextRound() { if (this.state === GAME_STATES.GAME_OVER || this.round >= this.sessionSize) { this.state = GAME_STATES.GAME_OVER; this.emit(); return; } const options = this.repository.getAll({ includeTerritories: this.includeTerritories }).filter((country) => !this.recentTargets.has(country.iso)); const pool = options.length ? options : this.repository.getAll({ includeTerritories: this.includeTerritories }); this.target = pool[Math.floor(Math.random() * pool.length)]; this.recentTargets.add(this.target.iso); this.attempts = 0; this.guessedThisRound.clear(); this.lastResult = null; this.round += 1; this.state = GAME_STATES.ACTIVE_ROUND; this.emit(); }
  submitGuess(value) { if (this.state !== GAME_STATES.ACTIVE_ROUND || !this.target) return { accepted: false, locked: true, message: 'This expedition is locked. Start a new expedition to play again.' }; const guess = typeof value === 'string' ? this.repository.findByName(value) : value; if (!guess) return { accepted: false, message: 'Choose a country or territory from the suggestions.' }; if (this.guessedThisRound.has(guess.iso)) return { accepted: false, duplicate: true, message: 'You already tried that location. Try another country.' }; this.guessedThisRound.add(guess.iso); this.attempts += 1; const valid = this.mode.validateAnswer(guess.name, this.target); const geo = feedbackFor(guess, this.target); const result = { accepted: true, correct: valid, guess, target: this.target, attempt: this.attempts, clue: this.target.getHint(this.attempts), ...geo }; this.lastResult = result; if (valid) { this.scoreManager.recordGuess(); result.reward = this.scoreManager.awardCorrect(); this.state = GAME_STATES.ROUND_RESULT; } else { this.scoreManager.recordMiss(); } this.emit(); return result; }
  continue() { if (this.state === GAME_STATES.ROUND_RESULT) this.nextRound(); }
  getPrompt() { return this.target ? this.mode.generatePrompt(this.target, this.attempts + 1) : ''; }
  getModeDescription() { return this.mode?.instruction || ''; }
  emit() { this.callbacks.onStateChange?.(this); }
}
