CREATE TABLE IF NOT EXISTS products (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT NOT NULL,
  sku         TEXT NOT NULL UNIQUE,
  price       REAL NOT NULL CHECK (price > 0),
  description TEXT NOT NULL
);

INSERT OR IGNORE INTO products (name, sku, price, description) VALUES
  ('Svart T-Shirt', 'TSH-001', 199, 'Klassisk svart t-shirt i bomull.'),
  ('Vit T-Shirt',   'TSH-002', 199, 'Klassisk vit t-shirt i bomull.'),
  ('Blå Hoodie',    'HOD-001', 499, 'Mjuk hoodie i blå färg.');