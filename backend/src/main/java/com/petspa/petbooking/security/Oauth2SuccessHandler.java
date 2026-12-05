package com.petspa.petbooking.security;

import com.petspa.petbooking.dto.request.GoogleAuthenticationRequest;
import com.petspa.petbooking.dto.response.AuthenticationResponse;
import com.petspa.petbooking.service.AuthenticationService;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
public class Oauth2SuccessHandler implements AuthenticationSuccessHandler {
    @Autowired
    private AuthenticationService authenticationService;
    @Autowired
    private OAuth2HandoffService handoffs;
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

        try {
            AuthenticationResponse result = authenticationService.authenticateGoogle(user);
            HttpSession session = request.getSession(false);
            String challenge = session == null ? null : (String) session.getAttribute("OAUTH2_APP_CHALLENGE");
            String code = handoffs.issue(result, email, googleid, challenge);
            if (session != null) {
                session.invalidate();
            }
            String path = result.isRequireLink() ? "/auth/link-google" : "/oauth2/callback";
            response.sendRedirect(frontendUrl.replaceAll("/+$", "") + path + "#code=" + code);
        } catch (org.springframework.web.server.ResponseStatusException | IllegalArgumentException exception) {
            response.sendRedirect(frontendUrl.replaceAll("/+$", "") + "/login?error=google");
        }

    }
}
