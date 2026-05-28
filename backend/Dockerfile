# ==========================================
# Stage 1: Compile Maven Project jar
# ==========================================
FROM maven:3.8.5-openjdk-17 AS build
WORKDIR /app
COPY pom.xml .
# Prefetch dependencies to optimize Docker cache
RUN mvn dependency:go-offline
COPY src ./src
RUN mvn clean package -DskipTests

# ==========================================
# Stage 2: Serve Executable JRE
# ==========================================
FROM eclipse-temurin:17-jre-jammy
WORKDIR /app
COPY --from=build /app/target/saas-backend-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD curl -f http://localhost:8080/api/health || exit 1
ENTRYPOINT ["java", "-jar", "app.jar"]
