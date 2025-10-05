// Mobile Navigation Toggle
const hamburger = document.querySelector('.hamburger');
const navMenu = document.querySelector('.nav-menu');

if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close mobile menu when clicking on a link
    document.querySelectorAll('.nav-link').forEach(n => n.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    }));
}

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Navbar scroll effect
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        if (window.scrollY > 100) {
            navbar.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
            navbar.style.backdropFilter = 'blur(10px)';
        } else {
            navbar.style.backgroundColor = 'white';
            navbar.style.backdropFilter = 'none';
        }
    }
});

// Order/Checkout functionality
let currentStep = 1;
let cart = [];
let orderTotal = 0;

// Step navigation
function changeStep(direction) {
    const steps = document.querySelectorAll('.order-step');
    const totalSteps = steps.length;
    
    // Hide current step
    document.getElementById(`step${currentStep}`).classList.remove('active');
    
    // Update step number
    currentStep += direction;
    
    // Show new step
    document.getElementById(`step${currentStep}`).classList.add('active');
    
    // Update navigation buttons
    updateNavigationButtons();
}

function updateNavigationButtons() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');
    
    if (prevBtn && nextBtn && submitBtn) {
        // Show/hide previous button
        prevBtn.style.display = currentStep === 1 ? 'none' : 'inline-block';
        
        // Show/hide next/submit buttons
        if (currentStep === 4) {
            nextBtn.style.display = 'none';
            submitBtn.style.display = 'inline-block';
        } else {
            nextBtn.style.display = 'inline-block';
            submitBtn.style.display = 'none';
        }
    }
}

// Add item to cart
function addToCart(name, price) {
    const existingItem = cart.find(item => item.name === name);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: name,
            price: parseFloat(price),
            quantity: 1
        });
    }
    
    updateCartDisplay();
    updateOrderTotal();
}

// Remove item from cart
function removeFromCart(name) {
    cart = cart.filter(item => item.name !== name);
    updateCartDisplay();
    updateOrderTotal();
}

// Update cart display
function updateCartDisplay() {
    const cartItems = document.getElementById('cartItems');
    
    if (!cartItems) return;
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty. Add some delicious items!</p>';
        return;
    }
    
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div>
                <div class="item-name">${item.name}</div>
                <div class="item-quantity">Qty: ${item.quantity}</div>
            </div>
            <div>
                <div class="item-price">$${(item.price * item.quantity).toFixed(2)}</div>
                <button class="btn btn-small" onclick="removeFromCart('${item.name}')" style="background-color: #dc3545; color: white; margin-top: 5px;">Remove</button>
            </div>
        </div>
    `).join('');
}

// Update order total
function updateOrderTotal() {
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const tax = subtotal * 0.08; // 8% tax
    const deliveryFee = document.querySelector('input[name="delivery"]:checked')?.value === 'delivery' ? 2.99 : 0;
    const total = subtotal + tax + deliveryFee;
    
    // Update display
    const subtotalEl = document.getElementById('subtotal');
    const taxEl = document.getElementById('tax');
    const totalEl = document.getElementById('total');
    const deliveryFeeEl = document.querySelector('.delivery-fee');
    
    if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    if (taxEl) taxEl.textContent = `$${tax.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
    
    if (deliveryFeeEl) {
        deliveryFeeEl.style.display = deliveryFee > 0 ? 'flex' : 'none';
    }
    
    orderTotal = total;
}

// Handle delivery option change
document.addEventListener('change', function(e) {
    if (e.target.name === 'delivery') {
        const deliveryAddress = document.querySelector('.delivery-address');
        const estimatedTime = document.getElementById('estimatedTime');
        
        if (e.target.value === 'delivery') {
            if (deliveryAddress) deliveryAddress.style.display = 'block';
            if (estimatedTime) estimatedTime.textContent = '25-35 minutes (Delivery)';
        } else {
            if (deliveryAddress) deliveryAddress.style.display = 'none';
            if (estimatedTime) estimatedTime.textContent = '15-20 minutes (Pickup)';
        }
        
        updateOrderTotal();
    }
    
    if (e.target.name === 'payment') {
        const cardForm = document.querySelector('.card-form');
        if (cardForm) {
            cardForm.style.display = e.target.value === 'card' ? 'block' : 'none';
        }
    }
});

// Add event listeners for add to cart buttons
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('add-item')) {
        const name = e.target.getAttribute('data-name');
        const price = e.target.getAttribute('data-price');
        
        if (name && price) {
            addToCart(name, price);
            
            // Visual feedback
            e.target.textContent = 'Added!';
            e.target.style.backgroundColor = '#2E8B57';
            
            setTimeout(() => {
                e.target.textContent = 'Add';
                e.target.style.backgroundColor = '';
            }, 1000);
        }
    }
});

