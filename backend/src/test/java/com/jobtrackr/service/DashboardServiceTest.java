package com.jobtrackr.service;

import com.jobtrackr.dto.response.DashboardResponse;
import com.jobtrackr.entity.JobApplication;
import com.jobtrackr.entity.User;
import com.jobtrackr.enums.ApplicationStatus;
import com.jobtrackr.enums.JobType;
import com.jobtrackr.repository.JobApplicationRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DashboardServiceTest {

    @Mock
    private JobApplicationRepository applicationRepository;

    @InjectMocks
    private DashboardService dashboardService;

    @Test
    @DisplayName("Should accurately aggregate user application counts and upcoming interviews")
    void getSummaryAccurateCalculations() {
        Long userId = 101L;
        User user = new User(userId, "Vinayak", "vinayak@example.com", "pass", null);

        LocalDate interviewDate = LocalDate.now().plusDays(3);
        JobApplication interviewApp = new JobApplication(
            "Tech Titan", "Backend Engineer", "Remote",
            JobType.FULL_TIME, LocalDate.now().minusDays(5),
            ApplicationStatus.INTERVIEW, interviewDate, "System design round", user
        );
        interviewApp.setId(50L);

        when(applicationRepository.countByUserId(userId)).thenReturn(5L);
        when(applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.APPLIED)).thenReturn(2L);
        when(applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.ASSESSMENT)).thenReturn(1L);
        when(applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.INTERVIEW)).thenReturn(1L);
        when(applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.SELECTED)).thenReturn(1L);
        when(applicationRepository.countByUserIdAndStatus(userId, ApplicationStatus.REJECTED)).thenReturn(0L);

        when(applicationRepository.findUpcomingInterviews(eq(userId), any(LocalDate.class)))
            .thenReturn(List.of(interviewApp));

        DashboardResponse summary = dashboardService.getSummary(userId);

        assertNotNull(summary);
        assertEquals(5L, summary.getTotalApplications());
        assertEquals(2L, summary.getApplied());
        assertEquals(1L, summary.getAssessment());
        assertEquals(1L, summary.getInterview());
        assertEquals(1L, summary.getSelected());
        assertEquals(0L, summary.getRejected());

        assertEquals(1, summary.getUpcomingInterviews().size());
        assertEquals("Tech Titan", summary.getUpcomingInterviews().get(0).getCompanyName());
        assertEquals(interviewDate, summary.getUpcomingInterviews().get(0).getInterviewDate());
    }
}
