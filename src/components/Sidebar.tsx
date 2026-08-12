import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ChatSession } from '@/types/chat';
import { Plus, Pencil, Trash2, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';

interface SidebarProps {
  sessions: ChatSession[];
  onNewChat: () => void;
  onSelectSession: (sessionId: string) => void;
  activeSessionId: string | null;
  onUpdateSessionTitle: (sessionId: string, newTitle: string) => void;
  onDeleteSession: (sessionId: string) => void;
  onClearSession: (sessionId: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  sessions, 
  onNewChat, 
  onSelectSession, 
  activeSessionId, 
  onUpdateSessionTitle, 
  onDeleteSession,
  onClearSession
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState<string>('');

  const handleEditClick = (session: ChatSession) => {
    setEditingId(session.id);
    setDraftTitle(session.title || '');
  };

  const handleSaveTitle = (sessionId: string) => {
    if (draftTitle.trim() && sessionId) {
      onUpdateSessionTitle(sessionId, draftTitle.trim());
      setEditingId(null);
    }
  };

  return (
    <div className="w-64 bg-white border-r shadow-lg flex flex-col h-full min-h-[600px]">
      {/* Header and New Chat Button */}
      <div className="p-4 border-b flex justify-between items-center">
        <h2 className="text-xl font-bold text-emerald-800">Session History</h2>
        <Button 
          onClick={onNewChat} 
          className="w-full bg-emerald-600 hover:bg-emerald-700 transition-colors text-sm"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Chat
        </Button>
      </div >

      <Separator className="my-4" />

      {/* Session List - ScrollArea provides the first independent vertical scrollbar */}
      <ScrollArea className="flex-grow">
        <div className="space-y-2 p-4">
          {sessions.length === 0 ? (
            <p className="text-sm text-slate-500 text-center pt-10">
              Nessuna sessione salvata. Inizia una nuova chat!
            </p>
          ) : (
            sessions.map((session) => (
              <div key={session.id} className="relative">
                {editingId === session.id ? (
                  // Editing Mode
                  <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg border">
                    <Input
                      value={draftTitle}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleSaveTitle(session.id);
                        } else if (e.key === 'Escape') {
                          setEditingId(null);
                        }
                      }}
                      className="flex-grow h-8 text-sm"
                      autoFocus
                    />
                    <Button 
                      size="sm" 
                      onClick={() => handleSaveTitle(session.id)} 
                      className="bg-emerald-600 hover:bg-emerald-700"
                    >
                      Save
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => setEditingId(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  // Display Mode
                  <Button
                    variant={activeSessionId === session.id ? 'default' : 'ghost'}
                    onClick={() => onSelectSession(session.id)}
                    className={cn(
                      "w-full justify-between text-left transition-all duration-150",
                      activeSessionId === session.id ? 'bg-emerald-100 text-emerald-800 font-semibold' : 'hover:bg-slate-100'
                    )}
                  >
                    <div className="flex items-center flex-grow min-w-0">
                        <span className="text-xs text-slate-500 mr-2 flex-shrink-0">#{session.id.substring(0, 4)}</span>
                        <span className="truncate">{session.title || "Nuova Chat"}</span>
                    </div>
                    
                    {/* Actions Group */}
                    <div className="flex items-center gap-1 ml-2 flex-shrink-0">
                        {/* Edit Button */}
                        <Button 
                            size="icon" 
                            variant="ghost" 
                            onClick={(e) => {
                                e.stopPropagation(); 
                                handleEditClick(session);
                            }}
                            className="h-6 w-6 text-slate-400 hover:text-emerald-600"
                            title="Edit Title"
                        >
                            <Pencil className="w-4 h-4" />
                        </Button>
                        {/* Clear Button */}
                        <Button 
                            size="icon" 
                            variant="ghost" 
                            onClick={(e) => {
                                e.stopPropagation(); 
                                onClearSession(session.id);
                            }}
                            className="h-6 w-6 text-amber-500 hover:text-amber-700"
                            title="Clear Session Messages"
                        >
                            <RotateCcw className="w-4 h-4" />
                        </Button>
                        {/* Delete Button */}
                        <Button 
                            size="icon" 
                            variant="ghost" 
                            onClick={(e) => {
                                e.stopPropagation(); 
                                onDeleteSession(session.id);
                            }}
                            className="h-6 w-6 text-red-500 hover:text-red-700"
                            title="Delete Session"
                        >
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>
                  </Button>
                )}
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
};

export default Sidebar;