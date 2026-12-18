package com.interiordesign.dao;

import com.interiordesign.model.WishlistItem;
import com.interiordesign.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class WishlistDAO {

    public List<WishlistItem> findByClient(int clientId) throws SQLException {
        List<WishlistItem> items = new ArrayList<>();
        String sql =
            "SELECT wi.wishlist_item_id, wi.client_id, wi.item_type, wi.design_id, wi.product_id, wi.added_at, " +
            "COALESCE(d.name, p.name) AS item_name, " +
            "COALESCE(cd.name, cp.name) AS category_name, " +
            "COALESCE(d.image_url, p.image_url) AS image_url, " +
            "COALESCE(d.price, p.price) AS unit_price, " +
            "CASE WHEN wi.item_type = 'DESIGN' THEN d.is_available ELSE p.is_available END AS item_available " +
            "FROM wishlist_items wi " +
            "LEFT JOIN designs d ON wi.design_id = d.design_id " +
            "LEFT JOIN categories cd ON d.category_id = cd.category_id " +
            "LEFT JOIN products p ON wi.product_id = p.product_id " +
            "LEFT JOIN categories cp ON p.category_id = cp.category_id " +
            "WHERE wi.client_id = ? ORDER BY wi.added_at DESC";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, clientId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    WishlistItem item = new WishlistItem();
                    item.setWishlistItemId(rs.getInt("wishlist_item_id"));
                    item.setClientId(rs.getInt("client_id"));
                    item.setItemType(rs.getString("item_type"));
                    int dId = rs.getInt("design_id");
                    item.setDesignId(rs.wasNull() ? null : dId);
                    int pId = rs.getInt("product_id");
                    item.setProductId(rs.wasNull() ? null : pId);
                    item.setAddedAt(rs.getTimestamp("added_at"));
                    item.setItemName(rs.getString("item_name"));
                    item.setCategoryName(rs.getString("category_name"));
                    item.setImageUrl(rs.getString("image_url"));
                    item.setUnitPrice(rs.getBigDecimal("unit_price"));
                    item.setItemAvailable(rs.getBoolean("item_available"));
                    items.add(item);
                }
            }
        }
        return items;
    }

    public void addItem(int clientId, String itemType, int itemId) throws SQLException {
        String sql = "INSERT IGNORE INTO wishlist_items (client_id, item_type, design_id, product_id) VALUES (?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, clientId);
            ps.setString(2, itemType);
            if ("DESIGN".equals(itemType)) {
                ps.setInt(3, itemId);
                ps.setNull(4, Types.INTEGER);
            } else {
                ps.setNull(3, Types.INTEGER);
                ps.setInt(4, itemId);
            }
            ps.executeUpdate();
        }
    }

    public void removeItem(int clientId, int wishlistItemId) throws SQLException {
        String sql = "DELETE FROM wishlist_items WHERE wishlist_item_id = ? AND client_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, wishlistItemId);
            ps.setInt(2, clientId);
            ps.executeUpdate();
        }
    }

    public void moveToCart(int clientId, int wishlistItemId) throws SQLException {
        String selectSql = "SELECT item_type, design_id, product_id FROM wishlist_items WHERE wishlist_item_id = ? AND client_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(selectSql)) {
            ps.setInt(1, wishlistItemId);
            ps.setInt(2, clientId);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    String itemType = rs.getString("item_type");
                    int targetId = "DESIGN".equals(itemType) ? rs.getInt("design_id") : rs.getInt("product_id");
                    new CartDAO().addItem(clientId, itemType, targetId, 1);
                    removeItem(clientId, wishlistItemId);
                }
            }
        }
    }
}
