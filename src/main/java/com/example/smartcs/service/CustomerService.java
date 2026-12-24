package com.example.smartcs.service;

import com.example.smartcs.entity.Customer;
import com.example.smartcs.mapper.CustomerMapper;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.UUID;

@Service
public class CustomerService {

    private final CustomerMapper mapper;

    public CustomerService(CustomerMapper mapper) {
        this.mapper = mapper;
    }

    public List<Customer> list() {
        return mapper.findAll();
    }

    public Customer get(String id) {
        Customer entity = mapper.findById(id);
        if (entity == null) {
            throw new NoSuchElementException("记录不存在: " + id);
        }
        return entity;
    }

    public Customer create(Customer entity) {
        if (entity.getId() == null || entity.getId().isBlank()) {
            entity.setId(UUID.randomUUID().toString().replace("-", ""));
        }
        mapper.insert(entity);
        return mapper.findById(entity.getId());
    }

    public Customer update(String id, Customer entity) {
        get(id);
        entity.setId(id);
        mapper.update(entity);
        return mapper.findById(id);
    }

    public void delete(String id) {
        get(id);
        mapper.deleteById(id);
    }
}
