// Helper function to determine the score badge color and format the score
function getScoreInfo(voteAverage) {
    if (!voteAverage || voteAverage === 0) {
        return { score: 'NR', className: 'score-none' }; // NR = Not Rated
    }

    const score = voteAverage.toFixed(1);
    let className = 'score-bad';
    if (score >= 7) {
        className = 'score-good';
    } else if (score >= 4) {
        className = 'score-medium';
    }
    return { score, className };
}

async function fetchAndDisplayListDetails() {
    const listNameTitle = document.getElementById('list-name-title');
    const gridContainer = document.getElementById('movie-grid-container');

    if (!listNameTitle || !gridContainer) {
        console.error("Required elements not found on page.");
        return;
    }

    const pathParts = window.location.pathname.split('/');
    const listId = pathParts[pathParts.length - 1];

    if (!listId) {
        listNameTitle.textContent = "Error: Invalid List ID";
        return;
    }
    try {
        const response = await fetchWithAlert(`${API_BASE}/lists/${listId}`, { method: 'GET' });
        if (!response.ok) {
            throw new Error('List not found.');
        }

        const list = await response.json();
        console.log(list)

        listNameTitle.textContent = list.list_name;
        gridContainer.innerHTML = '';

        if (!list.movies || list.movies.length === 0) {
            showEmptyListMessage();
            return;
        }

        // --- THIS IS THE MODIFIED SECTION ---
        list.movies.forEach(movie => { 
            const posterUrl = movie.PosterPath ? `https://image.tmdb.org/t/p/w500${movie.PosterPath}` : 'https://via.placeholder.com/500x750.png?text=No+Image';
            const title = movie.Title;
            const releaseDate = movie.ReleaseDate;
            const formattedDate = releaseDate ? new Date(releaseDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A';
            const scoreInfo = getScoreInfo(movie.Score);

            // 1. Create the card as a DIV, not an A tag
            const movieCard = document.createElement('div');
            movieCard.className = 'movie-card';
            // 2. Give the card a unique ID for easy removal later
            movieCard.id = `movie-card-${movie.ID}`;

            // 3. Build the richer HTML, including the delete button
            movieCard.innerHTML = `
                <a href="/movies/${movie.ID}" class="movie-card-link-wrapper">
                    <div class="poster-container">
                        <img src="${posterUrl}" alt="Poster for ${title}" loading="lazy">
                        <div class="score-badge ${scoreInfo.className}">${scoreInfo.score}</div>
                    </div>
                    <div class="card-info">
                        <p class="card-title">${title}</p>
                        <p class="card-date">${formattedDate}</p>
                    </div>
                </a>
                
                <!-- The delete button, positioned over the card -->
                <button class="delete-movie-btn" title="Remove from list">&times;</button>
            `;
            
            gridContainer.appendChild(movieCard);
            
            // 4. Find the button we just created and attach its event listener
            const deleteBtn = movieCard.querySelector('.delete-movie-btn');
            if (deleteBtn) {
                deleteBtn.onclick = () => {
                    deleteMovieFromList(listId, movie.ID);
                };
            }
        });
        // --- END OF MODIFIED SECTION ---

    } catch (err) {
        console.error("Failed to fetch list details:", err);
        listNameTitle.textContent = "Error";
        gridContainer.innerHTML = `<p class="empty-list-message">${err.message}</p>`;
    }
}

async function deleteMovieFromList(listId, movieId) {
    // Ask for confirmation before deleting
    const confirmed = confirm("Are you sure you want to remove this movie from the list?");
    if (!confirmed) {
        return;
    }

    try {
        // IMPORTANT: Adjust the URL to match your API endpoint structure
        // This example assumes your endpoint is /lists/:listId/movies/:movieId
        const response = await fetchWithAlert(`${API_BASE}/lists/${listId}/movies/${movieId}`, {
            method: 'DELETE'
        });

        if (response && response.ok) {
            // Success! Remove the movie card from the page for instant feedback.
            const movieCardToRemove = document.getElementById(`movie-card-${movieId}`);
            if (movieCardToRemove) {
                movieCardToRemove.remove();
            }
            
            const gridContainer = document.getElementById('movie-grid-container');
            if (gridContainer && gridContainer.children.length === 0) {
                showEmptyListMessage();
            }

        } else {
            alert("Failed to remove the movie from the list.");
        }
    } catch (err) {
        console.error("Error removing movie:", err);
        alert("An error occurred while trying to remove the movie.");
    }
}

function showEmptyListMessage() {
    const gridContainer = document.getElementById('movie-grid-container');
    if (!gridContainer) return; // Safety check

    gridContainer.innerHTML = `
        <div class="empty-list-container">
            <svg class="empty-list-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20 2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM4 4h16v16H4V4zm2 2v12h12V6H6zm2 2h8v2H8V8zm0 4h8v2H8v-2z"/>
            </svg>
            <h2>This List is Empty</h2>
            <p>Use the search bar in the header to find movies and add them to your collection.</p>
        </div>
    `;
}


window.initListPage = function() {
    fetchAndDisplayListDetails();
}