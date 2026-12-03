package com.petspa.petbooking.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.mail.MailSendException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestClientResponseException;

import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class EmailSenderService {
    private static final Logger log = LoggerFactory.getLogger(EmailSenderService.class);

    private final ObjectProvider<JavaMailSender> mailSender;
    private final RestClient brevoClient;
    private final String provider;
    private final String sender;
    private final String senderName;
    private final String brevoApiKey;

    public EmailSenderService(
            ObjectProvider<JavaMailSender> mailSender,
            RestClient.Builder restClientBuilder,
            @Value("${app.mail.provider:smtp}") String provider,
            @Value("${app.mail.from:}") String sender,
            @Value("${app.mail.from-name:MEOMEO}") String senderName,
            @Value("${app.mail.brevo-api-key:}") String brevoApiKey,
            @Value("${spring.mail.username:}") String smtpUsername) {
        this.mailSender = mailSender;
        this.provider = provider.trim().toLowerCase(Locale.ROOT);
        this.sender = (sender.isBlank() ? smtpUsername : sender).trim();
        this.senderName = senderName.isBlank() ? "MEOMEO" : senderName.trim();
        this.brevoApiKey = brevoApiKey.trim();
        if (!List.of("smtp", "brevo").contains(this.provider)) {
            throw new IllegalArgumentException("MAIL_PROVIDER chỉ nhận smtp hoặc brevo.");
        }
        if ("brevo".equals(this.provider)
                && (this.sender.isBlank() || this.brevoApiKey.isBlank())) {
            throw new IllegalArgumentException("Cần cấu hình MAIL_FROM và BREVO_API_KEY khi dùng Brevo.");
        }
        var requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(5000);
        requestFactory.setReadTimeout(10000);
        this.brevoClient = restClientBuilder.requestFactory(requestFactory).build();
    }
    @Async
    public void sendEmail(String to, String otp) {
        try {
            MimeMessage message = mailSender.getIfAvailable().createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setTo(to);
            helper.setSubject("MEOMEO | Mã xác thực đặt lại mật khẩu");
            helper.setText(buildOtpEmail(otp), true);

            var smtp = mailSender.getIfAvailable();
            smtp.send(message);
        } catch (MessagingException e) {
            throw new IllegalArgumentException("Không thể gửi OTP");
        }
    }

    public void sendMessage(String to, String subject, String content) {
        if ("brevo".equals(provider)) {
            sendWithBrevo(to, subject, content);
            return;
        }

        var smtp = mailSender.getIfAvailable();
        if (smtp == null || sender.isBlank()) {
            throw new MailSendException("Chưa cấu hình tài khoản gửi email SMTP.");
        }
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(sender);
        message.setTo(to);
        message.setSubject(subject);
        message.setText(content);
        smtp.send(message);
    }

    private void sendWithBrevo(String to, String subject, String content) {
        try {
            var response = brevoClient.post()
                    .uri("https://api.brevo.com/v3/smtp/email")
                    .header("api-key", brevoApiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .accept(MediaType.APPLICATION_JSON)
                    .body(Map.of(
                            "sender", Map.of("email", sender, "name", senderName),
                            "to", List.of(Map.of("email", to)),
                            "subject", subject,
                            "textContent", content))
                    .retrieve()
                    .toBodilessEntity();
            if (!response.getStatusCode().is2xxSuccessful()) {
                throw new MailSendException("Brevo chưa chấp nhận email (HTTP "
                        + response.getStatusCode().value() + ").");
            }
        } catch (RestClientResponseException exception) {
            int status = exception.getStatusCode().value();
            String hint = switch (status) {
                case 401 -> "Kiểm tra BREVO_API_KEY.";
                case 403 -> "Kiểm tra quyền Transactional email, trạng thái tài khoản và IP trên Brevo.";
                case 400 -> "Kiểm tra sender đã xác minh và địa chỉ email nhận trên Brevo.";
                case 429 -> "Đã vượt giới hạn gửi email của Brevo. Thử lại sau.";
                default -> "Kiểm tra trạng thái dịch vụ và cấu hình Brevo.";
            };
            log.warn("Brevo send failed: HTTP {}. API error: {}. {}",
                    status, brevoErrorDetails(exception, to, content), hint);
            throw new MailSendException("Không gửi được email qua Brevo (HTTP " + status + "). " + hint);
        } catch (RestClientException exception) {
            log.warn("Không kết nối được Brevo: {}", exception.getClass().getSimpleName());
            throw new MailSendException("Không kết nối được dịch vụ email Brevo. Vui lòng thử lại sau.");
        }
    }
    private String buildOtpEmail(String otp) {
        return """
        <!DOCTYPE html>
        <html lang="vi">
        <head>
            <meta charset="UTF-8">
        </head>

        <body style="
            margin:0;
            padding:24px 12px;
            background:#f7f7f7;
            font-family:Arial,sans-serif;
            color:#333333;
        ">

            <div style="
                max-width:480px;
                margin:auto;
                padding:30px;
                background:#ffffff;
                border:1px solid #eaeaea;
                border-radius:12px;
            ">

                <div style="text-align:center;">
                    <h1 style="
                        margin:0;
                        letter-spacing:4px;
                        font-size:26px;
                    ">
                        MEOMEO
                    </h1>

                    <p style="
                        color:#a18c62;
                        font-size:12px;
                        margin:6px 0;
                    ">
                        Pet Spa &amp; Care
                    </p>

                    <p style="
                        font-size:24px;
                        color:#c5a052;
                        margin:16px 0;
                    ">
                        ฅ(•ㅅ•❀)ฅ
                    </p>
                </div>

                <hr style="
                    border:0;
                    border-top:1px solid #ede6d8;
                    margin:24px 0;
                ">

                <h2 style="font-size:21px;">
                    Đặt lại mật khẩu
                </h2>

                <p style="font-size:14px;">
                    Xin chào bạn, 🐾
                </p>

                <p style="
                    font-size:14px;
                    line-height:1.8;
                    color:#666666;
                ">
                    Bạn vừa yêu cầu đặt lại mật khẩu cho
                    tài khoản MEOMEO. Hãy sử dụng mã
                    xác thực bên dưới để tiếp tục nhé!
                </p>

                <div style="
                    background:#fff8e7;
                    border-radius:8px;
                    text-align:center;
                    padding:22px 12px;
                    margin:24px 0;
                ">

                    <p style="
                        font-size:12px;
                        color:#9c844d;
                        margin:0;
                    ">
                        MÃ XÁC THỰC
                    </p>

                    <p style="
                        font-size:32px;
                        font-weight:bold;
                        letter-spacing:8px;
                        color:#806022;
                        margin:16px 0;
                    ">
                        %s
                    </p>

                    <p style="
                        font-size:12px;
                        color:#9c844d;
                        margin:0;
                    ">
                        Có hiệu lực trong 5 phút
                    </p>

                </div>

                <p style="
                    font-size:13px;
                    line-height:1.8;
                    color:#777777;
                ">
                    Không chia sẻ mã này với bất kỳ ai.
                    Nếu bạn không yêu cầu đặt lại mật khẩu,
                    hãy bỏ qua email này.
                </p>

                <p style="
                    font-size:14px;
                    line-height:1.8;
                    margin-top:24px;
                ">
                    Thân mến,<br>
                    <strong>MEOMEO Team ♡</strong>
                </p>

                <hr style="
                    border:0;
                    border-top:1px solid #ede6d8;
                    margin:24px 0;
                ">

                <div style="text-align:center;">
                    <p style="
                        font-size:20px;
                        color:#c5a052;
                        margin:8px 0;
                    ">
                        ฅ^•ﻌ•^ฅ
                    </p>

                    <p style="
                        font-size:11px;
                        color:#999999;
                    ">
                        Chăm sóc bằng cả yêu thương.
                    </p>
                </div>

            </div>

        </body>
        </html>
        """.formatted(otp);
    }

    private String brevoErrorDetails(RestClientResponseException exception, String to, String content) {
        try {
            // Only log error fields, never the full response or email request.
            var body = new ObjectMapper().readTree(exception.getResponseBodyAsString());
            String details = "code=" + body.path("code").asText("unknown")
                    + ", message=" + body.path("message").asText("No error message");
            for (String sensitive : List.of(brevoApiKey, content, to)) {
                if (!sensitive.isBlank()) {
                    details = details.replace(sensitive, "[REDACTED]");
                }
            }
            details = details.replaceAll("[\\r\\n\\t]", " ")
                    .replaceAll("[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}", "[EMAIL]")
                    .replaceAll("(?<!\\d)\\d{4,8}(?!\\d)", "[REDACTED]");
            return details.substring(0, Math.min(details.length(), 1500));
        } catch (Exception ignored) {
            return "Response is not readable JSON; raw body omitted";
        }
    }
}
