<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Client Login — Interior Design Order Tracker</title>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/styles.css">
</head>
<body>
<div class="auth-shell">
    <div class="auth-panel-visual">
        <img src="${pageContext.request.contextPath}/assets/images/living-room.jpg" alt="Sunlit Living Room">
        <div class="font-display" style="font-size: 26px;">Atelier Haven</div>
        <div>
            <h1 style="font-size: 42px; margin: 0 0 12px;">Your Residence, Curated</h1>
            <p style="color: #E5DFD5; max-width: 420px;">
                Explore interior architecture concepts, order handcrafted furnishings, and follow live execution milestones.
            </p>
        </div>
        <div style="font-size: 13px; color: #CFC7BA;">Client Design Portal</div>
    </div>

    <div class="auth-panel-form">
        <div class="auth-card">
            <h2 style="font-size: 30px; margin: 0 0 6px;">Client Sign In</h2>
            <p class="page-subtitle" style="margin-bottom: 24px;">Access your designs, cart, wishlist, and project progress.</p>

            <c:if test="${not empty errorMessage}">
                <div class="alert alert-error"><c:out value="${errorMessage}" /></div>
            </c:if>
            <c:if test="${param.registered == '1'}">
                <div class="alert alert-success">Account created successfully! Please sign in below.</div>
            </c:if>
            <c:if test="${param.loggedOut == '1'}">
                <div class="alert alert-success">You have been signed out.</div>
            </c:if>

            <form method="post" action="${pageContext.request.contextPath}/client/login">
                <div class="form-group">
                    <label for="email">Email Address</label>
                    <input type="email" id="email" name="email" value="<c:out value='${email}'/>" required placeholder="you@example.com">
                </div>
                <div class="form-group">
                    <label for="password">Password</label>
                    <input type="password" id="password" name="password" required placeholder="Enter password">
                </div>
                <button type="submit" class="btn btn-gold" style="width: 100%; margin-top: 8px;">Sign In</button>
            </form>

            <div style="margin-top: 20px; text-align: center; font-size: 14px;">
                New to Atelier Haven? <a href="${pageContext.request.contextPath}/client/register" style="color: var(--gold); font-weight: 600;">Create Account</a>
            </div>
            <div style="margin-top: 10px; text-align: center; font-size: 12px; color: var(--charcoal-muted);">
                Studio Administrator? <a href="${pageContext.request.contextPath}/admin/login" style="text-decoration: underline;">Admin Login</a>
            </div>
        </div>
    </div>
</div>
</body>
</html>
