package com.interiordesign.dao;

import com.interiordesign.model.CartItem;
import com.interiordesign.model.CustomerOrder;
import com.interiordesign.model.OrderItem;
import com.interiordesign.util.DBConnection;

import java.math.BigDecimal;
import java.sql.*;
import java.time.Year;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public class OrderDAO {

    /**
     * Places an order atomically inside a JDBC transaction:
     * validates availability & stock, decrements product stock, creates order,
     * inserts order items, records pending payment, and clears the client's cart.
     */
    public String placeOrderFromCart(int clientId, String deliveryAddress, String contactPhone,
                                     String paymentMethod, String notes) throws SQLException {
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            conn.setAutoCommit(false);

            List<CartItem> cartItems = new CartDAO().findByClient(clientId);
            if (cartItems.isEmpty()) {
                throw new IllegalStateException("Your cart is empty.");
            }

            BigDecimal totalAmount = BigDecimal.ZERO;
            for (CartItem item : cartItems) {
                if (!item.isItemAvailable()) {
                    throw new IllegalStateException("Item no longer available: " + item.getItemName());
                }
                if ("PRODUCT".equals(item.getItemType())) {
                    String stockSql = "UPDATE products SET stock_quantity = stock_quantity - ? " +
                                      "WHERE product_id = ? AND is_available = 1 AND stock_quantity >= ?";
                    try (PreparedStatement stockPs = conn.prepareStatement(stockSql)) {
                        stockPs.setInt(1, item.getQuantity());
                        stockPs.setInt(2, item.getProductId());
                        stockPs.setInt(3, item.getQuantity());
                        if (stockPs.executeUpdate() == 0) {
                            throw new IllegalStateException("Insufficient stock for product: " + item.getItemName());
                        }
                    }
                }
                totalAmount = totalAmount.add(item.getLineTotal());
            }

            String orderNumber = "ORD-" + Year.now().getValue() + "-" +
                                 UUID.randomUUID().toString().substring(0, 6).toUpperCase();

            String orderSql = "INSERT INTO customer_orders " +
                "(order_number, client_id, total_amount, delivery_address, contact_phone, payment_method, payment_status, order_status, notes) " +
                "VALUES (?, ?, ?, ?, ?, ?, 'Pending', 'Pending', ?)";
            int orderId;
            try (PreparedStatement orderPs = conn.prepareStatement(orderSql, Statement.RETURN_GENERATED_KEYS)) {
                orderPs.setString(1, orderNumber);
                orderPs.setInt(2, clientId);
                orderPs.setBigDecimal(3, totalAmount);
                orderPs.setString(4, deliveryAddress.trim());
                orderPs.setString(5, contactPhone.trim());
                orderPs.setString(6, "Pay Later".equals(paymentMethod) ? "Pay Later" : "Cash on Delivery");
                orderPs.setString(7, notes);
                orderPs.executeUpdate();
                try (ResultSet keys = orderPs.getGeneratedKeys()) {
                    if (!keys.next()) throw new SQLException("Failed to create order ID.");
                    orderId = keys.getInt(1);
                }
            }

            String itemSql = "INSERT INTO order_items " +
                "(order_id, item_type, design_id, product_id, item_name, quantity, unit_price, line_total) " +
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
            try (PreparedStatement itemPs = conn.prepareStatement(itemSql)) {
                for (CartItem ci : cartItems) {
                    itemPs.setInt(1, orderId);
                    itemPs.setString(2, ci.getItemType());
                    if (ci.getDesignId() != null) itemPs.setInt(3, ci.getDesignId()); else itemPs.setNull(3, Types.INTEGER);
                    if (ci.getProductId() != null) itemPs.setInt(4, ci.getProductId()); else itemPs.setNull(4, Types.INTEGER);
                    itemPs.setString(5, ci.getItemName());
                    itemPs.setInt(6, ci.getQuantity());
                    itemPs.setBigDecimal(7, ci.getUnitPrice());
                    itemPs.setBigDecimal(8, ci.getLineTotal());
                    itemPs.addBatch();
                }
                itemPs.executeBatch();
            }

            String paymentSql = "INSERT INTO payments (order_id, client_id, amount, payment_method, payment_status, transaction_ref, notes) " +
                "VALUES (?, ?, ?, ?, 'Pending', ?, 'Awaiting payment settlement')";
            try (PreparedStatement payPs = conn.prepareStatement(paymentSql)) {
                payPs.setInt(1, orderId);
                payPs.setInt(2, clientId);
                payPs.setBigDecimal(3, totalAmount);
                payPs.setString(4, "Pay Later".equals(paymentMethod) ? "Pay Later" : "Cash on Delivery");
                payPs.setString(5, "INV-" + orderNumber);
                payPs.executeUpdate();
            }

            try (PreparedStatement clearPs = conn.prepareStatement("DELETE FROM cart_items WHERE client_id = ?")) {
                clearPs.setInt(1, clientId);
                clearPs.executeUpdate();
            }

            conn.commit();
            return orderNumber;
        } catch (Exception e) {
            if (conn != null) {
                try { conn.rollback(); } catch (SQLException ignored) {}
            }
            if (e instanceof SQLException) throw (SQLException) e;
            if (e instanceof RuntimeException) throw (RuntimeException) e;
            throw new SQLException("Order placement failed", e);
        } finally {
            if (conn != null) {
                try { conn.setAutoCommit(true); conn.close(); } catch (SQLException ignored) {}
            }
        }
    }

    public List<CustomerOrder> findAll(String statusFilter, String search) throws SQLException {
        List<CustomerOrder> orders = new ArrayList<>();
        StringBuilder sql = new StringBuilder(
            "SELECT o.*, c.full_name AS client_name, c.email AS client_email " +
            "FROM customer_orders o JOIN clients c ON o.client_id = c.client_id WHERE 1=1 "
        );
        List<Object> params = new ArrayList<>();
        if (statusFilter != null && !statusFilter.trim().isEmpty() && !"ALL".equalsIgnoreCase(statusFilter)) {
            sql.append("AND o.order_status = ? ");
            params.add(statusFilter.trim());
        }
        if (search != null && !search.trim().isEmpty()) {
            sql.append("AND (o.order_number LIKE ? OR c.full_name LIKE ? OR c.email LIKE ?) ");
            String pattern = "%" + search.trim() + "%";
            params.add(pattern);
            params.add(pattern);
            params.add(pattern);
        }
        sql.append("ORDER BY o.order_date DESC");

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql.toString())) {
            for (int i = 0; i < params.size(); i++) {
                ps.setObject(i + 1, params.get(i));
            }
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    CustomerOrder o = mapOrder(rs);
                    o.setItems(findItemsForOrder(conn, o.getOrderId()));
                    orders.add(o);
                }
            }
        }
        return orders;
    }

    public List<CustomerOrder> findByClient(int clientId) throws SQLException {
        List<CustomerOrder> orders = new ArrayList<>();
        String sql = "SELECT o.*, c.full_name AS client_name, c.email AS client_email " +
                     "FROM customer_orders o JOIN clients c ON o.client_id = c.client_id " +
                     "WHERE o.client_id = ? ORDER BY o.order_date DESC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, clientId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    CustomerOrder o = mapOrder(rs);
                    o.setItems(findItemsForOrder(conn, o.getOrderId()));
                    orders.add(o);
                }
            }
        }
        return orders;
    }

    public void updateStatuses(int orderId, String orderStatus, String paymentStatus) throws SQLException {
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            conn.setAutoCommit(false);

            String sqlOrder = "UPDATE customer_orders SET order_status = ?, payment_status = ? WHERE order_id = ?";
            try (PreparedStatement ps = conn.prepareStatement(sqlOrder)) {
                ps.setString(1, orderStatus);
                ps.setString(2, paymentStatus);
                ps.setInt(3, orderId);
                ps.executeUpdate();
            }

            String sqlPay = "UPDATE payments SET payment_status = ? WHERE order_id = ?";
            try (PreparedStatement ps = conn.prepareStatement(sqlPay)) {
                ps.setString(1, paymentStatus);
                ps.setInt(2, orderId);
                ps.executeUpdate();
            }

            conn.commit();
        } catch (SQLException e) {
            if (conn != null) try { conn.rollback(); } catch (SQLException ignored) {}
            throw e;
        } finally {
            if (conn != null) try { conn.setAutoCommit(true); conn.close(); } catch (SQLException ignored) {}
        }
    }

    private List<OrderItem> findItemsForOrder(Connection conn, int orderId) throws SQLException {
        List<OrderItem> items = new ArrayList<>();
        String sql = "SELECT * FROM order_items WHERE order_id = ?";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, orderId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    OrderItem oi = new OrderItem();
                    oi.setOrderItemId(rs.getInt("order_item_id"));
                    oi.setOrderId(rs.getInt("order_id"));
                    oi.setItemType(rs.getString("item_type"));
                    int dId = rs.getInt("design_id");
                    oi.setDesignId(rs.wasNull() ? null : dId);
                    int pId = rs.getInt("product_id");
                    oi.setProductId(rs.wasNull() ? null : pId);
                    oi.setItemName(rs.getString("item_name"));
                    oi.setQuantity(rs.getInt("quantity"));
                    oi.setUnitPrice(rs.getBigDecimal("unit_price"));
                    oi.setLineTotal(rs.getBigDecimal("line_total"));
                    items.add(oi);
                }
            }
        }
        return items;
    }

    private CustomerOrder mapOrder(ResultSet rs) throws SQLException {
        CustomerOrder o = new CustomerOrder();
        o.setOrderId(rs.getInt("order_id"));
        o.setOrderNumber(rs.getString("order_number"));
        o.setClientId(rs.getInt("client_id"));
        o.setClientName(rs.getString("client_name"));
        o.setClientEmail(rs.getString("client_email"));
        o.setOrderDate(rs.getTimestamp("order_date"));
        o.setTotalAmount(rs.getBigDecimal("total_amount"));
        o.setDeliveryAddress(rs.getString("delivery_address"));
        o.setContactPhone(rs.getString("contact_phone"));
        o.setPaymentMethod(rs.getString("payment_method"));
        o.setPaymentStatus(rs.getString("payment_status"));
        o.setOrderStatus(rs.getString("order_status"));
        o.setNotes(rs.getString("notes"));
        o.setUpdatedAt(rs.getTimestamp("updated_at"));
        return o;
    }
}
