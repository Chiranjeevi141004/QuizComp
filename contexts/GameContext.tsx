
import React, { createContext, useState, useContext, useEffect, useCallback, ReactNode } from 'react';
import { GameState, Quiz, Player } from '../types';

interface GameContextType {
    gameState: GameState | null;
    player: Player | null;
    error: string | null;
    createGame: (quiz: Quiz, playerName: string) => string;
    joinGame: (roomCode: string, playerName: string) => boolean;
    startGame: () => void;
    submitAnswer: (questionIndex: number, answer: string) => void;
    nextQuestion: () => void;
    localCurrentQuestionIndex: number;
    localNextQuestion: () => void;
    endGame: () => void;
    leaveGame: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

// Simple unique ID generator
const generateId = () => Math.random().toString(36).substring(2, 9);

export const GameProvider: React.FC<{children: ReactNode}> = ({ children }) => {
    const [gameState, setGameState] = useState<GameState | null>(null);
    const [player, setPlayer] = useState<Player | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [localCurrentQuestionIndex, setLocalCurrentQuestionIndex] = useState<number>(0);
    const prevStatusRef = React.useRef<string | null>(null);
    
    const clearError = () => setError(null);

    const updateGameState = useCallback((newState: GameState) => {
        setGameState(newState);
        try {
            localStorage.setItem(`quizcomp_game_${newState.roomCode}`, JSON.stringify(newState));
             // Dispatch a custom event to notify other tabs
            window.dispatchEvent(new StorageEvent('storage', {
                key: `quizcomp_game_${newState.roomCode}`,
                newValue: JSON.stringify(newState),
            }));
        } catch (e) {
            console.error("Failed to save game state to localStorage", e);
            setError("Could not save game progress.");
        }
    }, []);
    
    // Effect to sync state from localStorage (for multi-tab simulation)
    useEffect(() => {
        const handleStorageChange = (event: StorageEvent) => {
            if (gameState && event.key === `quizcomp_game_${gameState.roomCode}` && event.newValue) {
                const updatedState = JSON.parse(event.newValue);
                setGameState(updatedState);
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, [gameState]);

    // Initialize local index when the game transitions to in-progress for the first time.
    // After that, participants manage their own local index independently.
    useEffect(() => {
        const prev = prevStatusRef.current;
        const curr = gameState?.status || null;
        if (prev !== 'in-progress' && curr === 'in-progress') {
            // game just started -> set local index to global start
            setLocalCurrentQuestionIndex(gameState?.currentQuestionIndex || 0);
        }
        if (curr === 'waiting') {
            // reset local index when returning to waiting state
            setLocalCurrentQuestionIndex(0);
        }
        prevStatusRef.current = curr;
    }, [gameState?.status, gameState?.currentQuestionIndex]);

    const localNextQuestion = () => {
        if (!gameState) return;
        const maxIndex = gameState.quiz.questions.length - 1;
        setLocalCurrentQuestionIndex(prev => Math.min(prev + 1, maxIndex + 1));
    };


    const createGame = (quiz: Quiz, playerName: string): string => {
        clearError();
        const roomCode = Math.random().toString(36).substring(2, 8).toUpperCase();
        const hostId = generateId();
        const hostPlayer: Player = { id: hostId, name: playerName || 'Host', score: 0, isHost: true };
        
        const newGameState: GameState = {
            roomCode,
            quiz,
            players: [hostPlayer],
            status: 'waiting',
            currentQuestionIndex: 0,
            answers: {},
            questionStartTime: null,
        };

        localStorage.setItem(`quizcomp_player_${roomCode}`, JSON.stringify(hostPlayer));
        setPlayer(hostPlayer);
        updateGameState(newGameState);
        return roomCode;
    };

    const joinGame = (roomCode: string, playerName: string): boolean => {
        clearError();
        const storedState = localStorage.getItem(`quizcomp_game_${roomCode}`);
        if (!storedState) {
            setError("Room not found. Please check the code and try again.");
            return false;
        }

        const state: GameState = JSON.parse(storedState);

        if(state.players.length >= 8) {
             setError("Room is full.");
             return false;
        }

        const playerId = generateId();
        const newPlayer: Player = { id: playerId, name: playerName, score: 0, isHost: false };

        state.players.push(newPlayer);

        localStorage.setItem(`quizcomp_player_${roomCode}`, JSON.stringify(newPlayer));
        setPlayer(newPlayer);
        // New participants start at the beginning locally (independent of host)
        setLocalCurrentQuestionIndex(0);
        updateGameState(state);
        return true;
    };

    const startGame = () => {
        if (!gameState || !player || !player.isHost) return;
        clearError();
        const newState: GameState = { 
            ...gameState, 
            status: 'in-progress',
            currentQuestionIndex: 0,
            questionStartTime: Date.now()
        };
        updateGameState(newState);
    };

    const submitAnswer = (questionIndex: number, answer: string) => {
        if (!gameState || !player || gameState.status !== 'in-progress') return;
        clearError();

        const currentQuestion = gameState.quiz.questions[questionIndex];
        const isCorrect = currentQuestion.correctAnswer === answer;
        
        const timeLimit = gameState.quiz.timeLimitPerQuestion * 1000;
        const timeTaken = Date.now() - (gameState.questionStartTime || Date.now());
        const score = isCorrect ? Math.round(Math.max(0, (timeLimit - timeTaken) / timeLimit) * 1000) : 0;

        const newState = { ...gameState };
        
        const playerIndex = newState.players.findIndex(p => p.id === player.id);
        if(playerIndex !== -1) {
            newState.players[playerIndex].score += score;
        }

        if (!newState.answers[player.id]) {
            newState.answers[player.id] = [];
        }
        newState.answers[player.id].push({ questionIndex, answer, isCorrect });

        // If all players have answered this question, advance to the next question automatically
        const currentQIndex = questionIndex;
        const allAnswered = newState.players.every(p => {
            const answers = newState.answers[p.id] || [];
            return answers.some(a => a.questionIndex === currentQIndex);
        });

        if (allAnswered) {
            // advance
            if (currentQIndex < newState.quiz.questions.length - 1) {
                const advancedState: GameState = {
                    ...newState,
                    currentQuestionIndex: currentQIndex + 1,
                    questionStartTime: Date.now()
                };
                updateGameState(advancedState);
            } else {
                // last question answered by all -> end game
                const finishedState: GameState = { ...newState, status: 'finished' };
                updateGameState(finishedState);
            }
        } else {
            // just save the answer and wait for others
            updateGameState(newState);
        }
    };

    const nextQuestion = () => {
        if (!gameState || !player || !player.isHost) return;
        clearError();

        if (gameState.currentQuestionIndex < gameState.quiz.questions.length - 1) {
            const newState: GameState = {
                ...gameState,
                currentQuestionIndex: gameState.currentQuestionIndex + 1,
                questionStartTime: Date.now()
            };
            updateGameState(newState);
        } else {
            endGame();
        }
    };
    
    const endGame = () => {
        if (!gameState) return;
        clearError();
        const newState: GameState = { ...gameState, status: 'finished' };
        updateGameState(newState);
    };

    const leaveGame = () => {
        if (gameState) {
             localStorage.removeItem(`quizcomp_player_${gameState.roomCode}`);
        }
        setGameState(null);
        setPlayer(null);
    };

    return (
        <GameContext.Provider value={{ gameState, player, error, createGame, joinGame, startGame, submitAnswer, nextQuestion, localCurrentQuestionIndex, localNextQuestion, endGame, leaveGame }}>
            {children}
        </GameContext.Provider>
    );
};

export const useGame = (): GameContextType => {
    const context = useContext(GameContext);
    if (context === undefined) {
        throw new Error('useGame must be used within a GameProvider');
    }
    return context;
};
