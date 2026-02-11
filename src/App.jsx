import io from 'socket.io-client';
import { useState, useEffect, useRef } from 'react';

const socket = io.connect("http://localhost:3003");

function App() {
  const [message, setMessage] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const lastMessageRef = useRef(null);

  // Helper to add messages to the list
  const addMessageToChat = (data, type) => {
    setChatHistory((prev) => [...prev, { ...data, author: type }]);
  };

  const sendMessage = () => {
    if (!message.trim()) return;

    const messageData = {
      id: Date.now(), // Simpler unique ID
      senderId: socket.id,
      message: message,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    socket.emit('send_message', messageData);
    addMessageToChat(messageData, "me");
    setMessage("");
  };

  useEffect(() => {
    socket.on("received_message", (data) => {

      if (data.senderId !== socket.id) {
        addMessageToChat(data, "them");
      }
    });
    return () => socket.off("received_message");
  }, []);

  useEffect(() => {
    lastMessageRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 antialiased font-sans">
      {/* ... Sidebar Code ... */}
      <aside className="hidden md:flex w-72 bg-white border-r border-slate-200 flex-col p-6">
        <h2 className="text-xl font-bold text-blue-600 mb-8">RaspiChat</h2>
        <div className="space-y-2">
          <p className="text-xs font-bold text-slate-400 uppercase">Direct Chat</p>
          <div className="bg-blue-50 text-blue-700 p-3 rounded-lg font-medium">Partner</div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col bg-white">
        {/* Header */}
        <header className="h-16 border-b flex items-center px-6 justify-between">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
            <h1 className="font-bold">Live Chat</h1>
          </div>
        </header>

        {/* Messages Container */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50">
          {chatHistory.map((msg) => (
            <div key={msg.id} className={`flex ${msg.author === "me" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] p-3 rounded-2xl shadow-sm ${
                msg.author === "me" ? "bg-blue-600 text-white rounded-tr-none" : "bg-white border rounded-tl-none"
              }`}>
                <p className="text-sm">{msg.message}</p>
                <span className="text-[10px] opacity-60 mt-1 block text-right">{msg.time}</span>
              </div>
            </div>
          ))}
          <div ref={lastMessageRef} />
        </div>

        {/* Input */}
        <footer className="p-4 border-t">
          <div className="flex gap-2 max-w-4xl mx-auto bg-slate-100 p-2 rounded-2xl">
            <input 
              className="flex-1 bg-transparent px-4 py-2 outline-none text-sm"
              placeholder="Type message..." 
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
            />
            <button onClick={sendMessage} className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-bold">
              Send
            </button>
          </div>
        </footer>
      </main>
    </div>
  );
}

export default App;