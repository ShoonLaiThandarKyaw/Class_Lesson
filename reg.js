// DOM Elements - Views
const registerBox = document.getElementById('register-box');
const loginBox = document.getElementById('login-box');
const homeBox = document.getElementById('home-box');

// Forms
const registerForm = document.getElementById('register-form');
const loginForm = document.getElementById('login-form');
const itemForm = document.getElementById('item-form');

// Banners & Home Display
const loginNotice = document.getElementById('login-notice');
const loginGlobalError = document.getElementById('login-global-error');
const welcomeUser = document.getElementById('welcome-user');
const userEmailDisplay = document.getElementById('user-email-display');
const welcomeBase = welcomeUser.textContent; 

// CRUD Elements
const formHeading = document.getElementById('form-heading');
const editItemIdInput = document.getElementById('edit-item-id');
const itemTitleInput = document.getElementById('item-title');
const itemDescInput = document.getElementById('item-desc');
const saveItemBtn = document.getElementById('save-item-btn');
const cancelEditBtn = document.getElementById('cancel-edit-btn');
const itemsList = document.getElementById('items-list');
const itemCount = document.getElementById('item-count');

// Helper: Show error under specific input
function showFieldError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    input.classList.add('input-error');
    errorEl.textContent = message;
}

// Helper: Clear error from specific input
function clearFieldError(inputId, errorId) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    input.classList.remove('input-error');
    errorEl.textContent = "";
}

// Helper: Switch between views
function showView(view) {
    registerBox.classList.add('hidden');
    loginBox.classList.add('hidden');
    homeBox.classList.add('hidden');

    if (view === "register") registerBox.classList.remove('hidden');
    if (view === "login") loginBox.classList.remove('hidden');
    if (view === "home") homeBox.classList.remove('hidden');
}

// 2. Register Form Submit
registerForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-confirm').value;

    let isValid = true;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Validate Name
    if (name === "") {
        showFieldError('reg-name', 'reg-name-error', "Full name is required.");
        isValid = false;
    } else {
        clearFieldError('reg-name', 'reg-name-error');
    }

    // Validate Email
    if (email === "") {
        showFieldError('reg-email', 'reg-email-error', "Email is required.");
        isValid = false;
    } else if (!emailPattern.test(email)) {
        showFieldError('reg-email', 'reg-email-error', "Enter a valid email address.");
        isValid = false;
    } else {
        clearFieldError('reg-email', 'reg-email-error');
    }

    // Validate Password
    if (password.length < 6) {
        showFieldError('reg-password', 'reg-password-error', "Password must be at least 6 characters.");
        isValid = false;
    } else {
        clearFieldError('reg-password', 'reg-password-error');
    }

    // Validate Confirm Password
    if (confirm === "") {
        showFieldError('reg-confirm', 'reg-confirm-error', "Please confirm your password.");
        isValid = false;
    } else if (password !== confirm) {
        showFieldError('reg-confirm', 'reg-confirm-error', "Passwords do not match.");
        isValid = false;
    } else {
        clearFieldError('reg-confirm', 'reg-confirm-error');
    }

    if (!isValid) return;

    const userData = { name, email, password };
    localStorage.setItem('registeredUser', JSON.stringify(userData));

    registerForm.reset();
    loginGlobalError.classList.add('hidden');
    loginNotice.textContent = "Registration successful! Please log in.";
    loginNotice.classList.remove('hidden');
    showView('login');
});

// 3. Login Form Submit
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    loginNotice.classList.add('hidden');
    loginGlobalError.classList.add('hidden');

    let isValid = true;

    if (email === "") {
        showFieldError('login-email', 'login-email-error', "Email is required.");
        isValid = false;
    } else {
        clearFieldError('login-email', 'login-email-error');
    }

    if (password === "") {
        showFieldError('login-password', 'login-password-error', "Password is required.");
        isValid = false;
    } else {
        clearFieldError('login-password', 'login-password-error');
    }

    if (!isValid) return;

    const storedData = localStorage.getItem('registeredUser');

    if (!storedData) {
        loginGlobalError.textContent = "No registered account found. Please register first.";
        loginGlobalError.classList.remove('hidden');
        return;
    }

    const savedUser = JSON.parse(storedData);

    if (email === savedUser.email && password === savedUser.password) {
        localStorage.setItem('isLoggedIn', 'true');
        loginForm.reset();
        loadHome(savedUser);
    } else {
        loginGlobalError.textContent = "Invalid email or password.";
        loginGlobalError.classList.remove('hidden');
    }
});

// HOME CRUD OPERATIONS (Create, Read, Update, Delete)

function getItems() {
    return JSON.parse(localStorage.getItem('userItems')) || [];
}

function saveItems(items) {
    localStorage.setItem('userItems', JSON.stringify(items));
}

