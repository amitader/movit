window.initSearchPage = function() {
    initialSearch();
}

// --- 1. State Management: Keep track of the current search state ---
let currentPage = 1;
let currentQuery = '';
let totalPages = 1;


// --- Helper function (no changes needed) ---
function getScoreInfo(voteAverage) {
    if (!voteAverage || voteAverage === 0) {
        return { score: 'NR', className: 'score-none' };
    }
    const score = voteAverage.toFixed(1);
    let className = 'score-bad';
    if (score >= 7) { className = 'score-good'; }
    else if (score >= 4) { className = 'score-medium'; }
    return { score, className };
}


// --- 2. The Core Function: Fetches a specific page and renders everything ---
async function fetchAndDisplaySearchResults(query, page) {
    const titleElement = document.getElementById('search-results-title');
    const gridContainer = document.getElementById('movie-grid-container');

    if (!titleElement || !gridContainer) {
        console.error("Required elements for search page not found.");
        return;
    }

    // Update the browser's URL without a full reload
    const url = new URL(window.location);
    url.searchParams.set('query', query);
    url.searchParams.set('page', page);
    window.history.pushState({}, '', url);

    // Show loading state
    titleElement.innerHTML = `Search results for: <span class="search-query-highlight">${query}</span>`;
    gridContainer.innerHTML = '<p class="loading-message">Loading results...</p>';

    try {
        const response = await fetchWithAlert(`${API_BASE}/searchQueries`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: query, page: page })
        });

        if (!response.ok) {
            throw new Error('Search request failed.');
        }

        const data = await response.json();
        gridContainer.innerHTML = ''; // Clear loading state

        // Update global state from the API response
        currentPage = page;
        totalPages = data.total_pages; // Assuming your API returns this
        const results = data.movies;   // Assuming your API returns an object with a 'movies' array

        if (!results || results.length === 0) {
            gridContainer.innerHTML = `<p class="empty-list-message">No results found for "${query}" on this page.</p>`;
            renderPagination(); // Still render pagination so the user can go back
            return;
        }

        // Loop through results and create movie cards
        results.forEach(movie => {
            const posterUrl = movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : '/static/images/no-poster.svg';
            const title = movie.title;
            const releaseDate = movie.release_date;
            const formattedDate = releaseDate ? new Date(releaseDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A';
            const scoreInfo = getScoreInfo(movie.score); // You mentioned your API returns 'score'

            const movieCard = document.createElement('a');
            movieCard.className = 'movie-card';
            movieCard.href = `/movies/${movie.id}`;
            movieCard.setAttribute('data-link', ''); 
            movieCard.innerHTML = `
                <div class="poster-container">
                    <img src="${posterUrl}" alt="Poster for ${title}" loading="lazy">
                    <div class="score-badge ${scoreInfo.className}">${scoreInfo.score}</div>
                </div>
                <div class="card-info">
                    <p class="card-title">${title}</p>
                    <p class="card-date">${formattedDate}</p>
                </div>
            `;
            gridContainer.appendChild(movieCard);
        });

        // After rendering the cards, render the pagination controls
        renderPagination();

    } catch (err) {
        console.error("Failed to fetch search results:", err);
        titleElement.textContent = "Error";
        gridContainer.innerHTML = `<p class="empty-list-message">An error occurred while searching.</p>`;
    }
}


// In /static/js/search.js

/**
 * The core logic for creating the pagination array.
 * Determines which page numbers and ellipses to show.
 * @param {number} currentPage - The current active page.
 * @param {number} totalPages - The total number of pages available.
 * @returns {Array<number|string>} - An array of page numbers and '...' strings.
 */
function createPaginationControls(currentPage, totalPages) {
    const pages = [];
    // If there are 7 or fewer pages, show all of them.
    if (totalPages <= 7) {
        for (let i = 1; i <= totalPages; i++) {
            pages.push(i);
        }
        return pages;
    }

    // Always show the first page
    pages.push(1);

    // Logic for the start of the pages
    if (currentPage > 4) {
        pages.push('...');
    }

    // The pages around the current page
    let start = Math.max(2, currentPage - 1);
    let end = Math.min(totalPages - 1, currentPage + 1);

    if (currentPage <= 4) {
        start = 2;
        end = 5;
    }

    if (currentPage > totalPages - 4) {
        start = totalPages - 4;
        end = totalPages - 1;
    }

    for (let i = start; i <= end; i++) {
        pages.push(i);
    }

    // Logic for the end of the pages
    if (currentPage <= totalPages - 4) {
        pages.push('...');
    }

    // Always show the last page
    pages.push(totalPages);

    return pages;
}


/**
 * Renders the pagination controls based on the current state.
 * This function completely replaces your old renderPagination.
 */
function renderPagination() {
    const paginationContainer = document.getElementById('pagination-container');
    if (!paginationContainer) return;

    paginationContainer.innerHTML = ''; // Clear previous controls

    // Create and add the "Previous" arrow button
    const prevButton = document.createElement('button');
    prevButton.innerHTML = '&lt;'; // Use HTML entity for '<'
    prevButton.className = 'pagination-btn arrow-btn';
    prevButton.disabled = currentPage <= 1;
    prevButton.onclick = () => {
        if (currentPage > 1) {
            fetchAndDisplaySearchResults(currentQuery, currentPage - 1);
        }
    };
    paginationContainer.appendChild(prevButton);

    // Get the array of page numbers/ellipses to display
    const pagesToRender = createPaginationControls(currentPage, totalPages);

    // Create and add the numbered and ellipsis items
    pagesToRender.forEach(page => {
        if (page === '...') {
            const ellipsis = document.createElement('span');
            ellipsis.className = 'pagination-ellipsis';
            ellipsis.textContent = '...';
            paginationContainer.appendChild(ellipsis);
        } else {
            const pageButton = document.createElement('button');
            pageButton.className = 'pagination-btn';
            pageButton.textContent = page;
            if (page === currentPage) {
                pageButton.classList.add('active');
            }
            pageButton.onclick = () => {
                if (page !== currentPage) {
                    fetchAndDisplaySearchResults(currentQuery, page);
                }
            };
            paginationContainer.appendChild(pageButton);
        }
    });

    // Create and add the "Next" arrow button
    const nextButton = document.createElement('button');
    nextButton.innerHTML = '&gt;'; // Use HTML entity for '>'
    nextButton.className = 'pagination-btn arrow-btn';
    nextButton.disabled = currentPage >= totalPages;
    nextButton.onclick = () => {
        if (currentPage < totalPages) {
            fetchAndDisplaySearchResults(currentQuery, currentPage + 1);
        }
    };
    paginationContainer.appendChild(nextButton);
}


// --- 4. The Entry Point: Runs when the page first loads ---
function initialSearch() {
    const urlParams = new URLSearchParams(window.location.search);
    currentQuery = urlParams.get('query');
    
    // Read the page from the URL, defaulting to 1 if it's not present or invalid
    const pageParam = parseInt(urlParams.get('page'), 10);
    currentPage = !isNaN(pageParam) && pageParam > 0 ? pageParam : 1;

    if (!currentQuery) {
        document.getElementById('search-results-title').textContent = "Please enter a search term.";
        return;
    }

    // Kick off the first search
    fetchAndDisplaySearchResults(currentQuery, currentPage);
}