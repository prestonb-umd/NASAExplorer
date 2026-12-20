let favoritesChart = null;
let favoritesSwiper = null;

async function loadFavorites() {
    const container = document.getElementById("favorites-container");

    try {
        const response = await fetch("/api/favorites");
        const favorites = await response.json();

        if (!response.ok) {
            throw new Error("Unable to load favorites.");
        }

        createFavoritesChart(favorites);

        if (favorites.length === 0) {
            container.innerHTML = "<p>You haven't saved any favorites yet.</p>";
            return;
        }

        container.innerHTML = `
            <div class="swiper favorites-swiper">
                <div class="swiper-wrapper">

                    ${favorites.map(favorite => `
                        <div class="swiper-slide">
                            <div class="favorite-card" id="favorite-${favorite.id}">

                                <h3>${favorite.title}</h3>

                                <p class="apod-date">
                                    ${favorite.apod_date}
                                </p>

                                <img
                                    src="${favorite.image_url}"
                                    alt="${favorite.title}"
                                    class="apod-image"
                                >

                                <p class="apod-description">
                                    ${favorite.explanation || ""}
                                </p>

                                <button
                                    class="delete-button"
                                    data-id="${favorite.id}"
                                >
                                    Remove from Favorites
                                </button>

                            </div>
                        </div>
                    `).join("")}

                </div>

                <div class="swiper-button-prev"></div>
                <div class="swiper-button-next"></div>
                <div class="swiper-pagination"></div>
            </div>
        `;

        if (typeof Swiper !== "undefined") {

            if (favoritesSwiper) {
                favoritesSwiper.destroy(true, true);
            }

            favoritesSwiper = new Swiper(".favorites-swiper", {
                slidesPerView: 1,
                spaceBetween: 20,
                loop: favorites.length > 1,

                navigation: {
                    nextEl: ".swiper-button-next",
                    prevEl: ".swiper-button-prev"
                },

                pagination: {
                    el: ".swiper-pagination",
                    clickable: true
                },

                breakpoints: {
                    700: {
                        slidesPerView: 2
                    },

                    1000: {
                        slidesPerView: 3
                    }
                }
            });
        }

        document.querySelectorAll(".delete-button").forEach(button => {
            button.addEventListener("click", () => {
                deleteFavorite(button.dataset.id);
            });
        });

    } catch (error) {
        container.innerHTML = `<p>${error.message}</p>`;
        console.error(error);
    }
}

function createFavoritesChart(favorites) {
    const canvas = document.getElementById("favorites-chart");

    const favoritesByYear = {};

    favorites.forEach(favorite => {
        const year = favorite.apod_date.substring(0, 4);

        favoritesByYear[year] = (favoritesByYear[year] || 0) + 1;
    });

    const years = Object.keys(favoritesByYear).sort();

    const counts = years.map(year => favoritesByYear[year]);

    if (favoritesChart) {
        favoritesChart.destroy();
    }

    if (typeof Chart === "undefined") {
        return;
    }

    favoritesChart = new Chart(canvas, {
        type: "bar",

        data: {
            labels: years,

            datasets: [{
                label: "Pictures Saved",
                data: counts,
                backgroundColor: "#2878c7",
                borderColor: "#70baff",
                borderWidth: 1,
                borderRadius: 6
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    labels: {
                        color: "#ffffff"
                    }
                }
            },

            scales: {
                x: {
                    ticks: {
                        color: "#ffffff"
                    },
                    grid: {
                        color: "#283954"
                    },
                    title: {
                        display: true,
                        text: "Year",
                        color: "#ffffff"
                    }
                },

                y: {
                    beginAtZero: true,

                    ticks: {
                        precision: 0,
                        color: "#ffffff"
                    },

                    grid: {
                        color: "#283954"
                    },

                    title: {
                        display: true,
                        text: "Pictures Saved",
                        color: "#ffffff"
                    }
                }
            }
        }
    });
}

async function deleteFavorite(id) {
    const confirmed = confirm(
        "Are you sure you want to remove this picture from your favorites?"
    );

    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(`/api/favorites/${id}`, {
            method: "DELETE"
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to delete favorite.");
        }

        loadFavorites();

    } catch (error) {
        alert(error.message);
        console.error(error);
    }
}

loadFavorites();