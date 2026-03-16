
// Firebase Configuration
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};
// Initialize Firebase (if configured)
let auth, db;
try {
    if (firebaseConfig.apiKey && firebaseConfig.apiKey !== "YOUR_API_KEY") {
        firebase.initializeApp(firebaseConfig);
        auth = firebase.auth();
        db = firebase.firestore();
        console.log("Firebase initialized");
    }
} catch (error) {
    console.log("Running in demo mode");
}
// App State
let currentUser = null;
let cart = [];
let favorites = [];
let orders = [];
// Sample Data with Indian Rupee Prices
const sampleRecipes = [
    { id: 1, name: "Pasta Carbonara", cuisine: "Italian", time: "25 min", image: "https://media.istockphoto.com/id/1581084025/photo/plate-with-spaghetti-carbonara-on-a-laid-table.jpg?s=612x612&w=0&k=20&c=8tKlSwoS2e0TE4N7Hb2wgQnCtnY89hHCQ2WytnWU1ug=", ingredients: ["Pasta", "Eggs", "Bacon", "Cheese"], steps: ["Boil pasta", "Cook bacon", "Mix eggs", "Combine"], dietary: "", favorite: false },
    { id: 2, name: "Butter Chicken", cuisine: "Indian", time: "40 min", image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400&h=300&fit=crop", ingredients: ["Chicken", "Tomatoes", "Cream", "Spices"], steps: ["Marinate chicken", "Cook sauce", "Add chicken", "Simmer"], dietary: "Non-Veg", favorite: true },
    { id: 3, name: "Caesar Salad", cuisine: "American", time: "15 min", image: "https://images.unsplash.com/photo-1546793665-c74683f339c1?w=400&h=300&fit=crop", ingredients: ["Lettuce", "Croutons", "Parmesan", "Dressing"], steps: ["Chop lettuce", "Add croutons", "Add cheese", "Dress"], dietary: "Vegetarian", favorite: false },
    { id: 4, name: "Masala Dosa", cuisine: "Indian", time: "15 min", image: "https://delishglobe.com/wp-content/uploads/2024/09/Masala-dosa-1.png", ingredients: ["Rice batter", "Potatoes", "Onions", "Spices"], steps: ["Prepare batter", "Make potato filling", "Spread batter on tawa", "Add filling and fold"], dietary: "Vegetarian", favorite: true }
];
const sampleMenu = [
    { id: 1, name: "Margherita Pizza", price: 12.99, cuisine: "Indian", image: "https://images.unsplash.com/photo-1565299507177-b0ac66763828?w=400&h=300&fit=crop" },
    { id: 2, name: "Chicken Biryani", price: 15.99, cuisine: "Indian", image: "https://ministryofcurry.com/wp-content/uploads/2024/06/chicken-biryani-5-500x500.jpg" },
    { id: 3, name: "Burger & Fries", price: 11.99, cuisine: "Indian", image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop" },
    { id: 4, name: "Dosa", price: 11.99, cuisine: "Indian", image: "https://delishglobe.com/wp-content/uploads/2024/09/Masala-dosa-1.png" },
    { id: 5, name: "Sweets", price: 11.99, cuisine: "Indian", image: "https://t4.ftcdn.net/jpg/02/54/92/05/360_F_254920579_xOIyVqIWxgUi0fSQ8FwBC95YlIVZpuCd.jpg" },
    { id: 6, name: "Ice creams", price: 11.99, cuisine: "Indian", image: "https://media.gettyimages.com/id/157472912/photo/ice-cream-composition-on-a-bowl.jpg?s=612x612&w=gi&k=20&c=AniWX1OhaarUxCkgjUoKiA3bKVllK0upCylW6Z0PCMQ=" },
    { id: 7, name: "Tandoori", price: 11.99, cuisine: "Indian", image: "https://www.kitchensanctuary.com/wp-content/uploads/2025/07/Tandoori-Chicken-Square-FS.jpg" },
    { id: 8, name: "Mocktails", price: 11.99, cuisine: "Indian", image: "https://oliviaskitchen.com/wp-content/uploads/2025/01/cucumber-mojito-mocktail-featured.jpg" }
];
// DOM Elements
const pages = {
    landing: document.getElementById('landing-page'),
    auth: document.getElementById('auth-page'),
    app: document.getElementById('app-page')
};
// Page Navigation
function showPage(pageName) {
    Object.values(pages).forEach(page => page.classList.remove('active'));
    pages[pageName].classList.add('active');
}
// Auth Functions
async function login(email, password) {
    if (auth) {
        try {
            await auth.signInWithEmailAndPassword(email, password);
            showApp();
        } catch (error) {
            alert(error.message);
        }
    } else {
        // Demo login
        currentUser = { email, name: email.split('@')[0] };
        showApp();
    }
}
async function signup(name, email, password) {
    if (auth) {
        try {
            const result = await auth.createUserWithEmailAndPassword(email, password);
            await result.user.updateProfile({ displayName: name });
            showApp();
        } catch (error) {
            alert(error.message);
        }
    } else {
        currentUser = { email, name };
        showApp();
    }
}
function showApp() {
    showPage('app');
    updateUserUI();
    renderDashboard();
}
// User Interface
function updateUserUI() {
    const userName = document.querySelector('.user-name');
    const welcomeMsg = document.getElementById('welcomeMessage');
    if (currentUser) {
        userName.textContent = currentUser.name || 'User';
        welcomeMsg.textContent = `Welcome back, ${currentUser.name || 'User'}!`;
    }
}
// Render Functions
function renderDashboard() {
    renderSavedRecipes();
    renderRecentOrders();
    renderRecommended();
}
function renderSavedRecipes() {
    const container = document.getElementById('savedRecipesList');
    const favRecipes = sampleRecipes.filter(r => r.favorite).slice(0, 3); 
    container.innerHTML = favRecipes.map(recipe => `
        <div class="recipe-item">
            <img src="${recipe.image}" alt="${recipe.name}" style="width: 50px; height: 50px; border-radius: 8px;">
            <div>
                <strong>${recipe.name}</strong>
                <p>${recipe.cuisine} • ${recipe.time}</p>
            </div>
        </div>
    `).join('');
}
function renderRecentOrders() {
    const container = document.getElementById('recentOrdersList');
    container.innerHTML = `
        <div class="order-item">
            <strong>Order #1234</strong>
            <p>2 items • ₹550</p>
            <small>Today</small>
        </div>
    `;
}
function renderRecommended() {
    const container = document.getElementById('recommendedRecipes');
    container.innerHTML = sampleRecipes.map(recipe => `
        <div class="card">
            <img src="${recipe.image}" class="card-img" alt="${recipe.name}">
            <div class="card-content">
                <h3 class="card-title">${recipe.name}</h3>
                <p class="card-meta">${recipe.cuisine} • ${recipe.time}</p>
                <div class="card-actions">
                    <button class="btn btn-outline" onclick="viewRecipe(${recipe.id})">View</button>
                    <button class="btn ${recipe.favorite ? 'btn-primary' : 'btn-outline'}" 
                            onclick="toggleFavorite(${recipe.id})">
                        <i class="fas fa-heart"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}
function renderRecipes() {
    const container = document.getElementById('recipesList');
    container.innerHTML = sampleRecipes.map(recipe => `
        <div class="card">
            <img src="${recipe.image}" class="card-img" alt="${recipe.name}">
            <div class="card-content">
                <h3 class="card-title">${recipe.name}</h3>
                <p class="card-meta">${recipe.cuisine} • ${recipe.time}</p>
                <div class="card-actions">
                    <button class="btn btn-outline" onclick="viewRecipe(${recipe.id})">View Recipe</button>
                    <button class="btn ${recipe.favorite ? 'btn-primary' : 'btn-outline'}" 
                            onclick="toggleFavorite(${recipe.id})">
                        <i class="fas fa-heart"></i> ${recipe.favorite ? 'Saved' : 'Save'}
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}
function renderMenu() {
    const container = document.getElementById('menuList');
    container.innerHTML = sampleMenu.map(item => `
        <div class="card">
            <img src="${item.image}" class="card-img" alt="${item.name}">
            <div class="card-content">
                <h3 class="card-title">${item.name}</h3>
                <p class="card-meta">${item.cuisine}</p>
                <div class="card-price">₹${item.price}</div>
                <div class="card-actions">
                    <button class="btn btn-primary" onclick="addToCart(${item.id})">
                        <i class="fas fa-cart-plus"></i> Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}
// Cart Functions
function addToCart(itemId) {
    const item = sampleMenu.find(m => m.id === itemId);
    const existing = cart.find(c => c.id === itemId);
    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...item, quantity: 1 });
    }   
    updateCartUI();
    showNotification(`${item.name} added to cart!`);
}
function updateCartUI() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.querySelector('.cart-count').textContent = count;
    const itemsContainer = document.getElementById('cartItems');
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    if (cart.length === 0) {
        itemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
    } else {
        itemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div>
                    <strong>${item.name}</strong>
                    <p>₹${item.price} × ${item.quantity}</p>
                </div>
                <div>
                    <button onclick="updateQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
        `).join('');
    } 
    document.getElementById('cartTotal').textContent = `₹${total.toFixed(2)}`;
}
function updateQuantity(itemId, change) {
    const item = cart.find(c => c.id === itemId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            cart = cart.filter(c => c.id !== itemId);
        }
        updateCartUI();
    }
}
// Cart UI
function toggleCart() {
    const sidebar = document.querySelector('.cart-sidebar');
    const overlay = document.querySelector('.cart-overlay');
    sidebar.classList.toggle('active');
    overlay.classList.toggle('active');
}
// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Navigation
    document.getElementById('loginBtn').addEventListener('click', () => showPage('auth'));
    document.getElementById('signupBtn').addEventListener('click', () => {
        showPage('auth');
        document.querySelector('[data-tab="signup"]').click();
    });
    document.getElementById('discoverBtn').addEventListener('click', () => {
        if (!currentUser) {
            showPage('auth');
        } else {
            showPage('app');
            document.querySelector('[href="#recipes"]').click();
        }
    });
    document.getElementById('orderBtn').addEventListener('click', () => {
        if (!currentUser) {
            showPage('auth');
        } else {
            showPage('app');
            document.querySelector('[href="#menu"]').click();
        }
    }); 
    // Auth Tabs
    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
            
            tab.classList.add('active');
            document.getElementById(tab.dataset.tab + 'Form').classList.add('active');
        });
    });   
    // Login Form
    document.querySelector('#loginForm form').addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        login(email, password);
    });   
    // Signup Form
    document.querySelector('#signupForm form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('signupName').value;
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;
        signup(name, email, password);
    });    
    // Back Buttons
    document.querySelectorAll('.btn-back').forEach(btn => {
        btn.addEventListener('click', () => showPage('landing'));
    });   
    // Cart
    document.getElementById('cartBtn').addEventListener('click', toggleCart);
    document.querySelector('.close-cart').addEventListener('click', toggleCart);
    document.querySelector('.cart-overlay').addEventListener('click', toggleCart);  
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
        if (auth) auth.signOut();
        currentUser = null;
        cart = [];
        showPage('landing');
    }); 
    // App Navigation
    document.querySelectorAll('.app-nav-links a, .mobile-nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const target = this.getAttribute('href').substring(1);       
            // Update active state
            document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(l => {
                l.classList.remove('active');
            });
            this.classList.add('active');           
            // Show section
            document.querySelectorAll('.app-section').forEach(section => {
                section.classList.remove('active');
            });
            document.getElementById(target).classList.add('active');           
            // Load content
            if (target === 'recipes') renderRecipes();
            if (target === 'menu') renderMenu();
            if (target === 'favorites') renderFavorites();
            if (target === 'orders') renderOrders();
        });
    });   
    // Checkout
    document.getElementById('checkoutBtn').addEventListener('click', () => {
        if (cart.length === 0) {
            alert('Your cart is empty');
            return;
        }       
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const order = {
            id: Date.now(),
            items: [...cart],
            total: total,
            date: new Date().toLocaleDateString('en-IN')
        };       
        orders.unshift(order);
        cart = [];
        updateCartUI();
        toggleCart();
        alert(`Order placed successfully! Total: ₹${total.toFixed(2)}`);        
        // Show orders page
        document.querySelector('[href="#orders"]').click();
        renderOrders();
    });    
    // Render landing page content
    renderLanding();
});
// Landing Page Content
function renderLanding() {
    const trendingContainer = document.getElementById('trendingRecipes');
    const popularContainer = document.getElementById('popularDishes');  
    trendingContainer.innerHTML = sampleRecipes.map(recipe => `
        <div class="card">
            <img src="${recipe.image}" class="card-img" alt="${recipe.name}">
            <div class="card-content">
                <h3 class="card-title">${recipe.name}</h3>
                <p class="card-meta">${recipe.cuisine} • ${recipe.time}</p>
                <button class="btn btn-outline" onclick="viewRecipe(${recipe.id})">View Recipe</button>
            </div>
        </div>
    `).join('');    
    popularContainer.innerHTML = sampleMenu.map(item => `
        <div class="card">
            <img src="${item.image}" class="card-img" alt="${item.name}">
            <div class="card-content">
                <h3 class="card-title">${item.name}</h3>
                <p class="card-meta">${item.cuisine}</p>
                <div class="card-price">₹${item.price}</div>
                <button class="btn btn-primary" onclick="addToCart(${item.id})">Add to Cart</button>
            </div>
        </div>
    `).join('');
}
// Additional Functions
function viewRecipe(recipeId) {
    if (!currentUser) {
        showPage('auth');
        return;
    }   
    const recipe = sampleRecipes.find(r => r.id === recipeId);
    alert(`Recipe: ${recipe.name}\n\nIngredients:\n${recipe.ingredients.join(', ')}\n\nSteps:\n${recipe.steps.join('\n')}`);
}
function toggleFavorite(recipeId) {
    if (!currentUser) {
        showPage('auth');
        return;
    }  
    const recipe = sampleRecipes.find(r => r.id === recipeId);
    recipe.favorite = !recipe.favorite; 
    if (recipe.favorite && !favorites.includes(recipeId)) {
        favorites.push(recipeId);
    } else {
        favorites = favorites.filter(id => id !== recipeId);
    } 
    renderRecipes();
    renderRecommended();
    renderDashboard();
}
function renderFavorites() {
    const container = document.getElementById('favoritesList');
    const favRecipes = sampleRecipes.filter(r => r.favorite);  
    container.innerHTML = favRecipes.length > 0 ? 
        favRecipes.map(recipe => `
            <div class="card">
                <img src="${recipe.image}" class="card-img" alt="${recipe.name}">
                <div class="card-content">
                    <h3 class="card-title">${recipe.name}</h3>
                    <p class="card-meta">${recipe.cuisine} • ${recipe.time}</p>
                    <button class="btn btn-outline" onclick="viewRecipe(${recipe.id})">View</button>
                    <button class="btn btn-primary" onclick="toggleFavorite(${recipe.id})">
                        <i class="fas fa-heart"></i> Remove
                    </button>
                </div>
            </div>
        `).join('') :
        '<p>No favorites yet. Save some recipes!</p>';
}
function renderOrders() {
    const container = document.getElementById('ordersList');   
    container.innerHTML = orders.length > 0 ?
        orders.map(order => `
            <div class="order-card" style="background: white; padding: 20px; margin-bottom: 15px; border-radius: 10px; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
                <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                    <div>
                        <strong>Order #${order.id}</strong>
                        <p style="color: #666; margin-top: 5px;">${order.date}</p>
                    </div>
                    <div style="text-align: right;">
                        <strong style="color: #ff6b35; font-size: 18px;">₹${order.total.toFixed(2)}</strong>
                    </div>
                </div>
                <div style="border-top: 1px solid #eee; padding-top: 10px;">
                    ${order.items.map(item => `<p style="margin: 5px 0; color: #555;">${item.name} × ${item.quantity}</p>`).join('')}
                </div>
            </div>
        `).join('') :
        '<p>No orders yet. Place your first order!</p>';
}
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;  
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #28a745;
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 3000;
        animation: slideIn 0.3s ease;
    `;  
    document.body.appendChild(notification); 
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}
// Add notification animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);
// Initialize Firebase Auth Listener
if (auth) {
    auth.onAuthStateChanged(user => {
        currentUser = user;
        if (user) {
            showPage('app');
            updateUserUI();
        }
    });
}
// Initialize the app
function init() {
    // Check if user is already logged in (demo mode)
    const demoUser = localStorage.getItem('demoUser');
    if (demoUser) {
        currentUser = JSON.parse(demoUser);
        showPage('app');
        updateUserUI();
        renderDashboard();
    }    
    // For demo purposes, save user to localStorage
    window.addEventListener('beforeunload', () => {
        if (currentUser && !auth) {
            localStorage.setItem('demoUser', JSON.stringify(currentUser));
        }
    });
}
init();