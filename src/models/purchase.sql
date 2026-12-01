CREATE TABLE purchases (
    purchase_id SERIAL PRIMARY KEY,
    bill_no VARCHAR(50) NOT NULL UNIQUE,
    supplier_id INT NOT NULL REFERENCES parties(party_id),
    date DATE NOT NULL,
    due_date DATE NOT NULL,
    purchase_type VARCHAR(30) NOT NULL CHECK (
        purchase_type IN ('Purchase Bill', 'Debit Note')
    ),
    subtotal NUMERIC(14, 2) NOT NULL,   
    tax NUMERIC(14, 2) NOT NULL,
    amount NUMERIC(14, 2) NOT NULL,
    paid NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (paid >= 0),
    mode VARCHAR(20) NOT NULL DEFAULT 'Credit' CHECK (
        mode IN ('Credit', 'Cash', 'Bank', 'UPI', 'Against GRN')
    ),
    status VARCHAR(20) NOT NULL DEFAULT 'Unpaid' CHECK (
        status IN ('Unpaid', 'Partial', 'Paid')
    ),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE purchase_items (
    purchase_item_id SERIAL PRIMARY KEY,
    purchase_id INT NOT NULL REFERENCES purchases(purchase_id) ON DELETE CASCADE,
    hsn VARCHAR(8),
    quantity NUMERIC(12, 3) NOT NULL CHECK (quantity > 0),
    rate NUMERIC(14, 2) NOT NULL CHECK (rate >= 0),
    discount_pct NUMERIC(5, 2) NOT NULL CHECK (
        discount_pct BETWEEN 0 AND 100
    ),
    tax_pct NUMERIC(5, 2) NOT NULL CHECK (
        tax_pct BETWEEN 0 AND 100
    ),
    tax_label VARCHAR(30) NOT NULL,
    base_amount NUMERIC(14, 2) NOT NULL,
    tax_amount NUMERIC(14, 2) NOT NULL,
    amount NUMERIC(14, 2) NOT NULL
);

CREATE TABLE purchase_tax_breakdown (
    id SERIAL PRIMARY KEY,
    purchase_id INT NOT NULL REFERENCES purchases(purchase_id) ON DELETE CASCADE,
    rate NUMERIC(5, 2) NOT NULL CHECK (rate >= 0),
    taxable NUMERIC(14, 2) NOT NULL CHECK (taxable >= 0)
);

-- because purchase_tax_breakdow way create a mess in my frontend way to send data
-- so i decided to delete it and add a jsonb column insted of this which can be querry 
-- later on 

DROP TABLE purchase_tax_breakdown;

ALTER TABLE purchases


-- jsonb data type is look like this
-- id |	supplier_name	 |   subtotal |	tax	amount	|  tax_breakdown
-- 1  |	ABC Traders	2000 | 	220	      |   2220	    |  [{"rate":5,"taxable":1000,"tax":50},{"rate":12,"taxable":1000,"tax":120}]
ALTER TABLE purchases
ADD COLUMN tax_breakdown JSONB DEFAULT '[]'::jsonb;

SELECT * FROM purchases;
SELECT * FROM purchase_items;

-- missed them when making the column

ALTER TABLE purchase_items
ADD COLUMN item_id INT REFERENCES items(items_id),
ADD COLUMN item_name VARCHAR(255);

ALTER TABLE purchases
DROP COLUMN supplier_name;
ALTER TABLE purchase_items
DROP COLUMN description;

SELECT * FROM purchases
SELECT * FROM purchase_items

