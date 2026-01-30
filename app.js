
// DOM Elements
const subtotalEl = document.getElementById("subtotal");
const totalEl = document.getElementById("total");
const shippingPriceEl = document.getElementById("shipping-price");
const cartListEl = document.getElementById("cart-list");
const addItemBtn = document.getElementById("add-item-btn");
const itemModal = document.getElementById("item-modal");
const itemForm = document.getElementById("item-form");
const deleteModal = document.getElementById("delete-modal");
const confirmDeleteBtn = document.getElementById("confirm-delete-btn");
const modalTitle = document.getElementById("modal-title");
const limitPopup = document.getElementById("limit-popup");

// Promo Code Elements
const promoCodeInput = document.getElementById("promo-code-input");
const applyPromoBtn = document.getElementById("apply-promo-btn");
const removePromoBtn = document.getElementById("remove-promo-btn");
const promoMessage = document.getElementById("promo-message");
const discountRow = document.getElementById("discount-row");
const discountAmountEl = document.getElementById("discount-amount");
const discountBadge = document.getElementById("discount-badge");

// State
let shippingPrice = 5.00; // Adjusted for realism
let itemToDelete = null;
let itemToEdit = null;
let appliedPromoCode = null;

// Promo Codes Configuration
const promoCodes = {
    'SAVE10': { type: 'percentage', value: 10, description: '10% off' },
    'SAVE20': { type: 'percentage', value: 20, description: '20% off' },
    'FREESHIP': { type: 'fixed', value: shippingPrice, description: 'Free shipping' },
    'FLAT50': { type: 'fixed', value: 50, description: '$50 off' },
    'LUXE': { type: 'percentage', value: 25, description: '25% VIP Discount' },
};

// Initial Data
const defaultItems = [
    {
        id: Date.now(),
        name: "Luxe Runner X1",
        image: "img/sneaker.png",
        price: 249.00,
        description: "Adaptive cushioning, futuristic iridescent finish.",
        orderLimit: 5,
        quantity: 1
    },
    {
        id: Date.now() + 1,
        name: "Chronos Elite",
        image: "img/watch.png",
        price: 399.00,
        description: "Titanium case, health tracking, 7-day battery.",
        orderLimit: 3,
        quantity: 1
    },
    {
        id: Date.now() + 2,
        name: "Sonic Pro",
        image: "img/headphones.png",
        price: 199.00,
        description: "Active noise cancelling, gold accents, hi-fi audio.",
        orderLimit: 5,
        quantity: 1
    }
];

let cartItems = [...defaultItems];

// --- Core Functions ---

