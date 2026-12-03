package com.jobtrackr.controller;

import com.jobtrackr.dto.response.DashboardResponse;
import com.jobtrackr.security.UserPrincipal;
import com.jobtrackr.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/summary")
    public ResponseEntity<DashboardResponse> getSummary(@AuthenticationPrincipal UserPrincipal principal) {
        DashboardResponse summary = dashboardService.getSummary(principal.getId());
        return ResponseEntity.ok(summary);
    }
}
