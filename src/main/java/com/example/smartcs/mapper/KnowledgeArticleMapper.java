package com.example.smartcs.mapper;

import com.example.smartcs.entity.KnowledgeArticle;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface KnowledgeArticleMapper {

    @Select("SELECT * FROM knowledge_article ORDER BY updated_at DESC")
    List<KnowledgeArticle> findAll();

    @Select("SELECT * FROM knowledge_article WHERE id = #{id}")
    KnowledgeArticle findById(@Param("id") String id);

    @Select("SELECT COUNT(*) FROM knowledge_article")
    long count();

    @Insert("INSERT INTO knowledge_article (id, title, category, language, status, tags, content, views, updated_at) VALUES (#{id}, #{title}, #{category}, #{language}, #{status}, #{tags}, #{content}, #{views}, #{updatedAt})")
    int insert(KnowledgeArticle entity);

    @Update("UPDATE knowledge_article SET title = #{title}, category = #{category}, language = #{language}, status = #{status}, tags = #{tags}, content = #{content}, views = #{views}, updated_at = #{updatedAt} WHERE id = #{id}")
    int update(KnowledgeArticle entity);

    @Delete("DELETE FROM knowledge_article WHERE id = #{id}")
    int deleteById(@Param("id") String id);
}
