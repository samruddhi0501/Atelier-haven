package com.interiordesign.model;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.Map;

public class DashboardStats {
    private int totalClients;
    private int totalDesigns;
    private int totalProducts;
    private int totalOrders;
    private int pendingOrders;
    private int completedOrders;
    private int activeWorkOrders;
    private BigDecimal totalRevenue = BigDecimal.ZERO;
    private Map<String, Integer> orderStatusCounts = new LinkedHashMap<>();

    public int getTotalClients() { return totalClients; }
    public void setTotalClients(int totalClients) { this.totalClients = totalClients; }

    public int getTotalDesigns() { return totalDesigns; }
    public void setTotalDesigns(int totalDesigns) { this.totalDesigns = totalDesigns; }

    public int getTotalProducts() { return totalProducts; }
    public void setTotalProducts(int totalProducts) { this.totalProducts = totalProducts; }

    public int getTotalOrders() { return totalOrders; }
    public void setTotalOrders(int totalOrders) { this.totalOrders = totalOrders; }

    public int getPendingOrders() { return pendingOrders; }
    public void setPendingOrders(int pendingOrders) { this.pendingOrders = pendingOrders; }

    public int getCompletedOrders() { return completedOrders; }
    public void setCompletedOrders(int completedOrders) { this.completedOrders = completedOrders; }

    public int getActiveWorkOrders() { return activeWorkOrders; }
    public void setActiveWorkOrders(int activeWorkOrders) { this.activeWorkOrders = activeWorkOrders; }

    public BigDecimal getTotalRevenue() { return totalRevenue; }
    public void setTotalRevenue(BigDecimal totalRevenue) { this.totalRevenue = totalRevenue; }

    public Map<String, Integer> getOrderStatusCounts() { return orderStatusCounts; }
    public void setOrderStatusCounts(Map<String, Integer> orderStatusCounts) { this.orderStatusCounts = orderStatusCounts; }
}
