import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { messages, character, systemMessage, maxTokens } = await request.json();

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Messages array is required' },
        { status: 400 }
      );
    }

    // Get Modal endpoint URL from environment variable
    const modalEndpoint = process.env.MODAL_ENDPOINT_URL;
    
    if (!modalEndpoint) {
      return NextResponse.json(
        { error: 'Modal endpoint not configured. Please set MODAL_ENDPOINT_URL in .env.local' },
        { status: 500 }
      );
    }

    // Format messages for the API
    // Convert our chat format to the API format
    const apiMessages = messages.map((msg: any) => ({
      role: msg.senderId === 'user' ? 'user' : 'assistant',
      content: msg.content
    }));

    // Build system message from character data
    const characterSystemMessage = systemMessage || buildSystemMessage(character);

    // Call Modal API
    const response = await fetch(modalEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: apiMessages,
        system_message: characterSystemMessage,
        temperature: 0.8, // Slightly higher for more personality
        top_p: 0.9,
        max_tokens: maxTokens || 200, // Use slider value or default to 200
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Modal API error:', errorText);
      return NextResponse.json(
        { error: 'Failed to generate response', details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json();
    
    return NextResponse.json({
      response: data.response || data.content || '',
      model: data.model || 'magnum-v4-12b'
    });

  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}

function buildSystemMessage(character: any): string {
  if (!character) {
    return "You are a helpful and friendly assistant.";
  }

  const traits = character.personalityTraits || {};
  const personalityNotes = character.keyPersonalityNotes || [];
  
  let systemMessage = `You are ${character.name}, ${character.nationality}, age ${character.age}.\n\n`;
  
  systemMessage += `About you: ${character.bio}\n\n`;
  
  if (personalityNotes.length > 0) {
    systemMessage += "Key personality traits:\n";
    personalityNotes.forEach((note: string) => {
      systemMessage += `- ${note}\n`;
    });
    systemMessage += "\n";
  }
  
  if (character.hobbies && character.hobbies.length > 0) {
    systemMessage += `Your hobbies and interests: ${character.hobbies.join(", ")}\n\n`;
  }
  
  systemMessage += `Personality scores (1-10 scale):
- Extraversion: ${traits.extraversion || 5}/10
- Neuroticism: ${traits.neuroticism || 5}/10
- Agreeableness: ${traits.agreeableness || 5}/10
- Open-mindedness: ${traits.openMindedness || 5}/10

Stay in character and respond naturally as ${character.name} would. Be authentic to your personality and background.`;

  return systemMessage;
}

