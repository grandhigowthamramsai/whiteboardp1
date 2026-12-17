import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import axios from "axios";
import rough from "roughjs";
import classes from "./index.module.css";
import BroadContext from "../store/broad-context.jsx";
import toolboxContext from "../store/toolbox-context.jsx";
 
const API_URL = import.meta.env.VITE_API_URL;
 
const STATUS_COLORS = {
  connected: "#2e9e4f",
  connecting: "#e0a100",
  disconnected: "#d33b3b",
};
 
// The websocket now lives in BoardProvider (so live strokes can use awareness).
const Board = ({ targetid }) => {
  const canvasRef = useRef(null);
  const textareaRef = useRef(null);
  const [showShared, setShowShared] = useState(false);
  const [sharedUsers, setSharedUsers] = useState([]);
 
  const {
    activeTool,
    elements,
    actionnow,
    status,
    boardmousehandler,
    boardmousehandler2,
    boardmousehandler3,
    keyboardhandler,
  } = React.useContext(BroadContext);
  const { toolbox } = React.useContext(toolboxContext);
 
  useEffect(() => {
    const canvas = canvasRef.current;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }, []);
 
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    const roughCanvas = rough.canvas(canvas);
 
    elements.forEach((element) => {
      if (element.text !== undefined) {
        context.font = `${element.font}px "Caveat"`;
        context.fillStyle = element?.stroke;
        context.fillText(element.text, element.x1, element.y1);
      } else if (element.type === "brush") {
        context.fillStyle = element?.stroke;
        context.fill(element?.path);
      } else {
        roughCanvas.draw(element.roughElement);
      }
    });
 
    return () => {
      context.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [elements]);
 
  const handledraw = (event) => boardmousehandler(event, toolbox);
  const handledraw1 = (event) => {
    if (actionnow === "drawing" || actionnow === "erasing") {
      boardmousehandler2(event, toolbox);
    }
  };
  const handledraw2 = () => boardmousehandler3();
  const textAreaBlur = (value) => keyboardhandler(value);
  function textAreaAdjust(element) {
    element.style.height = "1px";
    element.style.height = 25 + element.scrollHeight + "px";
  }
 
  // open / close the shared-people list (fetches the list when it opens)
  const handleSharedToggle = async () => {
    const next = !showShared;
    setShowShared(next);
    if (!next) return;
 
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        `${API_URL}/apicanvas/getsharedusers`,
        { id: targetid },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSharedUsers(res.data);
    } catch (error) {
      console.error(
        "Failed to fetch shared users:",
        error.response?.data?.error || error.message
      );
    }
  };
 
  // stop sharing this canvas with one person
  const handleRemoveShared = async (email) => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_URL}/apicanvas/removeshareduser`, {
        data: { id: targetid, shareemail: email },
        headers: { Authorization: `Bearer ${token}` },
      });
      setSharedUsers((prev) => prev.filter((e) => e !== email));
    } catch (error) {
      console.error(
        "Failed to remove shared user:",
        error.response?.data?.error || error.message
      );
    }
  };
 
  return (
    <>
      {actionnow === "writing" && (
        <textarea
          id="textarea"
          ref={textareaRef}
          className={classes.textElementBox}
          style={{
            top: elements[elements.length - 1].y1,
            left: elements[elements.length - 1].x1,
            fontSize: `${toolbox[activeTool]?.size}px`,
            color: `${toolbox[activeTool]?.stroke}`,
          }}
          onInput={(e) => textAreaAdjust(e.target)}
          onBlur={(e) => textAreaBlur(e.target.value)}
        ></textarea>
      )}
 
      <canvas
        id="canvas"
        ref={canvasRef}
        onMouseDown={handledraw}
        onMouseMove={handledraw1}
        onMouseUp={handledraw2}
        onMouseLeave={handledraw2}
      ></canvas>
 
      <div
        title={`Sync: ${status}`}
        style={{
          position: "fixed",
          right: 12,
          bottom: 12,
          width: 12,
          height: 12,
          borderRadius: "50%",
          background: STATUS_COLORS[status] ?? "#999",
          pointerEvents: "none",
        }}
      />
 
      <div style={{ position: "fixed", left: 12, bottom: 12, zIndex: 10 }}>
        {showShared && (
          <div
            style={{
              marginBottom: 10,
              minWidth: 260,
              maxHeight: 240,
              overflowY: "auto",
              background: "#fff",
              color: "#222",
              border: "1px solid #e3e3e8",
              borderRadius: 14,
              padding: 14,
              fontSize: 14,
              boxShadow: "0 8px 24px rgba(0, 0, 0, 0.14)",
            }}
          >
            {sharedUsers.length === 0 ? (
              <div style={{ color: "#666" }}>Not shared with anyone</div>
            ) : (
              sharedUsers.map((email) => (
                <div
                  key={email}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    padding: "6px 0",
                  }}
                >
                  <span>{email}</span>
                  <button
                    onClick={() => handleRemoveShared(email)}
                    style={{
                      padding: "6px 12px",
                      borderRadius: 8,
                      border: "1px solid #f1c4c4",
                      background: "#fdf0f0",
                      color: "#c62f2f",
                      fontSize: 13,
                      cursor: "pointer",
                    }}
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
        )}
        <button
          onClick={handleSharedToggle}
          style={{
            padding: "12px 20px",
            borderRadius: 12,
            border: "1px solid #e3e3e8",
            background: "#fff",
            color: "#222",
            fontSize: 14,
            fontWeight: 600,
            cursor: "pointer",
            boxShadow: "0 4px 14px rgba(0, 0, 0, 0.12)",
          }}
        >
          Shared people
        </button>
      </div>
    </>
  );
};
 
export default Board;
 
