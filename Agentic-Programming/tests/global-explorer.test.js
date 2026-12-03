import { test } from 'node:test';
import assert from 'node:assert/strict';

import { CountryRepository } from '../Source Code/CountryRepository.js';
import { GameEngine, GAME_STATES } from '../Source Code/GameEngine.js';
import { createChallengeModes } from '../Source Code/ChallengeModes.js';
import { haversineDistance, initialBearing, compassDirection, heatBand, formatDistance } from '../Source Code/GeoCalculator.js';
import { ScoreManager } from '../Source Code/ScoreManager.js';

const repository = new CountryRepository();

function createEngine(maxLives = 3) {
  return new GameEngine(
    repository,
    new ScoreManager(maxLives),
    createChallengeModes(),
    { onStateChange() {} }
  );
}

test('calculates Haversine distance and cardinal bearing', () => {
  const distance = haversineDistance({ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 1 });

  assert.ok(Math.abs(distance - 111.195) < 0.1, `expected approximately 111.195 km, got ${distance}`);
  assert.ok(Math.abs(initialBearing({ latitude: 0, longitude: 0 }, { latitude: 0, longitude: 1 }) - 90) < 0.001);
  assert.equal(compassDirection(90), 'E');
  assert.equal(heatBand(0), 'exact');
  assert.equal(heatBand(1499), 'hot');
  assert.equal(heatBand(1500), 'warm');
  assert.equal(heatBand(4000), 'cool');
  assert.equal(heatBand(8001), 'freezing');
  assert.equal(formatDistance(1420.4), '1,420 km');
});

test('repository contains at least 235 valid entries with valid coordinates', () => {
  const countries = repository.getAll();
  const sovereigns = repository.getAll({ includeTerritories: false });

  assert.ok(countries.length >= 235, `expected at least 235 entries, got ${countries.length}`);
  assert.ok(sovereigns.length >= 197, `expected 195 UN states plus Taiwan and Kosovo, got ${sovereigns.length}`);
  for (const country of countries) {
    assert.equal(typeof country.latitude, 'number', `${country.name} latitude is not numeric`);
    assert.equal(typeof country.longitude, 'number', `${country.name} longitude is not numeric`);
    assert.ok(Number.isFinite(country.latitude), `${country.name} latitude is not finite`);
    assert.ok(Number.isFinite(country.longitude), `${country.name} longitude is not finite`);
    assert.ok(country.latitude >= -90 && country.latitude <= 90, `${country.name} latitude out of range`);
    assert.ok(country.longitude >= -180 && country.longitude <= 180, `${country.name} longitude out of range`);
  }
});

test('score increases for correct answers and lives never fall below zero', () => {
  const score = new ScoreManager(2);

  assert.deepEqual(score.awardCorrect(), { points: 100, multiplier: 1 });
  assert.equal(score.score, 100);
  assert.equal(score.lives, 2);

  assert.equal(score.recordMiss(), 1);
  assert.equal(score.recordMiss(), 0);
  assert.equal(score.recordMiss(), 0);
  assert.equal(score.lives, 0);
  assert.ok(score.lives >= 0);
});

test('rejects unrecognized and duplicate guesses without deducting a life', () => {
  const engine = createEngine();
  engine.start('mystery', true);
  const wrongGuess = repository.getAll().find((country) => country.iso !== engine.target.iso);

  const unrecognized = engine.submitGuess('not-a-real-location');
  assert.equal(unrecognized.accepted, false);
  assert.equal(engine.scoreManager.lives, 3);

  const firstGuess = engine.submitGuess(wrongGuess);
  assert.equal(firstGuess.accepted, true);
  assert.equal(engine.scoreManager.lives, 2);

  const duplicate = engine.submitGuess(wrongGuess);
  assert.equal(duplicate.accepted, false);
  assert.equal(duplicate.duplicate, true);
  assert.equal(engine.scoreManager.lives, 2);
});

test('clamps lives at zero and blocks submitGuess after GAME_OVER', () => {
  const engine = createEngine(1);
  engine.start('mystery', true);
  const wrongGuess = repository.getAll().find((country) => country.iso !== engine.target.iso);

  const miss = engine.submitGuess(wrongGuess);
  assert.equal(miss.accepted, true);
  assert.equal(engine.scoreManager.lives, 0);
  assert.equal(engine.state, GAME_STATES.GAME_OVER);

  const afterGameOver = engine.submitGuess(wrongGuess);
  assert.equal(afterGameOver.accepted, false);
  assert.equal(afterGameOver.locked, true);
  assert.equal(engine.scoreManager.lives, 0);

  engine.submitGuess(wrongGuess);
  assert.equal(engine.scoreManager.lives, 0);
});

test('blocks guesses outside ACTIVE_ROUND state', () => {
  const engine = createEngine();

  const beforeStart = engine.submitGuess('France');
  assert.equal(beforeStart.accepted, false);
  assert.equal(beforeStart.locked, true);

  engine.start('mystery', true);
  const target = engine.target;
  const correct = engine.submitGuess(target);
  assert.equal(correct.correct, true);
  assert.equal(engine.state, GAME_STATES.ROUND_RESULT);

  const afterRound = engine.submitGuess('France');
  assert.equal(afterRound.accepted, false);
  assert.equal(afterRound.locked, true);
});

test('does not select the same target in consecutive rounds', () => {
  const engine = createEngine();
  engine.start('mystery', true);
  const targets = [];

  for (let round = 0; round < 10; round += 1) {
    targets.push(engine.target.iso);
    const correct = engine.submitGuess(engine.target);
    assert.equal(correct.correct, true);
    if (round < 9) engine.continue();
  }

  for (let index = 1; index < targets.length; index += 1) {
    assert.notEqual(targets[index], targets[index - 1]);
  }
});
