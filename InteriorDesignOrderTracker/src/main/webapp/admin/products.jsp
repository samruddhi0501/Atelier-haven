<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fmt" uri="http://java.sun.com/jsp/jstl/fmt" %>
<c:set var="activePage" value="products" scope="request" />
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Products — Admin Portal</title>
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
                <h1 class="page-title">Product Catalog &amp; Inventory</h1>
                <p class="page-subtitle">Manage furniture, lighting, and material SKUs available to clients.</p>
            </div>
            <button type="button" class="btn btn-gold" onclick="toggleSection('addProductPanel')">Add New Product</button>
        </div>

        <c:if test="${not empty sessionScope.flashSuccess}">
            <div class="alert alert-success"><c:out value="${sessionScope.flashSuccess}"/></div>
            <c:remove var="flashSuccess" scope="session"/>
        </c:if>
        <c:if test="${not empty sessionScope.flashError}">
            <div class="alert alert-error"><c:out value="${sessionScope.flashError}"/></div>
            <c:remove var="flashError" scope="session"/>
        </c:if>

        <div id="addProductPanel" class="panel" style="display: none;">
            <h2 style="margin: 0 0 14px;">Add Product</h2>
            <form method="post" action="${pageContext.request.contextPath}/admin/products" enctype="multipart/form-data">
                <input type="hidden" name="action" value="create">
                <div class="form-grid">
                    <div class="form-group"><label>Product Name</label><input type="text" name="name" required></div>
                    <div class="form-group">
                        <label>Category</label>
                        <select name="categoryId" required>
                            <c:forEach var="cat" items="${categories}">
                                <option value="${cat.categoryId}"><c:out value="${cat.name}"/></option>
                            </c:forEach>
                        </select>
                    </div>
                    <div class="form-group"><label>Price (₹)</label><input type="number" step="0.01" min="0" name="price" required></div>
                    <div class="form-group"><label>Stock Quantity</label><input type="number" min="0" name="stockQuantity" value="10" required></div>
                    <div class="form-group"><label>Product Image</label><input type="file" name="imageFile" accept=".jpg,.jpeg,.png,.webp"></div>
                </div>
                <div class="form-group"><label>Description</label><textarea name="description" rows="3" required></textarea></div>
                <label style="display: flex; align-items: center; gap: 8px; margin-bottom: 14px;">
                    <input type="checkbox" name="available" value="1" checked style="width: auto;"> Active in Storefront
                </label>
                <button type="submit" class="btn btn-primary">Save Product</button>
            </form>
        </div>

        <div class="panel">
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Image</th><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
                    <tbody>
                    <c:forEach var="p" items="${products}">
                        <tr>
                            <td><img src="${pageContext.request.contextPath}${p.imageUrl}" alt="<c:out value='${p.name}'/>" style="width: 72px; height: 54px; object-fit: cover; border-radius: 6px;"></td>
                            <td><strong><c:out value="${p.name}"/></strong><br><span style="font-size: 13px; color: var(--charcoal-muted);"><c:out value="${p.description}"/></span></td>
                            <td><c:out value="${p.categoryName}"/></td>
                            <td class="tabular-nums">₹<fmt:formatNumber value="${p.price}" minFractionDigits="2"/></td>
                            <td class="tabular-nums">${p.stockQuantity}</td>
                            <td>${p.available ? 'Active' : 'Disabled'}</td>
                            <td>
                                <div style="display: flex; gap: 8px;">
                                    <button type="button" class="btn btn-outline btn-sm" onclick="toggleSection('editProd${p.productId}')">Edit</button>
                                    <form method="post" action="${pageContext.request.contextPath}/admin/products" onsubmit="return confirmAction('Delete this product?');">
                                        <input type="hidden" name="action" value="delete">
                                        <input type="hidden" name="productId" value="${p.productId}">
                                        <button type="submit" class="btn btn-danger btn-sm">Delete</button>
                                    </form>
                                </div>
                            </td>
                        </tr>
                        <tr id="editProd${p.productId}" style="display: none;">
                            <td colspan="7" style="background: var(--ivory);">
                                <form method="post" action="${pageContext.request.contextPath}/admin/products" enctype="multipart/form-data">
                                    <input type="hidden" name="action" value="update">
                                    <input type="hidden" name="productId" value="${p.productId}">
                                    <input type="hidden" name="existingImageUrl" value="<c:out value='${p.imageUrl}'/>">
                                    <div class="form-grid">
                                        <div class="form-group"><label>Name</label><input type="text" name="name" value="<c:out value='${p.name}'/>" required></div>
                                        <div class="form-group">
                                            <label>Category</label>
                                            <select name="categoryId">
                                                <c:forEach var="cat" items="${categories}">
                                                    <option value="${cat.categoryId}" ${cat.categoryId == p.categoryId ? 'selected' : ''}><c:out value="${cat.name}"/></option>
                                                </c:forEach>
                                            </select>
                                        </div>
                                        <div class="form-group"><label>Price (₹)</label><input type="number" step="0.01" min="0" name="price" value="${p.price}" required></div>
                                        <div class="form-group"><label>Stock</label><input type="number" min="0" name="stockQuantity" value="${p.stockQuantity}" required></div>
                                        <div class="form-group"><label>Replace Image (optional)</label><input type="file" name="imageFile" accept=".jpg,.jpeg,.png,.webp"></div>
                                    </div>
                                    <div class="form-group"><label>Description</label><textarea name="description" rows="2" required><c:out value="${p.description}"/></textarea></div>
                                    <label style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
                                        <input type="checkbox" name="available" value="1" ${p.available ? 'checked' : ''} style="width: auto;"> Active
                                    </label>
                                    <button type="submit" class="btn btn-primary btn-sm">Update Product</button>
                                </form>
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
