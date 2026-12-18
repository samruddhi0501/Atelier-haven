-- =============================================================================
-- INTERIOR DESIGN ORDER TRACKER — MySQL 8.x Database Schema & Sample Data
-- =============================================================================
-- Engine: InnoDB | Charset: utf8mb4
-- Run: mysql -u root -p < database/interior_design_tracker.sql
-- =============================================================================

CREATE DATABASE IF NOT EXISTS interior_design_tracker
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE interior_design_tracker;

-- Drop tables in reverse dependency order for clean re-initialization
DROP TABLE IF EXISTS work_order_updates;
DROP TABLE IF EXISTS work_orders;
DROP TABLE IF EXISTS payments;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS customer_orders;
DROP TABLE IF EXISTS wishlist_items;
DROP TABLE IF EXISTS cart_items;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS designs;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS clients;
DROP TABLE IF EXISTS admins;

-- 1. Admins
CREATE TABLE admins (
    admin_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(60) NOT NULL UNIQUE,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. Clients
CREATE TABLE clients (
    client_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    phone VARCHAR(25) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    address TEXT NOT NULL,
    status ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_clients_email (email),
    INDEX idx_clients_name (full_name)
) ENGINE=InnoDB;

-- 3. Categories
CREATE TABLE categories (
    category_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description VARCHAR(500),
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 4. Designs
CREATE TABLE designs (
    design_id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NOT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    price DECIMAL(12, 2) NOT NULL CHECK (price >= 0),
    is_available TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_designs_category FOREIGN KEY (category_id)
        REFERENCES categories(category_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    INDEX idx_designs_category (category_id),
    INDEX idx_designs_available (is_available)
) ENGINE=InnoDB;

-- 5. Products
CREATE TABLE products (
    product_id INT AUTO_INCREMENT PRIMARY KEY,
    category_id INT NOT NULL,
    name VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    image_url VARCHAR(500) NOT NULL,
    price DECIMAL(12, 2) NOT NULL CHECK (price >= 0),
    stock_quantity INT NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
    is_available TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_products_category FOREIGN KEY (category_id)
        REFERENCES categories(category_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    INDEX idx_products_category (category_id),
    INDEX idx_products_available (is_available)
) ENGINE=InnoDB;

-- 6. Cart Items
CREATE TABLE cart_items (
    cart_item_id INT AUTO_INCREMENT PRIMARY KEY,
    client_id INT NOT NULL,
    item_type ENUM('DESIGN', 'PRODUCT') NOT NULL,
    design_id INT NULL,
    product_id INT NULL,
    quantity INT NOT NULL DEFAULT 1 CHECK (quantity > 0),
    added_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cart_client FOREIGN KEY (client_id)
        REFERENCES clients(client_id) ON DELETE CASCADE,
    CONSTRAINT fk_cart_design FOREIGN KEY (design_id)
        REFERENCES designs(design_id) ON DELETE CASCADE,
    CONSTRAINT fk_cart_product FOREIGN KEY (product_id)
        REFERENCES products(product_id) ON DELETE CASCADE,
    UNIQUE KEY uq_cart_client_design (client_id, item_type, design_id),
    UNIQUE KEY uq_cart_client_product (client_id, item_type, product_id)
) ENGINE=InnoDB;

-- 7. Wishlist Items
CREATE TABLE wishlist_items (
    wishlist_item_id INT AUTO_INCREMENT PRIMARY KEY,
    client_id INT NOT NULL,
    item_type ENUM('DESIGN', 'PRODUCT') NOT NULL,
    design_id INT NULL,
    product_id INT NULL,
    added_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_wish_client FOREIGN KEY (client_id)
        REFERENCES clients(client_id) ON DELETE CASCADE,
    CONSTRAINT fk_wish_design FOREIGN KEY (design_id)
        REFERENCES designs(design_id) ON DELETE CASCADE,
    CONSTRAINT fk_wish_product FOREIGN KEY (product_id)
        REFERENCES products(product_id) ON DELETE CASCADE,
    UNIQUE KEY uq_wish_client_design (client_id, item_type, design_id),
    UNIQUE KEY uq_wish_client_product (client_id, item_type, product_id)
) ENGINE=InnoDB;

-- 8. Customer Orders
CREATE TABLE customer_orders (
    order_id INT AUTO_INCREMENT PRIMARY KEY,
    order_number VARCHAR(40) NOT NULL UNIQUE,
    client_id INT NOT NULL,
    order_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    total_amount DECIMAL(12, 2) NOT NULL CHECK (total_amount >= 0),
    delivery_address TEXT NOT NULL,
    contact_phone VARCHAR(25) NOT NULL,
    payment_method ENUM('Cash on Delivery', 'Pay Later') NOT NULL DEFAULT 'Cash on Delivery',
    payment_status ENUM('Pending', 'Paid', 'Refunded') NOT NULL DEFAULT 'Pending',
    order_status ENUM('Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled') NOT NULL DEFAULT 'Pending',
    notes TEXT,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_orders_client FOREIGN KEY (client_id)
        REFERENCES clients(client_id) ON DELETE RESTRICT,
    INDEX idx_orders_client (client_id),
    INDEX idx_orders_status (order_status),
    INDEX idx_orders_date (order_date)
) ENGINE=InnoDB;

-- 9. Order Items
CREATE TABLE order_items (
    order_item_id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    item_type ENUM('DESIGN', 'PRODUCT') NOT NULL,
    design_id INT NULL,
    product_id INT NULL,
    item_name VARCHAR(150) NOT NULL,
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(12, 2) NOT NULL CHECK (unit_price >= 0),
    line_total DECIMAL(12, 2) NOT NULL CHECK (line_total >= 0),
    CONSTRAINT fk_order_items_order FOREIGN KEY (order_id)
        REFERENCES customer_orders(order_id) ON DELETE CASCADE,
    CONSTRAINT fk_order_items_design FOREIGN KEY (design_id)
        REFERENCES designs(design_id) ON DELETE SET NULL,
    CONSTRAINT fk_order_items_product FOREIGN KEY (product_id)
        REFERENCES products(product_id) ON DELETE SET NULL,
    INDEX idx_order_items_order (order_id)
) ENGINE=InnoDB;

-- 10. Payments
CREATE TABLE payments (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    client_id INT NOT NULL,
    amount DECIMAL(12, 2) NOT NULL CHECK (amount >= 0),
    payment_method VARCHAR(50) NOT NULL,
    payment_status ENUM('Pending', 'Paid', 'Failed', 'Refunded') NOT NULL DEFAULT 'Pending',
    transaction_ref VARCHAR(100),
    payment_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    notes VARCHAR(500),
    CONSTRAINT fk_payments_order FOREIGN KEY (order_id)
        REFERENCES customer_orders(order_id) ON DELETE CASCADE,
    CONSTRAINT fk_payments_client FOREIGN KEY (client_id)
        REFERENCES clients(client_id) ON DELETE RESTRICT,
    INDEX idx_payments_order (order_id)
) ENGINE=InnoDB;

-- 11. Work Orders
CREATE TABLE work_orders (
    work_order_id INT AUTO_INCREMENT PRIMARY KEY,
    work_order_code VARCHAR(40) NOT NULL UNIQUE,
    client_id INT NOT NULL,
    order_id INT NULL,
    project_name VARCHAR(160) NOT NULL,
    project_description TEXT NOT NULL,
    assigned_member VARCHAR(120) NOT NULL,
    start_date DATE NOT NULL,
    expected_completion_date DATE NOT NULL,
    actual_completion_date DATE NULL,
    work_status ENUM('Not Started', 'In Progress', 'On Hold', 'Completed') NOT NULL DEFAULT 'Not Started',
    progress_percentage INT NOT NULL DEFAULT 0 CHECK (progress_percentage BETWEEN 0 AND 100),
    internal_notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_work_orders_client FOREIGN KEY (client_id)
        REFERENCES clients(client_id) ON DELETE RESTRICT,
    CONSTRAINT fk_work_orders_order FOREIGN KEY (order_id)
        REFERENCES customer_orders(order_id) ON DELETE SET NULL,
    INDEX idx_work_orders_client (client_id),
    INDEX idx_work_orders_status (work_status)
) ENGINE=InnoDB;

-- 12. Work Order Updates
CREATE TABLE work_order_updates (
    update_id INT AUTO_INCREMENT PRIMARY KEY,
    work_order_id INT NOT NULL,
    progress_percentage INT NOT NULL CHECK (progress_percentage BETWEEN 0 AND 100),
    status_snapshot VARCHAR(40) NOT NULL,
    client_visible_note VARCHAR(500) NOT NULL,
    updated_by VARCHAR(120) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_work_updates_work_order FOREIGN KEY (work_order_id)
        REFERENCES work_orders(work_order_id) ON DELETE CASCADE,
    INDEX idx_work_updates_wo (work_order_id)
) ENGINE=InnoDB;

-- =============================================================================
-- SAMPLE SEED DATA
-- Default Admin Login  : admin@atelierhaven.com  (username: admin) / Admin@123
-- Default Client Login : ananya.sharma@example.com / Client@123
-- =============================================================================

INSERT INTO admins (username, email, password_hash, full_name) VALUES
('admin', 'admin@atelierhaven.com', '$2a$10$hB4FFPjQT501YJjMugIC8.vTFfdHyUqRbs7wG8dA3Z47Yz4LCUozG', 'Meera Kulkarni (Principal Director)');

INSERT INTO clients (full_name, email, phone, password_hash, address, status) VALUES
('Ananya Sharma', 'ananya.sharma@example.com', '+91 98201 44510', '$2a$10$qC81Yt9A7EAZCoHJHmOeL.dkz1vJkg584OrwfOs3r/w/3T112e8Ey', '402 Ivory Residences, Bandra West, Mumbai 400050', 'Active'),
('Rohan Deshmukh', 'rohan.deshmukh@example.com', '+91 98190 32109', '$2a$10$qC81Yt9A7EAZCoHJHmOeL.dkz1vJkg584OrwfOs3r/w/3T112e8Ey', '18 Palm Grove Villas, Koregaon Park, Pune 411001', 'Active'),
('Claire Bennett', 'claire.bennett@example.com', '+1 415 555 0194', '$2a$10$qC81Yt9A7EAZCoHJHmOeL.dkz1vJkg584OrwfOs3r/w/3T112e8Ey', '742 Presidio Terrace, San Francisco, CA 94118', 'Active');

INSERT INTO categories (name, description, is_active) VALUES
('Living Room', 'Architectural lounge layouts, hearths, and bespoke seating arrangements.', 1),
('Bedroom', 'Restorative primary suites with acoustic timber paneling and linen textiles.', 1),
('Kitchen', 'Sculptural stone islands, quarter-sawn millwork, and integrated lighting.', 1),
('Dining Room', 'Gather-focused dining spaces with solid wood tables and ambient pendants.', 1),
('Office Interiors', 'Quiet executive studies and ergonomic architectural workspaces.', 1),
('Luxury Interiors', 'Turnkey residential concepts blending limestone, walnut, and aged brass.', 1);

INSERT INTO designs (category_id, name, description, image_url, price, is_available) VALUES
(1, 'Warm Limestone Pavilion Living', 'Sun-drenched living room concept featuring limewashed walls, travertine fireplace surround, low-profile ivory bouclé seating, and custom walnut joinery.', '/assets/images/living-room.jpg', 714000.00, 1),
(2, 'Fluted White Oak Primary Suite', 'Serene master bedroom design with full-height fluted oak headboard wall, upholstered Belgian linen bed frame, and aged brass wall sconces.', '/assets/images/bedroom-suite.jpg', 578000.00, 1),
(3, 'Honed Travertine Atelier Kitchen', 'Monolithic waterfall travertine island paired with quarter-sawn white oak cabinetry, concealed appliances, and unlacquered brass hardware.', '/assets/images/kitchen-atelier.jpg', 1062500.00, 1),
(6, 'Ivory Gallery Lounge Concept', 'Turnkey modern sanctuary combining natural oak floors, sculptural seating, and warm indirect architectural lighting.', '/assets/images/living-room.jpg', 816000.00, 1);

INSERT INTO products (category_id, name, description, image_url, price, stock_quantity, is_available) VALUES
(1, 'Solstice Bouclé & Walnut Lounge Chair', 'Hand-carved solid American walnut frame upholstered in heavyweight ivory Belgian bouclé with matching ottoman.', '/assets/images/lounge-chair.jpg', 123250.00, 12, 1),
(4, 'Aurelia Carved Alabaster Dome Pendant', 'Translucent Spanish alabaster dome suspended from a brushed aged-brass stem for warm ambient dining illumination.', '/assets/images/brass-pendant.jpg', 57800.00, 18, 1),
(2, 'Fluted Oak Floating Nightstand', 'Quarter-sawn white oak bedside table with soft-close concealed drawer and natural matte oil finish.', '/assets/images/bedroom-suite.jpg', 45900.00, 9, 1),
(3, 'Unlacquered Brass Architectural Faucet', 'Solid machined brass gooseneck kitchen mixer designed to develop a rich living patina over time.', '/assets/images/kitchen-atelier.jpg', 41650.00, 15, 1);

INSERT INTO customer_orders (order_number, client_id, order_date, total_amount, delivery_address, contact_phone, payment_method, payment_status, order_status, notes) VALUES
('ORD-2026-1001', 1, DATE_SUB(NOW(), INTERVAL 12 DAY), 837250.00, '402 Ivory Residences, Bandra West, Mumbai 400050', '+91 98201 44510', 'Cash on Delivery', 'Paid', 'Processing', 'Coordinate elevator reservation with building concierge.'),
('ORD-2026-1002', 2, DATE_SUB(NOW(), INTERVAL 5 DAY), 1120300.00, '18 Palm Grove Villas, Koregaon Park, Pune 411001', '+91 98190 32109', 'Pay Later', 'Pending', 'Confirmed', 'Site measurement scheduled prior to stone fabrication.'),
('ORD-2026-1003', 3, DATE_SUB(NOW(), INTERVAL 25 DAY), 123250.00, '742 Presidio Terrace, San Francisco, CA 94118', '+1 415 555 0194', 'Cash on Delivery', 'Paid', 'Delivered', 'Delivered and inspected on site.');

INSERT INTO order_items (order_id, item_type, design_id, product_id, item_name, quantity, unit_price, line_total) VALUES
(1, 'DESIGN', 1, NULL, 'Warm Limestone Pavilion Living', 1, 714000.00, 714000.00),
(1, 'PRODUCT', NULL, 1, 'Solstice Bouclé & Walnut Lounge Chair', 1, 123250.00, 123250.00),
(2, 'DESIGN', 3, NULL, 'Honed Travertine Atelier Kitchen', 1, 1062500.00, 1062500.00),
(2, 'PRODUCT', NULL, 2, 'Aurelia Carved Alabaster Dome Pendant', 1, 57800.00, 57800.00),
(3, 'PRODUCT', NULL, 1, 'Solstice Bouclé & Walnut Lounge Chair', 1, 123250.00, 123250.00);

INSERT INTO payments (order_id, client_id, amount, payment_method, payment_status, transaction_ref, notes) VALUES
(1, 1, 837250.00, 'Cash on Delivery', 'Paid', 'COD-REC-88412', 'Settled upon design kickoff & chair delivery.'),
(2, 2, 1120300.00, 'Pay Later', 'Pending', 'INV-2026-1002', 'Net-15 invoice due upon millwork sign-off.'),
(3, 3, 123250.00, 'Cash on Delivery', 'Paid', 'COD-REC-88104', 'Paid in full on delivery.');

INSERT INTO work_orders (work_order_code, client_id, order_id, project_name, project_description, assigned_member, start_date, expected_completion_date, actual_completion_date, work_status, progress_percentage, internal_notes) VALUES
('WO-2026-014', 1, 1, 'Bandra West Limestone Living Execution', 'Full architectural limewash finish, travertine hearth installation, custom walnut coffee table placement, and bouclé lounge styling.', 'Arjun Mehta (Lead Interior Architect)', DATE_SUB(CURDATE(), INTERVAL 10 DAY), DATE_ADD(CURDATE(), INTERVAL 22 DAY), NULL, 'In Progress', 65, 'Vendor margin verified; travertine slab batch #44 reserved.'),
('WO-2026-015', 2, 2, 'Koregaon Park Travertine Kitchen Remodel', 'Stone slab templating, quarter-sawn oak cabinetry installation, electrical rough-in for alabaster pendants, and brass plumbing.', 'Neha Verma (Senior Project Engineer)', DATE_ADD(CURDATE(), INTERVAL 2 DAY), DATE_ADD(CURDATE(), INTERVAL 40 DAY), NULL, 'Not Started', 10, 'Awaiting final plumbing riser inspection before cabinet cut.');

INSERT INTO work_order_updates (work_order_id, progress_percentage, status_snapshot, client_visible_note, updated_by) VALUES
(1, 25, 'In Progress', 'On-site wall preparation and natural limewash base coat completed.', 'Arjun Mehta'),
(1, 45, 'In Progress', 'Travertine hearth blocks delivered and dry-fitted in living room.', 'Arjun Mehta'),
(1, 65, 'In Progress', 'Hearth installation complete; custom walnut table and lounge chair scheduled for final styling.', 'Arjun Mehta'),
(2, 10, 'Not Started', 'Initial site measurements verified and architectural drawings approved for fabrication.', 'Neha Verma');

INSERT INTO wishlist_items (client_id, item_type, design_id, product_id) VALUES
(1, 'DESIGN', 2, NULL),
(1, 'PRODUCT', NULL, 2);

INSERT INTO cart_items (client_id, item_type, design_id, product_id, quantity) VALUES
(1, 'PRODUCT', NULL, 3, 2);
