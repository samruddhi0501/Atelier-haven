package com.interiordesign.controller;

import com.interiordesign.dao.ClientDAO;
import com.interiordesign.dao.OrderDAO;
import com.interiordesign.dao.WorkOrderDAO;
import com.interiordesign.model.WorkOrder;
import com.interiordesign.util.ValidationUtil;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.Date;
import java.sql.SQLException;

@WebServlet("/admin/work-orders")
public class AdminWorkOrderServlet extends HttpServlet {

    private final WorkOrderDAO workOrderDAO = new WorkOrderDAO();
    private final ClientDAO clientDAO = new ClientDAO();
    private final OrderDAO orderDAO = new OrderDAO();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        try {
            req.setAttribute("workOrders", workOrderDAO.findAllForAdmin());
            req.setAttribute("clients", clientDAO.findAll(null));
            req.setAttribute("orders", orderDAO.findAll("ALL", null));
            req.getRequestDispatcher("/admin/work-orders.jsp").forward(req, resp);
        } catch (SQLException e) {
            throw new ServletException("Error loading work orders", e);
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String action = ValidationUtil.trimOrEmpty(req.getParameter("action"));
        String adminName = (String) req.getSession().getAttribute("adminName");
        String ctx = req.getContextPath();

        try {
            if ("delete".equals(action)) {
                int id = ValidationUtil.parsePositiveInt(req.getParameter("workOrderId"), -1);
                workOrderDAO.delete(id);
                req.getSession().setAttribute("flashSuccess", "Work order deleted.");
                resp.sendRedirect(ctx + "/admin/work-orders");
                return;
            }

            WorkOrder wo = new WorkOrder();
            wo.setClientId(ValidationUtil.parsePositiveInt(req.getParameter("clientId"), -1));
            int orderId = ValidationUtil.parsePositiveInt(req.getParameter("orderId"), -1);
            wo.setOrderId(orderId > 0 ? orderId : null);
            wo.setProjectName(ValidationUtil.trimOrEmpty(req.getParameter("projectName")));
            wo.setProjectDescription(ValidationUtil.trimOrEmpty(req.getParameter("projectDescription")));
            wo.setAssignedMember(ValidationUtil.trimOrEmpty(req.getParameter("assignedMember")));
            wo.setWorkStatus(ValidationUtil.trimOrEmpty(req.getParameter("workStatus")));
            wo.setProgressPercentage(ValidationUtil.parseNonNegativeInt(req.getParameter("progressPercentage"), 0));
            wo.setInternalNotes(ValidationUtil.trimOrEmpty(req.getParameter("internalNotes")));
            String clientUpdateNote = ValidationUtil.trimOrEmpty(req.getParameter("clientVisibleNote"));

            String expectedStr = ValidationUtil.trimOrEmpty(req.getParameter("expectedCompletionDate"));
            wo.setExpectedCompletionDate(Date.valueOf(expectedStr));
            String actualStr = ValidationUtil.trimOrEmpty(req.getParameter("actualCompletionDate"));
            if (!actualStr.isEmpty()) {
                wo.setActualCompletionDate(Date.valueOf(actualStr));
            }

            if ("create".equals(action)) {
                String startStr = ValidationUtil.trimOrEmpty(req.getParameter("startDate"));
                wo.setStartDate(Date.valueOf(startStr));
                workOrderDAO.create(wo, clientUpdateNote, adminName != null ? adminName : "Studio Admin");
                req.getSession().setAttribute("flashSuccess", "Work order created and visible in Client Project Tracker.");
            } else if ("update".equals(action)) {
                wo.setWorkOrderId(ValidationUtil.parsePositiveInt(req.getParameter("workOrderId"), -1));
                workOrderDAO.updateProgress(wo, clientUpdateNote, adminName != null ? adminName : "Studio Admin");
                req.getSession().setAttribute("flashSuccess", "Work order progress updated.");
            }
            resp.sendRedirect(ctx + "/admin/work-orders");
        } catch (IllegalArgumentException e) {
            req.getSession().setAttribute("flashError", "Please provide valid dates and required work order details.");
            resp.sendRedirect(ctx + "/admin/work-orders");
        } catch (SQLException e) {
            throw new ServletException("Error saving work order", e);
        }
    }
}
