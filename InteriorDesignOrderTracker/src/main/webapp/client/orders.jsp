<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fmt" uri="http://java.sun.com/jsp/jstl/fmt" %>
<c:set var="activePage" value="orders" scope="request" />
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Orders — Interior Design Order Tracker</title>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/styles.css">
</head>
<body>
<div class="app-layout">
    <%@ include file="/client/_sidebar.jspf" %>
    <main class="main-content">
        <div class="page-header">
            <div>
                <h1 class="page-title">My Orders</h1>
                <p class="page-subtitle">Track order fulfillment and payment status updates in real time.</p>
            </div>
        </div>

        <c:if test="${not empty sessionScope.flashSuccess}">
            <div class="alert alert-success"><c:out value="${sessionScope.flashSuccess}"/></div>
            <c:remove var="flashSuccess" scope="session"/>
        </c:if>

        <c:forEach var="o" items="${orders}">
            <div class="panel">
                <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; padding-bottom: 12px; border-bottom: 1px solid var(--beige);">
                    <div>
                        <strong class="tabular-nums" style="font-size: 18px;"><c:out value="${o.orderNumber}"/></strong>
                        <div class="tabular-nums" style="font-size: 13px; color: var(--charcoal-muted);">Placed on <fmt:formatDate value="${o.orderDate}" pattern="yyyy-MM-dd HH:mm"/></div>
                    </div>
                    <div style="text-align: right;">
                        <div class="status-text">Order: <c:out value="${o.orderStatus}"/> · Payment: <c:out value="${o.paymentStatus}"/></div>
                        <div class="tabular-nums" style="font-size: 20px; font-weight: 700;">₹<fmt:formatNumber value="${o.totalAmount}" minFractionDigits="2"/></div>
                    </div>
                </div>
                <table style="margin-top: 12px;">
                    <thead><tr><th>Item</th><th>Type</th><th>Qty</th><th>Unit Price</th><th>Subtotal</th></tr></thead>
                    <tbody>
                    <c:forEach var="it" items="${o.items}">
                        <tr>
                            <td><c:out value="${it.itemName}"/></td>
                            <td><c:out value="${it.itemType}"/></td>
                            <td class="tabular-nums">${it.quantity}</td>
                            <td class="tabular-nums">₹<fmt:formatNumber value="${it.unitPrice}" minFractionDigits="2"/></td>
                            <td class="tabular-nums">₹<fmt:formatNumber value="${it.lineTotal}" minFractionDigits="2"/></td>
                        </tr>
                    </c:forEach>
                    </tbody>
                </table>
                <div style="margin-top: 10px; font-size: 13px; color: var(--charcoal-muted);">
                    Delivery Address: <c:out value="${o.deliveryAddress}"/> · Method: <c:out value="${o.paymentMethod}"/>
                </div>
            </div>
        </c:forEach>

        <c:if test="${empty orders}">
            <div class="panel"><p style="margin: 0; color: var(--charcoal-muted);">You have no orders yet.</p></div>
        </c:if>
    </main>
</div>
</body>
</html>
