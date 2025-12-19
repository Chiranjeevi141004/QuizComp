
import React, { useState } from 'react';
import { useGame } from '../contexts/GameContext';
import GlassmorphicCard from '../components/GlassmorphicCard';
import Button from '../components/Button';
import { Player } from '../types';
import { generateExplanation } from '../services/geminiService';

interface ResultsProps {
    onPlayAgain: () => void;
}

const getTrophy = (index: number) => {
    switch (index) {
        case 0: return '🏆';
        case 1: return '🥈';
        case 2: return '🥉';
        default: return null;
    }
}

const Results: React.FC<ResultsProps> = ({ onPlayAgain }) => {
    const { gameState, leaveGame, player } = useGame();
    const [expanded, setExpanded] = useState<Record<string, boolean>>({});
    const [explanations, setExplanations] = useState<Record<string, string>>({});
    const [loadingExp, setLoadingExp] = useState<Record<string, boolean>>({});

    if (!gameState) {
        return <p>Loading results...</p>;
    }

    const sortedPlayers = [...gameState.players].sort((a, b) => b.score - a.score);

    const totalQuestions = gameState.quiz.questions.length;

    const getPlayerAnswers = (playerId: string) => {
        return gameState.answers[playerId] || [];
    }

    const handleToggle = (playerId: string) => {
        setExpanded(prev => ({ ...prev, [playerId]: !prev[playerId] }));
    }

    const handleExplain = async (playerId: string, qIndex: number) => {
        const key = `${playerId}_${qIndex}`;
        if (explanations[key]) return; // already fetched
        setLoadingExp(prev => ({ ...prev, [key]: true }));
        const q = gameState.quiz.questions[qIndex];
        const playerAnswers = getPlayerAnswers(playerId);
        const chosen = playerAnswers.find(a => a.questionIndex === qIndex)?.answer || 'No answer';
        try {
            const explanation = await generateExplanation(q.question, q.options, q.correctAnswer, chosen);
            setExplanations(prev => ({ ...prev, [key]: explanation }));
        } catch (e) {
            setExplanations(prev => ({ ...prev, [key]: 'Explanation unavailable.' }));
        } finally {
            setLoadingExp(prev => ({ ...prev, [key]: false }));
        }
    }

    const handlePlayAgain = () => {
        leaveGame();
        onPlayAgain();
    }

    return (
        <GlassmorphicCard>
            <div className="text-center">
                <h2 className="text-4xl font-black mb-2">Quiz Over!</h2>
                <p className="text-xl text-purple-200 mb-8">Final Scores for "{gameState.quiz.topic}"</p>

                <div className="space-y-4 max-w-lg mx-auto">
                    {(player?.isHost ? sortedPlayers : sortedPlayers.filter(p => p.id === player?.id)).map((player: Player, index: number) => {
                        const playerAnswers = getPlayerAnswers(player.id);
                        const correctCount = playerAnswers.filter(a => a.isCorrect).length;
                        return (
                        <div key={player.id} className="p-4 bg-black/20 rounded-lg border border-white/10 shadow-md">
                            <div className="flex items-center">
                                <div className="text-2xl font-bold w-12 text-center">{getTrophy(index) || index + 1}</div>
                                <div className="flex-grow text-left ml-4">
                                    <p className="text-lg font-semibold">{player.name}</p>
                                    <p className="text-sm text-gray-300">{correctCount}/{totalQuestions} correct</p>
                                </div>
                                <div className="text-2xl font-bold text-orange-400 mr-4">{player.score} pts</div>
                                <Button onClick={() => handleToggle(player.id)} variant="secondary" className="mr-2">
                                    {expanded[player.id] ? 'Hide Answers' : 'Show Answers'}
                                </Button>
                            </div>

                            {expanded[player.id] && (
                                <div className="mt-4 space-y-3 bg-black/10 p-3 rounded">
                                    {gameState.quiz.questions.map((q, qi) => {
                                        const answerObj = playerAnswers.find(a => a.questionIndex === qi);
                                        const chosen = answerObj?.answer || 'No answer';
                                        const isCorrect = answerObj?.isCorrect;
                                        const key = `${player.id}_${qi}`;
                                        return (
                                            <div key={qi} className="p-3 bg-black/20 rounded">
                                                <p className="font-semibold">Q{qi + 1}: {q.question}</p>
                                                <p className="text-sm mt-1">Chosen: <span className={`${isCorrect ? 'text-green-300' : 'text-red-300'} font-semibold`}>{chosen}</span></p>
                                                <p className="text-sm">Correct: <span className="text-green-300 font-semibold">{q.correctAnswer}</span></p>
                                                <div className="mt-2 flex items-center gap-2">
                                                    <Button onClick={() => handleExplain(player.id, qi)} className="text-sm">
                                                        {loadingExp[key] ? 'Generating...' : (explanations[key] ? 'Regenerate' : 'Explain')}
                                                    </Button>
                                                    {explanations[key] && (
                                                        <div className="ml-2 text-sm text-gray-200">{explanations[key]}</div>
                                                    )}
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            )}
                        </div>
                    )})}
                </div>

                <Button onClick={handlePlayAgain} className="mt-8">
                    Play Again
                </Button>
            </div>
        </GlassmorphicCard>
    );
};

export default Results;
