'use client';

import { Character, ChatMessage } from '@/types/character';
import { useState, useRef, useEffect } from 'react';
import { ArrowLeftIcon, PaperAirplaneIcon, UserIcon, PhotoIcon, XMarkIcon, ChevronLeftIcon, ChevronRightIcon, MicrophoneIcon, StopIcon, SpeakerWaveIcon, SpeakerXMarkIcon } from '@heroicons/react/24/outline';

interface ChatInterfaceProps {
  character: Character;
  onBack: () => void;
}

export default function ChatInterface({ character, onBack }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [galleryImageIndex, setGalleryImageIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [maxTokens, setMaxTokens] = useState(200); // Default message length
  const [audioEnabled, setAudioEnabled] = useState(true); // Audio toggle state
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const initialGreetingPlayedRef = useRef(false);
  const playingMessagesRef = useRef<Set<string>>(new Set());
  const audioQueueRef = useRef<Array<{ text: string; voiceId: string; messageId: string }>>([]);
  const isPlayingAudioRef = useRef(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  // Load chat history on mount
  useEffect(() => {
    const loadChatHistory = async () => {
      try {
        const response = await fetch(`/api/chat/session?characterId=${character.id}`);
        if (response.ok) {
          const data = await response.json();
          if (data.messages && data.messages.length > 0) {
            // Convert stored messages to ChatMessage format
            const loadedMessages: ChatMessage[] = data.messages.map((msg: any) => ({
              id: msg.id,
              senderId: msg.senderId,
              content: msg.content,
              timestamp: new Date(msg.timestamp),
              characterId: character.id,
            }));
            setMessages(loadedMessages);
          } else {
            // No history, add initial greeting
            const initialGreeting: ChatMessage = {
              id: '1',
              senderId: 'character',
              content: `Hey there! 💕 I'm ${character.name}! So excited to chat with you! ✨`,
              timestamp: new Date(),
              characterId: character.id,
            };
            setMessages([initialGreeting]);
          }
        } else {
          // Error loading, add initial greeting
          const initialGreeting: ChatMessage = {
            id: '1',
            senderId: 'character',
            content: `Hey there! 💕 I'm ${character.name}! So excited to chat with you! ✨`,
            timestamp: new Date(),
            characterId: character.id,
          };
          setMessages([initialGreeting]);
        }
      } catch (error) {
        console.error('Error loading chat history:', error);
        // On error, add initial greeting
        const initialGreeting: ChatMessage = {
          id: '1',
          senderId: 'character',
          content: `Hey there! 💕 I'm ${character.name}! So excited to chat with you! ✨`,
          timestamp: new Date(),
          characterId: character.id,
        };
        setMessages([initialGreeting]);
      } finally {
        setIsLoadingHistory(false);
      }
    };

    loadChatHistory();
  }, [character.id]);

  // Save chat history (debounced)
  const saveChatHistory = async (messagesToSave: ChatMessage[]) => {
    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Set new timeout to save after 1 second of inactivity
    saveTimeoutRef.current = setTimeout(async () => {
      try {
        await fetch('/api/chat/session', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            characterId: character.id,
            messages: messagesToSave.map((msg) => ({
              id: msg.id,
              senderId: msg.senderId,
              content: msg.content,
              timestamp: msg.timestamp,
            })),
          }),
        });
      } catch (error) {
        console.error('Error saving chat history:', error);
      }
    }, 1000);
  };

  // Save chat history whenever messages change (debounced)
  useEffect(() => {
    if (!isLoadingHistory && messages.length > 0) {
      saveChatHistory(messages);
    }

    // Cleanup timeout on unmount
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [messages, character.id, isLoadingHistory]);

  // Toggle audio on/off
  const toggleAudio = () => {
    const newAudioState = !audioEnabled;
    setAudioEnabled(newAudioState);

    if (!newAudioState) {
      // Audio is being turned OFF
      // Stop and mute current audio
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.volume = 0;
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
        if (audioRef.current.src.startsWith('blob:')) {
          URL.revokeObjectURL(audioRef.current.src);
        }
        audioRef.current = null;
      }
      
      // Clear the audio queue
      audioQueueRef.current = [];
      isPlayingAudioRef.current = false;
    } else {
      // Audio is being turned ON - reset volume
      if (audioRef.current) {
        audioRef.current.volume = 1;
      }
    }
  };

  const sendMessage = async (text?: string) => {
    const messageText = text || currentMessage;
    if (!messageText.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      senderId: 'user',
      content: messageText,
      timestamp: new Date(),
      characterId: character.id
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setCurrentMessage('');
    setIsTyping(true);

    try {
      // Call the chat API
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: updatedMessages,
          character: character,
          maxTokens: maxTokens,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response from AI');
      }

      const data = await response.json();
      const aiResponse = data.response || 'I apologize, I had trouble processing that.';

      const characterResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        senderId: 'character',
        content: aiResponse,
        timestamp: new Date(),
        characterId: character.id
      };
      
      setMessages(prev => [...prev, characterResponse]);
      setIsTyping(false);

      // Queue TTS for character response if voiceId is available and audio is enabled
      // Use a queue system to prevent overlapping audio
      if (audioEnabled && character.voiceId && !playingMessagesRef.current.has(characterResponse.id)) {
        playingMessagesRef.current.add(characterResponse.id);
        // Clean text for TTS: remove emojis but keep punctuation and basic formatting
        // Keep letters, numbers, spaces, and common punctuation (.,!?;:)
        const cleanText = characterResponse.content
          .replace(/[^\w\s.,!?;:'"-]/g, ' ') // Replace emojis and special chars with space
          .replace(/\s+/g, ' ') // Collapse multiple spaces
          .trim();
        if (cleanText) {
          // Add to queue instead of playing immediately
          audioQueueRef.current.push({
            text: cleanText,
            voiceId: character.voiceId,
            messageId: characterResponse.id
          });
          // Process queue
          processAudioQueue();
        }
        // Remove from set after a delay to allow cleanup
        setTimeout(() => {
          playingMessagesRef.current.delete(characterResponse.id);
        }, 5000);
      }
    } catch (error) {
      console.error('Error getting AI response:', error);
      setIsTyping(false);
      
      // Fallback response on error
      const errorResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        senderId: 'character',
        content: "Sorry, I'm having trouble connecting right now. Please try again! 😅",
        timestamp: new Date(),
        characterId: character.id
      };
      
      setMessages(prev => [...prev, errorResponse]);
    }
  };

  // Voice Recording Functions using MediaRecorder
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await transcribeAudio(audioBlob);
        
        // Stop all tracks to release microphone
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error starting recording:', error);
      alert('Failed to access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const transcribeAudio = async (audioBlob: Blob) => {
    setIsTranscribing(true);
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');

      const response = await fetch('/api/elevenlabs/stt', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to transcribe audio');
      }

      const data = await response.json();
      if (data.text) {
        setCurrentMessage(prev => prev + (prev ? ' ' : '') + data.text);
        // Optionally auto-send the transcribed message
        // await sendMessage(data.text);
      }
    } catch (error) {
      console.error('Error transcribing audio:', error);
      alert(error instanceof Error ? error.message : 'Failed to transcribe audio. Please try again.');
    } finally {
      setIsTranscribing(false);
    }
  };

  // Process audio queue - plays one audio at a time
  const processAudioQueue = async () => {
    // If already processing, don't start another
    if (isPlayingAudioRef.current) {
      return;
    }

    // If queue is empty, nothing to do
    if (audioQueueRef.current.length === 0) {
      return;
    }

    // Mark as processing
    isPlayingAudioRef.current = true;

    // Process queue items one by one
    while (audioQueueRef.current.length > 0) {
      const item = audioQueueRef.current.shift();
      if (!item) break;

      try {
        await playTTS(item.text, item.voiceId);
      } catch (error) {
        console.error('Error processing audio queue item:', error);
        // Continue with next item even if this one fails
      }
    }

    // Mark as done processing
    isPlayingAudioRef.current = false;
  };

  // TTS Function - plays a single audio file
  const playTTS = async (text: string, voiceId: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      try {
        // Clean text for TTS (remove emojis and keep only readable text)
        const cleanText = text.replace(/[^\w\s.,!?']/g, '').trim();
        
        if (!cleanText) {
          console.warn('No text to convert to speech');
          resolve();
          return;
        }

        // Fetch TTS audio
        fetch('/api/elevenlabs/tts', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ text: cleanText, voiceId }),
        })
        .then(response => {
          if (!response.ok) {
            return response.json().then(errorData => {
              throw new Error(errorData.error || 'Failed to generate speech');
            });
          }
          return response.blob();
        })
        .then(audioBlob => {
          const audioUrl = URL.createObjectURL(audioBlob);
          
          // Stop and clean up any currently playing audio
          if (audioRef.current) {
            const prevAudio = audioRef.current;
            prevAudio.pause();
            prevAudio.onended = null;
            prevAudio.onerror = null;
            if (prevAudio.src.startsWith('blob:')) {
              URL.revokeObjectURL(prevAudio.src);
            }
          }
          
          // Create new audio element
          const audio = new Audio(audioUrl);
          audioRef.current = audio;
          
          // Set up error handler
          audio.onerror = () => {
            setTimeout(() => {
              const errorCode = audio.error?.code;
              if (typeof errorCode === 'number' && 
                  errorCode >= 1 && 
                  errorCode <= 4 && 
                  audio.readyState === 0) {
                console.error('Audio playback error:', {
                  code: errorCode,
                  message: audio.error?.message || 'Unknown error'
                });
              }
              URL.revokeObjectURL(audioUrl);
              resolve(); // Continue queue even on error
            }, 100);
          };
          
          // Clean up and resolve when audio finishes
          audio.onended = () => {
            URL.revokeObjectURL(audioUrl);
            resolve(); // Move to next item in queue
          };
          
          // Play audio
          audio.play()
            .then(() => {
              // Audio started playing successfully
            })
            .catch((error) => {
              // Only log if it's not an AbortError
              if (error instanceof Error && error.name !== 'AbortError') {
                console.error('Error starting audio playback:', error);
              }
              URL.revokeObjectURL(audioUrl);
              resolve(); // Continue queue even on error
            });
        })
        .catch(error => {
          console.error('Error fetching TTS:', error);
          reject(error);
        });
      } catch (error) {
        console.error('Error in playTTS:', error);
        reject(error);
      }
    });
  };

  // Play TTS for initial greeting message (only once, even in StrictMode)
  useEffect(() => {
    if (initialGreetingPlayedRef.current || isLoadingHistory) return;
    
    const initialMessage = messages[0];
    if (initialMessage && initialMessage.senderId === 'character' && character.voiceId) {
      initialGreetingPlayedRef.current = true;
      // Clean text for TTS
      const cleanText = initialMessage.content
        .replace(/[^\w\s.,!?;:'"-]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (cleanText && audioEnabled) {
        // Small delay to ensure component is mounted, then add to queue
        setTimeout(() => {
          audioQueueRef.current.push({
            text: cleanText,
            voiceId: character.voiceId!,
            messageId: initialMessage.id
          });
          processAudioQueue();
        }, 500);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, isLoadingHistory]); // Run when messages are loaded

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Gallery functions
  // All gallery images are now visible
  const galleryImages = character.gallery;
  
  const openGallery = () => {
    setGalleryImageIndex(0);
    setIsGalleryOpen(true);
  };

  const closeGallery = () => {
    setIsGalleryOpen(false);
  };

  const goToNextGallery = () => {
    if (galleryImageIndex < galleryImages.length - 1) {
      setGalleryImageIndex(prev => prev + 1);
    }
  };

  const goToPrevGallery = () => {
    if (galleryImageIndex > 0) {
      setGalleryImageIndex(prev => prev - 1);
    }
  };

  return (
    <div className="h-screen bg-gray-900 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="bg-gray-800 shadow-sm border-b border-gray-700 flex-shrink-0">
        <div className="container mx-auto px-4">
          {/* First Row: Back, Character Info, Audio/Gallery Buttons */}
          <div className="flex items-center justify-between py-4">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors"
            >
              <ArrowLeftIcon className="h-5 w-5" />
              <span>Back</span>
            </button>
            
            <div className="flex items-center gap-3 flex-1 justify-center">
              <span className="text-gray-400 text-sm">Chatting with:</span>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white font-bold text-sm">
                {character.name.charAt(0)}
              </div>
              <div className="text-center">
                <h1 className="text-lg font-bold text-white">{character.name}</h1>
                <p className="text-sm text-gray-400">Level {character.level} • {character.nationality}</p>
              </div>
            </div>
            
            {/* Desktop: Message Length Slider and Audio Toggle */}
            <div className="hidden lg:flex items-center gap-4">
              {/* Audio Toggle Button */}
              <button
                onClick={toggleAudio}
                className={`flex items-center justify-center w-10 h-10 rounded-lg transition-all duration-200 ${
                  audioEnabled
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700'
                    : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                }`}
                title={audioEnabled ? 'Disable audio' : 'Enable audio'}
              >
                {audioEnabled ? (
                  <SpeakerWaveIcon className="h-5 w-5" />
                ) : (
                  <SpeakerXMarkIcon className="h-5 w-5" />
                )}
              </button>
              
              {/* Message Length Slider */}
              <div className="flex items-center gap-3">
                <label htmlFor="message-length" className="text-gray-400 text-sm whitespace-nowrap">
                  Message Length:
                </label>
                <div className="flex items-center gap-2">
                  <div className="relative w-32">
                    <input
                      type="range"
                      id="message-length"
                      min="50"
                      max="300"
                      value={maxTokens}
                      onChange={(e) => setMaxTokens(Number(e.target.value))}
                      className="w-full h-2 rounded-lg appearance-none cursor-pointer slider"
                      style={{
                        background: `linear-gradient(to right, #9333ea 0%, #9333ea ${((maxTokens - 50) / (300 - 50)) * 100}%, #374151 ${((maxTokens - 50) / (300 - 50)) * 100}%, #374151 100%)`
                      }}
                    />
                  </div>
                  <span className="text-white text-sm font-semibold min-w-[3rem] text-right">
                    {maxTokens}
                  </span>
                </div>
              </div>
            </div>
            
            {/* Mobile: Audio Toggle and Gallery Button */}
            <div className="lg:hidden flex items-center gap-2">
              <button
                onClick={toggleAudio}
                className={`flex items-center justify-center w-10 h-10 rounded-lg transition-all duration-200 ${
                  audioEnabled
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700'
                    : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                }`}
                title={audioEnabled ? 'Disable audio' : 'Enable audio'}
              >
                {audioEnabled ? (
                  <SpeakerWaveIcon className="h-5 w-5" />
                ) : (
                  <SpeakerXMarkIcon className="h-5 w-5" />
                )}
              </button>
              <button
                onClick={openGallery}
                className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all duration-200"
              >
                <PhotoIcon className="h-5 w-5" />
                <span className="hidden sm:inline">Open Gallery</span>
                <PhotoIcon className="h-5 w-5 sm:hidden" />
              </button>
            </div>
            
            {/* Desktop: Spacer */}
            <div className="hidden lg:block w-24"></div>
          </div>
          
          {/* Mobile: Message Length Slider - Second Row */}
          <div className="lg:hidden pb-4 pt-2 border-t border-gray-700">
            <div className="flex items-center gap-3 justify-center">
              <label htmlFor="message-length-mobile" className="text-gray-400 text-sm whitespace-nowrap">
                Message Length:
              </label>
              <div className="flex items-center gap-2 flex-1 max-w-xs">
                <div className="relative flex-1">
                  <input
                    type="range"
                    id="message-length-mobile"
                    min="50"
                    max="300"
                    value={maxTokens}
                    onChange={(e) => setMaxTokens(Number(e.target.value))}
                    className="w-full h-2 rounded-lg appearance-none cursor-pointer slider"
                    style={{
                      background: `linear-gradient(to right, #9333ea 0%, #9333ea ${((maxTokens - 50) / (300 - 50)) * 100}%, #374151 ${((maxTokens - 50) / (300 - 50)) * 100}%, #374151 100%)`
                    }}
                  />
                </div>
                <span className="text-white text-sm font-semibold min-w-[3rem] text-right">
                  {maxTokens}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content: Split Layout on Desktop */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden h-0">
        {/* Gallery Panel - Desktop Left Side - Fixed */}
        <div className="hidden lg:flex lg:w-1/3 xl:w-1/4 bg-gray-800 border-r border-gray-700 flex-col flex-shrink-0 h-full">
          <div className="p-4 border-b border-gray-700">
            <h2 className="text-lg font-bold text-white mb-2">Gallery</h2>
            <p className="text-sm text-gray-400">
              {galleryImageIndex + 1} of {galleryImages.length}
            </p>
          </div>
          
          {/* Main Gallery Image */}
          <div className="flex-1 relative bg-gray-900 flex items-center justify-center p-4 overflow-hidden">
            {galleryImages.length > 0 ? (
              <>
                <img
                  src={galleryImages[galleryImageIndex]}
                  alt={`${character.name} - Image ${galleryImageIndex + 1}`}
                  className="max-w-full max-h-full object-contain rounded-lg"
                />
                
                {/* Navigation Arrows */}
                {galleryImages.length > 1 && (
                  <>
                    <button
                      onClick={goToPrevGallery}
                      disabled={galleryImageIndex === 0}
                      className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-2 rounded-full transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed z-10"
                    >
                      <ChevronLeftIcon className="h-6 w-6" />
                    </button>
                    <button
                      onClick={goToNextGallery}
                      disabled={galleryImageIndex === galleryImages.length - 1}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-2 rounded-full transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed z-10"
                    >
                      <ChevronRightIcon className="h-6 w-6" />
                    </button>
                  </>
                )}
              </>
            ) : (
              <div className="text-gray-500 text-center">
                <PhotoIcon className="h-16 w-16 mx-auto mb-2 opacity-50" />
                <p>No images available</p>
              </div>
            )}
          </div>
          
          {/* Image Thumbnails */}
          {galleryImages.length > 1 && (
            <div className="p-4 border-t border-gray-700 overflow-x-auto">
              <div className="flex gap-2">
                {galleryImages.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setGalleryImageIndex(index)}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                      index === galleryImageIndex
                        ? 'border-purple-500 ring-2 ring-purple-500'
                        : 'border-gray-600 hover:border-gray-500'
                    }`}
                  >
                    <img
                      src={image}
                      alt={`Thumbnail ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Chat Panel - Right Side (Desktop) / Full Width (Mobile) */}
        <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
          {/* Chat Messages - Scrollable */}
          <div className="flex-1 overflow-y-auto px-4 py-6">
            <div className="max-w-4xl mx-auto space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.senderId === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-3 max-w-[80%] ${message.senderId === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    {/* Avatar */}
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      message.senderId === 'user' 
                        ? 'bg-blue-500 text-white'
                        : 'bg-gradient-to-br from-purple-400 to-pink-400 text-white'
                    }`}>
                      {message.senderId === 'user' ? (
                        <UserIcon className="h-4 w-4" />
                      ) : (
                        character.name.charAt(0)
                      )}
                    </div>

                    {/* Message */}
                    <div className={`rounded-2xl px-4 py-3 ${
                      message.senderId === 'user'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-800 text-white shadow-sm border border-gray-700'
                    }`}>
                      <p className="whitespace-pre-wrap">{message.content}</p>
                      <p className={`text-xs mt-1 ${
                        message.senderId === 'user' ? 'text-blue-100' : 'text-gray-400'
                      }`}>
                        {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                </div>
              ))}

              {/* Typing Indicator */}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="flex gap-3 max-w-[80%]">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-pink-400 text-white flex items-center justify-center flex-shrink-0">
                      {character.name.charAt(0)}
                    </div>
                    <div className="bg-gray-800 rounded-2xl px-4 py-3 shadow-sm border border-gray-700">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Message Input */}
          <div className="bg-gray-800 border-t border-gray-700 flex-shrink-0">
            <div className="max-w-4xl mx-auto px-4 py-4">
              <div className="flex gap-3">
                {/* Voice Recording Button */}
                <button
                  onClick={isRecording ? stopRecording : startRecording}
                  disabled={isTranscribing || isTyping}
                  className={`p-3 rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
                    isRecording
                      ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse'
                      : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                  }`}
                  title={isRecording ? 'Stop recording' : 'Start voice input'}
                >
                  {isRecording ? (
                    <StopIcon className="h-5 w-5" />
                  ) : (
                    <MicrophoneIcon className="h-5 w-5" />
                  )}
                </button>
                
                <textarea
                  value={currentMessage}
                  onChange={(e) => setCurrentMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={isTranscribing ? 'Transcribing...' : `Say something to ${character.name}...`}
                  className="flex-1 resize-none bg-gray-700 border border-gray-600 text-white placeholder-gray-400 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  rows={1}
                  style={{ minHeight: '48px', maxHeight: '120px' }}
                  disabled={isTranscribing}
                />
                <button
                  onClick={() => sendMessage()}
                  disabled={!currentMessage.trim() || isTyping || isTranscribing}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 text-white p-3 rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <PaperAirplaneIcon className="h-5 w-5" />
                </button>
              </div>
              {/* Recording Status */}
              {isRecording && (
                <div className="mt-2 flex items-center gap-2 text-red-400 text-sm">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  <span>Recording... Click stop when done</span>
                </div>
              )}
              {isTranscribing && (
                <div className="mt-2 flex items-center gap-2 text-purple-400 text-sm">
                  <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                  <span>Transcribing audio...</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Gallery Modal */}
      {isGalleryOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-95 z-50 flex items-center justify-center">
          {/* Close Button */}
          <button
            onClick={closeGallery}
            className="absolute top-4 right-4 z-60 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-2 rounded-full transition-all duration-200"
          >
            <XMarkIcon className="h-8 w-8" />
          </button>

          {/* Main Image */}
          <div className="relative w-full h-full flex items-center justify-center px-16">
            <img
              src={galleryImages[galleryImageIndex]}
              alt={`${character.name} - Image ${galleryImageIndex + 1}`}
              className="max-w-full max-h-full object-contain"
            />

            {/* Navigation Arrows */}
            {galleryImages.length > 1 && (
              <>
                <button
                  onClick={goToPrevGallery}
                  disabled={galleryImageIndex === 0}
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-3 rounded-full transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronLeftIcon className="h-8 w-8" />
                </button>
                <button
                  onClick={goToNextGallery}
                  disabled={galleryImageIndex === galleryImages.length - 1}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-3 rounded-full transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <ChevronRightIcon className="h-8 w-8" />
                </button>
              </>
            )}
          </div>

          {/* Image Counter */}
          <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-50 text-white px-4 py-2 rounded-full">
            {galleryImageIndex + 1} of {galleryImages.length}
          </div>

          {/* Image Indicators */}
          {galleryImages.length > 1 && (
            <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 flex gap-2">
              {galleryImages.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setGalleryImageIndex(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-200 ${
                    index === galleryImageIndex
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
