const searchForm = document.getElementById("search-form");
const searchDate = document.getElementById("search-date");
const results = document.getElementById("search-results");

searchDate.max = new Date().toISOString().split("T")[0];

searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const date = searchDate.value;

    results.innerHTML = "<p>Searching NASA...</p>";

    try {
        const response = await fetch(
            `/api/apod/search?date=${encodeURIComponent(date)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Search failed.");
        }

        results.innerHTML = `
            <h3>${data.title}</h3>
            <p class="apod-date">${data.date}</p>

            ${data.media_type === "image"
                ? `
                    <img src="${data.url}" alt="${data.title}" class="apod-image">

                    <button id="save-favorite" class="favorite-button">
                        Save to Favorites
                    </button>

                    <p id="favorite-message"></p>
                `
                : `<a href="${data.url}" target="_blank" rel="noopener noreferrer">View video</a>`
            }

            <p class="apod-description">${data.explanation}</p>
            <p class="apod-copyright">${data.copyright || ""}</p>
        `;

        if (data.media_type === "image") {
            const saveButton = document.getElementById("save-favorite");
            const message = document.getElementById("favorite-message");

            saveButton.addEventListener("click", async () => {
                saveButton.disabled = true;
                saveButton.textContent = "Saving...";

                try {
                    const favoriteResponse = await fetch("/api/favorites", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            title: data.title,
                            image_url: data.url,
                            explanation: data.explanation,
                            apod_date: data.date
                        })
                    });

                    const favoriteData = await favoriteResponse.json();

                    if (!favoriteResponse.ok) {
                        throw new Error(
                            favoriteData.error || "Unable to save favorite."
                        );
                    }

                    saveButton.textContent = "Saved to Favorites";
                    message.textContent = "Picture successfully saved!";

                } catch (error) {
                    saveButton.disabled = false;
                    saveButton.textContent = "Save to Favorites";
                    message.textContent = error.message;
                    console.error(error);
                }
            });
        }

    } catch (error) {
        results.innerHTML = `<p>${error.message}</p>`;
        console.error(error);
    }
});