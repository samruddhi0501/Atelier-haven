package com.interiordesign.controller;

import com.interiordesign.dao.CartDAO;
import com.interiordesign.dao.CategoryDAO;
import com.interiordesign.dao.DesignDAO;
import com.interiordesign.dao.ProductDAO;
import com.interiordesign.util.ValidationUtil;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.SQLException;

@WebServlet(urlPatterns = {"/client/designs", "/client/products"})
public class ClientCatalogServlet extends HttpServlet {

    private final DesignDAO designDAO = new DesignDAO();
    private final ProductDAO productDAO = new ProductDAO();
    private final CategoryDAO categoryDAO = new CategoryDAO();
    private final CartDAO cartDAO = new CartDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        int clientId = (Integer) req.getSession().getAttribute("clientId");
        int categoryId = ValidationUtil.parsePositiveInt(req.getParameter("categoryId"), 0);
        String search = ValidationUtil.trimOrEmpty(req.getParameter("q"));
        String path = req.getServletPath();

        try {
            req.getSession().setAttribute("cartCount", cartDAO.countItems(clientId));
            req.setAttribute("categories", categoryDAO.findAll(true));
            req.setAttribute("selectedCategoryId", categoryId);
            req.setAttribute("searchQuery", search);

            if ("/client/products".equals(path)) {
                req.setAttribute("products", productDAO.findAll(true, categoryId > 0 ? categoryId : null, search));
                req.getRequestDispatcher("/client/products.jsp").forward(req, resp);
            } else {
                String detailIdStr = req.getParameter("detailId");
                if (!ValidationUtil.isBlank(detailIdStr)) {
                    int detailId = ValidationUtil.parsePositiveInt(detailIdStr, -1);
                    if (detailId > 0) {
                        req.setAttribute("selectedDesign", designDAO.findById(detailId));
                    }
                }
                req.setAttribute("designs", designDAO.findAll(true, categoryId > 0 ? categoryId : null, search));
                req.getRequestDispatcher("/client/designs.jsp").forward(req, resp);
            }
        } catch (SQLException e) {
            throw new ServletException("Error loading catalog", e);
        }
    }
}
