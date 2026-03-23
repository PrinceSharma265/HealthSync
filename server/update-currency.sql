-- Update currency to INR for existing payments
ALTER TABLE payments MODIFY COLUMN currency VARCHAR(3) DEFAULT 'INR';

-- Update any existing USD payments to INR (if any exist)
UPDATE payments SET currency = 'INR' WHERE currency = 'USD';
