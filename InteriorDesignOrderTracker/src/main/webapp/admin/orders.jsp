<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fmt" uri="http://java.sun.com/jsp/jstl/fmt" %>
<c:set var="activePage" value="orders" scope="request" />
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Orders — Admin Portal</title>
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
                <h1 class="page-title">Customer Orders</h1>
                <p class="page-subtitle">Manage order fulfillment and synchronize status updates with clients.</p>
            </div>
        </div>

        <c:if test="${not empty sessionScope.flashSuccess}">
            <div class="alert alert-success"><c:out value="${sessionScope.flashSuccess}"/></div>
            <c:remove var="flashSuccess" scope="session"/>
        </c:if>

        <div class="panel">
            <form method="get" action="${pageContext.request.contextPath}/admin/orders" style="display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 18px;">
                <input type="text" name="q" value="<c:out value='${searchQuery}'/>" placeholder="Search order # or client..." style="max-width: 300px;">
                <select name="status" style="max-width: 200px;">
                    <option value="ALL">All Statuses</option>
                    <c:forEach var="st" items="${['Pending','Confirmed','Processing','Shipped','Delivered','Cancelled']}">
                        <option value="${st}" ${selectedStatus == st ? 'selected' : ''}>${st}</option>
                    </c:forEach>
                </select>
                <button type="submit" class="btn btn-outline">Filter</button>
            </form>

            <div class="table-wrap">
                <table>
                    <thead>
                    <tr>
                        <th>Order #</th><th>Client</th><th>Items</th><th>Total</th><th>Order &amp; Payment Status</th><th>Action</th>
                    </tr>
                    </thead>
                    <tbody>
                    <c:forEach var="o" items="${orders}">
                        <tr>
                            <td>
                                <strong class="tabular-nums"><c:out value="${o.orderNumber}"/></strong><br>
                                <span class="tabular-nums" style="font-size: 12px; color: var(--charcoal-muted);"><fmt:formatDate value="${o.orderDate}" pattern="yyyy-MM-dd HH:mm"/></span>
                            </td>
                            <td>
                                <strong><c:out value="${o.clientName}"/></strong> (ID #${o.clientId})<br>
                                <span style="font-size: 12px; color: var(--charcoal-muted);"><c:out value="${o.contactPhone}"/> · <c:out value="${o.deliveryAddress}"/></span>
                            </td>
                            <td>
                                <c:forEach var="it" items="${o.items}">
                                    <div style="font-size: 13px;">
                                        ${it.quantity} × <c:out value="${it.itemName}"/> (<span class="tabular-nums">₹<fmt:formatNumber value="${it.lineTotal}" minFractionDigits="2"/></span>)
                                    </div>
                                </c:forEach>
                            </td>
                            <td class="tabular-nums"><strong>₹<fmt:formatNumber value="${o.totalAmount}" minFractionDigits="2"/></strong></td>
                            <td>
                                <form method="post" action="${pageContext.request.contextPath}/admin/orders" style="display: flex; flex-direction: column; gap: 6px;">
                                    <input type="hidden" name="action" value="updateStatus">
                                    <input type="hidden" name="orderId" value="${o.orderId}">
                                    <select name="orderStatus">
                                        <c:forEach var="st" items="${['Pending','Confirmed','Processing','Shipped','Delivered','Cancelled']}">
                                            <option value="${st}" ${o.orderStatus == st ? 'selected' : ''}>${st}</option>
                                        </c:forEach>
                                    </select>
                                    <select name="paymentStatus">
                                        <c:forEach var="ps" items="${['Pending','Paid','Refunded']}">
                                            <option value="${ps}" ${o.paymentStatus == ps ? 'selected' : ''}>Payment: ${ps}</option>
                                        </c:forEach>
                                    </select>
                                    <button type="submit" class="btn btn-primary btn-sm">Save Status</button>
                                </form>
                            </td>
                            <td>
                                <c:if test="${o.orderStatus != 'Cancelled'}">
                                    <form method="post" action="${pageContext.request.contextPath}/admin/orders" onsubmit="return confirmAction('Cancel this order?');">
                                        <input type="hidden" name="action" value="cancel">
                                        <input type="hidden" name="orderId" value="${o.orderId}">
                                        <button type="submit" class="btn btn-danger btn-sm">Cancel Order</button>
                                    </form>
                                </c:if>
                            </td>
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
