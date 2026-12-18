<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fmt" uri="http://java.sun.com/jsp/jstl/fmt" %>
<c:set var="activePage" value="home" scope="request" />
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Client Home — Interior Design Order Tracker</title>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/styles.css">
</head>
<body>
<div class="app-layout">
    <%@ include file="/client/_sidebar.jspf" %>
    <main class="main-content">
        <div class="page-header">
            <div>
                <h1 class="page-title">Welcome, <c:out value="${sessionScope.clientName}"/></h1>
                <p class="page-subtitle">Explore curated architectural room concepts and bespoke furnishings.</p>
            </div>
            <a href="${pageContext.request.contextPath}/client/designs" class="btn btn-gold">Explore All Designs</a>
        </div>

        <div class="panel">
            <h2 style="margin: 0 0 14px; font-size: 24px;">Popular Categories</h2>
            <div style="display: flex; flex-wrap: wrap; gap: 10px;">
                <c:forEach var="cat" items="${categories}">
                    <a href="${pageContext.request.contextPath}/client/designs?categoryId=${cat.categoryId}" class="btn btn-outline btn-sm">
                        <c:out value="${cat.name}"/>
                    </a>
                </c:forEach>
            </div>
        </div>

        <h2 style="margin: 0 0 16px; font-size: 28px;">Featured &amp; Recently Added Designs</h2>
        <div class="catalog-grid" style="margin-bottom: 32px;">
            <c:forEach var="d" items="${featuredDesigns}" end="2">
                <div class="catalog-card">
                    <img class="catalog-img" src="${pageContext.request.contextPath}${d.imageUrl}" alt="<c:out value='${d.name}'/>">
                    <div class="catalog-body">
                        <div style="font-size: 12px; color: var(--charcoal-muted);"><c:out value="${d.categoryName}"/></div>
                        <h3 style="margin: 0; font-size: 22px;"><c:out value="${d.name}"/></h3>
                        <p style="margin: 0; font-size: 14px; color: var(--charcoal-muted); flex: 1;"><c:out value="${d.description}"/></p>
                        <div style="display: flex; align-items: center; justify-content: space-between; padding-top: 10px; border-top: 1px solid var(--beige);">
                            <span class="tabular-nums" style="font-weight: 600;">₹<fmt:formatNumber value="${d.price}" minFractionDigits="2"/></span>
                            <a href="${pageContext.request.contextPath}/client/designs?detailId=${d.designId}" class="btn btn-outline btn-sm">View Details</a>
                        </div>
                    </div>
                </div>
            </c:forEach>
        </div>

        <div class="panel">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                <h2 style="margin: 0; font-size: 24px;">Current Order Status</h2>
                <a href="${pageContext.request.contextPath}/client/orders" class="btn btn-outline btn-sm">All My Orders</a>
            </div>
            <c:choose>
                <c:when test="${not empty myOrders}">
                    <table>
                        <thead><tr><th>Order #</th><th>Date</th><th>Total</th><th>Order Status</th><th>Payment</th></tr></thead>
                        <tbody>
                        <c:forEach var="o" items="${myOrders}" end="2">
                            <tr>
                                <td class="tabular-nums"><c:out value="${o.orderNumber}"/></td>
                                <td class="tabular-nums"><fmt:formatDate value="${o.orderDate}" pattern="yyyy-MM-dd"/></td>
                                <td class="tabular-nums">₹<fmt:formatNumber value="${o.totalAmount}" minFractionDigits="2"/></td>
                                <td class="status-text"><c:out value="${o.orderStatus}"/></td>
                                <td><c:out value="${o.paymentStatus}"/></td>
                            </tr>
                        </c:forEach>
                        </tbody>
                    </table>
                </c:when>
                <c:otherwise>
                    <p style="color: var(--charcoal-muted); margin: 0;">You have not placed any orders yet.</p>
                </c:otherwise>
            </c:choose>
        </div>
    </main>
</div>
</body>
</html>
