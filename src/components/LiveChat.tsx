"use client";

import { useState, useEffect, useRef } from 'react';
import { useNavigation } from './NavigationProvider';

interface ChatMessage {
  id: string;
  sender: 'user' | 'support' | 'bot';
  message: string;
  timestamp: string;
  status?: 'sent' | 'delivered' | 'read';
}

interface SupportAgent {
  id: string;
  name: string;
  avatar: string;
  status: 'online' | 'busy' | 'offline';
  specialties: string[];
  responseTime: string;
}

const supportAgents: SupportAgent[] = [
  {
    id: '1',
    name: 'Sarah Chen',
    avatar: '👩‍💼',
    status: 'online',
    specialties: ['Trading', 'Technical Analysis'],
    responseTime: '< 1 min'
  },
  {
    id: '2',
    name: 'Mike Johnson',
    avatar: '👨‍💻',
    status: 'online',
    specialties: ['Account Issues', 'Security'],
    responseTime: '< 2 min'
  },
  {
    id: '3',
    name: 'Lisa Wong',
    avatar: '👩‍🎓',
    status: 'busy',
    specialties: ['DeFi', 'Lending'],
    responseTime: '< 5 min'
  }
];

const quickActions = [
  { id: '1', title: 'Account Verification', category: 'account' },
  { id: '2', title: 'Trading Issues', category: 'trading' },
  { id: '3', title: 'Deposit Problems', category: 'deposit' },
  { id: '4', title: 'Withdrawal Delays', category: 'withdrawal' },
  { id: '5', title: 'Security Concerns', category: 'security' },
  { id: '6', title: 'API Documentation', category: 'technical' }
];

const botResponses: Record<string, string> = {
  'hello': 'Hello! Welcome to Token Trade support. How can I help you today?',
  'help': 'I can help you with account issues, trading questions, deposits, withdrawals, and more. What do you need assistance with?',
  'account': 'For account-related issues, I can help with verification, password resets, and account settings. What specific issue are you facing?',
  'trading': 'I can assist with trading questions, order issues, and market analysis. What trading issue can I help you with?',
  'deposit': 'For deposit issues, please check if you used the correct wallet address and network. Deposits typically take 10-30 minutes to process.',
  'withdrawal': 'Withdrawal processing times vary by currency. Crypto withdrawals take 10-60 minutes, while fiat withdrawals take 1-3 business days.',
  'fees': 'Our trading fees start at 0.1% for makers and 0.2% for takers. VIP users get reduced fees based on trading volume.',
  'verification': 'Account verification typically takes 1-3 business days. Please ensure all documents are clear and valid.',
  'default': 'I understand your concern. Let me connect you with a human agent who can better assist you.'
};

