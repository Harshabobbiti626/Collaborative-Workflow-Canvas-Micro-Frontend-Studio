import { createServer, type IncomingMessage } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import * as Y from 'yjs';
import { CollaborationRoom } from './room';

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 1234;
const rooms: Map<string, CollaborationRoom> = new Map();

function getOrCreateRoom(roomId: string): CollaborationRoom {
  let room = rooms.get(roomId);
  if (!room) {
    room = new CollaborationRoom(roomId);
    rooms.set(roomId, room);
    console.log(`[SyncServer] Created new room: ${roomId}`);
  }
  return room;
}

const httpServer = createServer((req, res) => {
  if (req.url === '/health' || req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        status: 'healthy',
        activeRooms: rooms.size,
        timestamp: Date.now(),
      })
    );
    return;
  }

  res.writeHead(404);
  res.end('Not Found');
});

const wss = new WebSocketServer({ noServer: true });

function parseRoomId(req: IncomingMessage): string {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname.replace(/^\//, '');
  return pathname || url.searchParams.get('room') || 'default-room';
}

httpServer.on('upgrade', (request, socket, head) => {
  wss.handleUpgrade(request, socket, head, (ws) => {
    wss.emit('connection', ws, request);
  });
});

wss.on('connection', (ws: WebSocket, req: IncomingMessage) => {
  const roomId = parseRoomId(req);
  const room = getOrCreateRoom(roomId);
  room.addClient(ws);

  console.log(`[SyncServer] Client connected to room: "${roomId}". Total clients in room: ${room.clients.size}`);

  ws.on('message', (message: Buffer | ArrayBuffer | Buffer[]) => {
    try {
      if (Buffer.isBuffer(message) || message instanceof ArrayBuffer) {
        const update = new Uint8Array(message as ArrayBuffer);
        // Apply update to room Y.Doc with ws as origin so it broadcasts to others
        Y.applyUpdate(room.doc, update, ws);
      }
    } catch (err) {
      console.error(`[SyncServer] Error processing update for room ${roomId}:`, err);
    }
  });

  ws.on('close', () => {
    room.removeClient(ws);
    console.log(`[SyncServer] Client disconnected from room: "${roomId}". Remaining: ${room.clients.size}`);
    if (room.clients.size === 0) {
      // Room can be scheduled for eviction if idle
      console.log(`[SyncServer] Room "${roomId}" is now empty.`);
    }
  });

  ws.on('error', (err) => {
    console.error(`[SyncServer] WebSocket error on room "${roomId}":`, err);
  });
});

httpServer.listen(PORT, () => {
  console.log(`🚀 [SyncServer] Real-Time CRDT Collaboration Server running on http://localhost:${PORT}`);
});

process.on('SIGTERM', () => {
  console.log('[SyncServer] Shutting down gracefully...');
  wss.close();
  httpServer.close();
  process.exit(0);
});
