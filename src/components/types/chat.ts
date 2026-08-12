export type Message = {
  role: 'user' | 'ai';
  content: string;
};

export type ChatState = {
  id: string;
  title: string;
  messages: Message[];
  isLoading: boolean;
  error: string | null;
};

export type ChatSession = ChatState;