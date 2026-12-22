export const CARD_COUNTS = Object.freeze([2, 4, 8, 16]);

export const GAME_PHASES = Object.freeze({
  CHOOSING: 'choosing',
  WON: 'won',
  OVER: 'over',
});

export function pointsForCardCount(cardCount) {
  return cardCount - 1;
}

export function createRound(cardCount, score = 0, round = 1, random = Math.random) {
  if (!CARD_COUNTS.includes(cardCount)) {
    throw new RangeError(`Unsupported card count: ${cardCount}`);
  }

  return {
    cardCount,
    score,
    round,
    phase: GAME_PHASES.CHOOSING,
    winner: Math.floor(random() * cardCount),
    selectedIndex: null,
  };
}

export function gameReducer(state, action) {
  switch (action.type) {
    case 'select': {
      if (
        state.phase !== GAME_PHASES.CHOOSING ||
        !Number.isInteger(action.index) ||
        action.index < 0 ||
        action.index >= state.cardCount
      ) {
        return state;
      }

      const isWinner = action.index === state.winner;
      return {
        ...state,
        selectedIndex: action.index,
        phase: isWinner ? GAME_PHASES.WON : GAME_PHASES.OVER,
        score: isWinner ? state.score + pointsForCardCount(state.cardCount) : state.score,
      };
    }
    case 'next': {
      if (state.phase !== GAME_PHASES.WON) {
        return state;
      }
      return createRound(state.cardCount, state.score, state.round + 1);
    }
    case 'restart':
      return createRound(state.cardCount);
    case 'changeCards': {
      if (!CARD_COUNTS.includes(action.cardCount)) {
        return state;
      }
      return createRound(action.cardCount);
    }
    default:
      return state;
  }
}

export function createInitialAppState() {
  return {
    game: createRound(2),
    highScore: 0,
    highScoreLoaded: false,
  };
}

export function appReducer(state, action) {
  if (action.type === 'loadHighScore') {
    const loadedHighScore =
      Number.isFinite(action.highScore) && action.highScore >= 0
        ? action.highScore
        : 0;
    return {
      ...state,
      highScore: Math.max(state.highScore, loadedHighScore),
      highScoreLoaded: true,
    };
  }

  const game = gameReducer(state.game, action);
  if (game === state.game) {
    return state;
  }

  return {
    ...state,
    game,
    highScore: Math.max(state.highScore, game.score),
  };
}
