const API_BASE = '/api';

// --- Global Cart State ---
let cart = [];

// --- Page Initialization ---
document.addEventListener('DOMContentLoaded', async () => {
    const path = window.location.pathname;
    
    // Check Auth Status (skip for login/register pages)
    if (!path.includes('login') && !path.includes('register')) {
        const auth = await checkAuth();
        if (!auth.logged_in) {
            window.location.href = '/login';
            return;
        }
    }

    if (path.includes('consultation')) {
        initConsultation();
    } else if (path.includes('pharmacy')) {
        initPharmacy();
    } else if (path.includes('login')) {
        initLogin();
    } else if (path.includes('register')) {
        initRegister();
    }

    // Setup Logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.onclick = async (e) => {
            e.preventDefault();
            await fetch(`${API_BASE}/logout`, { method: 'POST' });
            window.location.href = '/login';
        };
    }
});

async function checkAuth() {
    try {
        const res = await fetch(`${API_BASE}/user_status`);
        return await res.json();
    } catch (e) {
        return { logged_in: false };
    }
}

// --- Consultation Logic ---
async function initConsultation() {
    const doctorList = document.getElementById('doctorList');
    const appointmentForm = document.getElementById('appointmentForm');

    try {
        const response = await fetch(`${API_BASE}/doctors`);
        const doctors = await response.json();
        
        doctorList.innerHTML = doctors.map(d => `
            <div class="card doctor-card animate" onclick="selectDoctor(${d.id}, this)">
                <span class="doctor-specialization">${d.specialization}</span>
                <h3 style="margin-bottom:0.5rem">${d.name}</h3>
                <p style="font-size: 0.9rem; color: var(--text-muted)">Available: Mon - Fri</p>
                <button class="btn btn-secondary" style="margin-top: 1rem; width: 100%;">Select Doctor</button>
            </div>
        `).join('');
    } catch (error) {
        doctorList.innerHTML = `<p style="color:red">Error loading doctors. Ensure backend is running.</p>`;
    }

    appointmentForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const drId = document.getElementById('selectedDoctorId').value;
        if (!drId) {
            alert('Please select a doctor first.');
            return;
        }

        const data = {
            patient_name: document.getElementById('pName').value,
            patient_age: parseInt(document.getElementById('pAge').value),
            patient_gender: document.getElementById('pGender').value,
            problem: document.getElementById('pProblem').value,
            doctor_id: parseInt(drId),
            date: document.getElementById('aDate').value,
            time_slot: document.getElementById('aTime').value,
            type: document.querySelector('input[name="aType"]:checked').value
        };

        try {
            const res = await fetch(`${API_BASE}/appointments`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await res.json();
            if (res.ok) {
                document.getElementById('confirmationMsg').innerText = `Your appointment with ID ${result.id} is confirmed for ${data.date} at ${data.time_slot}.`;
                document.getElementById('confirmationModal').style.display = 'flex';
            } else {
                alert('Error: ' + result.error);
            }
        } catch (error) {
            alert('Booking failed. Is the server running?');
        }
    });
}

function selectDoctor(id, element) {
    document.querySelectorAll('.doctor-card').forEach(c => c.style.borderColor = 'var(--glass-border)');
    element.style.borderColor = 'var(--primary)';
    element.style.borderWidth = '2px';
    document.getElementById('selectedDoctorId').value = id;
}

// --- Auth Logic ---
function initLogin() {
    const form = document.getElementById('loginForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            email: document.getElementById('loginEmail').value,
            password: document.getElementById('loginPassword').value
        };
        try {
            const res = await fetch(`${API_BASE}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await res.json();
            if (res.ok) {
                window.location.href = '/';
            } else {
                alert(result.error);
            }
        } catch (e) {
            alert('Login failed. Connection error.');
        }
    });
}

function initRegister() {
    const form = document.getElementById('registerForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const data = {
            name: document.getElementById('regName').value,
            email: document.getElementById('regEmail').value,
            password: document.getElementById('regPassword').value
        };
        try {
            const res = await fetch(`${API_BASE}/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await res.json();
            if (res.ok) {
                alert('Registration successful! Please login.');
                window.location.href = '/login';
            } else {
                alert(result.error);
            }
        } catch (e) {
            alert('Registration failed.');
        }
    });
}

