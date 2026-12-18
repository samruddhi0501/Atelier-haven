package com.interiordesign.controller;

import com.interiordesign.dao.OrderDAO;
import com.interiordesign.util.ValidationUtil;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.SQLException;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

@WebServlet("/admin/orders")
public class AdminOrderServlet extends HttpServlet {

    private static final Set<String> ORDER_STATUSES = new HashSet<>(
        Arrays.asList("Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled")
    );
    private static final Set<String> PAYMENT_STATUSES = new HashSet<>(
        Arrays.asList("Pending", "Paid", "Refunded")
    );

    private final OrderDAO orderDAO = new OrderDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String status = ValidationUtil.trimOrEmpty(req.getParameter("status"));
        String search = ValidationUtil.trimOrEmpty(req.getParameter("q"));
        try {
            req.setAttribute("orders", orderDAO.findAll(status, search));
            req.setAttribute("selectedStatus", status.isEmpty() ? "ALL" : status);
            req.setAttribute("searchQuery", search);
            req.getRequestDispatcher("/admin/orders.jsp").forward(req, resp);
        } catch (SQLException e) {
            throw new ServletException("Error loading customer orders", e);
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String action = ValidationUtil.trimOrEmpty(req.getParameter("action"));
        int orderId = ValidationUtil.parsePositiveInt(req.getParameter("orderId"), -1);
        String ctx = req.getContextPath();

        try {
            if ("cancel".equals(action) && orderId > 0) {
                orderDAO.updateStatuses(orderId, "Cancelled", "Refunded");
                req.getSession().setAttribute("flashSuccess", "Order cancelled.");
            } else if ("updateStatus".equals(action) && orderId > 0) {
                String orderStatus = ValidationUtil.trimOrEmpty(req.getParameter("orderStatus"));
                String paymentStatus = ValidationUtil.trimOrEmpty(req.getParameter("paymentStatus"));
                if (ORDER_STATUSES.contains(orderStatus) && PAYMENT_STATUSES.contains(paymentStatus)) {
                    orderDAO.updateStatuses(orderId, orderStatus, paymentStatus);
                    req.getSession().setAttribute("flashSuccess", "Order status synchronized with Client Portal.");
                } else {
                    req.getSession().setAttribute("flashError", "Invalid order or payment status.");
                }
            }
            resp.sendRedirect(ctx + "/admin/orders");
        } catch (SQLException e) {
            throw new ServletException("Error updating order", e);
        }
    }
}
