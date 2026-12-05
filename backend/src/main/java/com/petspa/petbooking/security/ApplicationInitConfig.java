package com.petspa.petbooking.security;

import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import javax.sql.DataSource;
import java.nio.charset.StandardCharsets;
import java.util.List;

@Configuration
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true")
@Slf4j
public class ApplicationInitConfig {
    private static final List<String> SEED_TABLES = List.of(
            "nguoidung", "dichvu", "giadichvu", "chitietcombo", "thucung",
            "datlich", "chitietdatlich", "thanhtoan", "danhgia");

    @Bean
    ApplicationRunner seedEmptyDatabase(DataSource dataSource, PlatformTransactionManager transactionManager) {
        return args -> {
            var jdbc = new JdbcTemplate(dataSource);
            var transaction = new TransactionTemplate(transactionManager);
            boolean initialized = Boolean.TRUE.equals(transaction.execute(status -> {
                for (String table : SEED_TABLES) {
                    if (!jdbc.queryForList("SELECT 1 FROM `" + table + "` LIMIT 1", Integer.class).isEmpty()) {
                        log.info("Sample data skipped: database already contains application data.");
                        return false;
                    }
                }

                var populator = new ResourceDatabasePopulator();
                populator.setSqlScriptEncoding(StandardCharsets.UTF_8.name());
                populator.addScript(new ClassPathResource("data.sql"));
                populator.execute(dataSource);
                return true;
            }));
            if (initialized) {
                log.info("Sample data initialized from data.sql.");
            }
        };
    }
}
