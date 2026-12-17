import React, {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import * as Y from "yjs";
import { WebsocketProvider } from "y-websocket";
import { getStroke } from "perfect-freehand";
import { v4 as uuidv4 } from "uuid";
import BroadContext, { getYDoc } from "./broad-context.jsx";
import createElement, {
  getSvgPathFromStroke,
  nearestpoint,
} from "../utils/newelement.jsx";

// Must point at the server that runs setupWSConnection.
const WS_URL = import.meta.env.VITE_WS_URL;
const LIVE_SEND_INTERVAL_MS = Number(import.meta.env.VITE_LIVE_SEND_INTERVAL_MS);

/* Only writes made with LOCAL_ORIGIN are undoable (never other users' work). */
const LOCAL_ORIGIN = { name: "local-user" };
const IMPORT_ORIGIN = { name: "import" };

/* ---------------- serialize / hydrate ---------------- */
const serializeElement = (element) => {
  const serializable = { ...element };
  delete serializable.roughElement;
  delete serializable.path;
  return serializable;
};

const hydrateElement = (element) => {
  if (element.type === "brush") {
    const pathdata = getSvgPathFromStroke(getStroke(element.points));
    return { ...element, path: new Path2D(pathdata) };
  }
  if (element.type === "text") return element;

  const recreated = createElement(
    element.id,
    element.x1,
    element.y1,
    element.x2,
    element.y2,
    element.type,
    element.toolbox
  );
  return { ...element, roughElement: recreated.roughElement };
};

// Safety net: if the same id was ever stored twice, show it once.
const dedupeById = (list) => {
  const seen = new Set();
  return list.filter((el) => {
    if (!el || seen.has(el.id)) return false;
    seen.add(el.id);
    return true;
  });
};

/* ---------------- reducer: UI state + local draft ONLY ---------------- */
const initialUIState = {
  activeTool: "none",
  actionnow: "none", // "none" | "drawing" | "writing" | "erasing"
  draft: null, // element being drawn right now
};

export const boardreducer = (state, action) => {
  switch (action.type) {
    case "CHANGE_TOOL":
      return { ...state, activeTool: action.payload };

    case "START": {
      if (state.activeTool === "none") return state;
      if (state.activeTool === "erase") return { ...state, actionnow: "erasing" };

      const { id, x, y, toolbox1 } = action.payload;
      const draft = createElement(id, x, y, x, y, state.activeTool, toolbox1);
      return {
        ...state,
        draft,
        actionnow: state.activeTool === "text" ? "writing" : "drawing",
      };
    }

    case "UPDATE_DRAFT": {
      const d = state.draft;
      if (!d) return state;
      const { x, y, toolbox1 } = action.payload;

      if (state.activeTool === "brush") {
        const points = [...d.points, { x, y }];
        const path = new Path2D(getSvgPathFromStroke(getStroke(points)));
        return { ...state, draft: { ...d, points, path } };
      }
      return {
        ...state,
        draft: createElement(d.id, d.x1, d.y1, x, y, state.activeTool, toolbox1),
      };
    }

    case "END_GESTURE":
      return { ...state, actionnow: "none", draft: null };

    default:
      return state;
  }
};

/* ---------------- provider ---------------- */
// `ydoc` here is the board id (same value you pass to <Board targetid=...>)
const BoardProvider = ({ children, ydoc }) => {
  const canvasDoc = getYDoc(ydoc);
  const yElements = useMemo(() => canvasDoc.getArray("elements"), [canvasDoc]);

  const [boardstate, dispatch] = useReducer(boardreducer, initialUIState);

  /* ---------- websocket + awareness (live strokes) ---------- */
  const [status, setStatus] = useState("connecting");
  const [remoteDrafts, setRemoteDrafts] = useState([]);
  const awarenessRef = useRef(null);

  useEffect(() => {
    if (ydoc == null) return;

   const provider = new WebsocketProvider(WS_URL, String(ydoc), canvasDoc, {
  params: { token: localStorage.getItem("token") || "" },
});
    const awareness = provider.awareness;
    awarenessRef.current = awareness;

    const onStatus = ({ status }) => setStatus(status);
    const onAwareness = () => {
      const drafts = [];
      awareness.getStates().forEach((state, clientId) => {
        if (clientId !== awareness.clientID && state.draft) drafts.push(state.draft);
      });
      setRemoteDrafts(drafts);
    };

    provider.on("status", onStatus);
    awareness.on("change", onAwareness);

    return () => {
      provider.off("status", onStatus);
      awareness.off("change", onAwareness);
      awareness.setLocalStateField("draft", null);
      awarenessRef.current = null;
      setRemoteDrafts([]);
      provider.destroy();
    };
  }, [ydoc, canvasDoc]);

  // Broadcast my in-progress stroke (throttled). Cleared when the gesture ends.
  const lastSentRef = useRef(0);
  const trailingRef = useRef(null);
  useEffect(() => {
    const awareness = awarenessRef.current;
    if (!awareness) return;

    const d = boardstate.draft;
    clearTimeout(trailingRef.current);

    if (!d || boardstate.actionnow !== "drawing") {
      awareness.setLocalStateField("draft", null);
      return;
    }

    const send = () => {
      lastSentRef.current = Date.now();
      awareness.setLocalStateField("draft", serializeElement(d));
    };
    const wait = LIVE_SEND_INTERVAL_MS - (Date.now() - lastSentRef.current);
    if (wait <= 0) send();
    else trailingRef.current = setTimeout(send, wait);

    return () => clearTimeout(trailingRef.current);
  }, [boardstate.draft, boardstate.actionnow]);

  /* ---------- hydration cache ---------- */
  const cacheRef = useRef(new WeakMap());
  const hydrateCached = useCallback((el) => {
    let h = cacheRef.current.get(el);
    if (!h) {
      h = hydrateElement(el);
      cacheRef.current.set(el, h);
    }
    return h;
  }, []);

  /* ---------- committed elements: ALWAYS read from Yjs ---------- */
  const readShared = useCallback(
    () => dedupeById(yElements.toArray()).map(hydrateCached),
    [yElements, hydrateCached]
  );
  const [sharedElements, setSharedElements] = useState(readShared);

  useEffect(() => {
    const sync = () => setSharedElements(readShared());
    sync();
    yElements.observe(sync);
    return () => yElements.unobserve(sync);
  }, [yElements, readShared]);

  /* ---------- collaborative undo / redo ---------- */
  const undoManagerRef = useRef(null);
  const [undoFlags, setUndoFlags] = useState({ canUndo: false, canRedo: false });

  useEffect(() => {
    const um = new Y.UndoManager(yElements, {
      trackedOrigins: new Set([LOCAL_ORIGIN]),
    });
    undoManagerRef.current = um;

    const update = () =>
      setUndoFlags({
        canUndo: um.undoStack.length > 0,
        canRedo: um.redoStack.length > 0,
      });
    um.on("stack-item-added", update);
    um.on("stack-item-popped", update);
    um.on("stack-cleared", update);

    return () => {
      um.destroy();
      undoManagerRef.current = null;
    };
  }, [yElements]);

  /* ---------- writes to Yjs: one small operation per finished action ---------- */
  const commitElement = useCallback(
    (element) => {
      yElements.doc.transact(() => {
        yElements.push([serializeElement(element)]);
      }, LOCAL_ORIGIN);
    },
    [yElements]
  );

  const eraseAt = useCallback(
    (x, y) => {
      const current = yElements.toArray();
      const toDelete = [];
      current.forEach((el, i) => {
        if (nearestpoint(hydrateCached(el), x, y)) toDelete.push(i);
      });
      if (toDelete.length === 0) return;

      yElements.doc.transact(() => {
        for (let i = toDelete.length - 1; i >= 0; i--) {
          yElements.delete(toDelete[i], 1);
        }
      }, LOCAL_ORIGIN);
    },
    [yElements, hydrateCached]
  );

  /* ---------- handlers ---------- */
  const handleToolChange = (tool) =>
    dispatch({ type: "CHANGE_TOOL", payload: tool });

  const boardmousehandler = (event, toolbox) => {
    if (boardstate.actionnow === "writing") return;
    const { clientX, clientY } = event;
    undoManagerRef.current?.stopCapturing();
    dispatch({
      type: "START",
      payload: { id: uuidv4(), x: clientX, y: clientY, toolbox1: toolbox },
    });
  };

  const boardmousehandler2 = (event, toolbox) => {
    if (boardstate.actionnow === "writing") return;
    const { clientX, clientY } = event;

    if (boardstate.actionnow === "erasing") {
      eraseAt(clientX, clientY);
    } else if (boardstate.actionnow === "drawing") {
      dispatch({
        type: "UPDATE_DRAFT",
        payload: { x: clientX, y: clientY, toolbox1: toolbox },
      });
    }
  };

  const boardmousehandler3 = () => {
    if (boardstate.actionnow === "writing") return; // text commits on blur

    if (boardstate.actionnow === "drawing" && boardstate.draft) {
      commitElement(boardstate.draft);
    }
    undoManagerRef.current?.stopCapturing();
    dispatch({ type: "END_GESTURE" });
  };

  const keyboardhandler = (value) => {
    if (boardstate.draft && value && value.trim() !== "") {
      commitElement({ ...boardstate.draft, text: value });
    }
    undoManagerRef.current?.stopCapturing();
    dispatch({ type: "END_GESTURE" });
  };

  const undohandler = useCallback(() => undoManagerRef.current?.undo(), []);
  const redohandler = useCallback(() => undoManagerRef.current?.redo(), []);

  // Replace the whole board (e.g. importing an old saved board). Not undoable.
  const getdatahandler = useCallback(
    (elements) => {
      yElements.doc.transact(() => {
        yElements.delete(0, yElements.length);
        yElements.insert(0, dedupeById(elements).map(serializeElement));
      }, IMPORT_ORIGIN);
    },
    [yElements]
  );

  const downloadhandler = useCallback(() => {
    const canvas = document.getElementById("canvas");
    const anchor = document.createElement("a");
    anchor.href = canvas.toDataURL("image/png");
    anchor.download = "canvas_image.png";
    anchor.click();
  }, []);

  /* ---------- what gets drawn ---------- */
  // other people's live strokes (skipped once the finished version is in the doc)
  const remoteLive = useMemo(() => {
    const ids = new Set(sharedElements.map((e) => e.id));
    const out = [];
    remoteDrafts.forEach((d) => {
      if (ids.has(d.id)) return;
      try {
        out.push(hydrateElement(d));
      } catch (e) {
        console.error("Skipping malformed remote draft:", e.message);
      }
    });
    return out;
  }, [remoteDrafts, sharedElements]);

  // finished (Yjs) + others' live strokes + my own draft (always last)
  const elements = useMemo(
    () =>
      boardstate.draft
        ? [...sharedElements, ...remoteLive, boardstate.draft]
        : [...sharedElements, ...remoteLive],
    [sharedElements, remoteLive, boardstate.draft]
  );

  const boardcontextvalue = {
    activeTool: boardstate.activeTool,
    actionnow: boardstate.actionnow,
    elements,
    status,
    canUndo: undoFlags.canUndo,
    canRedo: undoFlags.canRedo,
    handleToolChange,
    boardmousehandler,
    boardmousehandler2,
    boardmousehandler3,
    keyboardhandler,
    undohandler,
    redohandler,
    downloadhandler,
    getdatahandler,
  };

  return (
    <BroadContext.Provider value={boardcontextvalue}>
      {children}
    </BroadContext.Provider>
  );
};

export default BoardProvider;
