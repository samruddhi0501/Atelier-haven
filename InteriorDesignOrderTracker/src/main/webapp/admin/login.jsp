<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Login — Interior Design Order Tracker</title>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/styles.css">
</head>
<body>
<div class="auth-shell">
    <div class="auth-panel-visual">
        <img src="${pageContext.request.contextPath}/assets/images/kitchen-atelier.jpg" alt="Studio Kitchen">
        <div class="font-display" style="font-size: 26px;">Atelier Haven</div>
        <div>
            <h1 style="font-size: 42px; margin: 0 0 12px;">Studio Administration</h1>
            <p style="color: #E5DFD5; max-width: 420px;">
                Authorized studio directors only. Manage interior designs, furnishings inventory, client accounts, orders, and field work orders.
            </p>
        </div>
        <div style="font-size: 13px; color: #CFC7BA;">Protected Role-Based Portal</div>
    </div>

    <div class="auth-panel-form">
        <div class="auth-card">
            <h2 style="font-size: 30px; margin: 0 0 6px;">Administrator Login</h2>
            <p class="page-subtitle" style="margin-bottom: 24px;">Sign in with your administrator credentials.</p>

            <c:if test="${not empty errorMessage}">
                <div class="alert alert-error"><c:out value="${errorMessage}" /></div>
            </c:if>
            <c:if test="${param.loggedOut == '1'}">
                <div class="alert alert-success">You have signed out of the Admin Portal.</div>
            </c:if>

            <form method="post" action="${pageContext.request.contextPath}/admin/login">
                <div class="form-group">
                    <label for="identifier">Admin Username or Email</label>
                    <input type="text" id="identifier" name="identifier" value="<c:out value='${identifier}'/>" required placeholder="admin@atelierhaven.com">
                </div>
                <div class="form-group">
                    <label for="password">Password</label>
                    <input type="password" id="password" name="password" required placeholder="Enter password">
                </div>
                <button type="submit" class="btn btn-primary" style="width: 100%; margin-top: 8px;">Sign In to Admin Dashboard</button>
            </form>

            <div style="margin-top: 20px; text-align: center; font-size: 13px; color: var(--charcoal-muted);">
                Looking for the client storefront? <a href="${pageContext.request.contextPath}/client/login" style="color: var(--gold); font-weight: 600;">Go to Client Login</a>
            </div>
        </div>
    </div>
</div>
</body>
</html>
