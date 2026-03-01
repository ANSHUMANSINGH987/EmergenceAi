/**
 * Message List Component
 */
import { useRef, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Message } from './Message';
import { LoadingSpinner } from '../common/LoadingSpinner';

export const MessageList = ({ messages, isLoading }) => {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-6">
      {messages.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full text-center">
          <div className="text-7xl mb-6">💚</div>
          <h3 className="text-2xl font-bold text-gray-900 mb-3">
            How can I help you today?
          </h3>
          <p className="text-gray-600 max-w-md leading-relaxed">
            I'm here to support you with daily health questions, wellness tips, and general guidance.
          </p>
        </div>
      ) : (
        <div className="max-w-3xl mx-auto">
          <AnimatePresence>
            {messages.map((message, index) => (
              <Message key={index} message={message} type={message.type} />
            ))}
          </AnimatePresence>

          {isLoading && (
            <div className="flex justify-start mb-4">
              <div className="bg-white rounded-2xl px-5 py-4 shadow-sm border border-gray-200">
                <div className="flex items-center gap-3">
                  <LoadingSpinner size="sm" />
                  <span className="text-gray-600 text-sm">Thinking...</span>
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      )}
    </div>
  );
};

export default MessageList;
