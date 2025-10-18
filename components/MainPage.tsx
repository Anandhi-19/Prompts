import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import ChatInterface from './ChatInterface';
import type { ChatSession, Message } from '../types';
import { Role, Level } from '../types';

interface MainPageProps {
  onLogout: () => void;
}

const MainPage: React.FC<MainPageProps> = ({ onLogout }) => {
  const [chatHistory, setChatHistory] = useState<ChatSession[]>(() => {
    try {
      const savedChats = localStorage.getItem('aspvion_chat_history');
      const parsedChats = savedChats ? JSON.parse(savedChats) : [];
      if (Array.isArray(parsedChats) && parsedChats.length > 0) {
        return parsedChats;
      }
    } catch (e) {
      console.error("Failed to load chat history:", e);
    }
    // If loading fails or history is empty, create a default session.
    return [{ id: `chat_${Date.now()}`, title: 'New Prompt Session', messages: [] }];
  });

  const [activeChatId, setActiveChatId] = useState<string>('');
  
  const [promptCount, setPromptCount] = useState<number>(() => {
    try {
        const savedCount = localStorage.getItem('aspvion_prompt_count');
        return savedCount ? parseInt(savedCount, 10) : 0;
    } catch (e) {
        return 0;
    }
  });
  
  const [level, setLevel] = useState<Level>(() => {
    try {
        const savedLevel = localStorage.getItem('aspvion_level');
        return savedLevel ? (savedLevel as Level) : Level.Beginner;
    } catch (e) {
        return Level.Beginner;
    }
  });

  // Effect to synchronize chat history with localStorage
  useEffect(() => {
    localStorage.setItem('aspvion_chat_history', JSON.stringify(chatHistory));
  }, [chatHistory]);

  useEffect(() => {
    localStorage.setItem('aspvion_prompt_count', promptCount.toString());
  }, [promptCount]);

  useEffect(() => {
    localStorage.setItem('aspvion_level', level);
  }, [level]);

  // Master effect to manage chat state integrity, especially on initial load.
  useEffect(() => {
    const activeChatExists = chatHistory.some(chat => chat.id === activeChatId);

    if (!activeChatExists && chatHistory.length > 0) {
      setActiveChatId(chatHistory[0].id);
    }
  }, [chatHistory, activeChatId]);

  const handleNewChat = () => {
    const newChat: ChatSession = {
      id: `chat_${Date.now()}`,
      title: 'New Prompt Session',
      messages: [],
    };
    setChatHistory(prev => [newChat, ...prev]);
    setActiveChatId(newChat.id);
  };
  
  const handleDeleteChat = (chatId: string) => {
    setChatHistory(prevHistory => {
        const updatedHistory = prevHistory.filter(chat => chat.id !== chatId);

        // Case 1: The history is now empty.
        if (updatedHistory.length === 0) {
            const newChat: ChatSession = {
                id: `chat_${Date.now()}`,
                title: 'New Prompt Session',
                messages: [],
            };
            // Set the new chat as active immediately.
            setActiveChatId(newChat.id);
            return [newChat];
        }

        // Case 2: The history is not empty. Check if the active chat was deleted.
        if (activeChatId === chatId) {
            // If it was, set the first chat in the new list as active.
            setActiveChatId(updatedHistory[0].id);
        }
        
        // If the deleted chat was not the active one, activeChatId remains valid.
        return updatedHistory;
    });
  };

  const handleUpdateMessage = (chatId: string, messageId: string, updates: Partial<Message>) => {
    setChatHistory(prevHistory => 
        prevHistory.map(chat => {
            if (chat.id === chatId) {
                return {
                    ...chat,
                    messages: chat.messages.map(msg => 
                        msg.id === messageId ? { ...msg, ...updates } : msg
                    )
                };
            }
            return chat;
        })
    );
  };

  const handleSelectChat = (id: string) => {
    setActiveChatId(id);
  };

  const handleNewMessage = (chatId: string, message: Message) => {
    if (message.role === Role.User) {
        setPromptCount(prev => prev + 1);
    }
    setChatHistory(prevHistory => {
        const newHistory = prevHistory.map(chat => {
            if (chat.id === chatId) {
                const isFirstUserMessage = chat.messages.filter(m => m.role === Role.User).length === 0 && message.role === Role.User;
                const newTitle = isFirstUserMessage && typeof message.content === 'string' 
                    ? message.content.substring(0, 30) + (message.content.length > 30 ? '...' : '') 
                    : chat.title;

                return { ...chat, title: newTitle, messages: [...chat.messages, message] };
            }
            return chat;
        });
        const updatedChatIndex = newHistory.findIndex(chat => chat.id === chatId);
        if (updatedChatIndex > 0) {
            const [updatedChat] = newHistory.splice(updatedChatIndex, 1);
            newHistory.unshift(updatedChat);
        }
        return newHistory;
    });
  };

  const activeChat = chatHistory.find(chat => chat.id === activeChatId) || null;

  return (
    <div className="flex h-screen w-full bg-gradient-to-br from-gray-900 via-black to-gray-800 text-white font-sans">
      <Sidebar
        chatHistory={chatHistory}
        activeChatId={activeChatId}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onLogout={onLogout}
        onDeleteChat={handleDeleteChat}
      />
      <main className="flex-1 flex flex-col">
        <ChatInterface 
          activeChat={activeChat}
          onNewMessage={handleNewMessage}
          onUpdateMessage={handleUpdateMessage}
          promptCount={promptCount}
          level={level}
          onLevelChange={setLevel}
        />
      </main>
    </div>
  );
};

export default MainPage;