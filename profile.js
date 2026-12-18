const profileName = document.getElementById("profileName");
const profileUsername = document.getElementById("profileUsername");
const profileBio = document.getElementById("profileBio");
const profileImage = document.getElementById("profileImage");
const profileInitial = document.getElementById("profileInitial");

const editProfileButton = document.getElementById("editProfileButton");
const postCount = document.getElementById("postCount");
const followerCount = document.getElementById("followerCount");
const followingCount = document.getElementById("followingCount");
const myPosts = document.getElementById("myPosts");

const profileImageInput = document.getElementById("profileImageInput");
const changeProfilePicture = document.getElementById("changeProfilePicture");

const editProfileModal = document.getElementById("editProfileModal");
const editName = document.getElementById("editName");
const editUsername = document.getElementById("editUsername");
const editBio = document.getElementById("editBio");

const saveProfileButton = document.getElementById("saveProfileButton");
const cancelProfileButton = document.getElementById("cancelProfileButton");
let profile = {
    name: "Your Name",
    username: "username",
    bio: "Welcome to my SocialSpace profile! ✨",
    image: ""
};

try {
    const savedProfile = JSON.parse(
        localStorage.getItem("socialSpaceProfile")
    );

    if (savedProfile) {
        profile = { ...profile, ...savedProfile };
    }
} catch (error) {
    console.log("Could not load profile.");
}

function saveProfile() {
    localStorage.setItem(
        "socialSpaceProfile",
        JSON.stringify(profile)
    );
}

function displayProfile() {

    if (profileName) profileName.textContent = profile.name;
    if (profileUsername) profileUsername.textContent = "@" + profile.username;
    if (profileBio) profileBio.textContent = profile.bio;

    if (profileInitial) {
        profileInitial.textContent =
            profile.name.charAt(0).toUpperCase() || "Y";
    }

    if (profileImage) {

        if (profile.image) {
            profileImage.src = profile.image;
            profileImage.style.display = "block";

            if (profileInitial) {
                profileInitial.style.display = "none";
            }

        } else {
            profileImage.removeAttribute("src");
            profileImage.style.display = "none";

            if (profileInitial) {
                profileInitial.style.display = "block";
            }
        }
    }
}

if (changeProfilePicture && profileImageInput) {

    changeProfilePicture.addEventListener("click", function() {
        profileImageInput.click();
    });

    profileImageInput.addEventListener("change", function() {

        const file = profileImageInput.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Please select a valid image.");
            profileImageInput.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = function(event) {

            profile.image = event.target.result;

            try {
                saveProfile();
                displayProfile();
            } catch (error) {
                alert("Image is too large. Please choose a smaller image.");
            }

            profileImageInput.value = "";
        };

        reader.readAsDataURL(file);
    });
}

if (editProfileButton && editProfileModal) {

    editProfileButton.addEventListener("click", function() {

        editName.value = profile.name;
        editUsername.value = profile.username;
        editBio.value = profile.bio;

        editProfileModal.style.display = "flex";
    });
}

if (saveProfileButton) {

    saveProfileButton.addEventListener("click", function() {

        if (!editName.value.trim() || !editUsername.value.trim()) {
            alert("Please enter your name and username.");
            return;
        }

        profile.name = editName.value.trim();

        profile.username = editUsername.value
            .trim()
            .replace(/^@/, "");

        profile.bio = editBio.value.trim();

        saveProfile();
        displayProfile();

        editProfileModal.style.display = "none";
    });
}

if (cancelProfileButton) {

    cancelProfileButton.addEventListener("click", function() {
        editProfileModal.style.display = "none";
    });
}

function getPosts() {

    try {
        const savedPosts = JSON.parse(
            localStorage.getItem("socialSpacePosts")
        );

        return Array.isArray(savedPosts) ? savedPosts : [];

    } catch (error) {
        return [];
    }
}

