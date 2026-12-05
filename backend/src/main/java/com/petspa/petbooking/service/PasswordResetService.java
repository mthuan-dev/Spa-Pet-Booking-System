package com.petspa.petbooking.service;

import com.petspa.petbooking.entity.enums.NhaCungCap;
import com.petspa.petbooking.repository.NguoiDungRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Locale;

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
        email = email.trim().toLowerCase(Locale.ROOT);
        expiryMap.entrySet().removeIf(entry -> {
            if (entry.getValue().isBefore(LocalDateTime.now())) {
                otpMap.remove(entry.getKey());
                return true;
            }
            return false;
        });
        var user = nguoiDungRepository.findByEmail(email).orElse(null);

        if (user == null || user.getNhaCungCap() != NhaCungCap.LOCAL
                || !Integer.valueOf(1).equals(user.getTrangThai())) {
            return;
        }

        String otp = generateOtp();

        emailService.sendOtp(email, otp);

        otpMap.put(email, otp);
        expiryMap.put(email, LocalDateTime.now().plusMinutes(5));
    }

    public synchronized void resetPassword(
            String email,
            String otp,
            String newPassword
    ) {
        email = email.trim().toLowerCase(Locale.ROOT);
        String savedOtp = otpMap.get(email);

        if (savedOtp == null || !savedOtp.equals(otp)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "OTP không hợp lệ");
        }

        if (LocalDateTime.now().isAfter(expiryMap.get(email))) {
            otpMap.remove(email);
            expiryMap.remove(email);
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "OTP đã hết hạn");
        }

        var user = nguoiDungRepository.findByEmail(email).orElse(null);

        if (user == null || user.getNhaCungCap() != NhaCungCap.LOCAL
                || !Integer.valueOf(1).equals(user.getTrangThai())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tài khoản không hợp lệ");
        }

        if (newPassword == null || newPassword.length() < 8) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Mật khẩu quá ngắn");
        }

        user.setMatKhau(passwordEncoder.encode(newPassword));

        nguoiDungRepository.save(user);

        otpMap.remove(email);
        expiryMap.remove(email);
    }
}
