package com.example.smartcs.controller;

import com.example.smartcs.common.Result;
import com.example.smartcs.entity.OperationLog;
import com.example.smartcs.service.OperationLogService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/logs")
public class OperationLogController {

    private final OperationLogService service;

    public OperationLogController(OperationLogService service) {
        this.service = service;
    }

    @GetMapping
    public Result<List<OperationLog>> list() {
        return Result.ok(service.list());
    }

    @GetMapping("/{id}")
    public Result<OperationLog> get(@PathVariable String id) {
        return Result.ok(service.get(id));
    }

    @PostMapping
    public Result<OperationLog> create(@RequestBody OperationLog entity) {
        return Result.ok(service.create(entity));
    }

    @PutMapping("/{id}")
    public Result<OperationLog> update(@PathVariable String id, @RequestBody OperationLog entity) {
        return Result.ok(service.update(id, entity));
    }

    @DeleteMapping("/{id}")
    public Result<Boolean> delete(@PathVariable String id) {
        service.delete(id);
        return Result.ok(true);
    }
}
