// Get HTML elements
const chatForm = document.getElementById("chat-form");

const userInput = document.getElementById("user-input");

const chatMessages = document.getElementById("chat-messages");

const sendButton = document.getElementById("send-button");


// Listen for form submission
chatForm.addEventListener("submit", async function(event) {

    // Prevent the page from refreshing
    event.preventDefault();


    // Get the user's message
    const message = userInput.value.trim();


    // Check whether the message is empty
    if (message === "") {
        return;
    }


    // Display the user's message
    const userMessage = document.createElement("div");

    userMessage.className = "user-message";

    userMessage.textContent = message;

    chatMessages.appendChild(userMessage);


    // Clear the input field
    userInput.value = "";


    // Scroll to the latest message
    chatMessages.scrollTop = chatMessages.scrollHeight;


    // Disable the Send button while waiting
    sendButton.disabled = true;

    sendButton.textContent = "Sending...";


    try {

        // Send the message to FastAPI
        const response = await fetch("/chat", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                message: message
            })

        });


        // Check whether the request was successful
        if (!response.ok) {
            throw new Error("Failed to get response from server");
        }


        // Convert the server response into JSON
        const data = await response.json();


        // Create a chatbot message element
        const botMessage = document.createElement("div");

        botMessage.className = "bot-message";

        botMessage.textContent = data.response;


        // Display Gemini's response
        chatMessages.appendChild(botMessage);


        // Scroll to the latest message
        chatMessages.scrollTop = chatMessages.scrollHeight;


    } catch (error) {

        // Display an error message
        const errorMessage = document.createElement("div");

        errorMessage.className = "bot-message";

        errorMessage.textContent = "Sorry, something went wrong. Please try again.";

        chatMessages.appendChild(errorMessage);

        console.error("Error:", error);


    } finally {

        // Enable the Send button again
        sendButton.disabled = false;

        sendButton.textContent = "Send";

        userInput.focus();

    }

});