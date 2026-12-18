package com.interiordesign.controller;

import com.interiordesign.dao.CartDAO;
import com.interiordesign.dao.CategoryDAO;
import com.interiordesign.dao.DesignDAO;
import com.interiordesign.dao.OrderDAO;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.SQLException;

@WebServlet("/client/home")
public class ClientHomeServlet extends HttpServlet {

    private final DesignDAO designDAO = new DesignDAO();
    private final CategoryDAO categoryDAO = new CategoryDAO();
    private final OrderDAO orderDAO = new OrderDAO();
    private final CartDAO cartDAO = new CartDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        int clientId = (Integer) req.getSession().getAttribute("clientId");
        try {
            req.getSession().setAttribute("cartCount", cartDAO.countItems(clientId));
            req.setAttribute("featuredDesigns", designDAO.findAll(true, null, null));
            req.setAttribute("categories", categoryDAO.findAll(true));
            req.setAttribute("myOrders", orderDAO.findByClient(clientId));
            req.getRequestDispatcher("/client/home.jsp").forward(req, resp);
        } catch (SQLException e) {
            throw new ServletException("Error loading client home", e);
        }
    }
}