const formatCurrency = (amount) => {
    return "$" + amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const calculateDiscount = (subtotal) => {
    if (!appliedPromoCode) return 0;
    const promo = promoCodes[appliedPromoCode];
    if (!promo) return 0;

    let discount = 0;
    if (promo.type === 'percentage') {
        discount = (subtotal * promo.value) / 100;
    } else if (promo.type === 'fixed') {
        // Special case for Free Shipping
        if (appliedPromoCode === 'FREESHIP') {
            discount = shippingPrice; // Technically discount covers shipping
        } else {
            discount = Math.min(promo.value, subtotal);
        }
    }
    return discount;
};

const calculateTotals = () => {
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // For free shipping, we usually apply it at the end, but the logic here handles it via discount amount
    // Let's stick to reference logic: Total = (Subtotal - Discount) + Shipping

    // Special handling for Free Shipping code to match UI expectation
    const isFreeShip = appliedPromoCode === 'FREESHIP';
    const effectiveShipping = isFreeShip ? 0 : shippingPrice;

    let discount = calculateDiscount(subtotal);
    // If promo is FREESHIP, the calculator returns shippingPrice as discount.
    // So logic: Total = Subtotal - Discount + Shipping
    // Total = S - S + S = S (Wrong?)

    // Let's refine logic.
    // Reference: 
    // if FREESHIP -> total = subtotal (shipping is 0 effectively)
    // else -> total = subtotal - discount + shipping

    let total = 0;
    if (isFreeShip) {
        discount = 0; // We don't show a dollar off amount for subtotal, we just zero shipping
        total = subtotal;
    } else {
        total = subtotal - discount + shippingPrice;
    }

    // Update UI
    subtotalEl.innerText = formatCurrency(subtotal);
    shippingPriceEl.innerText = isFreeShip ? "Free" : formatCurrency(shippingPrice);

    if (appliedPromoCode && (discount > 0 || isFreeShip)) {
        discountRow.classList.remove("hidden");
        discountBadge.textContent = appliedPromoCode;
        if (isFreeShip) {
            discountAmountEl.innerText = "Free Shipping";
        } else {
            discountAmountEl.innerText = "-" + formatCurrency(discount);
        }
    } else {
        discountRow.classList.add("hidden");
    }

    totalEl.innerText = formatCurrency(total);
};

const renderCartItems = () => {
    cartListEl.innerHTML = "";

    if (cartItems.length === 0) {
        cartListEl.innerHTML = `<li class="text-center" style="padding: 2rem; color: var(--primary-dim);">Your cart is empty.</li>`;
        calculateTotals();
        return;
    }

    cartItems.forEach(item => {
        const li = document.createElement("li");
        li.className = "cart-item";
        li.setAttribute("data-id", item.id);

        li.innerHTML = `
            <div class="item-image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="item-details">
                <h3 class="item-name">${item.name}</h3>
                <p class="item-desc">${item.description}</p>
                <span class="item-price">${formatCurrency(item.price * item.quantity)}</span>
            </div>
            <div class="item-actions">
                <div class="action-buttons">
                    <button class="btn-icon" data-action="edit" title="Edit">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" class="feather">
                            <path d="M11 4H4C2.89543 4 2 4.89543 2 6V20C2 21.1046 2.89543 22 4 22H18C19.1046 22 20 21.1046 20 20V13M18.5 2.5C18.8978 2.10217 19.4374 1.87868 20 1.87868C20.5626 1.87868 21.1022 2.10217 21.5 2.5C21.8978 2.89782 22.1213 3.43739 22.1213 4C22.1213 4.56261 21.8978 5.10217 21.5 5.5L12 15L8 19L9 15L18.5 2.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </button>
                    <button class="btn-icon delete" data-action="delete" title="Remove">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" class="feather">
                            <path d="M3 6H5H21M19 6V20C19 21.1046 18.1046 22 17 22H7C5.89543 22 5 21.1046 5 20V6M8 6V4C8 2.89543 8.89543 2 10 2H14C15.1046 2 16 2.89543 16 4V6M10 11V17M14 11V17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                        </svg>
                    </button>
                </div>
                <div class="quantity-control">
                    <button class="quantity-btn" data-action="decrease">−</button>
                    <span class="quantity-display">${item.quantity}</span>
                    <button class="quantity-btn" data-action="increase">+</button>
                </div>
            </div>
        `;
        cartListEl.appendChild(li);
    });

    calculateTotals();
};

const updateQuantity = (id, change) => {
    const item = cartItems.find(i => i.id === id);
    if (!item) return;

    const newQuantity = item.quantity + change;

    // Check bounds
    if (newQuantity < 1) return; // Minimum 1 logic (use delete to remove)

    // Check limit
    if (newQuantity > item.orderLimit) {
        showLimitPopup();
        return;
    }

    item.quantity = newQuantity;
    renderCartItems();
};

const deleteItem = (id) => {
    cartItems = cartItems.filter(i => i.id !== id);
    hideDeleteModal();
    renderCartItems();
};

const createOrUpdateItem = (data) => {
    const id = document.getElementById("item-id-input").value;

    if (id) {
        // Update
        const index = cartItems.findIndex(i => i.id == id);
        if (index !== -1) {
            cartItems[index] = { ...cartItems[index], ...data };
        }
    } else {
        // Create
        const newItem = {
            id: Date.now(),
            ...data,
            quantity: 1
        };
        cartItems.push(newItem);
    }

    hideItemModal();
    renderCartItems();
};

// --- UI Interaction Functions ---

function showItemModal(item = null) {
    if (item) {
        modalTitle.innerText = "Edit Item";
        document.getElementById("item-id-input").value = item.id;
        document.getElementById("item-name").value = item.name;
        document.getElementById("item-price").value = item.price;
        document.getElementById("item-image").value = item.image;
        document.getElementById("item-description").value = item.description || "";
        document.getElementById("item-order-limit").value = item.orderLimit;
    } else {
        modalTitle.innerText = "Add New Item";
        document.getElementById("item-id-input").value = "";
        itemForm.reset();
    }
    itemModal.classList.remove("hidden");
    // Small timeout to allow display:block to apply before opacity transition
    setTimeout(() => itemModal.classList.add("open"), 10);
}

function hideItemModal() {
    itemModal.classList.remove("open");
    setTimeout(() => itemModal.classList.add("hidden"), 300); // Match CSS transition duration
}

function showDeleteModal(id) {
    itemToDelete = id;
    deleteModal.classList.remove("hidden");
    setTimeout(() => deleteModal.classList.add("open"), 10);
}

function hideDeleteModal() {
    deleteModal.classList.remove("open");
    itemToDelete = null;
    setTimeout(() => deleteModal.classList.add("hidden"), 300);
}

function showLimitPopup() {
    limitPopup.classList.remove("hidden");
    setTimeout(() => limitPopup.classList.add("open"), 10);
}

function hideLimitPopup() {
    limitPopup.classList.remove("open");
    setTimeout(() => limitPopup.classList.add("hidden"), 300);
}

function showPromoMessage(msg, type) {
    promoMessage.textContent = msg;
    promoMessage.className = `promo-message ${type === 'error' ? 'text-red' : 'text-green'}`;
    setTimeout(() => {
        promoMessage.textContent = "";
    }, 3000);
}

// --- Event Listeners ---

// Global exposure for onclick in HTML (though I prefer event delegation, for close buttons generic handling)
window.hideItemModal = hideItemModal;
window.hideDeleteModal = hideDeleteModal;
window.hideLimitPopup = hideLimitPopup;

addItemBtn.addEventListener("click", () => showItemModal());

// Form Submit
itemForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = {
        name: document.getElementById("item-name").value,
        price: parseFloat(document.getElementById("item-price").value),
        image: document.getElementById("item-image").value,
        description: document.getElementById("item-description").value,
        orderLimit: parseInt(document.getElementById("item-order-limit").value)
    };
    createOrUpdateItem(data);
});

