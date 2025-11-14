'use client';

import { Character } from '@/types/character';
import CharacterCard from './CharacterCard';
import { useState, useEffect, useRef } from 'react';
import { signOut } from 'next-auth/react';
import { ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline';

interface CharacterGalleryProps {
  characters: Character[];
  onOpenProfile: (character: Character) => void;
  onOpenChat: (character: Character) => void;
}

export default function CharacterGallery({ characters, onOpenProfile, onOpenChat }: CharacterGalleryProps) {
  const [displayedCharacters, setDisplayedCharacters] = useState<Character[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const charactersPerPage = 8;
  const loadingRef = useRef(false);

  // Load initial characters and handle pagination
  useEffect(() => {
    const startIndex = 0;
    const endIndex = currentPage * charactersPerPage;
    const newDisplayed = characters.slice(startIndex, endIndex);
    console.log(`Page ${currentPage}: Loading ${endIndex} characters (${newDisplayed.length} actual)`);
    setDisplayedCharacters(newDisplayed);
  }, [characters, currentPage]);

  // Infinite scroll handler
  useEffect(() => {
    const handleScroll = () => {
      // Prevent multiple simultaneous loads
      if (loadingRef.current) return;
      
      // Check if user has scrolled near the bottom (within 200px)
      const scrollPosition = window.innerHeight + document.documentElement.scrollTop;
      const documentHeight = document.documentElement.offsetHeight;
      
      if (scrollPosition >= documentHeight - 200) {
        // Load more characters if available
        if (displayedCharacters.length < characters.length) {
          loadingRef.current = true;
          setIsLoading(true);
          
          // Small delay to prevent rapid firing
          setTimeout(() => {
            setCurrentPage(prev => prev + 1);
            loadingRef.current = false;
            setIsLoading(false);
          }, 100);
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [displayedCharacters.length, characters.length]);

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/auth/signin' });
  };

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div className="flex-1"></div>
          <div className="text-center flex-1">
            <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
              MindFreak PlayPen
            </h1>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Chat with any hot supermodel you want, the way you want! Available 24/7 to satisfy your every fantasy.
            </p>
          </div>
          <div className="flex-1 flex justify-end">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg transition-colors border border-gray-700"
              title="Logout"
            >
              <ArrowRightOnRectangleIcon className="h-5 w-5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Characters Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {displayedCharacters.map((character) => (
            <CharacterCard
              key={character.id}
              character={character}
              onOpenProfile={onOpenProfile}
              onOpenChat={onOpenChat}
            />
          ))}
        </div>

        {/* Loading indicator */}
        {(displayedCharacters.length < characters.length || isLoading) && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
            <p className="mt-2 text-gray-300">Loading more characters...</p>
          </div>
        )}

        {/* Character count */}
        {characters.length > 0 && (
          <div className="text-center py-4">
            <p className="text-gray-300">
              Showing {displayedCharacters.length} of {characters.length} characters
            </p>
          </div>
        )}

        {/* Empty State */}
        {characters.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🎭</div>
            <h3 className="text-2xl font-semibold text-gray-200 mb-2">No Characters Available</h3>
            <p className="text-gray-400">Check back soon for new AI companions!</p>
          </div>
        )}
      </div>
    </div>
  );
}