export default function LiveChat() {
  const { setCurrentPage, isLoggedIn, user } = useNavigation();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'bot',
      message: 'Hello! Welcome to Token Trade support. How can I help you today?',
      timestamp: new Date().toISOString(),
      status: 'delivered'
    }
  ]);
  const [newMessage, setNewMessage] = useState('');
  const [isConnectedToAgent, setIsConnectedToAgent] = useState(false);
  const [currentAgent, setCurrentAgent] = useState<SupportAgent | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'faq' | 'agents'>('chat');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateBotResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();

    for (const [keyword, response] of Object.entries(botResponses)) {
      if (lowerMessage.includes(keyword)) {
        return response;
      }
    }

    return botResponses.default;
  };

  const sendMessage = () => {
    if (!newMessage.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      message: newMessage,
      timestamp: new Date().toISOString(),
      status: 'sent'
    };

    setMessages(prev => [...prev, userMessage]);
    setNewMessage('');
    setIsTyping(true);

    // Simulate bot/agent response
    setTimeout(() => {
      const responseMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: isConnectedToAgent ? 'support' : 'bot',
        message: isConnectedToAgent
          ? `Thanks for reaching out! I'm ${currentAgent?.name || 'here'} and I'll help you with that right away.`
          : generateBotResponse(newMessage),
        timestamp: new Date().toISOString(),
        status: 'delivered'
      };

      setMessages(prev => [...prev, responseMessage]);
      setIsTyping(false);
    }, 1500 + Math.random() * 1000);
  };

  const connectToAgent = (agent: SupportAgent) => {
    setCurrentAgent(agent);
    setIsConnectedToAgent(true);

    const agentMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'support',
      message: `Hi ${user?.name || 'there'}! I'm ${agent.name} from Token Trade support. I specialize in ${agent.specialties.join(' and ')}. How can I assist you today?`,
      timestamp: new Date().toISOString(),
      status: 'delivered'
    };

    setMessages(prev => [...prev, agentMessage]);
    setActiveTab('chat');
  };

  const handleQuickAction = (action: typeof quickActions[0]) => {
    const actionMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      message: `I need help with: ${action.title}`,
      timestamp: new Date().toISOString(),
      status: 'sent'
    };

    setMessages(prev => [...prev, actionMessage]);

    // Auto-connect to appropriate agent based on category
    const appropriateAgent = supportAgents.find(agent =>
      agent.specialties.some(specialty =>
        specialty.toLowerCase().includes(action.category) ||
        action.category.includes(specialty.toLowerCase())
      )
    ) || supportAgents[0];

    setTimeout(() => connectToAgent(appropriateAgent), 1000);
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const faqItems = [
    {
      question: 'How long do deposits take?',
      answer: 'Crypto deposits typically take 10-30 minutes after network confirmation. Bank transfers take 1-3 business days.'
    },
    {
      question: 'What are the trading fees?',
      answer: 'Trading fees start at 0.1% for makers and 0.2% for takers. Higher trading volumes unlock lower fee tiers.'
    },
    {
      question: 'How do I verify my account?',
      answer: 'Go to Settings > Verification and upload a government ID and proof of address. Verification takes 1-3 business days.'
    },
    {
      question: 'Are my funds safe?',
      answer: 'Yes, we use industry-standard security including cold storage, 2FA, and insurance coverage for digital assets.'
    },
    {
      question: 'How do I enable 2FA?',
      answer: 'Go to Settings > Security > Two-Factor Authentication and follow the setup instructions using Google Authenticator or similar apps.'
    }
  ];

  return (
    <main className="flex-1 bg-gray-50 dark:bg-gray-900 flex flex-col">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => setCurrentPage('home')}
            className="w-8 h-8 flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
          >
            ←
          </button>
          <h1 className="text-lg font-bold text-gray-800 dark:text-gray-100">Live Chat Support</h1>
          {isConnectedToAgent && currentAgent && (
            <div className="ml-auto flex items-center gap-2">
              <span className="text-xl">{currentAgent.avatar}</span>
              <div className="text-sm">
                <p className="font-medium text-gray-800 dark:text-gray-100">{currentAgent.name}</p>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-green-600 text-xs">Online</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
              activeTab === 'chat'
                ? 'bg-blue-500 text-white'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            Chat
          </button>
          <button
            onClick={() => setActiveTab('faq')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
              activeTab === 'faq'
                ? 'bg-blue-500 text-white'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            FAQ
          </button>
          <button
            onClick={() => setActiveTab('agents')}
            className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
              activeTab === 'agents'
                ? 'bg-blue-500 text-white'
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            Agents
          </button>
        </div>
      </div>

      {activeTab === 'chat' && (
        <>
          {/* Quick Actions */}
          {!isConnectedToAgent && (
            <div className="p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Quick Help Topics
              </p>
              <div className="grid grid-cols-2 gap-2">
                {quickActions.map((action) => (
                  <button
                    key={action.id}
                    onClick={() => handleQuickAction(action)}
                    className="p-2 text-xs bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/40 transition-all"
                  >
                    {action.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    message.sender === 'user'
                      ? 'bg-blue-500 text-white'
                      : message.sender === 'support'
                      ? 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-100'
                  }`}
                >
                  <p className="text-sm">{message.message}</p>
                  <p className={`text-xs mt-1 ${
                    message.sender === 'user' ? 'text-blue-100' : 'text-gray-500'
                  }`}>
                    {formatTime(message.timestamp)}
                  </p>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-gray-200 dark:bg-gray-700 px-4 py-2 rounded-lg">
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Type your message..."
                className="flex-1 p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100"
              />
              <button
                onClick={sendMessage}
                disabled={!newMessage.trim()}
                className="px-4 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white rounded-lg font-medium transition-all"
              >
                Send
              </button>
            </div>
          </div>
        </>
      )}

      {activeTab === 'faq' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">
            Frequently Asked Questions
          </h3>
          {faqItems.map((item, index) => (
            <div
              key={index}
              className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
            >
              <h4 className="font-medium text-gray-800 dark:text-gray-100 mb-2">
                {item.question}
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {item.answer}
              </p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'agents' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 mb-4">
            Support Agents
          </h3>
          {supportAgents.map((agent) => (
            <div
              key={agent.id}
              className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{agent.avatar}</span>
                  <div>
                    <p className="font-medium text-gray-800 dark:text-gray-100">
                      {agent.name}
                    </p>
                    <div className="flex items-center gap-1">
                      <div className={`w-2 h-2 rounded-full ${
                        agent.status === 'online' ? 'bg-green-500' :
                        agent.status === 'busy' ? 'bg-yellow-500' : 'bg-gray-500'
                      }`}></div>
                      <span className={`text-xs ${
                        agent.status === 'online' ? 'text-green-600' :
                        agent.status === 'busy' ? 'text-yellow-600' : 'text-gray-500'
                      }`}>
                        {agent.status}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">Response time</p>
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-100">
                    {agent.responseTime}
                  </p>
                </div>
              </div>

              <div className="mb-3">
                <p className="text-xs text-gray-500 mb-1">Specialties</p>
                <div className="flex flex-wrap gap-1">
                  {agent.specialties.map((specialty, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300 text-xs rounded"
                    >
                      {specialty}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() => connectToAgent(agent)}
                disabled={agent.status === 'offline'}
                className="w-full py-2 px-4 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white rounded-lg font-medium transition-all"
              >
                {agent.status === 'offline' ? 'Offline' : 'Chat with ' + agent.name}
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
