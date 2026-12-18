const conversationList = document.getElementById("conversationList");
const chatWindow = document.getElementById("chatWindow");
const chatPersonName = document.getElementById("chatPersonName");
const chatMessages = document.getElementById("chatMessages");
const chatInput = document.getElementById("chatInput");
const sendMessage = document.getElementById("sendMessage");
const backButton = document.getElementById("backToConversations");

const messageSearch = document.getElementById("messageSearch");
const messageSearchButton = document.getElementById("messageSearchButton");
const noMessageResults = document.getElementById("noMessageResults");

let currentPerson = "";

const starterMessages = {
    Priya: ["Hey! How are you?"],
    Anu: ["See you tomorrow!"],
    Rahul: ["Thanks for sharing!"],
    David: ["That looks amazing!"]
};

const automaticReplies = {
    Priya: [
        "Hey! I'm doing great. How are you?",
        "That's nice! 😊",
        "Tell me more!",
        "Haha! That's interesting!"
    ],

    Anu: [
        "Really? That's great!",
        "Okay! See you soon 😊",
        "Sounds good!",
        "Thank you!"
    ],

    Rahul: [
        "You're welcome!",
        "Glad you liked it!",
        "That's awesome!",
        "Let's catch up soon!"
    ],

    David: [
        "Thank you so much!",
        "I'm happy you liked it!",
        "That's amazing!",
        "Haha! Yes!"
    ]
};

const defaultReplies = [
    "Hey! 😊",
    "I'm good. How are you?",
    "That's nice!",
    "Tell me more!",
    "Haha! That's interesting!",
    "Sounds great! 😊"
];
const personAvatars = {
    Anu: "👩‍🦰",
    Arjun: "👨",
    Meena: "👩",
    Priya: "👩",
    Rahul: "👨",
    David: "🧑",
    Sneha: "👩",
    Karthik: "👨",
    Nisha: "👩",
    Aditya: "👨"
};

let savedChats = {};

function loadChats() {
    try {
        savedChats = JSON.parse(
            localStorage.getItem("socialSpaceChats")
        ) || {};
    } catch (error) {
        savedChats = {};
    }
    let changed = false;

    Object.keys(savedChats).forEach(name => {
        savedChats[name].forEach(message => {
            if (!message.timestamp) {
                message.timestamp = Date.now();
                changed = true;
            }
        });
    });

    if (changed) {
        saveChats();
    }
}

function saveChats() {
    localStorage.setItem(
        "socialSpaceChats",
        JSON.stringify(savedChats)
    );
}

loadChats();

let following = [];

function loadFollowing() {
    try {
        following = JSON.parse(
            localStorage.getItem("socialSpaceFollowing")
        ) || [];

        if (!Array.isArray(following)) {
            following = [];
        }
    } catch (error) {
        following = [];
    }
}

loadFollowing();

function isFollowing(personName) {
    loadFollowing();
    return following.includes(personName);
}

function formatMessageTime(timestamp) {

    if (!timestamp) return "";

    const difference = Math.max(0, Date.now() - timestamp);

    const minutes = Math.floor(difference / 60000);
    const hours = Math.floor(difference / 3600000);
    const days = Math.floor(difference / 86400000);

    if (minutes < 1) {
        return "Just now";
    }

    if (minutes < 60) {
        return minutes + " min";
    }

    if (hours < 24) {
        return hours + " hr";
    }

    return days + (days === 1 ? " day" : " days");
}


function createConversationRow(name) {

    const person = document.createElement("div");
    person.className = "message-person";
    person.dataset.name = name;

    const avatar = document.createElement("div");
    avatar.className = "person-avatar";
    avatar.textContent = personAvatars[name] || "👤";

    avatar.style.width = "60px";
    avatar.style.height = "60px";
    avatar.style.minWidth = "60px";
    avatar.style.borderRadius = "50%";
    avatar.style.background = "#f0e7ff";
    avatar.style.display = "flex";
    avatar.style.alignItems = "center";
    avatar.style.justifyContent = "center";
    avatar.style.fontSize = "25px";
    avatar.style.flexShrink = "0";

    const info = document.createElement("div");
    info.className = "person-info";

    const personName = document.createElement("h4");
    personName.textContent = name;

    const preview = document.createElement("p");
    preview.className = "conversation-preview";

    const time = document.createElement("span");
    time.className = "conversation-time";

    info.appendChild(personName);
    info.appendChild(preview);

    person.appendChild(avatar);
    person.appendChild(info);
    person.appendChild(time);

    return person;
}

