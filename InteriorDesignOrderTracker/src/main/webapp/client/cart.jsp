<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fmt" uri="http://java.sun.com/jsp/jstl/fmt" %>
<c:set var="activePage" value="cart" scope="request" />
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Shopping Cart — Interior Design Order Tracker</title>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/styles.css">
</head>
<body>
<div class="app-layout">
    <%@ include file="/client/_sidebar.jspf" %>
    <main class="main-content">
        <div class="page-header">
            <div>
                <h1 class="page-title">Shopping Cart</h1>
                <p class="page-subtitle">Saved in MySQL under your account across sessions.</p>
            </div>
        </div>

        <c:if test="${not empty sessionScope.flashSuccess}">
            <div class="alert alert-success"><c:out value="${sessionScope.flashSuccess}"/></div>
            <c:remove var="flashSuccess" scope="session"/>
        </c:if>
        <c:if test="${not empty sessionScope.flashError}">
            <div class="alert alert-error"><c:out value="${sessionScope.flashError}"/></div>
            <c:remove var="flashError" scope="session"/>
        </c:if>

        <c:choose>
            <c:when test="${not empty cartItems}">
                <div class="panel">
                    <table>
                        <thead><tr><th>Item</th><th>Type</th><th>Unit Price</th><th>Quantity</th><th>Line Total</th><th>Remove</th></tr></thead>
                        <tbody>
                        <c:forEach var="item" items="${cartItems}">
                            <tr>
                                <td>
                                    <div style="display: flex; align-items: center; gap: 12px;">
                                        <img src="${pageContext.request.contextPath}${item.imageUrl}" alt="<c:out value='${item.itemName}'/>" style="width: 64px; height: 48px; object-fit: cover; border-radius: 6px;">
                                        <div>
                                            <strong><c:out value="${item.itemName}"/></strong><br>
                                            <span style="font-size: 12px; color: var(--charcoal-muted);"><c:out value="${item.categoryName}"/></span>
                                        </div>
                                    </div>
                                </td>
                                <td><c:out value="${item.itemType}"/></td>
                                <td class="tabular-nums">₹<fmt:formatNumber value="${item.unitPrice}" minFractionDigits="2"/></td>
                                <td>
                                    <div style="display: flex; align-items: center; gap: 6px;">
                                        <form method="post" action="${pageContext.request.contextPath}/client/cart">
                                            <input type="hidden" name="action" value="updateQty">
                                            <input type="hidden" name="cartItemId" value="${item.cartItemId}">
                                            <input type="hidden" name="quantity" value="${item.quantity - 1}">
                                            <button type="submit" class="btn btn-outline btn-sm">-</button>
                                        </form>
                                        <span class="tabular-nums" style="min-width: 24px; text-align: center;">${item.quantity}</span>
                                        <form method="post" action="${pageContext.request.contextPath}/client/cart">
                                            <input type="hidden" name="action" value="updateQty">
                                            <input type="hidden" name="cartItemId" value="${item.cartItemId}">
                                            <input type="hidden" name="quantity" value="${item.quantity + 1}">
                                            <button type="submit" class="btn btn-outline btn-sm">+</button>
                                        </form>
                                    </div>
                                </td>
                                <td class="tabular-nums"><strong>₹<fmt:formatNumber value="${item.lineTotal}" minFractionDigits="2"/></strong></td>
                                <td>
                                    <form method="post" action="${pageContext.request.contextPath}/client/cart">
                                        <input type="hidden" name="action" value="remove">
                                        <input type="hidden" name="cartItemId" value="${item.cartItemId}">
                                        <button type="submit" class="btn btn-danger btn-sm">Remove</button>
                                    </form>
                                </td>
                            </tr>
                        </c:forEach>
                        </tbody>
                    </table>
                    <div style="display: flex; justify-content: flex-end; align-items: center; gap: 24px; margin-top: 24px; padding-top: 20px; border-top: 1px solid var(--beige-border);">
                        <div>
                            <div style="font-size: 13px; color: var(--charcoal-muted);">Subtotal &amp; Total Amount</div>
                            <div class="tabular-nums" style="font-size: 28px; font-weight: 700;">₹<fmt:formatNumber value="${subtotal}" minFractionDigits="2"/></div>
                        </div>
                        <a href="${pageContext.request.contextPath}/client/checkout" class="btn btn-gold">Proceed to Checkout</a>
                    </div>
                </div>
            </c:when>
            <c:otherwise>
                <div class="panel">
                    <p style="margin: 0 0 14px; color: var(--charcoal-muted);">Your shopping cart is currently empty.</p>
                    <a href="${pageContext.request.contextPath}/client/designs" class="btn btn-gold">Explore Interior Designs</a>
                </div>
            </c:otherwise>
        </c:choose>
    </main>
</div>
</body>
</html>
