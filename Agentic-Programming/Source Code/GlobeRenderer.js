const TAU = Math.PI * 2;
const RAD = Math.PI / 180;
const TOPOLOGY_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';
const normalize = (value) => String(value ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/gi, '').toLowerCase();

export class GlobeRenderer {
  constructor(canvas, countries, { onSelect = () => {} } = {}) {
    this.canvas = canvas;
    this.context = canvas.getContext('2d');
    this.countries = countries;
    this.onSelect = onSelect;
    this.rotation = { longitude: -12, latitude: 8 };
    this.zoom = 1;
    this.drag = null;
    this.features = [];
    this.shapes = [];
    this.hitPaths = [];
    this.guesses = new Map();
    this.frame = 0;
    this.stars = [];
    this.resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(() => this.resize()) : null;
    this.resizeObserver?.observe(canvas);
    canvas.addEventListener('pointerdown', (event) => this.beginDrag(event));
    canvas.addEventListener('pointermove', (event) => this.moveDrag(event));
    canvas.addEventListener('pointerup', (event) => this.endDrag(event));
    canvas.addEventListener('pointercancel', () => this.endDrag());
    canvas.addEventListener('wheel', (event) => { event.preventDefault(); this.zoom = Math.max(.75, Math.min(1.65, this.zoom - event.deltaY * .001)); this.requestDraw(); }, { passive: false });
    this.resize();
    this.loadWorld();
  }

  async loadWorld() {
    try {
      if (!globalThis.d3 || !globalThis.topojson) {
        window.setTimeout(() => this.loadWorld(), 150);
        return;
      }
      const response = await fetch(TOPOLOGY_URL);
      if (!response.ok) throw new Error('World map unavailable');
      const topology = await response.json();
      this.features = globalThis.topojson.feature(topology, topology.objects.countries).features;
      // world-atlas stores some countries as MultiPolygons (and some as a
      // collection of islands). Flatten them into drawable pieces while
      // retaining the source name for hit-testing against the game catalogue.
      this.shapes = this.features.flatMap((feature) => {
        const geometry = feature.geometry;
        if (!geometry) return [];
        const polygons = geometry.type === 'Polygon'
          ? [geometry.coordinates]
          : geometry.type === 'MultiPolygon'
            ? geometry.coordinates
            : [];
        return polygons.map((polygon) => ({
          countryName: feature.properties?.name || feature.id || '',
          polygon
        }));
      });
      this.requestDraw();
    } catch {
      this.features = [];
      this.shapes = [];
      this.requestDraw();
    }
  }

  setCountries(countries) { this.countries = countries; this.requestDraw(); }
  setGuess(country, result) { if (country) this.guesses.set(country.iso, result); this.requestDraw(); }
  clearGuesses() { this.guesses.clear(); this.requestDraw(); }
  requestDraw() { if (this.frame) return; this.frame = requestAnimationFrame(() => { this.frame = 0; this.draw(); }); }

  resize() {
    const bounds = this.canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    this.canvas.width = Math.max(1, Math.floor(bounds.width * ratio));
    this.canvas.height = Math.max(1, Math.floor(bounds.height * ratio));
    this.context.setTransform(ratio, 0, 0, ratio, 0, 0);
    this.width = bounds.width;
    this.height = bounds.height;
    this.stars = Array.from({ length: Math.max(55, Math.floor(this.width * this.height / 11000)) }, (_, index) => ({
      x: ((index * 83) % 997) / 997,
      y: ((index * 47 + 19) % 991) / 991,
      radius: index % 9 === 0 ? 1.15 : .55,
      alpha: .24 + (index % 5) * .08
    }));
    this.requestDraw();
  }

  project(latitude, longitude) {
    const lat = latitude * RAD;
    const lon = (longitude + this.rotation.longitude) * RAD;
    const centerLat = this.rotation.latitude * RAD;
    const cosc = Math.sin(centerLat) * Math.sin(lat) + Math.cos(centerLat) * Math.cos(lat) * Math.cos(lon);
    if (cosc < 0) return null;
    const radius = Math.min(this.width, this.height) * .40 * this.zoom;
    return { x: this.width / 2 + radius * Math.cos(lat) * Math.sin(lon), y: this.height / 2 - radius * (Math.cos(centerLat) * Math.sin(lat) - Math.sin(centerLat) * Math.cos(lat) * Math.cos(lon)) };
  }

