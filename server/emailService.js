import nodemailer from 'nodemailer';

// Email service configuration
// For local development, you can use Gmail SMTP
// For production, use AWS SES or other email services

const createTransporter = () => {
  // Check if using AWS SES (for future AWS deployment)
  if (process.env.EMAIL_SERVICE === 'ses') {
    // AWS SES configuration (for future implementation)
    // const ses = new AWS.SES({ region: process.env.AWS_REGION });
    // return nodemailer.createTransport({ SES: { ses, aws: AWS } });
    throw new Error('AWS SES not yet implemented. Use SMTP for now.');
  }

  // Check if email credentials are configured
  const smtpUser = process.env.SMTP_USER || process.env.EMAIL_USER;
  const smtpPass = process.env.SMTP_PASS || process.env.EMAIL_PASSWORD;

  if (!smtpUser || !smtpPass) {
    return null;
  }

  // Default: SMTP configuration (Gmail, Outlook, or custom SMTP)
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
    // Add connection timeout
    connectionTimeout: 10000, // 10 seconds
    greetingTimeout: 10000,
  });

  return transporter;
};

/**
 * Send OTP email to user
 * @param {string} email - Recipient email address
 * @param {string} otp - 6-digit OTP code
 * @returns {Promise<Object>} - Email sending result
 */
