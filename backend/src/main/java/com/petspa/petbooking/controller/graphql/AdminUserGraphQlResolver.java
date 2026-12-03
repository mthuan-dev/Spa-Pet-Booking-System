package com.petspa.petbooking.controller.graphql;

import com.petspa.petbooking.dto.response.NguoiDungResponse;
import com.petspa.petbooking.dto.response.ThuCungResponse;
import com.petspa.petbooking.entity.enums.VaiTro;
import com.petspa.petbooking.service.NguoiDungService;
import com.petspa.petbooking.service.ThuCungService;
import org.springframework.data.domain.Page;
import org.springframework.graphql.data.method.annotation.Argument;
import org.springframework.graphql.data.method.annotation.BatchMapping;
import org.springframework.graphql.data.method.annotation.QueryMapping;
import org.springframework.stereotype.Controller;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Controller
public class AdminUserGraphQlResolver {
    private final NguoiDungService nguoiDungService;
    private final ThuCungService thuCungService;

    public AdminUserGraphQlResolver(NguoiDungService nguoiDungService, ThuCungService thuCungService) {
        this.nguoiDungService = nguoiDungService;
        this.thuCungService = thuCungService;
    }

    @QueryMapping
    public NguoiDungResponse adminCustomer(@Argument int id) {
        return thuCungService.getCustomerResponse(id);
    }

    // FE: trang đầu 1, Spring: trang đầu 0
    @QueryMapping
    public Page<NguoiDungResponse> adminUsers(
            @Argument VaiTro role,
            @Argument int page,
            @Argument int size,
            @Argument String keyword) {
        return nguoiDungService.getUsersByRole(role, keyword, page - 1, size);
    }

    @BatchMapping(typeName = "NguoiDungResponse", field = "pets")
    public Map<NguoiDungResponse, List<ThuCungResponse>> pets(List<NguoiDungResponse> users) {
        var customerIds = users.stream()
                .filter(user -> user.getVaiTro() == VaiTro.CUSTOMER)
                .map(NguoiDungResponse::getMaNguoiDung)
                .toList();
        var petsByCustomer = thuCungService.getPetsByCustomerIds(customerIds);
        Map<NguoiDungResponse, List<ThuCungResponse>> result = new LinkedHashMap<>();
        for (var user : users) {
            result.put(user, petsByCustomer.getOrDefault(user.getMaNguoiDung(), List.of()));
        }
        return result;
    }
}
