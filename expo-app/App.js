import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useReducer } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';

import {
  CARD_COUNTS,
  GAME_PHASES,
  appReducer,
  createInitialAppState,
  pointsForCardCount,
} from './gameLogic.mjs';

const HIGH_SCORE_KEY = '50:50.highscore';

export default function App() {
  return (
    <SafeAreaProvider>
      <Game />
    </SafeAreaProvider>
  );
}

function Game() {
  const [state, dispatch] = useReducer(appReducer, undefined, createInitialAppState);
  const { game, highScore, highScoreLoaded } = state;

  useEffect(() => {
    let mounted = true;

    async function loadHighScore() {
      let loadedHighScore = 0;
      try {
        const storedValue = await AsyncStorage.getItem(HIGH_SCORE_KEY);
        if (storedValue !== null) {
          const parsedValue = Number.parseInt(storedValue, 10);
          if (Number.isFinite(parsedValue) && parsedValue >= 0) {
            loadedHighScore = parsedValue;
          }
        }
      } catch {
        loadedHighScore = 0;
      }
      if (mounted) {
        dispatch({ type: 'loadHighScore', highScore: loadedHighScore });
      }
    }

    loadHighScore();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!highScoreLoaded || highScore <= 0) {
      return;
    }

    AsyncStorage.setItem(HIGH_SCORE_KEY, String(highScore)).catch(() => undefined);
  }, [highScore, highScoreLoaded]);

  const isChoosing = game.phase === GAME_PHASES.CHOOSING;
  const revealed = !isChoosing;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.logo}>50:50</Text>
        <Text style={styles.subtitle}>Traust du deinem Glück?</Text>

        <View style={styles.scoreRow}>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreLabel}>Punkte</Text>
            <Text style={styles.scoreValue}>{game.score}</Text>
          </View>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreLabel}>Highscore</Text>
            <Text style={styles.scoreValue}>{highScore}</Text>
          </View>
        </View>
        <Text style={styles.round}>Runde: {game.round}</Text>

        <Text style={styles.heading}>Anzahl der Karten</Text>
        <View style={styles.options}>
          {CARD_COUNTS.map((number) => (
            <TouchableOpacity
              key={number}
              accessibilityRole="button"
              accessibilityState={{ selected: game.cardCount === number }}
              style={[
                styles.option,
                game.cardCount === number && styles.optionSelected,
              ]}
              onPress={() => dispatch({ type: 'changeCards', cardCount: number })}
            >
              <Text style={styles.optionText}>{number}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={[styles.status, getStatusColorStyle(game.phase)]}>
          {getStatusMessage(game)}
        </Text>

        <View style={styles.cards}>
          {Array.from({ length: game.cardCount }, (_, index) => (
            <GameCard
              key={index}
              index={index}
              revealed={revealed}
              isWinner={index === game.winner}
              isSelected={index === game.selectedIndex}
              disabled={!isChoosing}
              onPress={() => dispatch({ type: 'select', index })}
            />
          ))}
        </View>

        {game.phase === GAME_PHASES.WON && (
          <TouchableOpacity
            accessibilityRole="button"
            style={styles.primaryButton}
            onPress={() => dispatch({ type: 'next' })}
          >
            <Text style={styles.primaryButtonText}>Nächste Runde</Text>
          </TouchableOpacity>
        )}

        {game.phase === GAME_PHASES.OVER && (
          <TouchableOpacity
            accessibilityRole="button"
            style={styles.primaryButton}
            onPress={() => dispatch({ type: 'restart' })}
          >
            <Text style={styles.primaryButtonText}>Nochmal spielen</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.footer}>Ein Spiel. Eine Chance. 50:50.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function GameCard({ index, revealed, isWinner, isSelected, disabled, onPress }) {
  let symbol = '?';
  let cardColorStyle = null;
  let accessibilityLabel = `Karte ${index + 1}, verdeckt`;

  if (revealed && isWinner) {
    symbol = '✓';
    cardColorStyle = styles.winningCard;
    accessibilityLabel = `Karte ${index + 1}, Gewinnkarte`;
  } else if (revealed) {
    symbol = '×';
    cardColorStyle = styles.losingCard;
    accessibilityLabel = `Karte ${index + 1}, Niete`;
  }

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      onPress={onPress}
      style={[styles.card, cardColorStyle, isSelected && styles.selectedCard]}
    >
      <Text style={[styles.cardText, revealed && styles.revealedCardText]}>
        {symbol}
      </Text>
    </TouchableOpacity>
  );
}

function getStatusMessage(game) {
  if (game.phase === GAME_PHASES.WON) {
    return `Richtig! +${pointsForCardCount(game.cardCount)} Punkte`;
  }
  if (game.phase === GAME_PHASES.OVER) {
    return `Niete! Endstand: ${game.score} Punkte`;
  }
  return `Wähle eine Karte. Gewinn: +${pointsForCardCount(game.cardCount)} Punkte`;
}

function getStatusColorStyle(phase) {
  if (phase === GAME_PHASES.WON) {
    return styles.statusWin;
  }
  if (phase === GAME_PHASES.OVER) {
    return styles.statusLoss;
  }
  return null;
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#101827',
  },
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    paddingBottom: 36,
  },
  logo: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  subtitle: {
    color: '#aab4c5',
    fontSize: 16,
    marginBottom: 24,
  },
  scoreRow: {
    width: '100%',
    maxWidth: 350,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  scoreItem: {
    flex: 1,
    alignItems: 'center',
  },
  scoreLabel: {
    color: '#aab4c5',
    fontSize: 14,
    marginBottom: 4,
  },
  scoreValue: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#55e6a5',
  },
  round: {
    color: '#ffffff',
    marginBottom: 22,
  },
  heading: {
    color: '#ffffff',
    fontSize: 17,
    marginBottom: 12,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 22,
  },
  option: {
    minWidth: 52,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: '#263449',
    borderRadius: 10,
  },
  optionSelected: {
    backgroundColor: '#168b68',
  },
  optionText: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  status: {
    minHeight: 48,
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 14,
  },
  statusWin: {
    color: '#55e6a5',
  },
  statusLoss: {
    color: '#ff7777',
  },
  cards: {
    width: '100%',
    maxWidth: 350,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 20,
  },
  card: {
    width: 65,
    height: 95,
    backgroundColor: '#ffffff',
    borderRadius: 10,
    borderWidth: 3,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  winningCard: {
    backgroundColor: '#168b68',
  },
  losingCard: {
    backgroundColor: '#a83f4b',
  },
  selectedCard: {
    borderColor: '#ffffff',
  },
  cardText: {
    fontSize: 35,
    fontWeight: 'bold',
    color: '#168b68',
  },
  revealedCardText: {
    color: '#ffffff',
  },
  primaryButton: {
    backgroundColor: '#168b68',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    marginTop: 4,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  footer: {
    color: '#738096',
    marginTop: 28,
    textAlign: 'center',
  },
});
