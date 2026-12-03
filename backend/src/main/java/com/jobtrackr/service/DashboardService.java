package com.jobtrackr.service;

import com.jobtrackr.dto.response.DashboardResponse;
import com.jobtrackr.dto.response.UpcomingInterviewResponse;
import com.jobtrackr.entity.JobApplication;
import com.jobtrackr.enums.ApplicationStatus;
import com.jobtrackr.repository.JobApplicationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final JobApplicationRepository applicationRepository;

    public DashboardService(JobApplicationRepository applicationRepository) {
        this.applicationRepository = applicationRepository;
    }

    @Transactional(readOnly = true)
    public DashboardResponse getSummary(Long userId) {
        long total = applicationRepository.countByUserId(userId);
        long applied = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.APPLIED);
        long assessment = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.ASSESSMENT);
        long interview = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.INTERVIEW);
        long selected = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.SELECTED);
        long rejected = applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.REJECTED);

        List<JobApplication> upcoming = applicationRepository.findUpcomingInterviews(userId, LocalDate.now());
        List<UpcomingInterviewResponse> upcomingResponses = upcoming.stream()
            .map(app -> new UpcomingInterviewResponse(
                app.getId(),
                app.getCompanyName(),
                app.getJobRole(),
                app.getInterviewDate(),
                app.getStatus()
            ))
            .collect(Collectors.toList());

        return new DashboardResponse(total, applied, assessment, interview, selected, rejected, upcomingResponses);
    }
}
