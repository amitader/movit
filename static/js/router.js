// This is /static/js/router.js

const routes = {
    '/': { html: '/pages/login.html', js: '/static/js/login.js', init: 'initLoginPage' },
    '/lists': { html: '/pages/lists.html', js: '/static/js/lists.js', init: 'initListsPage' },
    '/lists/:id': { html: '/pages/list.html', js: '/static/js/list.js', init: 'initListPage' },
    '/movies/:id': { html: '/pages/movie.html', js: '/static/js/movie.js', init: 'initMoviePage' },
    '/search': { html: '/pages/search.html', js: '/static/js/search.js', init: 'initSearchPage' }
};

let currentScript = null; // Keep track of the currently loaded page-specific script

// Function to navigate to a new page
window.navigateTo = function(url)  {
    history.pushState(null, null, url);
    router();
}

// The main router function
async function router() {
    const path = window.location.pathname;
    let match = null;

    // Find the matching route
    for (const route in routes) {
        const pattern = new RegExp('^' + route.replace(/:\w+/g, '(\\w|-)+') + '$');
        const result = path.match(pattern);
        if (result) {
            match = {
                route: routes[route],
                params: result.slice(1)
            };
            break;
        }
    }

    if (!match) {
        document.getElementById('main-content').innerHTML = '<h1>404 - Page Not Found</h1>';
        return;
    }

    // Load the page content
    const response = await fetch(match.route.html);
    const html = await response.text();
    document.getElementById('main-content').innerHTML = html;
    
    // Always update the header UI after loading new content
    updateHeaderUI();

    // Remove the previously loaded page-specific script
    if (currentScript) {
        currentScript.remove();
        currentScript = null; // Clear the reference
    }

    // --- THIS IS THE REFINED PART ---
    // Only attempt to load a script IF the route has one defined.
    if (match.route.js && match.route.init) {
        const script = document.createElement('script');
        script.src = match.route.js;
        
        script.onload = () => {
            if (typeof window[match.route.init] === 'function') {
                console.log(`Calling init function: ${match.route.init}`);
                window[match.route.init]();
            } else {
                console.error(`Initialization function "${match.route.init}" not found after loading script.`);
            }
        };

        script.onerror = () => {
            console.error(`Failed to load script: ${match.route.js}`);
        };

        document.body.appendChild(script);
        currentScript = script;
    }
}

// --- Event Listeners ---

// Listen for link clicks to handle navigation
window.addEventListener('click', e => {
    // Check if the clicked element or its parent is a link with data-link
    const link = e.target.closest('a[data-link]');
    
    if (link) {
        e.preventDefault(); // Prevent the browser's default navigation
        navigateTo(link.href); // Use our custom navigation
    }
});

// Handle browser back/forward buttons
window.addEventListener('popstate', router);

// Run the router on initial page load
document.addEventListener('DOMContentLoaded', () => {
    // This is now the main entry point for the entire application.
    
    // 1. Fetch the essential header component first.
    fetch("/static/header.html")
        .then(res => {
            if (!res.ok) {
                throw new Error("Could not load header.html");
            }
            return res.text();
        })
        .then(html => {
            // 2. Once the header is fetched, inject it into the DOM.
            document.getElementById("header").innerHTML = html;
            
            // 3. Now that the header's HTML is guaranteed to exist,
            //    we can initialize all its functionality.
            setupSearch(); // Initialize search bar listeners.
            updateHeaderUI(); // Set the initial visibility of header elements.
            
            // This is also the right place to preserve the search query.
            const urlParams = new URLSearchParams(window.location.search);
            const queryFromUrl = urlParams.get('query');
            if (queryFromUrl) {
                const searchInput = document.getElementById('movieSearchInput');
                if (searchInput) {
                    searchInput.value = queryFromUrl;
                }
            }

            // 4. FINALLY, now that the shell is fully set up,
            //    kick off the router to load the content for the initial page.
            router();
        })
        .catch(error => {
            console.error("Fatal Error: Could not initialize the application.", error);
            // You might want to display an error message to the user here.
            document.body.innerHTML = "<h1>Error: Could not load application shell.</h1>";
        });

    // We no longer call router() here directly. It's now called inside the .then() block.
});


function updateHeaderUI() {
    console.log("Updating header UI based on authentication state...");
    // Find all the elements we need to manage
    const logoutBtn = document.getElementById('logoutButton');
    const searchContainer = document.getElementById('movieSearchInput');

    if (!logoutBtn || !searchContainer) {
        console.error("Header elements not found!");
        return;
    }

    // Check the user's login state
    const token = localStorage.getItem('AccessToken');

    if (token) {
        // --- USER IS LOGGED IN ---
        // Show the logout button and search container
        logoutBtn.style.display = 'block';
        searchContainer.style.display = 'block';

        // Attach the logout event handler
        logoutBtn.onclick = logout;
    } else {
        // --- USER IS LOGGED OUT ---
        // Hide the logout button and search container
        logoutBtn.style.display = 'none';
        searchContainer.style.display = 'none';
    }
}