  pathFor(polygon) {
    const path = new Path2D();
    polygon.forEach((ring) => {
      let started = false;
      ring.forEach(([longitude, latitude]) => {
        const point = this.project(latitude, longitude);
        if (!point) { started = false; return; }
        if (!started) { path.moveTo(point.x, point.y); started = true; } else path.lineTo(point.x, point.y);
      });
      path.closePath();
    });
    return path;
  }

  draw() {
    if (!this.width) return;
    const ctx = this.context;
    const radius = Math.min(this.width, this.height) * .40 * this.zoom;
    const cx = this.width / 2;
    const cy = this.height / 2;
    ctx.clearRect(0, 0, this.width, this.height);
    this.drawSpace(ctx);
    this.drawAtmosphere(ctx, cx, cy, radius);
    const ocean = ctx.createRadialGradient(cx - radius * .35, cy - radius * .48, radius * .08, cx, cy, radius * 1.08);
    ocean.addColorStop(0, '#0c2d48'); ocean.addColorStop(.68, '#0c2d48'); ocean.addColorStop(1, '#0c2d48');
    const terrain = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
    terrain.addColorStop(0, '#3a6b52'); terrain.addColorStop(.55, '#2e5a44'); terrain.addColorStop(1, '#1e4433');
    ctx.beginPath(); ctx.arc(cx, cy, radius, 0, TAU); ctx.fillStyle = ocean; ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, radius, 0, TAU); ctx.clip();
    this.drawGrid(ctx);
    this.hitPaths = [];
    const countryByName = new Map(this.countries.flatMap((country) => [[normalize(country.name), country], ...country.aliases.map((alias) => [normalize(alias), country])]));
    this.shapes.forEach((shape) => {
      const country = countryByName.get(normalize(shape.countryName)) || this.countryForShape(shape);
      const path = this.pathFor(shape.polygon);
      const result = country ? this.guesses.get(country.iso) : null;
      const color = this.heatColor(result?.band);
      ctx.shadowBlur = result ? 12 : 0;
      ctx.shadowColor = color;
      ctx.fillStyle = result ? `${color}88` : (country && (country.name === 'Antarctica' || country.name === 'Greenland') ? '#dbeafe' : terrain);
      ctx.strokeStyle = result ? color : 'rgba(226, 232, 240, 0.55)';
      ctx.lineWidth = result ? 1.35 : .7;
      ctx.fill(path); ctx.stroke(path);
      ctx.shadowBlur = 0;
      if (country) this.hitPaths.push({ path, country });
    });
    this.drawCapitalNodes(ctx);
    ctx.restore();
    ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.arc(cx, cy, radius, 0, TAU); ctx.strokeStyle = 'rgba(114, 235, 255, .78)'; ctx.lineWidth = 1.25; ctx.stroke();
  }

  countryForShape(shape) {
    const aliases = {
      'unitedstatesofamerica': 'unitedstates',
      'russianfederation': 'russia',
      'republicofkorea': 'southkorea',
      'democraticpeoplesrepublicofkorea': 'northkorea',
      'iranislamicrepublicof': 'iran',
      'vietnamsocialistrepublicof': 'vietnam',
      'laopeoplesdemocraticrepublic': 'laos',
      'bolivarianrepublicofvenezuela': 'venezuela',
      'unitedrepublicoftanzania': 'tanzania',
      'democraticrepublicofthecongo': 'democraticrepublicofthecongo',
      'republicofmoldova': 'moldova',
      'czechrepublic': 'czechia',
      'ivorycoast': "coted'ivoire",
      'swaziland': 'eswatini'
    };
    const name = aliases[normalize(shape.countryName)] || normalize(shape.countryName);
    return this.countries.find((country) => normalize(country.name) === name) || null;
  }

  drawSpace(ctx) {
    ctx.fillStyle = '#04070f'; ctx.fillRect(0, 0, this.width, this.height);
    this.stars.forEach((star) => { ctx.beginPath(); ctx.arc(star.x * this.width, star.y * this.height, star.radius, 0, TAU); ctx.fillStyle = `rgba(185, 225, 255, ${star.alpha})`; ctx.fill(); });
  }

  drawAtmosphere(ctx, cx, cy, radius) {
    const glow = ctx.createRadialGradient(cx, cy, radius * .94, cx, cy, radius * 1.12);
    glow.addColorStop(0, 'rgba(0, 0, 0, 0)'); glow.addColorStop(.67, 'rgba(33, 196, 238, .06)'); glow.addColorStop(.88, 'rgba(73, 222, 255, .42)'); glow.addColorStop(1, 'rgba(73, 222, 255, 0)');
    ctx.beginPath(); ctx.arc(cx, cy, radius * 1.11, 0, TAU); ctx.fillStyle = glow; ctx.fill();
    ctx.shadowColor = 'rgba(65, 226, 255, .9)'; ctx.shadowBlur = 18; ctx.beginPath(); ctx.arc(cx, cy, radius + 1, 0, TAU); ctx.strokeStyle = 'rgba(94, 231, 255, .72)'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.shadowBlur = 0;
  }

  heatColor(band) { return { freezing: '#4e9bdd', cool: '#f2cf58', warm: '#ff9d4c', hot: '#ff5d55', exact: '#64f5b0' }[band] || '#43dff8'; }
  drawGrid(ctx) { ctx.strokeStyle = 'rgba(94, 183, 226, .13)'; ctx.lineWidth = .45; for (let latitude = -60; latitude <= 60; latitude += 30) this.arcLine(ctx, latitude, 'lat'); for (let longitude = -150; longitude <= 180; longitude += 30) this.arcLine(ctx, longitude, 'lon'); }
  arcLine(ctx, value, axis) { ctx.beginPath(); for (let i = -90; i <= 90; i += 5) { const point = axis === 'lat' ? this.project(value, i) : this.project(i, value); if (point) ctx.lineTo(point.x, point.y); } ctx.stroke(); }

  drawCapitalNodes(ctx) {
    this.countries.forEach((country) => {
      const point = this.project(country.latitude, country.longitude);
      if (!point) return;
      const result = this.guesses.get(country.iso);
      const color = result ? this.heatColor(result.band) : '#8deaff';
      const size = result ? 2.25 : 1.05;
      ctx.beginPath(); ctx.arc(point.x, point.y, size, 0, TAU); ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = result ? 9 : 3; ctx.fill(); ctx.shadowBlur = 0;
    });
  }

  pointerPoint(event) { const rect = this.canvas.getBoundingClientRect(); return { x: event.clientX - rect.left, y: event.clientY - rect.top }; }
  countryAt(point) { for (let index = this.hitPaths.length - 1; index >= 0; index -= 1) if (this.context.isPointInPath(this.hitPaths[index].path, point.x, point.y)) return this.hitPaths[index].country; return null; }
  beginDrag(event) { this.canvas.setPointerCapture(event.pointerId); this.drag = { x: event.clientX, y: event.clientY, moved: false }; this.canvas.style.cursor = 'grabbing'; }
  moveDrag(event) { if (!this.drag) return; const dx = event.clientX - this.drag.x; const dy = event.clientY - this.drag.y; if (Math.abs(dx) + Math.abs(dy) > 3) this.drag.moved = true; this.rotation.longitude += dx * .42; this.rotation.latitude += dy * .3; this.rotation.latitude = Math.max(-70, Math.min(70, this.rotation.latitude)); this.drag.x = event.clientX; this.drag.y = event.clientY; this.requestDraw(); }
  endDrag(event) { if (this.drag && !this.drag.moved && event) { const country = this.countryAt(this.pointerPoint(event)); if (country) this.onSelect(country); } this.drag = null; this.canvas.style.cursor = 'grab'; }
}

