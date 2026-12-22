package com.carvalho.backend.dto;

import java.time.LocalDateTime;

public record ReservaResponseDTO(
        Long id,
        String tituloLivro,
        String nomeUsuario,
        LocalDateTime dataReserva,
        LocalDateTime expiraEm,
        String status
) {}
