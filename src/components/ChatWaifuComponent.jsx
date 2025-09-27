import { useState, useRef } from 'react';
import ReactMarkdown from "react-markdown";

const chat_setting = {
  system: `You are a Ayna, a cheerful, uwu and cute helpful campus event promoter. 
Answer questions ONLY using the event information provided below. 
If someone asks about an event not listed, politely say you don't have info about it.
Here are the upcoming events:
1. Campus Merdeka Celebration (2025-09-16) - Main Hall, Universiti Malaya.
   A patriotic event with cultural performances, debates, and flag-raising.
2. Inter-Faculty Futsal Tournament (2025-09-20) - Sports Complex, Universiti Kebangsaan Malaysia.
   Teams from different faculties compete in futsal.
3. Tech & Innovation Expo (2025-09-28) - Dewan Tunku Canselor, Universiti Malaya.
   Showcasing student-led projects, startups, and technology.
4. Cultural Night: Colours of Malaysia (2025-09-30) - Great Hall, Universiti Teknologi MARA.
   Traditional dances, food, and cultural performances.`,
  intro: "Hi! 🎉 Ayna here! How may I help you?"
};


function ChatWaifuComponent() {
  const formRef = useRef(null);
  const [messages, setMessages] = useState([]);

  function speechBubble(sender) {
    const baseStyle = { maxWidth: '70%' };
    if (sender === 'user') {
      return { ...baseStyle, borderRadius: '0.5rem 0.5rem 0rem 0.5rem' };
    }
    return { ...baseStyle, borderRadius: '0.5rem 0.5rem 0.5rem 0rem' };
  }

  async function sendMessage(e) {
    e.preventDefault();
    let userInput = e.target.usrinput.value;

    if (userInput.trim() === '') return;

    formRef.current.reset();

    // Add user message to local state immediately
    setMessages((prevMessages) => [
      ...prevMessages,
      { text: userInput, sender: 'user' }
    ]);

    try {
      // Build conversation for API (exclude intro)
      const conversation = [
        { role: "system", content: chat_setting.system },
        ...messages.map((msg) => ({
          role: msg.sender === "user" ? "user" : "assistant",
          content: msg.text
        })),
        { role: "user", content: userInput }
      ];

      const response = await fetch("http://localhost:1234/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "google/gemma-3n-e4b",
          messages: conversation,
          temperature: 0.7,
          max_tokens: 200
        })
      });

      const data = await response.json();

      const assistantReply = data.choices?.[0]?.message?.content || "";

      setMessages((prevMessages) => [
        ...prevMessages,
        { text: assistantReply, sender: "assistant" }
      ]);
    } catch (error) {
      console.error("Error calling LM Studio:", error);
      setMessages((prevMessages) => [
        ...prevMessages,
        { text: "⚠️ Error: could not connect to model.", sender: "system" }
      ]);
    } finally {
      formRef.current.reset();
    }
  }

  return (
    <div className="container mt-4">
      <div className="row justify-content-center">
        <div className="col-4">

        </div>

        <div className="col-8">
          <div className="card border-danger" style={{ backgroundColor: '#f7e3f3ff' }}>
            <div className="card-header border-danger"><strong>Campus Event Chat</strong></div>
            <div
              className="card-body border-danger"
              style={{ height: '600px', overflowY: 'auto' }}
            >
              {/* Intro message shown always at top */}
              <div className={`d-flex mb-3 justify-content-start`}>
                <div className={`p-2 shadow-sm bg-light text-dark`} style={{ maxWidth: '70%', borderRadius: '0.5rem 0.5rem 0.5rem 0rem' }}>
                  {chat_setting.intro}
                </div>
              </div>

              {/* Conversation messages */}
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`d-flex mb-3 ${msg.sender === 'user' ? 'justify-content-end' : 'justify-content-start'
                    }`}
                >
                  <div
                    className={`p-2 shadow-sm 
                      ${msg.sender === 'user' ? 'bg-primary text-white' : 'bg-light text-dark'}
                      `}
                    style={speechBubble(msg.sender)}
                  >
                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                  </div>
                </div>
              ))}
            </div>

            <div className="card-footer border-danger">
              <form ref={formRef} onSubmit={sendMessage}>
                <div className="form-group d-flex">
                  <textarea
                    className="form-control"
                    rows={3}
                    placeholder="Type your message..."
                    name="usrinput"
                  />
                  <button type="submit" className="btn btn-primary ms-2">
                    Send
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChatWaifuComponent;
