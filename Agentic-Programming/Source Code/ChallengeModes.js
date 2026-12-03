export class BaseChallenge {
  constructor(id, title, instruction) { this.id = id; this.title = title; this.instruction = instruction; }
  generatePrompt() { throw new Error('Challenge must implement generatePrompt().'); }
  validateAnswer() { throw new Error('Challenge must implement validateAnswer().'); }
  normalize(value) { return String(value ?? '').trim().toLowerCase(); }
}

export class CapitalChallenge extends BaseChallenge {
  constructor() { super('capital', 'Capital Quest', 'Find the country whose capital matches the clue.'); }
  generatePrompt(country) { return `Which country has <strong>${country.capital}</strong> as its capital?`; }
  validateAnswer(guess, country) { return this.normalize(guess) === this.normalize(country.name); }
}

export class ContinentChallenge extends BaseChallenge {
  constructor() { super('continent', 'Continental Sprint', 'Find a country hidden on the highlighted continent.'); }
  generatePrompt(country) { return `Click or choose a country in <strong>${country.continent}</strong>.`; }
  validateAnswer(guess, country) {
    const value = typeof guess === 'object' ? guess?.continent : guess;
    return this.normalize(value) === this.normalize(country.continent);
  }
}

export class MysteryClueChallenge extends BaseChallenge {
  constructor() { super('mystery', 'Mystery Clues', 'Use progressive clues to uncover the mystery country.'); }
  generatePrompt(country, attempt = 1) { return `<span class="clue-label">CLUE ${attempt}</span> ${country.getHint(attempt)}`; }
  validateAnswer(guess, country) { return this.normalize(guess) === this.normalize(country.name); }
}

export function createChallengeModes() {
  return [new CapitalChallenge(), new ContinentChallenge(), new MysteryClueChallenge()];
}
