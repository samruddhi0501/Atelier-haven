package com.interiordesign.util;

import java.io.IOException;
import java.io.InputStream;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.Properties;

/**
 * Centralized JDBC connection factory for MySQL 8.x.
 * Reads credentials from environment variables (IDOT_DB_URL, IDOT_DB_USER, IDOT_DB_PASSWORD)
 * or classpath db.properties.
 */
public final class DBConnection {

    private static final String DEFAULT_URL =
        "jdbc:mysql://localhost:3306/interior_design_tracker?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC";
    private static final Properties PROPS = new Properties();

    static {
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
        } catch (ClassNotFoundException e) {
            throw new ExceptionInInitializerError("MySQL JDBC Driver not found: " + e.getMessage());
        }
        try (InputStream is = DBConnection.class.getClassLoader().getResourceAsStream("db.properties")) {
            if (is != null) {
                PROPS.load(is);
            }
        } catch (IOException ignored) {
            // Fall back to environment variables
        }
    }

    private DBConnection() {
    }

    public static Connection getConnection() throws SQLException {
        String url = resolve("IDOT_DB_URL", "db.url", DEFAULT_URL);
        String user = resolve("IDOT_DB_USER", "db.user", "root");
        String password = resolve("IDOT_DB_PASSWORD", "db.password", "");
        return DriverManager.getConnection(url, user, password);
    }

    private static String resolve(String envKey, String propKey, String fallback) {
        String envVal = System.getenv(envKey);
        if (envVal != null && !envVal.trim().isEmpty()) {
            return envVal.trim();
        }
        String propVal = PROPS.getProperty(propKey);
        if (propVal != null && !propVal.trim().isEmpty()) {
            return propVal.trim();
        }
        return fallback;
    }
}
