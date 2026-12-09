
import { pool } from "../config/database.js";

export const initializeDatabase = async (): Promise<void> => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL,
        surname VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        contact_number VARCHAR(30),
        address TEXT,
        role VARCHAR(20) NOT NULL DEFAULT 'customer'
          CHECK (role IN ('customer', 'admin')),
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS categories (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) UNIQUE NOT NULL,
        description TEXT,
        image_url TEXT,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS menu_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
        name VARCHAR(150) NOT NULL,
        description TEXT,
        price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
        image_url TEXT,
        is_available BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS menu_item_option_groups (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        menu_item_id UUID NOT NULL
          REFERENCES menu_items(id) ON DELETE CASCADE,
        name VARCHAR(100) NOT NULL,
        is_required BOOLEAN DEFAULT FALSE,
        min_selections INTEGER DEFAULT 0,
        max_selections INTEGER DEFAULT 1,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS menu_item_options (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        option_group_id UUID NOT NULL
          REFERENCES menu_item_option_groups(id) ON DELETE CASCADE,
        name VARCHAR(100) NOT NULL,
        price_adjustment NUMERIC(10, 2) DEFAULT 0
          CHECK (price_adjustment >= 0),
        is_available BOOLEAN DEFAULT TRUE
      );

      CREATE TABLE IF NOT EXISTS orders (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL
          REFERENCES users(id) ON DELETE RESTRICT,
        status VARCHAR(30) NOT NULL DEFAULT 'pending'
          CHECK (status IN (
            'pending',
            'confirmed',
            'preparing',
            'ready',
            'out_for_delivery',
            'delivered',
            'cancelled'
          )),
        delivery_address TEXT NOT NULL,
        payment_method VARCHAR(50) NOT NULL,
        subtotal NUMERIC(10, 2) NOT NULL CHECK (subtotal >= 0),
        delivery_fee NUMERIC(10, 2) DEFAULT 0 CHECK (delivery_fee >= 0),
        total NUMERIC(10, 2) NOT NULL CHECK (total >= 0),
        notes TEXT,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS order_items (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id UUID NOT NULL
          REFERENCES orders(id) ON DELETE CASCADE,
        menu_item_id UUID REFERENCES menu_items(id) ON DELETE SET NULL,
        item_name VARCHAR(150) NOT NULL,
        unit_price NUMERIC(10, 2) NOT NULL,
        quantity INTEGER NOT NULL CHECK (quantity > 0),
        selected_options JSONB DEFAULT '[]'::jsonb,
        item_total NUMERIC(10, 2) NOT NULL
      );

      CREATE TABLE IF NOT EXISTS payments (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        order_id UUID NOT NULL
          REFERENCES orders(id) ON DELETE CASCADE,
        amount NUMERIC(10, 2) NOT NULL CHECK (amount >= 0),
        payment_method VARCHAR(50) NOT NULL,
        payment_status VARCHAR(30) DEFAULT 'pending'
          CHECK (payment_status IN (
            'pending',
            'successful',
            'failed',
            'refunded'
          )),
        transaction_reference VARCHAR(255),
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS restaurant_settings (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        restaurant_name VARCHAR(150) NOT NULL DEFAULT 'Savora',
        address TEXT,
        contact_number VARCHAR(30),
        delivery_fee NUMERIC(10, 2) DEFAULT 0,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_menu_items_category
        ON menu_items(category_id);

      CREATE INDEX IF NOT EXISTS idx_orders_user
        ON orders(user_id);

      CREATE INDEX IF NOT EXISTS idx_orders_status
        ON orders(status);

      CREATE INDEX IF NOT EXISTS idx_order_items_order
        ON order_items(order_id);
    `);

    console.log("Database tables created successfully!");
  } catch (error) {
    console.error("Database table initialization failed:", error);
    throw error;
  }
};