// --- Pharmacy Logic ---
async function initPharmacy() {
    const medicineList = document.getElementById('medicineList');
    const medSearch = document.getElementById('medSearch');
    let medicines = [];

    try {
        const response = await fetch(`${API_BASE}/medicines`);
        medicines = await response.json();
        renderMedicines(medicines);
    } catch (error) {
        medicineList.innerHTML = `<p style="color:red">Error loading medicines.</p>`;
    }

    medSearch.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = medicines.filter(m => 
            m.name.toLowerCase().includes(query) || 
            m.description.toLowerCase().includes(query)
        );
        renderMedicines(filtered);
    });

    // Cart Events
    document.getElementById('showCheckout').onclick = () => {
        document.getElementById('checkoutForm').style.display = 'block';
        document.getElementById('showCheckout').style.display = 'none';
        document.getElementById('checkoutForm').scrollIntoView({ behavior: 'smooth' });
    };

    document.getElementById('confirmPurchase').onclick = async () => {
        const custName = document.getElementById('custName').value;
        const custAddr = document.getElementById('custAddr').value;
        const custContact = document.getElementById('custContact').value;

        if (!custName || !custAddr || !custContact) {
            alert('Please fill all shipping details.');
            return;
        }

        const data = {
            patient_name: custName,
            address: custAddr,
            contact: custContact,
            total_price: parseFloat(document.getElementById('cartTotal').innerText.replace('$', '')),
            items: cart.map(i => ({ medicine_id: i.id, quantity: i.qty }))
        };

        try {
            const res = await fetch(`${API_BASE}/orders`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            const result = await res.json();
            if (res.ok) {
                document.getElementById('orderMsg').innerText = `Order #${result.id} placed successfully for ${custName}. Payment mode: ${document.getElementById('payMethod').value}.`;
                document.getElementById('orderModal').style.display = 'flex';
                cart = [];
                updateCartUI();
            }
        } catch (error) {
            alert('Checkout failed.');
        }
    };
}

function renderMedicines(list) {
    const medicineList = document.getElementById('medicineList');
    medicineList.innerHTML = list.map(m => `
        <div class="card medicine-card animate">
            <h3 style="margin-bottom:0.5rem">${m.name}</h3>
            <p style="font-size: 0.85rem; color: var(--text-muted); min-height: 40px;">${m.description}</p>
            <div class="price">$${m.price.toFixed(2)}</div>
            <button class="btn btn-primary" onclick="addToCart(${m.id}, '${m.name}', ${m.price})">Add to Cart</button>
        </div>
    `).join('');
}

function addToCart(id, name, price) {
    const existing = cart.find(i => i.id === id);
    if (existing) {
        existing.qty++;
    } else {
        cart.push({ id, name, price, qty: 1 });
    }
    updateCartUI();
}

function updateCartUI() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const showCheckoutBtn = document.getElementById('showCheckout');

    if (cart.length === 0) {
        cartItems.innerHTML = `<p style="color: var(--text-muted); text-align: center;">Cart is empty</p>`;
        cartTotal.innerText = `$0.00`;
        showCheckoutBtn.style.display = 'none';
        return;
    }

    let total = 0;
    cartItems.innerHTML = cart.map(item => {
        total += item.price * item.qty;
        return `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; font-size: 0.9rem;">
                <div>
                    <strong>${item.name}</strong><br>
                    $${item.price.toFixed(2)} x ${item.qty}
                </div>
                <div style="display: flex; gap: 0.5rem;">
                    <button class="btn btn-secondary" style="padding: 0.2rem 0.6rem;" onclick="changeQty(${item.id}, -1)">-</button>
                    <button class="btn btn-secondary" style="padding: 0.2rem 0.6rem;" onclick="changeQty(${item.id}, 1)">+</button>
                </div>
            </div>
        `;
    }).join('');

    cartTotal.innerText = `$${total.toFixed(2)}`;
    showCheckoutBtn.style.display = 'block';
}

function changeQty(id, delta) {
    const item = cart.find(i => i.id === id);
    if (item) {
        item.qty += delta;
        if (item.qty <= 0) {
            cart = cart.filter(i => i.id !== id);
        }
    }
    updateCartUI();
}
