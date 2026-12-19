FROM maven:3.9-eclipse-temurin-21 AS builder
WORKDIR /build
COPY pom.xml .
COPY src src
RUN mvn --batch-mode --no-transfer-progress package

FROM eclipse-temurin:21-jre
WORKDIR /opt/lab
COPY --from=builder /build/target/portfolio-lab.jar .
USER 10001:10001
ENTRYPOINT ["java", "-Xms48m", "-Xmx192m", "-jar", "portfolio-lab.jar"]
