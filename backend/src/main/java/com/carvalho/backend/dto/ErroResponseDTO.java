package com.carvalho.backend.dto;

import java.time.Instant;
import java.util.List;

public record ErroResponseDTO(
        Instant timestamp,
        Integer status,
        String erro,
        String mensagem,
        String path,
        List<CampoInvalidoDTO> campos
) {
    public record CampoInvalidoDTO(String campo, String mensagem) {}
}