<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fmt" uri="http://java.sun.com/jsp/jstl/fmt" %>
<c:set var="activePage" value="clients" scope="request" />
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Clients — Admin Portal</title>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/styles.css">
    <script src="${pageContext.request.contextPath}/assets/js/app.js"></script>
</head>
<body>
<div class="app-layout">
    <%@ include file="/admin/_sidebar.jspf" %>
    <main class="main-content">
        <div class="page-header">
            <div>
                <h1 class="page-title">Client Management</h1>
                <p class="page-subtitle">All self-registered and studio-added clients with order history.</p>
            </div>
            <button type="button" class="btn btn-gold" onclick="toggleSection('addClientPanel')">Add New Client</button>
        </div>

        <c:if test="${not empty sessionScope.flashSuccess}">
            <div class="alert alert-success"><c:out value="${sessionScope.flashSuccess}"/></div>
            <c:remove var="flashSuccess" scope="session"/>
        </c:if>
        <c:if test="${not empty sessionScope.flashError}">
            <div class="alert alert-error"><c:out value="${sessionScope.flashError}"/></div>
            <c:remove var="flashError" scope="session"/>
        </c:if>

        <div id="addClientPanel" class="panel" style="display: none;">
            <h2 style="margin: 0 0 16px;">Register Client Account</h2>
            <form method="post" action="${pageContext.request.contextPath}/admin/clients">
                <input type="hidden" name="action" value="create">
                <div class="form-grid">
                    <div class="form-group"><label>Full Name</label><input type="text" name="fullName" required></div>
                    <div class="form-group"><label>Email</label><input type="email" name="email" required></div>
                    <div class="form-group"><label>Phone</label><input type="text" name="phone" required></div>
                    <div class="form-group"><label>Temporary Password</label><input type="password" name="password" minlength="6" required></div>
                </div>
                <div class="form-group"><label>Address</label><textarea name="address" rows="2" required></textarea></div>
                <button type="submit" class="btn btn-primary">Save Client</button>
            </form>
        </div>

        <div class="panel">
            <form method="get" action="${pageContext.request.contextPath}/admin/clients" style="display: flex; gap: 12px; margin-bottom: 18px;">
                <input type="text" name="q" value="<c:out value='${searchQuery}'/>" placeholder="Search by name, email, or phone...">
                <button type="submit" class="btn btn-outline">Search</button>
                <a href="${pageContext.request.contextPath}/admin/clients" class="btn btn-outline">Reset</a>
            </form>

            <div class="table-wrap">
                <table>
                    <thead>
                    <tr>
                        <th>ID</th><th>Client</th><th>Contact</th><th>Address</th><th>Orders</th><th>Spent</th><th>Registered</th><th>Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    <c:forEach var="c" items="${clients}">
                        <tr>
                            <td class="tabular-nums">#${c.clientId}</td>
                            <td>
                                <strong><c:out value="${c.fullName}"/></strong><br>
                                <span style="font-size: 12px; color: var(--charcoal-muted);"><c:out value="${c.status}"/></span>
                            </td>
                            <td>
                                <c:out value="${c.email}"/><br>
                                <span class="tabular-nums" style="font-size: 12px; color: var(--charcoal-muted);"><c:out value="${c.phone}"/></span>
                            </td>
                            <td style="max-width: 240px;"><c:out value="${c.address}"/></td>
                            <td class="tabular-nums">${c.orderCount}</td>
                            <td class="tabular-nums">₹<fmt:formatNumber value="${c.totalSpent}" minFractionDigits="2"/></td>
                            <td class="tabular-nums"><fmt:formatDate value="${c.createdAt}" pattern="yyyy-MM-dd"/></td>
                            <td>
                                <div style="display: flex; flex-direction: column; gap: 6px;">
                                    <a class="btn btn-outline btn-sm" href="${pageContext.request.contextPath}/admin/clients?viewId=${c.clientId}">View Details</a>
                                    <button type="button" class="btn btn-outline btn-sm" onclick="toggleSection('editClient${c.clientId}')">Edit</button>
                                    <form method="post" action="${pageContext.request.contextPath}/admin/clients" onsubmit="return confirmAction('Delete this client?');">
                                        <input type="hidden" name="action" value="delete">
                                        <input type="hidden" name="clientId" value="${c.clientId}">
                                        <button type="submit" class="btn btn-danger btn-sm" style="width: 100%;">Delete</button>
                                    </form>
                                </div>
                            </td>
                        </tr>
                        <tr id="editClient${c.clientId}" style="display: none;">
                            <td colspan="8" style="background: var(--ivory);">
                                <form method="post" action="${pageContext.request.contextPath}/admin/clients">
                                    <input type="hidden" name="action" value="update">
                                    <input type="hidden" name="clientId" value="${c.clientId}">
                                    <div class="form-grid">
                                        <div class="form-group"><label>Full Name</label><input type="text" name="fullName" value="<c:out value='${c.fullName}'/>" required></div>
                                        <div class="form-group"><label>Email</label><input type="email" name="email" value="<c:out value='${c.email}'/>" required></div>
                                        <div class="form-group"><label>Phone</label><input type="text" name="phone" value="<c:out value='${c.phone}'/>" required></div>
                                        <div class="form-group">
                                            <label>Status</label>
                                            <select name="status">
                                                <option value="Active" ${c.status == 'Active' ? 'selected' : ''}>Active</option>
                                                <option value="Inactive" ${c.status == 'Inactive' ? 'selected' : ''}>Inactive</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="form-group"><label>Address</label><textarea name="address" rows="2" required><c:out value="${c.address}"/></textarea></div>
                                    <button type="submit" class="btn btn-primary btn-sm">Save Changes</button>
                                </form>
                            </td>
                        </tr>
                    </c:forEach>
                    </tbody>
                </table>
            </div>
        </div>

        <c:if test="${not empty selectedClient}">
            <div class="panel">
                <h2 style="margin: 0 0 12px;">Client Dossier: <c:out value="${selectedClient.fullName}"/></h2>
                <p style="font-size: 14px; color: var(--charcoal-muted); margin-bottom: 16px;">
                    Email: <c:out value="${selectedClient.email}"/> · Phone: <c:out value="${selectedClient.phone}"/> · Address: <c:out value="${selectedClient.address}"/>
                </p>
                <h3 style="margin: 0 0 10px;">Order History</h3>
                <table>
                    <thead><tr><th>Order #</th><th>Date</th><th>Total</th><th>Order Status</th><th>Payment</th></tr></thead>
                    <tbody>
                    <c:forEach var="ord" items="${clientOrders}">
                        <tr>
                            <td class="tabular-nums"><c:out value="${ord.orderNumber}"/></td>
                            <td class="tabular-nums"><fmt:formatDate value="${ord.orderDate}" pattern="yyyy-MM-dd"/></td>
                            <td class="tabular-nums">₹<fmt:formatNumber value="${ord.totalAmount}" minFractionDigits="2"/></td>
                            <td><c:out value="${ord.orderStatus}"/></td>
                            <td><c:out value="${ord.paymentStatus}"/></td>
                        </tr>
                    </c:forEach>
                    <c:if test="${empty clientOrders}">
                        <tr><td colspan="5">No orders placed by this client yet.</td></tr>
                    </c:if>
                    </tbody>
                </table>
            </div>
        </c:if>
    </main>
</div>
</body>
</html>
