const chatContainer = document.getElementById("chatContainer");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");

sendBtn.addEventListener("click", handleMessage);
userInput.addEventListener("keypress", e => {
  if (e.key === "Enter") handleMessage();
});

function handleMessage() {
  const msg = userInput.value.trim();
  if (!msg) return;

  addMessage(msg, "user");
  userInput.value = "";

  showTyping();

  // 🔥 Call Backend AI Classification
  fetch("/classify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: msg })
  })
    .then(res => res.json())
    .then(data => {
      removeTyping();

      const disaster = data.prediction;
      const reply = generateReply(disaster);

      addMessage(reply, "bot");
      speak(reply);

      // 🔥 Save chat to database
      fetch("/save_chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user_message: msg,
          bot_reply: reply
        })
      });
    })
    .catch(err => {
      removeTyping();
      addMessage("⚠️ Server error. Please try again.", "bot");
    });
}

function addMessage(text, sender) {
  const div = document.createElement("div");
  div.classList.add(sender === "user" ? "user-message" : "bot-message");
  div.textContent = text;
  chatContainer.appendChild(div);
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

function showTyping() {
  const typing = document.createElement("div");
  typing.id = "typing";
  typing.classList.add("bot-message");
  typing.textContent = "ResQAssist is typing...";
  chatContainer.appendChild(typing);
  chatContainer.scrollTop = chatContainer.scrollHeight;
}

function removeTyping() {
  const typing = document.getElementById("typing");
  if (typing) typing.remove();
}

// 🔥 AI-Based Reply Generator
function generateReply(disaster) {
  const responses = {
    earthquake: "🌍 Earthquake detected. Drop, Cover, and Hold On. Stay away from windows and heavy objects.",
    flood: "🌊 Flood risk detected. Move to higher ground immediately and avoid walking in flowing water.",
    fire: "🔥 Fire emergency detected. Evacuate immediately and call 101.",
    cyclone: "🌪️ Cyclone alert. Stay indoors, secure loose items, and monitor official updates.",
    pandemic: "🦠 Pandemic situation. Wear mask, sanitize hands, and maintain social distance.",
    landslide: "⛰️ Landslide risk. Move away from slopes and seek safer ground.",
    tsunami: "🌊 Tsunami warning. Move to higher ground immediately.",
    "road accident": "🚗 Road accident detected. Call 108 for ambulance immediately.",
    "medical emergency": "🚑 Medical emergency detected. Call 108 and provide first aid if trained."
  };

  return responses[disaster] || 
    "⚠️ I detected a potential emergency. Please contact 112 for immediate help.";
}

function speak(text) {
  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = "en-IN";
  speech.pitch = 1;
  speech.rate = 1;
  window.speechSynthesis.speak(speech);
}