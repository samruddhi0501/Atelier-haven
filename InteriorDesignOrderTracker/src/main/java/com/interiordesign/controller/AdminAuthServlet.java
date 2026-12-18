package com.interiordesign.controller;

import com.interiordesign.dao.AdminDAO;
import com.interiordesign.model.Admin;
import com.interiordesign.util.ValidationUtil;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;
import java.sql.SQLException;

@WebServlet(urlPatterns = {"/admin/login", "/admin/logout"})
public class AdminAuthServlet extends HttpServlet {

    private final AdminDAO adminDAO = new AdminDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String path = req.getServletPath();
        if ("/admin/logout".equals(path)) {
            HttpSession session = req.getSession(false);
            if (session != null) {
                session.invalidate();
            }
            resp.sendRedirect(req.getContextPath() + "/admin/login?loggedOut=1");
            return;
        }
        HttpSession session = req.getSession(false);
        if (session != null && "ADMIN".equals(session.getAttribute("userRole"))) {
            resp.sendRedirect(req.getContextPath() + "/admin/dashboard");
            return;
        }
        req.getRequestDispatcher("/admin/login.jsp").forward(req, resp);
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String identifier = ValidationUtil.trimOrEmpty(req.getParameter("identifier"));
        String password = req.getParameter("password");

        if (ValidationUtil.isBlank(identifier) || ValidationUtil.isBlank(password)) {
            req.setAttribute("errorMessage", "Please enter both your admin username or email and password.");
            req.getRequestDispatcher("/admin/login.jsp").forward(req, resp);
            return;
        }

        try {
            Admin admin = adminDAO.authenticate(identifier, password);
            if (admin == null) {
                req.setAttribute("errorMessage", "Invalid administrator credentials.");
                req.setAttribute("identifier", identifier);
                req.getRequestDispatcher("/admin/login.jsp").forward(req, resp);
                return;
            }

            // Rotate session to prevent session fixation
            HttpSession oldSession = req.getSession(false);
            if (oldSession != null) {
                oldSession.invalidate();
            }
            HttpSession session = req.getSession(true);
            session.setAttribute("userRole", "ADMIN");
            session.setAttribute("adminId", admin.getAdminId());
            session.setAttribute("adminName", admin.getFullName());
            session.setAttribute("adminEmail", admin.getEmail());

            resp.sendRedirect(req.getContextPath() + "/admin/dashboard");
        } catch (SQLException e) {
            throw new ServletException("Database authentication error", e);
        }
    }
}
