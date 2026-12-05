package com.petspa.petbooking.controller;

import com.nimbusds.jose.JOSEException;
import com.petspa.petbooking.dto.request.*;
import com.petspa.petbooking.dto.response.AuthenticationResponse;
import com.petspa.petbooking.dto.response.IntrospectResponse;
import com.petspa.petbooking.dto.response.NguoiDungResponse;
import com.petspa.petbooking.security.OAuth2HandoffService;
import com.petspa.petbooking.service.AuthenticationService;
import com.petspa.petbooking.service.PasswordResetService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.text.ParseException;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE,makeFinal = true)
public class AuthenticationController {
    AuthenticationService authenticationService;
    PasswordResetService passwordResetService;
    OAuth2HandoffService handoffs;
    @PostMapping("/login")
    AuthenticationResponse authenticate(@Valid @RequestBody AuthenticationRequest request)
    {
       return authenticationService.Authenticated(request);
    }
    @PostMapping("/introspect")
    IntrospectResponse authenticate(@Valid @RequestBody IntrospectRequest request) throws ParseException, JOSEException {
        return authenticationService.introspect(request);
    }
    @PostMapping("/register")
    NguoiDungResponse Register(@Valid @RequestBody RegisterRequest request){
        return authenticationService.Register(request);
    }
    public record OAuth2Exchange(@NotBlank @Size(max = 128) String code,
                                 @NotBlank @Size(min = 43, max = 43) String verifier) {}

    @PostMapping("/oauth2/exchange")
    public AuthenticationResponse exchangeOAuth2(@Valid @RequestBody OAuth2Exchange request) {
        return handoffs.exchange(request.code(), request.verifier());
    }
    @PostMapping("/forgot-password")
    public String forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        passwordResetService.forgotPassword(request.getEmail());

        return "Nếu tài khoản hợp lệ, OTP sẽ được gửi";
    }

    @PostMapping("/reset-password")
    public String resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        passwordResetService.resetPassword(
                request.getEmail(),
                request.getOtp(),
                request.getNewPassword()
        );

        return "Đổi mật khẩu thành công";
    }
    @PostMapping("/link-account")
    public AuthenticationResponse LinkAccount(@Valid @RequestBody LinkAccountRequest request){
        return handoffs.link(request.getCode(), request.getVerifier(), request.getPassword());
    }

}
