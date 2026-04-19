// import { useState } from "react";
// import { io } from "socket.io-client";

// // connect to backend server
// const socket = io("https://shoket.onrender.com");

// const App = () => {
//   const [message, setMessage] = useState("");

//   const sendMessage = () => {
//     socket.emit("send_message", { message });
//     setMessage("");
//   };

//   return (
//     <div>
//       <h1>Welcome to the App!</h1>

//       <input
//         type="text"
//         value={message}
//         onChange={(e) => setMessage(e.target.value)}
//         placeholder="Enter message"
//       />

//       <button onClick={sendMessage}>Send</button>
//       <hr>{chat.map((msg, ) => (
//         <p >{msg.message}</p>
//       ))}</hr>
//     </div>
//   );
// };

// export default App;


// ================= FRONTEND (App.jsx) =================

// import { useState, useEffect } from "react";
// import { io } from "socket.io-client";

// // connect backend
// const socket = io("http://localhost:8000");

// const App = () => {
//   const [message, setMessage] = useState("");
//   const [chat, setChat] = useState([]);

//   // receive messages
//   useEffect(() => {
//     socket.on("receive_message", (data) => {
//       setChat((prev) => [...prev, data]);
//     });

//     return () => {
//       socket.off("receive_message");
//     };
//   }, []);

//   // send message
//   const sendMessage = () => {
//     if (message.trim() === "") return;

//     const msgData = {
//       message: message,
//     };

//     socket.emit("send_message", msgData);

//     setMessage("");
//   };

//   return (
//     <div style={{ padding: "20px" }}>
//       <h1>Socket Chat App</h1>

//       <input
//         type="text"
//         placeholder="Enter message"
//         value={message}
//         onChange={(e) => setMessage(e.target.value)}
//       />

//       <button onClick={sendMessage}>Send</button>

//       <hr />

//       {chat.map((msg, index) => (
//         <p key={index}>{msg.message}</p>
//       ))}
//     </div>
//   );
// };

// export default App;



import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import "./App.css";

const BACKEND_URL = "https://shoket.onrender.com";
console.log("Connecting to:", BACKEND_URL);
const socket = io(BACKEND_URL, {
  transports: ['websocket', 'polling'],
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
});

const CONTACTS = [
  { id: 1, name: "Rahul Kumar", status: "Online", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Rahul" },
  { id: 2, name: "Priya Singh", status: "Away", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Priya" },
  { id: 3, name: "Amit Sharma", status: "Offline", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Amit" },
  { id: 4, name: "Sneha Patel", status: "Online", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sneha" },
];

function App() {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [selectedContact, setSelectedContact] = useState(CONTACTS[0]);
  const [isConnected, setIsConnected] = useState(socket.connected);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chat]);

  useEffect(() => {
    function onConnect() {
      setIsConnected(true);
      console.log("Connected to server:", socket.id);
    }

    function onDisconnect() {
      setIsConnected(false);
      console.log("Disconnected from server");
    }

    function onConnectError(err) {
      console.error("Connection Error:", err.message);
      setIsConnected(false);
    }

    function onReceiveMessage(data) {
      console.log("Received message from server:", data);
      setChat((prev) => [...prev, data]);
    }

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("connect_error", onConnectError);
    socket.on("receive_message", onReceiveMessage);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("connect_error", onConnectError);
      socket.off("receive_message", onReceiveMessage);
    };
  }, []);


  const sendMessage = (e) => {
    if (e) e.preventDefault();
    
    if (!message.trim()) return;
    if (!socket.connected) {
      alert("Still connecting to server... please wait.");
      return;
    }

    const msgData = {
      text: message,
      sender: "Me",
      contactId: selectedContact.id,
      timestamp: new Date().toISOString()
    };

    console.log("Sending message:", msgData);
    socket.emit("send_message", msgData);
    setMessage("");
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-header">
          <h2>Messages</h2>
        </div>
        <div className="contacts-list">
          {CONTACTS.map((contact) => (
            <div
              key={contact.id}
              className={`contact-item ${selectedContact.id === contact.id ? "active" : ""}`}
              onClick={() => setSelectedContact(contact)}
            >
              <img src={contact.avatar} alt={contact.name} className="avatar" />
              <div className="contact-info">
                <p className="contact-name">{contact.name}</p>
                <p className={`contact-status ${contact.status.toLowerCase()}`}>{contact.status}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="chat-area">
        <div className="chat-header">
          <div className="header-contact">
            <img src={selectedContact.avatar} alt={selectedContact.name} className="avatar" />
            <div>
              <h3>{selectedContact.name}</h3>
              <span className={`status-indicator ${isConnected ? 'online' : 'offline'}`}>
                {isConnected ? 'Online' : 'Connecting...'}
              </span>
            </div>
          </div>
        </div>

        <div className="messages-container">
          {chat.length === 0 ? (
            <div className="no-messages">
              <p>No messages yet. Start a conversation!</p>
            </div>
          ) : (
            chat.map((msg) => (
              <div
                key={msg.id}
                className={`message-wrapper ${msg.senderId === socket.id ? "sent" : "received"}`}
              >
                <div className="message-bubble">
                  <p>{msg.text}</p>
                  <span className="timestamp">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        <form className="input-area" onSubmit={sendMessage}>
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={`Type a message to ${selectedContact.name}...`}
          />
          <button type="submit" disabled={!message.trim()}>
            Send
          </button>
        </form>
      </div>
    </div>
  );
}





export default App;
