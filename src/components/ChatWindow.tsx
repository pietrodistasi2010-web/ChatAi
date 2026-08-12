import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Message, ChatState } from '@/types/chat';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import Message from './Message';

// Configuration constants
const API_URL = "http://192.168.188.181:8082/v1/chat/completions";
const SYSTEM_PROMPT = "Sei un assistente AI esperto, estremamente approfondito e dettagliato. Il tuo obiettivo è fornire risposte complete ed esaustive a ogni domanda, spiegando tutti gli aspetti rilevanti. Non fornire risposte brevi o generiche, a meno che la domanda non sia semplicissima.";
const MODEL_NAME = "gemma-4-E4B-it-UD-Q8_K_XL.gguf";
const TEMPERATURE = 0.8;
const MAX_TOKENS = 4096;

interface ChatWindowProps {
  session: ChatState;
  onUpdateSession: (updatedSession: ChatState) => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ session, onUpdateSession }) => {
  const [input, setInput] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom whenever messages update
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [session.messages]);


  const handleSendMessage = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const userQuery = input.trim();

    if (!userQuery || session.isLoading) return;

    // 1. Update state with user message and set loading
    const newUserMessage: Message = { role: 'user', content: userQuery };
    const updatedSessionWithUser: ChatState = {
      ...session,
      messages: [...session.messages, newUserMessage],
      isLoading: true,
      error: null,
    };
    onUpdateSession(updatedSessionWithUser);
    setInput('');

    try {
      // 2. Prepare payload
      const payload = {
        model: MODEL_NAME,
        temperature: TEMPERATURE,
        max_tokens: MAX_TOKENS,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...session.messages, 
          { role: 'user', content: userQuery },
        ],
      };

      // 3. Fetch response
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      let aiResponseContent = 'Si è verificato un errore sconosciuto.';

      if (response.ok) {
        const data = await response.json();
        
        if (data?.choices?.[0]?.message?.content) {
          aiResponseContent = data.choices[0].message.content.trim();
        } else {
          aiResponseContent = "Il server ha risposto, ma il contenuto è vuoto o non nel formato previsto. Controlla i log del server.";
        }
      } else {
        const errorText = await response.text();
        aiResponseContent = `[ERRORE DI CONNESSIONE]: La richiesta è fallita con il codice HTTP ${response.status}. Dettagli: ${errorText.substring(0, 150)}...`;
      }

      // 4. Update state with AI message
      const newAiMessage: Message = { role: 'ai', content: aiResponseContent };
      const updatedSessionWithAI: ChatState = {
        ...updatedSessionWithUser,
        messages: [...updatedSessionWithUser.messages, newAiMessage],
        isLoading: false,
      };
      onUpdateSession(updatedSessionWithAI);

    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'Errore di rete non specificato.';
      const updatedSessionWithError: ChatState = {
        ...session,
        error: `[ERRORE FATALE]: Impossibile connettersi all'indirizzo specificato. Controlla che il server sia attivo. (${errorMessage})`,
        isLoading: false,
      };
      onUpdateSession(updatedSessionWithError);
    }
  }, [input, session, onUpdateSession]);

  return (
    // Ensure the Card takes full height of its parent ResizablePanel
    <Card className="flex flex-col h-full shadow-2xl border-t-4 border-emerald-700">
      <CardHeader className="bg-emerald-700 text-white p-6 rounded-t-xl">
        <CardTitle className="text-2xl font-extrabold tracking-wide">
          Assistente AreaWi
        </CardTitle>
        <p className="text-emerald-200 text-sm">
          Sessione: {session.title || 'Nuova Conversazione'}
        </p>
      </CardHeader>
      
      {/* CardContent must be a flex column to contain the scrollable area and the input form */}
      <CardContent className="flex-grow p-6 flex flex-col overflow-hidden">
        {/* Message Area - This ScrollArea provides the second independent vertical scrollbar */}
        <ScrollArea className="flex-grow min-h-0">
          <div className="space-y-4">
            {session.messages.length === 0 && (
                <div className="text-center py-20 text-muted-foreground">
                    <p className="text-xl mb-2">Benvenuto in Assistente AreaWi</p>
                    <p>Inizia la conversazione chiedendo un argomento complesso.</p>
                </div>
            )}
            {session.messages.map((msg, index) => (
              <Message key={index} message={msg} />
            ))}
            
            {session.isLoading && (
              <div className="flex justify-start mb-6">
                <div className="p-4 rounded-xl bg-slate-50 text-slate-800 rounded-tl-none border border-slate-200 flex items-center space-x-2">
                  <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
                  <span className="text-sm italic">Assistente AreaWi sta elaborando la risposta...</span>
                </div>
              </div>
            )}
            {session.error && (
                <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg mt-4">
                    <p className="font-semibold">Errore di Connessione:</p>
                    <p className="text-sm">{session.error}</p>
                </div>
            )}
            <div ref={messagesEndRef} />
          </div >
        </ScrollArea>

        {/* Input Form */}
        <form onSubmit={handleSendMessage} className="mt-6 pt-4 border-t border-slate-200">
          <div className="flex gap-3">
            <Input
              placeholder="Digita la tua domanda qui..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={session.isLoading}
              className="flex-grow h-12"
            />
            <Button type="submit" disabled={session.isLoading || input.trim() === ''} className="h-12 px-6 bg-emerald-700 hover:bg-emerald-800 transition-colors">
              {session.isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                'Invia'
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default ChatWindow;