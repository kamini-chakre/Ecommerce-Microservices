USE ecommerce;

INSERT INTO products (id,name,description,price,category,image) VALUES
('p1','Wireless Headphones','Noise-cancelling over-ear headphones',129.99,'Electronics','https://via.placeholder.com/300?text=Headphones'),
('p2','Smart Watch','Fitness tracking smartwatch',199.99,'Electronics','https://via.placeholder.com/300?text=SmartWatch'),
('p3','Running Shoes','Lightweight running shoes',89.50,'Footwear','https://via.placeholder.com/300?text=Shoes'),
('p4','Backpack','Waterproof travel backpack',59.00,'Accessories','https://via.placeholder.com/300?text=Backpack'),
('p5','Coffee Maker','Automatic drip coffee maker',49.99,'Home','https://via.placeholder.com/300?text=CoffeeMaker'),
('p6','Bluetooth Speaker','Portable bluetooth speaker',39.99,'Electronics','https://via.placeholder.com/300?text=Speaker')
ON DUPLICATE KEY UPDATE name=VALUES(name);

INSERT INTO inventory (product_id,quantity,reserved) VALUES
('p1',100,0),('p2',50,0),('p3',200,0),('p4',75,0),('p5',30,0),('p6',120,0)
ON DUPLICATE KEY UPDATE quantity=VALUES(quantity);

-- admin user (password: admin123)
INSERT INTO users (id,name,email,password,role) VALUES
('admin-1','Admin','admin@example.com','$2a$10$LFjJjnTegOsTHptxpLByCOj7znv0gxXBsMc27panSGRJvYjJfgZUi','admin')
ON DUPLICATE KEY UPDATE email=email;
