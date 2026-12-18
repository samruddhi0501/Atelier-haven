<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fmt" uri="http://java.sun.com/jsp/jstl/fmt" %>
<c:set var="activePage" value="projects" scope="request" />
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Track My Project — Interior Design Order Tracker</title>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/styles.css">
</head>
<body>
<div class="app-layout">
    <%@ include file="/client/_sidebar.jspf" %>
    <main class="main-content">
        <div class="page-header">
            <div>
                <h1 class="page-title">Track My Project</h1>
                <p class="page-subtitle">Follow live progress and studio milestones for your active interior design work orders.</p>
            </div>
        </div>

        <c:forEach var="wo" items="${workOrders}">
            <div class="panel">
                <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 16px; margin-bottom: 14px;">
                    <div>
                        <span class="tabular-nums" style="font-size: 12px; color: var(--charcoal-muted);">Work Order <c:out value="${wo.workOrderCode}"/></span>
                        <h2 style="margin: 4px 0; font-size: 26px;"><c:out value="${wo.projectName}"/></h2>
                        <p style="margin: 0; font-size: 14px; color: var(--charcoal-muted);"><c:out value="${wo.projectDescription}"/></p>
                    </div>
                    <div style="text-align: right;">
                        <div class="status-text"><c:out value="${wo.workStatus}"/> · <span class="tabular-nums">${wo.progressPercentage}%</span></div>
                        <div class="tabular-nums" style="font-size: 13px; color: var(--charcoal-muted);">Start: ${wo.startDate}</div>
                        <div class="tabular-nums" style="font-size: 13px; color: var(--charcoal-muted);">Expected Completion: ${wo.expectedCompletionDate}</div>
                    </div>
                </div>
                <div class="progress-track" style="margin-bottom: 16px;"><div class="progress-fill" style="width: ${wo.progressPercentage}%;"></div></div>

                <h3 style="margin: 0 0 10px; font-size: 18px;">Project Updates</h3>
                <c:forEach var="u" items="${wo.updates}">
                    <div style="padding: 10px 0; border-top: 1px solid var(--beige); display: flex; justify-content: space-between; gap: 16px;">
                        <div>
                            <strong><c:out value="${u.statusSnapshot}"/> (<span class="tabular-nums">${u.progressPercentage}%</span>)</strong>
                            <div style="font-size: 14px; color: var(--charcoal-muted);"><c:out value="${u.clientVisibleNote}"/></div>
                        </div>
                        <div class="tabular-nums" style="font-size: 12px; color: var(--charcoal-muted); white-space: nowrap;">
                            <fmt:formatDate value="${u.createdAt}" pattern="yyyy-MM-dd"/>
                        </div>
                    </div>
                </c:forEach>
            </div>
        </c:forEach>

        <c:if test="${empty workOrders}">
            <div class="panel"><p style="margin: 0; color: var(--charcoal-muted);">No project work orders are currently assigned to your account.</p></div>
        </c:if>
    </main>
</div>
</body>
</html>
