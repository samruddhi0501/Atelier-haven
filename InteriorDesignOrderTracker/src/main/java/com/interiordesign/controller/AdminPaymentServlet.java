package com.interiordesign.controller;

import com.interiordesign.dao.PaymentDAO;
import com.interiordesign.util.ValidationUtil;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.SQLException;

@WebServlet("/admin/payments")
public class AdminPaymentServlet extends HttpServlet {

    private final PaymentDAO paymentDAO = new PaymentDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        try {
            req.setAttribute("payments", paymentDAO.findAll());
            req.getRequestDispatcher("/admin/payments.jsp").forward(req, resp);
        } catch (SQLException e) {
            throw new ServletException("Unable to load payment records", e);
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        int paymentId = ValidationUtil.parsePositiveInt(req.getParameter("paymentId"), -1);
        String paymentStatus = ValidationUtil.trimOrEmpty(req.getParameter("paymentStatus"));
        String transactionRef = ValidationUtil.trimOrEmpty(req.getParameter("transactionRef"));
        String notes = ValidationUtil.trimOrEmpty(req.getParameter("notes"));
        String ctx = req.getContextPath();

        try {
            if (paymentId > 0) {
                paymentDAO.updatePaymentRecord(paymentId, paymentStatus, transactionRef, notes);
                req.getSession().setAttribute("flashSuccess", "Payment record updated.");
            }
            resp.sendRedirect(ctx + "/admin/payments");
        } catch (SQLException e) {
            throw new ServletException("Error updating payment", e);
        }
    }
}
