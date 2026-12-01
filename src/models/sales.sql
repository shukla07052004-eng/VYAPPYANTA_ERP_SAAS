CREATE TABLE invoices (
    invoice_id SERIAL PRIMARY KEY,
    invoice_number VARCHAR(50) NOT NULL UNIQUE,
    invoice_type VARCHAR(50) NOT NULL,
    party_id INT NOT NULL REFERENCES parties(party_id),
    date DATE NOT NULL,
    due_date DATE NOT NULL,
    sub_total INT NOT NULL,
    tax INT NOT NULL,
    total INT NOT NULL,
    paid INT DEFAULT 0 CHECK (paid >= 0),
    status VARCHAR(20) NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Partial', 'Paid')) ,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
); 

CREATE TABLE invoice_item (
    invoice_item_id SERIAL PRIMARY KEY,
    invoice_id INT NOT NULL REFERENCES invoices(invoice_id) ON DELETE CASCADE,
    items_id INT NOT NULL REFERENCES items(items_id),
    hsn VARCHAR(10) NOT NULL,
    qty NUMERIC(12, 2) NOT NULL,
    price NUMERIC(12, 2) NOT NULL,
    discount NUMERIC(12, 2) NOT NULL,
    base_amount NUMERIC(12, 2) NOT NULL,
    tax_amount NUMERIC(12, 2) NOT NULL,
    amount NUMERIC(12, 2) NOT NULL
)


SELECT *
FROM invoices;
SELECT * FROM invoice_item;

DROP TABLE invoice_item;

ALTER TABLE invoices
ADD COLUMN mode VARCHAR(20) NOT NULL DEFAULT 'Credit' 
CHECK (
        mode IN ('Credit', 'Cash', 'Bank', 'UPI', 'Against GRN')
);

CREATE SEQUENCE invoice_number_seq
START 1
INCREMENT 1;

ALTER TABLE invoices
ADD COLUMN discount INT 