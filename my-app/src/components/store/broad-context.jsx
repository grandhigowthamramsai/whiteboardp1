import { createContext } from 'react';
import * as Y from 'yjs';

const ydocs = new Map();
export const getYDoc = (documentId = 'default') => {
  const key = String(documentId ?? 'default');
  if (!ydocs.has(key)) {
    ydocs.set(key, new Y.Doc());
  }
  return ydocs.get(key);
};

const BroadContext = createContext({
  activeTool: "none",
  elements: [],
  actionnow: "none",
  canUndo: false,
  canRedo: false,
  downloadhandler: () => {},
  keyboardhandler: () => {},
  handleToolChange: () => {},
  boardmousehandler: () => {},
  boardmousehandler2: () => {},
  boardmousehandler3: () => {},
  undohandler: () => {},
  redohandler: () => {},
  getdatahandler: () => {},
});

export default BroadContext;