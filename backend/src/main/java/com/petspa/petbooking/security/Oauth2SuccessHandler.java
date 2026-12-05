package com.petspa.petbooking.security;

import com.petspa.petbooking.dto.request.GoogleAuthenticationRequest;
import com.petspa.petbooking.dto.request.RegisterRequest;
import com.petspa.petbooking.dto.response.AuthenticationResponse;
import com.petspa.petbooking.dto.response.NguoiDungResponse;
import com.petspa.petbooking.entity.NguoiDung;
import com.petspa.petbooking.service.AuthenticationService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Component
public class Oauth2SuccessHandler implements AuthenticationSuccessHandler {
    @Autowired
    private AuthenticationService authenticationService;
    @Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;
    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication) throws IOException, ServletException
    {
        OAuth2User google = (OAuth2User) authentication.getPrincipal();
        GoogleAuthenticationRequest user = new GoogleAuthenticationRequest();
        String email = google.getAttribute("email");
        String name= google.getAttribute("name");
        String googleid = google.getAttribute("sub");
        Boolean email_verified = google.getAttribute("email_verified");
        user.setEmail(email);
        user.setFullname(name);
        user.setGoogleId(googleid);
        user.setEmail_verifed(Boolean.TRUE.equals(email_verified));

       AuthenticationResponse userResponse = authenticationService.authenticateGoogle(user);
       if(userResponse.isRequireLink())
       {
           HttpSession session = request.getSession();
           session.setAttribute("LINK_EMAIL",email);
           session.setAttribute("LINK_GOOGLEID",googleid);
           response.sendRedirect(frontendUrl.replaceAll("/+$", "") + "/auth/link-google");
           return;
       }
        String token = userResponse.getToken();
        NguoiDungResponse nguoidung = userResponse.getUser();
        Boolean Authenticated = userResponse.isAuthentication();
        request.getSession().setAttribute("oauth2Result", userResponse);
        response.sendRedirect(frontendUrl.replaceAll("/+$", "") + "/oauth2/callback");

    }
}
