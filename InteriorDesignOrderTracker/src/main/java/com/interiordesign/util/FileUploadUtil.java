package com.interiordesign.util;

import javax.servlet.ServletContext;
import javax.servlet.http.Part;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

/**
 * Validates and safely persists uploaded design/product images.
 */
public final class FileUploadUtil {

    private static final Set<String> ALLOWED_EXTENSIONS =
        new HashSet<>(Arrays.asList(".jpg", ".jpeg", ".png", ".webp"));
    private static final Set<String> ALLOWED_MIME_TYPES =
        new HashSet<>(Arrays.asList("image/jpeg", "image/png", "image/webp"));
    private static final long MAX_FILE_BYTES = 5L * 1024L * 1024L; // 5 MB

    private FileUploadUtil() {
    }

    /**
     * Saves an uploaded image part under webapp /assets/images/uploads and returns its web-relative URL.
     * Returns null if no file was selected; throws IllegalArgumentException on invalid type or size.
     */
    public static String saveImageUpload(Part part, ServletContext context) throws IOException {
        if (part == null || part.getSize() == 0) {
            return null;
        }
        if (part.getSize() > MAX_FILE_BYTES) {
            throw new IllegalArgumentException("Image size must not exceed 5 MB.");
        }

        String contentType = part.getContentType();
        if (contentType == null || !ALLOWED_MIME_TYPES.contains(contentType.toLowerCase())) {
            throw new IllegalArgumentException("Only JPG, PNG, and WEBP image files are permitted.");
        }

        String submittedName = part.getSubmittedFileName();
        if (submittedName == null || submittedName.trim().isEmpty()) {
            return null;
        }

        int dotIndex = submittedName.lastIndexOf('.');
        String ext = dotIndex >= 0 ? submittedName.substring(dotIndex).toLowerCase() : "";
        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw new IllegalArgumentException("Invalid file extension. Allowed: .jpg, .jpeg, .png, .webp");
        }

        String realBase = context.getRealPath("/assets/images/uploads");
        if (realBase == null) {
            realBase = System.getProperty("java.io.tmpdir") + File.separator + "idot-uploads";
        }
        File uploadDir = new File(realBase);
        if (!uploadDir.exists() && !uploadDir.mkdirs()) {
            throw new IOException("Unable to create image upload directory.");
        }

        String safeFileName = UUID.randomUUID().toString() + ext;
        File destination = new File(uploadDir, safeFileName);
        String canonicalDir = uploadDir.getCanonicalPath();
        String canonicalDest = destination.getCanonicalPath();
        if (!canonicalDest.startsWith(canonicalDir + File.separator)) {
            throw new SecurityException("Invalid upload path.");
        }

        try (InputStream in = part.getInputStream()) {
            Files.copy(in, destination.toPath(), StandardCopyOption.REPLACE_EXISTING);
        }

        return "/assets/images/uploads/" + safeFileName;
    }
}
