package com.aegis.repository;

import com.aegis.entity.ResponseTeam;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ResponseTeamRepository extends JpaRepository<ResponseTeam, Long> {
    List<ResponseTeam> findAllByOrderByNameAsc();
}
