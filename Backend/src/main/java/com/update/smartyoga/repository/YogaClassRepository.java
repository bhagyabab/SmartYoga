package com.update.smartyoga.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.update.smartyoga.entity.YogaClass;
import com.update.smartyoga.entity.YogaClass.ClassStatus;

@Repository
public interface YogaClassRepository extends JpaRepository<YogaClass, Long> {

	List<YogaClass> findByDistrictAndStatusOrderByClassDateAsc(String district, ClassStatus scheduled);

	List<YogaClass> findByStudioAdminId(Long adminId);

	List<YogaClass> findByStatusOrderByClassDateAsc(ClassStatus scheduled);

}
