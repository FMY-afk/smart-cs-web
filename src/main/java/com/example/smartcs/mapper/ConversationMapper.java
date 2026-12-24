package com.example.smartcs.mapper;

import com.example.smartcs.entity.Conversation;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface ConversationMapper {

    @Select("SELECT * FROM conversation ORDER BY updated_at DESC")
    List<Conversation> findAll();

    @Select("SELECT * FROM conversation WHERE id = #{id}")
    Conversation findById(@Param("id") String id);

    @Select("SELECT COUNT(*) FROM conversation")
    long count();

    @Insert("INSERT INTO conversation (id, customer_id, channel, language, status, assignee, unread, messages, updated_at) VALUES (#{id}, #{customerId}, #{channel}, #{language}, #{status}, #{assignee}, #{unread}, #{messages}, #{updatedAt})")
    int insert(Conversation entity);

    @Update("UPDATE conversation SET customer_id = #{customerId}, channel = #{channel}, language = #{language}, status = #{status}, assignee = #{assignee}, unread = #{unread}, messages = #{messages}, updated_at = #{updatedAt} WHERE id = #{id}")
    int update(Conversation entity);

    @Delete("DELETE FROM conversation WHERE id = #{id}")
    int deleteById(@Param("id") String id);
}
