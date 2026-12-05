# Build context: repository root (docker build -f backend/Dockerfile .).
FROM eclipse-temurin:23-jdk-noble AS build
WORKDIR /build

COPY backend/.mvn/ .mvn/
COPY backend/mvnw backend/pom.xml ./
RUN sed -i 's/\r$//' mvnw \
    && chmod +x mvnw \
    && ./mvnw -B -ntp -DskipTests dependency:go-offline

COPY backend/src/main/ src/main/
RUN ./mvnw -B -ntp -DskipTests package

FROM eclipse-temurin:23-jre-noble AS runtime
WORKDIR /app

ENV TZ=Asia/Ho_Chi_Minh \
    APP_UPLOAD_DIR=/app/uploads \
    JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=60.0 -XX:+ExitOnOutOfMemoryError -Djava.awt.headless=true"

RUN mkdir -p /app/uploads && chown 10001:10001 /app /app/uploads
COPY --from=build --chown=10001:10001 /build/target/pet-spa-booking-*.jar /app/app.jar
COPY --chown=10001:10001 uploads/ /app/uploads/

USER 10001:10001
EXPOSE 10000

CMD ["sh", "-c", "exec java -jar /app/app.jar --server.address=0.0.0.0 --server.port=${PORT:-${SERVER_PORT:-10000}} --server.forward-headers-strategy=framework"]
