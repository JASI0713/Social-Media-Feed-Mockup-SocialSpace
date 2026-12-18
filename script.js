const postInput = document.getElementById("postInput");
const postButton = document.getElementById("postButton");
const postsContainer = document.getElementById("postsContainer");
const postImage = document.getElementById("postImage");
const samplePosts = [
    {
        id: 1,
        username: "Priya Sharma",
        avatar: "👩",
        content: "Enjoying a beautiful day! 🌸",
        image: null,
        likes: 5,
        liked: false,
        comments: []
    },
    {
        id: 2,
        username: "Rahul Kumar",
        avatar: "👨",
        content: "Keep learning and growing every day! ✨",
        image: null,
        likes: 3,
        liked: false,
        comments: []
    }
];

let posts = [];

try {
    const savedPosts = localStorage.getItem("socialSpacePosts");

    if (savedPosts) {
        posts = JSON.parse(savedPosts);

        if (!Array.isArray(posts)) {
            posts = [];
        }
    }

    samplePosts.forEach(function(sample) {
        const exists = posts.some(function(post) {
            return post.id === sample.id;
        });

        if (!exists) {
            posts.push(sample);
        }
    });

} catch (error) {
    posts = [...samplePosts];
}
posts.forEach(function(post) {
    if (!Array.isArray(post.comments)) {
        post.comments = [];
    }

    if (typeof post.likes !== "number") {
        post.likes = 0;
    }
});

