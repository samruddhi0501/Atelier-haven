<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fmt" uri="http://java.sun.com/jsp/jstl/fmt" %>
<c:set var="activePage" value="products" scope="request" />
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Products — Interior Design Order Tracker</title>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/styles.css">
</head>
<body>
<div class="app-layout">
    <%@ include file="/client/_sidebar.jspf" %>
    <main class="main-content">
        <div class="page-header">
            <div>
                <h1 class="page-title">Architectural Furnishings &amp; Products</h1>
                <p class="page-subtitle">Select furniture, lighting, and material fixtures directly from studio inventory.</p>
            </div>
        </div>

        <c:if test="${not empty sessionScope.flashSuccess}">
            <div class="alert alert-success"><c:out value="${sessionScope.flashSuccess}"/></div>
            <c:remove var="flashSuccess" scope="session"/>
        </c:if>

        <div class="catalog-grid">
            <c:forEach var="p" items="${products}">
                <div class="catalog-card">
                    <img class="catalog-img" src="${pageContext.request.contextPath}${p.imageUrl}" alt="<c:out value='${p.name}'/>">
                    <div class="catalog-body">
                        <div style="font-size: 12px; color: var(--charcoal-muted);">
                            <c:out value="${p.categoryName}"/> · ${p.stockQuantity > 0 ? 'In Stock' : 'Out of Stock'} (${p.stockQuantity})
                        </div>
                        <h3 style="margin: 0; font-size: 22px;"><c:out value="${p.name}"/></h3>
                        <p style="margin: 0; font-size: 14px; color: var(--charcoal-muted); flex: 1;"><c:out value="${p.description}"/></p>
                        <div class="tabular-nums" style="font-size: 18px; font-weight: 600;">₹<fmt:formatNumber value="${p.price}" minFractionDigits="2"/></div>
                        <div style="display: flex; gap: 8px; padding-top: 8px; border-top: 1px solid var(--beige);">
                            <form method="post" action="${pageContext.request.contextPath}/client/wishlist">
                                <input type="hidden" name="action" value="add">
                                <input type="hidden" name="itemType" value="PRODUCT">
                                <input type="hidden" name="itemId" value="${p.productId}">
                                <input type="hidden" name="redirectTo" value="products">
                                <button type="submit" class="btn btn-outline btn-sm">Add to Wishlist</button>
                            </form>
                            <form method="post" action="${pageContext.request.contextPath}/client/cart">
                                <input type="hidden" name="action" value="add">
                                <input type="hidden" name="itemType" value="PRODUCT">
                                <input type="hidden" name="itemId" value="${p.productId}">
                                <input type="hidden" name="redirectTo" value="products">
                                <button type="submit" class="btn btn-gold btn-sm" ${p.stockQuantity <= 0 ? 'disabled' : ''}>Add to Cart</button>
                            </form>
                        </div>
                    </div>
                </div>
            </c:forEach>
        </div>
    </main>
</div>
</body>
</html>
