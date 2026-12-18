package com.interiordesign.controller;

import com.interiordesign.dao.CartDAO;
import com.interiordesign.dao.ClientDAO;
import com.interiordesign.util.ValidationUtil;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.SQLException;

@WebServlet("/client/profile")
public class ClientProfileServlet extends HttpServlet {

    private final ClientDAO clientDAO = new ClientDAO();
    private final CartDAO cartDAO = new CartDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        int clientId = (Integer) req.getSession().getAttribute("clientId");
        try {
            req.getSession().setAttribute("cartCount", cartDAO.countItems(clientId));
            req.setAttribute("clientProfile", clientDAO.findById(clientId));
            req.getRequestDispatcher("/client/profile.jsp").forward(req, resp);
        } catch (SQLException e) {
            throw new ServletException("Error loading client profile", e);
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        int clientId = (Integer) req.getSession().getAttribute("clientId");
        String action = ValidationUtil.trimOrEmpty(req.getParameter("action"));
        String ctx = req.getContextPath();

        try {
            if ("updateProfile".equals(action)) {
                String fullName = ValidationUtil.trimOrEmpty(req.getParameter("fullName"));
                String phone = ValidationUtil.trimOrEmpty(req.getParameter("phone"));
                String address = ValidationUtil.trimOrEmpty(req.getParameter("address"));
                if (ValidationUtil.isBlank(fullName) || !ValidationUtil.isValidPhone(phone) || ValidationUtil.isBlank(address)) {
                    req.getSession().setAttribute("flashError", "Please provide valid name, phone, and address.");
                } else {
                    clientDAO.updateOwnProfile(clientId, fullName, phone, address);
                    req.getSession().setAttribute("clientName", fullName);
                    req.getSession().setAttribute("flashSuccess", "Profile updated.");
                }
            } else if ("changePassword".equals(action)) {
                String currentPassword = req.getParameter("currentPassword");
                String newPassword = req.getParameter("newPassword");
                String confirmPassword = req.getParameter("confirmPassword");
                if (ValidationUtil.isBlank(newPassword) || newPassword.length() < 6 || !newPassword.equals(confirmPassword)) {
                    req.getSession().setAttribute("flashError", "New passwords must match and be at least 6 characters.");
                } else if (clientDAO.changePassword(clientId, currentPassword, newPassword)) {
                    req.getSession().setAttribute("flashSuccess", "Password changed successfully.");
                } else {
                    req.getSession().setAttribute("flashError", "Current password is incorrect.");
                }
            }
            resp.sendRedirect(ctx + "/client/profile");
        } catch (SQLException e) {
            throw new ServletException("Error updating profile", e);
        }
    }
}
