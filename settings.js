function showSettingsMessage(message, type = "success") {

    const messageBox = document.getElementById("settingsMessage");

    if (!messageBox) return;

    messageBox.textContent = message;
    messageBox.className = "settings-message show " + type;
}

const settingsName = document.getElementById("settingsName");
const settingsUsername = document.getElementById("settingsUsername");
const settingsBio = document.getElementById("settingsBio");

const saveAccountSettings = document.getElementById("saveAccountSettings");

const privateAccount = document.getElementById("privateAccount");
const likeNotifications = document.getElementById("likeNotifications");
const commentNotifications = document.getElementById("commentNotifications");
const followNotifications = document.getElementById("followNotifications");
const messageNotifications = document.getElementById("messageNotifications");

const saveNotificationSettings = document.getElementById("saveNotificationSettings")

const currentPassword = document.getElementById("currentPassword");
const newPassword = document.getElementById("newPassword");
const confirmPassword = document.getElementById("confirmPassword");

const changePasswordButton = document.getElementById("changePasswordButton");

let resetMode = false;

const forgotPasswordButton = document.createElement("button");

forgotPasswordButton.type = "button";
forgotPasswordButton.textContent = "Forgot Current Password?";
forgotPasswordButton.className = "forgot-password-button";

if (changePasswordButton) {

    changePasswordButton.insertAdjacentElement(
        "afterend",
        forgotPasswordButton
    );
}
const currentPasswordLabel = document.querySelector(
    'label[for="currentPassword"]'
);

let accountSettings = {};

try {

    accountSettings = JSON.parse(
        localStorage.getItem("socialSpaceProfile")
    ) || {};

} catch (error) {

    accountSettings = {};

}

if (settingsName) settingsName.value = accountSettings.name || "";
if (settingsUsername) settingsUsername.value = accountSettings.username || "";
if (settingsBio) settingsBio.value = accountSettings.bio || "";

if (saveAccountSettings) {

    saveAccountSettings.addEventListener("click", function () {

        const name = settingsName.value.trim();
        const username = settingsUsername.value.trim();
        const bio = settingsBio.value.trim();

        if (name === "" || username === "") {

            showSettingsMessage(
                "Please enter your name and username.",
                "error"
            );

            return;
        }

        accountSettings = {
            ...accountSettings,
            name: name,
            username: username,
            bio: bio
        };

        localStorage.setItem(
            "socialSpaceProfile",
            JSON.stringify(accountSettings)
        );

        showSettingsMessage(
            "Account settings saved successfully!"
        );

    });
}

let privacySettings = {};

try {

    privacySettings = JSON.parse(
        localStorage.getItem("socialSpacePrivacy")
    ) || {};

} catch (error) {

    privacySettings = {};

}

privacySettings = {
    privateAccount: privacySettings.privateAccount === true
};

if (privateAccount) {
    privateAccount.checked = privacySettings.privateAccount;
}

if (privateAccount) {

    privateAccount.addEventListener("change", function () {

        privacySettings.privateAccount = privateAccount.checked;

        localStorage.setItem(
            "socialSpacePrivacy",
            JSON.stringify(privacySettings)
        );

        showSettingsMessage(
            "Privacy settings updated successfully!"
        );

    });
}

let notificationSettings = {};

try {

    notificationSettings = JSON.parse(
        localStorage.getItem("socialSpaceNotificationSettings")
    ) || {};

} catch (error) {

    notificationSettings = {};

}

notificationSettings = {
    likes: notificationSettings.likes !== false,
    comments: notificationSettings.comments !== false,
    follows: notificationSettings.follows !== false,
    messages: notificationSettings.messages !== false
};

if (likeNotifications) likeNotifications.checked = notificationSettings.likes;
if (commentNotifications) commentNotifications.checked = notificationSettings.comments;
if (followNotifications) followNotifications.checked = notificationSettings.follows;
if (messageNotifications) messageNotifications.checked = notificationSettings.messages;
if (saveNotificationSettings) {

    saveNotificationSettings.addEventListener("click", function () {

        notificationSettings = {
            likes: likeNotifications ? likeNotifications.checked : true,
            comments: commentNotifications ? commentNotifications.checked : true,
            follows: followNotifications ? followNotifications.checked : true,
            messages: messageNotifications ? messageNotifications.checked : true
        };

        localStorage.setItem(
            "socialSpaceNotificationSettings",
            JSON.stringify(notificationSettings)
        );

        showSettingsMessage(
            "Notification preferences saved successfully!"
        );

    });
}
if (forgotPasswordButton) {

    forgotPasswordButton.addEventListener("click", function () {

        resetMode = !resetMode;

        if (resetMode) {

            if (currentPasswordLabel) {
                currentPasswordLabel.style.display = "none";
            }

            if (currentPassword) {
                currentPassword.style.display = "none";
                currentPassword.value = "";
            }

            changePasswordButton.textContent = "Reset Password";

            forgotPasswordButton.textContent = "Cancel Password Reset";

            showSettingsMessage(
                "Enter your new password to reset your password."
            );

        } else {

            if (currentPasswordLabel) {
                currentPasswordLabel.style.display = "";
            }

            if (currentPassword) {
                currentPassword.style.display = "";
            }

            changePasswordButton.textContent = "Change Password";

            forgotPasswordButton.textContent = "Forgot Current Password?";

            if (newPassword) newPassword.value = "";
            if (confirmPassword) confirmPassword.value = "";

            showSettingsMessage(
                "Password reset cancelled."
            );

        }

    });
}

if (changePasswordButton) {

    changePasswordButton.addEventListener("click", function () {

        const current = currentPassword ? currentPassword.value : "";
        const newPass = newPassword ? newPassword.value : "";
        const confirmPass = confirmPassword ? confirmPassword.value : "";

        if (newPass.trim() === "" || confirmPass.trim() === "") {

            showSettingsMessage(
                "Please enter your new password and confirmation.",
                "error"
            );

            return;
        }

        if (newPass.length < 6) {

            showSettingsMessage(
                "New password must contain at least 6 characters.",
                "error"
            );

            return;
        }

        if (newPass !== confirmPass) {

            showSettingsMessage(
                "New passwords do not match.",
                "error"
            );

            return;
        }
        if (resetMode) {

            localStorage.setItem(
                "socialSpacePassword",
                newPass
            );

            showSettingsMessage(
                "Password reset successfully!"
            );

        } else {

            const savedPassword = localStorage.getItem(
                "socialSpacePassword"
            );

            if (!savedPassword) {

                showSettingsMessage(
                    "No previous password is saved. Use Forgot Current Password to set one.",
                    "error"
                );

                return;
            }

            if (current.trim() === "") {

                showSettingsMessage(
                    "Please enter your current password.",
                    "error"
                );

                return;
            }

            if (current !== savedPassword) {

                showSettingsMessage(
                    "Incorrect current password. Use Forgot Current Password to reset it.",
                    "error"
                );

                return;
            }

            localStorage.setItem(
                "socialSpacePassword",
                newPass
            );

            showSettingsMessage(
                "Password changed successfully!"
            );

        }

        if (currentPassword) currentPassword.value = "";
        if (newPassword) newPassword.value = "";
        if (confirmPassword) confirmPassword.value = "";
        if (resetMode) {

            resetMode = false;

            if (currentPasswordLabel) {
                currentPasswordLabel.style.display = "";
            }

            if (currentPassword) {
                currentPassword.style.display = "";
            }

            changePasswordButton.textContent = "Change Password";

            forgotPasswordButton.textContent = "Forgot Current Password?";

        }

    });

}
