package com.interiordesign.dao;

import com.interiordesign.model.Payment;
import com.interiordesign.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class PaymentDAO {

    public List<Payment> findAll() throws SQLException {
        List<Payment> list = new ArrayList<>();
        String sql = "SELECT p.*, o.order_number, c.full_name AS client_name " +
                     "FROM payments p " +
                     "JOIN customer_orders o ON p.order_id = o.order_id " +
                     "JOIN clients c ON p.client_id = c.client_id " +
                     "ORDER BY p.payment_date DESC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                Payment p = new Payment();
                p.setPaymentId(rs.getInt("payment_id"));
                p.setOrderId(rs.getInt("order_id"));
                p.setOrderNumber(rs.getString("order_number"));
                p.setClientId(rs.getInt("client_id"));
                p.setClientName(rs.getString("client_name"));
                p.setAmount(rs.getBigDecimal("amount"));
                p.setPaymentMethod(rs.getString("payment_method"));
                p.setPaymentStatus(rs.getString("payment_status"));
                p.setTransactionRef(rs.getString("transaction_ref"));
                p.setPaymentDate(rs.getTimestamp("payment_date"));
                p.setNotes(rs.getString("notes"));
                list.add(p);
            }
        }
        return list;
    }

    public void updatePaymentRecord(int paymentId, String paymentStatus, String transactionRef, String notes) throws SQLException {
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            conn.setAutoCommit(false);

            int orderId = -1;
            try (PreparedStatement sel = conn.prepareStatement("SELECT order_id FROM payments WHERE payment_id = ?")) {
                sel.setInt(1, paymentId);
                try (ResultSet rs = sel.executeQuery()) {
                    if (rs.next()) orderId = rs.getInt("order_id");
                }
            }

            String sql = "UPDATE payments SET payment_status = ?, transaction_ref = ?, notes = ? WHERE payment_id = ?";
            try (PreparedStatement ps = conn.prepareStatement(sql)) {
                ps.setString(1, paymentStatus);
                ps.setString(2, transactionRef);
                ps.setString(3, notes);
                ps.setInt(4, paymentId);
                ps.executeUpdate();
            }

            if (orderId > 0 && ("Pending".equals(paymentStatus) || "Paid".equals(paymentStatus) || "Refunded".equals(paymentStatus))) {
                try (PreparedStatement ordPs = conn.prepareStatement("UPDATE customer_orders SET payment_status = ? WHERE order_id = ?")) {
                    ordPs.setString(1, paymentStatus);
                    ordPs.setInt(2, orderId);
                    ordPs.executeUpdate();
                }
            }

            conn.commit();
        } catch (SQLException e) {
            if (conn != null) try { conn.rollback(); } catch (SQLException ignored) {}
            throw e;
        } finally {
            if (conn != null) try { conn.setAutoCommit(true); conn.close(); } catch (SQLException ignored) {}
        }
    }
}
