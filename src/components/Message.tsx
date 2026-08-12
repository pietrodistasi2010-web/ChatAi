import React from 'react';
import { Message } from '@/types/chat';
import { Send, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';

interface MessageProps {
  message: Message;
}

const Message: React.FC<MessageProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const isAssistant = message.role === 'ai';

  const bubbleClasses = isUser
    ? "bg-emerald-600 text-white self-end rounded-br-none"
    : "bg-slate-50 text-slate-800 self-start rounded-tl-none border border-slate-200";

  return (
    <div className={cn("flex w-full mb-6", isUser ? "justify-end" : "justify-start")}>
      <Card className={cn("max-w-3xl p-4 shadow-md transition-all duration-200", isUser ? "rounded-tr-none" : "rounded-tl-none")}>
        <div className={cn("prose max-w-none", bubbleClasses)}>
          <p className="whitespace-pre-wrap">{message.content}</p>
        </div>
        <div className="flex justify-end mt-2 text-xs text-muted-foreground">
          {isUser ? (
            <span className="flex items-center gap-1">
              <Send className="w-3 h-3" />
            </span>
          ) : (
            <span className="flex items-center gap-1">
              <Copy className="w-3 h-3 cursor-pointer hover:text-emerald-600" />
            </span>
          )}
        </div>
      </Card>
    </div>
  );
};

export default Message;