function savePosts(posts) {
    localStorage.setItem(
        "socialSpacePosts",
        JSON.stringify(posts)
    );
}
function showDeleteConfirmation(callback) {
    if (document.querySelector(".delete-confirm-overlay")) return;

    const overlay = document.createElement("div");
    overlay.className = "delete-confirm-overlay";

    const popup = document.createElement("div");
    popup.className = "delete-confirm-popup";

    const heading = document.createElement("h3");
    heading.textContent = "Delete Post?";

    const message = document.createElement("p");
    message.textContent = "Are you sure you want to delete this post?";

    const buttons = document.createElement("div");
    buttons.className = "delete-confirm-actions";

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete";
    deleteButton.className = "confirm-delete-button";

    const cancelButton = document.createElement("button");
    cancelButton.textContent = "Cancel";
    cancelButton.className = "confirm-cancel-button";

    deleteButton.addEventListener("click", function() {
        overlay.remove();
        callback();
    });

    cancelButton.addEventListener("click", function() {
        overlay.remove();
    });

    buttons.appendChild(deleteButton);
    buttons.appendChild(cancelButton);

    popup.appendChild(heading);
    popup.appendChild(message);
    popup.appendChild(buttons);

    overlay.appendChild(popup);
    document.body.appendChild(overlay);

    overlay.addEventListener("click", function(event) {
        if (event.target === overlay) {
            overlay.remove();
        }
    });
}
function displayMyPosts() {

    if (!myPosts) return;

    myPosts.innerHTML = "";

    const posts = getPosts();

    const ownPosts = posts.filter(function(post) {
        return post.username === "You";
    });

    if (postCount) {
        postCount.textContent = ownPosts.length;
    }

    if (ownPosts.length === 0) {

        myPosts.innerHTML = `
            <p class="empty-profile-posts">
                You haven't shared any posts yet.
            </p>
        `;

        return;
    }

    ownPosts.forEach(function(post) {

        if (!Array.isArray(post.comments)) {
            post.comments = [];
        }

        const postCard = document.createElement("div");
        postCard.className = "profile-post-card";
        if (post.content) {

            const postText = document.createElement("p");
            postText.className = "post-content";
            postText.textContent = post.content;

            postCard.appendChild(postText);
        }
        if (post.image) {

            const image = document.createElement("img");

            image.src = post.image;
            image.className = "profile-post-image";
            image.alt = "My post";

            postCard.appendChild(image);
        }
        const actions = document.createElement("div");
        actions.className = "post-actions";
        const likeButton = document.createElement("button");

        likeButton.textContent =
            (post.liked ? "❤️ Liked" : "🤍 Like") +
            " (" + (post.likes || 0) + ")";

        likeButton.addEventListener("click", function() {

            post.liked = !post.liked;

            post.likes = Math.max(
                0,
                (post.likes || 0) + (post.liked ? 1 : -1)
            );

            savePosts(posts);
            displayMyPosts();
        });

        const editButton = document.createElement("button");

        editButton.textContent = "✏️ Edit";
        editButton.className = "edit-button";

        editButton.addEventListener("click", function() {

            if (postCard.querySelector(".edit-area")) return;

            const editArea = document.createElement("div");
            editArea.className = "edit-area";

            const editInput = document.createElement("textarea");
            editInput.className = "edit-post-input";
            editInput.value = post.content || "";
            editInput.placeholder = "Edit your post...";

            const buttonArea = document.createElement("div");
            buttonArea.className = "edit-button-area";

            const saveButton = document.createElement("button");
            saveButton.textContent = "Save";
            saveButton.className = "edit-save-button";

            const cancelButton = document.createElement("button");
            cancelButton.textContent = "Cancel";
            cancelButton.className = "edit-cancel-button";

            saveButton.addEventListener("click", function() {

                const updatedText = editInput.value.trim();

                if (!updatedText) {
                    alert("Post cannot be empty!");
                    return;
                }

                post.content = updatedText;

                savePosts(posts);
                displayMyPosts();
            });

            cancelButton.addEventListener("click", function() {
                editArea.remove();
            });

            buttonArea.appendChild(saveButton);
            buttonArea.appendChild(cancelButton);

            editArea.appendChild(editInput);
            editArea.appendChild(buttonArea);

            postCard.appendChild(editArea);

            editInput.focus();
        });
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "🗑️ Delete";
        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", function() {

            showDeleteConfirmation(function() {

                const updatedPosts = getPosts().filter(function(item) {
                    return item.id !== post.id;
                });

                savePosts(updatedPosts);
                displayMyPosts();
            });
        });

        actions.appendChild(likeButton);
        actions.appendChild(editButton);
        actions.appendChild(deleteButton);
        const commentList = document.createElement("div");
        commentList.className = "comment-list";

        post.comments.forEach(function(comment) {

            const commentElement = document.createElement("div");
            commentElement.className = "comment";
            commentElement.textContent = comment;

            commentList.appendChild(commentElement);
        });

        const commentArea = document.createElement("div");
        commentArea.className = "comment-input";

        const commentInput = document.createElement("input");
        commentInput.type = "text";
        commentInput.placeholder = "Write a comment...";

        const commentButton = document.createElement("button");
        commentButton.textContent = "Comment";

        function addComment() {

            const commentText = commentInput.value.trim();

            if (!commentText) return;

            post.comments.push("You: " + commentText);

            savePosts(posts);
            displayMyPosts();
        }

        commentButton.addEventListener("click", addComment);

        commentInput.addEventListener("keydown", function(event) {
            if (event.key === "Enter") {
                addComment();
            }
        });

        commentArea.appendChild(commentInput);
        commentArea.appendChild(commentButton);
        postCard.appendChild(actions);
        postCard.appendChild(commentList);
        postCard.appendChild(commentArea);

        myPosts.appendChild(postCard);
    });
}
function getFollowing() {

    try {
        const saved = JSON.parse(
            localStorage.getItem("socialSpaceFollowing")
        );

        return Array.isArray(saved) ? saved : [];

    } catch (error) {
        return [];
    }
}

function saveFollowing(following) {
    localStorage.setItem(
        "socialSpaceFollowing",
        JSON.stringify(following)
    );
}

function displayFollowButtons() {

    const following = getFollowing();

    document.querySelectorAll(".person").forEach(function(person) {

        const nameElement = person.querySelector(".person-info h4");
        const button = person.querySelector(".followButton");

        if (!nameElement || !button) return;

        const name = nameElement.textContent.trim();
        const isFollowing = following.includes(name);

        button.textContent = isFollowing ? "Following" : "Follow";
        button.classList.toggle("following", isFollowing);
    });
    if (followerCount) {
        followerCount.textContent = "20";
    }
    if (followingCount) {
        followingCount.textContent = following.length;
    }
}

document.addEventListener("click", function(event) {

    const button = event.target.closest(".followButton");

    if (!button) return;

    const person = button.closest(".person");

    if (!person) return;

    const nameElement = person.querySelector(".person-info h4");

    if (!nameElement) return;

    const name = nameElement.textContent.trim();

    let following = getFollowing();

    if (following.includes(name)) {

        following = following.filter(function(item) {
            return item !== name;
        });

    } else {

        following.push(name);
    }

    saveFollowing(following);
    displayFollowButtons();
});
displayProfile();
displayMyPosts();
displayFollowButtons();

window.addEventListener("pageshow", function() {

    displayProfile();
    displayMyPosts();
    displayFollowButtons();

});

window.addEventListener("storage", function(event) {

    if (event.key === "socialSpaceFollowing") {
        displayFollowButtons();
    }

});

