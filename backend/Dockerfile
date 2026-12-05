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
    APP_FRONTEND_URL=https://spapet.ggff.net \
    VNPAY_RETURN_URL=https://spapet.ggff.net/payment/vnpay/return \
    APP_UPLOAD_DIR=/app/uploads \
    APP_SEED_ENABLED=true \
    JAVA_TOOL_OPTIONS="-Xms64m -Xmx224m -Xss512k \
    -XX:+UseSerialGC \
    -XX:MaxMetaspaceSize=144m \
    -XX:ReservedCodeCacheSize=32m \
    -XX:MaxDirectMemorySize=32m \
    -XX:ActiveProcessorCount=2 \
    -XX:+ExitOnOutOfMemoryError \
    -Djava.awt.headless=true" \
    SERVER_TOMCAT_THREADS_MAX=20 \
    SERVER_TOMCAT_THREADS_MINSPARE=2 \
    SERVER_SERVLET_SESSION_COOKIE_SAMESITE=none \
    SERVER_SERVLET_SESSION_COOKIE_SECURE=true \
    SPRING_DATASOURCE_HIKARI_MAXIMUMPOOLSIZE=3 \
    SPRING_DATASOURCE_HIKARI_MINIMUMIDLE=1 \
    SPRING_DATA_REDIS_REPOSITORIES_ENABLED=false

RUN mkdir -p /app/uploads && chown 10001:10001 /app /app/uploads
COPY --from=build --chown=10001:10001 /build/target/pet-spa-booking-*.jar /app/app.jar
COPY --chown=10001:10001 uploads/ /app/uploads/

USER 10001:10001
EXPOSE 10000

CMD ["sh", "-c", "exec java -jar /app/app.jar --server.address=0.0.0.0 --server.port=${PORT:-${SERVER_PORT:-10000}} --server.forward-headers-strategy=framework --spring.sql.init.mode=never"]
