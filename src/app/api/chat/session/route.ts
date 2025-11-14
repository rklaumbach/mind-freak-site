import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/auth';

// GET: Load chat session for a character
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const characterId = parseInt(searchParams.get('characterId') || '0');

    if (!characterId) {
      return NextResponse.json({ error: 'Character ID is required' }, { status: 400 });
    }

    // Lazy import to ensure we're in Node.js runtime
    const { default: connectDB } = await import('@/lib/mongodb');
    const { default: ChatSession } = await import('@/models/ChatSession');
    
    await connectDB();

    const chatSession = await ChatSession.findOne({
      userId: (session.user as any).id,
      characterId,
    });

    if (!chatSession) {
      return NextResponse.json({ messages: [] });
    }

    return NextResponse.json({ messages: chatSession.messages });
  } catch (error) {
    console.error('Error loading chat session:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST: Save chat session for a character
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { characterId, messages } = await request.json();

    if (!characterId || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Character ID and messages array are required' },
        { status: 400 }
      );
    }

    // Lazy import to ensure we're in Node.js runtime
    const { default: connectDB } = await import('@/lib/mongodb');
    const { default: ChatSession } = await import('@/models/ChatSession');
    
    await connectDB();

    const chatSession = await ChatSession.findOneAndUpdate(
      {
        userId: (session.user as any).id,
        characterId,
      },
      {
        $set: {
          messages,
          updatedAt: new Date(),
        },
      },
      {
        upsert: true,
        new: true,
      }
    );

    return NextResponse.json({ success: true, sessionId: chatSession._id });
  } catch (error) {
    console.error('Error saving chat session:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

