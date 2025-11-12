import React from 'react';

const Header: React.FC = () => {
    return (
        <header className="py-6 px-4 text-center">
            <div className="flex justify-center items-center gap-4">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-brand-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand-secondary to-brand-light">
                    AI Image Studio
                </h1>
            </div>
            <p className="mt-2 text-lg text-gray-300">
                Craft and edit stunning visuals with the power of AI.
            </p>
        </header>
    );
};

export default Header;
