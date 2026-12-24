package com.example.smartcs.controller;

import com.example.smartcs.common.Result;
import com.example.smartcs.entity.Customer;
import com.example.smartcs.service.CustomerService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    private final CustomerService service;

    public CustomerController(CustomerService service) {
        this.service = service;
    }

    @GetMapping
    public Result<List<Customer>> list() {
        return Result.ok(service.list());
    }

    @GetMapping("/{id}")
    public Result<Customer> get(@PathVariable String id) {
        return Result.ok(service.get(id));
    }

    @PostMapping
    public Result<Customer> create(@RequestBody Customer entity) {
        return Result.ok(service.create(entity));
    }

    @PutMapping("/{id}")
    public Result<Customer> update(@PathVariable String id, @RequestBody Customer entity) {
        return Result.ok(service.update(id, entity));
    }

    @DeleteMapping("/{id}")
    public Result<Boolean> delete(@PathVariable String id) {
        service.delete(id);
        return Result.ok(true);
    }
}
