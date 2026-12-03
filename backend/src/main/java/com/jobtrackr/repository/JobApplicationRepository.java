package com.jobtrackr.repository;

import com.jobtrackr.entity.JobApplication;
import com.jobtrackr.enums.ApplicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {

    Optional<JobApplication> findByIdAndUserId(Long id, Long userId);

    boolean existsByIdAndUserId(Long id, Long userId);

    void deleteByIdAndUserId(Long id, Long userId);

    List<JobApplication> findAllByUserIdOrderByCreatedAtDesc(Long userId);

    @Query("SELECT ja FROM JobApplication ja WHERE ja.user.id = :userId " +
           "AND (:status IS NULL OR ja.status = :status) " +
           "AND (:search IS NULL OR LOWER(ja.companyName) LIKE LOWER(CONCAT('%', :search, '%')) " +
           "     OR LOWER(ja.jobRole) LIKE LOWER(CONCAT('%', :search, '%'))) " +
           "ORDER BY ja.createdAt DESC")
    List<JobApplication> searchAndFilter(
        @Param("userId") Long userId,
        @Param("search") String search,
        @Param("status") ApplicationStatus status
    );

    long countByUserId(Long userId);

    long countByUserIdAndStatus(Long userId, ApplicationStatus status);

    @Query("SELECT ja FROM JobApplication ja WHERE ja.user.id = :userId " +
           "AND ja.interviewDate IS NOT NULL " +
           "AND ja.interviewDate >= :currentDate " +
           "ORDER BY ja.interviewDate ASC")
    List<JobApplication> findUpcomingInterviews(
        @Param("userId") Long userId,
        @Param("currentDate") LocalDate currentDate
    );
}
