package com.carvalho.backend.dto;

import jakarta.validation.constraints.NotNull;

public record EmprestimoRequestDTO(
        @NotNull(message = "O campo 'idUsuario' não pode ser nulo.")
        Long userId,
        @NotNull(message = "O campo 'idLivro' não pode ser nulo.")
        Long livroId
) {}

