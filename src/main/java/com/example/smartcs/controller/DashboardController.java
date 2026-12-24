package com.example.smartcs.controller;

import com.example.smartcs.common.Result;
import com.example.smartcs.entity.Conversation;
import com.example.smartcs.entity.Ticket;
import com.example.smartcs.mapper.*;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final CustomerMapper customerMapper;
    private final ConversationMapper conversationMapper;
    private final TicketMapper ticketMapper;
    private final KnowledgeArticleMapper knowledgeMapper;
    private final AppUserMapper userMapper;
    private final OperationLogMapper logMapper;

    public DashboardController(CustomerMapper customerMapper,
                               ConversationMapper conversationMapper,
                               TicketMapper ticketMapper,
                               KnowledgeArticleMapper knowledgeMapper,
                               AppUserMapper userMapper,
                               OperationLogMapper logMapper) {
        this.customerMapper = customerMapper;
        this.conversationMapper = conversationMapper;
        this.ticketMapper = ticketMapper;
        this.knowledgeMapper = knowledgeMapper;
        this.userMapper = userMapper;
        this.logMapper = logMapper;
    }

    @GetMapping("/overview")
    public Result<Map<String, Object>> overview() {
        var conversations = conversationMapper.findAll();
        var tickets = ticketMapper.findAll();

        long activeConversations = conversations.stream()
                .filter(c -> !"已结束".equals(c.getStatus()))
                .count();
        long waitingConversations = conversations.stream()
                .filter(c -> "待人工".equals(c.getStatus()))
                .count();
        long openTickets = tickets.stream()
                .filter(t -> !"已解决".equals(t.getStatus()) && !"已关闭".equals(t.getStatus()))
                .count();
        long urgentTickets = tickets.stream()
                .filter(t -> "紧急".equals(t.getPriority()) && !"已解决".equals(t.getStatus()))
                .count();

        Map<String, Object> data = new LinkedHashMap<>();
        data.put("customerCount", customerMapper.count());
        data.put("conversationCount", conversationMapper.count());
        data.put("activeConversationCount", activeConversations);
        data.put("waitingConversationCount", waitingConversations);
        data.put("ticketCount", ticketMapper.count());
        data.put("openTicketCount", openTickets);
        data.put("urgentTicketCount", urgentTickets);
        data.put("knowledgeCount", knowledgeMapper.count());
        data.put("userCount", userMapper.count());
        data.put("logCount", logMapper.count());
        return Result.ok(data);
    }
}
