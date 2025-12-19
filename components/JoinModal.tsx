
import React, { useState } from 'react';
import GlassmorphicCard from './GlassmorphicCard';
import Input from './Input';
import Button from './Button';

interface JoinModalProps {
    isOpen: boolean;
    onClose: () => void;
    onJoin: (code: string) => void;
    loading: boolean;
}

const JoinModal: React.FC<JoinModalProps> = ({ isOpen, onClose, onJoin, loading }) => {
    const [code, setCode] = useState('');

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if(code.trim()) {
            onJoin(code.trim().toUpperCase());
        }
    }

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50" onClick={onClose}>
            <GlassmorphicCard className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
                <form onSubmit={handleSubmit}>
                    <h2 className="text-2xl font-bold text-center mb-6">Join a Room</h2>
                    <Input 
                        placeholder="Enter 6-Digit Code" 
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        maxLength={6}
                        autoFocus
                        inputMode="numeric"
                        className="text-center text-2xl tracking-[0.5em] font-bold uppercase"
                    />
                    <Button type="submit" className="w-full mt-6" disabled={loading || code.length < 6}>
                        {loading ? 'Joining...' : 'Join Game'}
                    </Button>
                </form>
            </GlassmorphicCard>
        </div>
    );
};

export default JoinModal;
