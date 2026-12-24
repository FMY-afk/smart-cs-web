package com.example.smartcs.mapper;

import com.example.smartcs.entity.Ticket;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface TicketMapper {

    @Select("SELECT * FROM ticket ORDER BY created_at DESC")
    List<Ticket> findAll();

    @Select("SELECT * FROM ticket WHERE id = #{id}")
    Ticket findById(@Param("id") String id);

    @Select("SELECT COUNT(*) FROM ticket")
    long count();

    @Insert("INSERT INTO ticket (id, title, customer_id, type, priority, status, assignee, description, created_at, due) VALUES (#{id}, #{title}, #{customerId}, #{type}, #{priority}, #{status}, #{assignee}, #{description}, #{createdAt}, #{due})")
    int insert(Ticket entity);

    @Update("UPDATE ticket SET title = #{title}, customer_id = #{customerId}, type = #{type}, priority = #{priority}, status = #{status}, assignee = #{assignee}, description = #{description}, created_at = #{createdAt}, due = #{due} WHERE id = #{id}")
    int update(Ticket entity);

    @Delete("DELETE FROM ticket WHERE id = #{id}")
    int deleteById(@Param("id") String id);
}
