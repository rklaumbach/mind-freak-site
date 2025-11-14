'use client';

import { Character } from '@/types/character';
import React, { useState, useEffect } from 'react';
import { ArrowLeftIcon, ChatBubbleLeftIcon, HeartIcon, StarIcon, ChevronLeftIcon, ChevronRightIcon, LockClosedIcon, XMarkIcon } from '@heroicons/react/24/outline';

interface CharacterProfileProps {
  character: Character;
  onBack: () => void;
  onOpenChat: (character: Character) => void;
}

export default function CharacterProfile({ character, onBack, onOpenChat }: CharacterProfileProps) {
  const [imageError, setImageError] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);
  const [fullscreenImageIndex, setFullscreenImageIndex] = useState(0);

  // Get all gallery images (all images are now visible)
  const galleryImages = character.gallery;
  
  // Ensure currentImageIndex is always valid
  const validIndex = Math.max(0, Math.min(currentImageIndex, galleryImages.length - 1));
  const currentImage = galleryImages[validIndex];


  const goToNextImage = () => {
    const nextIndex = currentImageIndex + 1;
    if (nextIndex < galleryImages.length) {
      setCurrentImageIndex(nextIndex);
    }
  };

  const goToPrevImage = () => {
    const prevIndex = currentImageIndex - 1;
    if (prevIndex >= 0) {
      setCurrentImageIndex(prevIndex);
    }
  };

  // Fullscreen gallery functions
  const openFullscreen = () => {
    setFullscreenImageIndex(currentImageIndex);
    setIsFullscreenOpen(true);
  };

  const closeFullscreen = () => {
    setIsFullscreenOpen(false);
  };

  const goToNextFullscreen = () => {
    if (fullscreenImageIndex < galleryImages.length - 1) {
      setFullscreenImageIndex(prev => prev + 1);
    }
  };

  const goToPrevFullscreen = () => {
    if (fullscreenImageIndex > 0) {
      setFullscreenImageIndex(prev => prev - 1);
    }
  };

  // Handle keyboard navigation for fullscreen
  useEffect(() => {
    if (!isFullscreenOpen) return;

    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeFullscreen();
      } else if (e.key === 'ArrowLeft') {
        goToPrevFullscreen();
      } else if (e.key === 'ArrowRight') {
        goToNextFullscreen();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isFullscreenOpen, fullscreenImageIndex, galleryImages.length]);

  // Reset to valid index if needed
  useEffect(() => {
    if (currentImageIndex >= galleryImages.length || currentImageIndex < 0) {
      setCurrentImageIndex(0);
    }
  }, [currentImageIndex, galleryImages.length]);

  const getPersonalityBar = (trait: string, value: number, description: string) => (
    <div key={trait} className="bg-gray-800 rounded-lg p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <span className="font-semibold text-white capitalize">{trait}</span>
        <span className="text-sm font-bold text-purple-600">{value}/10</span>
      </div>
      <div className="w-full bg-gray-700 rounded-full h-3 mb-2">
        <div 
          className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full transition-all duration-500"
          style={{ width: `${value * 10}%` }}
        />
      </div>
      <p className="text-sm text-gray-300">{description}</p>
    </div>
  );

  const getPersonalityDescription = (trait: string, value: number): string => {
    const descriptions = {
      extraversion: value > 7 ? "Super social and energetic" : value > 4 ? "Moderately outgoing" : "More introverted and reserved",
      neuroticism: value > 7 ? "Often anxious or moody" : value > 4 ? "Emotionally balanced" : "Generally happy-go-lucky",
      agreeableness: value > 7 ? "Always wants everyone to be happy" : value > 4 ? "Generally cooperative" : "More competitive and direct",
      openMindedness: value > 7 ? "Very creative and philosophical" : value > 4 ? "Open to new experiences" : "Prefers familiar and practical things"
    };
    return descriptions[trait as keyof typeof descriptions] || "";
  };

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <div className="bg-gray-800 shadow-sm border-b border-gray-700">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors"
            >
              <ArrowLeftIcon className="h-5 w-5" />
              <span>Back to Gallery</span>
            </button>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Character Profile
            </h1>
            <div></div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Character Image & Basic Info */}
          <div className="lg:col-span-1">
            <div className="bg-gray-800 rounded-xl shadow-lg overflow-hidden sticky top-8">
              {/* Character Image Gallery */}
              <div 
                className="relative aspect-[9/16] bg-gradient-to-br from-purple-400 to-pink-400 cursor-pointer"
                onClick={openFullscreen}
              >
                {!imageError ? (
                  <img
                    src={currentImage}
                    alt={`${character.name} - Image ${currentImageIndex + 1}`}
                    className="w-full h-full object-cover"
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="text-white text-8xl font-bold">
                      {character.name.charAt(0)}
                    </div>
                  </div>
                )}
                
                {/* Level Badge */}
                <div className="absolute top-4 right-4 bg-black bg-opacity-50 text-white px-3 py-1 rounded-full text-sm font-semibold">
                  Level {character.level}
                </div>

                {/* Navigation Arrows */}
                {galleryImages.length > 1 && (
                  <>
                    <button
                      onClick={goToPrevImage}
                      disabled={validIndex === 0}
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-2 rounded-full transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ChevronLeftIcon className="h-6 w-6" />
                    </button>
                    <button
                      onClick={goToNextImage}
                      disabled={validIndex === galleryImages.length - 1}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-2 rounded-full transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ChevronRightIcon className="h-6 w-6" />
                    </button>
                  </>
                )}

                {/* Image Indicators */}
                {galleryImages.length > 1 && (
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
                    {galleryImages.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`w-2 h-2 rounded-full transition-all duration-200 ${
                          index === validIndex
                            ? 'bg-white'
                            : 'bg-white bg-opacity-50 hover:bg-opacity-75'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Basic Info */}
              <div className="p-6">
                <h2 className="text-2xl font-bold text-white mb-2">{character.name}</h2>
                <p className="text-gray-300 mb-4">{character.nationality} • Age {character.age}</p>

                {/* XP Progress */}
                <div className="mb-6">
                  <div className="flex justify-between text-sm text-gray-300 mb-2">
                    <span>Experience Progress</span>
                    <span>{character.currentXP}/{character.maxXP} XP</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-3">
                    <div 
                      className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${(character.currentXP / character.maxXP) * 100}%` }}
                    />
                  </div>
                  <div className="mt-3 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 flex items-center gap-1">
                        <StarIcon className="h-4 w-4" />
                        Gallery Content
                      </span>
                      <span className="font-semibold text-purple-600">
                        {character.gallery.length} images
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {character.gallery.map((_, index) => (
                        <div
                          key={index}
                          className="aspect-square rounded text-xs flex items-center justify-center bg-green-100 text-green-700 border border-green-200"
                        >
                          <span className="font-medium">{index + 1}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Chat Button */}
                <button
                  onClick={() => onOpenChat(character)}
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-4 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <ChatBubbleLeftIcon className="h-5 w-5" />
                  Start Chatting
                </button>
              </div>
            </div>
          </div>

          {/* Right Column - Detailed Information */}
          <div className="lg:col-span-2 space-y-8">
            {/* Personality Traits */}
            <div className="bg-gray-800 rounded-xl shadow-lg p-6">
              <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                <HeartIcon className="h-6 w-6 text-pink-500" />
                Personality Traits
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {getPersonalityBar('extraversion', character.personalityTraits.extraversion, getPersonalityDescription('extraversion', character.personalityTraits.extraversion))}
                {getPersonalityBar('neuroticism', character.personalityTraits.neuroticism, getPersonalityDescription('neuroticism', character.personalityTraits.neuroticism))}
                {getPersonalityBar('agreeableness', character.personalityTraits.agreeableness, getPersonalityDescription('agreeableness', character.personalityTraits.agreeableness))}
                {getPersonalityBar('open-mindedness', character.personalityTraits.openMindedness, getPersonalityDescription('openMindedness', character.personalityTraits.openMindedness))}
              </div>
            </div>

            {/* Bio */}
            <div className="bg-gray-800 rounded-xl shadow-lg p-6">
              <h3 className="text-2xl font-bold text-white mb-4">About Me</h3>
              <div className="bg-gray-700 rounded-lg p-4">
                <p className="text-gray-200 leading-relaxed whitespace-pre-wrap">{character.bio}</p>
              </div>
            </div>

            {/* Hobbies & Interests */}
            <div className="bg-gray-800 rounded-xl shadow-lg p-6">
              <h3 className="text-2xl font-bold text-white mb-4">Hobbies & Interests</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {character.hobbies.map((hobby, index) => (
                  <div key={index} className="bg-gray-700 rounded-lg p-3 border-l-4 border-purple-400">
                    <p className="text-gray-200">{hobby}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Key Personality Notes */}
            <div className="bg-gray-800 rounded-xl shadow-lg p-6">
              <h3 className="text-2xl font-bold text-white mb-4">Key Personality Notes</h3>
              <div className="space-y-3">
                {character.keyPersonalityNotes.map((note, index) => (
                  <div key={index} className="bg-gray-700 rounded-lg p-3 border-l-4 border-blue-400">
                    <p className="text-gray-200">{note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Gallery Modal */}
      {isFullscreenOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-95 z-50 flex items-center justify-center">
          {/* Close Button */}
          <button
            onClick={closeFullscreen}
            className="absolute top-4 right-4 z-60 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-2 rounded-full transition-all duration-200"
          >
            <XMarkIcon className="h-8 w-8" />
          </button>

          {/* Main Image */}
          <div className="relative w-full h-full flex items-center justify-center px-16">
            <img
              src={galleryImages[fullscreenImageIndex]}
              alt={`${character.name} - Image ${fullscreenImageIndex + 1}`}
              className="max-w-full max-h-full object-contain"
            />

            {/* Navigation Arrows */}
            {galleryImages.length > 1 && (
              <>
                <button
                  onClick={goToPrevFullscreen}
                  disabled={fullscreenImageIndex === 0}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-3 rounded-full transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronLeftIcon className="h-8 w-8" />
                </button>
                <button
                  onClick={goToNextFullscreen}
                  disabled={fullscreenImageIndex === galleryImages.length - 1}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-3 rounded-full transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronRightIcon className="h-8 w-8" />
                </button>
              </>
            )}
          </div>

          {/* Image Counter */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-50 text-white px-4 py-2 rounded-full">
            {fullscreenImageIndex + 1} of {galleryImages.length}
          </div>

          {/* Image Indicators */}
          {galleryImages.length > 1 && (
            <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 flex gap-2">
              {galleryImages.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setFullscreenImageIndex(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-200 ${
                    index === fullscreenImageIndex
                      ? 'bg-white'
                      : 'bg-white bg-opacity-50 hover:bg-opacity-75'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
