// Configuration
const CONFIG = {
    API_URL: 'https://orifit-pro.talidichafiq.workers.dev',
    CART_KEY: 'orifit_cart'
};

// State
let state = {
    products: [],
    cart: [],
    loading: true
};

// DOM Elements
let app;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    app = document.getElementById('app');
    loadCart();
    render();
    loadProducts();
});

// Render Function
function render() {
    app.innerHTML = `
        ${renderHeader()}
        ${renderHero()}
        ${renderProducts()}
        ${renderFeatures()}
        ${renderFooter()}
        ${renderCartSidebar()}
        ${renderOrderForm()}
        ${renderToast()}
    `;
    
    attachEventListeners();
}

// Render Components
function renderHeader() {
    const cartCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    
    return `
        <header class="header">
            <div class="header-container">
                <div class="logo">
                    <i class="fas fa-dumbbell"></i>
                    <span>OriFit</span>
                </div>
                
                <nav class="nav-links">
                    <a href="#products">المنتجات</a>
                    <a href="#about">عن المتجر</a>
                    <a href="#contact">تواصل معنا</a>
                    <a href="${CONFIG.API_URL}/admin/login">لوحة التحكم</a>
                </nav>
                
                <button class="cart-btn" id="open-cart">
                    <i class="fas fa-shopping-cart"></i>
                    <span>سلة المشتريات</span>
                    ${cartCount > 0 ? `<span class="cart-count">${cartCount}</span>` : ''}
                </button>
            </div>
        </header>
    `;
}

function renderHero() {
    return `
        <section class="hero">
            <div class="container">
                <h1>🏋️‍♂️ أفضل المكملات الرياضية في المغرب</h1>
                <p>نوفر لك منتجات رياضية عالية الجودة مع توصيل سريع لجميع المدن</p>
                <a href="#products" class="cta-button">تصفح المنتجات <i class="fas fa-arrow-left"></i></a>
            </div>
        </section>
    `;
}

function renderProducts() {
    if (state.loading) {
        return `
            <main class="container">
                <div class="loading">
                    <div class="spinner"></div>
                    <p>جاري تحميل المنتجات...</p>
                </div>
            </main>
        `;
    }
    
    if (state.products.length === 0) {
        return `
            <main class="container">
                <div class="empty-state">
                    <i class="fas fa-box-open"></i>
                    <h3>لا توجد منتجات حالياً</h3>
                    <p>سيتم إضافة المنتجات قريباً</p>
                </div>
            </main>
        `;
    }
    
    const productsHTML = state.products.map(product => {
        const price = (product.price / 100).toFixed(2);
        const inStock = product.stock_total > 0;
        const lowStock = product.stock_total < 10 && product.stock_total > 0;
        
        let stockBadge = '';
        if (!inStock) {
            stockBadge = '<span class="stock-badge out-of-stock">غير متوفر</span>';
        } else if (lowStock) {
            stockBadge = '<span class="stock-badge low-stock">آخر ' + product.stock_total + ' قطعة</span>';
        } else {
            stockBadge = '<span class="stock-badge in-stock">متوفر</span>';
        }
        
        const categoryName = getCategoryName(product.category_id);
        
        return `
            <div class="product-card" data-category="${categoryName}">
                <div class="product-image">
                    <i class="fas fa-dumbbell"></i>
                </div>
                <div class="product-info">
                    <div style="color: var(--gray); font-size: 0.9rem;">${categoryName}</div>
                    <h3 class="product-name">${product.name_ar}</h3>
                    <p class="product-description">${product.description_ar || 'منتج رياضي عالي الجودة'}</p>
                    <div class="product-price">${price} درهم</div>
                    ${stockBadge}
                    <button class="add-to-cart" 
                            onclick="addToCart(${product.id})" 
                            ${!inStock ? 'disabled' : ''}>
                        <i class="fas fa-cart-plus"></i>
                        ${inStock ? 'أضف إلى السلة' : 'غير متوفر'}
                    </button>
                </div>
            </div>
        `;
    }).join('');
    
    return `
        <main class="container">
            <div class="section-title" id="products">
                <h2>منتجاتنا المميزة</h2>
                <p>اختر من بين أفضل المنتجات المدعمة بأعلى المعايير</p>
            </div>
            
            <div class="products-grid">
                ${productsHTML}
            </div>
        </main>
    `;
}

