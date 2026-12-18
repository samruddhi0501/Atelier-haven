package com.interiordesign.controller;

import com.interiordesign.dao.ClientDAO;
import com.interiordesign.dao.OrderDAO;
import com.interiordesign.model.Client;
import com.interiordesign.util.ValidationUtil;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.SQLException;

@WebServlet("/admin/clients")
public class AdminClientServlet extends HttpServlet {

    private final ClientDAO clientDAO = new ClientDAO();
    private final OrderDAO orderDAO = new OrderDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String search = ValidationUtil.trimOrEmpty(req.getParameter("q"));
        String viewIdParam = req.getParameter("viewId");
        try {
            req.setAttribute("clients", clientDAO.findAll(search));
            req.setAttribute("searchQuery", search);
            if (!ValidationUtil.isBlank(viewIdParam)) {
                int viewId = ValidationUtil.parsePositiveInt(viewIdParam, -1);
                if (viewId > 0) {
                    req.setAttribute("selectedClient", clientDAO.findById(viewId));
                    req.setAttribute("clientOrders", orderDAO.findByClient(viewId));
                }
            }
            req.getRequestDispatcher("/admin/clients.jsp").forward(req, resp);
        } catch (SQLException e) {
            throw new ServletException("Error loading clients", e);
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String action = ValidationUtil.trimOrEmpty(req.getParameter("action"));
        String ctx = req.getContextPath();

        try {
            if ("create".equals(action)) {
                String fullName = ValidationUtil.trimOrEmpty(req.getParameter("fullName"));
                String email = ValidationUtil.trimOrEmpty(req.getParameter("email"));
                String phone = ValidationUtil.trimOrEmpty(req.getParameter("phone"));
                String address = ValidationUtil.trimOrEmpty(req.getParameter("address"));
                String password = req.getParameter("password");

                if (ValidationUtil.isBlank(fullName) || !ValidationUtil.isValidEmail(email)
                        || !ValidationUtil.isValidPhone(phone) || ValidationUtil.isBlank(address)
                        || ValidationUtil.isBlank(password) || password.length() < 6) {
                    req.getSession().setAttribute("flashError", "Please provide valid name, email, phone, address, and a password (min 6 chars).");
                    resp.sendRedirect(ctx + "/admin/clients");
                    return;
                }
                if (clientDAO.emailExists(email)) {
                    req.getSession().setAttribute("flashError", "A client with that email already exists.");
                    resp.sendRedirect(ctx + "/admin/clients");
                    return;
                }
                Client client = new Client();
                client.setFullName(fullName);
                client.setEmail(email);
                client.setPhone(phone);
                client.setAddress(address);
                client.setStatus("Active");
                clientDAO.createClient(client, password);
                req.getSession().setAttribute("flashSuccess", "Client added successfully.");
            } else if ("update".equals(action)) {
                int clientId = ValidationUtil.parsePositiveInt(req.getParameter("clientId"), -1);
                String fullName = ValidationUtil.trimOrEmpty(req.getParameter("fullName"));
                String email = ValidationUtil.trimOrEmpty(req.getParameter("email"));
                String phone = ValidationUtil.trimOrEmpty(req.getParameter("phone"));
                String address = ValidationUtil.trimOrEmpty(req.getParameter("address"));
                String status = "Inactive".equals(req.getParameter("status")) ? "Inactive" : "Active";

                if (clientId <= 0 || ValidationUtil.isBlank(fullName) || !ValidationUtil.isValidEmail(email)
                        || !ValidationUtil.isValidPhone(phone) || ValidationUtil.isBlank(address)) {
                    req.getSession().setAttribute("flashError", "Invalid client update details.");
                    resp.sendRedirect(ctx + "/admin/clients");
                    return;
                }
                Client client = new Client();
                client.setClientId(clientId);
                client.setFullName(fullName);
                client.setEmail(email);
                client.setPhone(phone);
                client.setAddress(address);
                client.setStatus(status);
                clientDAO.updateClientByAdmin(client);
                req.getSession().setAttribute("flashSuccess", "Client record updated.");
            } else if ("delete".equals(action)) {
                int clientId = ValidationUtil.parsePositiveInt(req.getParameter("clientId"), -1);
                boolean deleted = clientDAO.deleteIfNoHistory(clientId);
                if (deleted) {
                    req.getSession().setAttribute("flashSuccess", "Client removed.");
                } else {
                    req.getSession().setAttribute("flashError", "Cannot delete client with existing orders or work orders. Set status to Inactive instead.");
                }
            }
            resp.sendRedirect(ctx + "/admin/clients");
        } catch (SQLException e) {
            throw new ServletException("Error updating client data", e);
        }
    }
}
