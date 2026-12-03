package com.jobtrackr.service;

import com.jobtrackr.dto.request.ApplicationRequest;
import com.jobtrackr.dto.request.StatusUpdateRequest;
import com.jobtrackr.dto.response.ApplicationResponse;
import com.jobtrackr.entity.JobApplication;
import com.jobtrackr.entity.User;
import com.jobtrackr.enums.ApplicationStatus;
import com.jobtrackr.exception.ResourceNotFoundException;
import com.jobtrackr.repository.JobApplicationRepository;
import com.jobtrackr.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class JobApplicationService {

    private final JobApplicationRepository applicationRepository;
    private final UserRepository userRepository;

    public JobApplicationService(JobApplicationRepository applicationRepository,
                                 UserRepository userRepository) {
        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ApplicationResponse createApplication(Long userId, ApplicationRequest request) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        JobApplication application = new JobApplication(
            request.getCompanyName().trim(),
            request.getJobRole().trim(),
            request.getJobLocation() != null ? request.getJobLocation().trim() : null,
            request.getJobType(),
            request.getApplicationDate(),
            request.getStatus(),
            request.getInterviewDate(),
            request.getNotes() != null ? request.getNotes().trim() : null,
            user
        );

        JobApplication saved = applicationRepository.save(application);
        return mapToApplicationResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<ApplicationResponse> getApplications(Long userId, String search, ApplicationStatus status) {
        String cleanSearch = (search != null && !search.trim().isEmpty()) ? search.trim() : null;

        List<JobApplication> list;
        if (cleanSearch == null && status == null) {
            list = applicationRepository.findAllByUserIdOrderByCreatedAtDesc(userId);
        } else {
            list = applicationRepository.searchAndFilter(userId, cleanSearch, status);
        }

        return list.stream()
            .map(this::mapToApplicationResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ApplicationResponse getApplicationById(Long userId, Long id) {
        JobApplication application = applicationRepository.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Job application not found with id: " + id));
        return mapToApplicationResponse(application);
    }

    @Transactional
    public ApplicationResponse updateApplication(Long userId, Long id, ApplicationRequest request) {
        JobApplication application = applicationRepository.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Job application not found with id: " + id));

        application.setCompanyName(request.getCompanyName().trim());
        application.setJobRole(request.getJobRole().trim());
        application.setJobLocation(request.getJobLocation() != null ? request.getJobLocation().trim() : null);
        application.setJobType(request.getJobType());
        application.setApplicationDate(request.getApplicationDate());
        application.setStatus(request.getStatus());
        application.setInterviewDate(request.getInterviewDate());
        application.setNotes(request.getNotes() != null ? request.getNotes().trim() : null);

        JobApplication updated = applicationRepository.save(application);
        return mapToApplicationResponse(updated);
    }

    @Transactional
    public void deleteApplication(Long userId, Long id) {
        JobApplication application = applicationRepository.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Job application not found with id: " + id));

        applicationRepository.delete(application);
    }

    @Transactional
    public ApplicationResponse updateStatus(Long userId, Long id, StatusUpdateRequest request) {
        JobApplication application = applicationRepository.findByIdAndUserId(id, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Job application not found with id: " + id));

        application.setStatus(request.getStatus());
        JobApplication updated = applicationRepository.save(application);
        return mapToApplicationResponse(updated);
    }

    public ApplicationResponse mapToApplicationResponse(JobApplication app) {
        return new ApplicationResponse(
            app.getId(),
            app.getCompanyName(),
            app.getJobRole(),
            app.getJobLocation(),
            app.getJobType(),
            app.getApplicationDate(),
            app.getStatus(),
            app.getInterviewDate(),
            app.getNotes(),
            app.getCreatedAt(),
            app.getUpdatedAt()
        );
    }
}
