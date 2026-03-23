document.addEventListener('DOMContentLoaded', function() {
    let userData = null;
    let payments = [];
    let currentFilter = 'all';
    
    // Load user data
    try {
        const userDataRaw = localStorage.getItem('userData');
        userData = userDataRaw ? JSON.parse(userDataRaw) : null;
    } catch (e) {
        console.error('Error loading user data:', e);
    }
    
    if (!userData) {
        alert('Please login to view payment dashboard');
        window.location.href = 'login.html';
        return;
    }
    
    // Initialize dashboard
    loadPaymentHistory();
    setupEventListeners();
    
    async function loadPaymentHistory() {
        try {
            const response = await fetch(`http://localhost:3001/api/payments/patient/${userData.userId}`);
            if (!response.ok) {
                throw new Error('Failed to load payment history');
            }
            
            payments = await response.json();
            updateStats();
            displayPayments();
            
        } catch (error) {
            console.error('Error loading payment history:', error);
            showError('Failed to load payment history. Please try again.');
        }
    }
    
    function updateStats() {
        const totalAmount = payments.reduce((sum, payment) => {
            return payment.payment_status === 'completed' ? sum + parseFloat(payment.amount) : sum;
        }, 0);
        
        const completedCount = payments.filter(payment => payment.payment_status === 'completed').length;
        const pendingCount = payments.filter(payment => payment.payment_status === 'pending').length;
        const unpaidCount = payments.filter(payment => payment.payment_status === 'unpaid').length;
        const failedCount = payments.filter(payment => payment.payment_status === 'failed').length;
        
        document.getElementById('totalAmount').textContent = `₹${totalAmount.toFixed(2)}`;
        document.getElementById('completedCount').textContent = completedCount;
        document.getElementById('pendingCount').textContent = pendingCount;
        document.getElementById('failedCount').textContent = failedCount;
    }
    
    function displayPayments() {
        const paymentsList = document.getElementById('paymentsList');
        
        if (payments.length === 0) {
            paymentsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-credit-card"></i>
                    <p>No payments found</p>
                </div>
            `;
            return;
        }
        
        const filteredPayments = currentFilter === 'all' 
            ? payments 
            : currentFilter === 'pending'
            ? payments.filter(payment => payment.payment_status === 'pending' || payment.payment_status === 'unpaid')
            : payments.filter(payment => payment.payment_status === currentFilter);
        
        if (filteredPayments.length === 0) {
            paymentsList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-filter"></i>
                    <p>No ${currentFilter} payments found</p>
                </div>
            `;
            return;
        }
        
        paymentsList.innerHTML = filteredPayments.map(payment => createPaymentItem(payment)).join('');
    }
    
    function createPaymentItem(payment) {
        const paymentDate = new Date(payment.created_at);
        const formattedDate = paymentDate.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
        
        const formattedTime = paymentDate.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit'
        });
        
        const statusIcon = getStatusIcon(payment.payment_status);
        const statusClass = getStatusClass(payment.payment_status);
        const paymentMethodIcon = getPaymentMethodIcon(payment.payment_method);
        
        // Add action buttons for unpaid/pending payments
        let actionButtons = '';
        if (payment.payment_status === 'unpaid' || payment.payment_status === 'pending') {
            const doctorUserId = payment.doctor_user_id || payment.doctor_id;
            actionButtons = `
                <div class="payment-actions">
                    <button class="btn-pay" onclick="payUnpaidPayment(${payment.appointment_id}, ${doctorUserId})">
                        <i class="fas fa-credit-card"></i> Pay Now
                    </button>
                    ${payment.payment_status === 'unpaid' ? `
                    <button class="btn-cancel" onclick="cancelPayment(${payment.id})">
                        <i class="fas fa-times"></i> Cancel
                    </button>
                    ` : ''}
                </div>
            `;
        }
        
        return `
            <div class="payment-item">
                <div class="payment-icon ${statusClass}">
                    <i class="${statusIcon}"></i>
                </div>
                <div class="payment-details">
                    <div class="payment-title">${payment.doctor_name || 'Medical Consultation'}</div>
                    <div class="payment-subtitle">
                        <i class="${paymentMethodIcon}"></i>
                        ${formatPaymentMethod(payment.payment_method)} • ${payment.appointment_type || 'In-Person'}
                    </div>
                    <div class="payment-date">${formattedDate} at ${formattedTime}</div>
                    ${actionButtons}
                </div>
                <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 0.5rem;">
                    <div class="payment-amount">₹${parseFloat(payment.amount).toFixed(2)}</div>
                    <div class="payment-status ${statusClass}">${formatPaymentStatus(payment.payment_status)}</div>
                </div>
            </div>
        `;
    }
    
    function getStatusIcon(status) {
        switch (status) {
            case 'completed':
                return 'fas fa-check-circle';
            case 'pending':
                return 'fas fa-clock';
            case 'unpaid':
                return 'fas fa-exclamation-circle';
            case 'failed':
                return 'fas fa-times-circle';
            default:
                return 'fas fa-question-circle';
        }
    }
    
    function getStatusClass(status) {
        switch (status) {
            case 'completed':
                return 'success';
            case 'pending':
                return 'pending';
            case 'unpaid':
                return 'unpaid';
            case 'failed':
                return 'failed';
            default:
                return 'pending';
        }
    }
    
    function formatPaymentStatus(status) {
        switch (status) {
            case 'completed':
                return 'Paid';
            case 'pending':
                return 'Pending';
            case 'unpaid':
                return 'Unpaid';
            case 'failed':
                return 'Failed';
            default:
                return status;
        }
    }
    
    function getPaymentMethodIcon(method) {
        switch (method) {
            case 'qr_code':
                return 'fas fa-qrcode';
            case 'card':
                return 'fas fa-credit-card';
            case 'bank_transfer':
                return 'fas fa-university';
            case 'cash':
                return 'fas fa-money-bill';
            default:
                return 'fas fa-credit-card';
        }
    }
    
    function formatPaymentMethod(method) {
        switch (method) {
            case 'qr_code':
                return 'UPI QR Code';
            case 'card':
                return 'Card Payment';
            case 'bank_transfer':
                return 'Bank Transfer';
            case 'cash':
                return 'Cash';
            default:
                return method;
        }
    }
    
    function setupEventListeners() {
        // Filter tabs
        const filterTabs = document.querySelectorAll('.filter-tab');
        filterTabs.forEach(tab => {
            tab.addEventListener('click', function() {
                // Remove active class from all tabs
                filterTabs.forEach(t => t.classList.remove('active'));
                
                // Add active class to clicked tab
                this.classList.add('active');
                
                // Update current filter
                currentFilter = this.dataset.filter;
                
                // Re-display payments
                displayPayments();
            });
        });
    }
    
    function showError(message) {
        const paymentsList = document.getElementById('paymentsList');
        paymentsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-triangle"></i>
                <p>${message}</p>
                <button class="btn btn-primary" onclick="location.reload()">
                    <i class="fas fa-redo"></i>
                    Try Again
                </button>
            </div>
        `;
    }
    
    // Auto-refresh every 30 seconds for pending/unpaid payments
    setInterval(() => {
        const hasPendingPayments = payments.some(payment => 
            payment.payment_status === 'pending' || payment.payment_status === 'unpaid'
        );
        if (hasPendingPayments) {
            loadPaymentHistory();
        }
    }, 30000);
});

// Pay unpaid payment - redirect to payment page
window.payUnpaidPayment = function(appointmentId, doctorId) {
    if (!appointmentId || !doctorId) {
        alert('Invalid payment information. Please contact support.');
        return;
    }
    
    // Redirect to payment page
    window.location.href = `payment.html?appointmentId=${appointmentId}&doctorId=${doctorId}`;
};

// Cancel payment
window.cancelPayment = async function(paymentId) {
    if (!confirm('Are you sure you want to cancel this payment? This action cannot be undone.')) {
        return;
    }
    
    try {
        const response = await fetch(`http://localhost:3001/api/payments/${paymentId}/cancel`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to cancel payment');
        }
        
        const result = await response.json();
        console.log('Payment cancelled:', result);
        
        // Reload payment history
        window.location.reload();
        
    } catch (error) {
        console.error('Error cancelling payment:', error);
        alert('Failed to cancel payment: ' + error.message);
    }
};
