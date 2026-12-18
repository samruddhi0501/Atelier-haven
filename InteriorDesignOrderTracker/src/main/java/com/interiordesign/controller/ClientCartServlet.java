package com.interiordesign.controller;

import com.interiordesign.dao.CartDAO;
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

@WebServlet("/client/cart")
public class ClientCartServlet extends HttpServlet {

    private final CartDAO cartDAO = new CartDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        int clientId = (Integer) req.getSession().getAttribute("clientId");
        try {
            List<CartItem> items = cartDAO.findByClient(clientId);
            BigDecimal subtotal = BigDecimal.ZERO;
            for (CartItem item : items) {
                subtotal = subtotal.add(item.getLineTotal());
            }
            req.getSession().setAttribute("cartCount", cartDAO.countItems(clientId));
            req.setAttribute("cartItems", items);
            req.setAttribute("subtotal", subtotal);
            req.getRequestDispatcher("/client/cart.jsp").forward(req, resp);
        } catch (SQLException e) {
            throw new ServletException("Error loading cart", e);
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        int clientId = (Integer) req.getSession().getAttribute("clientId");
        String action = ValidationUtil.trimOrEmpty(req.getParameter("action"));
        String ctx = req.getContextPath();

        try {
            if ("add".equals(action)) {
                String itemType = "PRODUCT".equals(req.getParameter("itemType")) ? "PRODUCT" : "DESIGN";
                int itemId = ValidationUtil.parsePositiveInt(req.getParameter("itemId"), -1);
                int qty = ValidationUtil.parsePositiveInt(req.getParameter("quantity"), 1);
                if (itemId > 0) {
                    cartDAO.addItem(clientId, itemType, itemId, qty);
                    req.getSession().setAttribute("flashSuccess", "Added to your shopping cart.");
                }
            } else if ("updateQty".equals(action)) {
                int cartItemId = ValidationUtil.parsePositiveInt(req.getParameter("cartItemId"), -1);
                int qty = ValidationUtil.parseNonNegativeInt(req.getParameter("quantity"), 1);
                cartDAO.updateQuantity(clientId, cartItemId, qty);
            } else if ("remove".equals(action)) {
                int cartItemId = ValidationUtil.parsePositiveInt(req.getParameter("cartItemId"), -1);
                cartDAO.removeItem(clientId, cartItemId);
                req.getSession().setAttribute("flashSuccess", "Item removed from cart.");
            }
            req.getSession().setAttribute("cartCount", cartDAO.countItems(clientId));
            String redirectTarget = ValidationUtil.trimOrEmpty(req.getParameter("redirectTo"));
            if ("designs".equals(redirectTarget)) {
                resp.sendRedirect(ctx + "/client/designs");
            } else if ("products".equals(redirectTarget)) {
                resp.sendRedirect(ctx + "/client/products");
            } else {
                resp.sendRedirect(ctx + "/client/cart");
            }
        } catch (SQLException e) {
            throw new ServletException("Error updating shopping cart", e);
        }
    }
}
