package com.jobtrackr.service;

import com.jobtrackr.dto.request.LoginRequest;
import com.jobtrackr.dto.request.RegisterRequest;
import com.jobtrackr.dto.response.AuthResponse;
import com.jobtrackr.entity.User;
import com.jobtrackr.exception.DuplicateEmailException;
import com.jobtrackr.repository.UserRepository;
import com.jobtrackr.security.JwtService;
import com.jobtrackr.security.UserPrincipal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private AuthService authService;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = new User(1L, "Vinayak", "vinayak@example.com", "encodedSecret", null);
    }

    @Test
    @DisplayName("Should successfully register a new user with hashed password and return JWT")
    void registerSuccess() {
        RegisterRequest req = new RegisterRequest("Vinayak", "vinayak@example.com", "PlainPassword123");

        when(userRepository.existsByEmail("vinayak@example.com")).thenReturn(false);
        when(passwordEncoder.encode("PlainPassword123")).thenReturn("encodedSecret");
        when(userRepository.save(any(User.class))).thenReturn(sampleUser);
        when(jwtService.generateToken(any(UserPrincipal.class))).thenReturn("mock-jwt-token");

        AuthResponse res = authService.register(req);

        assertNotNull(res);
        assertEquals("mock-jwt-token", res.getToken());
        assertEquals("vinayak@example.com", res.getUser().getEmail());
        assertEquals("Vinayak", res.getUser().getName());
        verify(userRepository).save(any(User.class));
    }

    @Test
    @DisplayName("Should throw DuplicateEmailException when registering already existing email")
    void registerDuplicateEmailThrowsException() {
        RegisterRequest req = new RegisterRequest("Vinayak", "vinayak@example.com", "PlainPassword123");

        when(userRepository.existsByEmail("vinayak@example.com")).thenReturn(true);

        assertThrows(DuplicateEmailException.class, () -> authService.register(req));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    @DisplayName("Should authenticate user and return token on valid login credentials")
    void loginSuccess() {
        LoginRequest req = new LoginRequest("vinayak@example.com", "PlainPassword123");
        UserPrincipal principal = UserPrincipal.create(sampleUser);
        Authentication auth = mock(Authentication.class);

        when(auth.getPrincipal()).thenReturn(principal);
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(auth);
        when(userRepository.findByEmail("vinayak@example.com")).thenReturn(Optional.of(sampleUser));
        when(jwtService.generateToken(principal)).thenReturn("mock-jwt-token");

        AuthResponse res = authService.login(req);

        assertNotNull(res);
        assertEquals("mock-jwt-token", res.getToken());
        assertEquals("vinayak@example.com", res.getUser().getEmail());
    }

    @Test
    @DisplayName("Should propagate BadCredentialsException when login fails")
    void loginInvalidCredentialsThrowsException() {
        LoginRequest req = new LoginRequest("vinayak@example.com", "WrongPassword");

        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
            .thenThrow(new BadCredentialsException("Bad credentials"));

        assertThrows(BadCredentialsException.class, () -> authService.login(req));
    }
}
