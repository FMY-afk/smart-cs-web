package com.example.smartcs.service;

import com.example.smartcs.entity.AppUser;
import com.example.smartcs.mapper.AppUserMapper;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.UUID;

@Service
public class AppUserService {

    private final AppUserMapper mapper;

    public AppUserService(AppUserMapper mapper) {
        this.mapper = mapper;
    }

    public List<AppUser> list() {
        return mapper.findAll();
    }

    public AppUser get(String id) {
        AppUser entity = mapper.findById(id);
        if (entity == null) {
            throw new NoSuchElementException("记录不存在: " + id);
        }
        return entity;
    }

    public AppUser create(AppUser entity) {
        if (entity.getId() == null || entity.getId().isBlank()) {
            entity.setId(UUID.randomUUID().toString().replace("-", ""));
        }
        mapper.insert(entity);
        return mapper.findById(entity.getId());
    }

    public AppUser update(String id, AppUser entity) {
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
