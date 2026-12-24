package com.example.smartcs.service;

import com.example.smartcs.entity.OperationLog;
import com.example.smartcs.mapper.OperationLogMapper;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.UUID;

@Service
public class OperationLogService {

    private final OperationLogMapper mapper;

    public OperationLogService(OperationLogMapper mapper) {
        this.mapper = mapper;
    }

    public List<OperationLog> list() {
        return mapper.findAll();
    }

    public OperationLog get(String id) {
        OperationLog entity = mapper.findById(id);
        if (entity == null) {
            throw new NoSuchElementException("记录不存在: " + id);
        }
        return entity;
    }

    public OperationLog create(OperationLog entity) {
        if (entity.getId() == null || entity.getId().isBlank()) {
            entity.setId(UUID.randomUUID().toString().replace("-", ""));
        }
        mapper.insert(entity);
        return mapper.findById(entity.getId());
    }

    public OperationLog update(String id, OperationLog entity) {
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
