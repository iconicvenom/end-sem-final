import { useState, useEffect } from 'react';
import type { ISSPosition, Astronaut } from './useISSData';
import type { NewsArticle } from './useNewsData';

const HF_TOKEN = import.meta.env.VITE_HF_TOKEN as string | undefined;

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

type ChatCompletionRequest = {
  model: string;
  messages: Array<{
    role: 'user' | 'assistant' | 'system';
    content: string;
  }>;
};

type ChatCompletionResponse = {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
};

export const useChat = (issData: { currentPos?: ISSPosition, people: Astronaut[] }, newsArticles: NewsArticle[]) => {
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem('cosmo_chat_history');
    if (!saved) return [];
    try {
      return JSON.parse(saved) as Message[];
    } catch (e) {
      console.error('Failed to parse chat history', e);
      return [];
    }
  });
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('cosmo_chat_history', JSON.stringify(messages.slice(-30)));
    }
  }, [messages]);

  const query = async (data: ChatCompletionRequest): Promise<ChatCompletionResponse> => {
    if (!HF_TOKEN) {
      throw new Error('Missing VITE_HF_TOKEN. Create cosmo-dashboard/.env and restart `npm run dev`.');
    }
    const response = await fetch(
      "https://router.huggingface.co/v1/chat/completions",
      {
        headers: {
          Authorization: `Bearer ${HF_TOKEN}`,
          "Content-Type": "application/json",
        },
        method: "POST",
        body: JSON.stringify(data),
      }
    );
    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(`HF Router error ${response.status}: ${errorText || response.statusText}`);
    }
    return (await response.json()) as ChatCompletionResponse;
  };

  const sendMessage = async (content: string) => {
    const userMsg: Message = { role: 'user', content, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    try {
      const systemPrompt = `
        You are COSMO AI, a mission assistant for the International Space Station dashboard.
        Answer questions ONLY based on the dashboard data provided. 
        If information is not available in the context, say "I am sorry, but I only have access to current mission telemetry and the latest news feed. I cannot answer that."
        Do not use external knowledge.

        Current ISS Telemetry:
        - Latitude: ${issData.currentPos?.latitude.toFixed(4) || 'Unknown'}
        - Longitude: ${issData.currentPos?.longitude.toFixed(4) || 'Unknown'}
        - Speed: ${issData.currentPos?.speed.toFixed(2) || 'Unknown'} km/h
        - People in Space: ${issData.people.length} astronauts (${issData.people.map(p => p.name).join(', ')})

        Latest News Articles:
        ${newsArticles.slice(0, 5).map((a, i) => `${i+1}. ${a.title} (Source: ${a.source})`).join('\n')}
      `;

      const response = await query({
        messages: [
          { role: "system", content: systemPrompt },
          ...messages.slice(-10).map(m => ({ role: m.role, content: m.content })),
          { role: "user", content: content }
        ],
        model: "mistralai/Mistral-7B-Instruct-v0.2:featherless-ai",
      });

      if (response.choices && response.choices[0] && response.choices[0].message?.content) {
        const assistantMsg: Message = {
          role: 'assistant',
          content: response.choices[0].message.content.trim(),
          timestamp: Date.now()
        };
        setMessages(prev => [...prev, assistantMsg]);
      } else {
        throw new Error('Invalid response from AI model');
      }
    } catch (err) {
      console.error('Chat error:', err);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'System error: Unable to reach COSMO mission control via HF Router.',
        timestamp: Date.now()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    localStorage.removeItem('cosmo_chat_history');
  };

  return { messages, sendMessage, isTyping, clearChat };
};
