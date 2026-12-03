/** Domain object for one country, territory, or autonomous region. */
export class Country {
  constructor({ name, iso, capital, continent, region, latitude, longitude, status = 'sovereign', parentCountry = null, clues = [], aliases = [] }) {
    this.name = name; this.iso = iso; this.capital = capital; this.continent = continent; this.region = region;
    this.latitude = Number(latitude); this.longitude = Number(longitude); this.status = status; this.parentCountry = parentCountry;
    this.aliases = Object.freeze([...aliases]);
    this.clues = Object.freeze((clues.length >= 3 ? clues : [`${name} is in ${region}.`, `Its administrative centre is ${capital}.`, status === 'sovereign' ? `${name} is a sovereign state.` : `${name} is associated with ${parentCountry || 'another sovereign state'}.`]).slice(0, 3));
    Object.freeze(this);
  }
  getCoordinates() { return { latitude: this.latitude, longitude: this.longitude }; }
  getHint(attemptNumber = 1) { return this.clues[Math.min(Math.max(attemptNumber - 1, 0), 2)]; }
  matches(value) { const normalized = String(value ?? '').trim().toLowerCase(); return [this.name, this.iso, ...this.aliases].some((item) => String(item).toLowerCase() === normalized); }
}
export class Locatable { getCoordinates() { throw new Error('Locatable must provide getCoordinates().'); } }
export class Hintable { getHint() { throw new Error('Hintable must provide getHint().'); } }
