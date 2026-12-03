package com.jobtrackr.dto.request;

import com.jobtrackr.enums.ApplicationStatus;
import com.jobtrackr.enums.JobType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public class ApplicationRequest {

    @NotBlank(message = "Company name is required")
    @Size(max = 150, message = "Company name cannot exceed 150 characters")
    private String companyName;

    @NotBlank(message = "Job role is required")
    @Size(max = 150, message = "Job role cannot exceed 150 characters")
    private String jobRole;

    @Size(max = 150, message = "Job location cannot exceed 150 characters")
    private String jobLocation;

    @NotNull(message = "Job type is required")
    private JobType jobType;

    @NotNull(message = "Application date is required")
    private LocalDate applicationDate;

    @NotNull(message = "Status is required")
    private ApplicationStatus status;

    private LocalDate interviewDate;

    private String notes;

    public ApplicationRequest() {
    }

    public ApplicationRequest(String companyName, String jobRole, String jobLocation, JobType jobType,
                              LocalDate applicationDate, ApplicationStatus status, LocalDate interviewDate, String notes) {
        this.companyName = companyName;
        this.jobRole = jobRole;
        this.jobLocation = jobLocation;
        this.jobType = jobType;
        this.applicationDate = applicationDate;
        this.status = status;
        this.interviewDate = interviewDate;
        this.notes = notes;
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

    public String getJobLocation() {
        return jobLocation;
    }

    public void setJobLocation(String jobLocation) {
        this.jobLocation = jobLocation;
    }

    public JobType getJobType() {
        return jobType;
    }

    public void setJobType(JobType jobType) {
        this.jobType = jobType;
    }

    public LocalDate getApplicationDate() {
        return applicationDate;
    }

    public void setApplicationDate(LocalDate applicationDate) {
        this.applicationDate = applicationDate;
    }

    public ApplicationStatus getStatus() {
        return status;
    }

    public void setStatus(ApplicationStatus status) {
        this.status = status;
    }

    public LocalDate getInterviewDate() {
        return interviewDate;
    }

    public void setInterviewDate(LocalDate interviewDate) {
        this.interviewDate = interviewDate;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
