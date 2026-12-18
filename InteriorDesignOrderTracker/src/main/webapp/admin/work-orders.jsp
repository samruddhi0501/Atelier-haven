<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<c:set var="activePage" value="work-orders" scope="request" />
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Work Orders — Admin Portal</title>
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
                <h1 class="page-title">Work Orders</h1>
                <p class="page-subtitle">Assign studio teams, log milestones, and update client-visible project progress.</p>
            </div>
            <button type="button" class="btn btn-gold" onclick="toggleSection('createWorkOrderPanel')">New Work Order</button>
        </div>

        <c:if test="${not empty sessionScope.flashSuccess}">
            <div class="alert alert-success"><c:out value="${sessionScope.flashSuccess}"/></div>
            <c:remove var="flashSuccess" scope="session"/>
        </c:if>
        <c:if test="${not empty sessionScope.flashError}">
            <div class="alert alert-error"><c:out value="${sessionScope.flashError}"/></div>
            <c:remove var="flashError" scope="session"/>
        </c:if>

        <div id="createWorkOrderPanel" class="panel" style="display: none;">
            <h2 style="margin: 0 0 14px;">Create Project Work Order</h2>
            <form method="post" action="${pageContext.request.contextPath}/admin/work-orders">
                <input type="hidden" name="action" value="create">
                <div class="form-grid">
                    <div class="form-group">
                        <label>Client</label>
                        <select name="clientId" required>
                            <c:forEach var="cl" items="${clients}">
                                <option value="${cl.clientId}"><c:out value="${cl.fullName}"/> (<c:out value="${cl.email}"/>)</option>
                            </c:forEach>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Related Order (Optional)</label>
                        <select name="orderId">
                            <option value="">— Standalone Project —</option>
                            <c:forEach var="ord" items="${orders}">
                                <option value="${ord.orderId}"><c:out value="${ord.orderNumber}"/> — <c:out value="${ord.clientName}"/></option>
                            </c:forEach>
                        </select>
                    </div>
                    <div class="form-group"><label>Project Name</label><input type="text" name="projectName" required></div>
                    <div class="form-group"><label>Assigned Team / Member</label><input type="text" name="assignedMember" required></div>
                    <div class="form-group"><label>Start Date</label><input type="date" name="startDate" required></div>
                    <div class="form-group"><label>Expected Completion Date</label><input type="date" name="expectedCompletionDate" required></div>
                    <div class="form-group">
                        <label>Work Status</label>
                        <select name="workStatus">
                            <option value="Not Started">Not Started</option>
                            <option value="In Progress">In Progress</option>
                            <option value="On Hold">On Hold</option>
                            <option value="Completed">Completed</option>
                        </select>
                    </div>
                    <div class="form-group"><label>Initial Progress (%)</label><input type="number" min="0" max="100" name="progressPercentage" value="0"></div>
                </div>
                <div class="form-group"><label>Project Scope Description</label><textarea name="projectDescription" rows="2" required></textarea></div>
                <div class="form-group"><label>Initial Client-Visible Milestone Update</label><input type="text" name="clientVisibleNote" placeholder="e.g., Kickoff inspection scheduled"></div>
                <div class="form-group"><label>Internal Studio Notes (Hidden from Client)</label><textarea name="internalNotes" rows="2"></textarea></div>
                <button type="submit" class="btn btn-primary">Create Work Order</button>
            </form>
        </div>

        <c:forEach var="wo" items="${workOrders}">
            <div class="panel">
                <div style="display: flex; flex-wrap: wrap; justify-content: space-between; gap: 16px; margin-bottom: 14px;">
                    <div>
                        <span class="tabular-nums" style="font-size: 12px; color: var(--charcoal-muted);"><c:out value="${wo.workOrderCode}"/> · Client: <c:out value="${wo.clientName}"/> <c:if test="${not empty wo.orderNumber}">· Order <c:out value="${wo.orderNumber}"/></c:if></span>
                        <h3 style="margin: 4px 0; font-size: 24px;"><c:out value="${wo.projectName}"/></h3>
                        <p style="margin: 0; font-size: 14px; color: var(--charcoal-muted);"><c:out value="${wo.projectDescription}"/></p>
                    </div>
                    <div style="text-align: right;">
                        <div class="status-text"><c:out value="${wo.workStatus}"/> · <span class="tabular-nums">${wo.progressPercentage}%</span></div>
                        <div style="font-size: 12px; color: var(--charcoal-muted);">Assigned: <c:out value="${wo.assignedMember}"/></div>
                        <div class="tabular-nums" style="font-size: 12px; color: var(--charcoal-muted);">Start: ${wo.startDate} → Target: ${wo.expectedCompletionDate}</div>
                    </div>
                </div>
                <div class="progress-track" style="margin-bottom: 16px;"><div class="progress-fill" style="width: ${wo.progressPercentage}%;"></div></div>

                <form method="post" action="${pageContext.request.contextPath}/admin/work-orders" style="background: var(--ivory); padding: 16px; border-radius: 8px; margin-bottom: 12px;">
                    <input type="hidden" name="action" value="update">
                    <input type="hidden" name="workOrderId" value="${wo.workOrderId}">
                    <input type="hidden" name="clientId" value="${wo.clientId}">
                    <div class="form-grid">
                        <div class="form-group"><label>Project Name</label><input type="text" name="projectName" value="<c:out value='${wo.projectName}'/>" required></div>
                        <div class="form-group"><label>Assigned Member</label><input type="text" name="assignedMember" value="<c:out value='${wo.assignedMember}'/>" required></div>
                        <div class="form-group">
                            <label>Status</label>
                            <select name="workStatus">
                                <c:forEach var="ws" items="${['Not Started','In Progress','On Hold','Completed']}">
                                    <option value="${ws}" ${wo.workStatus == ws ? 'selected' : ''}>${ws}</option>
                                </c:forEach>
                            </select>
                        </div>
                        <div class="form-group"><label>Progress (%)</label><input type="number" min="0" max="100" name="progressPercentage" value="${wo.progressPercentage}" required></div>
                        <div class="form-group"><label>Expected Completion</label><input type="date" name="expectedCompletionDate" value="${wo.expectedCompletionDate}" required></div>
                        <div class="form-group"><label>Actual Completion</label><input type="date" name="actualCompletionDate" value="${wo.actualCompletionDate}"></div>
                    </div>
                    <div class="form-group"><label>Description</label><textarea name="projectDescription" rows="2" required><c:out value="${wo.projectDescription}"/></textarea></div>
                    <div class="form-group"><label>Post New Client-Visible Update</label><input type="text" name="clientVisibleNote" placeholder="Enter milestone update visible to client..."></div>
                    <div class="form-group"><label>Internal Notes (Admin Only)</label><textarea name="internalNotes" rows="2"><c:out value="${wo.internalNotes}"/></textarea></div>
                    <div style="display: flex; gap: 10px;">
                        <button type="submit" class="btn btn-primary btn-sm">Update Progress</button>
                    </div>
                </form>

                <form method="post" action="${pageContext.request.contextPath}/admin/work-orders" onsubmit="return confirmAction('Delete this work order?');">
                    <input type="hidden" name="action" value="delete">
                    <input type="hidden" name="workOrderId" value="${wo.workOrderId}">
                    <button type="submit" class="btn btn-danger btn-sm">Delete Work Order</button>
                </form>
            </div>
        </c:forEach>
    </main>
</div>
</body>
</html>