function savePosts() {
    localStorage.setItem(
        "socialSpacePosts",
        JSON.stringify(posts)
    );
}
function displayPosts(searchText = "") {

    postsContainer.innerHTML = "";

    const filteredPosts = posts.filter(function(post) {
        return (
            post.username.toLowerCase().includes(searchText.toLowerCase()) ||
            (post.content || "").toLowerCase().includes(searchText.toLowerCase())
        );
    });

    if (filteredPosts.length === 0) {
        postsContainer.innerHTML =
            "<p>No posts found.</p>";
        return;
    }

    filteredPosts.forEach(function(post) {

        const postElement = document.createElement("div");
        postElement.className = "post";
        const postHeader = document.createElement("div");
        postHeader.className = "post-header";

        const avatar = document.createElement("div");
        avatar.className = "post-avatar";
        avatar.textContent = post.avatar || "👤";

        const userDetails = document.createElement("div");

        const username = document.createElement("h4");
        username.textContent = post.username;

        userDetails.appendChild(username);
        postHeader.appendChild(avatar);
        postHeader.appendChild(userDetails);
        const content = document.createElement("p");
        content.className = "post-content";
        content.textContent = post.content || "";
        if (post.image) {
            const postImageElement = document.createElement("img");

            postImageElement.src = post.image;
            postImageElement.className = "post-image";
            postImageElement.alt = "Post image";

            postElement.appendChild(postHeader);
            postElement.appendChild(content);
            postElement.appendChild(postImageElement);

        } else {
            postElement.appendChild(postHeader);
            postElement.appendChild(content);
        }
        const actions = document.createElement("div");
        actions.className = "post-actions";
        const likeButton = document.createElement("button");

        likeButton.textContent =
            (post.liked ? "❤️ Liked" : "🤍 Like") +
            " (" + post.likes + ")";

        likeButton.addEventListener("click", function() {

            post.liked = !post.liked;
            post.likes += post.liked ? 1 : -1;

            savePosts();
            displayPosts(searchInput ? searchInput.value : "");
        });

        actions.appendChild(likeButton);
        if (post.username === "You") {
            const editButton = document.createElement("button");

            editButton.textContent = "✏️ Edit";
            editButton.className = "edit-button";

            editButton.addEventListener("click", function() {

                if (postElement.querySelector(".edit-area")) {
                    return;
                }

                const editArea = document.createElement("div");
                editArea.className = "edit-area";

                const editInput = document.createElement("textarea");
                editInput.value = post.content;

                const saveButton = document.createElement("button");
                saveButton.textContent = "Save";
                saveButton.className = "save-edit-button";

                const cancelButton = document.createElement("button");
                cancelButton.textContent = "Cancel";
                cancelButton.className = "cancel-edit-button";

                saveButton.addEventListener("click", function() {

                    const updatedText = editInput.value.trim();

                    if (updatedText === "") {
                        editInput.focus();
                        return;
                    }

                    post.content = updatedText;

                    savePosts();
                    displayPosts(searchInput ? searchInput.value : "");
                });

                cancelButton.addEventListener("click", function() {
                    editArea.remove();
                });

                editArea.appendChild(editInput);
                editArea.appendChild(saveButton);
                editArea.appendChild(cancelButton);

                content.insertAdjacentElement("afterend", editArea);
                editInput.focus();
            });

            actions.appendChild(editButton);
            const deleteButton = document.createElement("button");

            deleteButton.textContent = "🗑️ Delete";
            deleteButton.className = "delete-button";

            deleteButton.addEventListener("click", function() {

                posts = posts.filter(function(item) {
                    return item.id !== post.id;
                });

                savePosts();
                displayPosts(searchInput ? searchInput.value : "");
            });

            actions.appendChild(deleteButton);
        }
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
        commentButton.addEventListener("click", function() {

            const commentText = commentInput.value.trim();

            if (commentText === "") {
                commentInput.focus();
                return;
            }

            post.comments.push("You: " + commentText);

            savePosts();
            displayPosts(searchInput ? searchInput.value : "");
        });
        commentInput.addEventListener("keydown", function(event) {

            if (event.key === "Enter") {
                event.preventDefault();
                commentButton.click();
            }
        });

        commentArea.appendChild(commentInput);
        commentArea.appendChild(commentButton);

        postElement.appendChild(actions);
        postElement.appendChild(commentList);
        postElement.appendChild(commentArea);

        postsContainer.appendChild(postElement);
    });
}
postImage.addEventListener("change", function() {

    const fileName = document.getElementById("fileName");
    const imagePreview = document.getElementById("imagePreview");
    const selectedFile = postImage.files[0];

    if (selectedFile) {

        if (!selectedFile.type.startsWith("image/")) {
            postImage.value = "";
            fileName.textContent = "No image selected";
            imagePreview.src = "";
            imagePreview.style.display = "none";
            return;
        }

        fileName.textContent = selectedFile.name;

        const reader = new FileReader();

        reader.onload = function(event) {
            imagePreview.src = event.target.result;
            imagePreview.style.display = "block";
        };

        reader.readAsDataURL(selectedFile);

        document.getElementById("removeImageButton").style.display =
            "inline-block";

    } else {

        fileName.textContent = "No image selected";
        imagePreview.src = "";
        imagePreview.style.display = "none";

        document.getElementById("removeImageButton").style.display =
            "none";
    }
});
document.getElementById("removeImageButton").addEventListener("click", function() {

    postImage.value = "";

    document.getElementById("fileName").textContent =
        "No image selected";

    const imagePreview = document.getElementById("imagePreview");

    imagePreview.src = "";
    imagePreview.style.display = "none";

    this.style.display = "none";
});

postButton.addEventListener("click", function() {

    const postText = postInput.value.trim();
    const selectedFile = postImage.files[0];

    if (postText === "" && !selectedFile) {
        postInput.focus();
        return;
    }

    function publishPost(imageData) {

        const newPost = {
            id: Date.now(),
            username: "You",
            avatar: "😊",
            content: postText,
            image: imageData,
            likes: 0,
            liked: false,
            comments: []
        };

        posts.unshift(newPost);

        savePosts();
        displayPosts(searchInput ? searchInput.value : "");

        postInput.value = "";
        postImage.value = "";

        document.getElementById("fileName").textContent =
            "No image selected";

        const imagePreview = document.getElementById("imagePreview");

        imagePreview.src = "";
        imagePreview.style.display = "none";

        document.getElementById("removeImageButton").style.display =
            "none";
    }

    if (selectedFile) {

        if (!selectedFile.type.startsWith("image/")) {
            postImage.focus();
            return;
        }

        const reader = new FileReader();

        reader.onload = function(event) {
            publishPost(event.target.result);
        };

        reader.onerror = function() {
            postImage.focus();
        };

        reader.readAsDataURL(selectedFile);

    } else {
        publishPost(null);
    }
});

