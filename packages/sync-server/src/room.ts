import * as Y from 'yjs';
import type { WebSocket } from 'ws';

export class CollaborationRoom {
  public readonly id: string;
  public readonly doc: Y.Doc;
  public readonly clients: Set<WebSocket> = new Set();
  public readonly createdAt: number = Date.now();

  constructor(id: string) {
    this.id = id;
    this.doc = new Y.Doc();

    // Listen to document updates and broadcast to peers
    this.doc.on('update', (update: Uint8Array, origin: unknown) => {
      this.broadcast(update, origin as WebSocket);
    });
  }

  public addClient(ws: WebSocket): void {
    this.clients.add(ws);
    // Send full state to newly connected client
    const stateVector = Y.encodeStateAsUpdate(this.doc);
    if (stateVector.byteLength > 0 && ws.readyState === ws.OPEN) {
      ws.send(stateVector);
    }
  }

  public removeClient(ws: WebSocket): void {
    this.clients.delete(ws);
  }

  public broadcast(message: Uint8Array | string, sender?: WebSocket): void {
    for (const client of this.clients) {
      if (client !== sender && client.readyState === client.OPEN) {
        client.send(message);
      }
    }
  }

  public destroy(): void {
    this.clients.clear();
    this.doc.destroy();
  }
}
