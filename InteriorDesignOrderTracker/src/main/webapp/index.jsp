<%@ page contentType="text/html;charset=UTF-8" language="java" %>
<%@ page import="com.interiordesign.dao.DesignDAO, com.interiordesign.dao.ProductDAO, com.interiordesign.model.Design, com.interiordesign.model.Product, java.util.List, java.util.Collections" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fmt" uri="http://java.sun.com/jsp/jstl/fmt" %>
<%
    List<Design> featuredDesigns = Collections.emptyList();
    List<Product> featuredProducts = Collections.emptyList();
    try {
        featuredDesigns = new DesignDAO().findAll(true, null, null);
        featuredProducts = new ProductDAO().findAll(true, null, null);
    } catch (Exception ignored) {
        // Fallback if database is not yet initialized
    }
    request.setAttribute("featuredDesigns", featuredDesigns);
    request.setAttribute("featuredProducts", featuredProducts);
%>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Atelier Haven — Interior Design Order Tracker</title>
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600;700&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/styles.css">
    <style>
        .landing-header {
            position: sticky; top: 0; z-index: 30;
            background: rgba(250, 248, 244, 0.96);
            border-bottom: 1px solid var(--beige-border);
        }
        .landing-container { max-width: 1280px; margin: 0 auto; padding: 0 28px; }
        .topbar-row { display: flex; align-items: center; justify-content: space-between; gap: 32px; padding: 16px 0; }
        .topbar-nav { display: flex; align-items: center; gap: 24px; font-size: 14px; font-weight: 500; color: var(--charcoal-muted); }
        .topbar-nav a:hover { color: var(--charcoal); }
        .hero-split { display: grid; grid-template-columns: 5fr 7fr; gap: 28px; padding: 44px 0 28px; align-items: stretch; }
        .hero-card { background: var(--surface); border: 1px solid var(--beige-border); border-radius: 12px; padding: 40px; display: flex; flex-direction: column; justify-content: space-between; }
        .hero-media { border: 1px solid var(--beige-border); border-radius: 12px; overflow: hidden; min-height: 380px; }
        .hero-media img { width: 100%; height: 100%; object-fit: cover; display: block; }
        .section-block { padding: 48px 0; border-top: 1px solid var(--beige-border); }
        @media (max-width: 960px) {
            .hero-split { grid-template-columns: 1fr; }
            .topbar-nav { display: none; }
        }
    </style>
</head>
<body>
<header class="landing-header">
    <div class="landing-container topbar-row">
        <a href="#top" class="font-display" style="font-size: 26px; font-weight: 700; white-space: nowrap;">Atelier Haven</a>
        <nav class="topbar-nav">
            <a href="#collections">Collections</a>
            <a href="#furnishings">Furnishings</a>
            <a href="#workflow">How It Works</a>
            <a href="${pageContext.request.contextPath}/client/login">Client Login</a>
            <a href="${pageContext.request.contextPath}/admin/login">Admin Login</a>
        </nav>
        <a href="${pageContext.request.contextPath}/client/register" class="btn btn-gold btn-sm">Get Started</a>
    </div>
</header>

