
import React from 'react';

interface GlassmorphicCardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    className?: string;
}

const GlassmorphicCard: React.FC<GlassmorphicCardProps> = ({ children, className = '', ...rest }) => {
    return (
        <div
            className={`bg-black/20 backdrop-blur-lg rounded-2xl border border-white/10 shadow-2xl p-6 md:p-8 ${className}`}
            {...rest}
        >
            {children}
        </div>
    );
};

export default GlassmorphicCard;