function updateConversationPreview(name) {

    const person = Array.from(
        conversationList.querySelectorAll(".message-person")
    ).find(item => item.dataset.name === name);

    if (!person) return;

    const preview = person.querySelector(
        ".conversation-preview, .person-info p"
    );

    const time = person.querySelector(
        ".conversation-time, span"
    );

    const messages = savedChats[name] || [];

    if (messages.length > 0) {

        const latestMessage = messages[messages.length - 1];

        if (preview) {
            preview.textContent = latestMessage.text;
        }

        if (time) {
            time.textContent = formatMessageTime(
                latestMessage.timestamp
            );
        }

    } else {

        if (preview) {
            preview.textContent = "Start a conversation";
        }

        if (time) {
            time.textContent = "";
        }
    }
}

function updateAllConversationTimes() {

    const people = conversationList.querySelectorAll(".message-person");

    people.forEach(person => {
        updateConversationPreview(person.dataset.name);
    });
}
setInterval(updateAllConversationTimes, 60000);

function addFollowedPeople() {

    loadFollowing();
    loadChats();

    const peopleToShow = [
        ...new Set([
            ...following,
            ...Object.keys(savedChats)
        ])
    ];

    peopleToShow.forEach(name => {

        if (!name || typeof name !== "string") {
            return;
        }

        const existingPerson = Array.from(
            conversationList.querySelectorAll(".message-person")
        ).some(person => person.dataset.name === name);

        if (existingPerson) {
            updateConversationPreview(name);
            return;
        }

        const person = createConversationRow(name);

        if (noMessageResults) {
            conversationList.insertBefore(person, noMessageResults);
        } else {
            conversationList.appendChild(person);
        }

        updateConversationPreview(name);
    });
}

const permissionNotice = document.createElement("p");

permissionNotice.textContent =
    "You unfollowed this person. Follow them again to send messages.";

permissionNotice.style.display = "none";
permissionNotice.style.color = "#a04444";
permissionNotice.style.background = "#fff0f0";
permissionNotice.style.padding = "10px";
permissionNotice.style.borderRadius = "8px";
permissionNotice.style.margin = "10px 0";
permissionNotice.style.fontSize = "13px";

const chatInputArea = document.querySelector(".chat-input-area");

if (chatInputArea) {
    chatWindow.insertBefore(permissionNotice, chatInputArea);
}

function updateMessagePermission() {

    if (!currentPerson) return;

    const allowed = isFollowing(currentPerson);

    chatInput.disabled = !allowed;
    sendMessage.disabled = !allowed;

    permissionNotice.style.display =
        allowed ? "none" : "block";

    chatInput.placeholder = allowed
        ? "Type a message..."
        : "Follow this person to send messages";

    chatInput.style.opacity = allowed ? "1" : "0.6";
    sendMessage.style.opacity = allowed ? "1" : "0.6";

    chatInput.style.cursor = allowed ? "text" : "not-allowed";
    sendMessage.style.cursor = allowed ? "pointer" : "not-allowed";
}

function searchConversations() {

    const searchText = messageSearch.value.trim().toLowerCase();

    const people = conversationList.querySelectorAll(".message-person");
    let visibleCount = 0;

    people.forEach(person => {

        const personName = person.dataset.name.toLowerCase();

        if (personName.includes(searchText)) {
            person.style.display = "flex";
            visibleCount++;
        } else {
            person.style.display = "none";
        }
    });

    noMessageResults.style.display =
        visibleCount === 0 ? "block" : "none";
}

messageSearch.addEventListener("input", searchConversations);
messageSearchButton.addEventListener("click", searchConversations);

messageSearch.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        searchConversations();
    }
});

function openChat(name) {

    if (!name) return;

    currentPerson = name;

    if (!savedChats[name]) {

        savedChats[name] = (starterMessages[name] || []).map(message => ({
            text: message,
            type: "received",
            timestamp: Date.now()
        }));

        saveChats();
    }

    conversationList.style.display = "none";
    chatWindow.style.display = "block";

    chatPersonName.textContent = name;

    displayMessages();
    updateMessagePermission();

    if (isFollowing(name)) {
        chatInput.focus();
    }
}

