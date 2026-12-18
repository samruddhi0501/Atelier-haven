<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fmt" uri="http://java.sun.com/jsp/jstl/fmt" %>
<c:set var="activePage" value="wishlist" scope="request" />
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Wishlist — Interior Design Order Tracker</title>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/styles.css">
</head>
<body>
<div class="app-layout">
    <%@ include file="/client/_sidebar.jspf" %>
    <main class="main-content">
        <div class="page-header">
            <div>
                <h1 class="page-title">Saved Wishlist</h1>
                <p class="page-subtitle">Your saved designs and furnishings persist in MySQL across sessions.</p>
            </div>
        </div>

        <c:if test="${not empty sessionScope.flashSuccess}">
            <div class="alert alert-success"><c:out value="${sessionScope.flashSuccess}"/></div>
            <c:remove var="flashSuccess" scope="session"/>
        </c:if>

        <c:choose>
            <c:when test="${not empty wishlistItems}">
                <div class="catalog-grid">
                    <c:forEach var="w" items="${wishlistItems}">
                        <div class="catalog-card">
                            <img class="catalog-img" src="${pageContext.request.contextPath}${w.imageUrl}" alt="<c:out value='${w.itemName}'/>">
                            <div class="catalog-body">
                                <div style="font-size: 12px; color: var(--charcoal-muted);"><c:out value="${w.itemType}"/> · <c:out value="${w.categoryName}"/></div>
                                <h3 style="margin: 0; font-size: 22px;"><c:out value="${w.itemName}"/></h3>
                                <div class="tabular-nums" style="font-size: 18px; font-weight: 600;">₹<fmt:formatNumber value="${w.unitPrice}" minFractionDigits="2"/></div>
                                <div style="display: flex; gap: 8px; padding-top: 8px; border-top: 1px solid var(--beige);">
                                    <form method="post" action="${pageContext.request.contextPath}/client/wishlist">
                                        <input type="hidden" name="action" value="moveToCart">
                                        <input type="hidden" name="wishlistItemId" value="${w.wishlistItemId}">
                                        <button type="submit" class="btn btn-gold btn-sm">Move to Cart</button>
                                    </form>
                                    <form method="post" action="${pageContext.request.contextPath}/client/wishlist">
                                        <input type="hidden" name="action" value="remove">
                                        <input type="hidden" name="wishlistItemId" value="${w.wishlistItemId}">
                                        <button type="submit" class="btn btn-danger btn-sm">Remove</button>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </c:forEach>
                </div>
            </c:when>
            <c:otherwise>
                <div class="panel"><p style="margin: 0; color: var(--charcoal-muted);">Your wishlist is empty.</p></div>
            </c:otherwise>
        </c:choose>
    </main>
</div>
</body>
</html>
