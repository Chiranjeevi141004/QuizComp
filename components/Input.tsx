
import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    className?: string;
}

const Input: React.FC<InputProps> = ({ className = '', ...props }) => {
    const baseClasses = "w-full bg-black/20 border-2 border-purple-400/30 rounded-lg text-white placeholder-gray-400 py-3 px-4 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-300";
    return (
        <input className={`${baseClasses} ${className}`} {...props} />
    );
};

export default Input;
