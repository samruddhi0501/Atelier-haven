package com.interiordesign.util;

import java.math.BigDecimal;
import java.util.regex.Pattern;

/**
 * Server-side input validation and sanitization helpers.
 */
public final class ValidationUtil {

    private static final Pattern EMAIL_PATTERN =
        Pattern.compile("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");
    private static final Pattern PHONE_PATTERN =
        Pattern.compile("^[+0-9()\\s-]{7,25}$");

    private ValidationUtil() {
    }

    public static boolean isBlank(String val) {
        return val == null || val.trim().isEmpty();
    }

    public static String trimOrEmpty(String val) {
        return val == null ? "" : val.trim();
    }

    public static boolean isValidEmail(String email) {
        return email != null && EMAIL_PATTERN.matcher(email.trim()).matches();
    }

    public static boolean isValidPhone(String phone) {
        return phone != null && PHONE_PATTERN.matcher(phone.trim()).matches();
    }

    public static int parsePositiveInt(String val, int fallback) {
        try {
            int parsed = Integer.parseInt(val.trim());
            return parsed > 0 ? parsed : fallback;
        } catch (Exception e) {
            return fallback;
        }
    }

    public static int parseNonNegativeInt(String val, int fallback) {
        try {
            int parsed = Integer.parseInt(val.trim());
            return parsed >= 0 ? parsed : fallback;
        } catch (Exception e) {
            return fallback;
        }
    }

    public static BigDecimal parseNonNegativeDecimal(String val) {
        try {
            BigDecimal bd = new BigDecimal(val.trim());
            return bd.compareTo(BigDecimal.ZERO) >= 0 ? bd : null;
        } catch (Exception e) {
            return null;
        }
    }
}
