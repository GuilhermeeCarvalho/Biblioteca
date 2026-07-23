package com.carvalho.backend.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;

public record ReduzEstoqueRequestDTO(
        @NotNull (message = "A quantidade de livros a serem removidos do estoque deve ser menos que zero")
        @Min(value = 1, message = "A quantidade de livros a serem removidos do estoque deve ser maior que zero")
        Integer quantidade
) { }
