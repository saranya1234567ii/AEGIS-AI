package com.aegis.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "emergency_contacts")
public class EmergencyContact {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "location_id")
    private Location location;

    @Column(name = "organization_name", nullable = false, length = 160)
    private String organizationName;

    @Column(nullable = false, length = 50)
    private String category;

    @Column(name = "phone_number", nullable = false, length = 40)
    private String phoneNumber;

    private String address;

    @Column(name = "is_verified_official", nullable = false)
    private boolean isVerifiedOfficial = true;

    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Location getLocation() { return location; }
    public void setLocation(Location location) { this.location = location; }
    public String getOrganizationName() { return organizationName; }
    public void setOrganizationName(String organizationName) { this.organizationName = organizationName; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public boolean isVerifiedOfficial() { return isVerifiedOfficial; }
    public void setVerifiedOfficial(boolean verifiedOfficial) { isVerifiedOfficial = verifiedOfficial; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
    public Instant getCreatedAt() { return createdAt; }
}
