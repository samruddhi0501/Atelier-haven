<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fmt" uri="http://java.sun.com/jsp/jstl/fmt" %>
<c:set var="activePage" value="designs" scope="request" />
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Explore Designs — Interior Design Order Tracker</title>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/styles.css">
</head>
<body>
<div class="app-layout">
    <%@ include file="/client/_sidebar.jspf" %>
    <main class="main-content">
        <div class="page-header">
            <div>
                <h1 class="page-title">Explore Interior Designs</h1>
                <p class="page-subtitle">Curated architectural room packages synchronized live from studio catalog.</p>
            </div>
        </div>

        <c:if test="${not empty sessionScope.flashSuccess}">
            <div class="alert alert-success"><c:out value="${sessionScope.flashSuccess}"/></div>
            <c:remove var="flashSuccess" scope="session"/>
        </c:if>

        <div class="panel">
            <form method="get" action="${pageContext.request.contextPath}/client/designs" style="display: flex; flex-wrap: wrap; gap: 12px;">
                <input type="text" name="q" value="<c:out value='${searchQuery}'/>" placeholder="Search designs..." style="max-width: 280px;">
                <select name="categoryId" style="max-width: 220px;">
                    <option value="0">All Categories</option>
                    <c:forEach var="cat" items="${categories}">
                        <option value="${cat.categoryId}" ${selectedCategoryId == cat.categoryId ? 'selected' : ''}><c:out value="${cat.name}"/></option>
                    </c:forEach>
                </select>
                <button type="submit" class="btn btn-outline">Filter</button>
            </form>
        </div>

        <c:if test="${not empty selectedDesign}">
            <div class="panel" style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; align-items: center;">
                <img class="catalog-img" src="${pageContext.request.contextPath}${selectedDesign.imageUrl}" alt="<c:out value='${selectedDesign.name}'/>" style="border-radius: 8px;">
                <div>
                    <div style="font-size: 13px; color: var(--charcoal-muted);"><c:out value="${selectedDesign.categoryName}"/></div>
                    <h2 style="font-size: 32px; margin: 6px 0;"><c:out value="${selectedDesign.name}"/></h2>
                    <p style="color: var(--charcoal-muted);"><c:out value="${selectedDesign.description}"/></p>
                    <div class="tabular-nums" style="font-size: 24px; font-weight: 600; margin: 16px 0;">₹<fmt:formatNumber value="${selectedDesign.price}" minFractionDigits="2"/></div>
                    <div style="display: flex; gap: 10px;">
                        <form method="post" action="${pageContext.request.contextPath}/client/cart">
                            <input type="hidden" name="action" value="add">
                            <input type="hidden" name="itemType" value="DESIGN">
                            <input type="hidden" name="itemId" value="${selectedDesign.designId}">
                            <input type="hidden" name="redirectTo" value="designs">
                            <button type="submit" class="btn btn-gold">Add to Cart</button>
                        </form>
                        <form method="post" action="${pageContext.request.contextPath}/client/wishlist">
                            <input type="hidden" name="action" value="add">
                            <input type="hidden" name="itemType" value="DESIGN">
                            <input type="hidden" name="itemId" value="${selectedDesign.designId}">
                            <input type="hidden" name="redirectTo" value="designs">
                            <button type="submit" class="btn btn-outline">Add to Wishlist</button>
                        </form>
                    </div>
                </div>
            </div>
        </c:if>

        <div class="catalog-grid">
            <c:forEach var="d" items="${designs}">
                <div class="catalog-card">
                    <img class="catalog-img" src="${pageContext.request.contextPath}${d.imageUrl}" alt="<c:out value='${d.name}'/>">
                    <div class="catalog-body">
                        <div style="font-size: 12px; color: var(--charcoal-muted);"><c:out value="${d.categoryName}"/></div>
                        <h3 style="margin: 0; font-size: 22px;"><c:out value="${d.name}"/></h3>
                        <p style="margin: 0; font-size: 14px; color: var(--charcoal-muted); flex: 1;"><c:out value="${d.description}"/></p>
                        <div class="tabular-nums" style="font-size: 18px; font-weight: 600;">₹<fmt:formatNumber value="${d.price}" minFractionDigits="2"/></div>
                        <div style="display: flex; flex-wrap: wrap; gap: 8px; padding-top: 8px; border-top: 1px solid var(--beige);">
                            <a href="${pageContext.request.contextPath}/client/designs?detailId=${d.designId}" class="btn btn-outline btn-sm">View Details</a>
                            <form method="post" action="${pageContext.request.contextPath}/client/wishlist">
                                <input type="hidden" name="action" value="add">
                                <input type="hidden" name="itemType" value="DESIGN">
                                <input type="hidden" name="itemId" value="${d.designId}">
                                <input type="hidden" name="redirectTo" value="designs">
                                <button type="submit" class="btn btn-outline btn-sm">Wishlist</button>
                            </form>
                            <form method="post" action="${pageContext.request.contextPath}/client/cart">
                                <input type="hidden" name="action" value="add">
                                <input type="hidden" name="itemType" value="DESIGN">
                                <input type="hidden" name="itemId" value="${d.designId}">
                                <input type="hidden" name="redirectTo" value="designs">
                                <button type="submit" class="btn btn-gold btn-sm">Add to Cart</button>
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
