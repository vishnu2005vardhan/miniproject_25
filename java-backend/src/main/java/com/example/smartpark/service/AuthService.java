package com.example.smartpark.service;

import com.example.smartpark.dto.AuthRequest;
import com.example.smartpark.dto.AuthResponse;
import com.example.smartpark.dto.SignupRequest;
import com.example.smartpark.dto.UserDto;
import com.example.smartpark.entity.User;
import com.example.smartpark.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public AuthResponse signup(SignupRequest request) {
        try {
            // Check if user already exists
            if (userRepository.existsByEmail(request.getEmail())) {
                return new AuthResponse(false, "User with this email already exists");
            }

            // Create new user
            User user = new User();
            user.setName(request.getName());
            user.setEmail(request.getEmail());
            user.setPasswordHash(passwordEncoder.encode(request.getPassword()));

            User savedUser = userRepository.save(user);

            UserDto userDto = new UserDto(savedUser.getUserId(), savedUser.getName(), savedUser.getEmail());

            return new AuthResponse(true, "User registered successfully", userDto);

        } catch (Exception e) {
            return new AuthResponse(false, "Registration failed: " + e.getMessage());
        }
    }

    public AuthResponse login(AuthRequest request) {
        try {
            // Find user by email
            User user = userRepository.findByEmail(request.getEmail()).orElse(null);

            if (user == null) {
                return new AuthResponse(false, "Invalid email or password");
            }

            // Verify password
            if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
                return new AuthResponse(false, "Invalid email or password");
            }

            UserDto userDto = new UserDto(user.getUserId(), user.getName(), user.getEmail());

            return new AuthResponse(true, "Login successful", userDto);

        } catch (Exception e) {
            return new AuthResponse(false, "Login failed: " + e.getMessage());
        }
    }
}
