export interface WebSource {
  uri: string;
  title: string;
}

export interface GroundingMetadata {
  groundingChunks?: Array<{
    web?: WebSource;
  }>;
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  isStreaming?: boolean;
  sources?: WebSource[];
  timestamp: number;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
}
