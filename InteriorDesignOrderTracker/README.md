# Interior Design Order Tracker

Full-stack Java MVC web application built with **Java 17, Servlets, JSP, JSTL, JDBC, MySQL 8, BCrypt, and Apache Tomcat 9**.

## Architecture Overview

- **Backend (`src/main/java/com/interiordesign/`)**:
  - `util/DBConnection.java`: Centralized MySQL JDBC connection factory reading `IDOT_DB_URL`, `IDOT_DB_USER`, `IDOT_DB_PASSWORD`, or `src/main/resources/db.properties`.
  - `util/PasswordUtil.java`: BCrypt password hashing & verification (`jbcrypt`).
  - `util/FileUploadUtil.java`: Validated `.jpg/.png/.webp` image upload handling (<= 5 MB, canonical path confinement).
  - `filter/`: `AdminAuthFilter` (`/admin/*`), `ClientAuthFilter` (`/client/*`), and `CharacterEncodingFilter`.
  - `dao/`: Full `PreparedStatement` CRUD & atomic JDBC transactions (`OrderDAO.placeOrderFromCart`, `WorkOrderDAO`, `PaymentDAO`, `CartDAO`, `WishlistDAO`, `ClientDAO`, `DesignDAO`, `ProductDAO`, `CategoryDAO`, `AdminDAO`).
  - `controller/`: Separate Admin & Client Servlets sharing the single `interior_design_tracker` MySQL database.
- **Database (`database/interior_design_tracker.sql`)**:
  - 12 normalized InnoDB tables with foreign keys, unique constraints, indexes, and sample seed data.

## Prerequisites

1. **Java JDK 17** (or JDK 11+)
2. **Apache Maven 3.8+**
3. **MySQL Server 8.0+**
4. **Apache Tomcat 9.0.x**

## Step 1: Set Up MySQL Database

```bash
mysql -u root -p < database/interior_design_tracker.sql
```

This creates the `interior_design_tracker` database, all 12 tables, and sample records.

## Step 2: Configure JDBC Credentials

Option A — Copy `src/main/resources/db.properties.example` to `src/main/resources/db.properties` and set your MySQL password:

```properties
db.url=jdbc:mysql://localhost:3306/interior_design_tracker?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
db.user=root
db.password=YOUR_MYSQL_PASSWORD
```

Option B — Export environment variables before starting Tomcat:

```bash
export IDOT_DB_URL="jdbc:mysql://localhost:3306/interior_design_tracker?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
export IDOT_DB_USER="root"
export IDOT_DB_PASSWORD="YOUR_MYSQL_PASSWORD"
```

## Step 3: Build & Deploy on Apache Tomcat

```bash
mvn clean package
```

Copy `target/InteriorDesignOrderTracker.war` into `<TOMCAT_HOME>/webapps/` and start Tomcat (`<TOMCAT_HOME>/bin/startup.sh` or `startup.bat`).

Open in your browser:
- Portal Entry: `http://localhost:8080/InteriorDesignOrderTracker/`
- Admin Login (`/admin/login`): `admin@atelierhaven.com` / `Admin@123`
- Client Login (`/client/login`): `ananya.sharma@example.com` / `Client@123`
