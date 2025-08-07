
document.addEventListener('DOMContentLoaded', () => {

    // --- ELEMENT SELECTORS (Updated to match profit-loss.html) ---
    const chatbotSider = document.getElementById('chatbotSider');
    const chatbotCloseButton = document.querySelector('.chatbot-close'); // Using class from profit-loss.html
    const chatHistoryDiv = document.getElementById('chatHistory'); // Corrected ID from profit-loss.html
    const chatInput = document.getElementById('chatInput'); // Corrected ID from profit-loss.html
    const sendButton = document.querySelector('.send-btn'); // Using class from profit-loss.html
    // const suggestionButtons = document.querySelectorAll('.suggestion'); // No suggestion buttons in profit-loss.html

    // --- CHAT WIDGET UI LOGIC (Updated to match profit-loss.html) ---

    // These event listeners are now handled in the <script> block of profit-loss.html for consistency with other UI toggles.
    // If you prefer all UI logic here, you can move them.
    // if (chatToggleButton && aiChatWidget) { ... }
    // if (closeChatButton && aiChatWidget) { ... }
    // if (themeToggle) { ... } // Not present in profit-loss.html


    // --- AI ASSISTANT CORE LOGIC ---

    // --- MOCK DATA & API CONFIGURATION ---
    const MOCK_USER_ID = 'user_123';
    const mockDatabase = {
        users: { 'user_123': { name: 'Alex', joinDate: '2024-05-15', coins: 1250, level: 15 } },
        website: { totalUsers: 5432, dailyActiveUsers: 1234, platformVersion: 'v2.5.1' }
    };

    // IMPORTANT: Replace with your actual Google AI Gemini API key
    // Corrected API_URL to use backticks for template literals
    const API_KEY = "AIzaSyBS7z4U-SqHdpmWwkgZdD191b2EunpWYBc"; 
    const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`; // Corrected

    // Define the functions the AI can call
    const tools = [{
        functionDeclarations: [
            { name: "get_coin_statistics", description: "Get the coin balance and level for the current user.", parameters: { type: "OBJECT", properties: {} } },
            { name: "get_account_info", description: "Get the account name and join date for the current user.", parameters: { type: "OBJECT", properties: {} } },
            { name: "get_website_stats", description: "Get general website statistics.", parameters: { type: "OBJECT", properties: {} } }
        ]
    }];

    // Map function names to their actual implementations
    const availableFunctions = {
        get_coin_statistics: () => mockDatabase.users[MOCK_USER_ID],
        get_account_info: () => mockDatabase.users[MOCK_USER_ID],
        get_website_stats: () => mockDatabase.website,
    };

    // The initial system prompt to guide the AI's behavior
    const systemPrompt = "You are MasterControl AI, a helpful assistant. You have two modes: 1. Tool Mode: For questions about user accounts or website stats, use the provided functions. 2. Conversational Mode: For ALL other questions, answer directly as a helpful AI. If a question doesn't match a tool, you MUST switch to Conversational Mode.";
    
    // Initialize the chat history with the system prompt and a default response
    let chatHistory = [
        { role: "user", parts: [{ text: systemPrompt }] },
        { role: "model", parts: [{ text: "Understood! I'm ready to help with platform-specific tasks and general questions." }] }
    ];

    // --- EVENT LISTENERS (Updated to use correct elements) ---
    if (sendButton) { // Ensure button exists before adding listener
        sendButton.addEventListener('click', handleSendMessage);
    }
    
    if (chatInput) { // Ensure input exists before adding listener
        chatInput.addEventListener('keydown', (e) => { 
            if (e.key === 'Enter' && !e.shiftKey) { // Prevent new line on Enter, allow Shift+Enter
                e.preventDefault(); 
                handleSendMessage(); 
            } 
        });
    }
    
    // if (suggestionButtons) { // Keep if you add them to HTML
    //     suggestionButtons.forEach(button => {
    //         button.addEventListener('click', () => {
    //             chatInput.value = button.textContent; // Use chatInput
    //             handleSendMessage();
    //         });
    //     });
    // }

    // --- CORE FUNCTIONS ---

    /**
     * Handles sending a user's message to the AI and processing the response.
     */
    async function handleSendMessage() {
        const message = chatInput.value.trim(); // Use chatInput
        if (!message) return; // Don't send empty messages

        addMessage(message, 'user');
        chatInput.value = ''; // Use chatInput
        addMessage('...', 'loading'); // Show a loading indicator

        chatHistory.push({ role: "user", parts: [{ text: message }] });

        // Call the Gemini API with the current chat history and available tools
        const response = await callGeminiAPI(chatHistory, tools);
        const functionCall = response?.candidates?.[0]?.content?.parts?.[0]?.functionCall;

        if (functionCall) {
            // If the AI wants to call a function
            const { name } = functionCall;
            if (availableFunctions[name]) {
                const functionResult = availableFunctions[name]();
                chatHistory.push({ role: "model", parts: [{ functionCall }] });
                chatHistory.push({ role: "function", parts: [{ functionResponse: { name, response: functionResult } }] });
                
                // Call the API again with the function result to get a natural language response
                const finalResponse = await callGeminiAPI(chatHistory, tools);
                processFinalResponse(finalResponse);
            } else { 
                addMessage(`Error: Function "${name}" not found.`, 'ai-error'); // Corrected string interpolation
            }
        } else {
            // If the AI gives a direct text response
            processFinalResponse(response);
        }
    }
    
    /**
     * Processes the final text response from the AI and adds it to the chat.
     * @param {object} response - The response object from the Gemini API.
     */
    function processFinalResponse(response) {
        removeLoadingMessage();
        const lastMessage = response?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (lastMessage) {
            addMessage(lastMessage, 'ai');
            chatHistory.push({ role: "model", parts: [{ text: lastMessage }] });
        } else {
            addMessage("Sorry, I couldn't get a response. Please check your API Key or the API response in the console.", 'ai-error');
            console.error("API Error or Empty Response:", response);
        }
    }

    /**
     * Makes a fetch call to the Gemini API.
     * @param {Array} history - The chat history array.
     * @param {Array|null} activeTools - The tools to make available to the AI.
     * @returns {Promise<object|null>} The JSON response from the API or null on error.
     */
    async function callGeminiAPI(history, activeTools) {
        if (!API_KEY || API_KEY === "YOUR_GEMINI_API_KEY_HERE") {
            removeLoadingMessage();
            addMessage("API Key is missing. Please add it to the api.js file.", 'ai-error'); // Corrected filename reference
            return null;
        }
        const requestBody = { contents: history };
        if (activeTools) {
             requestBody.tools = activeTools;
        }

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestBody),
            });
            if (!response.ok) {
                const errorBody = await response.json();
                throw new Error(`API Error: ${response.status} - ${errorBody.error.message}`); // Corrected string interpolation
            }
            return await response.json();
        } catch (error) {
            removeLoadingMessage();
            addMessage(`Error: ${error.message}. Check console for details.`, 'ai-error'); // Corrected string interpolation
            console.error("Fetch Error:", error);
            return null;
        }
    }

    /**
     * Adds a new message to the chat box UI.
     * @param {string} text - The message text.
     * @param {string} sender - 'user', 'ai', 'loading', or 'ai-error'.
     */
    const addMessage = (text, sender) => {
        const messageElement = document.createElement('div');
        // Changed classes to match your CSS for chat messages
        messageElement.classList.add('chat-message', sender === 'user' ? 'user' : 'bot'); 
        
        const chatBubble = document.createElement('div');
        chatBubble.classList.add('chat-bubble');

        // Basic Markdown-like formatting for bold and newlines
        // The original regex had a problem with `//g` which would replace all slashes. 
        // Assuming you meant `**bold**` or `*italic*` style markdown which isn't fully robust here, 
        // but adjusting based on provided regex to avoid the slash issue.
        // If you intended specific markdown for bullet points, that needs a more robust parser.
        let formattedText = text.replace(/\\(.?)\\/g, '<strong>$1</strong>').replace(/\n/g, '<br>');
        chatBubble.innerHTML = formattedText;
        messageElement.appendChild(chatBubble); // Append bubble to message element

        if (sender === 'loading') {
            messageElement.id = 'loading-message';
        }
        chatHistoryDiv.appendChild(messageElement); // Use chatHistoryDiv
        chatHistoryDiv.scrollTop = chatHistoryDiv.scrollHeight; // Auto-scroll to the bottom
    };

    /**
     * Removes the loading indicator message from the chat box.
     */
    const removeLoadingMessage = () => {
        const loadingElement = document.getElementById('loading-message');
        if (loadingElement) loadingElement.remove();
    };

    // Add the initial greeting message from the AI when the chat loads
    addMessage('Hello! How can I help you today?', 'ai'); // Changed sender to 'ai' as it's the bot's initial message

    let currentModuleIndex = 0;
    const modules = [
        { id: 'videos-blog-content', locked: false },
        { id: 'important-terms-content', locked: false },
        { id: 'important-formulae-content', locked: false },
        { id: 'quick-tips-content', locked: true },
        { id: 'question-variety-content', locked: true }
    ];
    let coins = 0;

    window.handleStepUp = function() {
        // If the current module is the last unlocked one (Important Formulae), show locked modal
        if (currentModuleIndex === 2) {
            showXpRequiredModal();
            return;
        }
        // Otherwise, if there is a next module, step up and show congratulations
        if (currentModuleIndex < 2) {
            currentModuleIndex++;
            coins += 20;
            showModule(currentModuleIndex);
            showCongratulationsModal();
        }
    };

    function showModule(index) {
        modules.forEach((mod, i) => {
            const section = document.getElementById(mod.id);
            if (section) {
                section.classList.toggle('active', i === index);
            }
        });
    }

    function showCongratulationsModal() {
        const modal = document.getElementById('congratulationsModal');
        modal.querySelector('h2').textContent = '🎉 Congratulations!';
        modal.querySelector('p').textContent = `You've completed this module!`;
        modal.querySelector('.xp-earned span').textContent = `You've earned 20 coins!`;
        modal.style.display = 'flex';
    }

    function showXpRequiredModal() {
        const modal = document.getElementById('xpRequiredModal');
        modal.querySelector('h2').textContent = '🔒 Module Locked';
        modal.querySelector('p').textContent = 'You need more coins to unlock the next module.';
        modal.querySelector('.xp-earned span').textContent = 'You need 100 coins more to unlock this module!';
        modal.style.display = 'flex';
    }

    window.closeCongratulationsModal = function() {
        document.getElementById('congratulationsModal').style.display = 'none';
    };
    window.closeXpRequiredModal = function() {
        document.getElementById('xpRequiredModal').style.display = 'none';
    };

    // Show the first module on load
    showModule(currentModuleIndex);
});
