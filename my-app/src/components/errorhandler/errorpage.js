import { useEffect, useRef } from "react";

// Shows an error message at the top of the screen and hides it automatically.
// message  : the text to show (empty string / null = nothing shown)
// onClose  : called when the message should go away (timer ends or × clicked)
// duration : how long it stays, in milliseconds (default 4 seconds)
const ErrorToast = ({ message, onClose, duration = 4000 }) => {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => closeRef.current(), duration);
    return () => clearTimeout(timer);
  }, [message, duration]);

  if (!message) return null;

  return (
    <div
      role="alert"
      style={{
        position: "fixed",
        top: 16,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 1000,
        display: "flex",
        alignItems: "center",
        gap: 12,
        maxWidth: "90vw",
        padding: "10px 16px",
        borderRadius: 8,
        background: "#d33b3b",
        color: "#fff",
        fontSize: 14,
        boxShadow: "0 2px 8px rgba(0,0,0,0.25)",
      }}
    >
      <span>{message}</span>
      <button
        onClick={() => closeRef.current()}
        aria-label="Close"
        style={{
          background: "transparent",
          border: "none",
          color: "#fff",
          fontSize: 18,
          cursor: "pointer",
          lineHeight: 1,
        }}
      >
        ×
      </button>
    </div>
  );
};

export default ErrorToast;
