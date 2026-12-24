package com.example.smartcs.mapper;

import com.example.smartcs.entity.AppUser;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface AppUserMapper {

    @Select("SELECT * FROM app_user ORDER BY created_at DESC")
    List<AppUser> findAll();

    @Select("SELECT * FROM app_user WHERE id = #{id}")
    AppUser findById(@Param("id") String id);

    @Select("SELECT COUNT(*) FROM app_user")
    long count();

    @Insert("INSERT INTO app_user (id, account, name, password, role, department, status, created_at) VALUES (#{id}, #{account}, #{name}, #{password}, #{role}, #{department}, #{status}, #{createdAt})")
    int insert(AppUser entity);

    @Update("UPDATE app_user SET account = #{account}, name = #{name}, password = #{password}, role = #{role}, department = #{department}, status = #{status}, created_at = #{createdAt} WHERE id = #{id}")
    int update(AppUser entity);

    @Delete("DELETE FROM app_user WHERE id = #{id}")
    int deleteById(@Param("id") String id);
}