// Submit order
function submitOrder() {
    // Validate form
    const requiredFields = document.querySelectorAll('input[required], select[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            isValid = false;
            field.style.borderColor = '#dc3545';
        } else {
            field.style.borderColor = '';
        }
    });
    
    if (!isValid) {
        alert('Please fill in all required fields.');
        return;
    }
    
    if (cart.length === 0) {
        alert('Please add items to your cart before placing an order.');
        return;
    }
    
    // Generate order number
    const orderNumber = 'CC' + Math.random().toString(36).substr(2, 9).toUpperCase();
    
    // Show confirmation modal
    showOrderConfirmation(orderNumber);
}

// Show order confirmation modal
function showOrderConfirmation(orderNumber) {
    const modal = document.getElementById('confirmationModal');
    const orderNumberEl = document.getElementById('orderNumber');
    const confirmTimeEl = document.getElementById('confirmTime');
    const confirmTotalEl = document.getElementById('confirmTotal');
    const estimatedTime = document.getElementById('estimatedTime');
    
    if (modal) {
        if (orderNumberEl) orderNumberEl.textContent = orderNumber;
        if (confirmTimeEl && estimatedTime) confirmTimeEl.textContent = estimatedTime.textContent;
        if (confirmTotalEl) confirmTotalEl.textContent = `$${orderTotal.toFixed(2)}`;
        
        modal.style.display = 'block';
        
        // Reset form and cart
        setTimeout(() => {
            cart = [];
            currentStep = 1;
            updateCartDisplay();
            updateOrderTotal();
            document.getElementById('step4').classList.remove('active');
            document.getElementById('step1').classList.add('active');
            updateNavigationButtons();
        }, 500);
    }
}

// Close modal
function closeModal() {
    const modal = document.getElementById('confirmationModal');
    if (modal) {
        modal.style.display = 'none';
    }
}

// Close modal when clicking outside
window.addEventListener('click', function(e) {
    const modal = document.getElementById('confirmationModal');
    if (e.target === modal) {
        closeModal();
    }
});

// Form validation and formatting
document.addEventListener('input', function(e) {
    // Phone number formatting
    if (e.target.id === 'phone') {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 6) {
            value = value.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
        } else if (value.length >= 3) {
            value = value.replace(/(\d{3})(\d{0,3})/, '($1) $2');
        }
        e.target.value = value;
    }
    
    // Card number formatting
    if (e.target.id === 'cardNumber') {
        let value = e.target.value.replace(/\D/g, '');
        value = value.replace(/(\d{4})(?=\d)/g, '$1 ');
        e.target.value = value;
    }
    
    // Expiry date formatting
    if (e.target.id === 'expiry') {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length >= 2) {
            value = value.replace(/(\d{2})(\d{0,2})/, '$1/$2');
        }
        e.target.value = value;
    }
    
    // CVV formatting
    if (e.target.id === 'cvv') {
        e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
    }
});

// Initialize page
document.addEventListener('DOMContentLoaded', function() {
    // Initialize order page if present
    if (document.querySelector('.order-content')) {
        updateNavigationButtons();
        updateCartDisplay();
        updateOrderTotal();
    }
    
    // Add animation delays to grid items
    const animatedItems = document.querySelectorAll('.featured-item, .menu-item, .location-card, .promise-item, .team-member');
    animatedItems.forEach((item, index) => {
        item.style.animationDelay = `${index * 0.1}s`;
    });
});

// Intersection Observer for scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for scroll animations
document.addEventListener('DOMContentLoaded', function() {
    const animatedElements = document.querySelectorAll('.featured-item, .menu-item, .location-card, .promise-item, .team-member, .award-item');
    
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});

// Image lazy loading
document.addEventListener('DOMContentLoaded', function() {
    const images = document.querySelectorAll('img');
    
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.style.opacity = '1';
                imageObserver.unobserve(img);
            }
        });
    });
    
    images.forEach(img => {
        img.style.opacity = '0';
        img.style.transition = 'opacity 0.3s ease';
        img.addEventListener('load', () => {
            img.style.opacity = '1';
        });
        imageObserver.observe(img);
    });
});

// Error handling for images
document.addEventListener('DOMContentLoaded', function() {
    const images = document.querySelectorAll('img');
    
    images.forEach(img => {
        img.addEventListener('error', function() {
            this.style.display = 'none';
            console.warn('Failed to load image:', this.src);
        });
    });
});

// Performance optimization: Debounce scroll events
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Apply debounce to scroll event
const debouncedScrollHandler = debounce(() => {
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        if (window.scrollY > 100) {
            navbar.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
            navbar.style.backdropFilter = 'blur(10px)';
        } else {
            navbar.style.backgroundColor = 'white';
            navbar.style.backdropFilter = 'none';
        }
    }
}, 10);

window.addEventListener('scroll', debouncedScrollHandler);

