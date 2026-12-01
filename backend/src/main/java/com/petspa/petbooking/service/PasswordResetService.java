package com.petspa.petbooking.service;

import com.petspa.petbooking.entity.NguoiDung;
import com.petspa.petbooking.repository.NguoiDungRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class PasswordResetService {

    private final EmailSenderService emailService;
    private final NguoiDungRepository nguoiDungRepository;
    private final PasswordEncoder passwordEncoder;

    private final Map<String, String> otpMap = new HashMap<>();
    private final Map<String, LocalDateTime> expiryMap = new HashMap<>();

    private String generateOtp() {
        return String.valueOf(
                100000 + new SecureRandom().nextInt(900000)
        );
    }

    public synchronized void forgotPassword(String email) {

        var user = nguoiDungRepository.findByEmail(email).get();

        if (user == null ||
                !"LOCAL".equals(String.valueOf(user.getNhaCungCap()))) {
            return;
        }

        String otp = generateOtp();

        emailService.sendEmail(email, otp);

        otpMap.put(email, otp);
        expiryMap.put(email, LocalDateTime.now().plusMinutes(5));
    }

    public synchronized void resetPassword(
            String email,
            String otp,
            String newPassword
    ) {

        String savedOtp = otpMap.get(email);

        if (savedOtp == null || !savedOtp.equals(otp)) {
            throw new IllegalArgumentException("OTP không hợp lệ");
        }

        if (LocalDateTime.now().isAfter(expiryMap.get(email))) {
            throw new IllegalArgumentException("OTP đã hết hạn");
        }

        var user = nguoiDungRepository.findByEmail(email).get();

        if (user == null ||
                !"LOCAL".equals(String.valueOf(user.getNhaCungCap()))) {
            throw new IllegalArgumentException("Tài khoản không hợp lệ");
        }

        if (newPassword == null || newPassword.length() < 8) {
            throw new IllegalArgumentException("Mật khẩu quá ngắn");
        }

        user.setMatKhau(passwordEncoder.encode(newPassword));

        nguoiDungRepository.save(user);

        otpMap.remove(email);
        expiryMap.remove(email);
    }
}