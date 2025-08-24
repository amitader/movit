window.initListsPage = function() {
    console.log("Initializing Lists Page...");
    if (!AccessToken) {
        showAlert("You must log in first!", "error");
        navigateTo('/');
        return;
    }

    loadUserLists();
}


async function loadUserLists() {
    const response = await fetchWithAlert(`${API_BASE}/lists`, {
        method: "GET"
    });

    if (!response) return;

    const lists = await response.json();
    console.log(lists)
    renderLists(lists);
}

function renderLists(lists) {
    const listsContainer = document.getElementById("listsContainer");
    listsContainer.innerHTML = "";

    lists.forEach(list => {
        const li = document.createElement("li");
        // Give the list item a unique ID so we can find its children
        li.id = `list-item-${list.ID}`;

        // --- MODIFIED HTML STRUCTURE ---
        // We now have a container for controls, a span for the name, and an input for editing
        li.innerHTML = `
            <a href="/lists/${list.ID}" class="list-name-link" data-link>
                <span class="list-name-text">${list.Name}</span>
            </a>
            <input type="text" class="edit-list-input" value="${list.Name}" style="display: none;" />
            <div class="list-controls">
                ${!list.IsDefault ? `
                    <button class="control-btn edit-btn" title="Edit name">✏️</button>
                    <button class="control-btn save-btn" title="Save name" style="display: none;">✔️</button>
                    <button class="control-btn delete-btn" title="Delete list">🗑️</button>
                ` : ''}
            </div>
        `;

        listsContainer.appendChild(li);

        // --- NEW: Attach Event Listeners ---
        if (!list.IsDefault) {
            const editBtn = li.querySelector('.edit-btn');
            const saveBtn = li.querySelector('.save-btn');
            const deleteBtn = li.querySelector('.delete-btn');
            const nameInput = li.querySelector('.edit-list-input');

            editBtn.onclick = () => toggleEditMode(list.ID, true);
            saveBtn.onclick = () => updateListName(list.ID, nameInput.value); 
            deleteBtn.onclick = () => deleteList(list.ID);
        }
    });
}

function toggleEditMode(listId, isEditing) {
    const listItem = document.getElementById(`list-item-${listId}`);
    if (!listItem) return;

    const nameLink = listItem.querySelector('.list-name-link');
    const nameInput = listItem.querySelector('.edit-list-input');
    
    // --- THIS IS THE FIX ---
    // Find the buttons within the scope of this specific list item.
    const editBtn = listItem.querySelector('.edit-btn');
    const saveBtn = listItem.querySelector('.save-btn');
    
    // Show/hide the relevant elements
    nameLink.style.display = isEditing ? 'none' : 'block';
    nameInput.style.display = isEditing ? 'block' : 'none';

    // Now, 'editBtn' and 'saveBtn' are correctly defined, so this will work.
    if (editBtn && saveBtn) {
        editBtn.style.display = isEditing ? 'none' : 'inline-flex'; 
        saveBtn.style.display = isEditing ? 'inline-flex' : 'none';
    }

    if (isEditing) {
        nameInput.focus(); // Automatically focus the input field
        nameInput.select(); // Select the current text

        // Add event listeners for saving or cancelling
        nameInput.onkeydown = (event) => {
            if (event.key === 'Enter') {
                updateListName(listId, nameInput.value);
            } else if (event.key === 'Escape') {
                const nameText = listItem.querySelector('.list-name-text');
                nameInput.value = nameText.textContent; 
                toggleEditMode(listId, false);
            }
        };

        // If the user clicks away, we should NOT save. We cancel the edit.
        nameInput.onblur = (event) => {
            setTimeout(() => {
                // The 'saveBtn' variable from THIS function's scope is now used correctly.
                if (document.activeElement !== saveBtn) {
                    const nameText = listItem.querySelector('.list-name-text');
                    nameInput.value = nameText.textContent;
                    toggleEditMode(listId, false);
                }
            }, 100);
        };
    }
}

async function updateListName(listId, newName) {
    const listItem = document.getElementById(`list-item-${listId}`);
    const nameText = listItem.querySelector('.list-name-text');
    const nameInput = listItem.querySelector('.edit-list-input');

    // Prevent saving an empty name
    if (!newName.trim()) {
        alert("List name cannot be empty.");
        nameInput.value = nameText.textContent; // Revert to old name
        toggleEditMode(listId, false);
        return;
    }

    try {
        const response = await fetchWithAlert(`${API_BASE}/lists/${listId}`, {
            method: 'PUT', // Or PATCH
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: newName }) // Body should match what your API expects
        });

        if (response && response.ok) {
            // Success! Update the text on the page to reflect the change.
            nameText.textContent = newName;
        } else {
            alert("Failed to update list name.");
            // Revert the input value if the save fails
            nameInput.value = nameText.textContent;
        }
    } catch (err) {
        console.error("Error updating list:", err);
        alert("An error occurred while updating the list.");
        nameInput.value = nameText.textContent;
    } finally {
        // Always switch back to text view, whether it succeeded or failed
        toggleEditMode(listId, false);
    }
}

async function deleteList(listID) {
    const confirmed = confirm("Are you sure you want to delete this list?");
    if (!confirmed) return;

    const response = await fetchWithAlert(`${API_BASE}/lists/${listID}`, {
        method: "DELETE"
    });

    if (!response) {
        showAlert("Failed to delete lists", "error")
        return;
    }

    showAlert("List deleted!", "success")
    loadUserLists(); // Refresh lists
}

async function createList() {
    const listNameField = document.getElementById('listNameField');
    const response = await fetchWithAlert(`${API_BASE}/lists`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({name: listNameField.value })
    });

    if (!response) {
        return;
    }

    showAlert("List created succesfuly", "success");
    loadUserLists();
    listNameField.value = ""; 
}


