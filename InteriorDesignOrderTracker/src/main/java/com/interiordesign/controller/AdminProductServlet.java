package com.interiordesign.controller;

import com.interiordesign.dao.CategoryDAO;
import com.interiordesign.dao.ProductDAO;
import com.interiordesign.model.Product;
import com.interiordesign.util.FileUploadUtil;
import com.interiordesign.util.ValidationUtil;

import javax.servlet.ServletException;
import javax.servlet.annotation.MultipartConfig;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.Part;
import java.io.IOException;
import java.math.BigDecimal;
import java.sql.SQLException;

@WebServlet("/admin/products")
@MultipartConfig(maxFileSize = 5 * 1024 * 1024)
public class AdminProductServlet extends HttpServlet {

    private final ProductDAO productDAO = new ProductDAO();
    private final CategoryDAO categoryDAO = new CategoryDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        try {
            req.setAttribute("products", productDAO.findAll(false, null, ValidationUtil.trimOrEmpty(req.getParameter("q"))));
            req.setAttribute("categories", categoryDAO.findAll(false));
            req.getRequestDispatcher("/admin/products.jsp").forward(req, resp);
        } catch (SQLException e) {
            throw new ServletException("Unable to load products", e);
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String action = ValidationUtil.trimOrEmpty(req.getParameter("action"));
        String ctx = req.getContextPath();

        try {
            if ("delete".equals(action)) {
                int productId = ValidationUtil.parsePositiveInt(req.getParameter("productId"), -1);
                productDAO.delete(productId);
                req.getSession().setAttribute("flashSuccess", "Product deleted.");
                resp.sendRedirect(ctx + "/admin/products");
                return;
            }

            int categoryId = ValidationUtil.parsePositiveInt(req.getParameter("categoryId"), -1);
            String name = ValidationUtil.trimOrEmpty(req.getParameter("name"));
            String description = ValidationUtil.trimOrEmpty(req.getParameter("description"));
            BigDecimal price = ValidationUtil.parseNonNegativeDecimal(req.getParameter("price"));
            int stockQuantity = ValidationUtil.parseNonNegativeInt(req.getParameter("stockQuantity"), 0);
            boolean available = "1".equals(req.getParameter("available")) || "on".equals(req.getParameter("available"));

            if (categoryId <= 0 || ValidationUtil.isBlank(name) || ValidationUtil.isBlank(description) || price == null) {
                req.getSession().setAttribute("flashError", "Please complete all product fields with valid price and stock.");
                resp.sendRedirect(ctx + "/admin/products");
                return;
            }

            Part filePart = req.getPart("imageFile");
            String uploadedUrl = FileUploadUtil.saveImageUpload(filePart, getServletContext());
            String existingOrDefault = ValidationUtil.trimOrEmpty(req.getParameter("existingImageUrl"));
            String imageUrl = uploadedUrl != null ? uploadedUrl
                : (!existingOrDefault.isEmpty() ? existingOrDefault : "/assets/images/lounge-chair.jpg");

            Product product = new Product();
            product.setCategoryId(categoryId);
            product.setName(name);
            product.setDescription(description);
            product.setImageUrl(imageUrl);
            product.setPrice(price);
            product.setStockQuantity(stockQuantity);
            product.setAvailable(available);

            if ("create".equals(action)) {
                productDAO.create(product);
                req.getSession().setAttribute("flashSuccess", "Product added and synchronized with Client Storefront.");
            } else if ("update".equals(action)) {
                product.setProductId(ValidationUtil.parsePositiveInt(req.getParameter("productId"), -1));
                productDAO.update(product);
                req.getSession().setAttribute("flashSuccess", "Product updated.");
            }
            resp.sendRedirect(ctx + "/admin/products");
        } catch (IllegalArgumentException e) {
            req.getSession().setAttribute("flashError", e.getMessage());
            resp.sendRedirect(ctx + "/admin/products");
        } catch (SQLException e) {
            throw new ServletException("Error saving product", e);
        }
    }
}
