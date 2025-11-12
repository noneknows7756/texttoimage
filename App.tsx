import React, { useState } from 'react';
import ImageGenerator from './components/ImageGenerator.tsx';
import Header from './components/Header.tsx';
import ImageToImageGenerator from './components/ImageToImageGenerator.tsx';
import Tabs from './components/Tabs.tsx';
import VideoGenerator from './components/VideoGenerator.tsx';


type Tab = 'text-to-image' | 'image-to-image' | 'video';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('text-to-image');

  const TABS = [
    { id: 'text-to-image', label: 'Text-to-Image' },
    { id: 'image-to-image', label: 'Image Editing' },
    { id: 'video', label: 'Video Generation' },
  ];

  return (
    <div className="min-h-screen bg-base-100 text-content font-sans">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <Tabs activeTab={activeTab} onTabChange={(tabId) => setActiveTab(tabId as Tab)} tabs={TABS} />
        <div className="mt-8">
          {activeTab === 'text-to-image' && <ImageGenerator />}
          {activeTab === 'image-to-image' && <ImageToImageGenerator />}
          {activeTab === 'video' && <VideoGenerator />}
        </div>
      </main>
      <footer className="text-center py-4 text-sm text-gray-500">
        <p>Powered by Google Gemini & Imagen 4</p>
      </footer>
    </div>
  );
};

export default App;