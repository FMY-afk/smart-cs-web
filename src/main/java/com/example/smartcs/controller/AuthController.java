package com.example.smartcs.controller;

import com.example.smartcs.common.Result;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final String DEFAULT_ACCOUNT = "241411040157";
    private static final String DEFAULT_PASSWORD = "123456";

    @PostMapping("/login")
    public Result<Map<String, Object>> login(@RequestBody Map<String, String> body) {
        String account = body.getOrDefault("account", "").trim();
        String password = body.getOrDefault("password", "").trim();

        if (!DEFAULT_ACCOUNT.equals(account) || !DEFAULT_PASSWORD.equals(password)) {
            return Result.fail("工号或密码不正确");
        }

        return Result.ok(Map.of(
                "token", UUID.randomUUID().toString().replace("-", ""),
                "name", "付沐源",
                "account", account,
                "role", "超级管理员"
        ));
    }
}
