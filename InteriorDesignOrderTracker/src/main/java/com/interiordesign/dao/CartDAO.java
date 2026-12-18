package com.interiordesign.dao;

import com.interiordesign.model.CartItem;
import com.interiordesign.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class CartDAO {

    public List<CartItem> findByClient(int clientId) throws SQLException {
        List<CartItem> items = new ArrayList<>();
        String sql =
            "SELECT ci.cart_item_id, ci.client_id, ci.item_type, ci.design_id, ci.product_id, ci.quantity, ci.added_at, " +
            "COALESCE(d.name, p.name) AS item_name, " +
            "COALESCE(cd.name, cp.name) AS category_name, " +
            "COALESCE(d.image_url, p.image_url) AS image_url, " +
            "COALESCE(d.price, p.price) AS unit_price, " +
            "CASE WHEN ci.item_type = 'DESIGN' THEN d.is_available ELSE p.is_available END AS item_available, " +
            "CASE WHEN ci.item_type = 'PRODUCT' THEN p.stock_quantity ELSE 999 END AS available_stock " +
            "FROM cart_items ci " +
            "LEFT JOIN designs d ON ci.design_id = d.design_id " +
            "LEFT JOIN categories cd ON d.category_id = cd.category_id " +
            "LEFT JOIN products p ON ci.product_id = p.product_id " +
            "LEFT JOIN categories cp ON p.category_id = cp.category_id " +
            "WHERE ci.client_id = ? ORDER BY ci.added_at DESC";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, clientId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    CartItem item = new CartItem();
                    item.setCartItemId(rs.getInt("cart_item_id"));
                    item.setClientId(rs.getInt("client_id"));
                    item.setItemType(rs.getString("item_type"));
                    int dId = rs.getInt("design_id");
                    item.setDesignId(rs.wasNull() ? null : dId);
                    int pId = rs.getInt("product_id");
                    item.setProductId(rs.wasNull() ? null : pId);
                    item.setQuantity(rs.getInt("quantity"));
                    item.setAddedAt(rs.getTimestamp("added_at"));
                    item.setItemName(rs.getString("item_name"));
                    item.setCategoryName(rs.getString("category_name"));
                    item.setImageUrl(rs.getString("image_url"));
                    item.setUnitPrice(rs.getBigDecimal("unit_price"));
                    item.setItemAvailable(rs.getBoolean("item_available"));
                    item.setAvailableStock(rs.getInt("available_stock"));
                    items.add(item);
                }
            }
        }
        return items;
    }

    public int countItems(int clientId) throws SQLException {
        String sql = "SELECT COALESCE(SUM(quantity), 0) FROM cart_items WHERE client_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, clientId);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? rs.getInt(1) : 0;
            }
        }
    }

    public void addItem(int clientId, String itemType, int itemId, int quantity) throws SQLException {
        String checkSql = "DESIGN".equals(itemType)
            ? "SELECT cart_item_id, quantity FROM cart_items WHERE client_id = ? AND item_type = 'DESIGN' AND design_id = ?"
            : "SELECT cart_item_id, quantity FROM cart_items WHERE client_id = ? AND item_type = 'PRODUCT' AND product_id = ?";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement checkPs = conn.prepareStatement(checkSql)) {
            checkPs.setInt(1, clientId);
            checkPs.setInt(2, itemId);
            try (ResultSet rs = checkPs.executeQuery()) {
                if (rs.next()) {
                    int existingId = rs.getInt("cart_item_id");
                    int newQty = rs.getInt("quantity") + Math.max(1, quantity);
                    updateQuantity(clientId, existingId, newQty);
                    return;
                }
            }

            String insertSql = "INSERT INTO cart_items (client_id, item_type, design_id, product_id, quantity) VALUES (?, ?, ?, ?, ?)";
            try (PreparedStatement insPs = conn.prepareStatement(insertSql)) {
                insPs.setInt(1, clientId);
                insPs.setString(2, itemType);
                if ("DESIGN".equals(itemType)) {
                    insPs.setInt(3, itemId);
                    insPs.setNull(4, Types.INTEGER);
                } else {
                    insPs.setNull(3, Types.INTEGER);
                    insPs.setInt(4, itemId);
                }
                insPs.setInt(5, Math.max(1, quantity));
                insPs.executeUpdate();
            }
        }
    }

    public void updateQuantity(int clientId, int cartItemId, int quantity) throws SQLException {
        if (quantity <= 0) {
            removeItem(clientId, cartItemId);
            return;
        }
        String sql = "UPDATE cart_items SET quantity = ? WHERE cart_item_id = ? AND client_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, quantity);
            ps.setInt(2, cartItemId);
            ps.setInt(3, clientId);
            ps.executeUpdate();
        }
    }

    public void removeItem(int clientId, int cartItemId) throws SQLException {
        String sql = "DELETE FROM cart_items WHERE cart_item_id = ? AND client_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, cartItemId);
            ps.setInt(2, clientId);
            ps.executeUpdate();
        }
    }
}
