package com.example.smartcs.mapper;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface StateMapper {

    @Select("SELECT data_json FROM app_state WHERE id = 'default'")
    String findDefaultState();

    @Update("MERGE INTO app_state (id, data_json, updated_at) " +
            "KEY(id) VALUES ('default', #{json}, CURRENT_TIMESTAMP)")
    void saveDefaultState(@Param("json") String json);
}
