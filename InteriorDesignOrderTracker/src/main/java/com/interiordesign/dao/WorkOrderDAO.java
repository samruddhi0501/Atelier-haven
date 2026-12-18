package com.interiordesign.dao;

import com.interiordesign.model.WorkOrder;
import com.interiordesign.model.WorkOrderUpdate;
import com.interiordesign.util.DBConnection;

import java.sql.*;
import java.time.Year;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

public class WorkOrderDAO {

    public List<WorkOrder> findAllForAdmin() throws SQLException {
        List<WorkOrder> list = new ArrayList<>();
        String sql = "SELECT w.*, c.full_name AS client_name, o.order_number " +
                     "FROM work_orders w " +
                     "JOIN clients c ON w.client_id = c.client_id " +
                     "LEFT JOIN customer_orders o ON w.order_id = o.order_id " +
                     "ORDER BY w.updated_at DESC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                WorkOrder wo = mapWorkOrder(rs, true);
                wo.setUpdates(findUpdates(conn, wo.getWorkOrderId()));
                list.add(wo);
            }
        }
        return list;
    }

    /**
     * Strictly returns only the logged-in client's work orders, omitting internal_notes.
     */
    public List<WorkOrder> findByClient(int clientId) throws SQLException {
        List<WorkOrder> list = new ArrayList<>();
        String sql = "SELECT w.work_order_id, w.work_order_code, w.client_id, c.full_name AS client_name, " +
                     "w.order_id, o.order_number, w.project_name, w.project_description, w.assigned_member, " +
                     "w.start_date, w.expected_completion_date, w.actual_completion_date, w.work_status, " +
                     "w.progress_percentage, w.created_at, w.updated_at " +
                     "FROM work_orders w " +
                     "JOIN clients c ON w.client_id = c.client_id " +
                     "LEFT JOIN customer_orders o ON w.order_id = o.order_id " +
                     "WHERE w.client_id = ? ORDER BY w.updated_at DESC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, clientId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    WorkOrder wo = mapWorkOrder(rs, false);
                    wo.setUpdates(findUpdates(conn, wo.getWorkOrderId()));
                    list.add(wo);
                }
            }
        }
        return list;
    }

    public void create(WorkOrder wo, String initialUpdateNote, String updatedBy) throws SQLException {
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            conn.setAutoCommit(false);

            String code = "WO-" + Year.now().getValue() + "-" +
                          UUID.randomUUID().toString().substring(0, 4).toUpperCase();
            String sql = "INSERT INTO work_orders " +
                "(work_order_code, client_id, order_id, project_name, project_description, assigned_member, " +
                "start_date, expected_completion_date, work_status, progress_percentage, internal_notes) " +
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
            int woId;
            try (PreparedStatement ps = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
                ps.setString(1, code);
                ps.setInt(2, wo.getClientId());
                if (wo.getOrderId() != null && wo.getOrderId() > 0) ps.setInt(3, wo.getOrderId());
                else ps.setNull(3, Types.INTEGER);
                ps.setString(4, wo.getProjectName().trim());
                ps.setString(5, wo.getProjectDescription().trim());
                ps.setString(6, wo.getAssignedMember().trim());
                ps.setDate(7, wo.getStartDate());
                ps.setDate(8, wo.getExpectedCompletionDate());
                ps.setString(9, wo.getWorkStatus());
                ps.setInt(10, Math.max(0, Math.min(100, wo.getProgressPercentage())));
                ps.setString(11, wo.getInternalNotes());
                ps.executeUpdate();
                try (ResultSet keys = ps.getGeneratedKeys()) {
                    if (!keys.next()) throw new SQLException("Failed to create work order.");
                    woId = keys.getInt(1);
                }
            }

            if (initialUpdateNote != null && !initialUpdateNote.trim().isEmpty()) {
                insertUpdateLog(conn, woId, wo.getProgressPercentage(), wo.getWorkStatus(), initialUpdateNote.trim(), updatedBy);
            }

            conn.commit();
        } catch (SQLException e) {
            if (conn != null) try { conn.rollback(); } catch (SQLException ignored) {}
            throw e;
        } finally {
            if (conn != null) try { conn.setAutoCommit(true); conn.close(); } catch (SQLException ignored) {}
        }
    }

    public void updateProgress(WorkOrder wo, String clientVisibleNote, String updatedBy) throws SQLException {
        Connection conn = null;
        try {
            conn = DBConnection.getConnection();
            conn.setAutoCommit(false);

            String sql = "UPDATE work_orders SET project_name = ?, project_description = ?, assigned_member = ?, " +
                "expected_completion_date = ?, actual_completion_date = ?, work_status = ?, " +
                "progress_percentage = ?, internal_notes = ? WHERE work_order_id = ?";
            try (PreparedStatement ps = conn.prepareStatement(sql)) {
                ps.setString(1, wo.getProjectName().trim());
                ps.setString(2, wo.getProjectDescription().trim());
                ps.setString(3, wo.getAssignedMember().trim());
                ps.setDate(4, wo.getExpectedCompletionDate());
                ps.setDate(5, wo.getActualCompletionDate());
                ps.setString(6, wo.getWorkStatus());
                ps.setInt(7, Math.max(0, Math.min(100, wo.getProgressPercentage())));
                ps.setString(8, wo.getInternalNotes());
                ps.setInt(9, wo.getWorkOrderId());
                ps.executeUpdate();
            }

            if (clientVisibleNote != null && !clientVisibleNote.trim().isEmpty()) {
                insertUpdateLog(conn, wo.getWorkOrderId(), wo.getProgressPercentage(), wo.getWorkStatus(),
                                clientVisibleNote.trim(), updatedBy);
            }

            conn.commit();
        } catch (SQLException e) {
            if (conn != null) try { conn.rollback(); } catch (SQLException ignored) {}
            throw e;
        } finally {
            if (conn != null) try { conn.setAutoCommit(true); conn.close(); } catch (SQLException ignored) {}
        }
    }

    public void delete(int workOrderId) throws SQLException {
        String sql = "DELETE FROM work_orders WHERE work_order_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, workOrderId);
            ps.executeUpdate();
        }
    }

    private void insertUpdateLog(Connection conn, int workOrderId, int progress, String status,
                                 String note, String updatedBy) throws SQLException {
        String sql = "INSERT INTO work_order_updates (work_order_id, progress_percentage, status_snapshot, client_visible_note, updated_by) " +
                     "VALUES (?, ?, ?, ?, ?)";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, workOrderId);
            ps.setInt(2, Math.max(0, Math.min(100, progress)));
            ps.setString(3, status);
            ps.setString(4, note);
            ps.setString(5, updatedBy);
            ps.executeUpdate();
        }
    }

    private List<WorkOrderUpdate> findUpdates(Connection conn, int workOrderId) throws SQLException {
        List<WorkOrderUpdate> list = new ArrayList<>();
        String sql = "SELECT * FROM work_order_updates WHERE work_order_id = ? ORDER BY created_at DESC";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, workOrderId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    WorkOrderUpdate u = new WorkOrderUpdate();
                    u.setUpdateId(rs.getInt("update_id"));
                    u.setWorkOrderId(rs.getInt("work_order_id"));
                    u.setProgressPercentage(rs.getInt("progress_percentage"));
                    u.setStatusSnapshot(rs.getString("status_snapshot"));
                    u.setClientVisibleNote(rs.getString("client_visible_note"));
                    u.setUpdatedBy(rs.getString("updated_by"));
                    u.setCreatedAt(rs.getTimestamp("created_at"));
                    list.add(u);
                }
            }
        }
        return list;
    }

    private WorkOrder mapWorkOrder(ResultSet rs, boolean includeInternalNotes) throws SQLException {
        WorkOrder wo = new WorkOrder();
        wo.setWorkOrderId(rs.getInt("work_order_id"));
        wo.setWorkOrderCode(rs.getString("work_order_code"));
        wo.setClientId(rs.getInt("client_id"));
        wo.setClientName(rs.getString("client_name"));
        int orderId = rs.getInt("order_id");
        wo.setOrderId(rs.wasNull() ? null : orderId);
        wo.setOrderNumber(rs.getString("order_number"));
        wo.setProjectName(rs.getString("project_name"));
        wo.setProjectDescription(rs.getString("project_description"));
        wo.setAssignedMember(rs.getString("assigned_member"));
        wo.setStartDate(rs.getDate("start_date"));
        wo.setExpectedCompletionDate(rs.getDate("expected_completion_date"));
        wo.setActualCompletionDate(rs.getDate("actual_completion_date"));
        wo.setWorkStatus(rs.getString("work_status"));
        wo.setProgressPercentage(rs.getInt("progress_percentage"));
        if (includeInternalNotes) {
            wo.setInternalNotes(rs.getString("internal_notes"));
        }
        wo.setCreatedAt(rs.getTimestamp("created_at"));
        wo.setUpdatedAt(rs.getTimestamp("updated_at"));
        return wo;
    }
}
