package com.interiordesign.controller;

import com.interiordesign.dao.AdminDAO;
import com.interiordesign.dao.ClientDAO;
import com.interiordesign.dao.OrderDAO;
import com.interiordesign.dao.WorkOrderDAO;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.SQLException;

@WebServlet("/admin/dashboard")
public class AdminDashboardServlet extends HttpServlet {

    private final AdminDAO adminDAO = new AdminDAO();
    private final ClientDAO clientDAO = new ClientDAO();
    private final OrderDAO orderDAO = new OrderDAO();
    private final WorkOrderDAO workOrderDAO = new WorkOrderDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        try {
            req.setAttribute("stats", adminDAO.getDashboardStats());
            req.setAttribute("recentClients", clientDAO.findRecent(5));
            req.setAttribute("recentOrders", orderDAO.findAll("ALL", null));
            req.setAttribute("recentWorkOrders", workOrderDAO.findAllForAdmin());
            req.getRequestDispatcher("/admin/dashboard.jsp").forward(req, resp);
        } catch (SQLException e) {
            throw new ServletException("Unable to load admin dashboard metrics", e);
        }
    }
}
