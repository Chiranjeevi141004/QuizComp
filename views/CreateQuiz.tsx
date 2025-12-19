
import React, { useState } from 'react';
import GlassmorphicCard from '../components/GlassmorphicCard';
import Input from '../components/Input';
import Button from '../components/Button';
import Spinner from '../components/Spinner';
import { generateQuizQuestions } from '../services/geminiService';
import { useGame } from '../contexts/GameContext';
import { Quiz } from '../types';

interface CreateQuizProps {
    onQuizCreated: () => void;
}

const CreateQuiz: React.FC<CreateQuizProps> = ({ onQuizCreated }) => {
    const [topic, setTopic] = useState('');
    const [numQuestions, setNumQuestions] = useState(5);
    const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
    const [timeLimit, setTimeLimit] = useState(20);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { createGame } = useGame();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!topic.trim()) {
            setError("Please enter a topic.");
            return;
        }
        setIsLoading(true);
        setError(null);

        try {
            const questions = await generateQuizQuestions(topic, numQuestions, difficulty);
            const newQuiz: Quiz = {
                topic,
                questions,
                difficulty,
                timeLimitPerQuestion: timeLimit,
            };
            const playerName = localStorage.getItem('quizcomp_playerName') || 'Host';
            createGame(newQuiz, playerName);
            onQuizCreated();
        } catch (err: any) {
            setError(err.message || "An unknown error occurred.");
        } finally {
            setIsLoading(false);
        }
    };
    
    if (isLoading) {
        return (
            <GlassmorphicCard>
                <Spinner text="Generating your quiz with AI..." />
            </GlassmorphicCard>
        );
    }

    return (
        <GlassmorphicCard>
            <h2 className="text-3xl font-bold text-center mb-6">Create a New Quiz</h2>
            {error && <div className="bg-red-500/20 text-red-300 p-3 rounded-lg mb-4 text-center">{error}</div>}
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block mb-2 font-semibold text-purple-200">Topic</label>
                    <Input 
                        placeholder="e.g., The Roman Empire"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label className="block mb-2 font-semibold text-purple-200">Number of Questions</label>
                        <Input 
                            type="number"
                            value={numQuestions}
                            onChange={(e) => setNumQuestions(Math.max(1, Math.min(20, parseInt(e.target.value, 10) || 1)))}
                            min="1"
                            max="20"
                        />
                    </div>
                    <div>
                        <label className="block mb-2 font-semibold text-purple-200">Timer (seconds)</label>
                        <Input 
                            type="number"
                            value={timeLimit}
                            onChange={(e) => setTimeLimit(Math.max(5, Math.min(60, parseInt(e.target.value, 10) || 5)))}
                            min="5"
                            max="60"
                        />
                    </div>
                    <div>
                        <label className="block mb-2 font-semibold text-purple-200">Difficulty</label>
                        <select
                            value={difficulty}
                            onChange={(e) => setDifficulty(e.target.value as 'Easy' | 'Medium' | 'Hard')}
                            className="w-full bg-black/20 border-2 border-purple-400/30 rounded-lg text-white py-3 px-4 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-300"
                        >
                            <option>Easy</option>
                            <option>Medium</option>
                            <option>Hard</option>
                        </select>
                    </div>
                </div>
                
                <Button type="submit" className="w-full !mt-8">
                    Generate Quiz
                </Button>
            </form>
        </GlassmorphicCard>
    );
};

export default CreateQuiz;
