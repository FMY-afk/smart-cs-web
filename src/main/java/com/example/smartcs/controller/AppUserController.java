package com.example.smartcs.controller;

import com.example.smartcs.common.Result;
import com.example.smartcs.entity.AppUser;
import com.example.smartcs.service.AppUserService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class AppUserController {

    private final AppUserService service;

    public AppUserController(AppUserService service) {
        this.service = service;
    }

    @GetMapping
    public Result<List<AppUser>> list() {
        return Result.ok(service.list());
    }

    @GetMapping("/{id}")
    public Result<AppUser> get(@PathVariable String id) {
        return Result.ok(service.get(id));
    }

    @PostMapping
    public Result<AppUser> create(@RequestBody AppUser entity) {
        return Result.ok(service.create(entity));
    }

    @PutMapping("/{id}")
    public Result<AppUser> update(@PathVariable String id, @RequestBody AppUser entity) {
        return Result.ok(service.update(id, entity));
    }

    @DeleteMapping("/{id}")
    public Result<Boolean> delete(@PathVariable String id) {
        service.delete(id);
        return Result.ok(true);
    }
}
