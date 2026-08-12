import React, { useState, useCallback } from 'react';
import ChatWindow from '@/components/ChatWindow';
import Sidebar from '@/components/Sidebar';
import { ChatState, ChatSession } from '@/types/chat';
import { ResizablePanelGroup, ResizablePanel } from '@/components/ui/resizable';

// Mock UUID function since external dependencies are restricted
const generateId = () => Math.random().toString(36).substring(2, 9);

// Initial state setup
const createNewSession = (title: string = "Nuova Conversazione"): ChatSession => ({
  id: generateId(),
  title: title,
  messages: [],
  isLoading: false,
  error: null,
});

const App: React.FC = () => {
  // Initialize with one session
  const [sessions, setSessions] = useState<ChatSession[]>([
    createNewSession("Introduzione all'AI"),
  ]);
  const [activeSessionId, setActiveSessionId] = useState<string>(sessions[0].id);

  const activeSession = sessions.find(s => s.id === activeSessionId) || sessions[0];

  // Handler for updating the current active session (messages/loading/error)
  const handleUpdateSession = useCallback((updatedSession: ChatState) => {
    setSessions(prevSessions => 
      prevSessions.map(s => (s.id === updatedSession.id ? updatedSession : s))
    );
  }, []);

  // Handler for creating a new chat session
  const handleNewChat = useCallback(() => {
    const newSession = createNewSession();
    setSessions(prevSessions => [newSession, ...prevSessions]);
    setActiveSessionId(newSession.id);
  }, []);

  // Handler for selecting a session from the sidebar
  const handleSelectSession = useCallback((sessionId: string) => {
    setActiveSessionId(sessionId);
  }, []);

  // Handler for updating the session title
  const handleUpdateSessionTitle = useCallback((sessionId: string, newTitle: string) => {
    setSessions(prevSessions => 
      prevSessions.map(s => (s.id === sessionId ? { ...s, title: newTitle } : s))
    );
  }, []);

  // Handler to delete a session
  const handleDeleteSession = useCallback((sessionId: string) => {
    setSessions(prevSessions => {
      const filteredSessions = prevSessions.filter(s => s.id !== sessionId);
      
      if (activeSessionId === sessionId && filteredSessions.length > 0) {
        setActiveSessionId(filteredSessions[0].id);
      } else if (filteredSessions.length === 0) {
        setActiveSessionId(null);
      }
      return filteredSessions;
    });
  }, [activeSessionId]);

  // Handler to clear session messages
  const handleClearSession = useCallback((sessionId: string) => {
    setSessions(prevSessions => 
      prevSessions.map(s => 
        s.id === sessionId ? { ...s, messages: [] } : s
      )
    );
  }, []);


  return (
    // Use h-screen to ensure the main container fills the viewport height
    <div className="h-screen bg-slate-100 flex flex-col">
      {/* Resizable Panel Group for movable blocks */}
      <ResizablePanelGroup direction="horizontal" className="flex-grow h-full">
        {/* Sidebar Panel (Session History) - ScrollArea handles its internal scroll */}
        <ResizablePanel defaultSize={25} minSize={15}>
          <Sidebar 
            sessions={sessions} 
            onNewChat={handleNewChat} 
            onSelectSession={handleSelectSession} 
            activeSessionId={activeSessionId}
            onUpdateSessionTitle={handleUpdateSessionTitle}
            onDeleteSession={handleDeleteSession}
            onClearSession={handleClearSession}
          />
        </ResizablePanel>

        {/* Chat Window Panel (Active Session) - ScrollArea handles its internal scroll */}
        <ResizablePanel defaultSize={75} minSize={30}>
          <ChatWindow 
            session={activeSession} 
            onUpdateSession={handleUpdateSession} 
          />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div >
  );
};

export default App;