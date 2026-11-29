package com.obsguard;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class ObsguardApplication {

    public static void main(String[] args) {
        SpringApplication.run(ObsguardApplication.class, args);
    }
}
