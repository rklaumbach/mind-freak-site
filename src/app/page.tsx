'use client';

import { useState } from 'react';
import { Character } from '@/types/character';
import { characters } from '@/data/characters';
import CharacterGallery from '@/components/CharacterGallery';
import CharacterProfile from '@/components/CharacterProfile';
import ChatInterface from '@/components/ChatInterface';

type ViewType = 'gallery' | 'profile' | 'chat';

export default function Home() {
  const [currentView, setCurrentView] = useState<ViewType>('gallery');
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);

  const handleOpenProfile = (character: Character) => {
    setSelectedCharacter(character);
    setCurrentView('profile');
  };

  const handleOpenChat = (character: Character) => {
    setSelectedCharacter(character);
    setCurrentView('chat');
  };

  const handleBackToGallery = () => {
    setCurrentView('gallery');
    setSelectedCharacter(null);
  };

  const handleBackToProfile = () => {
    setCurrentView('profile');
  };

  if (currentView === 'profile' && selectedCharacter) {
    return (
      <CharacterProfile
        character={selectedCharacter}
        onBack={handleBackToGallery}
        onOpenChat={handleOpenChat}
      />
    );
  }

  if (currentView === 'chat' && selectedCharacter) {
    return (
      <ChatInterface
        character={selectedCharacter}
        onBack={currentView === 'chat' ? handleBackToProfile : handleBackToGallery}
      />
    );
  }

  return (
    <CharacterGallery
      characters={characters}
      onOpenProfile={handleOpenProfile}
      onOpenChat={handleOpenChat}
    />
  );
}