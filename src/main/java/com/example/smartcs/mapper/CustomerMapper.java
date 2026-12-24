package com.example.smartcs.mapper;

import com.example.smartcs.entity.Customer;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface CustomerMapper {

    @Select("SELECT * FROM customer ORDER BY last_contact DESC")
    List<Customer> findAll();

    @Select("SELECT * FROM customer WHERE id = #{id}")
    Customer findById(@Param("id") String id);

    @Select("SELECT COUNT(*) FROM customer")
    long count();

    @Insert("INSERT INTO customer (id, name, phone, channel, language, level, tags, last_contact) VALUES (#{id}, #{name}, #{phone}, #{channel}, #{language}, #{level}, #{tags}, #{lastContact})")
    int insert(Customer entity);

    @Update("UPDATE customer SET name = #{name}, phone = #{phone}, channel = #{channel}, language = #{language}, level = #{level}, tags = #{tags}, last_contact = #{lastContact} WHERE id = #{id}")
    int update(Customer entity);

    @Delete("DELETE FROM customer WHERE id = #{id}")
    int deleteById(@Param("id") String id);
}