const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");

function searchPosts() {
    displayPosts(searchInput.value.trim());
}

searchButton.addEventListener("click", searchPosts);

searchInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        searchPosts();
    }
});

searchInput.addEventListener("input", searchPosts);

const followButtons = document.querySelectorAll(".followButton");

let following = [];

try {
    following = JSON.parse(
        localStorage.getItem("socialSpaceFollowing")
    ) || [];
} catch (error) {
    following = [];
}

followButtons.forEach(function(button) {

    const personName = button.parentElement
        .querySelector(".person-info h4").textContent;

    if (following.includes(personName)) {
        button.textContent = "Following";
    }

    button.addEventListener("click", function() {

        if (following.includes(personName)) {

            following = following.filter(function(name) {
                return name !== personName;
            });

            button.textContent = "Follow";

        } else {

            following.push(personName);
            button.textContent = "Following";
        }

        localStorage.setItem(
            "socialSpaceFollowing",
            JSON.stringify(following)
        );
    });
});

const stories = document.querySelectorAll(".story");

let myStoryData = null;

try {
    myStoryData = JSON.parse(
        localStorage.getItem("socialSpaceMyStoryData")
    );
} catch (error) {
    myStoryData = null;
}

if (!myStoryData) {
    myStoryData = {
        text: localStorage.getItem("socialSpaceMyStory") || "",
        image: localStorage.getItem("socialSpaceMyStoryImage") || "",
        link: ""
    };
}

const sampleStories = {

    "Priya": {
        text: "Enjoying my day!🌸",
        image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=700",
        link: ""
    },

    "Anu": {
        text: "A little happiness goes a long way! 💕",
        image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=700",
        link: ""
    },

    "Rahul": {
        text: " This man is Working hard and chasing dreams! ✨",
        image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=700",
        link: ""
    },

    "David": {
        text: "Beautiful moments, beautiful memories! 😎",
        image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=700",
        link: ""
    }
};
function saveMyStory() {

    localStorage.setItem(
        "socialSpaceMyStoryData",
        JSON.stringify(myStoryData)
    );

    localStorage.setItem("socialSpaceMyStory", myStoryData.text);
    localStorage.setItem("socialSpaceMyStoryImage", myStoryData.image);
}

