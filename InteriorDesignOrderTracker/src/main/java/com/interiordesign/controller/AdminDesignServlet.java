package com.interiordesign.controller;

import com.interiordesign.dao.CategoryDAO;
import com.interiordesign.dao.DesignDAO;
import com.interiordesign.model.Design;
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

@WebServlet("/admin/designs")
@MultipartConfig(maxFileSize = 5 * 1024 * 1024)
public class AdminDesignServlet extends HttpServlet {

    private final DesignDAO designDAO = new DesignDAO();
    private final CategoryDAO categoryDAO = new CategoryDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        try {
            req.setAttribute("designs", designDAO.findAll(false, null, ValidationUtil.trimOrEmpty(req.getParameter("q"))));
            req.setAttribute("categories", categoryDAO.findAll(false));
            req.getRequestDispatcher("/admin/designs.jsp").forward(req, resp);
        } catch (SQLException e) {
            throw new ServletException("Unable to load designs", e);
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String action = ValidationUtil.trimOrEmpty(req.getParameter("action"));
        String ctx = req.getContextPath();

        try {
            if ("delete".equals(action)) {
                int designId = ValidationUtil.parsePositiveInt(req.getParameter("designId"), -1);
                designDAO.delete(designId);
                req.getSession().setAttribute("flashSuccess", "Interior design deleted.");
                resp.sendRedirect(ctx + "/admin/designs");
                return;
            }

            int categoryId = ValidationUtil.parsePositiveInt(req.getParameter("categoryId"), -1);
            String name = ValidationUtil.trimOrEmpty(req.getParameter("name"));
            String description = ValidationUtil.trimOrEmpty(req.getParameter("description"));
            BigDecimal price = ValidationUtil.parseNonNegativeDecimal(req.getParameter("price"));
            boolean available = "1".equals(req.getParameter("available")) || "on".equals(req.getParameter("available"));

            if (categoryId <= 0 || ValidationUtil.isBlank(name) || ValidationUtil.isBlank(description) || price == null) {
                req.getSession().setAttribute("flashError", "Please complete all design fields with a valid price.");
                resp.sendRedirect(ctx + "/admin/designs");
                return;
            }

            Part filePart = req.getPart("imageFile");
            String uploadedUrl = FileUploadUtil.saveImageUpload(filePart, getServletContext());
            String existingOrDefault = ValidationUtil.trimOrEmpty(req.getParameter("existingImageUrl"));
            String imageUrl = uploadedUrl != null ? uploadedUrl
                : (!existingOrDefault.isEmpty() ? existingOrDefault : "/assets/images/living-room.jpg");

            Design design = new Design();
            design.setCategoryId(categoryId);
            design.setName(name);
            design.setDescription(description);
            design.setImageUrl(imageUrl);
            design.setPrice(price);
            design.setAvailable(available);

            if ("create".equals(action)) {
                designDAO.create(design);
                req.getSession().setAttribute("flashSuccess", "New interior design published and synchronized with Client Catalog.");
            } else if ("update".equals(action)) {
                design.setDesignId(ValidationUtil.parsePositiveInt(req.getParameter("designId"), -1));
                designDAO.update(design);
                req.getSession().setAttribute("flashSuccess", "Interior design updated.");
            }
            resp.sendRedirect(ctx + "/admin/designs");
        } catch (IllegalArgumentException e) {
            req.getSession().setAttribute("flashError", e.getMessage());
            resp.sendRedirect(ctx + "/admin/designs");
        } catch (SQLException e) {
            throw new ServletException("Error saving design", e);
        }
    }
}
