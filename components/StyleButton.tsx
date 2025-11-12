
import React from 'react';

interface StyleButtonProps {
    label: string;
    isActive: boolean;
    onClick: () => void;
}

const StyleButton: React.FC<StyleButtonProps> = ({ label, isActive, onClick }) => {
    const baseClasses = "px-3 py-1.5 text-sm font-medium rounded-full cursor-pointer transition-all duration-200";
    const activeClasses = "bg-brand-secondary text-white shadow-md";
    const inactiveClasses = "bg-base-300 hover:bg-base-100 text-gray-300";

    return (
        <button
            onClick={onClick}
            className={`${baseClasses} ${isActive ? activeClasses : inactiveClasses}`}
        >
            {label}
        </button>
    );
};

export default StyleButton;
