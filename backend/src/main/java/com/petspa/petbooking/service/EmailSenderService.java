package com.petspa.petbooking.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailPreparationException;
import org.springframework.mail.MailSendException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.io.UnsupportedEncodingException;
import java.nio.charset.StandardCharsets;

@Service
public class EmailSenderService {
    private final JavaMailSender mailSender;
    private final String sender;
    private final String senderName;

    public EmailSenderService(
            JavaMailSender mailSender,
            @Value("${app.mail.from:}") String sender,
            @Value("${app.mail.from-name:MEOMEO}") String senderName) {
        this.mailSender = mailSender;
        this.sender = sender.trim();
        this.senderName = senderName.isBlank() ? "MEOMEO" : senderName.trim();
    }

    // Complete SMTP submission before the password-reset service stores the OTP.
    public void sendOtp(String to, String otp) {
        send(to, "MEOMEO | Mã xác thực đặt lại mật khẩu", buildOtpEmail(otp), true);
    }

    public void sendMessage(String to, String subject, String content) {
        send(to, subject, content, false);
    }

    private void send(String to, String subject, String content, boolean html) {
        if (sender.isBlank()) {
            throw new MailSendException("Chưa cấu hình MAIL_FROM bằng địa chỉ gửi đã xác minh trên Brevo.");
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, StandardCharsets.UTF_8.name());
            helper.setValidateAddresses(true);
            helper.setFrom(sender, senderName);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(content, html);
            mailSender.send(message);
        } catch (MessagingException | UnsupportedEncodingException exception) {
            throw new MailPreparationException("Không thể tạo nội dung email.", exception);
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

}
