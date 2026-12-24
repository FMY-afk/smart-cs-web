package com.example.smartcs.service;

import com.example.smartcs.entity.Conversation;
import com.example.smartcs.mapper.ConversationMapper;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.UUID;

@Service
public class ConversationService {

    private final ConversationMapper mapper;

    public ConversationService(ConversationMapper mapper) {
        this.mapper = mapper;
    }

    public List<Conversation> list() {
        return mapper.findAll();
    }

    public Conversation get(String id) {
        Conversation entity = mapper.findById(id);
        if (entity == null) {
            throw new NoSuchElementException("记录不存在: " + id);
        }
        return entity;
    }

    public Conversation create(Conversation entity) {
        if (entity.getId() == null || entity.getId().isBlank()) {
            entity.setId(UUID.randomUUID().toString().replace("-", ""));
        }
        mapper.insert(entity);
        return mapper.findById(entity.getId());
    }

    public Conversation update(String id, Conversation entity) {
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
