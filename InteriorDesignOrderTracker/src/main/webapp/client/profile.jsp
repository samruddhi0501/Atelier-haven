<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<c:set var="activePage" value="profile" scope="request" />
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Profile — Interior Design Order Tracker</title>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/styles.css">
</head>
<body>
<div class="app-layout">
    <%@ include file="/client/_sidebar.jspf" %>
    <main class="main-content">
        <div class="page-header">
            <div>
                <h1 class="page-title">My Profile</h1>
                <p class="page-subtitle">Manage your contact details and account security.</p>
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

        <div class="form-grid">
            <div class="panel">
                <h2 style="margin: 0 0 16px;">Personal Information</h2>
                <form method="post" action="${pageContext.request.contextPath}/client/profile">
                    <input type="hidden" name="action" value="updateProfile">
                    <div class="form-group"><label>Email (Account ID)</label><input type="email" value="<c:out value='${clientProfile.email}'/>" disabled></div>
                    <div class="form-group"><label>Full Name</label><input type="text" name="fullName" value="<c:out value='${clientProfile.fullName}'/>" required></div>
                    <div class="form-group"><label>Phone Number</label><input type="text" name="phone" value="<c:out value='${clientProfile.phone}'/>" required></div>
                    <div class="form-group"><label>Delivery / Project Address</label><textarea name="address" rows="3" required><c:out value="${clientProfile.address}"/></textarea></div>
                    <button type="submit" class="btn btn-gold">Save Profile Changes</button>
                </form>
            </div>

            <div class="panel">
                <h2 style="margin: 0 0 16px;">Change Password</h2>
                <form method="post" action="${pageContext.request.contextPath}/client/profile">
                    <input type="hidden" name="action" value="changePassword">
                    <div class="form-group"><label>Current Password</label><input type="password" name="currentPassword" required></div>
                    <div class="form-group"><label>New Password (min 6 chars)</label><input type="password" name="newPassword" minlength="6" required></div>
                    <div class="form-group"><label>Confirm New Password</label><input type="password" name="confirmPassword" minlength="6" required></div>
                    <button type="submit" class="btn btn-primary">Update Password</button>
                </form>
            </div>
        </div>
    </main>
</div>
</body>
</html>
