import React, { useState, useRef, useEffect } from 'react';
import { Send, Plus, History, Menu, X, Sparkles, Command } from 'lucide-react';
import { Message, WebSource } from './types';
import { createChatSession, parseGroundingMetadata } from './services/geminiService';
import ChatMessage from './components/ChatMessage';
import { Chat, GenerateContentResponse } from "@google/genai";

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Initialize Chat Session on Mount
  useEffect(() => {
    startNewChat();
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const startNewChat = () => {
    const session = createChatSession();
    setChatSession(session);
    setMessages([]);
    setSidebarOpen(false);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    // Auto-resize textarea
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 150)}px`;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    if (!input.trim() || !chatSession || isLoading) return;

    const userText = input.trim();
    setInput('');
    if (inputRef.current) inputRef.current.style.height = 'auto';

    // Add User Message
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: userText,
      timestamp: Date.now(),
    };
    setMessages(prev => [...prev, userMsg]);

    // Add Placeholder AI Message
    const aiMsgId = (Date.now() + 1).toString();
    const aiPlaceholder: Message = {
      id: aiMsgId,
      role: 'model',
      content: '',
      isStreaming: true,
      timestamp: Date.now(),
    };
    setMessages(prev => [...prev, aiPlaceholder]);
    setIsLoading(true);

    try {
      const resultStream = await chatSession.sendMessageStream({ message: userText });
      
      let fullText = '';
      let aggregatedSources: WebSource[] = [];

      for await (const chunk of resultStream) {
        const c = chunk as GenerateContentResponse; // Type assertion
        
        // Append text
        if (c.text) {
          fullText += c.text;
        }

        // Extract sources from grounding metadata if present
        if (c.candidates?.[0]?.groundingMetadata) {
          const newSources = parseGroundingMetadata(c.candidates[0].groundingMetadata);
          if (newSources.length > 0) {
              // Merge and deduplicate
              const existingUris = new Set(aggregatedSources.map(s => s.uri));
              newSources.forEach(s => {
                  if (!existingUris.has(s.uri)) {
                      aggregatedSources.push(s);
                      existingUris.add(s.uri);
                  }
              });
          }
        }

        // Update UI
        setMessages(prev => prev.map(msg => 
          msg.id === aiMsgId 
            ? { ...msg, content: fullText, sources: aggregatedSources } 
            : msg
        ));
      }

      // Finalize
      setMessages(prev => prev.map(msg => 
        msg.id === aiMsgId 
          ? { ...msg, isStreaming: false } 
          : msg
      ));

    } catch (error) {
      console.error("Chat Error:", error);
      setMessages(prev => prev.map(msg => 
        msg.id === aiMsgId 
          ? { ...msg, content: "Sorry, I encountered an error. Please try again.", isStreaming: false } 
          : msg
      ));
    } finally {
      setIsLoading(false);
    }
  };

  // Render suggested queries for empty state
  const suggestions = [
    "What are the latest AI developments?",
    "Summarize the main events of 2024",
    "Explain quantum computing simply",
    "Best Italian restaurants in New York"
  ];

  return (
    <div className="flex h-screen bg-white text-gray-900 overflow-hidden font-sans">
      
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-gray-50 border-r border-gray-200 transform transition-transform duration-300 md:relative md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col h-full">
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-xl text-blue-600">
               <div className="w-8 h-8 bg-blue-600 text-white rounded-lg flex items-center justify-center">
                 <Sparkles size={18} />
               </div>
               YouChat
            </div>
            <button onClick={() => setSidebarOpen(false)} className="md:hidden text-gray-500">
              <X size={20} />
            </button>
          </div>

          <div className="px-4 py-2">
            <button 
              onClick={startNewChat}
              className="w-full flex items-center justify-center gap-2 bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 py-2.5 px-4 rounded-xl transition-colors font-medium shadow-sm"
            >
              <Plus size={18} />
              New Chat
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4">
             <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Recent</div>
             <div className="flex flex-col gap-2">
               {/* Mock History Items */}
               <button className="text-left px-3 py-2 rounded-lg hover:bg-gray-200 text-sm text-gray-600 truncate flex items-center gap-2">
                 <History size={14} />
                 AI Developments 2024
               </button>
               <button className="text-left px-3 py-2 rounded-lg hover:bg-gray-200 text-sm text-gray-600 truncate flex items-center gap-2">
                 <History size={14} />
                 React vs Vue
               </button>
             </div>
          </div>
          
          <div className="p-4 border-t border-gray-200 text-xs text-gray-500 text-center">
            Powered by Gemini 2.5 Flash
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full w-full relative">
        {/* Header (Mobile) */}
        <div className="md:hidden flex items-center justify-between p-4 border-b border-gray-100 bg-white/80 backdrop-blur">
          <button onClick={() => setSidebarOpen(true)} className="text-gray-600">
            <Menu size={24} />
          </button>
          <span className="font-bold text-gray-800">YouChat</span>
          <div className="w-6" /> {/* Spacer */}
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto scroll-smooth">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center p-4">
              <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-6 text-blue-600">
                <Sparkles size={32} />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2 text-center">Where do your questions take you?</h1>
              <p className="text-gray-500 mb-8 text-center max-w-md">
                Experience real-time search powered by AI. Ask anything and get answers with citations.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
                {suggestions.map((s, i) => (
                  <button 
                    key={i}
                    onClick={() => { setInput(s); setTimeout(handleSubmit, 0); }}
                    className="text-left p-4 rounded-xl border border-gray-200 hover:border-blue-400 hover:bg-blue-50 transition-all text-sm text-gray-700"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="pb-32">
              {messages.map((msg) => (
                <ChatMessage key={msg.id} message={msg} />
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-white via-white to-transparent pt-10 pb-6 px-4">
          <div className="max-w-3xl mx-auto relative">
            <div className="relative flex items-end gap-2 bg-white border border-gray-300 shadow-lg rounded-2xl p-2 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 transition-shadow">
              <textarea
                ref={inputRef}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything..."
                rows={1}
                className="w-full resize-none border-0 bg-transparent py-3 px-3 text-gray-900 placeholder:text-gray-400 focus:ring-0 max-h-[150px] outline-none"
                style={{ minHeight: '44px' }}
              />
              <button
                onClick={handleSubmit}
                disabled={isLoading || !input.trim()}
                className={`p-3 rounded-xl flex items-center justify-center transition-all ${
                  input.trim() 
                    ? 'bg-blue-600 text-white hover:bg-blue-700' 
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white/50 border-t-white rounded-full animate-spin" />
                ) : (
                  <Send size={20} />
                )}
              </button>
            </div>
            <div className="text-center mt-2">
              <p className="text-[10px] text-gray-400">
                YouChat can make mistakes. Verify important information.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
