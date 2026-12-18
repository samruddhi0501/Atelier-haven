package com.interiordesign.dao;

import com.interiordesign.model.Admin;
import com.interiordesign.model.DashboardStats;
import com.interiordesign.util.DBConnection;
import com.interiordesign.util.PasswordUtil;

import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.LinkedHashMap;
import java.util.Map;

public class AdminDAO {

    public Admin authenticate(String loginIdentifier, String plainPassword) throws SQLException {
        String sql = "SELECT admin_id, username, email, password_hash, full_name, created_at " +
                     "FROM admins WHERE LOWER(email) = LOWER(?) OR LOWER(username) = LOWER(?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, loginIdentifier.trim());
            ps.setString(2, loginIdentifier.trim());
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    String hash = rs.getString("password_hash");
                    if (PasswordUtil.verifyPassword(plainPassword, hash)) {
                        Admin admin = new Admin();
                        admin.setAdminId(rs.getInt("admin_id"));
                        admin.setUsername(rs.getString("username"));
                        admin.setEmail(rs.getString("email"));
                        admin.setFullName(rs.getString("full_name"));
                        admin.setCreatedAt(rs.getTimestamp("created_at"));
                        return admin;
                    }
                }
            }
        }
        return null;
    }

    public DashboardStats getDashboardStats() throws SQLException {
        DashboardStats stats = new DashboardStats();
        try (Connection conn = DBConnection.getConnection()) {
            stats.setTotalClients(queryInt(conn, "SELECT COUNT(*) FROM clients"));
            stats.setTotalDesigns(queryInt(conn, "SELECT COUNT(*) FROM designs"));
            stats.setTotalProducts(queryInt(conn, "SELECT COUNT(*) FROM products"));
            stats.setTotalOrders(queryInt(conn, "SELECT COUNT(*) FROM customer_orders"));
            stats.setPendingOrders(queryInt(conn, "SELECT COUNT(*) FROM customer_orders WHERE order_status = 'Pending'"));
            stats.setCompletedOrders(queryInt(conn, "SELECT COUNT(*) FROM customer_orders WHERE order_status = 'Delivered'"));
            stats.setActiveWorkOrders(queryInt(conn, "SELECT COUNT(*) FROM work_orders WHERE work_status IN ('Not Started', 'In Progress', 'On Hold')"));
            stats.setTotalRevenue(queryDecimal(conn,
                "SELECT COALESCE(SUM(total_amount), 0) FROM customer_orders WHERE order_status <> 'Cancelled'"));

            Map<String, Integer> statusMap = new LinkedHashMap<>();
            String[] allStatuses = {"Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"};
            for (String s : allStatuses) {
                statusMap.put(s, 0);
            }
            String groupSql = "SELECT order_status, COUNT(*) AS cnt FROM customer_orders GROUP BY order_status";
            try (PreparedStatement ps = conn.prepareStatement(groupSql);
                 ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    statusMap.put(rs.getString("order_status"), rs.getInt("cnt"));
                }
            }
            stats.setOrderStatusCounts(statusMap);
        }
        return stats;
    }

    private int queryInt(Connection conn, String sql) throws SQLException {
        try (PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            return rs.next() ? rs.getInt(1) : 0;
        }
    }

    private BigDecimal queryDecimal(Connection conn, String sql) throws SQLException {
        try (PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            BigDecimal val = rs.next() ? rs.getBigDecimal(1) : BigDecimal.ZERO;
            return val != null ? val : BigDecimal.ZERO;
        }
    }
}
