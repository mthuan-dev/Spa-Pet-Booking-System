package com.petspa.petbooking.service;

import com.nimbusds.jose.*;
import com.nimbusds.jose.crypto.MACSigner;
import com.nimbusds.jose.crypto.MACVerifier;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import com.petspa.petbooking.dto.request.*;
import com.petspa.petbooking.dto.response.AuthenticationResponse;
import com.petspa.petbooking.dto.response.IntrospectResponse;
import com.petspa.petbooking.dto.response.NguoiDungResponse;
import com.petspa.petbooking.entity.NguoiDung;
import com.petspa.petbooking.entity.enums.NhaCungCap;
import com.petspa.petbooking.entity.enums.VaiTro;
import com.petspa.petbooking.mapper.NguoidungMapper;
import com.petspa.petbooking.repository.NguoiDungRepository;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.experimental.NonFinal;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.text.ParseException;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE,makeFinal = true)
public class AuthenticationService {
    NguoiDungRepository nguoiDungRepository;
    private final NguoidungMapper nguoidungMapper;
    private final SecureRandom secureRandom = new SecureRandom();
    private final PasswordEncoder passwordEncoder;

    @NonFinal
    @Value("${jwt.signerKey}")
    protected String SIGNER_KEY;

    public AuthenticationResponse Authenticated(AuthenticationRequest request) {
        var user = nguoiDungRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email hoặc mật khẩu không chính xác."));
        if (!Integer.valueOf(1).equals(user.getTrangThai()) || user.getMatKhau() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Tài khoản không hợp lệ.");
        }
        boolean result = passwordEncoder.matches(request.getPassword(), user.getMatKhau());
        if (!result) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email hoặc mật khẩu không chính xác.");
        } else {
            var AccessToken = generateToken(user);

            return AuthenticationResponse.builder()
                    .authentication(true)
                    .token(AccessToken)
                    .user(nguoidungMapper.toUserResponse(user))
                    .build();
        }

    }
    public NguoiDungResponse Register(RegisterRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        if (nguoiDungRepository.findByEmail(email).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email đã tồn tại.");
        }
        String phone = request.getPhone() == null ? null : request.getPhone().trim();
        if (phone != null && phone.isEmpty()) {
            phone = null;
        }
        if (phone != null && nguoiDungRepository.existsBySoDienThoai(phone)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Số điện thoại đã được sử dụng.");
        }
        NguoiDung user = new NguoiDung();
        user.setHoTen(request.getFullname().trim());
        user.setEmail(email);
        user.setMatKhau(
                passwordEncoder.encode(request.getPassword())
        );
        user.setSoDienThoai(phone);
        user.setVaiTro(VaiTro.CUSTOMER);
        user.setNhaCungCap(NhaCungCap.LOCAL);
        user.setTrangThai(1);
        user.setNgayTao(LocalDateTime.now());
        return nguoidungMapper.toUserResponse(nguoiDungRepository.save(user));
    }

    public NguoiDung RegisterGoogle(GoogleAuthenticationRequest request){
        NguoiDung user = new NguoiDung();
        user.setHoTen(request.getFullname());
        user.setEmail(request.getEmail());
        user.setVaiTro(VaiTro.CUSTOMER);
        user.setNhaCungCap(NhaCungCap.GOOGLE);
        user.setGoogleId(request.getGoogleId());
        user.setTrangThai(1);
        user.setNgayTao(LocalDateTime.now());
        return nguoiDungRepository.save(user);
    }

    private String generateToken(NguoiDung user) {
        JWSHeader header = new JWSHeader(JWSAlgorithm.HS512);
        JWTClaimsSet jwtClaimsSet = new JWTClaimsSet.Builder()
                .subject(user.getEmail())
                .claim("userId", user.getMaNguoiDung())
                .issuer("Spa-Pet")
                .issueTime(new Date())
                .claim("scope", buildScope(user))
                .expirationTime(new Date(Instant.now().plus(1, ChronoUnit.HOURS).toEpochMilli()))
                .build();
        Payload payload = new Payload(jwtClaimsSet.toJSONObject());

        JWSObject jwsObject = new JWSObject(header, payload);
        try {
            jwsObject.sign(new MACSigner(SIGNER_KEY.getBytes()));
            return jwsObject.serialize();
        } catch (JOSEException e) {
            throw new RuntimeException(e);
        }
    }

    public IntrospectResponse introspect(IntrospectRequest request) throws ParseException, JOSEException {
        var token = request.getToken();
        JWSVerifier verifier = new MACVerifier(SIGNER_KEY.getBytes());

        SignedJWT signedJWT;
        try {
            signedJWT = SignedJWT.parse(token);
        } catch (ParseException exception) {
            return IntrospectResponse.builder().valid(false).build();
        }
        if (!JWSAlgorithm.HS512.equals(signedJWT.getHeader().getAlgorithm())) {
            return IntrospectResponse.builder().valid(false).build();
        }

        var claims = signedJWT.getJWTClaimsSet();
        var tokenScope = claims.getStringClaim("scope");
        Date expriredtime = claims.getExpirationTime();
        var verified = signedJWT.verify(verifier);
        boolean active = verified && expriredtime != null && expriredtime.after(new Date())
                && nguoiDungRepository.findByEmail(claims.getSubject())
                .filter(user -> Integer.valueOf(1).equals(user.getTrangThai())
                        && user.getVaiTro().name().equals(tokenScope))
                .isPresent();

        return IntrospectResponse.builder()
                .valid(active)
                .build();


    }

    private String buildScope(NguoiDung user) {
        // scope : ADMIN || CUSTOMER
        return user.getVaiTro().name();

    }
    public String generateOtp() {
        return String.format("%06d", secureRandom.nextInt(1000000));
    }

    public AuthenticationResponse authenticateGoogle(GoogleAuthenticationRequest request) {
        NguoiDung newUser;
        if (!request.isEmail_verifed())
       {
            throw new IllegalArgumentException("email không hợp lệ");
       }
       else if(request.getEmail() == null || request.getEmail().isBlank()){
           throw new IllegalArgumentException("email không tồn tại");
       }
       else if(request.getGoogleId()== null ||request.getGoogleId().isBlank())
       {
           throw new IllegalArgumentException("Google Id không hợp lệ");
       }
       Optional<NguoiDung> user = nguoiDungRepository.findByGoogleId(request.getGoogleId());
        if (user.isPresent()) {
           newUser= user.get();
        }
        else{
            Optional<NguoiDung> user2 = nguoiDungRepository.findByEmail(request.getEmail());
            if(user2.isPresent()){
                NguoiDung existingUser = user2.get();
                requireActive(existingUser);
                if(existingUser.getGoogleId()!= null)
                {
                    throw new IllegalArgumentException("Tài khoản đã liên kết với gmail khác");
                }
                return AuthenticationResponse.builder()
                        .authentication(false)
                        .RequireLink(true)
                        .build();
            }
            else{
               newUser= RegisterGoogle(request);
            }
        }
        requireActive(newUser);
        var AccessToken = generateToken(newUser);
        return AuthenticationResponse.builder()
                .authentication(true)
                .token(AccessToken)
                .user(nguoidungMapper.toUserResponse(newUser))
                .build();
    }
    public AuthenticationResponse linkGoogleAccount(String email, String googleId, String password) {
        NguoiDung user = nguoiDungRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        requireActive(user);
        if (user.getGoogleId() != null || user.getMatKhau() == null
                || !passwordEncoder.matches(password, user.getMatKhau())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                    "Không thể liên kết tài khoản. Kiểm tra mật khẩu rồi đăng nhập Google lại.");
        }
        user.setGoogleId(googleId);
        nguoiDungRepository.save(user);
        return AuthenticationResponse.builder()
                .authentication(true)
                .token(generateToken(user))
                .user(nguoidungMapper.toUserResponse(user))
                .build();
    }

    private void requireActive(NguoiDung user) {
        if (!Integer.valueOf(1).equals(user.getTrangThai())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Tài khoản không hoạt động.");
        }
    }
}
