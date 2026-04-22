// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const loginBtn = document.getElementById('loginBtn');
    const signupBtn = document.getElementById('signupBtn');
    const loginModal = document.getElementById('loginModal');
    const signupModal = document.getElementById('signupModal');
    const closeLoginModal = document.getElementById('closeLoginModal');
    const closeSignupModal = document.getElementById('closeSignupModal');
    const switchToLogin = document.querySelector('.switch-to-login');

    // Book Appointment Popup Elements
    const bookAppointmentBtn = document.querySelector('button.btn-primary');
    const bookAppointmentModal = document.getElementById('bookAppointmentModal');
    const popupClose = document.getElementById('popupClose');

    // Ensure all modals are closed on page load
    if (bookAppointmentModal) {
        bookAppointmentModal.classList.remove('show');
        bookAppointmentModal.style.display = 'none';
    }
    if (loginModal) {
        loginModal.classList.remove('active');
        loginModal.style.display = 'none';
    }
    if (signupModal) {
        signupModal.classList.remove('active');
        signupModal.style.display = 'none';
    }

    // Force close any modals that might be stuck
    setTimeout(() => {
        if (bookAppointmentModal) {
            bookAppointmentModal.classList.remove('show');
            bookAppointmentModal.style.display = 'none';
        }
        if (loginModal) {
            loginModal.classList.remove('active');
            loginModal.style.display = 'none';
        }
        if (signupModal) {
            signupModal.classList.remove('active');
            signupModal.style.display = 'none';
        }
        console.log('Forced close all modals after 100ms');
    }, 100);

    // Debug logging
    console.log('Book Appointment Button:', bookAppointmentBtn);
    console.log('Book Appointment Modal:', bookAppointmentModal);
    console.log('Popup Close Button:', popupClose);
    console.log('Modal classes on load:', bookAppointmentModal ? bookAppointmentModal.className : 'Modal not found');
    console.log('Modal display style:', bookAppointmentModal ? window.getComputedStyle(bookAppointmentModal).display : 'Modal not found');

    // Modal Functions
    function openModal(modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeModal(modal) {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }

    // Book Appointment Popup Functions
    function openBookAppointmentPopup() {
        if (bookAppointmentModal) {
            bookAppointmentModal.classList.add('show');
            document.body.style.overflow = 'hidden';
        }
    }

    function closeBookAppointmentPopup() {
        if (bookAppointmentModal) {
            bookAppointmentModal.classList.remove('show');
            bookAppointmentModal.style.display = 'none';
            document.body.style.overflow = 'auto';
            console.log('Book appointment popup closed');
        }
    }

    // Close modal with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeBookAppointmentPopup();
            closeModal(loginModal);
            closeModal(signupModal);
        }
    });

    // Event Listeners
    if (loginBtn) {
        loginBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.href = 'login.html';
        });
    }

    if (signupBtn) {
        signupBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.href = 'signup.html';
        });
    }

    // Book Appointment Popup Event Listeners
    if (bookAppointmentBtn) {
        bookAppointmentBtn.addEventListener('click', (e) => {
            e.preventDefault();
            openBookAppointmentPopup();
        });
    }

    if (popupClose) {
        popupClose.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Close button clicked');
            closeBookAppointmentPopup();
        });
    }

    // Close popup when clicking outside
    if (bookAppointmentModal) {
        bookAppointmentModal.addEventListener('click', (e) => {
            if (e.target === bookAppointmentModal) {
                closeBookAppointmentPopup();
            }
        });
    }

    if (closeLoginModal && loginModal) {
        closeLoginModal.addEventListener('click', () => {
            closeModal(loginModal);
        });
    }

    if (closeSignupModal && signupModal) {
        closeSignupModal.addEventListener('click', () => {
            closeModal(signupModal);
        });
    }

    // Close modal when clicking outside
    if (loginModal) {
        loginModal.addEventListener('click', (e) => {
            if (e.target === loginModal) {
                closeModal(loginModal);
            }
        });
    }

    if (signupModal) {
        signupModal.addEventListener('click', (e) => {
            if (e.target === signupModal) {
                closeModal(signupModal);
            }
        });
    }

    // Switch between login and signup modals
    if (switchToLogin) {
        switchToLogin.addEventListener('click', (e) => {
            e.preventDefault();
            closeModal(signupModal);
            setTimeout(() => {
                openModal(loginModal);
            }, 300);
        });
    }

    // Close modal with Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (loginModal && loginModal.classList.contains('active')) {
                closeModal(loginModal);
            }
            if (signupModal && signupModal.classList.contains('active')) {
                closeModal(signupModal);
            }
            if (bookAppointmentModal && bookAppointmentModal.classList.contains('show')) {
                closeBookAppointmentPopup();
            }
        }
    });

    // Form submission handlers
    const loginForm = document.querySelector('#loginModal .auth-form');
    const signupForm = document.querySelector('#signupModal .auth-form');

    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            
            // Basic validation
            if (!email || !password) {
                alert('Please fill in all fields');
                return;
            }
            
            // Simulate login process
            console.log('Login attempt:', { email, password });
            alert('Login functionality would be implemented here');
            closeModal(loginModal);
        });
    }

    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('signupName').value;
            const email = document.getElementById('signupEmail').value;
            const password = document.getElementById('signupPassword').value;
            const confirmPassword = document.getElementById('signupConfirmPassword').value;
            
            // Basic validation
            if (!name || !email || !password || !confirmPassword) {
                alert('Please fill in all fields');
                return;
            }
            
            if (password !== confirmPassword) {
                alert('Passwords do not match');
                return;
            }
            
            if (password.length < 6) {
                alert('Password must be at least 6 characters long');
                return;
            }
            
            // Simulate signup process
            console.log('Signup attempt:', { name, email, password });
            alert('Account creation functionality would be implemented here');
            closeModal(signupModal);
        });
    }

    // Smooth scrolling for navigation links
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

    // Contact Form Handling
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = {
                name: document.getElementById('contactName').value.trim(),
                email: document.getElementById('contactEmail').value.trim(),
                subject: document.getElementById('contactSubject').value.trim(),
                message: document.getElementById('contactMessage').value.trim()
            };

            // Validation
            if (!formData.name || !formData.email || !formData.subject || !formData.message) {
                alert('Please fill in all fields');
                return;
            }

            // Email validation
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(formData.email)) {
                alert('Please enter a valid email address');
                return;
            }

            const submitButton = contactForm.querySelector('button[type="submit"]');
            const removeLoading = addLoadingState(submitButton, 'Sending...');

            try {
                const response = await fetch('http://localhost:3003/api/contact', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(formData),
                });

                const data = await response.json();

                if (response.ok && data.success) {
                    // Show success message
                    alert(data.message || 'Thank you for your message! We will get back to you soon.');
                    
                    // Reset form
                    contactForm.reset();
                } else {
                    // Show detailed error message
                    let errorMsg = data.message || 'Sorry, there was an error sending your message.';
                    
                    // If there are specific validation errors, show them
                    if (data.errors && data.errors.length > 0) {
                        const errorDetails = data.errors.map(err => {
                            const field = err.param || err.field || 'field';
                            const msg = err.msg || err.message || 'Invalid value';
                            return `${field}: ${msg}`;
                        }).join('\n');
                        errorMsg = `Please fix the following errors:\n\n${errorDetails}`;
                    }
                    
                    alert(errorMsg);
                }
            } catch (error) {
                console.error('Error submitting contact form:', error);
                alert('Network error. Please check your connection and try again.');
            } finally {
                removeLoading();
            }
        });
    }

    // Header scroll effect
    window.addEventListener('scroll', () => {
        const header = document.querySelector('.header');
        if (window.scrollY > 100) {
            header.style.background = 'rgba(255, 255, 255, 0.98)';
            header.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
        } else {
            header.style.background = 'rgba(255, 255, 255, 0.95)';
            header.style.boxShadow = 'none';
        }
    });

    // Mobile menu toggle (if needed in future)
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const navMenu = document.querySelector('.nav-menu');

    if (mobileMenuToggle && navMenu) {
        mobileMenuToggle.addEventListener('click', () => {
            navMenu.classList.toggle('active');
        });
    }

    // Add loading states to buttons
    function addLoadingState(button, text = 'Loading...') {
        const originalText = button.innerHTML;
        button.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${text}`;
        button.disabled = true;
        
        return () => {
            button.innerHTML = originalText;
            button.disabled = false;
        };
    }

    // Intersection Observer for animations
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

    // Observe feature cards for animation
    document.querySelectorAll('.feature-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });

    // Add hover effects to buttons
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('mouseenter', () => {
            btn.style.transform = 'translateY(-2px)';
        });
        
        btn.addEventListener('mouseleave', () => {
            btn.style.transform = 'translateY(0)';
        });
    });

    // Global close function for debugging
    window.closeAllModals = function() {
        closeBookAppointmentPopup();
        closeModal(loginModal);
        closeModal(signupModal);
        console.log('All modals closed');
    };

    // Add CSS override to ensure modal is hidden
    const style = document.createElement('style');
    style.textContent = `
        #bookAppointmentModal {
            display: none !important;
        }
        #bookAppointmentModal.show {
            display: flex !important;
        }
    `;
    document.head.appendChild(style);

    console.log('HealthSync website loaded successfully!');
    console.log('To close any open modals, call: window.closeAllModals()');
});
