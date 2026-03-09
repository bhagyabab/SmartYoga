package com.update.smartyoga.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.update.smartyoga.entity.Users;

@Repository
public interface UsersRepository extends JpaRepository<Users, Long>{

	boolean existsByEmail(String email);

	Optional<Users> findByEmail(String email);

	List<Users> findByDistrict(String district);

}
