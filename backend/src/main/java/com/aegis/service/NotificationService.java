package com.aegis.service;

import com.aegis.entity.DisasterAlert;
import com.aegis.entity.Notification;
import com.aegis.entity.User;
import com.aegis.entity.UserProfile;
import com.aegis.repository.NotificationRepository;
import com.aegis.repository.UserProfileRepository;
import com.aegis.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final JavaMailSender mailSender;
    private final String smtpHost;
    private final String fromEmail;
    private final String smsProvider;

    public NotificationService(
            NotificationRepository notificationRepository,
            UserRepository userRepository,
            UserProfileRepository profileRepository,
            @Autowired(required = false) JavaMailSender mailSender,
            @Value("${spring.mail.host:}") String smtpHost,
            @Value("${aegis.notifications.from-email:alerts@aegis-ai.local}") String fromEmail,
            @Value("${aegis.notifications.sms-provider:}") String smsProvider
    ) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.mailSender = mailSender;
        this.smtpHost = smtpHost;
        this.fromEmail = fromEmail;
        this.smsProvider = smsProvider;
    }

    public void dispatchAlertNotifications(DisasterAlert alert) {
        List<User> users = userRepository.findAll();
        for (User user : users) {
            if (!user.isEnabled()) continue;
            UserProfile profile = profileRepository.findByUserId(user.getId()).orElse(null);

            if (profile == null || profile.isNotificationInApp()) {
                Notification inApp = new Notification();
                inApp.setUser(user);
                inApp.setAlert(alert);
                inApp.setChannel("IN_APP");
                inApp.setTitle("[" + alert.getSeverity() + "] " + alert.getTitle());
                inApp.setMessage(alert.getMessage());
                inApp.setDeliveryStatus("SENT");
                notificationRepository.save(inApp);
            }

            if (profile != null && profile.isNotificationEmail()) {
                Notification emailNotif = new Notification();
                emailNotif.setUser(user);
                emailNotif.setAlert(alert);
                emailNotif.setChannel("EMAIL");
                emailNotif.setTitle("AEGIS AI Alert: " + alert.getTitle());
                emailNotif.setMessage(alert.getMessage());
                if (smtpHost == null || smtpHost.isBlank() || mailSender == null) {
                    emailNotif.setDeliveryStatus("NOT_CONFIGURED");
                    emailNotif.setErrorMessage("SMTP host not configured; email not sent.");
                } else {
                    try {
                        SimpleMailMessage msg = new SimpleMailMessage();
                        msg.setFrom(fromEmail);
                        msg.setTo(user.getEmail());
                        msg.setSubject("[AEGIS AI - " + alert.getSeverity() + "] " + alert.getTitle());
                        msg.setText(alert.getMessage());
                        mailSender.send(msg);
                        emailNotif.setDeliveryStatus("SENT");
                    } catch (Exception ex) {
                        emailNotif.setDeliveryStatus("FAILED");
                        emailNotif.setErrorMessage(ex.getMessage());
                    }
                }
                notificationRepository.save(emailNotif);
            }

            if (profile != null && profile.isNotificationSms() && user.getPhone() != null && !user.getPhone().isBlank()) {
                Notification smsNotif = new Notification();
                smsNotif.setUser(user);
                smsNotif.setAlert(alert);
                smsNotif.setChannel("SMS");
                smsNotif.setTitle("SMS Alert: " + alert.getTitle());
                smsNotif.setMessage(alert.getMessage());
                if (smsProvider == null || smsProvider.isBlank()) {
                    smsNotif.setDeliveryStatus("NOT_CONFIGURED");
                    smsNotif.setErrorMessage("SMS provider credentials not configured; SMS not sent.");
                } else {
                    smsNotif.setDeliveryStatus("NOT_CONFIGURED");
                    smsNotif.setErrorMessage("SMS provider integration requires valid account SID/token.");
                }
                notificationRepository.save(smsNotif);
            }
        }
    }
}
