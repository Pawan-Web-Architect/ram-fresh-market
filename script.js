// 1. THE MASTER FILTER FUNCTION
function filterCategory(categoryName) {
    const productContainer = document.getElementById('product-container');
    const storeTitle = document.getElementById('store-title');
    
    if (!storeTitle) alert("🚨 ERROR: Missing id='store-title' in index.html!");
    if (!productContainer) return;

    let products = JSON.parse(localStorage.getItem('storeInventory')) || [];
    productContainer.innerHTML = ''; 

    let filteredProducts;
    if (categoryName === 'all') {
        filteredProducts = products;
    } else {
        filteredProducts = products.filter(item => {
            const safeItemCategory = (item.category || "").trim().toLowerCase();
            const safeSearchCategory = categoryName.trim().toLowerCase();
            return safeItemCategory === safeSearchCategory;
        });
    }

    if (storeTitle) {
        if (categoryName === 'deals') {
            storeTitle.textContent = "Today's Deals";
        } else if (categoryName === 'all') {
            storeTitle.textContent = "All Products";
        } else {
            storeTitle.textContent = categoryName.charAt(0).toUpperCase() + categoryName.slice(1) + " Products";
        }
    }

    if (filteredProducts.length === 0) {
        productContainer.innerHTML = `<p style="text-align:center; width:100%; color: gray; font-size: 18px;">Aisle is empty.</p>`;
    } else {
        filteredProducts.forEach(item => {
            // ⭐ UPGRADE: We added hidden data tags to the button so the Cart knows what to grab!
            const cardHTML = `
                <div class="product-card">
                    <div class="discount-badge">${item.discount}</div>
                    <img src="${item.image}" alt="${item.name}">
                    <div class="product-title">${item.name}</div>
                    <div class="product-price">₹${item.price} <span class="mrp">₹${item.mrp}</span></div>
                    <button class="add-to-cart" data-name="${item.name}" data-price="${item.price}" data-image="${item.image}">Add to Cart</button>
                </div>
            `;
            productContainer.innerHTML += cardHTML;
        });
        
        attachCartEvents();
    }
}

// ==========================================
// 2. THE SMART CART LOGIC (UPGRADED!)
// ==========================================
let cart = []; // The shopping basket

const cartSidebar = document.getElementById('cart-sidebar');
const cartOverlay = document.getElementById('cart-overlay');
const closeCartBtn = document.getElementById('close-cart-btn');
const cartDisplayButton = document.querySelector('.cart-btn');
const cartItemsContainer = document.getElementById('cart-items-container');
const cartTotalPrice = document.getElementById('cart-total-price');

// Open/Close Cart
cartDisplayButton.addEventListener('click', () => {
    cartSidebar.classList.add('open');
    cartOverlay.classList.add('active');
});

function closeCart() {
    cartSidebar.classList.remove('open');
    cartOverlay.classList.remove('active');
}
closeCartBtn.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

// Add Items to Cart
function attachCartEvents() {
    const addToCartButtons = document.querySelectorAll('.add-to-cart');
    
    addToCartButtons.forEach(button => {
        button.onclick = (event) => {
            const itemName = event.target.getAttribute('data-name');
            const itemPrice = parseFloat(event.target.getAttribute('data-price'));
            const itemImage = event.target.getAttribute('data-image');

            // ⭐ THE UPGRADE: Check if item is ALREADY in the cart
            const existingItem = cart.find(item => item.name === itemName);

            if (existingItem) {
                // If it's already there, just increase the quantity!
                existingItem.quantity += 1;
            } else {
                // If it's brand new, add it with a quantity of 1
                cart.push({ name: itemName, price: itemPrice, image: itemImage, quantity: 1 });
            }
            
            updateCartUI(); // Redraw the cart
        };
    });
}

// Draw the Slide-Out Menu
function updateCartUI() {
    cartItemsContainer.innerHTML = ''; 
    let totalBill = 0; 
    let totalItems = 0; // Counts total individual items for the top button

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p style="text-align:center; color:gray; margin-top: 20px;">Your cart is empty.</p>';
    } else {
        cart.forEach((item, index) => {
            // Add (Price x Quantity) to the bill
            totalBill += (item.price * item.quantity);
            totalItems += item.quantity; 

            // ⭐ THE UPGRADE: Build the card with (+), (-), and (Trash) buttons
            const cartItemHTML = `
                <div style="display: flex; align-items: center; margin-bottom: 15px; border-bottom: 1px solid #eee; padding-bottom: 10px;">
                    <img src="${item.image}" style="width: 50px; height: 50px; border-radius: 8px; margin-right: 15px; object-fit: cover;">
                    <div style="flex-grow: 1;">
                        <div style="font-weight: 600; font-size: 14px;">${item.name}</div>
                        <div style="color: var(--primary-green); font-weight: bold;">₹${item.price}</div>
                        
                        <div style="display: flex; align-items: center; margin-top: 5px; gap: 10px;">
                            <button onclick="changeQuantity(${index}, -1)" style="padding: 2px 8px; border: 1px solid #ddd; background: white; cursor: pointer; border-radius: 4px; font-weight:bold;">-</button>
                            <span style="font-size: 14px; font-weight: bold;">${item.quantity}</span>
                            <button onclick="changeQuantity(${index}, 1)" style="padding: 2px 8px; border: 1px solid #ddd; background: white; cursor: pointer; border-radius: 4px; font-weight:bold;">+</button>
                        </div>
                    </div>
                    
                    <button onclick="removeItem(${index})" style="background: none; border: none; font-size: 20px; cursor: pointer; margin-left: 10px;" title="Remove Item">🗑️</button>
                </div>
            `;
            cartItemsContainer.innerHTML += cartItemHTML;
        });
    }

    // Update the numbers
    cartTotalPrice.textContent = `₹${totalBill}`;
    if(cartDisplayButton) cartDisplayButton.textContent = `Cart (${totalItems})`;
}

