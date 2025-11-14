'use client';

import { Character } from '@/types/character';
import { useState } from 'react';

interface CharacterCardProps {
  character: Character;
  onOpenProfile: (character: Character) => void;
  onOpenChat: (character: Character) => void;
}

export default function CharacterCard({ character, onOpenProfile, onOpenChat }: CharacterCardProps) {
  const [imageError, setImageError] = useState(false);

  const getPersonalityBar = (trait: string, value: number) => (
    <div key={trait} className="flex items-center gap-2 text-sm">
      <span className="capitalize w-20 text-gray-300">{trait}:</span>
      <div className="flex-1 bg-gray-700 rounded-full h-2">
        <div 
          className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-300"
          style={{ width: `${value * 10}%` }}
        />
      </div>
      <span className="text-xs text-gray-400">{value}/10</span>
    </div>
  );

  return (
    <div 
      className="bg-gray-800 rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:scale-105 cursor-pointer"
      onClick={() => onOpenProfile(character)}
    >
      {/* Character Image */}
      <div className="relative aspect-[9/16] bg-gradient-to-br from-purple-400 to-pink-400">
        {!imageError ? (
          <img
            src={character.profileImage}
            alt={character.name}
            className="w-full h-full object-cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-white text-6xl font-bold">
              {character.name.charAt(0)}
            </div>
          </div>
        )}
        
        {/* Level Badge */}
        <div className="absolute top-3 right-3 bg-black bg-opacity-50 text-white px-2 py-1 rounded-full text-sm font-semibold">
          Lvl {character.level}
        </div>
      </div>

      {/* Character Info */}
      <div className="p-6">
        <div className="mb-4">
          <h3 className="text-xl font-bold text-white mb-1">{character.name}</h3>
          <p className="text-gray-300">{character.nationality} • Age {character.age}</p>
        </div>

        {/* XP Progress */}
        <div className="mb-4">
          <div className="flex justify-between text-sm text-gray-300 mb-1">
            <span>Experience</span>
            <span>{character.currentXP}/{character.maxXP} XP</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(character.currentXP / character.maxXP) * 100}%` }}
            />
          </div>
        </div>

        {/* Personality Traits */}
        <div className="mb-6 space-y-2">
          <h4 className="font-semibold text-white text-sm mb-3">Personality Traits</h4>
          {getPersonalityBar('extraversion', character.personalityTraits.extraversion)}
          {getPersonalityBar('neuroticism', character.personalityTraits.neuroticism)}
          {getPersonalityBar('agreeableness', character.personalityTraits.agreeableness)}
          {getPersonalityBar('open-minded', character.personalityTraits.openMindedness)}
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenProfile(character);
            }}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all duration-200"
          >
            View Profile
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onOpenChat(character);
            }}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-200"
          >
            Open Chat
          </button>
        </div>
      </div>
    </div>
  );
}
