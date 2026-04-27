const API_URL = '/api';

// --- Auth State ---
let authToken = localStorage.getItem('laundry_token');

// --- Auth UI Logic ---
function checkAuth() {
    if (authToken) {
        document.getElementById('login-container').style.display = 'none';
        document.getElementById('app-container').style.display = 'flex';
        loadDashboard(); // Load default view
    } else {
        document.getElementById('login-container').style.display = 'flex';
        document.getElementById('app-container').style.display = 'none';
    }
}

// Intercept window load to check auth
window.onload = checkAuth;

let isLoginMode = true;

document.getElementById('auth-toggle-link').addEventListener('click', (e) => {
    e.preventDefault();
    isLoginMode = !isLoginMode;
    const btn = document.getElementById('auth-submit-btn');
    const toggle = document.getElementById('auth-toggle-link');
    
    if (isLoginMode) {
        btn.textContent = 'Login';
        toggle.textContent = 'Need an account? Sign up';
    } else {
        btn.textContent = 'Sign Up';
        toggle.textContent = 'Already have an account? Login';
    }
});

document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;

    const endpoint = isLoginMode ? '/login' : '/signup';

    try {
        const response = await fetch(`${API_URL}${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        if (response.ok) {
            if (isLoginMode) {
                authToken = data.token;
                localStorage.setItem('laundry_token', authToken);
                checkAuth();
                showToast("Logged in successfully!");
            } else {
                showToast("Signup successful! You can now login.");
                // Switch back to login mode automatically
                document.getElementById('auth-toggle-link').click();
                document.getElementById('login-password').value = '';
            }
        } else {
            showToast(data.error || "Authentication failed.", true);
        }
    } catch (error) {
        console.error("Auth Error:", error);
        showToast("Network error. Server down?", true);
    }
});

document.getElementById('btn-logout').addEventListener('click', (e) => {
    e.preventDefault();
    authToken = null;
    localStorage.removeItem('laundry_token');
    checkAuth();
    showToast("Logged out successfully.");
});

// Helper fetch to add auth token
async function authFetch(url, options = {}) {
    if (!options.headers) options.headers = {};
    if (authToken) {
        options.headers['Authorization'] = `Bearer ${authToken}`;
    }
    
    const response = await fetch(url, options);
    if (response.status === 401 || response.status === 403) {
        // Token expired or invalid
        authToken = null;
        localStorage.removeItem('laundry_token');
        checkAuth();
        showToast("Session expired. Please log in again.", true);
        throw new Error('Unauthorized');
    }
    return response;
}

// --- Navigation ---
const navItems = document.querySelectorAll('.nav-item');
const views = document.querySelectorAll('.view');

navItems.forEach(item => {
    if (item.id === 'btn-logout') return; // Skip logout button styling

    item.addEventListener('click', (e) => {
        e.preventDefault();
        
        // Update active nav
        navItems.forEach(nav => {
            if(nav.id !== 'btn-logout') nav.classList.remove('active');
        });
        e.target.classList.add('active');
        
        // Show target view
        const targetId = e.target.getAttribute('data-target');
        views.forEach(view => {
            view.classList.remove('active');
            if(view.id === targetId) {
                view.classList.add('active');
            }
        });

        // Trigger view-specific loads
        if(targetId === 'dashboard-view') loadDashboard();
        if(targetId === 'orders-view') loadOrders();
    });
});

// --- Toast Notification ---
function showToast(message, isError = false) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.style.borderLeftColor = isError ? 'var(--danger)' : 'var(--success)';
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// --- Dashboard Logic ---
async function loadDashboard() {
    try {
        const response = await authFetch(`${API_URL}/dashboard`);
        const data = await response.json();

        document.getElementById('dash-total-orders').textContent = data.totalOrders;
        document.getElementById('dash-total-revenue').textContent = `₹${data.totalRevenue}`;
        document.getElementById('dash-pending-work').textContent = 
            (data.statusCounts.RECEIVED || 0) + (data.statusCounts.PROCESSING || 0);

        // Render Status Bars
        const statusBarsContainer = document.getElementById('dash-status-bars');
        statusBarsContainer.innerHTML = '';
        
        const maxVal = Math.max(...Object.values(data.statusCounts), 1);
        
        for (const [status, count] of Object.entries(data.statusCounts)) {
            const percentage = (count / maxVal) * 100;
            statusBarsContainer.innerHTML += `
                <div class="status-item">
                    <div class="status-label">
                        <span>${status}</span>
                        <span>${count}</span>
                    </div>
                    <div class="status-bar-bg">
                        <div class="status-bar-fill" style="width: ${percentage}%"></div>
                    </div>
                </div>
            `;
        }
    } catch (error) {
        if(error.message !== 'Unauthorized') {
            console.error("Dashboard Load Error:", error);
            showToast("Failed to load dashboard data.", true);
        }
    }
}

// --- Create Order Logic ---
const garmentList = document.getElementById('garment-list');
document.getElementById('btn-add-garment').addEventListener('click', () => {
    const row = document.createElement('div');
    row.className = 'garment-row';
    row.innerHTML = `
        <select class="garment-type">
            <option value="Shirt">Shirt - ₹50</option>
            <option value="Pants">Pants - ₹60</option>
            <option value="Saree">Saree - ₹150</option>
            <option value="Jacket">Jacket - ₹200</option>
            <option value="Suit">Suit - ₹300</option>
        </select>
        <input type="number" class="garment-qty" min="1" value="1" placeholder="Qty">
        <button type="button" class="btn-remove-garment">✕</button>
    `;
    garmentList.appendChild(row);
    
    // Attach remove event natively
    row.querySelector('.btn-remove-garment').addEventListener('click', () => row.remove());
});

// Attach event to the first default remove button
document.querySelector('.btn-remove-garment').addEventListener('click', (e) => {
    if(garmentList.children.length > 1) {
        e.target.parentElement.remove();
    } else {
        showToast("You must have at least one valid garment.", true);
    }
});

document.getElementById('create-order-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const customerName = document.getElementById('customerName').value;
    const phoneNumber = document.getElementById('phoneNumber').value;
    
    const garments = [];
    document.querySelectorAll('.garment-row').forEach(row => {
        garments.push({
            garmentType: row.querySelector('.garment-type').value,
            quantity: parseInt(row.querySelector('.garment-qty').value)
        });
    });

    try {
        const response = await authFetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ customerName, phoneNumber, garments })
        });
        
        if (response.ok) {
            showToast("Order created successfully!");
            e.target.reset(); // clear form
            // reset garments list visually
            garmentList.innerHTML = `
                <div class="garment-row">
                    <select class="garment-type">
                        <option value="Shirt">Shirt - ₹50</option>
                        <option value="Pants">Pants - ₹60</option>
                        <option value="Saree">Saree - ₹150</option>
                    </select>
                    <input type="number" class="garment-qty" min="1" value="1" placeholder="Qty">
                    <button type="button" class="btn-remove-garment" onclick="if(document.getElementById('garment-list').children.length > 1) this.parentElement.remove()">✕</button>
                </div>
            `;
        } else {
            const err = await response.json();
            showToast(err.error || "Failed to create order.", true);
        }
    } catch (error) {
        if(error.message !== 'Unauthorized') {
            console.error("Create Order Error:", error);
            showToast("Network error. Server might be down.", true);
        }
    }
});

// --- Manage Orders Logic ---
async function loadOrders() {
    const filters = new URLSearchParams();
    const filterName = document.getElementById('filter-name').value;
    const filterStatus = document.getElementById('filter-status').value;

    if (filterName) filters.append('customerName', filterName);
    if (filterStatus) filters.append('status', filterStatus);

    try {
        const response = await authFetch(`${API_URL}/orders?${filters.toString()}`);
        const data = await response.json();
        
        const tbody = document.getElementById('orders-table-body');
        tbody.innerHTML = '';
        
        if (data.orders.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align: center">No orders found.</td></tr>';
            return;
        }

        data.orders.forEach(order => {
            const tr = document.createElement('tr');
            
            // Format garments as string
            const itemsStr = order.garments.map(g => `${g.quantity}x ${g.garmentType}`).join(', ');
            
            // Limit status options strictly based on current status (simplified valid jumps)
            const statusOptions = ['RECEIVED', 'PROCESSING', 'READY', 'DELIVERED'];
            const currentIndex = statusOptions.indexOf(order.status);
            
            let statusSelectHtml = `<select onchange="updateStatus('${order.id}', this.value)" class="status-badge status-${order.status}">`;
            statusOptions.forEach((opt, idx) => {
                // Prevent backward statuses
                if (idx >= currentIndex) {
                    statusSelectHtml += `<option value="${opt}" ${opt === order.status ? 'selected' : ''}>${opt}</option>`;
                }
            });
            statusSelectHtml += `</select>`;

            tr.innerHTML = `
                <td><strong>${order.id}</strong></td>
                <td>
                    ${order.customerName}<br>
                    <small style="color:var(--text-muted)">${order.phoneNumber}</small>
                </td>
                <td>${itemsStr}</td>
                <td>₹${order.totalBill}</td>
                <td>${statusSelectHtml}</td>
                <td>
                   <!-- Future actions like 'Print Receipt' can go here -->
                   <button class="btn-secondary" onclick="alert('Viewing invoice for ${order.id}')">Invoice</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        if(error.message !== 'Unauthorized') {
            console.error("Load Orders Error:", error);
            showToast("Failed to load orders.", true);
        }
    }
}

document.getElementById('btn-apply-filters').addEventListener('click', loadOrders);

async function updateStatus(orderId, newStatus) {
    try {
        const response = await authFetch(`${API_URL}/orders/${orderId}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus })
        });
        
        if (response.ok) {
            showToast("Status updated!");
            loadOrders(); // refresh table to show new colors/state
        } else {
            const err = await response.json();
            showToast(err.error || "Failed to update status", true);
            loadOrders(); // revert visual change on failure
        }
    } catch (error) {
        if(error.message !== 'Unauthorized') {
            console.error("Update Status Error:", error);
            showToast("Network error.", true);
            loadOrders();
        }
    }
}
