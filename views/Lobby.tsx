
import React, { useState } from 'react';
import { useGame } from '../contexts/GameContext';
import GlassmorphicCard from '../components/GlassmorphicCard';
import Button from '../components/Button';

interface LobbyProps {
    onGameStart: () => void;
}

const UserIcon: React.FC<{isHost?: boolean}> = ({isHost}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${isHost ? 'text-yellow-400' : 'text-purple-300'}`} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
    </svg>
);


const Lobby: React.FC<LobbyProps> = ({ onGameStart }) => {
    const { gameState, player, startGame, leaveGame } = useGame();
    const [copied, setCopied] = useState(false);

    if (!gameState || !player) {
        return <p>Loading lobby...</p>;
    }

    const handleCopy = () => {
        navigator.clipboard.writeText(gameState.roomCode);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleStartGame = () => {
        startGame();
        onGameStart();
    };

    return (
        <GlassmorphicCard>
            <div className="text-center">
                <h2 className="text-2xl font-bold text-purple-200 mb-2">Quiz Topic: {gameState.quiz.topic}</h2>
                <p className="text-lg text-gray-300 mb-6">Waiting for players to join...</p>
                
                <div className="mb-8">
                    <p className="font-semibold text-purple-300">ROOM CODE</p>
                    <div 
                        className="my-2 p-4 bg-black/30 rounded-lg inline-flex items-center gap-4 border border-white/10 cursor-pointer"
                        onClick={handleCopy}
                    >
                        <span className="text-4xl font-bold tracking-[0.2em] text-orange-400">{gameState.roomCode}</span>
                        <button className="text-sm font-semibold text-white">
                            {copied ? 'COPIED!' : 'COPY'}
                        </button>
                    </div>
                </div>

                <div className="w-full max-w-md mx-auto">
                    <h3 className="text-xl font-bold mb-4">Joined Players ({gameState.players.length}/8)</h3>
                    <div className="space-y-3 bg-black/20 p-4 rounded-lg min-h-[120px]">
                        {gameState.players.map((p) => (
                            <div key={p.id} className="flex items-center justify-between bg-white/5 p-3 rounded-md">
                                <div className="flex items-center gap-3">
                                    <UserIcon isHost={p.isHost} />
                                    <span className="font-semibold">{p.name}</span>
                                </div>
                                {p.isHost && <span className="text-xs font-bold text-yellow-400 bg-yellow-400/10 px-2 py-1 rounded-full">HOST</span>}
                            </div>
                        ))}
                    </div>
                </div>
                
                <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
                    {player.isHost ? (
                        <Button onClick={handleStartGame} disabled={gameState.players.length < 1}>
                            Start Game
                        </Button>
                    ) : (
                        <p className="text-lg font-semibold text-purple-300 animate-pulse">Waiting for host to start the game...</p>
                    )}
                     <Button onClick={leaveGame} variant="secondary">
                        Leave Room
                    </Button>
                </div>

            </div>
        </GlassmorphicCard>
    );
};

export default Lobby;