// ⭐ THE UPGRADE: Functions to handle the new buttons
window.changeQuantity = function(index, change) {
    cart[index].quantity += change;
    
    // If they click minus until it hits 0, delete the item completely
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    
    updateCartUI();
};

window.removeItem = function(index) {
    // This completely deletes the item no matter how many are in the cart
    cart.splice(index, 1);
    updateCartUI();
};

// ==========================================

// ==========================================
// 3. STARTUP
// ==========================================
window.onload = function() {
    filterCategory('deals');
    updateCartUI(); // Make sure the cart is empty when page loads
};

// ==========================================
// 4. BULLETPROOF SEARCH LOGIC
// ==========================================
const searchInput = document.getElementById('search-input');
if (searchInput) {
    searchInput.addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase().trim();
        const productContainer = document.getElementById('product-container');
        const storeTitle = document.getElementById('store-title');
        
        let products = JSON.parse(localStorage.getItem('storeInventory')) || [];

        if (searchTerm === '') {
            filterCategory('deals'); 
            return; 
        }

        const searchResults = products.filter(item => 
            (item.name || "").toLowerCase().includes(searchTerm)
        );

        if (storeTitle) storeTitle.textContent = `Searched Products: "${this.value}"`;
        productContainer.innerHTML = '';

        if (searchResults.length === 0) {
            productContainer.innerHTML = `<p style="text-align:center; width:100%; color: gray; font-size: 18px;">Oops! We couldn't find anything matching "${this.value}".</p>`;
        } else {
            searchResults.forEach(item => {
                // ⭐ UPGRADE: Don't forget to add the hidden data tags to searched items too!
                const cardHTML = `
                    <div class="product-card">
                        <div class="discount-badge">${item.discount}</div>
                        <img src="${item.image}" alt="${item.name}">
                        <div class="product-title">${item.name}</div>
                        <div class="product-price">₹${item.price} <span class="mrp">₹${item.mrp}</span></div>
                        <button class="add-to-cart" data-name="${item.name}" data-price="${item.price}" data-image="${item.image}">Add to Cart</button>
                    </div>
                `;
                productContainer.innerHTML += cardHTML;
            });
            attachCartEvents();
        }
    });
}
// ==========================================
// 5. THE WHATSAPP CHECKOUT ENGINE (WITH ADDRESS)
// ==========================================
const checkoutBtn = document.getElementById('checkout-btn');

if (checkoutBtn) {
    checkoutBtn.addEventListener('click', function() {
        // 1. Grab Customer Details
        const name = document.getElementById('customer-name').value.trim();
        const address = document.getElementById('customer-address').value.trim();

        // 2. Safety Checks
        if (cart.length === 0) {
            alert("Your cart is empty!");
            return;
        }
        if (!name || !address) {
            alert("Please enter your Name and Address so we can deliver your order!");
            return;
        }

        const shopPhoneNumber = "918208429854"; // Ensure this is your real number

        // 3. Start writing the receipt
        let orderMessage = "🛒 *NEW ORDER - Ram Fresh Market* 🛒\n\n";
        orderMessage += `👤 *Customer:* ${name}\n`;
        orderMessage += `📍 *Address:* ${address}\n\n`;
        orderMessage += "--------------------------\n";
        orderMessage += "📦 *Order Items:*\n";

        let finalBill = 0;
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            finalBill += itemTotal;
            orderMessage += `▪️ ${item.quantity}x ${item.name} - ₹${itemTotal}\n`; 
        });

        orderMessage += "--------------------------\n";
        orderMessage += `💰 *TOTAL PAYABLE: ₹${finalBill}*\n\n`;
        orderMessage += "Please confirm my order!";

        const encodedMessage = encodeURIComponent(orderMessage);
        const whatsappURL = `https://wa.me/${shopPhoneNumber}?text=${encodedMessage}`;
        
        window.open(whatsappURL, '_blank');

        // Optional: Clear cart and fields after success
        cart = [];
        document.getElementById('customer-name').value = '';
        document.getElementById('customer-address').value = '';
        updateCartUI();
        closeCart();
    });
}