function closeStoryModal() {

    const oldModal = document.querySelector(".story-modal");

    if (oldModal) {
        oldModal.remove();
    }
}
function openStoryModal(title, storyData, isOwnStory) {

    closeStoryModal();

    const modal = document.createElement("div");
    modal.className = "story-modal";

    const content = document.createElement("div");
    content.className = "story-modal-content";

    const closeButton = document.createElement("button");
    closeButton.className = "close-story";
    closeButton.textContent = "×";

    const heading = document.createElement("h2");
    heading.textContent = title;

    content.appendChild(closeButton);
    content.appendChild(heading);
    if (isOwnStory && !storyData) {

        const textarea = document.createElement("textarea");
        textarea.className = "story-input";
        textarea.placeholder = "Write a caption (optional)...";

        const imageInput = document.createElement("input");
        imageInput.type = "file";
        imageInput.accept = "image/*";

        const imagePreview = document.createElement("img");
        imagePreview.className = "story-image-preview";
        imagePreview.style.display = "none";
        imagePreview.style.width = "100%";
        imagePreview.style.maxHeight = "250px";
        imagePreview.style.objectFit = "contain";

        let selectedImage = "";
        imageInput.addEventListener("change", function() {

            const file = imageInput.files[0];

            if (!file) return;

            if (!file.type.startsWith("image/")) {
                imageInput.value = "";
                return;
            }

            const reader = new FileReader();

            reader.onload = function(event) {
                selectedImage = event.target.result;
                imagePreview.src = selectedImage;
                imagePreview.style.display = "block";
            };

            reader.readAsDataURL(file);
        });
        const linkInput = document.createElement("input");
        linkInput.type = "url";
        linkInput.placeholder = "Add a website link (optional)";
        linkInput.className = "story-link-input";
        const emojiArea = document.createElement("div");
        emojiArea.className = "story-emojis";

        ["❤️", "😍", "😂", "🔥", "✨", "🌸", "🥰", "😎", "🎉", "💜"]
            .forEach(function(emoji) {

                const emojiButton = document.createElement("button");
                emojiButton.type = "button";
                emojiButton.textContent = emoji;

                emojiButton.addEventListener("click", function() {
                    textarea.value += emoji;
                    textarea.focus();
                });

                emojiArea.appendChild(emojiButton);
            });
        const publishButton = document.createElement("button");
        publishButton.className = "publish-story-button";
        publishButton.textContent = "Publish Story";

        publishButton.addEventListener("click", function() {

            const text = textarea.value.trim();
            const link = linkInput.value.trim();

            if (!text && !selectedImage && !link) {
                textarea.focus();
                return;
            }

            if (link && !/^https?:\/\//i.test(link)) {
                linkInput.focus();
                return;
            }

            myStoryData = {
                text: text,
                image: selectedImage,
                link: link
            };

            try {
                saveMyStory();
            } catch (error) {
                return;
            }

            closeStoryModal();
            openStoryModal("Your Story", myStoryData, true);
        });


        content.appendChild(textarea);
        content.appendChild(emojiArea);
        content.appendChild(imageInput);
        content.appendChild(imagePreview);
        content.appendChild(linkInput);
        content.appendChild(publishButton);

    } else {
        if (storyData.image) {

            const image = document.createElement("img");

            image.src = storyData.image;
            image.className = "story-display-image";
            image.alt = "Story image";
            image.style.width = "100%";
            image.style.maxHeight = "400px";
            image.style.objectFit = "contain";

            content.appendChild(image);
        }
        if (storyData.text) {

            const paragraph = document.createElement("p");

            paragraph.className = "story-text";
            paragraph.textContent = storyData.text;

            content.appendChild(paragraph);
        }
        if (storyData.link) {

            const link = document.createElement("a");

            link.href = storyData.link;
            link.textContent = "Visit Link 🔗";
            link.target = "_blank";
            link.rel = "noopener noreferrer";

            content.appendChild(link);
        }
        if (isOwnStory) {

            const addButton = document.createElement("button");

            addButton.className = "publish-story-button";
            addButton.textContent = "Add Another Story";

            addButton.addEventListener("click", function() {
                openStoryModal("Create Your Story", null, true);
            });

            content.appendChild(addButton);
        }
    }


    modal.appendChild(content);
    document.body.appendChild(modal);

    closeButton.addEventListener("click", closeStoryModal);

    modal.addEventListener("click", function(event) {
        if (event.target === modal) {
            closeStoryModal();
        }
    });
}
stories.forEach(function(story) {

    story.style.cursor = "pointer";

    story.addEventListener("click", function() {

        const storyName = story.querySelector("p").textContent.trim();

        if (storyName === "Your Story") {

            const hasStory =
                myStoryData.text ||
                myStoryData.image ||
                myStoryData.link;

            openStoryModal(
                hasStory ? "Your Story" : "Create Your Story",
                hasStory ? myStoryData : null,
                true
            );

            return;
        }

        const friendStory = sampleStories[storyName] || {
            text: "Sharing beautiful moments on SocialSpace! 💜",
            image: "",
            link: ""
        };

        openStoryModal(storyName + "'s Story", friendStory, false);
    });
});

savePosts();
displayPosts();

