package com.jobtrackr.service;

import com.jobtrackr.dto.request.ApplicationRequest;
import com.jobtrackr.dto.request.StatusUpdateRequest;
import com.jobtrackr.dto.response.ApplicationResponse;
import com.jobtrackr.entity.JobApplication;
import com.jobtrackr.entity.User;
import com.jobtrackr.enums.ApplicationStatus;
import com.jobtrackr.enums.JobType;
import com.jobtrackr.exception.ResourceNotFoundException;
import com.jobtrackr.repository.JobApplicationRepository;
import com.jobtrackr.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class JobApplicationServiceTest {

    @Mock
    private JobApplicationRepository applicationRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private JobApplicationService applicationService;

    private User userOne;
    private JobApplication appOne;

    @BeforeEach
    void setUp() {
        userOne = new User(101L, "Vinayak", "vinayak@example.com", "pass", null);
        appOne = new JobApplication(
            "Acme Corp",
            "Software Engineer",
            "Bangalore",
            JobType.FULL_TIME,
            LocalDate.of(2026, 11, 20),
            ApplicationStatus.APPLIED,
            null,
            "Referred by senior engineer",
            userOne
        );
        appOne.setId(1L);
    }

    @Test
    @DisplayName("Should successfully create a job application bound to the authenticated user")
    void createApplicationSuccess() {
        ApplicationRequest req = new ApplicationRequest(
            "Acme Corp", "Software Engineer", "Bangalore",
            JobType.FULL_TIME, LocalDate.of(2026, 11, 20),
            ApplicationStatus.APPLIED, null, "Referred by senior engineer"
        );

        when(userRepository.findById(101L)).thenReturn(Optional.of(userOne));
        when(applicationRepository.save(any(JobApplication.class))).thenReturn(appOne);

        ApplicationResponse res = applicationService.createApplication(101L, req);

        assertNotNull(res);
        assertEquals("Acme Corp", res.getCompanyName());
        assertEquals("Software Engineer", res.getJobRole());
        assertEquals(ApplicationStatus.APPLIED, res.getStatus());
        verify(applicationRepository).save(any(JobApplication.class));
    }

    @Test
    @DisplayName("Should return user-scoped application when requested by its owner")
    void getApplicationByIdSuccess() {
        when(applicationRepository.findByIdAndUserId(1L, 101L)).thenReturn(Optional.of(appOne));

        ApplicationResponse res = applicationService.getApplicationById(101L, 1L);

        assertNotNull(res);
        assertEquals(1L, res.getId());
        assertEquals("Acme Corp", res.getCompanyName());
    }

    @Test
    @DisplayName("Critical Security: User B cannot access User A application (Throws 404 ResourceNotFound)")
    void getApplicationByIdForbiddenCrossUserAccess() {
        Long attackerUserId = 999L;
        when(applicationRepository.findByIdAndUserId(1L, attackerUserId)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () ->
            applicationService.getApplicationById(attackerUserId, 1L)
        );
    }

    @Test
    @DisplayName("Critical Security: User B cannot update User A application")
    void updateApplicationForbiddenCrossUser() {
        Long attackerUserId = 999L;
        ApplicationRequest updateReq = new ApplicationRequest(
            "Hacked Corp", "Lead", "Remote", JobType.FULL_TIME,
            LocalDate.now(), ApplicationStatus.SELECTED, null, "Hacked"
        );

        when(applicationRepository.findByIdAndUserId(1L, attackerUserId)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () ->
            applicationService.updateApplication(attackerUserId, 1L, updateReq)
        );
        verify(applicationRepository, never()).save(any(JobApplication.class));
    }

    @Test
    @DisplayName("Critical Security: User B cannot delete User A application")
    void deleteApplicationForbiddenCrossUser() {
        Long attackerUserId = 999L;
        when(applicationRepository.findByIdAndUserId(1L, attackerUserId)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () ->
            applicationService.deleteApplication(attackerUserId, 1L)
        );
        verify(applicationRepository, never()).delete(any(JobApplication.class));
    }

    @Test
    @DisplayName("Should update application status successfully for owner")
    void updateStatusSuccess() {
        StatusUpdateRequest req = new StatusUpdateRequest(ApplicationStatus.INTERVIEW);
        when(applicationRepository.findByIdAndUserId(1L, 101L)).thenReturn(Optional.of(appOne));
        when(applicationRepository.save(appOne)).thenReturn(appOne);

        ApplicationResponse res = applicationService.updateStatus(101L, 1L, req);

        assertEquals(ApplicationStatus.INTERVIEW, res.getStatus());
        verify(applicationRepository).save(appOne);
    }

    @Test
    @DisplayName("Should search and filter applications scoped to authenticated user")
    void searchAndFilterApplications() {
        when(applicationRepository.searchAndFilter(101L, "acme", ApplicationStatus.APPLIED))
            .thenReturn(List.of(appOne));

        List<ApplicationResponse> results = applicationService.getApplications(101L, "acme", ApplicationStatus.APPLIED);

        assertEquals(1, results.size());
        assertEquals("Acme Corp", results.get(0).getCompanyName());
    }
}
