package com.carvalho.backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record EstoqueRequestDTO(
        @NotNull(message = "Adicione a quantidade a ser adicionada ao estoque")
        @Min(value = 1, message = "A quantidade a ser adicionada deve ser maior que zero")
        Integer quantidade
) { }
