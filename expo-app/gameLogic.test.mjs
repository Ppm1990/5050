import assert from 'node:assert/strict';
import test from 'node:test';

import {
  CARD_COUNTS,
  GAME_PHASES,
  appReducer,
  createInitialAppState,
  createRound,
  gameReducer,
  pointsForCardCount,
} from './gameLogic.mjs';

test('a round has one deterministic winner and the requested card count', () => {
  const game = createRound(4, 0, 1, () => 0.25);

  assert.equal(game.cardCount, 4);
  assert.equal(game.winner, 1);
  assert.equal(game.score, 0);
  assert.equal(game.round, 1);
  assert.equal(game.phase, GAME_PHASES.CHOOSING);
  assert.equal(game.selectedIndex, null);
});

test('a winning card awards card count minus one points', () => {
  const game = createRound(4, 0, 1, () => 0);
  const result = gameReducer(game, { type: 'select', index: 0 });

  assert.equal(result.score, 3);
  assert.equal(result.phase, GAME_PHASES.WON);
  assert.equal(result.selectedIndex, 0);
});

test('a Niete ends the run without changing the score', () => {
  const game = createRound(4, 5, 2, () => 0);
  const result = gameReducer(game, { type: 'select', index: 1 });

  assert.equal(result.score, 5);
  assert.equal(result.phase, GAME_PHASES.OVER);
  assert.equal(result.selectedIndex, 1);
});

test('the next round keeps the score and increments the round', () => {
  const game = createRound(2, 0, 1, () => 0);
  const won = gameReducer(game, { type: 'select', index: 0 });
  const next = gameReducer(won, { type: 'next' });

  assert.equal(next.score, 1);
  assert.equal(next.round, 2);
  assert.equal(next.phase, GAME_PHASES.CHOOSING);
  assert.equal(next.selectedIndex, null);
  assert.ok(next.winner >= 0 && next.winner < 2);
});

test('changing the card count starts a fresh game', () => {
  const game = createRound(4, 9, 4, () => 0);
  const result = gameReducer(game, { type: 'changeCards', cardCount: 16 });

  assert.equal(result.cardCount, 16);
  assert.equal(result.score, 0);
  assert.equal(result.round, 1);
  assert.equal(result.phase, GAME_PHASES.CHOOSING);
});

test('invalid selections and actions do not change the state', () => {
  const game = createRound(2, 0, 1, () => 0);

  assert.equal(gameReducer(game, { type: 'select', index: 2 }), game);
  assert.equal(gameReducer(game, { type: 'next' }), game);
  assert.equal(gameReducer(game, { type: 'changeCards', cardCount: 3 }), game);
  assert.equal(gameReducer(game, { type: 'unknown' }), game);
});

test('all supported card counts use the agreed scoring rule', () => {
  assert.deepEqual(CARD_COUNTS, [2, 4, 8, 16]);
  assert.deepEqual(CARD_COUNTS.map(pointsForCardCount), [1, 3, 7, 15]);
  assert.throws(() => createRound(3), RangeError);
});

test('the app reducer updates the high score together with a winning score', () => {
  const initial = {
    ...createInitialAppState(),
    game: createRound(4, 0, 1, () => 0),
    highScoreLoaded: true,
  };
  const result = appReducer(initial, { type: 'select', index: 0 });

  assert.equal(result.game.score, 3);
  assert.equal(result.highScore, 3);
});

test('loading a lower high score never reduces the current high score', () => {
  const initial = {
    ...createInitialAppState(),
    highScore: 8,
    game: createRound(2, 5, 2, () => 0),
  };
  const result = appReducer(initial, { type: 'loadHighScore', highScore: 3 });

  assert.equal(result.highScore, 8);
  assert.equal(result.highScoreLoaded, true);
});

test('restarting preserves the high score but resets the current game', () => {
  const initial = {
    ...createInitialAppState(),
    highScore: 12,
    highScoreLoaded: true,
    game: createRound(4, 7, 3, () => 0),
  };
  const result = appReducer(initial, { type: 'restart' });

  assert.equal(result.highScore, 12);
  assert.equal(result.game.score, 0);
  assert.equal(result.game.round, 1);
  assert.equal(result.game.phase, GAME_PHASES.CHOOSING);
});
