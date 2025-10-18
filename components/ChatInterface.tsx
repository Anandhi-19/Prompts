import React, { useState, useRef, useEffect } from 'react';
import type { Message, ChatSession, Attachment } from '../types';
import { Role, Level } from '../types';
import { generatePrompt } from '../services/geminiService';
import GeneratedPrompt from './GeneratedPrompt';
import { AspvionLogo, SendIcon, ImageIcon, AttachmentIcon, MicrophoneIcon, XCircleIcon } from './Icons';
import { fileToAttachment } from '../utils/fileUtils';

interface ChatInterfaceProps {
  activeChat: ChatSession | null;
  onNewMessage: (chatId: string, message: Message) => void;
  onUpdateMessage: (chatId: string, messageId: string, updates: Partial<Message>) => void;
  promptCount: number;
  level: Level;
  onLevelChange: (level: Level) => void;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ activeChat, onNewMessage, onUpdateMessage, promptCount, level, onLevelChange }) => {
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [attachments, setAttachments] = useState<Attachment[]>([]);
    const [isRecording, setIsRecording] = useState(false);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const audioChunksRef = useRef<Blob[]>([]);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const imageInputRef = useRef<HTMLInputElement>(null);

    const limits = {
      [Level.Beginner]: 100,
      [Level.Pro]: 100,
      [Level.Advanced]: 50,
      [Level.Plus]: 50,
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }

    useEffect(() => {
        scrollToBottom();
    }, [activeChat?.messages, attachments]);
    
    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (!files) return;

        try {
            const newAttachments = await Promise.all(
                Array.from(files).map(file => fileToAttachment(file))
            );
            setAttachments(prev => [...prev, ...newAttachments]);
        } catch (error) {
            console.error("Error processing files:", error);
        }
        event.target.value = '';
    };

    const removeAttachment = (index: number) => {
        setAttachments(prev => prev.filter((_, i) => i !== index));
    };

    const handleToggleRecording = async () => {
        if (isRecording) {
            mediaRecorderRef.current?.stop();
            setIsRecording(false);
        } else {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                const mediaRecorder = new MediaRecorder(stream);
                mediaRecorderRef.current = mediaRecorder;
                audioChunksRef.current = [];
                mediaRecorder.ondataavailable = (event) => {
                    audioChunksRef.current.push(event.data);
                };
                mediaRecorder.onstop = async () => {
                    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                    const audioFile = new File([audioBlob], `voice-recording-${Date.now()}.webm`, { type: 'audio/webm' });
                    const audioAttachment = await fileToAttachment(audioFile);
                    setAttachments(prev => [...prev, audioAttachment]);
                    stream.getTracks().forEach(track => track.stop());
                };
                mediaRecorder.start();
                setIsRecording(true);
            } catch (err) {
                console.error("Error accessing microphone:", err);
            }
        }
    };
    
    const handleSend = async () => {
        if ((!input.trim() && attachments.length === 0) || !activeChat || isLoading) return;

        const userMessage: Message = {
            id: Date.now().toString(),
            role: Role.User,
            content: input,
            attachments: attachments,
        };
        onNewMessage(activeChat.id, userMessage);
        setInput('');
        setAttachments([]);
        setIsLoading(true);

        try {
            const aiResponseContent = await generatePrompt(input, level, attachments);

            const aiMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: Role.AI,
                content: aiResponseContent,
                level: level,
            };
            onNewMessage(activeChat.id, aiMessage);
        } catch (error) {
            console.error("Failed to get AI response:", error);
             const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                role: Role.AI,
                content: {
                    prompt: "Sorry, something went wrong. Please try again.",
                    suggestions: []
                },
                level: level,
            };
            onNewMessage(activeChat.id, errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    if (!activeChat) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <AspvionLogo className="h-20 w-auto text-white mb-6" />
                <h1 className="text-4xl font-bold text-white">Aspvion AI</h1>
                <p className="text-lg text-gray-400 mt-2">Select a chat or start a new one to begin crafting your AI prompts.</p>
            </div>
        );
    }

    return (
        <div className="flex-1 flex flex-col bg-black/20 h-full">
            <header className="bg-black/30 p-6 border-b border-white/10">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h1 className="text-2xl font-bold text-white">Craft Your Prompts</h1>
                  <p className="text-gray-400">Generate AI prompts to bring your ideas to life</p>
                </div>
                <div className="text-sm text-gray-400 bg-white/5 px-3 py-1.5 rounded-md">
                  <span>{promptCount}/{limits[level]} prompts/hr</span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                 {Object.values(Level).map(lvl => (
                    <button 
                        key={lvl}
                        onClick={() => onLevelChange(lvl)}
                        className={`px-4 py-1.5 text-sm rounded-md transition-all ${level === lvl ? 'bg-gradient-to-r from-teal-500 to-green-600 text-white font-semibold shadow-lg' : 'bg-white/10 hover:bg-white/20 text-gray-300'}`}
                    >
                        {lvl === Level.Plus ? 'Plus⁺' : lvl}
                    </button>
                 ))}
              </div>
            </header>
            
            <main className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                {activeChat.messages.map((message) => (
                    <div key={message.id} className={`flex items-start gap-4 ${message.role === Role.User ? 'justify-end' : 'justify-start'}`}>
                        {message.role === Role.AI && (
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-500 to-green-500 flex items-center justify-center flex-shrink-0">
                                <AspvionLogo className="h-6 w-6" />
                            </div>
                        )}
                        <div className={`w-full ${message.role === Role.User ? 'max-w-2xl flex flex-col items-end' : ''}`}>
                            {message.role === Role.User ? (
                                <>
                                    {message.content && (
                                        <div className="bg-indigo-500 text-white p-4 rounded-lg">
                                            <p>{message.content as string}</p>
                                        </div>
                                    )}
                                    {message.attachments && message.attachments.length > 0 && (
                                        <div className={`mt-2 flex flex-wrap gap-2 ${message.content ? 'justify-end' : ''}`}>
                                            {message.attachments.map((att, index) => (
                                                <div key={index} className="w-48 bg-black/30 rounded-lg p-1">
                                                    {att.type.startsWith('image/') ? (
                                                        <img src={att.dataUrl} alt={att.name} className="w-full h-auto object-cover rounded"/>
                                                    ) : att.type.startsWith('audio/') ? (
                                                        <audio controls src={att.dataUrl} className="w-full"></audio>
                                                    ) : (
                                                        <div className="w-full h-24 flex flex-col items-center justify-center text-center text-xs p-2 break-all">
                                                            <AttachmentIcon className="w-8 h-8 mb-1" />
                                                            <span>{att.name}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </>
                            ) : (
                                <GeneratedPrompt 
                                  message={message} 
                                  onUpdateMessage={(messageId, updates) => onUpdateMessage(activeChat.id, messageId, updates)}
                                />
                            )}
                        </div>
                    </div>
                ))}
                 {isLoading && (
                    <div className="flex items-start gap-4 justify-start">
                         <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-500 to-green-500 flex items-center justify-center flex-shrink-0">
                            <AspvionLogo className="h-6 w-6" />
                        </div>
                        <div className="bg-black/30 backdrop-blur-lg border border-white/10 rounded-lg p-6 w-full max-w-2xl">
                           <div className="flex items-center space-x-2">
                               <div className="w-2 h-2 bg-gray-300 rounded-full animate-pulse"></div>
                               <div className="w-2 h-2 bg-gray-300 rounded-full animate-pulse [animation-delay:0.2s]"></div>
                               <div className="w-2 h-2 bg-gray-300 rounded-full animate-pulse [animation-delay:0.4s]"></div>
                           </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </main>

            <footer className="p-4 bg-transparent border-t border-white/10">
                <div className="max-w-3xl mx-auto">
                    {attachments.length > 0 && (
                        <div className="mb-2 p-2 bg-black/20 border border-white/10 rounded-lg flex flex-wrap gap-3">
                            {attachments.map((att, index) => (
                                <div key={index} className="relative w-24 h-24 bg-black/30 rounded-lg p-1">
                                    {att.type.startsWith('image/') ? (
                                        <img src={att.dataUrl} alt={att.name} className="w-full h-full object-cover rounded"/>
                                    ) : att.type.startsWith('audio/') ? (
                                        <div className="w-full h-full flex flex-col items-center justify-center text-center text-xs p-1 break-all text-green-400">
                                            <MicrophoneIcon className="w-8 h-8 mb-1" />
                                            <span>Voice</span>
                                        </div>
                                    ) : (
                                         <div className="w-full h-full flex flex-col items-center justify-center text-center text-xs p-1 break-all">
                                            <AttachmentIcon className="w-6 h-6 mb-1" />
                                            <span className="truncate">{att.name}</span>
                                        </div>
                                    )}
                                    <button 
                                        onClick={() => removeAttachment(index)} 
                                        className="absolute -top-1 -right-1 bg-gray-800 text-white rounded-full p-0.5 hover:bg-red-500 transition-colors"
                                        aria-label="Remove attachment"
                                    >
                                        <XCircleIcon className="w-5 h-5"/>
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                    <div className="bg-gray-800/50 border border-white/10 rounded-xl p-2 flex items-end">
                        <div className="flex items-center space-x-1 p-2">
                             <input type="file" ref={imageInputRef} className="hidden" accept="image/*" multiple onChange={handleFileChange} />
                             <button onClick={() => imageInputRef.current?.click()} className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors">
                                <ImageIcon className="h-6 w-6" />
                             </button>
                             <input type="file" ref={fileInputRef} className="hidden" accept="video/*,application/pdf" multiple onChange={handleFileChange} />
                             <button onClick={() => fileInputRef.current?.click()} className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors">
                                <AttachmentIcon className="h-6 w-6" />
                             </button>
                             <button onClick={handleToggleRecording} className={`p-2 rounded-full transition-colors ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}>
                                <MicrophoneIcon className="h-6 w-6" />
                             </button>
                        </div>
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSend();
                                }
                            }}
                            placeholder="Describe the prompt you want to create..."
                            className="w-full bg-transparent text-white placeholder-gray-400 focus:outline-none resize-none border-none p-2 flex-1"
                            rows={1}
                        />
                        <button onClick={handleSend} disabled={isLoading || (!input.trim() && attachments.length === 0)} className="p-3 rounded-lg bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 disabled:cursor-not-allowed transition-colors self-end mb-1 mr-1">
                            <SendIcon className="h-5 w-5 text-white" />
                        </button>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default ChatInterface;