function renderFeatures() {
    return `
        <div class="container">
            <div class="features" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 2rem; margin: 4rem 0;">
                <div class="feature-card" style="text-align: center; padding: 2rem; background: white; border-radius: var(--radius); box-shadow: var(--shadow);">
                    <i class="fas fa-shipping-fast" style="font-size: 2.5rem; color: var(--primary); margin-bottom: 1rem;"></i>
                    <h3>شحن سريع</h3>
                    <p>توصيل لجميع المدن خلال 24-48 ساعة</p>
                </div>
                <div class="feature-card" style="text-align: center; padding: 2rem; background: white; border-radius: var(--radius); box-shadow: var(--shadow);">
                    <i class="fas fa-shield-alt" style="font-size: 2.5rem; color: var(--primary); margin-bottom: 1rem;"></i>
                    <h3>جودة مضمونة</h3>
                    <p>منتجات أصلية بضمان الجودة</p>
                </div>
                <div class="feature-card" style="text-align: center; padding: 2rem; background: white; border-radius: var(--radius); box-shadow: var(--shadow);">
                    <i class="fas fa-headset" style="font-size: 2.5rem; color: var(--primary); margin-bottom: 1rem;"></i>
                    <h3>دعم فني</h3>
                    <p>خدمة عملاء متاحة 24/7</p>
                </div>
                <div class="feature-card" style="text-align: center; padding: 2rem; background: white; border-radius: var(--radius); box-shadow: var(--shadow);">
                    <i class="fas fa-hand-holding-usd" style="font-size: 2.5rem; color: var(--primary); margin-bottom: 1rem;"></i>
                    <h3>دفع آمن</h3>
                    <p>دفع عند الاستلام أو إلكتروني</p>
                </div>
            </div>
        </div>
    `;
}

function renderFooter() {
    return `
        <footer class="footer" id="contact">
            <div class="footer-content">
                <div class="footer-section">
                    <h3>متجر OriFit</h3>
                    <p>نحن نوفر أفضل المكملات الغذائية والرياضية لمساعدة عملائنا على تحقيق أهدافهم الرياضية.</p>
                </div>
                
                <div class="footer-section">
                    <h3>روابط سريعة</h3>
                    <div class="footer-links">
                        <a href="#products">المنتجات</a>
                        <a href="#about">عن المتجر</a>
                        <a href="#contact">تواصل معنا</a>
                        <a href="${CONFIG.API_URL}/admin/login">لوحة التحكم</a>
                    </div>
                </div>
                
                <div class="footer-section">
                    <h3>تواصل معنا</h3>
                    <div class="footer-links">
                        <a href="tel:+212612345678"><i class="fas fa-phone"></i> 06 12 34 56 78</a>
                        <a href="mailto:info@orifit.ma"><i class="fas fa-envelope"></i> info@orifit.ma</a>
                        <a href="#"><i class="fab fa-facebook"></i> فيسبوك</a>
                        <a href="#"><i class="fab fa-instagram"></i> إنستغرام</a>
                    </div>
                </div>
            </div>
            
            <div class="copyright">
                <p>© 2024 متجر OriFit. جميع الحقوق محفوظة.</p>
            </div>
        </footer>
    `;
}

