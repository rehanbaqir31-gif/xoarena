import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  useColorScheme,
  useWindowDimensions,
  View,
} from 'react-native';

type PlayerKey = 'p1' | 'p2';
type BoardValue = PlayerKey | null;
type ThemeMode = 'light' | 'dark';

const WIN_LINES: number[][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const PLAYERS: Record<
  PlayerKey,
  { label: string; symbol: string; color: string; glow: string }
> = {
  p1: {
    label: 'Luna',
    symbol: '🌙',
    color: '#38BDF8',
    glow: 'rgba(56,189,248,0.55)',
  },
  p2: {
    label: 'Stella',
    symbol: '⭐',
    color: '#F472B6',
    glow: 'rgba(244,114,182,0.5)',
  },
};

const THEMES = {
  dark: {
    background: '#020617',
    splashBackground: '#0B1224',
    surface: 'rgba(148,163,184,0.08)',
    surfaceStrong: 'rgba(148,163,184,0.14)',
    card: 'rgba(15,23,42,0.94)',
    cell: 'rgba(30,41,59,0.98)',
    cellEmpty: 'rgba(56,189,248,0.1)',
    border: 'rgba(56,189,248,0.28)',
    text: '#F8FAFC',
    textMuted: '#7DD3FC',
    textSoft: '#BAE6FD',
    orbLuna: '#38BDF8',
    orbStella: '#F472B6',
    orbAccent: '#818CF8',
    primaryBtn: '#0284C7',
    secondaryBtn: '#DB2777',
    boardRing: 'rgba(56,189,248,0.5)',
    winBorder: '#F9A8D4',
    statusBar: 'light-content' as const,
  },
  light: {
    background: '#F0F9FF',
    splashBackground: '#E0F2FE',
    surface: 'rgba(255,255,255,0.92)',
    surfaceStrong: '#FFFFFF',
    card: 'rgba(255,255,255,0.97)',
    cell: '#FFFFFF',
    cellEmpty: 'rgba(2,132,199,0.08)',
    border: 'rgba(2,132,199,0.2)',
    text: '#0C4A6E',
    textMuted: '#0369A1',
    textSoft: '#075985',
    orbLuna: '#0EA5E9',
    orbStella: '#EC4899',
    orbAccent: '#6366F1',
    primaryBtn: '#0284C7',
    secondaryBtn: '#DB2777',
    boardRing: 'rgba(2,132,199,0.35)',
    winBorder: '#DB2777',
    statusBar: 'dark-content' as const,
  },
};

function App() {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState<ThemeMode>(
    systemScheme === 'light' ? 'light' : 'dark',
  );
  const theme = THEMES[themeMode];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={theme.statusBar} backgroundColor={theme.background} />
      <GameWithSplash
        theme={theme}
        themeMode={themeMode}
        onToggleTheme={() =>
          setThemeMode(prev => (prev === 'dark' ? 'light' : 'dark'))
        }
      />
    </SafeAreaView>
  );
}

