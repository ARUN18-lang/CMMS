import { useState, useEffect, useRef } from 'react';
import { Send, MessageSquare } from 'lucide-react';
import { ChatMessage, ParameterSelection } from '../types/cnc';

interface ChatInterfaceProps {
  selection: ParameterSelection | null;
  apiUrl?: string;
}

export default function ChatInterface({ selection, apiUrl }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // initialize with a helpful assistant prompt
    setMessages([
      {
        id: 'system-1',
        message: 'Ask me about anomalies, trends, or maintenance recommendations.',
        role: 'assistant',
        context: null,
        created_at: new Date().toISOString(),
      },
    ]);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // fetchMessages removed - messages initialized locally

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMessage = input.trim();
    setInput('');
    setLoading(true);

    try {
      // add user message locally
      const userMsg: ChatMessage = {
        id: Date.now().toString(),
        message: userMessage,
        role: 'user',
        context: selection,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMsg]);

      const apiEndpoint = apiUrl || import.meta.env.VITE_CHAT_API_URL || import.meta.env.VITE_CNC_AI_ANALYSIS_URL || `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/cnc-ai-analysis`;
      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage,
          context: selection,
        }),
      });

      const result = await response.json();

      const assistantMsg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        message: result.response || 'Sorry, I could not analyze that right now.',
        role: 'assistant',
        context: selection,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMsg: ChatMessage = {
        id: Date.now().toString(),
        message: 'Error: Unable to connect to AI service. Please try again.',
        role: 'assistant',
        context: null,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="p-4 h-full flex flex-col">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--text-color)', fontSize: '14px' }}>
        <MessageSquare size={20} />
        AI Analysis Chat
      </h2>

      <div className="flex-1 rounded-lg p-4 overflow-y-auto mb-4 max-h-[70vh]" style={{ backgroundColor: 'var(--bg-color)' }}>
        {messages.length === 0 ? (
          <p className="text-gray-500 text-center">No messages yet.</p>
        ) : (
          <div className="flex flex-col gap-4">
            {messages.map((msg) => (
              <div key={msg.id} className={`max-w-[80%] ${msg.role === 'user' ? 'self-end bg-blue-600 text-white rounded-lg px-4 py-2' : 'self-start bg-gray-700 text-gray-100 rounded-lg px-4 py-2'}`}>
                <p className="text-xs font-semibold mb-1">{msg.role === 'user' ? 'You' : 'AI Assistant'}</p>
                <p className="text-sm whitespace-pre-wrap">{msg.message}</p>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Ask about the selected parameter..."
          disabled={loading}
          className="flex-1 bg-transparent border border-gray-600 rounded-lg px-4 py-2 text-sm placeholder:opacity-60 focus:outline-none"
          rows={2}
        />
        <button
          onClick={sendMessage}
          disabled={loading || !input.trim()}
          className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}
