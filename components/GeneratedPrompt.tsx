import React, { useState, useEffect } from 'react';
import type { Message, AIMessageContent } from '../types';
import { Level } from '../types';
import { CheckIcon, ClipboardIcon, EditIcon, SaveIcon, ThumbsDownIcon, ThumbsUpIcon } from './Icons';

interface GeneratedPromptProps {
  message: Message;
  onUpdateMessage: (messageId: string, updates: Partial<Message>) => void;
}

const LevelBadge: React.FC<{ level?: Level }> = ({ level }) => {
    if (!level) return null;
    let colorClasses = '';
    switch (level) {
        case Level.Beginner: colorClasses = 'bg-green-500/20 text-green-300 border-green-400/50'; break;
        case Level.Pro: colorClasses = 'bg-blue-500/20 text-blue-300 border-blue-400/50'; break;
        case Level.Advanced: colorClasses = 'bg-purple-500/20 text-purple-300 border-purple-400/50'; break;
        case Level.Plus: colorClasses = 'bg-yellow-500/20 text-yellow-300 border-yellow-400/50'; break;
    }
    return (
        <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${colorClasses}`}>
            {level}
        </span>
    );
};

const GeneratedPrompt: React.FC<GeneratedPromptProps> = ({ message, onUpdateMessage }) => {
    const [copied, setCopied] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editedContent, setEditedContent] = useState<AIMessageContent>(message.content as AIMessageContent);

    useEffect(() => {
        setIsEditing(false);
        setEditedContent(message.content as AIMessageContent);
    }, [message]);
    
    const content = message.content as AIMessageContent;

    const handleCopy = () => {
        navigator.clipboard.writeText(content.prompt);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };
    
    const handleFeedback = (feedback: 'liked' | 'disliked') => {
        const newFeedback = message.feedback === feedback ? null : feedback;
        onUpdateMessage(message.id, { feedback: newFeedback });
    };

    const handleEdit = () => {
        setIsEditing(true);
    };

    const handleCancel = () => {
        setIsEditing(false);
        setEditedContent(content); // Reset changes
    };

    const handleSave = () => {
        onUpdateMessage(message.id, { content: editedContent });
        setIsEditing(false);
    };
    
    const isCode = message.level === Level.Pro || message.level === Level.Advanced;

    return (
        <div className="bg-black/30 backdrop-blur-lg border border-white/10 rounded-lg p-6 w-full max-w-4xl">
            <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-semibold text-white">Generated Prompt</h3>
                <LevelBadge level={message.level} />
            </div>

            {isEditing ? (
                <textarea
                    value={editedContent.prompt}
                    onChange={(e) => setEditedContent(prev => ({ ...prev, prompt: e.target.value }))}
                    className="w-full bg-black/50 p-4 rounded-md text-sm text-gray-300 border border-white/20 focus:outline-none focus:ring-1 focus:ring-teal-500 resize-y"
                    rows={isCode ? 10 : 5}
                />
            ) : isCode ? (
                <pre className="bg-black/50 p-4 rounded-md text-sm text-gray-300 overflow-x-auto custom-scrollbar">
                    <code>{content.prompt}</code>
                </pre>
            ) : (
                <p className="text-gray-300 bg-black/30 p-4 rounded-md whitespace-pre-wrap">{content.prompt}</p>
            )}


            <div className="mt-6">
                <h4 className="font-semibold text-gray-200 mb-2">AI Suggestions & Explanation</h4>
                <ul className="list-disc list-inside text-gray-400 space-y-1 text-sm">
                    {content.suggestions.map((suggestion, index) => (
                        <li key={index}>{suggestion}</li>
                    ))}
                </ul>
            </div>
            
            <div className="flex items-center space-x-2 mt-6 border-t border-white/10 pt-4">
                {isEditing ? (
                    <>
                        <button onClick={handleSave} className="flex items-center bg-green-500/20 hover:bg-green-500/30 text-green-300 px-4 py-2 rounded-lg text-sm transition-colors">
                            <SaveIcon className="h-4 w-4 mr-2" />
                            Save
                        </button>
                        <button onClick={handleCancel} className="flex items-center bg-white/10 hover:bg-white/20 text-gray-300 px-4 py-2 rounded-lg text-sm transition-colors">
                            Cancel
                        </button>
                    </>
                ) : (
                    <>
                        <button onClick={handleCopy} className="flex items-center bg-white/10 hover:bg-white/20 text-gray-300 px-4 py-2 rounded-lg text-sm transition-colors">
                            {copied ? <CheckIcon className="h-4 w-4 mr-2 text-green-400" /> : <ClipboardIcon className="h-4 w-4 mr-2" />}
                            {copied ? 'Copied!' : 'Copy'}
                        </button>
                        <button onClick={handleEdit} className="flex items-center bg-white/10 hover:bg-white/20 text-gray-300 px-4 py-2 rounded-lg text-sm transition-colors">
                            <EditIcon className="h-4 w-4 mr-2" />
                            Edit
                        </button>
                    </>
                )}
                <div className="flex-grow"></div>
                <button onClick={() => handleFeedback('liked')} className={`p-2 rounded-full transition-colors ${message.feedback === 'liked' ? 'bg-green-500/20 text-green-300' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}>
                    <ThumbsUpIcon className="h-5 w-5" />
                </button>
                <button onClick={() => handleFeedback('disliked')} className={`p-2 rounded-full transition-colors ${message.feedback === 'disliked' ? 'bg-red-500/20 text-red-300' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}>
                    <ThumbsDownIcon className="h-5 w-5" />
                </button>
            </div>
        </div>
    );
};

export default GeneratedPrompt;