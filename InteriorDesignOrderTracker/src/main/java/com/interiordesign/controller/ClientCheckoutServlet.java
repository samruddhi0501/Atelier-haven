package com.interiordesign.controller;

import com.interiordesign.dao.CartDAO;
import com.interiordesign.dao.ClientDAO;
import com.interiordesign.dao.OrderDAO;
import com.interiordesign.model.CartItem;
import com.interiordesign.util.ValidationUtil;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.math.BigDecimal;
import java.sql.SQLException;
import java.util.List;

@WebServlet(urlPatterns = {"/client/checkout", "/client/orders"})
public class ClientCheckoutServlet extends HttpServlet {

    private final CartDAO cartDAO = new CartDAO();
    private final ClientDAO clientDAO = new ClientDAO();
    private final OrderDAO orderDAO = new OrderDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        int clientId = (Integer) req.getSession().getAttribute("clientId");
        String path = req.getServletPath();

        try {
            req.getSession().setAttribute("cartCount", cartDAO.countItems(clientId));
            if ("/client/orders".equals(path)) {
                req.setAttribute("orders", orderDAO.findByClient(clientId));
                req.getRequestDispatcher("/client/orders.jsp").forward(req, resp);
                return;
            }

            List<CartItem> items = cartDAO.findByClient(clientId);
            if (items.isEmpty()) {
                req.getSession().setAttribute("flashError", "Add at least one design or product before checking out.");
                resp.sendRedirect(req.getContextPath() + "/client/cart");
                return;
            }
            BigDecimal total = BigDecimal.ZERO;
            for (CartItem item : items) {
                total = total.add(item.getLineTotal());
            }
            req.setAttribute("cartItems", items);
            req.setAttribute("totalAmount", total);
            req.setAttribute("clientProfile", clientDAO.findById(clientId));
            req.getRequestDispatcher("/client/checkout.jsp").forward(req, resp);
        } catch (SQLException e) {
            throw new ServletException("Error loading checkout/orders", e);
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        int clientId = (Integer) req.getSession().getAttribute("clientId");
        String deliveryAddress = ValidationUtil.trimOrEmpty(req.getParameter("deliveryAddress"));
        String contactPhone = ValidationUtil.trimOrEmpty(req.getParameter("contactPhone"));
        String paymentMethod = ValidationUtil.trimOrEmpty(req.getParameter("paymentMethod"));
        String notes = ValidationUtil.trimOrEmpty(req.getParameter("notes"));
        String ctx = req.getContextPath();

        if (ValidationUtil.isBlank(deliveryAddress) || !ValidationUtil.isValidPhone(contactPhone)) {
            req.getSession().setAttribute("flashError", "Please provide a valid delivery address and contact phone.");
            resp.sendRedirect(ctx + "/client/checkout");
            return;
        }

        try {
            String orderNumber = orderDAO.placeOrderFromCart(clientId, deliveryAddress, contactPhone, paymentMethod, notes);
            req.getSession().setAttribute("cartCount", 0);
            req.getSession().setAttribute("flashSuccess",
                "Order " + orderNumber + " placed successfully! Payment status: Pending (" + paymentMethod + ").");
            resp.sendRedirect(ctx + "/client/orders");
        } catch (IllegalStateException e) {
            req.getSession().setAttribute("flashError", e.getMessage());
            resp.sendRedirect(ctx + "/client/cart");
        } catch (SQLException e) {
            throw new ServletException("Error placing order", e);
        }
    }
}
