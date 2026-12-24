package com.example.smartcs.controller;

import com.example.smartcs.common.Result;
import com.example.smartcs.entity.Ticket;
import com.example.smartcs.service.TicketService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    private final TicketService service;

    public TicketController(TicketService service) {
        this.service = service;
    }

    @GetMapping
    public Result<List<Ticket>> list() {
        return Result.ok(service.list());
    }

    @GetMapping("/{id}")
    public Result<Ticket> get(@PathVariable String id) {
        return Result.ok(service.get(id));
    }

    @PostMapping
    public Result<Ticket> create(@RequestBody Ticket entity) {
        return Result.ok(service.create(entity));
    }

    @PutMapping("/{id}")
    public Result<Ticket> update(@PathVariable String id, @RequestBody Ticket entity) {
        return Result.ok(service.update(id, entity));
    }

    @DeleteMapping("/{id}")
    public Result<Boolean> delete(@PathVariable String id) {
        service.delete(id);
        return Result.ok(true);
    }
}
