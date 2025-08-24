let modal;
let closeModalBtn;
let listSelectionContainer;

window.initMoviePage = function() {
    // This code runs ONLY AFTER the entire page is loaded.

    // A. Start loading the movie details immediately
    fetchAndDisplayMovieDetails();

    // B. Find the modal elements (which are now guaranteed to exist)
    modal = document.getElementById('add-to-list-modal');
    closeModalBtn = document.getElementById('close-modal-btn');
    listSelectionContainer = document.getElementById('list-selection-container');

    // C. Add the event listeners for the static modal parts
    if (modal && closeModalBtn) {
        closeModalBtn.addEventListener('click', closeModal);
        
        modal.addEventListener('click', (event) => {
            // Only close if the click is on the dark overlay itself
            if (event.target === modal) {
                closeModal();
            }
        });
    }
}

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

function formatRuntime(minutes) {
    if (!minutes) return '';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
}

function displayMovie(movie, container) {
    const posterUrl = movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : "/static/images/no-poster.svg";
    const title = movie.title;
    const releaseDate = movie.release_date;
    const tagline = movie.tagline || '';
    const runtime = movie.runtime ? formatRuntime(movie.runtime) : '';
    const genres = movie.genres ? movie.genres.map(genre => genre.name).join(', ') : '';
    const overview = movie.overview || 'No overview available.';
    const scoreInfo = getScoreInfo(movie.vote_average);


    let productionCountry = "Unknown";
    if (movie.production_companies && movie.production_companies.length > 0 ) {
        productionCountry = movie.production_companies[0].origin_country;
    }

    const productionCompanies = movie.production_companies 
        ? movie.production_companies.map(company => company.name).join(', ') 
        : 'N/A';

    const formatCurrency = (amount) => {
        if (!amount || amount === 0) return 'Not Available';
        return `$${amount.toLocaleString()}`;
    };
    const budget = formatCurrency(movie.budget);
    const revenue = formatCurrency(movie.revenue);


    container.innerHTML = `
        <div class="backdrop-container" style="background-image: url('https://image.tmdb.org/t/p/original${movie.backdrop_path}')">
            <div class="backdrop-overlay"></div>
        </div>
        
        <div class="movie-content-container">
            <div class="movie-poster-section">
                <img src="${posterUrl}" alt="Poster for ${title}" class="movie-poster-image">
                <button id="add-to-list-btn" class="add-to-list-btn">Add to list</button>
                <button id="rate-btn" class="rate-btn">☆ Rate</button>
            </div>

            <div class="movie-info-section">
                <div class="title-section">
                    <h1>${title}</h1>
                    <p class="release-year-movie">Movie • ${releaseDate ? releaseDate.substring(0, 4) : 'N/A'}</p>
                </div>

                <div class="details-grid">
                    <div class="detail-item">
                        <span class="detail-label">TMDB users score</span>
                        <span class="detail-value">${scoreInfo.score}</span>
                    </div>
                    
                    <div class="detail-item">
                        <span class="detail-label">Release date</span>
                        <span class="detail-value">${releaseDate ? new Date(releaseDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : 'N/A'}</span>
                    </div>

                    <div class="detail-item">
                        <span class="detail-label">Genre</span>
                        <span class="detail-value">${genres}</span>
                    </div>

                    <div class="detail-item">
                        <span class="detail-label">Production country</span>
                        <span class="detail-value">${productionCountry}</span>
                    </div>
                    
                    <div class="detail-item full-width">
                        <span class="detail-label">Production companies</span>
                        <span class="detail-value">${productionCompanies}</span>
                    </div>

                    <div class="detail-item">
                        <span class="detail-label">Budget</span>
                        <span class="detail-value">${budget}</span>
                    </div>

                    <div class="detail-item">
                        <span class="detail-label highlighted">Revenue</span>
                        <span class="detail-value">${revenue}</span>
                    </div>

                    <div class="detail-item">
                        <span class="detail-label">Run time</span>
                        <span class="detail-value">${runtime}</span>
                    </div>
                </div>

                <div class="overview-section">
                    <p>${overview}</p>
                </div>
            </div>
        </div>
    `;

    const addToListBtn = document.getElementById('add-to-list-btn');
    if (addToListBtn) {
        console.log("SUCCESS: 'Add to list' button was found."); 
        addToListBtn.onclick = () => {
            console.log("EVENT: 'Add to list' button was CLICKED!"); 
            openListSelectionModal(movie.id);
        };
    }

}

async function fetchAndDisplayMovieDetails() {
    const container = document.getElementById('movie-details-container');
    if (!container) {
        console.error("Fatal Error: Movie details container not found on page.");
        return;
    }

    const pathParts = window.location.pathname.split("/"); 
    const movieId = pathParts[pathParts.length - 1]; 
    console.log("Movie ID:", movieId);

    if (!movieId) {
        container.innerHTML = "<p>Error: No movie ID provided.</p>";
        return;
    }
    try {
        const response = await fetchWithAlert(`${API_BASE}/movies/${movieId}`, {
            method: "GET"
        });

        if (!response.ok) {
            throw new Error(`Movie not found (Error ${response.status})`);
        }

        const movie = await response.json();
        console.log(movie)
        displayMovie(movie, container);

    } catch (err) {
        console.error("Failed to fetch movie details:", err);
        container.innerHTML = `<p>Error loading movie details. ${err.message}.</p>`;
    }
}

async function openListSelectionModal(movieId) {
    if (!modal) return;

    // Show the modal and the loading state immediately
    modal.classList.add('active');
    listSelectionContainer.innerHTML = '<p>Loading your lists...</p>';

    try {
        // 1. Fetch the user's lists (replace with your actual endpoint)
        const response = await fetchWithAlert(`${API_BASE}/lists`, {
            method: "GET"
        });

        if (!response) {
            listSelectionContainer.innerHTML = '<p>Could not load lists.</p>';
            return;
        }

        const lists = await response.json();
        listSelectionContainer.innerHTML = ''; // Clear the loading message

        if (lists.length === 0) {
            listSelectionContainer.innerHTML = '<p>You have no lists. Create one first!</p>';
            return;
        }
        console.log(lists)

        // 2. Populate the modal with the fetched lists
        lists.forEach(list => {
            const listButton = document.createElement('button');
            listButton.className = 'list-selection-item';
            listButton.textContent = list.Name; // Assuming each list object has a 'name' property
            
            // 3. Attach a click event to each list button
            listButton.onclick = () => {
                addMovieToList(list.ID, movieId); // Assuming each list object has an 'id'
            };
            
            listSelectionContainer.appendChild(listButton);
        });

    } catch (err) {
        console.error('Error fetching lists:', err);
        listSelectionContainer.innerHTML = '<p>An error occurred while fetching your lists.</p>';
    }
}

async function addMovieToList(listId, movieId) {
    console.log(`Adding movie ${movieId} to list ${listId}`);
    
    try {
        // 4. Call your endpoint to add the movie to the list
        const response = await fetchWithAlert(`${API_BASE}/lists/${listId}/movies`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ movie_id: movieId }) // Adjust body to what your API expects
        });

        if (response && response.ok) {
            alert('Movie added to list successfully!');
            closeModal();
        } else {
            alert('Failed to add movie to list.');
        }
    } catch (err) {
        console.error('Error adding movie to list:', err);
        alert('An error occurred.');
    }
}

function closeModal() {
    if (modal) {
        modal.classList.remove('active');
    }
}