// Delete Confirm
confirmDeleteBtn.addEventListener("click", () => {
    if (itemToDelete) deleteItem(itemToDelete);
});

// List Actions Delegation
cartListEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;

    const li = btn.closest("li");
    if (!li) return;

    const id = parseInt(li.getAttribute("data-id"));
    const action = btn.dataset.action;

    if (action === "increase") updateQuantity(id, 1);
    if (action === "decrease") updateQuantity(id, -1);
    if (action === "delete") showDeleteModal(id);
    if (action === "edit") {
        const item = cartItems.find(i => i.id === id);
        showItemModal(item);
    }
});

// Promo Code Logic
applyPromoBtn.addEventListener("click", () => {
    const code = promoCodeInput.value.trim().toUpperCase();
    if (!code) {
        showPromoMessage("Please enter a code", "error");
        return;
    }
    if (appliedPromoCode === code) {
        showPromoMessage("Code already applied", "error");
        return;
    }
    if (promoCodes[code]) {
        appliedPromoCode = code;
        promoCodeInput.value = "";
        showPromoMessage(`${code} Applied!`, "success");
        calculateTotals();
    } else {
        showPromoMessage("Invalid Code", "error");
    }
});

removePromoBtn.addEventListener("click", () => {
    appliedPromoCode = null;
    promoCodeInput.value = "";
    calculateTotals();
});

// Close modals on outside click
window.addEventListener("click", (e) => {
    if (e.target.classList.contains("modal-overlay")) {
        e.target.classList.remove("open");
        setTimeout(() => e.target.classList.add("hidden"), 300);
    }
});

// Initialize
renderCartItems();
