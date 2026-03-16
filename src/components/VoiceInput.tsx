import React, { useState, useRef } from 'react';
import { Mic, Square, Loader2 } from 'lucide-react';
import { parseExpenseAudio } from '../services/gemini';
import { Expense } from '../types';

interface VoiceInputProps {
  onExpenseAdded: (expense: Omit<Expense, 'id'>) => void;
}

export default function VoiceInput({ onExpenseAdded }: VoiceInputProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const mimeType = mediaRecorder.mimeType;
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64data = (reader.result as string).split(',')[1];
          await processAudio(base64data, mimeType);
        };
        // Stop all tracks to release microphone
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setTranscript('');
    } catch (error) {
      console.error("Error accessing microphone:", error);
      alert("Микрофонга рухсат берилмади ёки хатолик юз берди.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const processAudio = async (base64Audio: string, mimeType: string) => {
    setIsProcessing(true);
    try {
      const result = await parseExpenseAudio(base64Audio, mimeType);
      setTranscript(result.transcript);
      onExpenseAdded(result.expense);
      
      // Clear transcript after 5 seconds
      setTimeout(() => setTranscript(''), 5000);
    } catch (error) {
      console.error("Error processing audio", error);
      alert("Харажатни таниб олишда хатолик юз берди. Илтимос, қайта уриниб кўринг.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 flex flex-col items-end z-50">
      {transcript && (
        <div className="mb-4 bg-white p-3 rounded-lg shadow-lg text-sm max-w-xs border border-slate-200">
          <p className="text-slate-700 italic">"{transcript}"</p>
        </div>
      )}
      
      <button
        onClick={toggleRecording}
        disabled={isProcessing}
        className={`p-4 rounded-full shadow-xl transition-all duration-300 flex items-center justify-center
          ${isProcessing ? 'bg-slate-400 cursor-not-allowed' : 
            isRecording ? 'bg-red-500 hover:bg-red-600 animate-pulse' : 'bg-indigo-600 hover:bg-indigo-700'}
          text-white`}
      >
        {isProcessing ? (
          <Loader2 className="w-6 h-6 animate-spin" />
        ) : isRecording ? (
          <Square className="w-6 h-6 fill-current" />
        ) : (
          <Mic className="w-6 h-6" />
        )}
      </button>
    </div>
  );
}
