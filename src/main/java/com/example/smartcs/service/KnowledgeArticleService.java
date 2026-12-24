package com.example.smartcs.service;

import com.example.smartcs.entity.KnowledgeArticle;
import com.example.smartcs.mapper.KnowledgeArticleMapper;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.UUID;

@Service
public class KnowledgeArticleService {

    private final KnowledgeArticleMapper mapper;

    public KnowledgeArticleService(KnowledgeArticleMapper mapper) {
        this.mapper = mapper;
    }

    public List<KnowledgeArticle> list() {
        return mapper.findAll();
    }

    public KnowledgeArticle get(String id) {
        KnowledgeArticle entity = mapper.findById(id);
        if (entity == null) {
            throw new NoSuchElementException("记录不存在: " + id);
        }
        return entity;
    }

    public KnowledgeArticle create(KnowledgeArticle entity) {
        if (entity.getId() == null || entity.getId().isBlank()) {
            entity.setId(UUID.randomUUID().toString().replace("-", ""));
        }
        mapper.insert(entity);
        return mapper.findById(entity.getId());
    }

    public KnowledgeArticle update(String id, KnowledgeArticle entity) {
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
