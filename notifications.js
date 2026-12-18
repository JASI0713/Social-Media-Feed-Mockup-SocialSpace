const notificationList = document.getElementById("notificationList");
const markAllReadButton = document.getElementById("markAllRead");
const clearAllButton = document.getElementById("clearAllNotifications");
const notificationSearch = document.getElementById("notificationSearch");
const notificationSearchButton = document.getElementById("notificationSearchButton");
function getNotificationSettings() {
    try {
        return JSON.parse(
            localStorage.getItem("socialSpaceNotificationSettings")
        ) || {
            likes: true,
            comments: true,
            follows: true,
            messages: true
        };

    } catch (error) {
        return {
            likes: true,
            comments: true,
            follows: true,
            messages: true
        };
    }
}

function getNotificationType(notification) {

    const message = notification.message
        .replace(/<[^>]*>/g, "")
        .toLowerCase();

    if (
        notification.type === "like" ||
        notification.icon === "❤️" ||
        message.includes("liked your post")
    ) {
        return "likes";
    }

    if (
        notification.type === "comment" ||
        message.includes("commented on your post") ||
        message.includes("commented on")
    ) {
        return "comments";
    }

    if (
        notification.type === "follow" ||
        message.includes("started following you") ||
        message.includes("followed you")
    ) {
        return "follows";
    }

    if (
        notification.type === "message" ||
        notification.icon === "💬" ||
        message.includes("sent you a message") ||
        message.includes("messaged you")
    ) {
        return "messages";
    }

    return "other";
}

function formatNotificationTime(timestamp) {

    const currentTime = Date.now();

    const difference = Math.max(0, currentTime - timestamp);

    const minutes = Math.floor(difference / 60000);

    if (minutes < 1) {
        return "Just now";
    }

    if (minutes < 60) {
        return `${minutes} min`;
    }

    const hours = Math.floor(minutes / 60);

    if (hours < 24) {
        return `${hours} hr`;
    }

    const days = Math.floor(hours / 24);

    return days === 1 ? "1 day" : `${days} days`;
}

let notifications = [];

try {

    const savedNotifications = localStorage.getItem(
        "socialSpaceNotifications"
    );

    if (savedNotifications) {

        notifications = JSON.parse(savedNotifications);

        if (!Array.isArray(notifications)) {
            notifications = [];
        }

    } else {

        notifications = Array.from(
            notificationList.querySelectorAll(".notification-item")
        ).map(item => ({

            icon: item.querySelector(".notification-icon")?.textContent || "🔔",

            message: item.querySelector(".notification-info p")?.innerHTML || "",

            time: item.querySelector(".notification-info span")?.textContent || "Just now",

            timestamp: Date.now(),

            unread: item.classList.contains("unread")

        }));

        saveNotifications();
    }

    let updated = false;

    notifications.forEach(notification => {

        if (
            !Number.isFinite(Number(notification.timestamp)) ||
            Number(notification.timestamp) <= 0
        ) {
            notification.timestamp = Date.now();
            updated = true;
        }

    });

    if (updated) {
        saveNotifications();
    }

} catch (error) {

    notifications = [];

}

function saveNotifications() {

    localStorage.setItem(
        "socialSpaceNotifications",
        JSON.stringify(notifications)
    );

}
function isNotificationEnabled(notification) {

    const settings = getNotificationSettings();

    const type = getNotificationType(notification);

    if (type === "other") {
        return true;
    }

    return settings[type] !== false;

}

function updateNotificationTimes() {

    const notificationItems = notificationList.querySelectorAll(
        ".notification-item"
    );

    notificationItems.forEach(item => {

        const index = Number(item.dataset.notificationIndex);

        const notification = notifications[index];

        if (!notification) {
            return;
        }

        const timeElement = item.querySelector(
            ".notification-info span"
        );

        if (timeElement) {

            timeElement.textContent = formatNotificationTime(
                Number(notification.timestamp)
            );

        }

    });

}

function displayNotifications(searchText = "") {

    notificationList.innerHTML = "";

    const searchValue = searchText.trim().toLowerCase();

    const visibleNotifications = notifications
        .map((notification, index) => ({
            notification,
            index
        }))
        .filter(item => {
            return isNotificationEnabled(item.notification);
        });

    const filteredNotifications = visibleNotifications.filter(item => {

        const message = item.notification.message
            .replace(/<[^>]*>/g, "")
            .toLowerCase();

        return message.includes(searchValue);

    });

    if (filteredNotifications.length === 0) {

        notificationList.innerHTML = `
            <p class="empty-notifications">
                No notifications to show.
            </p>
        `;

        return;
    }

    filteredNotifications.forEach(({ notification, index }) => {

        const item = document.createElement("div");

        item.className = "notification-item";

        item.dataset.notificationIndex = index;

        if (notification.unread) {
            item.classList.add("unread");
        }

        item.innerHTML = `
            <div class="notification-icon">
                ${notification.icon}
            </div>

            <div class="notification-info">
                <p>${notification.message}</p>
                <span>${formatNotificationTime(
                    Number(notification.timestamp)
                )}</span>
            </div>
        `;

        item.addEventListener("click", () => {

            notification.unread = false;

            saveNotifications();

            const type = getNotificationType(notification);

            if (type === "messages") {

                const personName = notification.message
                    .replace(/<[^>]*>/g, "")
                    .replace(" sent you a message.", "")
                    .replace(" messaged you.", "")
                    .trim();

                window.location.href =
                    "messages.html?person=" +
                    encodeURIComponent(personName);

            } else {

                displayNotifications(notificationSearch.value);

            }

        });

        notificationList.appendChild(item);

    });

}

markAllReadButton.addEventListener("click", () => {

    notifications.forEach(notification => {

        notification.unread = false;

    });

    saveNotifications();

    displayNotifications(notificationSearch.value);

});

clearAllButton.addEventListener("click", () => {

    notifications = [];

    saveNotifications();

    displayNotifications(notificationSearch.value);

});

function searchNotifications() {

    displayNotifications(notificationSearch.value);

}

notificationSearch.addEventListener("input", searchNotifications);

notificationSearchButton.addEventListener("click", searchNotifications);

notificationSearch.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {

        searchNotifications();

    }

});

function resetNotifications() {

    localStorage.removeItem("socialSpaceNotifications");

    location.reload();

}
const followButtons = document.querySelectorAll(".followButton");

let following = [];

try {

    following = JSON.parse(
        localStorage.getItem("socialSpaceFollowing")
    ) || [];

} catch (error) {

    following = [];

}


followButtons.forEach(button => {

    const personName = button.parentElement
        .querySelector(".person-info h4").textContent.trim();

    if (following.includes(personName)) {

        button.textContent = "Following";
        button.classList.add("following");

    } else {

        button.textContent = "Follow";
        button.classList.remove("following");

    }


    button.addEventListener("click", () => {

        if (following.includes(personName)) {

            following = following.filter(name => {
                return name !== personName;
            });

            button.textContent = "Follow";
            button.classList.remove("following");

        } else {

            following.push(personName);

            button.textContent = "Following";
            button.classList.add("following");

        }

        localStorage.setItem(
            "socialSpaceFollowing",
            JSON.stringify(following)
        );

    });

});

displayNotifications();
setInterval(() => {

    updateNotificationTimes();

}, 60000);



