package com.example.hotelbilling.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "pricing_settings")
public class PricingSetting {
    @Id
    @Column(name = "setting_key", length = 80)
    private String key;

    @Column(name = "setting_value", nullable = false, length = 80)
    private String value;

    protected PricingSetting() {}

    public PricingSetting(String key, String value) {
        this.key = key;
        this.value = value;
    }

    public String getValue() { return value; }
}
