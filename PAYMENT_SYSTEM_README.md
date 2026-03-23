# HealthSync Payment System

## Overview
The HealthSync payment system provides a comprehensive solution for handling medical consultation payments with multiple payment methods and real-time verification.

## Features

### ✅ Implemented Features
- **QR Code Generation**: Automatic UPI QR code generation for instant payments
- **Razorpay Integration**: Secure card payment processing
- **Multiple Payment Methods**: UPI QR, Card, Bank Transfer, Cash
- **Real-time Verification**: Automatic payment verification and status updates
- **Payment Dashboard**: Comprehensive payment tracking for patients and doctors
- **Payment History**: Complete transaction history with filtering
- **Status Tracking**: Real-time payment status updates
- **Error Handling**: Robust error handling and user feedback

### 🔄 Payment Methods Supported

1. **UPI QR Code** (Primary)
   - Automatic QR code generation
   - UPI payment string generation
   - Manual verification with 6-digit code
   - 15-minute verification window

2. **Card Payment** (Razorpay)
   - Credit/Debit card processing
   - Automatic verification
   - Secure payment gateway
   - Pre-filled user information

3. **Bank Transfer**
   - Manual payment processing
   - Verification required

4. **Cash Payment**
   - In-person payment option
   - Manual verification

## Installation

### 1. Install Dependencies
```bash
cd server
npm install qrcode razorpay
```

### 2. Set up Razorpay Account
1. Create account at [Razorpay](https://razorpay.com)
2. Get API keys from dashboard
3. Create `.env` file in server directory:
```env
RAZORPAY_KEY_ID=your_key_id_here
RAZORPAY_KEY_SECRET=your_key_secret_here
```

### 3. Database Setup
The payment system uses existing database tables:
- `payments` - Payment transactions
- `payment_verifications` - Verification codes
- `doctor_payment_settings` - Doctor payment preferences

## API Endpoints

### Payment Creation
```
POST /api/payments/create
```
Creates a new payment record and generates QR code/Razorpay order.

### Payment Verification
```
POST /api/payments/verify
```
Verifies UPI payments with verification code.

### Razorpay Verification
```
POST /api/payments/razorpay/verify
```
Verifies Razorpay card payments.

### Payment History
```
GET /api/payments/patient/:patientId
GET /api/payments/doctor/:doctorId
```
Retrieves payment history for patients and doctors.

## Usage

### For Patients
1. Book an appointment
2. Navigate to payment page
3. Select payment method
4. Complete payment process
5. View payment dashboard for history

### For Doctors
1. Set up payment settings in profile
2. Configure consultation fees
3. Upload QR code (optional - auto-generated)
4. View payment dashboard for transactions

## Payment Flow

### UPI QR Code Flow
1. Patient selects QR code payment
2. System generates UPI payment string
3. QR code is displayed automatically
4. Patient scans with UPI app
5. Patient enters 6-digit verification code
6. System verifies and confirms payment

### Card Payment Flow
1. Patient selects card payment
2. System creates Razorpay order
3. Razorpay checkout modal opens
4. Patient enters card details
5. Payment is processed automatically
6. System verifies and confirms payment

## Security Features

- **Payment Verification**: All payments require verification
- **Time Limits**: 15-minute verification window for UPI
- **Attempt Limits**: Maximum 3 verification attempts
- **Signature Verification**: Razorpay signature validation
- **Secure Storage**: Payment data encrypted in database

## Configuration

### Doctor Payment Settings
Doctors can configure:
- Consultation fees
- Accepted payment methods
- QR code image (optional)
- Payment status (active/inactive)

### UPI Configuration
Default UPI merchant ID: `healthsync@paytm`
- Can be configured per doctor
- Supports all UPI apps
- Generates proper UPI payment strings

## Monitoring and Analytics

### Payment Dashboard Features
- Total amount paid
- Payment status counts
- Payment history with filtering
- Real-time status updates
- Payment method breakdown

### Status Tracking
- **Pending**: Payment initiated, awaiting completion
- **Completed**: Payment verified and confirmed
- **Failed**: Payment failed or verification timeout

## Error Handling

### Common Error Scenarios
1. **QR Code Generation Failed**: Falls back to manual verification
2. **Razorpay Order Creation Failed**: Shows error message
3. **Payment Verification Failed**: Allows retry with new code
4. **Network Errors**: Graceful error handling with retry options

### User Feedback
- Clear error messages
- Loading states during processing
- Success confirmations
- Retry mechanisms

## Testing

### Test Payment Flow
1. Use test Razorpay keys for development
2. Test QR code generation
3. Verify payment verification
4. Test error scenarios
5. Validate dashboard functionality

### Test Data
- Use test UPI IDs for QR code testing
- Test with small amounts
- Verify all payment methods work

## Future Enhancements

### Planned Features
- **Subscription Payments**: Recurring payment support
- **Payment Plans**: Installment options
- **Insurance Integration**: Direct insurance billing
- **Refund Management**: Automated refund processing
- **Advanced Analytics**: Detailed payment reports
- **Mobile App Integration**: Native mobile payment support

### Technical Improvements
- **Webhook Support**: Real-time payment notifications
- **Payment Retry**: Automatic retry for failed payments
- **Fraud Detection**: Advanced fraud prevention
- **Multi-currency**: Support for different currencies

## Troubleshooting

### Common Issues
1. **QR Code Not Displaying**: Check QR code generation logs
2. **Razorpay Not Working**: Verify API keys and network
3. **Payment Verification Failing**: Check verification code format
4. **Dashboard Not Loading**: Verify API endpoints and data

### Debug Mode
Enable debug logging in server:
```javascript
console.log('Payment debug info:', paymentData);
```

## Support

For technical support or questions about the payment system:
1. Check the troubleshooting section
2. Review server logs for errors
3. Verify API key configuration
4. Test with different payment methods

## License

This payment system is part of the HealthSync project and follows the same licensing terms.

