import React, { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);
  const { user, token } = useAuth();

  useEffect(() => {
    if (user && token) {
      const newSocket = io(process.env.REACT_APP_SERVER_URL || 'http://localhost:5000', {
        auth: {
          token: token
        },
        transports: ['websocket']
      });

      newSocket.on('connect', () => {
        console.log('Connected to server');
        setConnected(true);
      });

      newSocket.on('disconnect', () => {
        console.log('Disconnected from server');
        setConnected(false);
      });

      newSocket.on('connect_error', (error) => {
        console.error('Connection error:', error);
        toast.error('Connection to server failed');
      });

      // Listen for real-time alerts
      newSocket.on('vital-alert', (data) => {
        toast.error(`Critical Alert: ${data.message}`, {
          duration: 6000,
          style: {
            background: '#ef4444',
            color: '#fff',
          }
        });
      });

      // Listen for patient updates
      newSocket.on('patient-update', (data) => {
        console.log('Patient update received:', data);
      });

      setSocket(newSocket);

      return () => {
        newSocket.close();
      };
    }
  }, [user, token]);

  const joinPatientRoom = (patientId) => {
    if (socket) {
      socket.emit('join-patient-room', patientId);
    }
  };

  const leavePatientRoom = (patientId) => {
    if (socket) {
      socket.emit('leave-patient-room', patientId);
    }
  };

  const emitVitalUpdate = (patientId, vitalData) => {
    if (socket) {
      socket.emit('vital-update', { patientId, ...vitalData });
    }
  };

  const value = {
    socket,
    connected,
    joinPatientRoom,
    leavePatientRoom,
    emitVitalUpdate
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};
