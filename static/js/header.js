
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w92';

function setupSearch() {
    const input = document.getElementById("movieSearchInput");
    const suggestions = document.getElementById("searchSuggestions");

    if (!input || !suggestions) {
        console.error("Error: Search input or suggestions container not found!"); 
        return; 
    }
    let debounceTimer;
    input.addEventListener("input", () => {
        const query = input.value.trim();

        clearTimeout(debounceTimer);
        if (!query) {
            suggestions.style.display = "none";
            return;
        }

        debounceTimer = setTimeout(async () => {
            try {
                const response = await fetchWithAlert(`${API_BASE}/searchQueries`, {
                    method: "POST",
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ query: query })
                });
                if (!response) return;

                const results = await response.json();
                console.log(results)
                // Clear previous results
                suggestions.innerHTML = "";

                if (results.length === 0) {
                    suggestions.style.display = "none";
                    return;
                }

                // Build suggestion list
                results.movies.slice(0, 5).forEach(movie => {
                    const item = document.createElement("div");
                    item.className = "suggestion-item";
                    const title = movie.title
                    const releaseDate = (movie.release_date || '').substring(0, 4);
                    const posterUrl = movie.poster_path ? `${TMDB_IMAGE_BASE}${movie.poster_path}` : "/static/images/no-poster.svg"; 
                    const Genres = movie.genres

                    item.innerHTML = `
                        <img src="${posterUrl}" alt="${title}">
                        <div class="suggestion-details">
                            <div class="title">${title}</div>
                            <div class="subtitle">
                                <span>${releaseDate}</span>
                                <span>${Genres}</span>
                            </div>
                        </div>
                    `;

                    item.onclick = () => {
                        navigateTo(`/movies/${movie.id}`);
                        console.log("Selected:", movie);
                    };
                    suggestions.appendChild(item);
                });

                // --- NEW: Add a "See all results" button at the bottom ---
                if (results.movies.length > 5) {
                    const seeAllBtn = document.createElement("a");
                    seeAllBtn.className = "see-all-results-btn";
                    seeAllBtn.textContent = `See all results for "${query}"`;
                    seeAllBtn.href = `/search?query=${encodeURIComponent(query)}`;
                    suggestions.appendChild(seeAllBtn);
                }

                suggestions.style.display = "block";
            } catch (err) {
                console.error("Search error:", err);
            }
        }, 300); 
    });

    document.addEventListener("click", (e) => {
        if (!e.target.closest(".search-container")) {
            suggestions.style.display = "none";
        }

    });

    input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            const query = input.value.trim();
            if (query) {
                // Navigate to the new search results page
                navigateTo(`/search?query=${encodeURIComponent(query)}`);
            }
        }
    });
}
