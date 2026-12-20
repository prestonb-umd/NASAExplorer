async function loadAPOD() {
    const container = document.getElementById("apod-container");

    try {
        const response = await fetch("/api/apod");

        if (!response.ok) {
            throw new Error("Unable to load astronomy picture.");
        }

        const data = await response.json();

        container.innerHTML = `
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
                : `<a href="${data.url}" target="_blank" rel="noopener noreferrer">View today's video</a>`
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
        container.innerHTML = `<p>${error.message}</p>`;
        console.error(error);
    }
}

loadAPOD();