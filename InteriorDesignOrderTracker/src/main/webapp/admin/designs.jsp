<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fmt" uri="http://java.sun.com/jsp/jstl/fmt" %>
<c:set var="activePage" value="designs" scope="request" />
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Designs — Admin Portal</title>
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
                <h1 class="page-title">Interior Designs</h1>
                <p class="page-subtitle">Changes made here automatically reflect in the Client Explore Designs catalog.</p>
            </div>
            <button type="button" class="btn btn-gold" onclick="toggleSection('addDesignPanel')">Add New Design</button>
        </div>

        <c:if test="${not empty sessionScope.flashSuccess}">
            <div class="alert alert-success"><c:out value="${sessionScope.flashSuccess}"/></div>
            <c:remove var="flashSuccess" scope="session"/>
        </c:if>
        <c:if test="${not empty sessionScope.flashError}">
            <div class="alert alert-error"><c:out value="${sessionScope.flashError}"/></div>
            <c:remove var="flashError" scope="session"/>
        </c:if>

        <div id="addDesignPanel" class="panel" style="display: none;">
            <h2 style="margin: 0 0 14px;">Publish Interior Design</h2>
            <form method="post" action="${pageContext.request.contextPath}/admin/designs" enctype="multipart/form-data">
                <input type="hidden" name="action" value="create">
                <div class="form-grid">
                    <div class="form-group"><label>Design Name</label><input type="text" name="name" required></div>
                    <div class="form-group">
                        <label>Category</label>
                        <select name="categoryId" required>
                            <c:forEach var="cat" items="${categories}">
                                <option value="${cat.categoryId}"><c:out value="${cat.name}"/></option>
                            </c:forEach>
                        </select>
                    </div>
                    <div class="form-group"><label>Price (₹)</label><input type="number" step="0.01" min="0" name="price" required></div>
                    <div class="form-group"><label>Upload Design Image (JPG/PNG/WEBP)</label><input type="file" name="imageFile" accept=".jpg,.jpeg,.png,.webp"></div>
                </div>
                <div class="form-group"><label>Description</label><textarea name="description" rows="3" required></textarea></div>
                <label style="display: flex; align-items: center; gap: 8px; margin-bottom: 14px;">
                    <input type="checkbox" name="available" value="1" checked style="width: auto;"> Available for Client Purchase
                </label>
                <button type="submit" class="btn btn-primary">Save Design</button>
            </form>
        </div>

        <div class="panel">
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Image</th><th>Design</th><th>Category</th><th>Price</th><th>Availability</th><th>Date Added</th><th>Actions</th></tr></thead>
                    <tbody>
                    <c:forEach var="d" items="${designs}">
                        <tr>
                            <td><img src="${pageContext.request.contextPath}${d.imageUrl}" alt="<c:out value='${d.name}'/>" style="width: 72px; height: 54px; object-fit: cover; border-radius: 6px;"></td>
                            <td>
                                <strong><c:out value="${d.name}"/></strong><br>
                                <span style="font-size: 13px; color: var(--charcoal-muted);"><c:out value="${d.description}"/></span>
                            </td>
                            <td><c:out value="${d.categoryName}"/></td>
                            <td class="tabular-nums">₹<fmt:formatNumber value="${d.price}" minFractionDigits="2"/></td>
                            <td>${d.available ? 'Available' : 'Unavailable'}</td>
                            <td class="tabular-nums"><fmt:formatDate value="${d.createdAt}" pattern="yyyy-MM-dd"/></td>
                            <td>
                                <div style="display: flex; gap: 8px;">
                                    <button type="button" class="btn btn-outline btn-sm" onclick="toggleSection('editDesign${d.designId}')">Edit</button>
                                    <form method="post" action="${pageContext.request.contextPath}/admin/designs" onsubmit="return confirmAction('Delete this design?');">
                                        <input type="hidden" name="action" value="delete">
                                        <input type="hidden" name="designId" value="${d.designId}">
                                        <button type="submit" class="btn btn-danger btn-sm">Delete</button>
                                    </form>
                                </div>
                            </td>
                        </tr>
                        <tr id="editDesign${d.designId}" style="display: none;">
                            <td colspan="7" style="background: var(--ivory);">
                                <form method="post" action="${pageContext.request.contextPath}/admin/designs" enctype="multipart/form-data">
                                    <input type="hidden" name="action" value="update">
                                    <input type="hidden" name="designId" value="${d.designId}">
                                    <input type="hidden" name="existingImageUrl" value="<c:out value='${d.imageUrl}'/>">
                                    <div class="form-grid">
                                        <div class="form-group"><label>Name</label><input type="text" name="name" value="<c:out value='${d.name}'/>" required></div>
                                        <div class="form-group">
                                            <label>Category</label>
                                            <select name="categoryId">
                                                <c:forEach var="cat" items="${categories}">
                                                    <option value="${cat.categoryId}" ${cat.categoryId == d.categoryId ? 'selected' : ''}><c:out value="${cat.name}"/></option>
                                                </c:forEach>
                                            </select>
                                        </div>
                                        <div class="form-group"><label>Price (₹)</label><input type="number" step="0.01" min="0" name="price" value="${d.price}" required></div>
                                        <div class="form-group"><label>Replace Image (optional)</label><input type="file" name="imageFile" accept=".jpg,.jpeg,.png,.webp"></div>
                                    </div>
                                    <div class="form-group"><label>Description</label><textarea name="description" rows="2" required><c:out value="${d.description}"/></textarea></div>
                                    <label style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
                                        <input type="checkbox" name="available" value="1" ${d.available ? 'checked' : ''} style="width: auto;"> Available
                                    </label>
                                    <button type="submit" class="btn btn-primary btn-sm">Update Design</button>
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
