import React, { createContext, useContext } from 'react';
import { useSocket } from './SocketContext';

// Create context
const SocketContext = createContext();

// Export useSocket hook
export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export default SocketContext;