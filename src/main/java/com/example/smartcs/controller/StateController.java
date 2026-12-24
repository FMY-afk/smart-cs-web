package com.example.smartcs.controller;

import com.example.smartcs.common.Result;
import com.example.smartcs.mapper.StateMapper;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/state")
public class StateController {

    private final StateMapper stateMapper;

    public StateController(StateMapper stateMapper) {
        this.stateMapper = stateMapper;
    }

    @GetMapping
    public Result<String> getState() {
        return Result.ok(stateMapper.findDefaultState());
    }

    @PutMapping
    public Result<Map<String, Object>> saveState(@RequestBody String json) {
        stateMapper.saveDefaultState(json);
        return Result.ok(Map.of("saved", true));
    }
}
