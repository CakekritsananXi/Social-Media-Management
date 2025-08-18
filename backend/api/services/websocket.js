
const WebSocket = require('ws');

class WebSocketService {
  constructor(server) {
    this.wss = new WebSocket.Server({ server });
    this.clients = new Map();
    this.rooms = new Map();
    
    this.wss.on('connection', (ws, req) => {
      console.log('New WebSocket connection established');
      
      ws.on('message', (data) => {
        try {
          const message = JSON.parse(data);
          this.handleMessage(ws, message);
        } catch (error) {
          console.error('Invalid WebSocket message:', error);
        }
      });
      
      ws.on('close', () => {
        this.handleDisconnection(ws);
      });
    });
  }
  
  handleMessage(ws, message) {
    const { type, payload } = message;
    
    switch (type) {
      case 'join_room':
        this.joinRoom(ws, payload.roomId, payload.userId);
        break;
      case 'leave_room':
        this.leaveRoom(ws, payload.roomId);
        break;
      case 'content_update':
        this.broadcastToRoom(payload.roomId, {
          type: 'content_updated',
          payload: payload
        });
        break;
      case 'user_typing':
        this.broadcastToRoom(payload.roomId, {
          type: 'user_typing',
          payload: payload
        }, ws);
        break;
      case 'comment_added':
        this.broadcastToRoom(payload.roomId, {
          type: 'new_comment',
          payload: payload
        });
        break;
      case 'approval_request':
        this.broadcastToRoom(payload.roomId, {
          type: 'approval_requested',
          payload: payload
        });
        break;
      default:
        console.log('Unknown message type:', type);
    }
  }
  
  joinRoom(ws, roomId, userId) {
    if (!this.rooms.has(roomId)) {
      this.rooms.set(roomId, new Set());
    }
    
    this.rooms.get(roomId).add(ws);
    this.clients.set(ws, { roomId, userId });
    
    // Notify others in the room
    this.broadcastToRoom(roomId, {
      type: 'user_joined',
      payload: { userId, roomId }
    }, ws);
    
    console.log(`User ${userId} joined room ${roomId}`);
  }
  
  leaveRoom(ws, roomId) {
    const room = this.rooms.get(roomId);
    if (room) {
      room.delete(ws);
      if (room.size === 0) {
        this.rooms.delete(roomId);
      }
    }
    
    const clientInfo = this.clients.get(ws);
    if (clientInfo) {
      this.broadcastToRoom(roomId, {
        type: 'user_left',
        payload: { userId: clientInfo.userId, roomId }
      }, ws);
    }
    
    this.clients.delete(ws);
  }
  
  handleDisconnection(ws) {
    const clientInfo = this.clients.get(ws);
    if (clientInfo) {
      this.leaveRoom(ws, clientInfo.roomId);
    }
  }
  
  broadcastToRoom(roomId, message, excludeWs = null) {
    const room = this.rooms.get(roomId);
    if (room) {
      room.forEach((ws) => {
        if (ws !== excludeWs && ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify(message));
        }
      });
    }
  }
  
  // Public methods for external use
  notifyContentUpdate(roomId, contentData) {
    this.broadcastToRoom(roomId, {
      type: 'content_updated',
      payload: contentData
    });
  }
  
  notifyNewComment(roomId, commentData) {
    this.broadcastToRoom(roomId, {
      type: 'new_comment',
      payload: commentData
    });
  }
  
  notifyApprovalRequest(roomId, approvalData) {
    this.broadcastToRoom(roomId, {
      type: 'approval_requested',
      payload: approvalData
    });
  }
}

module.exports = WebSocketService;
