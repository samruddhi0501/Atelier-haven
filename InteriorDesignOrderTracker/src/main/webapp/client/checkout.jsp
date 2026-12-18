<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fmt" uri="http://java.sun.com/jsp/jstl/fmt" %>
<c:set var="activePage" value="cart" scope="request" />
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Checkout — Interior Design Order Tracker</title>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/styles.css">
</head>
<body>
<div class="app-layout">
    <%@ include file="/client/_sidebar.jspf" %>
    <main class="main-content">
        <div class="page-header">
            <div>
                <h1 class="page-title">Order Checkout</h1>
                <p class="page-subtitle">Confirm delivery address and select Cash on Delivery or Pay Later.</p>
            </div>
        </div>

        <c:if test="${not empty sessionScope.flashError}">
            <div class="alert alert-error"><c:out value="${sessionScope.flashError}"/></div>
            <c:remove var="flashError" scope="session"/>
        </c:if>

        <div class="form-grid">
            <div class="panel">
                <h2 style="margin: 0 0 16px;">Delivery &amp; Payment Details</h2>
                <form method="post" action="${pageContext.request.contextPath}/client/checkout">
                    <div class="form-group">
                        <label>Contact Phone</label>
                        <input type="text" name="contactPhone" value="<c:out value='${clientProfile.phone}'/>" required>
                    </div>
                    <div class="form-group">
                        <label>Delivery / Project Address</label>
                        <textarea name="deliveryAddress" rows="3" required><c:out value="${clientProfile.address}"/></textarea>
                    </div>
                    <div class="form-group">
                        <label>Payment Method</label>
                        <select name="paymentMethod" required>
                            <option value="Cash on Delivery">Cash on Delivery (Payment Pending)</option>
                            <option value="Pay Later">Pay Later / Studio Invoice (Payment Pending)</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Project / Delivery Notes (Optional)</label>
                        <textarea name="notes" rows="2" placeholder="Building access instructions, preferred schedule..."></textarea>
                    </div>
                    <button type="submit" class="btn btn-gold" style="width: 100%;">Place Order</button>
                </form>
            </div>

            <div class="panel">
                <h2 style="margin: 0 0 16px;">Order Summary</h2>
                <table>
                    <thead><tr><th>Item</th><th>Qty</th><th>Total</th></tr></thead>
                    <tbody>
                    <c:forEach var="item" items="${cartItems}">
                        <tr>
                            <td><c:out value="${item.itemName}"/></td>
                            <td class="tabular-nums">${item.quantity}</td>
                            <td class="tabular-nums">₹<fmt:formatNumber value="${item.lineTotal}" minFractionDigits="2"/></td>
                        </tr>
                    </c:forEach>
                    </tbody>
                </table>
                <div style="margin-top: 20px; padding-top: 14px; border-top: 1px solid var(--beige-border); display: flex; justify-content: space-between; align-items: center;">
                    <strong>Total Amount (Payment Pending)</strong>
                    <span class="tabular-nums" style="font-size: 24px; font-weight: 700;">₹<fmt:formatNumber value="${totalAmount}" minFractionDigits="2"/></span>
                </div>
            </div>
        </div>
    </main>
</div>
</body>
</html>
