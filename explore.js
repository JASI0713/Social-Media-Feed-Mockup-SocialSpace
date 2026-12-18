const exploreSearch = document.getElementById("exploreSearch");
const exploreSearchButton = document.getElementById("exploreSearchButton");

const exploreCards = document.querySelectorAll(".explore-card");
const categoryItems = document.querySelectorAll(".category-item");

let activeCategory = "";
function filterExploreCards() {

    const searchText = exploreSearch.value.toLowerCase().trim();

    exploreCards.forEach(card => {

        const cardText = card.innerText.toLowerCase();
        const cardCategory = card.dataset.category;

        const matchesSearch = cardText.includes(searchText);

        const matchesCategory =
            activeCategory === "" || cardCategory === activeCategory;

        if (matchesSearch && matchesCategory) {
            card.style.display = "block";
        } else {
            card.style.display = "none";
        }

    });

}
exploreSearchButton.addEventListener("click", filterExploreCards);
exploreSearch.addEventListener("input", filterExploreCards);
exploreSearch.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        filterExploreCards();
    }

});

categoryItems.forEach(category => {

    category.style.cursor = "pointer";

    category.addEventListener("click", () => {

        const selectedCategory = category.dataset.category;

        if (selectedCategory === "all") {
            activeCategory = "";
        } else {
            activeCategory = selectedCategory;
        }

        exploreSearch.value = "";

        filterExploreCards();

    });

    category.addEventListener("keydown", event => {

        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            category.click();
        }

    });

});

const exploreModal = document.getElementById("exploreModal");
const exploreModalImage = document.getElementById("exploreModalImage");
const exploreModalTitle = document.getElementById("exploreModalTitle");
const closeExploreModal = document.getElementById("closeExploreModal");


exploreCards.forEach(card => {

    card.addEventListener("click", () => {

        const image = card.querySelector("img");
        const title = card.querySelector("h3");

        exploreModalImage.src = image.src;
        exploreModalTitle.textContent = title.textContent;

        exploreModal.style.display = "flex";

    });

});
closeExploreModal.addEventListener("click", () => {

    exploreModal.style.display = "none";

});
exploreModal.addEventListener("click", event => {

    if (event.target === exploreModal) {
        exploreModal.style.display = "none";
    }

});

let exploreLikes = {};

try {

    exploreLikes = JSON.parse(
        localStorage.getItem("socialSpaceExploreLikes") || "{}"
    );

} catch (error) {

    exploreLikes = {};

}
const sampleLikeCounts = [24, 18, 32, 15, 27, 21];


exploreCards.forEach((card, index) => {

    const title = card.querySelector("h3").textContent;
    const cardInfo = card.querySelector(".explore-card-info");

    const likeButton = document.createElement("button");
    likeButton.className = "explore-like-button";

    const likeCount = document.createElement("span");
    likeCount.className = "explore-like-count";


    function updateLikeDisplay() {

        const isLiked = exploreLikes[title] === true;

        likeButton.textContent = isLiked ? "❤️ Liked" : "♡ Like";

        likeCount.textContent =
            ` ${sampleLikeCounts[index] + (isLiked ? 1 : 0)} Likes`;

    }


    updateLikeDisplay();

    cardInfo.appendChild(likeButton);
    cardInfo.appendChild(likeCount);


    likeButton.addEventListener("click", event => {

        event.stopPropagation();

        exploreLikes[title] = !exploreLikes[title];

        localStorage.setItem(
            "socialSpaceExploreLikes",
            JSON.stringify(exploreLikes)
        );

        updateLikeDisplay();

    });

});

exploreCards.forEach(card => {

    const cardInfo = card.querySelector(".explore-card-info");
    const image = card.querySelector("img");

    const shareButton = document.createElement("button");

    shareButton.className = "explore-share-button";
    shareButton.textContent = "↗ Share";

    cardInfo.appendChild(shareButton);


    shareButton.addEventListener("click", async event => {

        event.stopPropagation();

        const imageLink = image.src;

        try {

            if (navigator.share) {

                await navigator.share({
                    title: "Check out this image on SocialSpace!",
                    url: imageLink
                });

            } else {

                const textArea = document.createElement("textarea");

                textArea.value = imageLink;

                document.body.appendChild(textArea);

                textArea.select();

                const copied = document.execCommand("copy");

                textArea.remove();

                if (copied) {
                    alert("Image link copied successfully!");
                } else {
                    alert("Unable to copy the link.");
                }

            }

        } catch (error) {

            if (error.name !== "AbortError") {
                alert("Unable to share this image.");
            }

        }

    });

});

