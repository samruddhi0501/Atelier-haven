package com.interiordesign.controller;

import com.interiordesign.dao.CartDAO;
import com.interiordesign.dao.ClientDAO;
import com.interiordesign.model.Client;
import com.interiordesign.util.ValidationUtil;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.*;
import java.io.IOException;
import java.sql.SQLException;

@WebServlet(urlPatterns = {"/client/login", "/client/register", "/client/logout"})
public class ClientAuthServlet extends HttpServlet {

    private final ClientDAO clientDAO = new ClientDAO();
    private final CartDAO cartDAO = new CartDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String path = req.getServletPath();
        if ("/client/logout".equals(path)) {
            HttpSession session = req.getSession(false);
            if (session != null) {
                session.invalidate();
            }
            resp.sendRedirect(req.getContextPath() + "/client/login?loggedOut=1");
            return;
        }
        if ("/client/register".equals(path)) {
            req.getRequestDispatcher("/client/register.jsp").forward(req, resp);
            return;
        }
        HttpSession session = req.getSession(false);
        if (session != null && "CLIENT".equals(session.getAttribute("userRole"))) {
            resp.sendRedirect(req.getContextPath() + "/client/home");
            return;
        }
        req.getRequestDispatcher("/client/login.jsp").forward(req, resp);
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String path = req.getServletPath();
        try {
            if ("/client/register".equals(path)) {
                handleRegister(req, resp);
            } else {
                handleLogin(req, resp);
            }
        } catch (SQLException e) {
            throw new ServletException("Client authentication database error", e);
        }
    }

    private void handleLogin(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException, SQLException {
        String email = ValidationUtil.trimOrEmpty(req.getParameter("email"));
        String password = req.getParameter("password");

        if (!ValidationUtil.isValidEmail(email) || ValidationUtil.isBlank(password)) {
            req.setAttribute("errorMessage", "Please enter a valid email and password.");
            req.setAttribute("email", email);
            req.getRequestDispatcher("/client/login.jsp").forward(req, resp);
            return;
        }

        Client client = clientDAO.authenticate(email, password);
        if (client == null) {
            req.setAttribute("errorMessage", "Invalid email or password, or account inactive.");
            req.setAttribute("email", email);
            req.getRequestDispatcher("/client/login.jsp").forward(req, resp);
            return;
        }

        HttpSession oldSession = req.getSession(false);
        if (oldSession != null) {
            oldSession.invalidate();
        }
        HttpSession session = req.getSession(true);
        session.setAttribute("userRole", "CLIENT");
        session.setAttribute("clientId", client.getClientId());
        session.setAttribute("clientName", client.getFullName());
        session.setAttribute("clientEmail", client.getEmail());
        session.setAttribute("cartCount", cartDAO.countItems(client.getClientId()));

        resp.sendRedirect(req.getContextPath() + "/client/home");
    }

    private void handleRegister(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException, SQLException {
        String fullName = ValidationUtil.trimOrEmpty(req.getParameter("fullName"));
        String email = ValidationUtil.trimOrEmpty(req.getParameter("email"));
        String phone = ValidationUtil.trimOrEmpty(req.getParameter("phone"));
        String address = ValidationUtil.trimOrEmpty(req.getParameter("address"));
        String password = req.getParameter("password");
        String confirmPassword = req.getParameter("confirmPassword");

        req.setAttribute("fullName", fullName);
        req.setAttribute("email", email);
        req.setAttribute("phone", phone);
        req.setAttribute("address", address);

        if (ValidationUtil.isBlank(fullName) || !ValidationUtil.isValidEmail(email)
                || !ValidationUtil.isValidPhone(phone) || ValidationUtil.isBlank(address)) {
            req.setAttribute("errorMessage", "Please fill out all required fields with a valid email and phone number.");
            req.getRequestDispatcher("/client/register.jsp").forward(req, resp);
            return;
        }

        if (ValidationUtil.isBlank(password) || password.length() < 6 || !password.equals(confirmPassword)) {
            req.setAttribute("errorMessage", "Passwords must match and be at least 6 characters long.");
            req.getRequestDispatcher("/client/register.jsp").forward(req, resp);
            return;
        }

        if (clientDAO.emailExists(email)) {
            req.setAttribute("errorMessage", "An account with this email already exists.");
            req.getRequestDispatcher("/client/register.jsp").forward(req, resp);
            return;
        }

        Client newClient = new Client();
        newClient.setFullName(fullName);
        newClient.setEmail(email);
        newClient.setPhone(phone);
        newClient.setAddress(address);
        newClient.setStatus("Active");
        clientDAO.createClient(newClient, password);

        resp.sendRedirect(req.getContextPath() + "/client/login?registered=1");
    }
}
