<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Client Registration — Interior Design Order Tracker</title>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/styles.css">
</head>
<body>
<div class="auth-shell">
    <div class="auth-panel-visual">
        <img src="${pageContext.request.contextPath}/assets/images/bedroom-suite.jpg" alt="Master Bedroom Suite">
        <div class="font-display" style="font-size: 26px;">Atelier Haven</div>
        <div>
            <h1 style="font-size: 42px; margin: 0 0 12px;">Create Client Account</h1>
            <p style="color: #E5DFD5; max-width: 420px;">
                Register once to save favorite room designs, order furnishings, and track your project timeline.
            </p>
        </div>
        <div style="font-size: 13px; color: #CFC7BA;">Instant MySQL Account Sync</div>
    </div>

    <div class="auth-panel-form">
        <div class="auth-card" style="max-width: 500px;">
            <h2 style="font-size: 30px; margin: 0 0 6px;">Client Registration</h2>
            <p class="page-subtitle" style="margin-bottom: 20px;">All fields are required to create your client account.</p>

            <c:if test="${not empty errorMessage}">
                <div class="alert alert-error"><c:out value="${errorMessage}" /></div>
            </c:if>

            <form method="post" action="${pageContext.request.contextPath}/client/register">
                <div class="form-group">
                    <label for="fullName">Full Name</label>
                    <input type="text" id="fullName" name="fullName" value="<c:out value='${fullName}'/>" required>
                </div>
                <div class="form-grid">
                    <div class="form-group">
                        <label for="email">Email Address</label>
                        <input type="email" id="email" name="email" value="<c:out value='${email}'/>" required>
                    </div>
                    <div class="form-group">
                        <label for="phone">Phone Number</label>
                        <input type="text" id="phone" name="phone" value="<c:out value='${phone}'/>" required>
                    </div>
                </div>
                <div class="form-group">
                    <label for="address">Project / Delivery Address</label>
                    <textarea id="address" name="address" rows="2" required><c:out value="${address}"/></textarea>
                </div>
                <div class="form-grid">
                    <div class="form-group">
                        <label for="password">Password (min 6 chars)</label>
                        <input type="password" id="password" name="password" minlength="6" required>
                    </div>
                    <div class="form-group">
                        <label for="confirmPassword">Confirm Password</label>
                        <input type="password" id="confirmPassword" name="confirmPassword" minlength="6" required>
                    </div>
                </div>
                <button type="submit" class="btn btn-gold" style="width: 100%; margin-top: 8px;">Create Client Account</button>
            </form>

            <div style="margin-top: 18px; text-align: center; font-size: 14px;">
                Already registered? <a href="${pageContext.request.contextPath}/client/login" style="color: var(--gold); font-weight: 600;">Sign In</a>
            </div>
        </div>
    </div>
</div>
</body>
</html>
