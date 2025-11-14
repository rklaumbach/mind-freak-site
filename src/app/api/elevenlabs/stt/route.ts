import { NextRequest, NextResponse } from 'next/server';
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.ELEVENLABS_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json(
        { error: 'ElevenLabs API key not configured' },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const audioFile = formData.get('audio') as File;

    if (!audioFile) {
      return NextResponse.json(
        { error: 'No audio file provided' },
        { status: 400 }
      );
    }

    // Initialize ElevenLabs client
    const elevenlabs = new ElevenLabsClient({
      apiKey: apiKey,
    });

    // Convert File to Blob
    const audioBlob = await audioFile.arrayBuffer();
    const audioBuffer = Buffer.from(audioBlob);

    // Convert audio using ElevenLabs STT
    const transcription = await elevenlabs.speechToText.convert({
      file: audioBuffer,
      modelId: 'scribe_v1', // Model to use, for now only "scribe_v1" is supported
      tagAudioEvents: true, // Tag audio events like laughter, applause, etc.
      languageCode: 'eng', // Language of the audio file
      diarize: false, // Whether to annotate who is speaking
    });

    // Extract text from transcription
    // The transcription response from ElevenLabs contains text property
    const text = transcription.text || '';

    return NextResponse.json({ text });

  } catch (error) {
    console.error('STT API error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error', 
        details: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}

