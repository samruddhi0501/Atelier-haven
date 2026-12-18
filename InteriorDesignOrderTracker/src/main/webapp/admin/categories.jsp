<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<c:set var="activePage" value="categories" scope="request" />
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Categories — Admin Portal</title>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/styles.css">
    <script src="${pageContext.request.contextPath}/assets/js/app.js"></script>
</head>
<body>
<div class="app-layout">
    <%@ include file="/admin/_sidebar.jspf" %>
    <main class="main-content">
        <div class="page-header">
            <div>
                <h1 class="page-title">Categories</h1>
                <p class="page-subtitle">Organize interior designs and curated furnishings across rooms and styles.</p>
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

        <div class="panel">
            <h2 style="margin: 0 0 14px;">Add Category</h2>
            <form method="post" action="${pageContext.request.contextPath}/admin/categories">
                <input type="hidden" name="action" value="create">
                <div class="form-grid">
                    <div class="form-group"><label>Category Name</label><input type="text" name="name" required placeholder="e.g., Office Interiors"></div>
                    <div class="form-group"><label>Description</label><input type="text" name="description" placeholder="Short architectural summary"></div>
                </div>
                <label style="display: flex; align-items: center; gap: 8px; margin-bottom: 14px;">
                    <input type="checkbox" name="active" value="1" checked style="width: auto;"> Active in Client Catalog
                </label>
                <button type="submit" class="btn btn-gold">Create Category</button>
            </form>
        </div>

        <div class="panel">
            <table>
                <thead><tr><th>Name</th><th>Description</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                <c:forEach var="cat" items="${categories}">
                    <tr>
                        <td><strong><c:out value="${cat.name}"/></strong></td>
                        <td><c:out value="${cat.description}"/></td>
                        <td>${cat.active ? 'Active' : 'Inactive'}</td>
                        <td>
                            <div style="display: flex; gap: 8px;">
                                <button type="button" class="btn btn-outline btn-sm" onclick="toggleSection('editCat${cat.categoryId}')">Edit</button>
                                <form method="post" action="${pageContext.request.contextPath}/admin/categories" onsubmit="return confirmAction('Delete this category?');">
                                    <input type="hidden" name="action" value="delete">
                                    <input type="hidden" name="categoryId" value="${cat.categoryId}">
                                    <button type="submit" class="btn btn-danger btn-sm">Delete</button>
                                </form>
                            </div>
                        </td>
                    </tr>
                    <tr id="editCat${cat.categoryId}" style="display: none;">
                        <td colspan="4" style="background: var(--ivory);">
                            <form method="post" action="${pageContext.request.contextPath}/admin/categories">
                                <input type="hidden" name="action" value="update">
                                <input type="hidden" name="categoryId" value="${cat.categoryId}">
                                <div class="form-grid">
                                    <div class="form-group"><label>Name</label><input type="text" name="name" value="<c:out value='${cat.name}'/>" required></div>
                                    <div class="form-group"><label>Description</label><input type="text" name="description" value="<c:out value='${cat.description}'/>"></div>
                                </div>
                                <label style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
                                    <input type="checkbox" name="active" value="1" ${cat.active ? 'checked' : ''} style="width: auto;"> Active
                                </label>
                                <button type="submit" class="btn btn-primary btn-sm">Update Category</button>
                            </form>
                        </td>
                    </tr>
                </c:forEach>
                </tbody>
            </table>
        </div>
    </main>
</div>
</body>
</html>
