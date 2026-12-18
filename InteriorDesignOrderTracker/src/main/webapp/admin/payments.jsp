<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fmt" uri="http://java.sun.com/jsp/jstl/fmt" %>
<c:set var="activePage" value="payments" scope="request" />
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Payments — Admin Portal</title>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/styles.css">
</head>
<body>
<div class="app-layout">
    <%@ include file="/admin/_sidebar.jspf" %>
    <main class="main-content">
        <div class="page-header">
            <div>
                <h1 class="page-title">Payments Ledger</h1>
                <p class="page-subtitle">Track Cash on Delivery and Pay Later settlements across customer orders.</p>
            </div>
        </div>

        <c:if test="${not empty sessionScope.flashSuccess}">
            <div class="alert alert-success"><c:out value="${sessionScope.flashSuccess}"/></div>
            <c:remove var="flashSuccess" scope="session"/>
        </c:if>

        <div class="panel">
            <div class="table-wrap">
                <table>
                    <thead><tr><th>Order #</th><th>Client</th><th>Amount</th><th>Method</th><th>Date</th><th>Update Status</th></tr></thead>
                    <tbody>
                    <c:forEach var="pay" items="${payments}">
                        <tr>
                            <td class="tabular-nums"><c:out value="${pay.orderNumber}"/></td>
                            <td><c:out value="${pay.clientName}"/></td>
                            <td class="tabular-nums">₹<fmt:formatNumber value="${pay.amount}" minFractionDigits="2"/></td>
                            <td><c:out value="${pay.paymentMethod}"/></td>
                            <td class="tabular-nums"><fmt:formatDate value="${pay.paymentDate}" pattern="yyyy-MM-dd"/></td>
                            <td>
                                <form method="post" action="${pageContext.request.contextPath}/admin/payments" style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
                                    <input type="hidden" name="paymentId" value="${pay.paymentId}">
                                    <select name="paymentStatus" style="width: 130px;">
                                        <c:forEach var="pst" items="${['Pending','Paid','Failed','Refunded']}">
                                            <option value="${pst}" ${pay.paymentStatus == pst ? 'selected' : ''}>${pst}</option>
                                        </c:forEach>
                                    </select>
                                    <input type="text" name="transactionRef" value="<c:out value='${pay.transactionRef}'/>" placeholder="Ref #" style="width: 140px;">
                                    <input type="text" name="notes" value="<c:out value='${pay.notes}'/>" placeholder="Notes" style="width: 180px;">
                                    <button type="submit" class="btn btn-primary btn-sm">Update</button>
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
