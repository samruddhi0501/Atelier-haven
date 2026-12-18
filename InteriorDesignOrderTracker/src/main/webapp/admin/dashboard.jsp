<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fmt" uri="http://java.sun.com/jsp/jstl/fmt" %>
<c:set var="activePage" value="dashboard" scope="request" />
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Dashboard — Interior Design Order Tracker</title>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/styles.css">
</head>
<body>
<div class="app-layout">
    <%@ include file="/admin/_sidebar.jspf" %>
    <main class="main-content">
        <div class="page-header">
            <div>
                <h1 class="page-title">Studio Overview</h1>
                <p class="page-subtitle">Live operational summary synchronized directly from MySQL.</p>
            </div>
            <a href="${pageContext.request.contextPath}/admin/work-orders" class="btn btn-gold">Create Work Order</a>
        </div>

        <div class="kpi-grid">
            <div class="kpi-card"><div class="kpi-label">Total Clients</div><div class="kpi-value tabular-nums">${stats.totalClients}</div></div>
            <div class="kpi-card"><div class="kpi-label">Total Designs</div><div class="kpi-value tabular-nums">${stats.totalDesigns}</div></div>
            <div class="kpi-card"><div class="kpi-label">Total Products</div><div class="kpi-value tabular-nums">${stats.totalProducts}</div></div>
            <div class="kpi-card"><div class="kpi-label">Total Orders</div><div class="kpi-value tabular-nums">${stats.totalOrders}</div></div>
            <div class="kpi-card"><div class="kpi-label">Pending Orders</div><div class="kpi-value tabular-nums">${stats.pendingOrders}</div></div>
            <div class="kpi-card"><div class="kpi-label">Completed Orders</div><div class="kpi-value tabular-nums">${stats.completedOrders}</div></div>
            <div class="kpi-card"><div class="kpi-label">Active Work Orders</div><div class="kpi-value tabular-nums">${stats.activeWorkOrders}</div></div>
            <div class="kpi-card">
                <div class="kpi-label">Total Revenue</div>
                <div class="kpi-value tabular-nums">₹<fmt:formatNumber value="${stats.totalRevenue}" minFractionDigits="2" maxFractionDigits="2"/></div>
            </div>
        </div>

        <div class="panel">
            <h2 style="margin: 0 0 14px; font-size: 24px;">Order Status Breakdown</h2>
            <div style="display: flex; flex-wrap: wrap; gap: 24px;">
                <c:forEach var="entry" items="${stats.orderStatusCounts}">
                    <div>
                        <span style="font-size: 12px; color: var(--charcoal-muted);"><c:out value="${entry.key}"/></span>
                        <div class="tabular-nums" style="font-size: 20px; font-weight: 600;">${entry.value}</div>
                    </div>
                </c:forEach>
            </div>
        </div>

        <div class="form-grid">
            <div class="panel">
                <h2 style="margin: 0 0 14px; font-size: 24px;">Recent Client Registrations</h2>
                <div class="table-wrap">
                    <table>
                        <thead><tr><th>Name</th><th>Email</th><th>Registered</th></tr></thead>
                        <tbody>
                        <c:forEach var="c" items="${recentClients}">
                            <tr>
                                <td><c:out value="${c.fullName}"/></td>
                                <td><c:out value="${c.email}"/></td>
                                <td class="tabular-nums"><fmt:formatDate value="${c.createdAt}" pattern="yyyy-MM-dd"/></td>
                            </tr>
                        </c:forEach>
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="panel">
                <h2 style="margin: 0 0 14px; font-size: 24px;">Recent Orders</h2>
                <div class="table-wrap">
                    <table>
                        <thead><tr><th>Order #</th><th>Client</th><th>Amount</th><th>Status</th></tr></thead>
                        <tbody>
                        <c:forEach var="o" items="${recentOrders}" end="4">
                            <tr>
                                <td class="tabular-nums"><c:out value="${o.orderNumber}"/></td>
                                <td><c:out value="${o.clientName}"/></td>
                                <td class="tabular-nums">₹<fmt:formatNumber value="${o.totalAmount}" minFractionDigits="2"/></td>
                                <td class="status-text"><c:out value="${o.orderStatus}"/></td>
                            </tr>
                        </c:forEach>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <div class="panel">
            <h2 style="margin: 0 0 14px; font-size: 24px;">Active Work Orders</h2>
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Code</th><th>Project</th><th>Client</th><th>Assigned Member</th><th>Status</th><th>Progress</th></tr></thead>
                    <tbody>
                    <c:forEach var="wo" items="${recentWorkOrders}" end="4">
                        <tr>
                            <td class="tabular-nums"><c:out value="${wo.workOrderCode}"/></td>
                            <td><c:out value="${wo.projectName}"/></td>
                            <td><c:out value="${wo.clientName}"/></td>
                            <td><c:out value="${wo.assignedMember}"/></td>
                            <td><c:out value="${wo.workStatus}"/></td>
                            <td class="tabular-nums">${wo.progressPercentage}%</td>
                        </tr>
                    </c:forEach>
                    </tbody>
                </table>
            </div>
        </div>
    </main>
</div>
</body>
</html>
