export class ScoreManager {
  constructor(maxLives = 3) { this.maxLives = maxLives; this.reset(); }
  reset() { this.score = 0; this.lives = this.maxLives; this.streak = 0; this.bestStreak = 0; }
  awardCorrect() {
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    const multiplier = Math.min(1 + Math.floor((this.streak - 1) / 3) * 0.5, 3);
    const points = Math.round(100 * multiplier);
    this.score += points;
    return { points, multiplier };
  }
  recordMiss() { this.streak = 0; this.lives = Math.max(0, this.lives - 1); return this.lives; }
  isGameOver() { return this.lives <= 0; }
  getSnapshot() { return { score: this.score, lives: this.lives, streak: this.streak, bestStreak: this.bestStreak }; }
}
