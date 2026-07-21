package com.carvalho.backend.dto;

import java.time.LocalDate;

public record EmprestimoResponseDTO(
        Long id,
        String titulolivro,
        String nomeusuario,
        LocalDate dataEmprestimo,
        LocalDate dataDevoluçãoPrevista,
        String Status
) {}
