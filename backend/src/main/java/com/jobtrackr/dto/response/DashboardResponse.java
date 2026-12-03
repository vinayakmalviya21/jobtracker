package com.jobtrackr.dto.response;

import java.util.ArrayList;
import java.util.List;

public class DashboardResponse {

    private long totalApplications;
    private long applied;
    private long assessment;
    private long interview;
    private long selected;
    private long rejected;
    private List<UpcomingInterviewResponse> upcomingInterviews = new ArrayList<>();

    public DashboardResponse() {
    }

    public DashboardResponse(long totalApplications, long applied, long assessment, long interview,
                             long selected, long rejected, List<UpcomingInterviewResponse> upcomingInterviews) {
        this.totalApplications = totalApplications;
        this.applied = applied;
        this.assessment = assessment;
        this.interview = interview;
        this.selected = selected;
        this.rejected = rejected;
        this.upcomingInterviews = upcomingInterviews != null ? upcomingInterviews : new ArrayList<>();
    }

    public long getTotalApplications() {
        return totalApplications;
    }

    public void setTotalApplications(long totalApplications) {
        this.totalApplications = totalApplications;
    }

    public long getApplied() {
        return applied;
    }

    public void setApplied(long applied) {
        this.applied = applied;
    }

    public long getAssessment() {
        return assessment;
    }

    public void setAssessment(long assessment) {
        this.assessment = assessment;
    }

    public long getInterview() {
        return interview;
    }

    public void setInterview(long interview) {
        this.interview = interview;
    }

    public long getSelected() {
        return selected;
    }

    public void setSelected(long selected) {
        this.selected = selected;
    }

    public long getRejected() {
        return rejected;
    }

    public void setRejected(long rejected) {
        this.rejected = rejected;
    }

    public List<UpcomingInterviewResponse> getUpcomingInterviews() {
        return upcomingInterviews;
    }

    public void setUpcomingInterviews(List<UpcomingInterviewResponse> upcomingInterviews) {
        this.upcomingInterviews = upcomingInterviews;
    }
}
