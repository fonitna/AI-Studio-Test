import React from 'react';
import { Message } from '../types';
import { User, Bot, Search, Copy, Check } from 'lucide-react';
import SourceCard from './SourceCard';
import MarkdownRenderer from './MarkdownRenderer';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`w-full max-w-4xl mx-auto py-6 px-4 ${isUser ? '' : 'bg-transparent'}`}>
      <div className="flex gap-4">
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${isUser ? 'bg-gray-200' : 'bg-blue-600 text-white'}`}>
          {isUser ? <User size={16} className="text-gray-600" /> : <Bot size={16} />}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <span className="font-semibold text-sm text-gray-900">
              {isUser ? 'You' : 'YouChat AI'}
            </span>
            {!isUser && !message.isStreaming && (
              <button onClick={handleCopy} className="text-gray-400 hover:text-gray-600 transition-colors">
                {copied ? <Check size={14} /> : <Copy size={14} />}
              </button>
            )}
          </div>

          {/* Sources Section (Only for AI) */}
          {!isUser && message.sources && message.sources.length > 0 && (
            <div className="mb-4 animate-fade-in">
              <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <Search size={12} />
                Sources
              </div>
              <div className="flex gap-3 overflow-x-auto pb-2 no-scrollbar">
                {message.sources.map((source, idx) => (
                  <SourceCard key={idx} source={source} index={idx} />
                ))}
              </div>
            </div>
          )}

          {/* Text Content */}
          <div className={`prose prose-sm max-w-none ${isUser ? 'text-gray-800 text-lg' : 'text-gray-800'}`}>
            {isUser ? (
              <p>{message.content}</p>
            ) : (
              <MarkdownRenderer content={message.content} />
            )}
            {message.isStreaming && (
              <span className="inline-block w-2 h-4 ml-1 align-middle bg-blue-500 animate-pulse"></span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