function displayMessages() {

    chatMessages.innerHTML = "";

    const messages = savedChats[currentPerson] || [];

    messages.forEach(message => {

        const bubble = document.createElement("div");

        bubble.className = "chat-bubble " +
            (message.type === "sent"
                ? "sent-message"
                : "received-message");

        bubble.textContent = message.text;

        chatMessages.appendChild(bubble);
    });

    chatMessages.scrollTop = chatMessages.scrollHeight;

    updateConversationPreview(currentPerson);
}

function createMessageNotification(personName) {

    let notifications = [];

    try {
        notifications = JSON.parse(
            localStorage.getItem("socialSpaceNotifications")
        ) || [];
    } catch (error) {
        notifications = [];
    }

    notifications.unshift({
        icon: "💬",
        message: `<strong>${personName}</strong> sent you a message.`,
        time: "Just now",
        unread: true
    });

    localStorage.setItem(
        "socialSpaceNotifications",
        JSON.stringify(notifications)
    );
}
function sendChatMessage() {

    const message = chatInput.value.trim();

    if (message === "" || currentPerson === "") {
        return;
    }

    if (!isFollowing(currentPerson)) {
        updateMessagePermission();
        return;
    }

    const personName = currentPerson;

    if (!savedChats[personName]) {
        savedChats[personName] = [];
    }

    savedChats[personName].push({
        text: message,
        type: "sent",
        timestamp: Date.now()
    });

    saveChats();

    chatInput.value = "";

    displayMessages();
    setTimeout(() => {

        if (!isFollowing(personName)) {

            if (currentPerson === personName) {
                updateMessagePermission();
            }

            return;
        }

        const replies = automaticReplies[personName] || defaultReplies;

        const receivedCount = savedChats[personName].filter(
            message => message.type === "received"
        ).length;

        const reply = replies[
            receivedCount % replies.length
        ];

        savedChats[personName].push({
            text: reply,
            type: "received",
            timestamp: Date.now()
        });

        saveChats();

        createMessageNotification(personName);

        updateConversationPreview(personName);

        if (currentPerson === personName) {
            displayMessages();
        }

    }, 1200);
}

conversationList.addEventListener("click", event => {

    const person = event.target.closest(".message-person");

    if (!person) return;

    openChat(person.dataset.name);
});

sendMessage.addEventListener("click", sendChatMessage);

chatInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        sendChatMessage();
    }
});
backButton.addEventListener("click", () => {

    chatWindow.style.display = "none";
    conversationList.style.display = "block";

    currentPerson = "";

    permissionNotice.style.display = "none";

    searchConversations();
});
const followButtons = document.querySelectorAll(".followButton");

function updateFollowButtons() {

    loadFollowing();

    followButtons.forEach(button => {

        const personName = button.parentElement
            .querySelector(".person-info h4")
            .textContent.trim();

        button.textContent = following.includes(personName)
            ? "Following"
            : "Follow";
    });

    addFollowedPeople();

    searchConversations();

    if (currentPerson) {
        updateMessagePermission();
    }
}

updateFollowButtons();


followButtons.forEach(button => {

    button.addEventListener("click", () => {

        const personName = button.parentElement
            .querySelector(".person-info h4")
            .textContent.trim();

        loadFollowing();

        if (following.includes(personName)) {

            following = following.filter(name => name !== personName);

        } else {

            following.push(personName);
        }

        localStorage.setItem(
            "socialSpaceFollowing",
            JSON.stringify(following)
        );

        updateFollowButtons();
    });
});

const urlParams = new URLSearchParams(window.location.search);
const selectedPerson = urlParams.get("person");

if (selectedPerson) {

    addFollowedPeople();

    const personExists = Array.from(
        conversationList.querySelectorAll(".message-person")
    ).some(person => person.dataset.name === selectedPerson);

    if (personExists) {
        openChat(selectedPerson);
    }
}

window.addEventListener("storage", event => {

    if (event.key === "socialSpaceFollowing") {
        updateFollowButtons();
    }

    if (event.key === "socialSpaceChats") {
        loadChats();
        addFollowedPeople();
        searchConversations();

        if (currentPerson) {
            displayMessages();
        }
    }
});






