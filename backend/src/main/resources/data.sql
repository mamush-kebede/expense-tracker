-- Insert a default test user (ignored if already exists)
INSERT INTO users (username, email, password_hash)
VALUES ('testuser', 'test@example.com', 'hashed_password_123')
ON CONFLICT (username) DO NOTHING;

-- Insert starter budget categories for user_id = 1
INSERT INTO categories (user_id, name, monthly_budget)
SELECT 1, 'Food & Dining', 500.00
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE user_id = 1 AND name = 'Food & Dining');

INSERT INTO categories (user_id, name, monthly_budget)
SELECT 1, 'Rent & Utilities', 1500.00
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE user_id = 1 AND name = 'Rent & Utilities');

INSERT INTO categories (user_id, name, monthly_budget)
SELECT 1, 'Transportation', 200.00
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE user_id = 1 AND name = 'Transportation');