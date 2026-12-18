package com.interiordesign.dao;

import com.interiordesign.model.Design;
import com.interiordesign.util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class DesignDAO {

    public List<Design> findAll(boolean activeOnly, Integer categoryId, String search) throws SQLException {
        List<Design> list = new ArrayList<>();
        StringBuilder sql = new StringBuilder(
            "SELECT d.design_id, d.category_id, c.name AS category_name, d.name, d.description, " +
            "d.image_url, d.price, d.is_available, d.created_at, d.updated_at " +
            "FROM designs d JOIN categories c ON d.category_id = c.category_id WHERE 1=1 "
        );
        List<Object> params = new ArrayList<>();
        if (activeOnly) {
            sql.append("AND d.is_available = 1 AND c.is_active = 1 ");
        }
        if (categoryId != null && categoryId > 0) {
            sql.append("AND d.category_id = ? ");
            params.add(categoryId);
        }
        if (search != null && !search.trim().isEmpty()) {
            sql.append("AND (d.name LIKE ? OR d.description LIKE ?) ");
            String pattern = "%" + search.trim() + "%";
            params.add(pattern);
            params.add(pattern);
        }
        sql.append("ORDER BY d.created_at DESC");

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql.toString())) {
            for (int i = 0; i < params.size(); i++) {
                ps.setObject(i + 1, params.get(i));
            }
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    list.add(mapRow(rs));
                }
            }
        }
        return list;
    }

    public Design findById(int designId) throws SQLException {
        String sql = "SELECT d.design_id, d.category_id, c.name AS category_name, d.name, d.description, " +
                     "d.image_url, d.price, d.is_available, d.created_at, d.updated_at " +
                     "FROM designs d JOIN categories c ON d.category_id = c.category_id WHERE d.design_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, designId);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return mapRow(rs);
                }
            }
        }
        return null;
    }

    public void create(Design design) throws SQLException {
        String sql = "INSERT INTO designs (category_id, name, description, image_url, price, is_available) " +
                     "VALUES (?, ?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, design.getCategoryId());
            ps.setString(2, design.getName().trim());
            ps.setString(3, design.getDescription().trim());
            ps.setString(4, design.getImageUrl());
            ps.setBigDecimal(5, design.getPrice());
            ps.setBoolean(6, design.isAvailable());
            ps.executeUpdate();
        }
    }

    public void update(Design design) throws SQLException {
        String sql = "UPDATE designs SET category_id = ?, name = ?, description = ?, image_url = ?, " +
                     "price = ?, is_available = ? WHERE design_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, design.getCategoryId());
            ps.setString(2, design.getName().trim());
            ps.setString(3, design.getDescription().trim());
            ps.setString(4, design.getImageUrl());
            ps.setBigDecimal(5, design.getPrice());
            ps.setBoolean(6, design.isAvailable());
            ps.setInt(7, design.getDesignId());
            ps.executeUpdate();
        }
    }

    public void delete(int designId) throws SQLException {
        String sql = "DELETE FROM designs WHERE design_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, designId);
            ps.executeUpdate();
        }
    }

    private Design mapRow(ResultSet rs) throws SQLException {
        Design d = new Design();
        d.setDesignId(rs.getInt("design_id"));
        d.setCategoryId(rs.getInt("category_id"));
        d.setCategoryName(rs.getString("category_name"));
        d.setName(rs.getString("name"));
        d.setDescription(rs.getString("description"));
        d.setImageUrl(rs.getString("image_url"));
        d.setPrice(rs.getBigDecimal("price"));
        d.setAvailable(rs.getBoolean("is_available"));
        d.setCreatedAt(rs.getTimestamp("created_at"));
        d.setUpdatedAt(rs.getTimestamp("updated_at"));
        return d;
    }
}