function renderCartSidebar() {
    const cartItems = state.cart.map(item => {
        const itemTotal = item.price * item.quantity;
        return `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <div class="cart-item-price">${(item.price/100).toFixed(2)} درهم</div>
                </div>
                <div class="cart-quantity">
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">
                        <i class="fas fa-minus"></i>
                    </button>
                    <span style="font-weight: bold;">${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">
                        <i class="fas fa-plus"></i>
                    </button>
                    <button class="quantity-btn" onclick="removeFromCart(${item.id})" style="color: var(--danger);">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');
    
    const total = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const isEmpty = state.cart.length === 0;
    
    return `
        <div class="cart-overlay" id="cart-overlay"></div>
        <div class="cart-sidebar" id="cart-sidebar">
            <div class="cart-header">
                <h2><i class="fas fa-shopping-cart"></i> سلة المشتريات</h2>
                <button class="close-cart" id="close-cart">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            
            ${isEmpty ? `
                <div class="empty-state" style="padding: 2rem 0;">
                    <i class="fas fa-shopping-cart" style="font-size: 3rem;"></i>
                    <h3>سلة المشتريات فارغة</h3>
                    <p>أضف بعض المنتجات لبدء التسوق</p>
                </div>
            ` : cartItems}
            
            ${!isEmpty ? `
                <div class="cart-total">
                    <h3>الإجمالي: <span id="cart-total-amount">${(total/100).toFixed(2)}</span> درهم</h3>
                    <button class="checkout-btn" id="checkout-btn">إتمام الطلب</button>
                    <button class="checkout-btn" onclick="clearCart()" style="background: var(--gray); margin-top: 0.5rem;">تفريغ السلة</button>
                </div>
            ` : ''}
        </div>
    `;
}

function renderOrderForm() {
    return `
        <div class="order-overlay" id="order-overlay">
            <div class="order-form">
                <h2><i class="fas fa-clipboard-check"></i> إتمام الطلب</h2>
                
                <div class="form-group">
                    <label for="order-name">الاسم الكامل *</label>
                    <input type="text" id="order-name" placeholder="أدخل اسمك الكامل" required>
                </div>
                
                <div class="form-group">
                    <label for="order-phone">رقم الهاتف *</label>
                    <input type="tel" id="order-phone" placeholder="مثال: 0612345678" required>
                </div>
                
                <div class="form-group">
                    <label for="order-city">المدينة *</label>
                    <input type="text" id="order-city" placeholder="المدينة التي تعيش فيها" required>
                </div>
                
                <div class="form-group">
                    <label for="order-address">العنوان التفصيلي</label>
                    <input type="text" id="order-address" placeholder="الحي، الشارع، رقم المنزل">
                </div>
                
                <div class="form-group">
                    <label for="order-notes">ملاحظات إضافية</label>
                    <input type="text" id="order-notes" placeholder="ملاحظات خاصة بالطلب">
                </div>
                
                <div class="form-actions">
                    <button class="checkout-btn" onclick="submitOrder()" style="flex: 2;">تأكيد الطلب</button>
                    <button class="checkout-btn" onclick="closeOrderForm()" style="background: var(--gray); flex: 1;">إلغاء</button>
                </div>
            </div>
        </div>
    `;
}

function renderToast() {
    return `
        <div class="toast" id="toast">
            <i class="fas fa-check-circle"></i>
            <span id="toast-message"></span>
        </div>
    `;
}

// Helper Functions
function getCategoryName(categoryId) {
    const categories = {
        1: 'بروتينات',
        2: 'مكملات رياضية',
        3: 'ملابس رياضية',
        4: 'أحذية رياضية'
    };
    return categories[categoryId] || 'عام';
}

function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    
    if (toast && toastMessage) {
        toastMessage.textContent = message;
        toast.style.display = 'flex';
        
        setTimeout(() => {
            toast.style.display = 'none';
        }, 3000);
    } else {
        alert(message);
    }
}

// API Functions
async function loadProducts() {
    try {
        const response = await fetch(CONFIG.API_URL + '/products');
        const data = await response.json();
        
        if (data.success) {
            state.products = data.data;
            state.loading = false;
            render();
        }
    } catch (error) {
        console.error('Error loading products:', error);
        state.loading = false;
        render();
        showToast('❌ حدث خطأ في تحميل المنتجات');
    }
}

// Cart Functions
function loadCart() {
    try {
        const saved = localStorage.getItem(CONFIG.CART_KEY);
        if (saved) {
            state.cart = JSON.parse(saved);
        }
    } catch (e) {
        console.error('Error loading cart:', e);
    }
}

function saveCart() {
    localStorage.setItem(CONFIG.CART_KEY, JSON.stringify(state.cart));
}

function addToCart(productId) {
    const product = state.products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = state.cart.find(item => item.id === productId);
    
    if (existingItem) {
        if (existingItem.quantity >= product.stock_total) {
            showToast('❌ لا يمكن إضافة المزيد، الكمية المتاحة: ' + product.stock_total);
            return;
        }
        existingItem.quantity += 1;
    } else {
        state.cart.push({
            id: productId,
            name: product.name_ar,
            price: product.price,
            quantity: 1
        });
    }
    
    saveCart();
    render();
    showToast('✓ تم إضافة المنتج إلى السلة');
}

function updateQuantity(productId, change) {
    const item = state.cart.find(item => item.id === productId);
    if (!item) return;
    
    const product = state.products.find(p => p.id === productId);
    const newQuantity = item.quantity + change;
    
    if (newQuantity < 1) {
        removeFromCart(productId);
        return;
    }
    
    if (product && newQuantity > product.stock_total) {
        showToast('❌ الكمية المطلوبة غير متاحة. المتوفر: ' + product.stock_total);
        return;
    }
    
    item.quantity = newQuantity;
    saveCart();
    render();
}

function removeFromCart(productId) {
    state.cart = state.cart.filter(item => item.id !== productId);
    saveCart();
    render();
    showToast('تم إزالة المنتج من السلة');
}

function clearCart() {
    if (state.cart.length === 0) return;
    
    if (confirm('هل تريد تفريغ السلة بالكامل؟')) {
        state.cart = [];
        localStorage.removeItem(CONFIG.CART_KEY);
        render();
        showToast('تم تفريغ السلة');
    }
}

function openCart() {
    document.getElementById('cart-sidebar').classList.add('active');
    document.getElementById('cart-overlay').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeCart() {
    document.getElementById('cart-sidebar').classList.remove('active');
    document.getElementById('cart-overlay').classList.remove('active');
    document.body.style.overflow = 'auto';
}

function checkout() {
    if (state.cart.length === 0) {
        showToast('السلة فارغة');
        return;
    }
    
    document.getElementById('order-overlay').classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeOrderForm() {
    document.getElementById('order-overlay').classList.remove('active');
    document.body.style.overflow = 'auto';
}

async function submitOrder() {
    const name = document.getElementById('order-name')?.value.trim();
    const phone = document.getElementById('order-phone')?.value.trim();
    const city = document.getElementById('order-city')?.value.trim();
    const address = document.getElementById('order-address')?.value.trim();
    const notes = document.getElementById('order-notes')?.value.trim();
    
    // Validation
    if (!name || !phone || !city) {
        showToast('❌ الرجاء إكمال جميع الحقول المطلوبة');
        return;
    }
    
    if (phone.length < 10) {
        showToast('❌ رقم الهاتف يجب أن يكون 10 أرقام على الأقل');
        return;
    }
    
    const orderData = {
        customer_name: name,
        customer_phone: phone,
        city: city,
        address: address || '',
        notes: notes || '',
        items: state.cart.map(item => ({
            product_id: item.id,
            quantity: item.quantity
        }))
    };
    
    try {
        const response = await fetch(CONFIG.API_URL + '/orders', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showToast(\`🎉 تم إنشاء الطلب بنجاح! رقم الطلب: \${data.order_number}\`);
            
            // Clear cart
            state.cart = [];
            localStorage.removeItem(CONFIG.CART_KEY);
            
            // Close forms
            closeOrderForm();
            closeCart();
            
            // Reset form
            if (document.getElementById('order-name')) {
                document.getElementById('order-name').value = '';
                document.getElementById('order-phone').value = '';
                document.getElementById('order-city').value = '';
                document.getElementById('order-address').value = '';
                document.getElementById('order-notes').value = '';
            }
            
            render();
            
        } else {
            showToast('❌ فشل في إنشاء الطلب: ' + (data.error || ''));
        }
    } catch (error) {
        showToast('❌ حدث خطأ في الاتصال بالخادم');
    }
}

// Attach Event Listeners
function attachEventListeners() {
    // Cart buttons
    const openCartBtn = document.getElementById('open-cart');
    const closeCartBtn = document.getElementById('close-cart');
    const cartOverlay = document.getElementById('cart-overlay');
    const checkoutBtn = document.getElementById('checkout-btn');
    
    if (openCartBtn) {
        openCartBtn.addEventListener('click', openCart);
    }
    
    if (closeCartBtn) {
        closeCartBtn.addEventListener('click', closeCart);
    }
    
    if (cartOverlay) {
        cartOverlay.addEventListener('click', closeCart);
    }
    
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', checkout);
    }
    
    // Close order form on outside click
    const orderOverlay = document.getElementById('order-overlay');
    if (orderOverlay) {
        orderOverlay.addEventListener('click', (e) => {
            if (e.target === orderOverlay) {
                closeOrderForm();
            }
        });
    }
}

// Make functions globally available
window.addToCart = addToCart;
window.updateQuantity = updateQuantity;
window.removeFromCart = removeFromCart;
window.clearCart = clearCart;
window.openCart = openCart;
window.closeCart = closeCart;
window.checkout = checkout;
window.closeOrderForm = closeOrderForm;
window.submitOrder = submitOrder;
