package com.interiordesign.controller;

import com.interiordesign.dao.CartDAO;
import com.interiordesign.dao.WishlistDAO;
import com.interiordesign.util.ValidationUtil;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.SQLException;

@WebServlet("/client/wishlist")
public class ClientWishlistServlet extends HttpServlet {

    private final WishlistDAO wishlistDAO = new WishlistDAO();
    private final CartDAO cartDAO = new CartDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        int clientId = (Integer) req.getSession().getAttribute("clientId");
        try {
            req.getSession().setAttribute("cartCount", cartDAO.countItems(clientId));
            req.setAttribute("wishlistItems", wishlistDAO.findByClient(clientId));
            req.getRequestDispatcher("/client/wishlist.jsp").forward(req, resp);
        } catch (SQLException e) {
            throw new ServletException("Error loading wishlist", e);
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
                if (itemId > 0) {
                    wishlistDAO.addItem(clientId, itemType, itemId);
                    req.getSession().setAttribute("flashSuccess", "Saved to your wishlist.");
                }
            } else if ("remove".equals(action)) {
                int wishlistItemId = ValidationUtil.parsePositiveInt(req.getParameter("wishlistItemId"), -1);
                wishlistDAO.removeItem(clientId, wishlistItemId);
                req.getSession().setAttribute("flashSuccess", "Removed from wishlist.");
            } else if ("moveToCart".equals(action)) {
                int wishlistItemId = ValidationUtil.parsePositiveInt(req.getParameter("wishlistItemId"), -1);
                wishlistDAO.moveToCart(clientId, wishlistItemId);
                req.getSession().setAttribute("cartCount", cartDAO.countItems(clientId));
                req.getSession().setAttribute("flashSuccess", "Moved item to your shopping cart.");
            }
            String redirectTarget = ValidationUtil.trimOrEmpty(req.getParameter("redirectTo"));
            if ("designs".equals(redirectTarget)) {
                resp.sendRedirect(ctx + "/client/designs");
            } else if ("products".equals(redirectTarget)) {
                resp.sendRedirect(ctx + "/client/products");
            } else {
                resp.sendRedirect(ctx + "/client/wishlist");
            }
        } catch (SQLException e) {
            throw new ServletException("Error updating wishlist", e);
        }
    }
}
