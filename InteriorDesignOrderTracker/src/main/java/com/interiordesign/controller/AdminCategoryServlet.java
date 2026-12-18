package com.interiordesign.controller;

import com.interiordesign.dao.CategoryDAO;
import com.interiordesign.model.Category;
import com.interiordesign.util.ValidationUtil;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.SQLException;

@WebServlet("/admin/categories")
public class AdminCategoryServlet extends HttpServlet {

    private final CategoryDAO categoryDAO = new CategoryDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        try {
            req.setAttribute("categories", categoryDAO.findAll(false));
            req.getRequestDispatcher("/admin/categories.jsp").forward(req, resp);
        } catch (SQLException e) {
            throw new ServletException("Unable to load categories", e);
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String action = ValidationUtil.trimOrEmpty(req.getParameter("action"));
        String ctx = req.getContextPath();

        try {
            if ("create".equals(action)) {
                String name = ValidationUtil.trimOrEmpty(req.getParameter("name"));
                String description = ValidationUtil.trimOrEmpty(req.getParameter("description"));
                boolean active = "1".equals(req.getParameter("active")) || "on".equals(req.getParameter("active"));
                if (ValidationUtil.isBlank(name)) {
                    req.getSession().setAttribute("flashError", "Category name is required.");
                } else {
                    Category c = new Category();
                    c.setName(name);
                    c.setDescription(description);
                    c.setActive(active);
                    categoryDAO.create(c);
                    req.getSession().setAttribute("flashSuccess", "Category created.");
                }
            } else if ("update".equals(action)) {
                int id = ValidationUtil.parsePositiveInt(req.getParameter("categoryId"), -1);
                String name = ValidationUtil.trimOrEmpty(req.getParameter("name"));
                String description = ValidationUtil.trimOrEmpty(req.getParameter("description"));
                boolean active = "1".equals(req.getParameter("active")) || "on".equals(req.getParameter("active"));
                if (id > 0 && !ValidationUtil.isBlank(name)) {
                    Category c = new Category();
                    c.setCategoryId(id);
                    c.setName(name);
                    c.setDescription(description);
                    c.setActive(active);
                    categoryDAO.update(c);
                    req.getSession().setAttribute("flashSuccess", "Category updated.");
                }
            } else if ("delete".equals(action)) {
                int id = ValidationUtil.parsePositiveInt(req.getParameter("categoryId"), -1);
                if (categoryDAO.deleteIfUnused(id)) {
                    req.getSession().setAttribute("flashSuccess", "Category deleted.");
                } else {
                    req.getSession().setAttribute("flashError", "Cannot delete category currently assigned to designs or products.");
                }
            }
            resp.sendRedirect(ctx + "/admin/categories");
        } catch (SQLException e) {
            throw new ServletException("Error updating category", e);
        }
    }
}
