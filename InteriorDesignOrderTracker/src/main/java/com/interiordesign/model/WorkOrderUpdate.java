package com.interiordesign.model;

import java.sql.Timestamp;

public class WorkOrderUpdate {
    private int updateId;
    private int workOrderId;
    private int progressPercentage;
    private String statusSnapshot;
    private String clientVisibleNote;
    private String updatedBy;
    private Timestamp createdAt;

    public int getUpdateId() { return updateId; }
    public void setUpdateId(int updateId) { this.updateId = updateId; }

    public int getWorkOrderId() { return workOrderId; }
    public void setWorkOrderId(int workOrderId) { this.workOrderId = workOrderId; }

    public int getProgressPercentage() { return progressPercentage; }
    public void setProgressPercentage(int progressPercentage) { this.progressPercentage = progressPercentage; }

    public String getStatusSnapshot() { return statusSnapshot; }
    public void setStatusSnapshot(String statusSnapshot) { this.statusSnapshot = statusSnapshot; }

    public String getClientVisibleNote() { return clientVisibleNote; }
    public void setClientVisibleNote(String clientVisibleNote) { this.clientVisibleNote = clientVisibleNote; }

    public String getUpdatedBy() { return updatedBy; }
    public void setUpdatedBy(String updatedBy) { this.updatedBy = updatedBy; }

    public Timestamp getCreatedAt() { return createdAt; }
    public void setCreatedAt(Timestamp createdAt) { this.createdAt = createdAt; }
}
