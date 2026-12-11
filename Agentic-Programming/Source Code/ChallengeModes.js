export class BaseChallenge {
  constructor(id, title, instruction) { this.id = id; this.title = title; this.instruction = instruction; }
  generatePrompt() { throw new Error('Challenge must implement generatePrompt().'); }
  validateAnswer() { throw new Error('Challenge must implement validateAnswer().'); }
  normalize(value) { return String(value ?? '').trim().toLowerCase(); }
}

export class CapitalChallenge extends BaseChallenge {
  constructor() { super('capital', 'Capital Challenge', 'A capital is shown as the clue. Select the country that contains it, then lock in your answer.'); }
  generatePrompt(country) { return `Which country has <strong>${country.capital}</strong> as its capital?`; }
  validateAnswer(guess, country) { return this.normalize(guess) === this.normalize(country.name); }
}

export class MysteryGlobeChallenge extends BaseChallenge {
  constructor() { super('mystery', 'Mystery Globe', 'Use distance feedback and progressive clues to find the hidden country.'); }
  generatePrompt(country, attempt = 1) { return `<span class="clue-label">CLUE ${attempt}</span> ${country.getHint(attempt)}`; }
  validateAnswer(guess, country) { return this.normalize(guess) === this.normalize(country.name); }
}

export function createChallengeModes() {
  return [new MysteryGlobeChallenge(), new CapitalChallenge()];
}
