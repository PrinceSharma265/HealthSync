document.addEventListener('DOMContentLoaded', function() {
    const urlParams = new URLSearchParams(window.location.search);
    const appointmentId = urlParams.get('appointmentId');
    
    const chatMessages = document.getElementById('chatMessages');
    const messageInput = document.getElementById('messageInput');
    const sendBtn = document.getElementById('sendBtn');
    const doctorName = document.getElementById('doctorName');
    const appointmentInfo = document.getElementById('appointmentInfo');
    const backLink = document.getElementById('backLink');
    
    let userData = null;
    let currentAppointment = null;
    let isTyping = false;
    let typingTimeout = null;
    let messagePolling = null;
    
    // Load user data from localStorage
    try {
        const userDataRaw = localStorage.getItem('userData');
        userData = userDataRaw ? JSON.parse(userDataRaw) : null;
    } catch (e) {
        console.error('Error loading user data:', e);
    }
    
    if (!userData) {
        alert('Please login to access chat');
        window.location.href = 'login.html';
        return;
    }
    
    // Determine user type
    const isPatient = userData.profileType === 'patient' || userData.role === 'patient';
    const isDoctor = userData.profileType === 'doctor' || userData.role === 'doctor';
    
    console.log('=== USER TYPE DETECTION ===');
    console.log('userData:', userData);
    console.log('profileType:', userData.profileType);
    console.log('role:', userData.role);
    console.log('isPatient:', isPatient);
    console.log('isDoctor:', isDoctor);
    console.log('===========================');
    
    if (!appointmentId) {
        alert('Invalid appointment information');
        window.location.href = isPatient ? 'patient.html' : 'doctor.html';
        return;
    }
    
    // Initialize chat
    initializeChat();
    
    async function initializeChat() {
        try {
            // Set back link based on user type
            backLink.href = isPatient ? 'patient.html' : 'doctor.html';
            
            // Load appointment details
            await loadAppointmentDetails();
            
            // Load existing messages
            await loadMessages();
            
            // Start polling for new messages
            startMessagePolling();
            
            // Setup event listeners
            setupEventListeners();
            
        } catch (error) {
            console.error('Error initializing chat:', error);
            showError('Failed to initialize chat. Please try again.');
        }
    }
    
    async function loadAppointmentDetails() {
        try {
            let appointments = [];
            
            if (isPatient) {
                // Get appointment details from the patient's appointments
                const response = await fetch(`http://localhost:3001/api/patient/${userData.userId}/appointments`);
                if (!response.ok) {
                    throw new Error('Failed to load appointment details');
                }
                appointments = await response.json();
            } else if (isDoctor) {
                // Get appointment details from the doctor's appointments
                const response = await fetch(`http://localhost:3001/api/doctor/${userData.userId}/appointments`);
                if (!response.ok) {
                    throw new Error('Failed to load appointment details');
                }
                appointments = await response.json();
            } else {
                throw new Error('Invalid user type');
            }
            
            currentAppointment = appointments.find(apt => apt.id == appointmentId);
            
            if (!currentAppointment) {
                throw new Error('Appointment not found');
            }
            
            if (currentAppointment.appointment_type !== 'online') {
                throw new Error('Chat is only available for online appointments');
            }
            
            // Update header with appointment info
            console.log('Current appointment data:', currentAppointment);
            console.log('User type:', { isPatient, isDoctor });
            
            if (isPatient) {
                // For patients, show doctor info
                doctorName.textContent = `Dr. ${currentAppointment.first_name} ${currentAppointment.last_name}`;
                console.log('Setting doctor name for patient:', `Dr. ${currentAppointment.first_name} ${currentAppointment.last_name}`);
            } else {
                // For doctors, show patient info
                doctorName.textContent = `${currentAppointment.first_name} ${currentAppointment.last_name}`;
                console.log('Setting patient name for doctor:', `${currentAppointment.first_name} ${currentAppointment.last_name}`);
            }
            
            const appointmentDate = new Date(currentAppointment.date).toLocaleDateString();
            const appointmentTime = currentAppointment.time;
            appointmentInfo.textContent = `${appointmentDate} at ${appointmentTime}`;
            
        } catch (error) {
            console.error('Error loading appointment details:', error);
            throw error;
        }
    }
    
    async function loadMessages() {
        try {
            chatMessages.innerHTML = '<div class="loading-messages"><i class="fas fa-spinner fa-spin"></i> Loading messages...</div>';
            
            const response = await fetch(`http://localhost:3001/api/chat/messages/${appointmentId}`);
            if (!response.ok) {
                throw new Error('Failed to load messages');
            }
            
            const data = await response.json();
            displayMessages(data.messages);
            
            // Mark messages as read
            await markMessagesAsRead();
            
        } catch (error) {
            console.error('Error loading messages:', error);
            chatMessages.innerHTML = `
                <div class="empty-chat">
                    <i class="fas fa-exclamation-triangle"></i>
                    <h3>Unable to load messages</h3>
                    <p>Please check your connection and try again.</p>
                </div>
            `;
        }
    }
    
    function displayMessages(messages) {
        if (messages.length === 0) {
            chatMessages.innerHTML = `
                <div class="empty-chat">
                    <i class="fas fa-comments"></i>
                    <h3>Start the conversation</h3>
                    <p>Send a message to begin your consultation with the doctor.</p>
                </div>
            `;
            return;
        }
        
        chatMessages.innerHTML = messages.map(message => createMessageElement(message)).join('');
        scrollToBottom();
    }
    
    function createMessageElement(message) {
        // Determine if message is sent by current user based on sender type
        const isSent = (isPatient && message.senderType === 'patient') || 
                      (isDoctor && message.senderType === 'doctor');
        
        console.log('Creating message element:', {
            message: message.message,
            senderType: message.senderType,
            senderId: message.senderId,
            currentUserId: userData.userId,
            isPatient: isPatient,
            isDoctor: isDoctor,
            isSent: isSent
        });
        
        const messageTime = new Date(message.createdAt).toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        return `
            <div class="message ${isSent ? 'sent' : 'received'}">
                <div class="message-avatar">
                    <i class="fas fa-${message.senderType === 'patient' ? 'user' : 'user-md'}"></i>
                </div>
                <div class="message-content">
                    <p class="message-text">${escapeHtml(message.message)}</p>
                    <div class="message-time">${messageTime}</div>
                </div>
            </div>
        `;
    }
    
    function setupEventListeners() {
        // Send message on button click
        sendBtn.addEventListener('click', sendMessage);
        
        // Send message on Enter key (but allow Shift+Enter for new lines)
        messageInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        });
        
        // Auto-resize textarea
        messageInput.addEventListener('input', function() {
            this.style.height = 'auto';
            this.style.height = Math.min(this.scrollHeight, 120) + 'px';
            
            // Update send button state
            sendBtn.disabled = !this.value.trim();
        });
        
        // Typing indicator
        messageInput.addEventListener('input', handleTyping);
    }
    
    async function sendMessage() {
        const message = messageInput.value.trim();
        if (!message || !currentAppointment) return;
        
        // Disable input while sending
        messageInput.disabled = true;
        sendBtn.disabled = true;
        
        try {
            const messageData = {
                appointmentId: parseInt(appointmentId),
                senderId: userData.userId,
                senderType: isPatient ? 'patient' : 'doctor',
                message: message,
                messageType: 'text'
            };
            
            
            const response = await fetch('http://localhost:3001/api/chat/messages', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(messageData)
            });
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to send message');
            }
            
            // Clear input
            messageInput.value = '';
            messageInput.style.height = 'auto';
            
            // Reload messages to show the new one
            await loadMessages();
            
        } catch (error) {
            console.error('Error sending message:', error);
            alert('Failed to send message: ' + error.message);
        } finally {
            // Re-enable input
            messageInput.disabled = false;
            sendBtn.disabled = true;
        }
    }
    
    function handleTyping() {
        if (!isTyping) {
            isTyping = true;
            // Could implement typing indicator here if needed
        }
        
        // Clear existing timeout
        if (typingTimeout) {
            clearTimeout(typingTimeout);
        }
        
        // Set new timeout
        typingTimeout = setTimeout(() => {
            isTyping = false;
            // Could implement stop typing indicator here
        }, 1000);
    }
    
    function startMessagePolling() {
        // Poll for new messages every 3 seconds
        messagePolling = setInterval(async () => {
            try {
                const response = await fetch(`http://localhost:3001/api/chat/messages/${appointmentId}`);
                if (response.ok) {
                    const data = await response.json();
                    const currentMessageCount = chatMessages.querySelectorAll('.message').length;
                    
                    // Only update if there are new messages
                    if (data.messages.length > currentMessageCount) {
                        displayMessages(data.messages);
                        await markMessagesAsRead();
                    }
                }
            } catch (error) {
                console.error('Error polling messages:', error);
            }
        }, 3000);
    }
    
    async function markMessagesAsRead() {
        try {
            await fetch(`http://localhost:3001/api/chat/messages/${appointmentId}/read`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    userId: userData.userId
                })
            });
        } catch (error) {
            console.error('Error marking messages as read:', error);
        }
    }
    
    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }
    
    function showError(message) {
        chatMessages.innerHTML = `
            <div class="empty-chat">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Error</h3>
                <p>${message}</p>
                <button class="btn btn-primary" onclick="location.reload()">Retry</button>
            </div>
        `;
    }
    
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    // Cleanup on page unload
    window.addEventListener('beforeunload', function() {
        if (messagePolling) {
            clearInterval(messagePolling);
        }
        if (typingTimeout) {
            clearTimeout(typingTimeout);
        }
    });
});
