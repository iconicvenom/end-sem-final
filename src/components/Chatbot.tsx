import { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Trash2, Bot, User, Loader2 } from 'lucide-react';
import type { Message } from '../hooks/useChat';
import { cn } from '../lib/utils';

interface ChatbotProps {
  messages: Message[];
  sendMessage: (content: string) => void;
  isTyping: boolean;
  clearChat: () => void;
}

export const Chatbot = ({ messages, sendMessage, isTyping, clearChat }: ChatbotProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;
    sendMessage(input.trim());
    setInput('');
  };

  return (
    <div className="fixed bottom-6 right-6 z-[2000]">
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 bg-cyber-cyan text-deep-navy rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.4)] hover:scale-110 active:scale-95 transition-all duration-300 relative group"
        >
          <MessageSquare className="w-6 h-6" />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-background animate-pulse"></span>
          <div className="absolute right-full mr-4 bg-glass p-2 rounded border border-cyber-cyan/30 text-[10px] font-orbitron whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
            MISSION ASSISTANT ONLINE
          </div>
        </button>
      )}

      {isOpen && (
        <div className="w-[350px] md:w-[400px] h-[500px] glass-card flex flex-col shadow-2xl animate-in slide-in-from-bottom-4 duration-300 border-cyber-cyan/40">
          {/* Header */}
          <div className="p-4 border-b border-white/10 flex items-center justify-between bg-cyber-cyan/5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-cyber-cyan/20 flex items-center justify-center">
                <Bot className="w-5 h-5 text-cyber-cyan" />
              </div>
              <div>
                <h3 className="text-sm font-orbitron text-cyber-cyan">COSMO AI</h3>
                <p className="text-[9px] text-gray-500 tracking-widest uppercase">Mission Assistant</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={clearChat}
                className="p-1.5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-red-400 transition-colors"
                title="Clear History"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1.5 hover:bg-white/10 rounded-lg text-gray-400 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div 
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar"
          >
            {messages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-500">
                <Bot className="w-12 h-12 mb-4 opacity-20" />
                <p className="text-xs font-orbitron">COSMO MISSION ASSISTANT IS READY.</p>
                <p className="text-[10px] mt-2 leading-relaxed opacity-60">Ask about current ISS location, crew members, or recent orbital intelligence.</p>
              </div>
            )}
            
            {messages.filter(m => m.role !== 'system').map((msg, i) => (
              <div 
                key={i} 
                className={cn(
                  "flex items-start gap-2 max-w-[85%]",
                  msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
                )}
              >
                <div className={cn(
                  "w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-1",
                  msg.role === 'user' ? "bg-cyber-blue/20" : "bg-cyber-cyan/20"
                )}>
                  {msg.role === 'user' ? <User className="w-3 h-3 text-cyber-blue" /> : <Bot className="w-3 h-3 text-cyber-cyan" />}
                </div>
                <div className={cn(
                  "p-3 rounded-2xl text-xs leading-relaxed",
                  msg.role === 'user' 
                    ? "bg-cyber-blue/10 border border-cyber-blue/20 text-blue-100 rounded-tr-none" 
                    : "bg-white/5 border border-white/10 text-gray-300 rounded-tl-none"
                )}>
                  {msg.content}
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex items-start gap-2 max-w-[85%]">
                <div className="w-6 h-6 rounded-full bg-cyber-cyan/20 flex items-center justify-center mt-1">
                  <Bot className="w-3 h-3 text-cyber-cyan" />
                </div>
                <div className="p-3 bg-white/5 border border-white/10 rounded-2xl rounded-tl-none flex gap-1">
                  <div className="w-1.5 h-1.5 bg-cyber-cyan rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-cyber-cyan rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-1.5 h-1.5 bg-cyber-cyan rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
              </div>
            )}
          </div>

          {/* Input */}
          <form onSubmit={handleSubmit} className="p-4 border-t border-white/10">
            <div className="relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Message COSMO..."
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-4 pr-12 py-3 text-xs focus:outline-none focus:border-cyber-cyan/50 transition-colors"
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-cyber-cyan hover:bg-cyber-cyan/10 rounded-lg disabled:opacity-30 disabled:hover:bg-transparent transition-all"
              >
                {isTyping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
