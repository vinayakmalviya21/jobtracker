package com.jobtrackr.dto.response;

import com.jobtrackr.enums.ApplicationStatus;
import java.time.LocalDate;

public class UpcomingInterviewResponse {

    private Long id;
    private String companyName;
    private String jobRole;
    private LocalDate interviewDate;
    private ApplicationStatus status;

    public UpcomingInterviewResponse() {
    }

    public UpcomingInterviewResponse(Long id, String companyName, String jobRole, LocalDate interviewDate, ApplicationStatus status) {
        this.id = id;
        this.companyName = companyName;
        this.jobRole = jobRole;
        this.interviewDate = interviewDate;
        this.status = status;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public String getJobRole() {
        return jobRole;
    }

    public void setJobRole(String jobRole) {
        this.jobRole = jobRole;
    }

    public LocalDate getInterviewDate() {
        return interviewDate;
    }

    public void setInterviewDate(LocalDate interviewDate) {
        this.interviewDate = interviewDate;
    }

    public ApplicationStatus getStatus() {
        return status;
    }

    public void setStatus(ApplicationStatus status) {
        this.status = status;
    }
}
