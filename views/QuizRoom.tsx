
import React, { useState, useEffect } from 'react';
import { useGame } from '../contexts/GameContext';
import GlassmorphicCard from '../components/GlassmorphicCard';
import Button from '../components/Button';

interface QuizRoomProps {
    onQuizEnd: () => void;
}

const QuizRoom: React.FC<QuizRoomProps> = ({ onQuizEnd }) => {
    const { gameState, player, submitAnswer, localCurrentQuestionIndex, localNextQuestion } = useGame();
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [timeLeft, setTimeLeft] = useState(0);

    const currentQuestion = gameState?.quiz.questions[localCurrentQuestionIndex];
    const timeLimit = gameState?.quiz.timeLimitPerQuestion || 20;

    useEffect(() => {
        if(gameState?.status !== 'in-progress' || !gameState.questionStartTime) return;

        const updateTimer = () => {
            const elapsed = (Date.now() - (gameState.questionStartTime || 0)) / 1000;
            const remaining = Math.max(0, timeLimit - elapsed);
            setTimeLeft(remaining);

            if (remaining <= 0) {
                 if (!selectedAnswer) {
                     // Auto-submit a blank answer if time runs out, if user hasn't answered.
                     const answered = gameState.answers[player!.id]?.some(a => a.questionIndex === localCurrentQuestionIndex);
                     if (!answered) {
                        submitAnswer(localCurrentQuestionIndex, "");
                     }
                 }
                 // Advance only locally for this participant
                 localNextQuestion();
            }
        };

        const timerInterval = setInterval(updateTimer, 100);
        return () => clearInterval(timerInterval);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [localCurrentQuestionIndex, gameState?.status, gameState?.questionStartTime]);
    
    useEffect(() => {
        setSelectedAnswer(null);
        setTimeLeft(timeLimit);
    }, [localCurrentQuestionIndex, timeLimit]);

    useEffect(() => {
        if (gameState?.status === 'finished') {
            onQuizEnd();
        }
    }, [gameState?.status, onQuizEnd]);

    // If the local index goes beyond the last question, fire onQuizEnd for this participant
    useEffect(() => {
        if (!gameState) return;
        if (localCurrentQuestionIndex >= gameState.quiz.questions.length) {
            onQuizEnd();
        }
    }, [localCurrentQuestionIndex, gameState, onQuizEnd]);
    
    const handleAnswerClick = (answer: string) => {
        if (selectedAnswer) return;
        setSelectedAnswer(answer);
        submitAnswer(localCurrentQuestionIndex, answer);
    };

    if (!gameState || !currentQuestion || !player) {
        return <p>Loading quiz...</p>;
    }
    
    const hasAnswered = gameState.answers[player.id]?.some(a => a.questionIndex === localCurrentQuestionIndex);

    return (
        <GlassmorphicCard className="w-full max-w-3xl">
            <div className="flex justify-between items-center mb-4">
                <div className="text-lg font-semibold">Question {localCurrentQuestionIndex + 1} / {gameState.quiz.questions.length}</div>
                <div className="text-2xl font-bold bg-orange-500 text-white rounded-full w-16 h-16 flex items-center justify-center shadow-lg">
                    {Math.ceil(timeLeft)}
                </div>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2.5 mb-6">
                <div className="bg-gradient-to-r from-orange-500 to-pink-500 h-2.5 rounded-full" style={{ width: `${(timeLeft / timeLimit) * 100}%`, transition: 'width 0.1s linear' }}></div>
            </div>

            <h2 className="text-2xl md:text-3xl font-bold text-center mb-8 min-h-[100px]">{currentQuestion.question}</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentQuestion.options.map((option, index) => {
                    let buttonClass = "bg-white/5 hover:bg-white/10";
                    if (hasAnswered) {
                        if (option === currentQuestion.correctAnswer) {
                            buttonClass = "bg-green-500/50"; // Correct answer
                        } else if (option === selectedAnswer) {
                            buttonClass = "bg-red-500/50"; // Incorrectly selected
                        } else {
                            buttonClass = "bg-white/5 opacity-50"; // Other options
                        }
                    }
                    
                    return (
                        <button
                            key={index}
                            onClick={() => handleAnswerClick(option)}
                            disabled={hasAnswered}
                            className={`p-4 rounded-lg text-left font-semibold text-lg transition-all duration-300 transform disabled:cursor-not-allowed ${buttonClass}`}
                        >
                            {option}
                        </button>
                    );
                })}
            </div>

            {hasAnswered && (
                <div className="text-center mt-8">
                    <Button onClick={localNextQuestion}>
                        {localCurrentQuestionIndex < gameState.quiz.questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
                    </Button>
                </div>
            )}

            
        </GlassmorphicCard>
    );

    
};

export default QuizRoom;
