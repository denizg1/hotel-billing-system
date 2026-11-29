package com.example.hotelbilling.repository;

import com.example.hotelbilling.entity.PricingSetting;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PricingSettingRepository extends JpaRepository<PricingSetting, String> {}
