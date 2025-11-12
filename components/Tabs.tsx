import React from 'react';

interface TabInfo {
    id: string;
    label: string;
}

interface TabsProps {
    tabs: TabInfo[];
    activeTab: string;
    onTabChange: (tabId: string) => void;
}

const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onTabChange }) => {
    return (
        <div className="flex justify-center border-b border-base-300">
            {tabs.map(tab => (
                <button
                    key={tab.id}
                    onClick={() => onTabChange(tab.id)}
                    className={`px-6 py-3 text-lg font-semibold transition-colors duration-200 focus:outline-none ${
                        activeTab === tab.id
                            ? 'border-b-2 border-brand-secondary text-brand-light'
                            : 'text-gray-400 hover:text-white'
                    }`}
                    role="tab"
                    aria-selected={activeTab === tab.id}
                >
                    {tab.label}
                </button>
            ))}
        </div>
    );
};

export default Tabs;