function escapeHTML(str) {
    const div = document.createElement('div'); // FIX: was "docume-btent"
    div.textContent = str;
    return div.innerHTML;
}

function renderItems() {
    const items = getItems();
    itemCount.textContent = items.length;

    if (items.length === 0) {
        itemsList.innerHTML = `<p class='empty-state'>No items yet. Add a title and description above.</p>`;
        return;
    }

    itemsList.innerHTML = items // FIX: was "innerHTMl" (wrong case)
        .map(
            (item) => `
                <div class='item-card' data-id='${item.id}'>
                    <div class='item-content'>
                        <h4>${escapeHTML(item.title)}</h4>
                        <p>${escapeHTML(item.description)}</p> <!-- FIX: was "descrption" -->
                    </div>
                    <div class='item-actions'>
                        <button type='button' class='action-btn edit-btn' title='Edit'>Edit</button>
                        <button type='button' class='action-btn delete-btn' title='Delete'>Delete</button>
                    </div>
                </div>
            `
        )
        .join("");
}

function resetItemForm() {
    itemForm.reset();
    editItemIdInput.value = "";
    formHeading.textContent = "Create New Item";
    saveItemBtn.textContent = "Add New";
    cancelEditBtn.classList.add('hidden');
    clearFieldError('item-title', 'item-title-error');
    clearFieldError('item-desc', 'item-desc-error');
}

// Create Or Update Item on Form Submit

itemForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const title = itemTitleInput.value.trim();
    const description = itemDescInput.value.trim();
    const editId = editItemIdInput.value;

    let isValid = true;

    if (title === "") {
        showFieldError('item-title', 'item-title-error', "Title is required.");
        isValid = false;
    } else {
        clearFieldError('item-title', 'item-title-error');
    }

    if (description === "") {
        showFieldError('item-desc', 'item-desc-error', "Description is required.");
        isValid = false;
    } else {
        clearFieldError('item-desc', 'item-desc-error');
    }

    if (!isValid) return;

    const items = getItems();

    if (editId) {
        const index = items.findIndex((item) => item.id === Number(editId));
        if (index !== -1) {
            items[index].title = title;
            items[index].description = description;
        }
    } else {
        items.push({
            id: Date.now(),
            title,
            description,
        });
    }

    saveItems(items);
    resetItemForm();
    renderItems();
});

cancelEditBtn.addEventListener('click', () => {
    resetItemForm();
});

itemsList.addEventListener('click', (e) => {
    const editBtn = e.target.closest('.edit-btn');    
    const deleteBtn = e.target.closest('.delete-btn'); 

    if (!editBtn && !deleteBtn) return;

    const itemCard = e.target.closest('.item-card');  
    const itemId = Number(itemCard.getAttribute('data-id')); 
    const items = getItems();

    // Handle Edit
    if (editBtn) {
        const targetItem = items.find((item) => item.id === itemId);
        if (targetItem) {
            editItemIdInput.value = targetItem.id;
            itemTitleInput.value = targetItem.title;
            itemDescInput.value = targetItem.description;

            formHeading.textContent = "Edit Item";
            saveItemBtn.textContent = "Update Item";
            cancelEditBtn.classList.remove('hidden');

            clearFieldError('item-title', 'item-title-error');
            clearFieldError('item-desc', 'item-desc-error');
            itemTitleInput.focus();
        }
    }

    // Handle Delete
    if (deleteBtn) {
        const updatedItems = items.filter((item) => item.id !== itemId);
        saveItems(updatedItems);

        if (Number(editItemIdInput.value) === itemId) {
            resetItemForm();
        }

        renderItems();
    }
});

// 4. Load Home View
function loadHome(user) {
    welcomeUser.textContent = `${welcomeBase} ${user.name}`;
    userEmailDisplay.textContent = user.email;
    renderItems();
    showView("home");
}

// 5. Navigation Links & Logout

document.getElementById('go-to-login').addEventListener('click', (e) => {
    e.preventDefault();
    loginNotice.classList.add('hidden');
    loginGlobalError.classList.add('hidden');
    showView('login');
});

document.getElementById('go-to-register').addEventListener('click', (e) => {
    e.preventDefault();
    showView('register');
});

document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem('isLoggedIn');
    loginNotice.textContent = "You have been logged out.";
    loginNotice.classList.remove('hidden'); 
    loginGlobalError.classList.add('hidden');
    showView('login');
});

// 6. Persist login on page refresh

window.addEventListener('DOMContentLoaded', () => {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const storedData = localStorage.getItem('registeredUser');

    if (isLoggedIn === "true" && storedData) {
        loadHome(JSON.parse(storedData));
    } else if (storedData) {
        showView('login');
    } else {
        showView('register');
    }
});