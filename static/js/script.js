console.log("AI CHATBOT - Updated JavaScript V2 Loaded");
// ======================================
// 1. Get HTML Elements
// ======================================

const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");
const chatMessages = document.getElementById("chat-messages");
const sendButton = document.getElementById("send-button");

const sidebar = document.getElementById("sidebar");
const toggleSidebar = document.getElementById("toggle-sidebar");
const closeSidebar = document.getElementById("close-sidebar");

const newChatButton = document.getElementById("new-chat");
const chatHistory = document.getElementById("chat-history");


// ======================================
// 2. Sidebar Toggle
// ======================================

toggleSidebar.addEventListener("click", function () {

    sidebar.classList.toggle("hidden");

});

closeSidebar.addEventListener("click", function () {

    sidebar.classList.add("hidden");

});

if (window.innerWidth <= 600) {
    sidebar.classList.add("hidden");
}


// ======================================
// 3. Load Saved Chat History
// ======================================

let chats = JSON.parse(
    localStorage.getItem("honey-ai-chats") || "[]"
);

let currentChatId = null;
let sending = false;


// ======================================
// 4. Save Chat History
// ======================================

function saveChats() {

    localStorage.setItem(
        "honey-ai-chats",
        JSON.stringify(chats)
    );

}


// ======================================
// 5. Welcome Screen
// ======================================

function showWelcome() {

    chatMessages.innerHTML = `
        <div class="welcome">
            <h1>How can I help you today?</h1>
            <p>Ask questions, learn and explore.</p>
        </div>
    `;

}


// ======================================
// 6. New Chat
// ======================================

newChatButton.addEventListener("click", function () {

    currentChatId = null;

    showWelcome();

    renderHistory();

    userInput.value = "";

    userInput.focus();

});


// ======================================
// 7. Display Messages
// ======================================

function addMessage(role, text) {

    const messageElement = document.createElement("div");

    if (role === "user") {

        messageElement.className = "user-message";

    } else {

        messageElement.className = "bot-message";

    }

    messageElement.textContent = text;

    chatMessages.appendChild(messageElement);

    chatMessages.scrollTop = chatMessages.scrollHeight;

    return messageElement;

}


// ======================================
// 8. Display Chat History
// ======================================

function renderHistory() {

    chatHistory.innerHTML = "";

    if (chats.length === 0) {

        chatHistory.innerHTML = `
            <p class="empty-history">
                No conversations yet
            </p>
        `;

        return;
    }

    chats.forEach(function (chat) {

        const historyItem = document.createElement("div");

        historyItem.className = "history-item";

        if (chat.id === currentChatId) {
            historyItem.classList.add("active");
        }

        // Chat title

        const title = document.createElement("button");

        title.className = "history-title";

        title.textContent = chat.title;

        title.addEventListener("click", function () {

            openChat(chat.id);

        });


        // Delete button

        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";

        deleteButton.textContent = "✕";

        deleteButton.setAttribute("aria-label", "Delete chat");

        deleteButton.addEventListener("click", function () {

            deleteChat(chat.id);

        });


        historyItem.appendChild(title);

        historyItem.appendChild(deleteButton);

        chatHistory.appendChild(historyItem);

    });

}


// ======================================
// 9. Open Previous Chat
// ======================================

function openChat(id) {

    const chat = chats.find(function (chat) {

        return chat.id === id;

    });

    if (!chat) {
        return;
    }

    currentChatId = id;

    chatMessages.innerHTML = "";

    chat.messages.forEach(function (message) {

        addMessage(message.role, message.text);

    });

    renderHistory();

    if (window.innerWidth <= 600) {
        sidebar.classList.add("hidden");
    }

}


// ======================================
// 10. Delete Chat
// ======================================

function deleteChat(id) {

    chats = chats.filter(function (chat) {

        return chat.id !== id;

    });

    saveChats();

    if (currentChatId === id) {

        currentChatId = null;

        showWelcome();

    }

    renderHistory();

}


// ======================================
// 11. Send Message to FastAPI
// ======================================

chatForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const message = userInput.value.trim();

    if (message === "" || sending) {
        return;
    }


    // Create a new conversation

    if (currentChatId === null) {

        const newChat = {

            id: crypto.randomUUID(),

            title: message.slice(0, 40),

            messages: []

        };

        chats.unshift(newChat);

        currentChatId = newChat.id;

        chatMessages.innerHTML = "";

    }


    // Find current conversation

    const chat = chats.find(function (chat) {

        return chat.id === currentChatId;

    });

    const requestChatId = chat.id;


    // Save user message

    chat.messages.push({

        role: "user",

        text: message

    });

    saveChats();

    renderHistory();

    addMessage("user", message);

    userInput.value = "";


    // Disable send button

    sending = true;

    sendButton.disabled = true;

    sendButton.textContent = "...";


    // Loading message

    const loadingMessage = addMessage(
        "bot",
        "Thinking..."
    );


    try {

        // Send request to FastAPI

        const response = await fetch("/chat", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                message: message
            })

        });


        if (!response.ok) {

            throw new Error("Failed to get response");

        }


        const data = await response.json();

        const answer = data.response || "No response received.";


        // Remove loading message

        loadingMessage.remove();


        // Find the conversation that sent the request

        const savedChat = chats.find(function (chat) {

            return chat.id === requestChatId;

        });


        // Save Gemini response

        if (savedChat) {

            savedChat.messages.push({

                role: "bot",

                text: answer

            });

            saveChats();


            // Display only in the correct conversation

            if (currentChatId === requestChatId) {

                addMessage("bot", answer);

            }

        }

    } catch (error) {

        loadingMessage.remove();

        if (currentChatId === requestChatId) {

            addMessage(
                "bot",
                "Sorry, something went wrong. Please try again."
            );

        }

        console.error("Error:", error);

    } finally {

        sending = false;

        sendButton.disabled = false;

        sendButton.textContent = "↑";

        userInput.focus();

    }

});


// ======================================
// 12. Initialize Application
// ======================================

showWelcome();

renderHistory();
