package com.petspa.petbooking.controller;

import com.nimbusds.jose.JOSEException;
import com.petspa.petbooking.dto.request.*;
import com.petspa.petbooking.dto.response.AuthenticationResponse;
import com.petspa.petbooking.dto.response.IntrospectResponse;
import com.petspa.petbooking.dto.response.NguoiDungResponse;
import com.petspa.petbooking.entity.NguoiDung;
import com.petspa.petbooking.service.AuthenticationService;
import com.petspa.petbooking.service.PasswordResetService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.text.ParseException;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE,makeFinal = true)
public class AuthenticationController {
    AuthenticationService authenticationService;
     PasswordResetService passwordResetService;
    @PostMapping("/login")
    AuthenticationResponse authenticate(@RequestBody AuthenticationRequest request)
    {
       return authenticationService.Authenticated(request);
    }
    @PostMapping("/introspect")
    IntrospectResponse authenticate(@RequestBody IntrospectRequest request) throws ParseException, JOSEException {
        return authenticationService.introspect(request);
    }
    @PostMapping("/register")
    NguoiDungResponse Register(@RequestBody RegisterRequest request){
        System.out.println("DA VAO REGISTER");
        return authenticationService.Register(request);
    }
    @PostMapping("/oauth2/exchange")
    public AuthenticationResponse exchangeOAuth2(HttpServletRequest request) {

        HttpSession session = request.getSession(false);

        if (session == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Phiên đăng nhập không tồn tại"
            );
        }

        synchronized (session) {
            AuthenticationResponse result =
                    (AuthenticationResponse) session.getAttribute("oauth2Result");

            if (result == null) {
                throw new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Không tìm thấy thông tin đăng nhập"
                );
            }

            session.removeAttribute("oauth2Result");

            return result;
        }
    }
    @PostMapping("/forgot-password")
    public String forgotPassword(@RequestBody ForgotPasswordRequest request) {
        passwordResetService.forgotPassword(request.getEmail());

        return "Nếu tài khoản hợp lệ, OTP sẽ được gửi";
    }

    @PostMapping("/reset-password")
    public String resetPassword(@RequestBody ResetPasswordRequest request) {
        passwordResetService.resetPassword(
                request.getEmail(),
                request.getOtp(),
                request.getNewPassword()
        );

        return "Đổi mật khẩu thành công";
    }
    @PostMapping("/link-account")
    public NguoiDungResponse LinkAccount(HttpSession session,@RequestBody LinkAccountRequest request){
        return authenticationService.LinkAccount(session,request);

    }

}
