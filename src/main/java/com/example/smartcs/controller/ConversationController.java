package com.example.smartcs.controller;

import com.example.smartcs.common.Result;
import com.example.smartcs.entity.Conversation;
import com.example.smartcs.service.ConversationService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/conversations")
public class ConversationController {

    private final ConversationService service;

    public ConversationController(ConversationService service) {
        this.service = service;
    }

    @GetMapping
    public Result<List<Conversation>> list() {
        return Result.ok(service.list());
    }

    @GetMapping("/{id}")
    public Result<Conversation> get(@PathVariable String id) {
        return Result.ok(service.get(id));
    }

    @PostMapping
    public Result<Conversation> create(@RequestBody Conversation entity) {
        return Result.ok(service.create(entity));
    }

    @PutMapping("/{id}")
    public Result<Conversation> update(@PathVariable String id, @RequestBody Conversation entity) {
        return Result.ok(service.update(id, entity));
    }

    @DeleteMapping("/{id}")
    public Result<Boolean> delete(@PathVariable String id) {
        service.delete(id);
        return Result.ok(true);
    }
}
