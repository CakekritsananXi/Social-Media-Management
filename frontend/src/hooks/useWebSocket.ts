
import { useState, useEffect, useRef, useCallback } from 'react';

interface WebSocketMessage {
  type: string;
  payload: any;
}

export const useWebSocket = (roomId?: string, userId?: string) => {
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState<WebSocketMessage[]>([]);
  const ws = useRef<WebSocket | null>(null);

  const connect = useCallback(() => {
    if (ws.current?.readyState === WebSocket.OPEN) return;

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}`;
    
    ws.current = new WebSocket(wsUrl);

    ws.current.onopen = () => {
      console.log('WebSocket connected');
      setConnected(true);
      
      if (roomId && userId) {
        joinRoom(roomId, userId);
      }
    };

    ws.current.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);
        setMessages(prev => [...prev, message]);
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    ws.current.onclose = () => {
      console.log('WebSocket disconnected');
      setConnected(false);
      
      // Attempt to reconnect after 3 seconds
      setTimeout(() => {
        if (ws.current?.readyState === WebSocket.CLOSED) {
          connect();
        }
      }, 3000);
    };

    ws.current.onerror = (error) => {
      console.error('WebSocket error:', error);
    };
  }, [roomId, userId]);

  const disconnect = useCallback(() => {
    if (ws.current) {
      ws.current.close();
    }
  }, []);

  const sendMessage = useCallback((type: string, payload: any) => {
    if (ws.current?.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify({ type, payload }));
    }
  }, []);

  const joinRoom = useCallback((roomId: string, userId: string) => {
    sendMessage('join_room', { roomId, userId });
  }, [sendMessage]);

  const leaveRoom = useCallback((roomId: string) => {
    sendMessage('leave_room', { roomId });
  }, [sendMessage]);

  const notifyContentUpdate = useCallback((roomId: string, contentData: any) => {
    sendMessage('content_update', { roomId, ...contentData });
  }, [sendMessage]);

  const notifyUserTyping = useCallback((roomId: string, userId: string, isTyping: boolean) => {
    sendMessage('user_typing', { roomId, userId, isTyping });
  }, [sendMessage]);

  const addComment = useCallback((roomId: string, commentData: any) => {
    sendMessage('comment_added', { roomId, ...commentData });
  }, [sendMessage]);

  const requestApproval = useCallback((roomId: string, approvalData: any) => {
    sendMessage('approval_request', { roomId, ...approvalData });
  }, [sendMessage]);

  useEffect(() => {
    connect();
    return () => disconnect();
  }, [connect, disconnect]);

  return {
    connected,
    messages,
    sendMessage,
    joinRoom,
    leaveRoom,
    notifyContentUpdate,
    notifyUserTyping,
    addComment,
    requestApproval,
  };
};
