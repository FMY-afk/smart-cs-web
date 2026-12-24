package com.example.smartcs.service;

import com.example.smartcs.entity.Ticket;
import com.example.smartcs.mapper.TicketMapper;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.UUID;

@Service
public class TicketService {

    private final TicketMapper mapper;

    public TicketService(TicketMapper mapper) {
        this.mapper = mapper;
    }

    public List<Ticket> list() {
        return mapper.findAll();
    }

    public Ticket get(String id) {
        Ticket entity = mapper.findById(id);
        if (entity == null) {
            throw new NoSuchElementException("记录不存在: " + id);
        }
        return entity;
    }

    public Ticket create(Ticket entity) {
        if (entity.getId() == null || entity.getId().isBlank()) {
            entity.setId(UUID.randomUUID().toString().replace("-", ""));
        }
        mapper.insert(entity);
        return mapper.findById(entity.getId());
    }

    public Ticket update(String id, Ticket entity) {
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