function GameWithSplash({
  theme,
  themeMode,
  onToggleTheme,
}: {
  theme: (typeof THEMES)['dark'];
  themeMode: ThemeMode;
  onToggleTheme: () => void;
}) {
  const isTestEnv = process.env.NODE_ENV === 'test';
  const [showSplash, setShowSplash] = useState(!isTestEnv);
  const splashOpacity = useRef(new Animated.Value(0)).current;
  const lunaRotate = useRef(new Animated.Value(0)).current;
  const stellaScale = useRef(new Animated.Value(0.75)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const gameOpacity = useRef(new Animated.Value(isTestEnv ? 1 : 0)).current;

  useEffect(() => {
    if (isTestEnv) {
      return;
    }

    Animated.timing(splashOpacity, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();

    const lunaLoop = Animated.loop(
      Animated.timing(lunaRotate, {
        toValue: 1,
        duration: 4200,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );

    const stellaLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(stellaScale, {
          toValue: 1.18,
          duration: 520,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(stellaScale, {
          toValue: 0.82,
          duration: 520,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );

    Animated.timing(titleOpacity, {
      toValue: 1,
      duration: 700,
      delay: 200,
      useNativeDriver: true,
    }).start();

    lunaLoop.start();
    stellaLoop.start();

    const hide = setTimeout(() => {
      Animated.timing(splashOpacity, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start(() => {
        setShowSplash(false);
        Animated.timing(gameOpacity, {
          toValue: 1,
          duration: 480,
          useNativeDriver: true,
        }).start();
      });
      lunaLoop.stop();
      stellaLoop.stop();
    }, 2300);

    return () => {
      clearTimeout(hide);
      lunaLoop.stop();
      stellaLoop.stop();
    };
  }, [gameOpacity, isTestEnv, lunaRotate, splashOpacity, stellaScale, titleOpacity]);

  if (showSplash) {
    const lunaSpin = lunaRotate.interpolate({
      inputRange: [0, 1],
      outputRange: ['0deg', '360deg'],
    });

    return (
      <Animated.View
        style={[
          styles.splashContainer,
          { backgroundColor: theme.splashBackground, opacity: splashOpacity },
        ]}
      >
        <View style={[styles.splashOrb, styles.splashOrbA, { backgroundColor: theme.orbLuna }]} />
        <View style={[styles.splashOrb, styles.splashOrbB, { backgroundColor: theme.orbStella }]} />
        <View style={[styles.splashOrb, styles.splashOrbC, { backgroundColor: theme.orbAccent }]} />

        <View style={styles.splashSymbolsRow}>
          <Animated.Text style={[styles.splashEmoji, { transform: [{ rotate: lunaSpin }] }]}>
            {PLAYERS.p1.symbol}
          </Animated.Text>
          <Animated.Text style={[styles.splashEmoji, { transform: [{ scale: stellaScale }] }]}>
            {PLAYERS.p2.symbol}
          </Animated.Text>
        </View>

        <Animated.Text style={[styles.splashTitle, { color: theme.text, opacity: titleOpacity }]}>
          XO Arena
        </Animated.Text>
        <Animated.Text
          style={[styles.splashSubtitle, { color: theme.textMuted, opacity: titleOpacity }]}
        >
          Luna vs Stella · Offline Duel
        </Animated.Text>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[styles.gameWrap, { opacity: gameOpacity }]}>
      <GameScreen theme={theme} themeMode={themeMode} onToggleTheme={onToggleTheme} />
    </Animated.View>
  );
}

function GameScreen({
  theme,
  themeMode,
  onToggleTheme,
}: {
  theme: (typeof THEMES)['dark'];
  themeMode: ThemeMode;
  onToggleTheme: () => void;
}) {
  const [board, setBoard] = useState<BoardValue[]>(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState<PlayerKey>('p1');
  const [winner, setWinner] = useState<PlayerKey | null>(null);
  const [winningLine, setWinningLine] = useState<number[] | null>(null);
  const [scores, setScores] = useState<Record<PlayerKey, number>>({ p1: 0, p2: 0 });
  const [lastMoveIndex, setLastMoveIndex] = useState<number | null>(null);
  const { width: screenWidth } = useWindowDimensions();
  const boardSize = Math.min(screenWidth - 36, 348);
  const cellGap = 9;
  const cellSize = (boardSize - cellGap * 2 - 18) / 3;

  const isDraw = useMemo(
    () => !winner && board.every(cell => cell !== null),
    [board, winner],
  );

  const statusText = useMemo(() => {
    if (winner) {
      return `${PLAYERS[winner].symbol} ${PLAYERS[winner].label} wins the arena!`;
    }
    if (isDraw) {
      return 'Arena locked — draw!';
    }
    return `${PLAYERS[currentPlayer].symbol} ${PLAYERS[currentPlayer].label}'s turn`;
  }, [currentPlayer, isDraw, winner]);

  const placeMove = (index: number) => {
    if (board[index] !== null || winner || isDraw) {
      return;
    }

    const nextBoard = [...board];
    nextBoard[index] = currentPlayer;
    setLastMoveIndex(index);

    const result = getWinningLine(nextBoard);
    if (result) {
      setBoard(nextBoard);
      setWinner(result);
      setWinningLine(
        WIN_LINES.find(line => line.every(cell => nextBoard[cell] === result)) ?? null,
      );
      setScores(prev => ({ ...prev, [result]: prev[result] + 1 }));
      return;
    }

    setBoard(nextBoard);
    setCurrentPlayer(prev => (prev === 'p1' ? 'p2' : 'p1'));
  };

  const resetRound = () => {
    setBoard(Array(9).fill(null));
    setWinner(null);
    setWinningLine(null);
    setCurrentPlayer('p1');
    setLastMoveIndex(null);
  };

  const resetEverything = () => {
    resetRound();
    setScores({ p1: 0, p2: 0 });
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      <View style={[styles.bgGlowTop, { backgroundColor: theme.orbLuna }]} />
      <View style={[styles.bgGlowBottom, { backgroundColor: theme.orbStella }]} />

      <View style={[styles.topBar, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.topBarText}>
          <Text style={[styles.topEyebrow, { color: theme.textMuted }]}>NIGHT DUEL</Text>
          <Text style={[styles.topTitle, { color: theme.text }]}>XO Arena</Text>
        </View>
        <Pressable
          onPress={onToggleTheme}
          style={[styles.themeBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}
        >
          <Text style={[styles.themeBtnText, { color: theme.text }]}>
            {themeMode === 'dark' ? 'Light' : 'Dark'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.scoreRow}>
        <ScoreCard
          player={PLAYERS.p1}
          score={scores.p1}
          isActive={currentPlayer === 'p1' && !winner && !isDraw}
          theme={theme}
        />
        <View style={[styles.clashBadge, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Text style={[styles.clashText, { color: theme.textMuted }]}>VS</Text>
        </View>
        <ScoreCard
          player={PLAYERS.p2}
          score={scores.p2}
          isActive={currentPlayer === 'p2' && !winner && !isDraw}
          theme={theme}
        />
      </View>

      <View style={[styles.statusBar, { backgroundColor: theme.surfaceStrong, borderColor: theme.border }]}>
        <Text style={[styles.statusText, { color: theme.text }]}>{statusText}</Text>
      </View>

      <View style={styles.boardSection}>
        <View
          style={[
            styles.boardFrame,
            {
              width: boardSize + 14,
              height: boardSize + 14,
              borderColor: theme.boardRing,
              backgroundColor: theme.surface,
            },
          ]}
        >
          <View
            style={[
              styles.board,
              {
                width: boardSize,
                height: boardSize,
                backgroundColor: theme.card,
                borderColor: theme.border,
              },
            ]}
          >
            {[0, 1, 2].map(row => (
              <View key={row} style={[styles.boardRow, { gap: cellGap }]}>
                {[0, 1, 2].map(col => {
                  const index = row * 3 + col;
                  return (
                    <BoardCell
                      key={index}
                      cell={board[index]}
                      size={cellSize}
                      isWinningCell={!!winningLine?.includes(index)}
                      isLastMove={lastMoveIndex === index}
                      onPress={() => placeMove(index)}
                      theme={theme}
                    />
                  );
                })}
              </View>
            ))}
          </View>
        </View>
      </View>

      <Text style={[styles.hint, { color: theme.textMuted }]}>
        Pass the phone · Luna 🌙 vs Stella ⭐
      </Text>

      <View style={styles.buttonRow}>
        <Pressable
          style={({ pressed }) => [
            styles.actionButton,
            { backgroundColor: theme.primaryBtn, opacity: pressed ? 0.85 : 1 },
          ]}
          onPress={resetRound}
        >
          <Text style={styles.actionText}>New Round</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [
            styles.actionButton,
            { backgroundColor: theme.secondaryBtn, opacity: pressed ? 0.85 : 1 },
          ]}
          onPress={resetEverything}
        >
          <Text style={styles.actionText}>Reset Scores</Text>
        </Pressable>
      </View>
    </View>
  );
}

function BoardCell({
  cell,
  size,
  isWinningCell,
  isLastMove,
  onPress,
  theme,
}: {
  cell: BoardValue;
  size: number;
  isWinningCell: boolean;
  isLastMove: boolean;
  onPress: () => void;
  theme: (typeof THEMES)['dark'];
}) {
  const scale = useRef(new Animated.Value(cell ? 1 : 0.4)).current;
  const opacity = useRef(new Animated.Value(cell ? 1 : 0)).current;

  useEffect(() => {
    if (cell) {
      scale.setValue(0.25);
      opacity.setValue(0);
      Animated.parallel([
        Animated.spring(scale, {
          toValue: 1,
          friction: 4,
          tension: 130,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scale.setValue(0.4);
      opacity.setValue(0);
    }
  }, [cell, opacity, scale]);

  const player = cell ? PLAYERS[cell] : null;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.cell,
        {
          width: size,
          height: size,
          backgroundColor: isWinningCell ? 'rgba(244,114,182,0.16)' : theme.cell,
          borderColor: isWinningCell
            ? theme.winBorder
            : isLastMove
              ? player?.color ?? theme.border
              : theme.border,
        },
        pressed ? styles.cellPressed : undefined,
      ]}
    >
      {cell ? (
        <Animated.Text
          style={[
            styles.cellEmoji,
            {
              opacity,
              transform: [{ scale }],
              textShadowColor: player?.glow,
              textShadowRadius: 12,
              textShadowOffset: { width: 0, height: 0 },
            },
          ]}
        >
          {player?.symbol}
        </Animated.Text>
      ) : (
        <View style={[styles.cellDot, { backgroundColor: theme.cellEmpty, borderColor: theme.border }]} />
      )}
    </Pressable>
  );
}

function ScoreCard({
  player,
  score,
  isActive,
  theme,
}: {
  player: (typeof PLAYERS)['p1'];
  score: number;
  isActive: boolean;
  theme: (typeof THEMES)['dark'];
}) {
  const pulse = useRef(new Animated.Value(isActive ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(pulse, {
      toValue: isActive ? 1 : 0,
      duration: 260,
      useNativeDriver: false,
    }).start();
  }, [isActive, pulse]);

  const borderColor = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [theme.border, player.color],
  });

  return (
    <Animated.View
      style={[
        styles.scoreCard,
        {
          borderColor,
          backgroundColor: theme.surfaceStrong,
        },
        isActive && {
          shadowColor: player.color,
          shadowOpacity: 0.45,
          shadowRadius: 12,
          elevation: 6,
        },
      ]}
    >
      <Text style={styles.scoreEmoji}>{player.symbol}</Text>
      <Text style={[styles.scoreLabel, { color: theme.textMuted }]}>{player.label}</Text>
      <Text style={[styles.scoreValue, { color: theme.text }]}>{score}</Text>
    </Animated.View>
  );
}

function getWinningLine(board: BoardValue[]): PlayerKey | null {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  return null;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  gameWrap: { flex: 1 },
  splashContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  splashOrb: {
    position: 'absolute',
    borderRadius: 999,
    opacity: 0.2,
  },
  splashOrbA: { width: 240, height: 240, top: -70, left: -50 },
  splashOrbB: { width: 200, height: 200, bottom: -40, right: -40 },
  splashOrbC: { width: 160, height: 160, top: '42%', left: '30%', opacity: 0.12 },
  splashSymbolsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 36,
    marginBottom: 26,
  },
  splashEmoji: { fontSize: 58 },
  splashTitle: {
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: 1.2,
    textAlign: 'center',
  },
  splashSubtitle: {
    fontSize: 14,
    marginTop: 10,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  root: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 16,
  },
  bgGlowTop: {
    position: 'absolute',
    top: -110,
    left: -70,
    width: 250,
    height: 250,
    borderRadius: 125,
    opacity: 0.16,
  },
  bgGlowBottom: {
    position: 'absolute',
    bottom: -130,
    right: -80,
    width: 280,
    height: 280,
    borderRadius: 140,
    opacity: 0.14,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 14,
    gap: 10,
  },
  topBarText: { flex: 1 },
  topEyebrow: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2.4,
  },
  topTitle: {
    fontSize: 22,
    fontWeight: '900',
    marginTop: 3,
  },
  themeBtn: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  themeBtnText: {
    fontSize: 12,
    fontWeight: '800',
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  scoreCard: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 2,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  scoreEmoji: { fontSize: 28 },
  scoreLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginTop: 4,
    textTransform: 'uppercase',
  },
  scoreValue: {
    fontSize: 28,
    fontWeight: '900',
    marginTop: 4,
  },
  clashBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clashText: { fontSize: 11, fontWeight: '900' },
  statusBar: {
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: 'center',
    marginBottom: 6,
  },
  statusText: {
    fontSize: 15,
    fontWeight: '800',
    textAlign: 'center',
  },
  boardSection: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 220,
  },
  boardFrame: {
    borderRadius: 22,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  board: {
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 9,
    justifyContent: 'space-between',
  },
  boardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cell: {
    borderRadius: 14,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cellDot: {
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 1,
    opacity: 0.55,
  },
  cellPressed: {
    transform: [{ scale: 0.94 }],
  },
  cellEmoji: {
    fontSize: 36,
  },
  hint: {
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 10,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 14,
    letterSpacing: 0.4,
  },
});

export default App;
