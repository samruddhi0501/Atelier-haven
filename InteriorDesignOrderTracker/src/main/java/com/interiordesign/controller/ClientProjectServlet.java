package com.interiordesign.controller;

import com.interiordesign.dao.CartDAO;
import com.interiordesign.dao.WorkOrderDAO;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.SQLException;

@WebServlet("/client/projects")
public class ClientProjectServlet extends HttpServlet {

    private final WorkOrderDAO workOrderDAO = new WorkOrderDAO();
    private final CartDAO cartDAO = new CartDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        int clientId = (Integer) req.getSession().getAttribute("clientId");
        try {
            req.getSession().setAttribute("cartCount", cartDAO.countItems(clientId));
            // Only fetches work orders owned by logged-in clientId, without internal_notes
            req.setAttribute("workOrders", workOrderDAO.findByClient(clientId));
            req.getRequestDispatcher("/client/projects.jsp").forward(req, resp);
        } catch (SQLException e) {
            throw new ServletException("Error loading client project tracking", e);
        }
    }
}
