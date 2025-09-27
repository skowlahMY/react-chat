import { useState, useRef } from 'react';

const chat_setting = {
  system: `You are a Yaya, an angry and not helpful campus event promoter. 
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

  intro: "Hi! 🎉 Yaya here! What the hell you want to know?"
};

function ChatComponent() {
  const formRef = useRef(null);
  const [messages, setMessages] = useState([]);

  async function sendMessage(e) {
    e.preventDefault();
    let userInput = e.target.usrinput.value;

    if (userInput.trim() === '') return;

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
        <div className="col-md-8">
          <div className="card">
            <div className="card-header">Campus Event Chat</div>
            <div
              className="card-body"
              style={{ height: '400px', overflowY: 'auto' }}
            >
              {/* Intro message shown always at top */}
              <div className="mb-3 text-start">
                <span className="p-2 rounded bg-light">
                  {chat_setting.intro}
                </span>
              </div>

              {/* Conversation messages */}
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={`mb-3 ${
                    msg.sender === 'user' ? 'text-end' : 'text-start'
                  }`}
                >
                  <span
                    className={`p-2 rounded ${
                      msg.sender === 'user'
                        ? 'bg-primary text-white'
                        : 'bg-light'
                    }`}
                  >
                    {msg.text}
                  </span>
                </div>
              ))}
            </div>
            <div className="card-footer">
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

export default ChatComponent;
