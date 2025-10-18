import React from 'react';
import type { ChatSession } from '../types';
import { AspvionLogo, BackArrowIcon, ChatBubbleIcon, LogoutIcon, PlusIcon, TrashIcon } from './Icons';

interface SidebarProps {
  chatHistory: ChatSession[];
  activeChatId: string;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onLogout: () => void;
  onDeleteChat: (id: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ chatHistory, activeChatId, onSelectChat, onNewChat, onLogout, onDeleteChat }) => {
  
  const handleDelete = (e: React.MouseEvent, chatId: string) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this chat? This action cannot be undone.')) {
        onDeleteChat(chatId);
    }
  };
  
  return (
    <aside className="w-72 bg-black/30 backdrop-blur-lg border-r border-white/10 flex flex-col p-4">
      <div className="p-2 mb-4">
        <AspvionLogo className="h-10 w-auto text-white" />
      </div>

      <div className="flex items-center justify-between mb-4">
         <button className="flex items-center text-gray-400 hover:text-white transition-colors p-2 rounded-md">
            <BackArrowIcon className="h-5 w-5 mr-2" />
            <span>Chat History</span>
        </button>
      </div>
      
      <button onClick={onNewChat} className="w-full text-left bg-white/5 hover:bg-white/10 p-3 rounded-lg flex items-center mb-4 transition-colors">
        <PlusIcon className="h-5 w-5 mr-3" /> New Chat
      </button>

      <nav className="flex-1 overflow-y-auto pr-1">
        <ul>
          {chatHistory.map(chat => (
            <li key={chat.id} className="mb-2 group">
              <div
                onClick={() => onSelectChat(chat.id)}
                className={`flex items-center p-3 rounded-lg transition-colors w-full cursor-pointer ${
                  activeChatId === chat.id
                    ? 'bg-gradient-to-r from-teal-500/50 to-green-500/50 text-white'
                    : 'text-gray-300 hover:bg-white/10'
                }`}
              >
                <ChatBubbleIcon className="h-5 w-5 mr-3 flex-shrink-0" />
                <span className="truncate flex-grow">{chat.title}</span>
                <button onClick={(e) => handleDelete(e, chat.id)} className="ml-2 p-1 text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100">
                    <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto">
        <button onClick={onLogout} className="flex items-center w-full p-3 rounded-lg text-gray-400 hover:bg-red-500/20 hover:text-red-300 transition-colors">
          <LogoutIcon className="h-5 w-5 mr-3" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;