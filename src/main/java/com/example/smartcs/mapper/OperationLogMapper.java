package com.example.smartcs.mapper;

import com.example.smartcs.entity.OperationLog;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface OperationLogMapper {

    @Select("SELECT * FROM operation_log ORDER BY created_at DESC")
    List<OperationLog> findAll();

    @Select("SELECT * FROM operation_log WHERE id = #{id}")
    OperationLog findById(@Param("id") String id);

    @Select("SELECT COUNT(*) FROM operation_log")
    long count();

    @Insert("INSERT INTO operation_log (id, operator, action, target, created_at) VALUES (#{id}, #{operator}, #{action}, #{target}, #{createdAt})")
    int insert(OperationLog entity);

    @Update("UPDATE operation_log SET operator = #{operator}, action = #{action}, target = #{target}, created_at = #{createdAt} WHERE id = #{id}")
    int update(OperationLog entity);

    @Delete("DELETE FROM operation_log WHERE id = #{id}")
    int deleteById(@Param("id") String id);
}
