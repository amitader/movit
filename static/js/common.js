const API_BASE = '/api';
var AccessToken = localStorage.getItem("AccessToken") || null;
var RefreshToken = localStorage.getItem("RefreshToken") || null;
var currentUser = null;


document.addEventListener("DOMContentLoaded", () => {
    AccessToken = localStorage.getItem("AccessToken");
    RefreshToken = localStorage.getItem("RefreshToken");
});

async function fetchWithAlert(url, options, isRetry = false) {
    try {
        // 1. Prepare headers and add the Authorization token
        if (!options.headers) options.headers = {};
        const accessToken = localStorage.getItem('AccessToken'); // Always get the latest token from storage
        if (accessToken) {
            options.headers['Authorization'] = `Bearer ${accessToken}`;
        }

        // 2. Make the actual fetch request
        const response = await fetch(url, options);

        // 3. --- SUCCESS CASE ---
        // If the request was successful, we are done. Return the response immediately.
        if (response.ok) {
            return response;
        }

        // 4. --- TOKEN REFRESH LOGIC ---
        // If the error is 401 and we haven't retried yet, try to refresh the token.
        if (response.status === 401 && !isRetry) {
            console.log("Access token expired. Attempting to refresh...");
            const newAccessToken = await refreshAccessToken(); // Assumes this function returns the new token or null

            if (!newAccessToken) {
                // If refresh fails, the session is truly over.
                showAlert("Your session has expired. Please log in again.", "error");
                logout(); // Assumes this function handles cleanup and redirection
                return null;
            }
            
            // If refresh succeeds, recursively call this function ONE more time with the retry flag.
            // The result of this retry (whether success or another error) will be the final result.
            return fetchWithAlert(url, options, true);
        }
        
        // 5. --- GENERAL ERROR HANDLING ---
        // If we get here, it's a non-401 error, a 401 on a retry, or another failure.
        // We now parse the error message from the body.
        let errorMessage = `Request failed with status code: ${response.status}`;
        try {
            const errorData = await response.json();
            if (errorData && errorData.error) {
                errorMessage = errorData.error; // Use the specific message from the server
            }
        } catch (e) {
            // The response body wasn't valid JSON. The status code is the best we have.
            console.log("Could not parse JSON error response body.", e);
        }
        
        // Display the final, specific error to the user.
        showAlert(errorMessage, 'error');
        
        // Signal failure to the calling function.
        return null;

    } catch (err) {
        // --- NETWORK ERROR HANDLING ---
        // This catches errors where the server could not be reached at all.
        console.error("Network or fetch error:", err);
        showAlert("A network error occurred. Please check your connection.", "error");
        return null;
    }
}



async function refreshAccessToken() {
    console.log(RefreshToken)
    if (!RefreshToken) {
        console.error("No refresh token found");
        return;
    }

    try {
        console.log("RefreshToken:", RefreshToken);
        test = {
            method: "POST"
        }
        if (!test.headers) test.headers = {};
        test.headers['Authorization'] = `Bearer ${RefreshToken}`;

        const response = await fetch(`${API_BASE}/refresh`, test);
        if (!response) {
            console.log("Refresh token invalid or expired");
            logout()
            return null;
        }
        console.log(response)

        const data = await response.json();
        AccessToken = data.token;
        localStorage.setItem("AccessToken", data.token);
        
        return data.token;

    } catch (err) {
        console.error("Error refreshing token:", err);
        return null;
    }
}



function logout() {
    AccessToken = null;
    RefreshToken = null;
    localStorage.removeItem('AccessToken');
    localStorage.removeItem('RefreshToken');
    currentUser = null;
    updateHeaderUI();
    navigateTo('/'); 
    showAlert('You have been logged out.', 'success');
}

function showAlert(message, type = 'success', duration = 10000) {
    const container = document.getElementById('notification-container');
    if (!container) {
        console.error('Notification container not found!');
        return;
    }

    // 1. Create the notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`; // e.g., 'notification success'
    notification.textContent = message;

    // Set animation durations based on the parameter
    const animationDuration = duration + 500; // Add 0.5s for fade out
    notification.style.animation = `slideInFadeOut ${animationDuration}ms forwards`;
    
    // Create and configure the timer bar
    const timerBar = document.createElement('div');
    timerBar.className = 'timer-bar'; // You can add a class if needed
    notification.appendChild(timerBar); // Add it inside the notification
    timerBar.style.animation = `shrink ${duration}ms linear forwards`;
    
    // This is a small trick to apply the correct color by just adding the class to the parent
    if (type === 'success') {
       // The .notification.success::after rule will handle it
    } else if (type === 'error') {
       // The .notification.error::after rule will handle it
    }


    // 2. Add it to the container
    container.appendChild(notification);

    // 3. Set a timeout to remove the element from the DOM after the animation finishes
    setTimeout(() => {
        notification.remove();
    }, animationDuration);
}