<main id="top" class="landing-container">
    <section class="hero-split">
        <div class="hero-card">
            <div>
                <div style="font-size: 12px; font-weight: 600; color: var(--gold); margin-bottom: 14px;">
                    Architectural Interiors · Order &amp; Execution Tracker
                </div>
                <h1 style="font-size: 46px; line-height: 1.08; margin: 0 0 16px;">
                    Thoughtful spaces, tracked from concept to handover.
                </h1>
                <p style="font-size: 15px; color: var(--charcoal-muted); margin: 0;">
                    Explore curated room designs, commission bespoke furniture and lighting in INR (₹), and follow live studio work-order milestones in one unified portal.
                </p>
            </div>
            <div style="padding-top: 28px;">
                <div style="display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 14px;">
                    <a href="${pageContext.request.contextPath}/client/login" class="btn btn-primary">Explore Client Portal</a>
                    <a href="${pageContext.request.contextPath}/client/register" class="btn btn-outline">Create Account</a>
                </div>
                <div style="font-size: 12px; color: var(--charcoal-muted);">
                    Studio Director? <a href="${pageContext.request.contextPath}/admin/login" style="color: var(--gold); font-weight: 600;">Sign in to Admin Console</a>
                </div>
            </div>
        </div>
        <div class="hero-media">
            <img src="${pageContext.request.contextPath}/assets/images/living-room.jpg" alt="Sunlit architectural living room">
        </div>
    </section>

    <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-label">Curated Room Packages</div><div class="font-display" style="font-size: 24px; font-weight: 600;">Living, Suite &amp; Kitchen</div></div>
        <div class="kpi-card"><div class="kpi-label">Transparent Pricing</div><div class="font-display" style="font-size: 24px; font-weight: 600;">All Amounts in INR (₹)</div></div>
        <div class="kpi-card"><div class="kpi-label">Flexible Settlement</div><div class="font-display" style="font-size: 24px; font-weight: 600;">COD &amp; Pay Later</div></div>
        <div class="kpi-card"><div class="kpi-label">Execution Visibility</div><div class="font-display" style="font-size: 24px; font-weight: 600;">Live Work Orders</div></div>
    </div>

    <section id="collections" class="section-block">
        <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 24px;">
            <div>
                <div style="font-size: 12px; color: var(--gold); font-weight: 600;">Signature Room Concepts</div>
                <h2 style="font-size: 34px; margin: 4px 0 0;">Featured Interior Designs</h2>
            </div>
            <a href="${pageContext.request.contextPath}/client/login" style="font-size: 14px; font-weight: 500;">Sign in to browse all →</a>
        </div>
        <div class="catalog-grid">
            <c:forEach var="d" items="${featuredDesigns}" end="2">
                <div class="catalog-card">
                    <img class="catalog-img" src="${pageContext.request.contextPath}${d.imageUrl}" alt="<c:out value='${d.name}'/>">
                    <div class="catalog-body">
                        <div style="font-size: 12px; color: var(--charcoal-muted);"><c:out value="${d.categoryName}"/></div>
                        <h3 style="margin: 0; font-size: 22px;"><c:out value="${d.name}"/></h3>
                        <p style="margin: 0; font-size: 14px; color: var(--charcoal-muted); flex: 1;"><c:out value="${d.description}"/></p>
                        <div style="display: flex; align-items: center; justify-content: space-between; padding-top: 10px; border-top: 1px solid var(--beige);">
                            <span class="tabular-nums" style="font-weight: 600;">₹<fmt:formatNumber value="${d.price}" minFractionDigits="2"/></span>
                            <a href="${pageContext.request.contextPath}/client/login" class="btn btn-outline btn-sm">Commission Design</a>
                        </div>
                    </div>
                </div>
            </c:forEach>
        </div>
    </section>

    <section id="furnishings" class="section-block">
        <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 24px;">
            <div>
                <div style="font-size: 12px; color: var(--gold); font-weight: 600;">Bespoke Pieces</div>
                <h2 style="font-size: 34px; margin: 4px 0 0;">Furniture &amp; Lighting Catalog</h2>
            </div>
            <a href="${pageContext.request.contextPath}/client/login" style="font-size: 14px; font-weight: 500;">Open Storefront →</a>
        </div>
        <div class="catalog-grid">
            <c:forEach var="p" items="${featuredProducts}" end="2">
                <div class="catalog-card">
                    <img class="catalog-img" src="${pageContext.request.contextPath}${p.imageUrl}" alt="<c:out value='${p.name}'/>">
                    <div class="catalog-body">
                        <div style="font-size: 12px; color: var(--charcoal-muted);"><c:out value="${p.categoryName}"/> · In Stock (${p.stockQuantity})</div>
                        <h3 style="margin: 0; font-size: 22px;"><c:out value="${p.name}"/></h3>
                        <p style="margin: 0; font-size: 14px; color: var(--charcoal-muted); flex: 1;"><c:out value="${p.description}"/></p>
                        <div style="display: flex; align-items: center; justify-content: space-between; padding-top: 10px; border-top: 1px solid var(--beige);">
                            <span class="tabular-nums" style="font-weight: 600;">₹<fmt:formatNumber value="${p.price}" minFractionDigits="2"/></span>
                            <a href="${pageContext.request.contextPath}/client/login" class="btn btn-gold btn-sm">Order Piece</a>
                        </div>
                    </div>
                </div>
            </c:forEach>
        </div>
    </section>

    <section id="workflow" class="section-block">
        <div class="form-grid" style="align-items: center;">
            <img src="${pageContext.request.contextPath}/assets/images/kitchen-atelier.jpg" alt="Travertine Atelier Kitchen" style="width: 100%; border-radius: 12px; border: 1px solid var(--beige-border);">
            <div style="display: flex; flex-direction: column; gap: 14px;">
                <h2 style="font-size: 34px; margin: 0;">End-to-End Studio Synchronization</h2>
                <div class="panel" style="margin: 0;"><strong>01. Browse &amp; Save to Wishlist</strong><p style="margin: 6px 0 0; font-size: 14px; color: var(--charcoal-muted);">Register once, filter curated room packages and products, and persist your wishlist and cart in MySQL.</p></div>
                <div class="panel" style="margin: 0;"><strong>02. Place Orders in INR (₹)</strong><p style="margin: 6px 0 0; font-size: 14px; color: var(--charcoal-muted);">Checkout generates a unique order ID with itemized ₹ pricing, stock updates, and Cash on Delivery / Pay Later tracking.</p></div>
                <div class="panel" style="margin: 0;"><strong>03. Track Live Work Order Progress</strong><p style="margin: 6px 0 0; font-size: 14px; color: var(--charcoal-muted);">Admins assign teams and post progress percentages synchronized directly to your Track My Project view.</p></div>
            </div>
        </div>
    </section>
</main>

<footer style="background: var(--surface); border-top: 1px solid var(--beige-border); padding: 32px 0;">
    <div class="landing-container" style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px;">
        <div>
            <div class="font-display" style="font-size: 22px; font-weight: 700;">Atelier Haven</div>
            <div style="font-size: 12px; color: var(--charcoal-muted);">Interior Design Order Tracker · Real Estate &amp; Housing Studio Platform</div>
        </div>
        <div style="display: flex; gap: 10px; flex-wrap: wrap;">
            <a href="${pageContext.request.contextPath}/client/login" class="btn btn-gold btn-sm">Client Login</a>
            <a href="${pageContext.request.contextPath}/client/register" class="btn btn-outline btn-sm">Register Client</a>
            <a href="${pageContext.request.contextPath}/admin/login" class="btn btn-primary btn-sm">Admin Portal</a>
        </div>
    </div>
</footer>
</body>
</html>
