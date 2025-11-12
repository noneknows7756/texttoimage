
import React from 'react';
import { AspectRatio } from '../types.ts';

interface ResolutionSelectorProps {
    label: string;
    value: AspectRatio;
    onChange: (value: AspectRatio) => void;
    options: AspectRatio[];
}

const ResolutionSelector: React.FC<ResolutionSelectorProps> = ({ label, value, onChange, options }) => {
    return (
        <div>
            <label htmlFor="resolution" className="block text-lg font-semibold mb-2 text-brand-light">{label}</label>
            <select
                id="resolution"
                value={value}
                onChange={(e) => onChange(e.target.value as AspectRatio)}
                className="w-full p-3 bg-base-300 border border-base-300 rounded-lg focus:ring-2 focus:ring-brand-secondary focus:outline-none transition duration-200 appearance-none bg-no-repeat bg-right pr-8"
                style={{
                  backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%239ca3af' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                  backgroundPosition: 'right 0.5rem center',
                  backgroundSize: '1.5em 1.5em',
                }}
            >
                {options.map(option => (
                    <option key={option} value={option}>
                        {option} ({getLabel(option)})
                    </option>
                ))}
            </select>
        </div>
    );
};

const getLabel = (ratio: AspectRatio) => {
    switch (ratio) {
        case '1:1': return 'Square';
        case '16:9': return 'Landscape';
        case '9:16': return 'Portrait';
        case '4:3': return 'Standard';
        case '3:4': return 'Tall';
        default: return '';
    }
}

export default ResolutionSelector;