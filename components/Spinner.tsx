
import React from 'react';

const Spinner: React.FC<{text?: string}> = ({text = "Loading..."}) => {
    return (
        <div className="flex flex-col items-center justify-center space-y-4">
            <div className="w-16 h-16 border-4 border-orange-500 border-solid border-t-transparent rounded-full animate-spin"></div>
            <p className="text-lg font-semibold text-gray-300">{text}</p>
        </div>
    );
};

export default Spinner;
