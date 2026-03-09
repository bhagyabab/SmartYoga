package com.update.smartyoga.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.update.smartyoga.entity.StudioAdmin;

@Repository
public interface StudioAdminRepository  extends JpaRepository<StudioAdmin, Long>{

	Optional<StudioAdmin> findByEmail(String email);

	boolean existsByEmail(String email);

}
