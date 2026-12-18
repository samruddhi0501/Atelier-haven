package com.interiordesign.dao;

import com.interiordesign.model.Client;
import com.interiordesign.util.DBConnection;
import com.interiordesign.util.PasswordUtil;

import java.math.BigDecimal;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class ClientDAO {

    public Client authenticate(String email, String plainPassword) throws SQLException {
        String sql = "SELECT client_id, full_name, email, phone, password_hash, address, status, created_at, updated_at " +
                     "FROM clients WHERE LOWER(email) = LOWER(?) AND status = 'Active'";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, email.trim());
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    if (PasswordUtil.verifyPassword(plainPassword, rs.getString("password_hash"))) {
                        return mapRow(rs);
                    }
                }
            }
        }
        return null;
    }

    public boolean emailExists(String email) throws SQLException {
        String sql = "SELECT 1 FROM clients WHERE LOWER(email) = LOWER(?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, email.trim());
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next();
            }
        }
    }

    public int createClient(Client client, String plainPassword) throws SQLException {
        String sql = "INSERT INTO clients (full_name, email, phone, password_hash, address, status) " +
                     "VALUES (?, ?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            ps.setString(1, client.getFullName().trim());
            ps.setString(2, client.getEmail().trim().toLowerCase());
            ps.setString(3, client.getPhone().trim());
            ps.setString(4, PasswordUtil.hashPassword(plainPassword));
            ps.setString(5, client.getAddress().trim());
            ps.setString(6, client.getStatus() != null ? client.getStatus() : "Active");
            ps.executeUpdate();
            try (ResultSet keys = ps.getGeneratedKeys()) {
                if (keys.next()) {
                    return keys.getInt(1);
                }
            }
        }
        return -1;
    }

    public List<Client> findAll(String search) throws SQLException {
        List<Client> list = new ArrayList<>();
        boolean hasSearch = search != null && !search.trim().isEmpty();
        String sql = "SELECT c.client_id, c.full_name, c.email, c.phone, c.address, c.status, c.created_at, c.updated_at, " +
                     "COUNT(DISTINCT o.order_id) AS order_count, " +
                     "COALESCE(SUM(CASE WHEN o.order_status <> 'Cancelled' THEN o.total_amount ELSE 0 END), 0) AS total_spent " +
                     "FROM clients c LEFT JOIN customer_orders o ON c.client_id = o.client_id " +
                     (hasSearch ? "WHERE c.full_name LIKE ? OR c.email LIKE ? OR c.phone LIKE ? " : "") +
                     "GROUP BY c.client_id ORDER BY c.created_at DESC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            if (hasSearch) {
                String pattern = "%" + search.trim() + "%";
                ps.setString(1, pattern);
                ps.setString(2, pattern);
                ps.setString(3, pattern);
            }
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    Client c = mapRow(rs);
                    c.setOrderCount(rs.getInt("order_count"));
                    BigDecimal spent = rs.getBigDecimal("total_spent");
                    c.setTotalSpent(spent != null ? spent : BigDecimal.ZERO);
                    list.add(c);
                }
            }
        }
        return list;
    }

    public List<Client> findRecent(int limit) throws SQLException {
        List<Client> list = new ArrayList<>();
        String sql = "SELECT client_id, full_name, email, phone, address, status, created_at, updated_at " +
                     "FROM clients ORDER BY created_at DESC LIMIT ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, limit);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    list.add(mapRow(rs));
                }
            }
        }
        return list;
    }

    public Client findById(int clientId) throws SQLException {
        String sql = "SELECT client_id, full_name, email, phone, address, status, created_at, updated_at " +
                     "FROM clients WHERE client_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, clientId);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return mapRow(rs);
                }
            }
        }
        return null;
    }

    public void updateClientByAdmin(Client client) throws SQLException {
        String sql = "UPDATE clients SET full_name = ?, email = ?, phone = ?, address = ?, status = ? WHERE client_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, client.getFullName().trim());
            ps.setString(2, client.getEmail().trim().toLowerCase());
            ps.setString(3, client.getPhone().trim());
            ps.setString(4, client.getAddress().trim());
            ps.setString(5, client.getStatus());
            ps.setInt(6, client.getClientId());
            ps.executeUpdate();
        }
    }

    public void updateOwnProfile(int clientId, String fullName, String phone, String address) throws SQLException {
        String sql = "UPDATE clients SET full_name = ?, phone = ?, address = ? WHERE client_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, fullName.trim());
            ps.setString(2, phone.trim());
            ps.setString(3, address.trim());
            ps.setInt(4, clientId);
            ps.executeUpdate();
        }
    }

    public boolean changePassword(int clientId, String currentPassword, String newPassword) throws SQLException {
        String selectSql = "SELECT password_hash FROM clients WHERE client_id = ?";
        String updateSql = "UPDATE clients SET password_hash = ? WHERE client_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement selectPs = conn.prepareStatement(selectSql)) {
            selectPs.setInt(1, clientId);
            try (ResultSet rs = selectPs.executeQuery()) {
                if (!rs.next() || !PasswordUtil.verifyPassword(currentPassword, rs.getString("password_hash"))) {
                    return false;
                }
            }
            try (PreparedStatement updatePs = conn.prepareStatement(updateSql)) {
                updatePs.setString(1, PasswordUtil.hashPassword(newPassword));
                updatePs.setInt(2, clientId);
                updatePs.executeUpdate();
                return true;
            }
        }
    }

    /**
     * Deletes a client only when they have no existing orders or work orders (enforcing referential integrity).
     */
    public boolean deleteIfNoHistory(int clientId) throws SQLException {
        String checkOrders = "SELECT 1 FROM customer_orders WHERE client_id = ? LIMIT 1";
        String checkWorkOrders = "SELECT 1 FROM work_orders WHERE client_id = ? LIMIT 1";
        String deleteSql = "DELETE FROM clients WHERE client_id = ?";

        try (Connection conn = DBConnection.getConnection()) {
            try (PreparedStatement ps = conn.prepareStatement(checkOrders)) {
                ps.setInt(1, clientId);
                try (ResultSet rs = ps.executeQuery()) {
                    if (rs.next()) {
                        return false;
                    }
                }
            }
            try (PreparedStatement ps = conn.prepareStatement(checkWorkOrders)) {
                ps.setInt(1, clientId);
                try (ResultSet rs = ps.executeQuery()) {
                    if (rs.next()) {
                        return false;
                    }
                }
            }
            try (PreparedStatement ps = conn.prepareStatement(deleteSql)) {
                ps.setInt(1, clientId);
                return ps.executeUpdate() > 0;
            }
        }
    }

    private Client mapRow(ResultSet rs) throws SQLException {
        Client c = new Client();
        c.setClientId(rs.getInt("client_id"));
        c.setFullName(rs.getString("full_name"));
        c.setEmail(rs.getString("email"));
        c.setPhone(rs.getString("phone"));
        c.setAddress(rs.getString("address"));
        c.setStatus(rs.getString("status"));
        c.setCreatedAt(rs.getTimestamp("created_at"));
        c.setUpdatedAt(rs.getTimestamp("updated_at"));
        return c;
    }
}
