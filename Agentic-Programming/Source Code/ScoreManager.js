export class ScoreManager {
  constructor() { this.reset(); }
  reset() { this.score = 0; this.guesses = 0; this.streak = 0; this.bestStreak = 0; }
  recordGuess() { this.guesses += 1; return this.guesses; }
  awardCorrect() {
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    const multiplier = Math.min(1 + Math.floor((this.streak - 1) / 3) * 0.5, 3);
    const points = Math.round(100 * multiplier);
    this.score += points;
    return { points, multiplier };
  }
  recordMiss() { this.recordGuess(); this.streak = 0; return this.guesses; }
  isGameOver() { return false; }
  getSnapshot() { return { score: this.score, guesses: this.guesses, streak: this.streak, bestStreak: this.bestStreak }; }
}
