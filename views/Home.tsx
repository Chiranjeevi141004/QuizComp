
import React, { useState } from 'react';
import GlassmorphicCard from '../components/GlassmorphicCard';
import Button from '../components/Button';
import JoinModal from '../components/JoinModal';
import { useGame } from '../contexts/GameContext';
import Input from '../components/Input';

interface HomeProps {
    onCreate: () => void;
    onJoin: () => void;
}

const Home: React.FC<HomeProps> = ({ onCreate, onJoin }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [playerName, setPlayerName] = useState('');
    const [error, setError] = useState('');
    const { joinGame } = useGame();
    const [loading, setLoading] = useState(false);
    
    const handleJoin = (code: string) => {
        if (!playerName.trim()) {
            setError('Please enter your name.');
            return;
        }
        setError('');
        setLoading(true);
        // Attempt to join and only navigate when successful
        const success = joinGame(code, playerName);
        setLoading(false);
        if (success) {
            setIsModalOpen(false);
            onJoin();
        } else {
            // leave modal open so user can correct code or name; error is shown from context
        }
    };
    
    const handleCreateClick = () => {
        if (!playerName.trim()) {
            setError('Please enter your name to create a game.');
            return;
        }
        localStorage.setItem('quizcomp_playerName', playerName);
        onCreate();
    }

    return (
        <>
            <GlassmorphicCard className="text-center">
                <h1 className="text-6xl md:text-8xl font-black bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-pink-600 mb-4 pb-2">
                    Quizcomp
                </h1>
                <p className="text-lg md:text-xl text-purple-200 mb-8">The AI-Powered Competitive Quiz Platform</p>
                
                <div className="max-w-sm mx-auto mb-6">
                    <Input
                        placeholder="Enter your name"
                        value={playerName}
                        onChange={(e) => { setPlayerName(e.target.value); setError(''); }}
                        className="text-center"
                    />
                    {error && <p className="text-red-400 mt-2">{error}</p>}
                </div>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button onClick={handleCreateClick} className="w-full sm:w-auto">
                        Create Game
                    </Button>
                    <Button onClick={() => setIsModalOpen(true)} variant="secondary" className="w-full sm:w-auto">
                        Join Game
                    </Button>
                </div>
            </GlassmorphicCard>
            <JoinModal 
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onJoin={handleJoin}
                loading={loading}
            />
            <GlassmorphicCard className="mt-6 max-w-3xl mx-auto text-left">
                <h3 className="text-2xl font-bold mb-3">How to play</h3>
                <ol className="list-decimal list-inside space-y-2 text-sm text-gray-200">
                    <li>Enter your display name in the box above.</li>
                    <li>If you want to host a quiz, click <strong>Create Game</strong>. The host chooses the quiz topic and difficulty (AI-generated questions).</li>
                    <li>The host will receive a 6-character room code — share it with friends.</li>
                    <li>Other players click <strong>Join Game</strong>, enter the room code, and their name to join.</li>
                    <li>When the quiz starts, each player answers questions at their own pace. Everyone has a <strong>Next</strong> button — the host does not need to advance other players.</li>
                </ol>

                <h3 className="text-2xl font-bold mt-4 mb-2">How points are calculated</h3>
                <p className="text-sm text-gray-200">For each question you answer correctly you earn up to 1000 points depending on how quickly you answered. The faster you answer (within the time limit), the more points you get. Incorrect answers earn 0 points.</p>

                <h3 className="text-2xl font-bold mt-4 mb-2">What you see as a player</h3>
                <ul className="list-disc list-inside text-sm text-gray-200">
                    <li>You will see which option you chose and which option was correct before moving to the next question.</li>
                    <li>Each player advances their own view using the <strong>Next</strong> button. This means you can review feedback locally without being forced forward by the host.</li>
                    <li>At the end of the quiz you will see your personal score and per-question feedback. The host sees everyone's scores.</li>
                </ul>
            </GlassmorphicCard>
        </>
    );
};

export default Home;
