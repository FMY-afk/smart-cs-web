package com.example.smartcs.controller;

import com.example.smartcs.common.Result;
import com.example.smartcs.entity.KnowledgeArticle;
import com.example.smartcs.service.KnowledgeArticleService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/knowledge-articles")
public class KnowledgeArticleController {

    private final KnowledgeArticleService service;

    public KnowledgeArticleController(KnowledgeArticleService service) {
        this.service = service;
    }

    @GetMapping
    public Result<List<KnowledgeArticle>> list() {
        return Result.ok(service.list());
    }

    @GetMapping("/{id}")
    public Result<KnowledgeArticle> get(@PathVariable String id) {
        return Result.ok(service.get(id));
    }

    @PostMapping
    public Result<KnowledgeArticle> create(@RequestBody KnowledgeArticle entity) {
        return Result.ok(service.create(entity));
    }

    @PutMapping("/{id}")
    public Result<KnowledgeArticle> update(@PathVariable String id, @RequestBody KnowledgeArticle entity) {
        return Result.ok(service.update(id, entity));
    }

    @DeleteMapping("/{id}")
    public Result<Boolean> delete(@PathVariable String id) {
        service.delete(id);
        return Result.ok(true);
    }
}
