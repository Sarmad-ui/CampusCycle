
import { useState } from "react";
import axios from "axios";
import { Send, Bot, User, MessageCircle } from "lucide-react";
import "./Chatbot.css";

function Chatbot() {
    const [question, setQuestion] = useState("");
    const [messages, setMessages] = useState([
        {
            role: "assistant",
            text: "Hello! I'm the CampusCycle AI Assistant. Ask me anything about bicycle rental demand, weather factors, or bike-sharing planning."
        }
    ]);
    const [loading, setLoading] = useState(false);

    const sendMessage = async () => {
        if (!question.trim() || loading) return;

        const userQuestion = question;

        setMessages((previous) => [
            ...previous,
            { role: "user", text: userQuestion }
        ]);

        setQuestion("");
        setLoading(true);

        try {
            const response = await axios.post(
                `${import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"}/rag/ask`,
                { question: userQuestion }
            );

            const answer = response.data.answer;

let answerText = "";

if (typeof answer === "string") {
    answerText = answer;
} else if (answer && typeof answer.text === "string") {
    answerText = answer.text;
} else if (Array.isArray(answer)) {
    answerText = answer
        .map((item) => {
            if (typeof item === "string") return item;
            if (item && typeof item.text === "string") return item.text;
            return "";
        })
        .filter(Boolean)
        .join("\n");
} else {
    answerText = "Sorry, I received an unexpected response format.";
}

setMessages((previous) => [
    ...previous,
    {
        role: "assistant",
        text: answerText,
        sources: response.data.sources
    }
]);
        } catch (error) {
            setMessages((previous) => [
                ...previous,
                {
                    role: "assistant",
                    text: "Sorry, I couldn't process your question. Please check whether the backend is running and try again."
                }
            ]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="chatbot-page">

            <div className="chatbot-header">
                <div className="chatbot-icon">
                    <Bot size={25} />
                </div>

                <div>
                    <h2>CampusCycle AI Assistant</h2>
                    <p>Ask questions about bicycle rental demand</p>
                </div>
            </div>

            <div className="chatbot-messages">

                {messages.map((message, index) => (
                    <div
                        key={index}
                        className={`chat-message ${message.role}`}
                    >
                        <div className="message-icon">
                            {message.role === "assistant"
                                ? <Bot size={19} />
                                : <User size={19} />
                            }
                        </div>

                        <div className="message-content">
                            <div className="message-text">
                                {message.text}
                            </div>

                            {message.sources &&
                                message.sources.length > 0 && (
                                <div className="chat-sources">
                                    <strong>Sources:</strong>

                                    {message.sources.map((source, i) => (
                                        <div key={i}>
                                            {source.source}
                                            {source.page != null &&
                                                ` (Page ${source.page})`}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                ))}

                {loading && (
                    <div className="chat-loading">
                        <Bot size={19} />
                        Thinking...
                    </div>
                )}

            </div>

            <div className="chatbot-input-area">

                <input
                    type="text"
                    placeholder="Ask CampusCycle something..."
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") sendMessage();
                    }}
                    disabled={loading}
                />

                <button
                    onClick={sendMessage}
                    disabled={loading || !question.trim()}
                >
                    <Send size={19} />
                </button>

            </div>

        </div>
    );
}

export default Chatbot;
