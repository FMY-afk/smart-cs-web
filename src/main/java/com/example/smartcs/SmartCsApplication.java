package com.example.smartcs;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@MapperScan("com.example.smartcs.mapper")
@SpringBootApplication
public class SmartCsApplication {

    public static void main(String[] args) {
        SpringApplication.run(SmartCsApplication.class, args);
    }
}
