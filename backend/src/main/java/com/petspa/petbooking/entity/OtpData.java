package com.petspa.petbooking.entity;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class OtpData {
    private String otpHash;
    private LocalDateTime expiredAt;}
