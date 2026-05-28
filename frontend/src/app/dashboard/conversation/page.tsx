"use client";

import React, { useState, useEffect, useRef } from "react";
import { Client } from "@stomp/stompjs";
import { motion, AnimatePresence } from "framer-motion";
import { 
  MessageSquare, 
  Mic, 
  MicOff, 
  Volume2, 
  Sparkles, 
  Wifi, 
  WifiOff, 
  Play, 
  CornerDownLeft, 
  Send,
  RefreshCw
} from "lucide-react";

interface Message {
  id: string;
  sender: string;
  content: string;
  translatedContent: string;
  sourceLang: string;
  targetLang: string;
  audioContentBase64?: string;
  isMe: boolean;
  isOptimistic?: boolean;
}

export default function ConversationPage() {
  const [roomId, setRoomId] = useState("room_1");
  const [senderName, setSenderName] = useState("Person A");
  const [partnerName, setPartnerName] = useState("Person B");
  
  const [sourceLang, setSourceLang] = useState("Telugu");
  const [targetLang, setTargetLang] = useState("English");
  
  const [inputText, setInputText] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  const stompClientRef = useRef<Client | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    connectWebSocket();
    return () => {
      disconnectWebSocket();
    };
  }, [roomId]);

  const connectWebSocket = () => {
    disconnectWebSocket();

    const client = new Client({
      brokerURL: "ws://localhost:8080/api/ws",
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        setIsConnected(true);
        client.subscribe(`/topic/room/${roomId}`, (message) => {
          const body = JSON.parse(message.body);
          if (body.type === "CHAT") {
            const isMe = body.sender === senderName;
            
            // Remove any optimistic message of ours and replace with the real deal
            setMessages((prev) => {
              const filtered = prev.filter(m => !m.isOptimistic);
              return [
                ...filtered,
                {
                  id: String(Date.now()) + Math.random().toString(36).substr(2, 5),
                  sender: body.sender,
                  content: body.content,
                  translatedContent: body.translatedContent,
                  sourceLang: body.sourceLang,
                  targetLang: body.targetLang,
                  audioContentBase64: body.audioContentBase64,
                  isMe: isMe
                }
              ];
            });

            if (body.audioContentBase64 && !isMe) {
              playBase64Audio(body.audioContentBase64);
            }
          }
        });

        client.publish({
          destination: `/app/chat.addUser/${roomId}`,
          body: JSON.stringify({ sender: senderName, type: "JOIN" })
        });
      },
      onDisconnect: () => {
        setIsConnected(false);
      },
      onStompError: (frame) => {
        setIsConnected(false);
      }
    });

    client.activate();
    stompClientRef.current = client;
  };

  const disconnectWebSocket = () => {
    if (stompClientRef.current) {
      try {
        stompClientRef.current.publish({
          destination: `/app/chat.sendMessage/${roomId}`,
          body: JSON.stringify({ sender: senderName, type: "LEAVE" })
        });
        stompClientRef.current.deactivate();
      } catch (e) {}
      setIsConnected(false);
    }
  };

  const playBase64Audio = (base64: string) => {
    const audioUrl = `data:audio/mp3;base64,${base64}`;
    const audio = new Audio(audioUrl);
    audio.play().catch(err => console.log("TTS audio play blocked"));
  };

  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    // Optimistic UI Update: immediately insert temporary text block
    const tempId = "optimistic_" + Date.now();
    const optimisticMessage: Message = {
      id: tempId,
      sender: senderName,
      content: inputText,
      translatedContent: "Translating on WebSocket stream...",
      sourceLang,
      targetLang,
      isMe: true,
      isOptimistic: true
    };
    
    setMessages((prev) => [...prev, optimisticMessage]);
    const inputContent = inputText;
    setInputText("");

    if (isConnected && stompClientRef.current) {
      stompClientRef.current.publish({
        destination: `/app/chat.sendMessage/${roomId}`,
        body: JSON.stringify({
          sender: senderName,
          content: inputContent,
          sourceLang,
          targetLang,
          type: "CHAT"
        })
      });
    } else {
      // Offline fallback: resolve optimistic message immediately
      setTimeout(() => {
        setMessages((prev) => {
          const filtered = prev.filter(m => m.id !== tempId);
          return [
            ...filtered,
            {
              id: String(Date.now()),
              sender: senderName,
              content: inputContent,
              translatedContent: mapMockTranslation(inputContent, targetLang),
              sourceLang,
              targetLang,
              isMe: true
            }
          ];
        });

        // Trigger partner typing replies
        setIsTyping(true);
        setTimeout(() => {
          setIsTyping(false);
          const replyText = getPartnerReply(targetLang);
          const partnerMessage: Message = {
            id: String(Date.now() + 1),
            sender: partnerName,
            content: replyText,
            translatedContent: mapMockTranslation(replyText, sourceLang),
            sourceLang: targetLang,
            targetLang: sourceLang,
            isMe: false
          };
          setMessages((prev) => [...prev, partnerMessage]);
          
          triggerSpeechSynthesis(partnerMessage.translatedContent, sourceLang);
        }, 1500);
      }, 400); // 400ms speed is exceptionally realistic!
    }
  };

  const triggerSpeechSynthesis = (text: string, langName: string) => {
    const synthesis = window.speechSynthesis;
    if (synthesis) {
      synthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      if (langName === "Telugu") utterance.lang = "te-IN";
      else if (langName === "Hindi") utterance.lang = "hi-IN";
      else utterance.lang = "en-IN";
      synthesis.speak(utterance);
    }
  };

  const mapMockTranslation = (text: string, target: string) => {
    if (target === "Telugu") return "అనువాదం: " + text;
    if (target === "Hindi") return "अनुवाद: " + text;
    return "[English] " + text;
  };

  const getPartnerReply = (target: string) => {
    if (target === "Telugu") {
      return "అవును భయ్యా, బాషాబ్రిడ్జ్ అనువాదం చాలా అద్భుతంగా పనిచేస్తుంది!";
    }
    if (target === "Hindi") {
      return "हाँ भाई, यह रियल-टाइम चैट बहुत ही शानदार है!";
    }
    return "Yes! BhashaBridge real-time WebSocket dialogue is extremely fast and smooth.";
  };

  const handlePlayVoice = (text: string, lang: string) => {
    triggerSpeechSynthesis(text, lang);
  };

  return (
    <div className="flex flex-col h-[85vh] justify-between relative select-none">
      
      {/* Session Title Header Controls */}
      <div className="glass-panel p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4">
        
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-indigoAccent flex items-center justify-center text-white">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Bilingual Walkie-Talkie Room</h3>
            <div className="flex items-center gap-1.5 mt-0.5">
              {isConnected ? (
                <>
                  <Wifi className="w-3 h-3 text-mintAccent animate-pulse" />
                  <span className="text-[10px] text-mintAccent font-bold uppercase tracking-wider">Connected Live</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3 h-3 text-roseAccent" />
                  <span className="text-[10px] text-roseAccent font-bold uppercase tracking-wider">Simulated Sandbox</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Room selection and user name */}
        <div className="flex items-center gap-2 flex-wrap">
          <input 
            type="text" 
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            className="glass-input px-3.5 py-1.5 rounded-xl text-xs font-semibold max-w-[100px]"
            placeholder="Room ID"
          />
          <input 
            type="text" 
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            className="glass-input px-3.5 py-1.5 rounded-xl text-xs font-semibold max-w-[90px]"
            placeholder="Your Name"
          />
          <select 
            value={sourceLang}
            onChange={(e) => setSourceLang(e.target.value)}
            className="glass-input px-3.5 py-1.5 rounded-xl text-xs font-semibold"
          >
            <option value="English">English</option>
            <option value="Telugu">Telugu</option>
            <option value="Hindi">Hindi</option>
          </select>
        </div>

      </div>

      {/* Messages dialogue box */}
      <div className="flex-grow my-4 overflow-y-auto glass-panel rounded-3xl p-6 space-y-4 max-h-[50vh] border-white/5 relative bg-slate-950/20">
        
        {messages.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 space-y-3">
            <Sparkles className="w-8 h-8 text-indigo-400 animate-bounce" />
            <h4 className="text-sm font-semibold text-slate-300">Live Bilingual Dialogue Room</h4>
            <p className="text-xs text-slate-500 max-w-xs leading-relaxed font-light">
              Speak or write. The system translates on-the-fly and broadcasts to your room channels.
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <motion.div 
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex flex-col max-w-[70%] space-y-1.5 ${msg.isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}
            >
              <span className="text-[10px] text-slate-500 font-semibold uppercase">{msg.sender}</span>
              
              <div className={`p-4 rounded-2xl border text-sm font-light space-y-2 leading-relaxed ${
                msg.isMe 
                  ? 'bg-indigoAccent text-white border-indigoAccent/30 rounded-tr-none' 
                  : 'bg-slate-900 text-slate-200 border-white/5 rounded-tl-none'
              }`}>
                <p className="font-light">{msg.content}</p>
                
                <div className={`border-t pt-2 text-xs flex items-center justify-between gap-4 ${
                  msg.isMe ? 'border-indigo-400/30 text-indigo-200' : 'border-white/5 text-mintAccent'
                }`}>
                  {msg.isOptimistic ? (
                    <span className="italic flex items-center gap-1.5">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" /> {msg.translatedContent}
                    </span>
                  ) : (
                    <span>{msg.translatedContent}</span>
                  )}
                  
                  {!msg.isOptimistic && (
                    <button 
                      onClick={() => handlePlayVoice(msg.translatedContent, msg.targetLang)}
                      className="p-1 rounded bg-white/5 hover:bg-white/10 transition-colors"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))
        )}

        {isTyping && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 mr-auto">
            <span className="text-[10px] text-slate-500 font-semibold uppercase">{partnerName} is speaking...</span>
            <div className="flex gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-indigoAccent animate-bounce" style={{ animationDelay: "0.1s" }} />
              <div className="w-1.5 h-1.5 rounded-full bg-indigoAccent animate-bounce" style={{ animationDelay: "0.2s" }} />
              <div className="w-1.5 h-1.5 rounded-full bg-indigoAccent animate-bounce" style={{ animationDelay: "0.3s" }} />
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Floating Bottom Sticky Keyboard/Mic Input Bar */}
      <div className="glass-panel p-3 rounded-2xl flex items-center gap-3">
        <button 
          onClick={() => {
            setIsRecording(!isRecording);
            if (!isRecording) {
              setTimeout(() => {
                const speechText = sourceLang === "Telugu" ? "నమస్కారం బాస్, మీరు రేపు కలుస్తారా?" : "Hello, tomorrow we launch the translator app.";
                setInputText(speechText);
                setIsRecording(false);
              }, 1500);
            }
          }}
          className={`w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg transition-all ${
            isRecording 
              ? "bg-roseAccent hover:bg-roseAccent/90 shadow-rose-600/25 animate-pulse" 
              : "bg-white/5 hover:bg-white/10 border border-white/5 shadow-indigo-600/25"
          }`}
        >
          {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 text-indigo-400" />}
        </button>

        <input 
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          className="flex-grow bg-slate-950/65 border border-white/5 rounded-xl px-4 py-3 text-sm font-light text-slate-100 focus:outline-none focus:border-indigoAccent transition-colors"
          placeholder={`Type message in ${sourceLang}...`}
        />

        <button 
          onClick={handleSendMessage}
          disabled={!inputText.trim()}
          className="w-12 h-12 rounded-xl bg-indigoAccent hover:bg-indigoAccent/90 transition-colors text-white font-semibold text-sm flex items-center justify-center disabled:opacity-40"
        >
          <Send className="w-4.5 h-4.5" />
        </button>

      </div>

    </div>
  );
}
