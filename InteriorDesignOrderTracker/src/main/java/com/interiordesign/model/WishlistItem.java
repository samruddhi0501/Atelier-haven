package com.interiordesign.model;

import java.math.BigDecimal;
import java.sql.Timestamp;

public class WishlistItem {
    private int wishlistItemId;
    private int clientId;
    private String itemType; // DESIGN or PRODUCT
    private Integer designId;
    private Integer productId;
    private Timestamp addedAt;

    // Joined display fields
    private String itemName;
    private String categoryName;
    private String imageUrl;
    private BigDecimal unitPrice;
    private boolean itemAvailable;

    public int getWishlistItemId() { return wishlistItemId; }
    public void setWishlistItemId(int wishlistItemId) { this.wishlistItemId = wishlistItemId; }

    public int getClientId() { return clientId; }
    public void setClientId(int clientId) { this.clientId = clientId; }

    public String getItemType() { return itemType; }
    public void setItemType(String itemType) { this.itemType = itemType; }

    public Integer getDesignId() { return designId; }
    public void setDesignId(Integer designId) { this.designId = designId; }

    public Integer getProductId() { return productId; }
    public void setProductId(Integer productId) { this.productId = productId; }

    public Timestamp getAddedAt() { return addedAt; }
    public void setAddedAt(Timestamp addedAt) { this.addedAt = addedAt; }

    public String getItemName() { return itemName; }
    public void setItemName(String itemName) { this.itemName = itemName; }

    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public BigDecimal getUnitPrice() { return unitPrice; }
    public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }

    public boolean isItemAvailable() { return itemAvailable; }
    public void setItemAvailable(boolean itemAvailable) { this.itemAvailable = itemAvailable; }
}