export async function sendOTPEmail(email, otp) {
  try {
    const transporter = createTransporter();

    if (!transporter) {
      console.warn('SMTP not configured. Simulating OTP send for', email);
      console.log(`Simulated signup OTP for ${email}: ${otp}`);
      return { success: true, simulated: true, message: 'Email service not configured. OTP logged to server console.' };
    }

    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.SMTP_USER || 'noreply@healthsync.com',
      to: email,
      subject: 'Your HealthSync Verification Code',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body {
              font-family: 'Inter', Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
              background-color: #f5f5f5;
            }
            .container {
              background: white;
              border-radius: 12px;
              padding: 40px;
              box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
            }
            .logo {
              font-size: 28px;
              font-weight: 700;
              color: #667eea;
              margin-bottom: 10px;
            }
            .otp-box {
              background: linear-gradient(135deg, #667eea, #764ba2);
              color: white;
              padding: 20px;
              border-radius: 8px;
              text-align: center;
              margin: 30px 0;
            }
            .otp-code {
              font-size: 32px;
              font-weight: 700;
              letter-spacing: 8px;
              margin: 10px 0;
            }
            .info {
              background: #f8f9fa;
              padding: 15px;
              border-radius: 8px;
              margin: 20px 0;
              border-left: 4px solid #667eea;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              color: #64748b;
              font-size: 14px;
            }
            .warning {
              color: #dc2626;
              font-size: 14px;
              margin-top: 20px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">HealthSync</div>
              <h2>Email Verification</h2>
            </div>
            
            <p>Hello,</p>
            <p>Thank you for signing up for HealthSync! Please use the verification code below to complete your account creation:</p>
            
            <div class="otp-box">
              <div style="font-size: 14px; margin-bottom: 10px;">Your Verification Code</div>
              <div class="otp-code">${otp}</div>
              <div style="font-size: 12px; margin-top: 10px;">Valid for 10 minutes</div>
            </div>
            
            <div class="info">
              <strong>Important:</strong>
              <ul style="margin: 10px 0; padding-left: 20px;">
                <li>This code will expire in 10 minutes</li>
                <li>Do not share this code with anyone</li>
                <li>If you didn't request this code, please ignore this email</li>
              </ul>
            </div>
            
            <p>Enter this code on the verification page to complete your signup.</p>
            
            <div class="warning">
              <strong>Security Notice:</strong> HealthSync will never ask for your password via email.
            </div>
            
            <div class="footer">
              <p>Best regards,<br>The HealthSync Team</p>
              <p style="margin-top: 20px; font-size: 12px;">
                This is an automated email. Please do not reply to this message.
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        HealthSync - Email Verification
        
        Hello,
        
        Thank you for signing up for HealthSync! Please use the verification code below to complete your account creation:
        
        Your Verification Code: ${otp}
        
        This code will expire in 10 minutes.
        
        Important:
        - Do not share this code with anyone
        - If you didn't request this code, please ignore this email
        
        Enter this code on the verification page to complete your signup.
        
        Best regards,
        The HealthSync Team
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('OTP email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending OTP email:', error);
    
    // Provide more specific error messages
    if (error.code === 'EAUTH') {
      throw new Error('Email authentication failed. Please check your SMTP credentials in .env file.');
    } else if (error.code === 'ECONNECTION') {
      throw new Error('Cannot connect to email server. Please check your SMTP host and port settings.');
    } else if (error.code === 'ETIMEDOUT') {
      throw new Error('Email server connection timed out. Please check your network connection.');
    } else if (!process.env.SMTP_USER && !process.env.EMAIL_USER) {
      throw new Error('Email service not configured. Please set SMTP_USER and SMTP_PASS in .env file.');
    } else if (!process.env.SMTP_PASS && !process.env.EMAIL_PASSWORD) {
      throw new Error('Email password not configured. Please set SMTP_PASS in .env file.');
    } else {
      // Include the actual error message for debugging
      const errorMsg = error.message || 'Unknown error';
      throw new Error(`Failed to send verification email: ${errorMsg}. Please check your email configuration.`);
    }
  }
}

/**
 * Send password reset OTP email to user
 * @param {string} email - Recipient email address
 * @param {string} otp - 6-digit OTP code
 * @returns {Promise<Object>} - Email sending result
 */
export async function sendPasswordResetOTPEmail(email, otp) {
  try {
    const transporter = createTransporter();

    if (!transporter) {
      console.warn('SMTP not configured. Simulating password reset OTP send for', email);
      console.log(`Simulated password reset OTP for ${email}: ${otp}`);
      return { success: true, simulated: true, message: 'Email service not configured. OTP logged to server console.' };
    }

    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.SMTP_USER || 'noreply@healthsync.com',
      to: email,
      subject: 'HealthSync - Password Reset Verification Code',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body {
              font-family: 'Inter', Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
              background-color: #f5f5f5;
            }
            .container {
              background: white;
              border-radius: 12px;
              padding: 40px;
              box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
            }
            .logo {
              font-size: 28px;
              font-weight: 700;
              color: #667eea;
              margin-bottom: 10px;
            }
            .otp-box {
              background: linear-gradient(135deg, #667eea, #764ba2);
              color: white;
              padding: 20px;
              border-radius: 8px;
              text-align: center;
              margin: 30px 0;
            }
            .otp-code {
              font-size: 32px;
              font-weight: 700;
              letter-spacing: 8px;
              margin: 10px 0;
            }
            .info {
              background: #f8f9fa;
              padding: 15px;
              border-radius: 8px;
              margin: 20px 0;
              border-left: 4px solid #667eea;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              color: #64748b;
              font-size: 14px;
            }
            .warning {
              color: #dc2626;
              font-size: 14px;
              margin-top: 20px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">HealthSync</div>
              <h2>Password Reset Request</h2>
            </div>
            
            <p>Hello,</p>
            <p>We received a request to reset your password for your HealthSync account. Please use the verification code below to proceed:</p>
            
            <div class="otp-box">
              <div style="font-size: 14px; margin-bottom: 10px;">Your Verification Code</div>
              <div class="otp-code">${otp}</div>
              <div style="font-size: 12px; margin-top: 10px;">Valid for 10 minutes</div>
            </div>
            
            <div class="info">
              <strong>Important:</strong>
              <ul style="margin: 10px 0; padding-left: 20px;">
                <li>This code will expire in 10 minutes</li>
                <li>Do not share this code with anyone</li>
                <li>If you didn't request a password reset, please ignore this email</li>
                <li>Your password will remain unchanged if you don't use this code</li>
              </ul>
            </div>
            
            <p>Enter this code on the password reset page to create a new password.</p>
            
            <div class="warning">
              <strong>Security Notice:</strong> HealthSync will never ask for your password via email. If you didn't request this reset, please secure your account immediately.
            </div>
            
            <div class="footer">
              <p>Best regards,<br>The HealthSync Team</p>
              <p style="margin-top: 20px; font-size: 12px;">
                This is an automated email. Please do not reply to this message.
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        HealthSync - Password Reset Request
        
        Hello,
        
        We received a request to reset your password for your HealthSync account. Please use the verification code below to proceed:
        
        Your Verification Code: ${otp}
        
        This code will expire in 10 minutes.
        
        Important:
        - Do not share this code with anyone
        - If you didn't request a password reset, please ignore this email
        - Your password will remain unchanged if you don't use this code
        
        Enter this code on the password reset page to create a new password.
        
        Security Notice: If you didn't request this reset, please secure your account immediately.
        
        Best regards,
        The HealthSync Team
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Password reset OTP email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending password reset OTP email:', error);
    
    // Provide more specific error messages
    if (error.code === 'EAUTH') {
      throw new Error('Email authentication failed. Please check your SMTP credentials in .env file.');
    } else if (error.code === 'ECONNECTION') {
      throw new Error('Cannot connect to email server. Please check your SMTP host and port settings.');
    } else if (error.code === 'ETIMEDOUT') {
      throw new Error('Email server connection timed out. Please check your network connection.');
    } else if (!process.env.SMTP_USER && !process.env.EMAIL_USER) {
      throw new Error('Email service not configured. Please set SMTP_USER and SMTP_PASS in .env file.');
    } else if (!process.env.SMTP_PASS && !process.env.EMAIL_PASSWORD) {
      throw new Error('Email password not configured. Please set SMTP_PASS in .env file.');
    } else {
      const errorMsg = error.message || 'Unknown error';
      throw new Error(`Failed to send password reset email: ${errorMsg}. Please check your email configuration.`);
    }
  }
}

/**
 * Send contact form email
 * @param {string} name - Sender's name
 * @param {string} email - Sender's email address
 * @param {string} subject - Email subject
 * @param {string} message - Email message
 * @returns {Promise<Object>} - Email sending result
 */
export async function sendContactEmail(name, email, subject, message) {
  try {
    const transporter = createTransporter();
    const recipientEmail = 'healthsync0001@gmail.com';

    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.SMTP_USER || 'noreply@healthsync.com',
      to: recipientEmail,
      replyTo: email, // Allow replying directly to the sender
      subject: `HealthSync Contact Form: ${subject}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body {
              font-family: 'Inter', Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
              background-color: #f5f5f5;
            }
            .container {
              background: white;
              border-radius: 12px;
              padding: 40px;
              box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
            }
            .logo {
              font-size: 28px;
              font-weight: 700;
              color: #667eea;
              margin-bottom: 10px;
            }
            .info-box {
              background: #f8f9fa;
              padding: 20px;
              border-radius: 8px;
              margin: 20px 0;
              border-left: 4px solid #667eea;
            }
            .message-box {
              background: #f8f9fa;
              padding: 20px;
              border-radius: 8px;
              margin: 20px 0;
              border: 1px solid #e2e8f0;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              color: #64748b;
              font-size: 14px;
            }
            .label {
              font-weight: 600;
              color: #374151;
              margin-bottom: 5px;
              display: block;
            }
            .value {
              color: #1e293b;
              margin-bottom: 15px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">HealthSync</div>
              <h2>New Contact Form Submission</h2>
            </div>
            
            <div class="info-box">
              <div class="label">From:</div>
              <div class="value">${name} (${email})</div>
              
              <div class="label">Subject:</div>
              <div class="value">${subject}</div>
            </div>
            
            <div class="message-box">
              <div class="label">Message:</div>
              <div class="value" style="white-space: pre-wrap;">${message}</div>
            </div>
            
            <div class="footer">
              <p>This message was sent from the HealthSync contact form.</p>
              <p style="margin-top: 10px; font-size: 12px;">
                You can reply directly to this email to respond to ${name}.
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        HealthSync - New Contact Form Submission
        
        From: ${name} (${email})
        Subject: ${subject}
        
        Message:
        ${message}
        
        ---
        This message was sent from the HealthSync contact form.
        You can reply directly to this email to respond to ${name}.
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Contact form email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending contact form email:', error);
    
    // Provide more specific error messages
    if (error.code === 'EAUTH') {
      throw new Error('Email authentication failed. Please check your SMTP credentials in .env file.');
    } else if (error.code === 'ECONNECTION') {
      throw new Error('Cannot connect to email server. Please check your SMTP host and port settings.');
    } else if (error.code === 'ETIMEDOUT') {
      throw new Error('Email server connection timed out. Please check your network connection.');
    } else if (!process.env.SMTP_USER && !process.env.EMAIL_USER) {
      throw new Error('Email service not configured. Please set SMTP_USER and SMTP_PASS in .env file.');
    } else if (!process.env.SMTP_PASS && !process.env.EMAIL_PASSWORD) {
      throw new Error('Email password not configured. Please set SMTP_PASS in .env file.');
    } else {
      const errorMsg = error.message || 'Unknown error';
      throw new Error(`Failed to send contact form email: ${errorMsg}. Please check your email configuration.`);
    }
  }
}

/**
 * Send follow-up reminder email to patient
 * @param {string} patientEmail - Patient's email address
 * @param {string} doctorName - Doctor's name
 * @param {string} originalAppointmentDate - Original appointment date
 * @param {string} followupDate - Follow-up appointment date
 * @param {number} reminderDays - Number of days for follow-up
 * @param {boolean} isFirstReminder - True if this is the first reminder (sent immediately), false if second (sent 1 day before)
 * @returns {Promise<Object>} - Email sending result
 */
export async function sendFollowupReminderEmail(patientEmail, doctorName, originalAppointmentDate, followupDate, reminderDays, isFirstReminder) {
  try {
    const transporter = createTransporter();

    const subject = isFirstReminder 
      ? `HealthSync - Follow-up Appointment Reminder Set`
      : `HealthSync - Follow-up Appointment Reminder (Tomorrow)`;

    const reminderMessage = isFirstReminder
      ? `<p>Your doctor, <strong>${doctorName}</strong>, has set a follow-up appointment reminder for you.</p>
         <p>Your original appointment was on <strong>${originalAppointmentDate}</strong>.</p>
         <p>Your follow-up appointment is scheduled for <strong>${followupDate}</strong> (${reminderDays} days from your original appointment).</p>
         <p>You will receive another reminder email 1 day before your follow-up appointment.</p>`
      : `<p>This is a reminder that your follow-up appointment with <strong>${doctorName}</strong> is scheduled for <strong>tomorrow (${followupDate})</strong>.</p>
         <p>Your original appointment was on <strong>${originalAppointmentDate}</strong>.</p>
         <p>Please make sure to be available for your follow-up consultation.</p>`;

    const mailOptions = {
      from: process.env.EMAIL_FROM || process.env.SMTP_USER || 'noreply@healthsync.com',
      to: patientEmail,
      subject: subject,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <style>
            body {
              font-family: 'Inter', Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
              background-color: #f5f5f5;
            }
            .container {
              background: white;
              border-radius: 12px;
              padding: 40px;
              box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            }
            .header {
              text-align: center;
              margin-bottom: 30px;
            }
            .logo {
              font-size: 28px;
              font-weight: 700;
              color: #667eea;
              margin-bottom: 10px;
            }
            .reminder-box {
              background: linear-gradient(135deg, #667eea, #764ba2);
              color: white;
              padding: 20px;
              border-radius: 8px;
              text-align: center;
              margin: 30px 0;
            }
            .date-highlight {
              font-size: 24px;
              font-weight: 700;
              margin: 10px 0;
            }
            .info {
              background: #f8f9fa;
              padding: 15px;
              border-radius: 8px;
              margin: 20px 0;
              border-left: 4px solid #667eea;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              color: #64748b;
              font-size: 14px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">HealthSync</div>
              <h2>Follow-up Appointment Reminder</h2>
            </div>
            
            <p>Hello,</p>
            
            ${reminderMessage}
            
            <div class="reminder-box">
              <div style="font-size: 14px; margin-bottom: 10px;">Follow-up Appointment Date</div>
              <div class="date-highlight">${followupDate}</div>
            </div>
            
            <div class="info">
              <strong>Important:</strong>
              <ul style="margin: 10px 0; padding-left: 20px;">
                <li>Please mark this date in your calendar</li>
                <li>Contact your doctor if you need to reschedule</li>
                <li>Bring any relevant medical documents or test results</li>
              </ul>
            </div>
            
            <p>If you have any questions or need to reschedule, please contact your doctor through the HealthSync platform.</p>
            
            <div class="footer">
              <p>Best regards,<br>The HealthSync Team</p>
              <p style="margin-top: 20px; font-size: 12px;">
                This is an automated email. Please do not reply to this message.
              </p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        HealthSync - Follow-up Appointment Reminder
        
        Hello,
        
        ${isFirstReminder 
          ? `Your doctor, ${doctorName}, has set a follow-up appointment reminder for you.
        
        Your original appointment was on ${originalAppointmentDate}.
        Your follow-up appointment is scheduled for ${followupDate} (${reminderDays} days from your original appointment).
        
        You will receive another reminder email 1 day before your follow-up appointment.`
          : `This is a reminder that your follow-up appointment with ${doctorName} is scheduled for tomorrow (${followupDate}).
        
        Your original appointment was on ${originalAppointmentDate}.
        Please make sure to be available for your follow-up consultation.`}
        
        If you have any questions or need to reschedule, please contact your doctor through the HealthSync platform.
        
        Best regards,
        The HealthSync Team
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Follow-up reminder email sent successfully:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending follow-up reminder email:', error);
    
    if (error.code === 'EAUTH') {
      throw new Error('Email authentication failed. Please check your SMTP credentials in .env file.');
    } else if (error.code === 'ECONNECTION') {
      throw new Error('Cannot connect to email server. Please check your SMTP host and port settings.');
    } else if (error.code === 'ETIMEDOUT') {
      throw new Error('Email server connection timed out. Please check your network connection.');
    } else {
      const errorMsg = error.message || 'Unknown error';
      throw new Error(`Failed to send reminder email: ${errorMsg}. Please check your email configuration.`);
    }
  }
}

/**
 * Verify email transporter configuration
 * @returns {Promise<boolean>} - True if configuration is valid
 */
export async function verifyEmailConfig() {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    console.log('Email service configuration is valid');
    return true;
  } catch (error) {
    console.error('Email service configuration error:', error);
    return false;
  }
}

