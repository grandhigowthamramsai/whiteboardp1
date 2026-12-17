const Y = require('yjs');
const { MongodbPersistence } = require('y-mongodb-provider');
const { WebSocketServer } = require('ws');
const yWebSocketUtils = require('y-websocket/bin/utils');
require("dotenv").config();
const dns = require('node:dns');
const canvas = require('./models/canvasmodel');
 const jwt = require('jsonwebtoken');
dns.setServers([
  '49.205.72.130',
  '183.82.243.66'
]);

async function authchecker(token) {
  try {
   
    const istrue = jwt.verify(token, process.env.JWT_SECRET);
   
    if (!istrue || !istrue.email) {
      throw new Error("token invalid");
    }
    return istrue;
  } 
  catch (error) {
    throw new Error("token invalid");
  }};
// is this user a member of this board?
async function canAccess(email, roomId) {
  return Boolean(await canvas.isMember(email, roomId));
}

function initializeYjsWebSocket(server) {

  if (!process.env.DB_URL) {
    throw new Error('DB_URL must be set to enable Yjs MongoDB persistence.');
  }

  const persistence = new MongodbPersistence(process.env.DB_URL, {
    collectionName: 'yjs-documents',
    flushSize: 4,
    multipleCollections: false,
  });

  yWebSocketUtils.setPersistence({
    provider: persistence,

    bindState: async (docName, ydoc) => {
      // An error here must never crash the whole server (async errors are fatal in Node 24).
      try {
        const persistedDoc = await persistence.getYDoc(docName);

        if (persistedDoc) {
          Y.applyUpdate(ydoc, Y.encodeStateAsUpdate(persistedDoc));
          persistedDoc.destroy();
        } else {
          console.warn(
            `[yjs] getYDoc("${docName}") returned ${persistedDoc}; starting from the in-memory doc.`
          );
        }
      } catch (error) {
        console.error(`[yjs] Failed to load "${docName}" from MongoDB:`, error);
      }

      // Persist every later update for this room.
      ydoc.on('update', (update) => {
        persistence.storeUpdate(docName, update).catch((error) => {
          console.error(`[yjs] Failed to persist update for "${docName}":`, error);
        });
      });
    },

    writeState: async (docName) => {
      try {
        await persistence.flushDocument(docName);
      } catch (error) {
        console.error(`[yjs] Failed to flush "${docName}":`, error);
      }
    },
  });

  const websocketServer = new WebSocketServer({ noServer: true });
  websocketServer.on('connection', (connection, request) => {
    try {
      yWebSocketUtils.setupWSConnection(connection, request);
    } catch (error) {
      console.error('[yjs] setupWSConnection failed:', error);
      connection.close();
    }
  });

  // runs before any socket is opened
  server.on('upgrade', async (request, socket, head) => {
    const onError = (error) => console.error('[yjs] socket error:', error.message);
    socket.on('error', onError);

    const reject = (status) => socket.end(`HTTP/1.1 ${status}\r\nConnection: close\r\n\r\n`);

    let user;
    let roomId;
    try {
      const url = new URL(request.url, 'http://localhost');
      roomId = url.pathname.slice(1);
     // console.log("roomId", roomId);
      const token = url.searchParams.get('token');
    //  console.log("token", token);
      user = await authchecker(url.searchParams.get('token'));
    } catch (error) {
     // console.error('[yjs] auth failed:', error.message);
      return reject('401 Unauthorized');
    }

    try {
      if (!(await canAccess(user.email, roomId))) {
        return reject('403 Forbidden');
      }
    } catch (error) {
      console.error('[yjs] access check failed:', error.message);
      return reject('500 Internal Server Error');
    }

    socket.removeListener('error', onError);
    websocketServer.handleUpgrade(request, socket, head, (connection) => {
      websocketServer.emit('connection', connection, request);
    });
  });

  return { websocketServer, persistence };
}

module.exports = { initializeYjsWebSocket };
