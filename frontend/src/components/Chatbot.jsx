import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import axiosClient from "../utils/axiosClient";
import { Send } from 'lucide-react';

// Light formatting for model replies: **bold**, `code`, and $math$ (shown as plain mono text)
function formatReply(text) {
    const cleaned = text
        .replace(/\\log/g, 'log')
        .replace(/\\times/g, '×')
        .replace(/\\le(q)?/g, '≤')
        .replace(/\\ge(q)?/g, '≥');
    return cleaned.split(/(\*\*[^*]+\*\*|`[^`]+`|\$[^$\n]+\$)/g).map((part, i) => {
        if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={i}>{formatReply(part.slice(2, -2))}</strong>;
        if (/^`[^`]+`$/.test(part) || /^\$[^$]+\$/.test(part))
            return <code key={i} className="font-mono text-[0.85em] bg-base-300/70 rounded px-1 py-0.5">{part.slice(1, -1)}</code>;
        return part;
    });
}

function Chatbot({problem}) {
    const [messages, setMessages] = useState([
        {
            role: "model",
            parts: [
                { text: "Hi! I'm your coding assistant. Ask me anything about this problem, including hints, approaches, debugging, or time and space complexity." }
            ]
        }
    ]);
    const { register, handleSubmit, reset,formState: {errors} } = useForm();
    const messagesEndRef = useRef(null);
    const [waiting, setWaiting] = useState(false);

    // keep the newest message (or the typing indicator) in view
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, [messages, waiting]);

    const onSubmit = async (data) => {
        
        if (waiting) return;
        setMessages(prev => [...prev, { role: 'user', parts:[{text: data.message}] }]);
        reset();
        setWaiting(true);

        try {
            
            const response = await axiosClient.post("/chatBot/chat", {
                message: data.message,
                problemTitle: problem.title,
                description: problem.description,
                starterCode: problem.starterCode,
                testCases: problem.visibleTestCases
            });

           
            setMessages(prev => [...prev, { 
                role: 'model', 
                parts: [{text : response.data.message || response.data.content}] 
            }]);
        } catch (error) {
            console.error("API Error:", error);
            setMessages(prev => [...prev, { 
                role: 'model', 
                parts: [{text: error.response?.data?.message || "Sorry, I encountered an error. Please try again."}]
            }]);
        } finally {
            setWaiting(false);
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-11rem)] min-h-96 -m-5">
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {messages.map((msg, index) => (
                    <div 
                        key={index} 
                        className={`chat ${msg.role === "user" ? "chat-end" : "chat-start"}`}
                    >
                        <div className={`chat-bubble text-sm whitespace-pre-wrap ${msg.role === 'user' ? 'bg-primary/15 text-base-content' : 'bg-base-200 text-base-content'}`}>
                            {(msg.parts || []).map((part, i) => (
                                <span key={i}>{msg.role === 'user' ? part.text : formatReply(part.text || '')}</span>
                            ))}
                        </div>
                    </div>
                ))}
                {waiting && (
                    <div className="chat chat-start">
                        <div className="chat-bubble bg-base-200 text-base-content/60 text-sm flex items-center gap-2">
                            <span className="loading loading-dots loading-sm" />
                            Thinking…
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <form 
                onSubmit={handleSubmit(onSubmit)} 
                className="p-3 bg-base-100 border-t border-base-300"
            >
                <div className="flex items-center gap-2">
                    <input 
                        placeholder={waiting ? "Waiting for the reply…" : "Ask for a hint, an approach, or help debugging…"}
                        disabled={waiting}
                        className="input input-sm flex-1" 
                        {...register("message", { required: true, minLength: 2 })}
                    />
                    <button 
                        type="submit" 
                        className="btn btn-sm btn-primary btn-square"
                        disabled={waiting || !!errors.message}
                        aria-label="Send"
                    >
                        {waiting ? <span className="loading loading-spinner loading-xs" /> : <Send size={16} />}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default Chatbot;