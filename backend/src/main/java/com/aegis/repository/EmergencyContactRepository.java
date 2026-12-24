package com.aegis.repository;

import com.aegis.entity.EmergencyContact;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EmergencyContactRepository extends JpaRepository<EmergencyContact, Long> {
    List<EmergencyContact> findByCategoryIgnoreCase(String category);
    List<EmergencyContact> findAllByOrderByCategoryAscOrganizationNameAsc();
}
