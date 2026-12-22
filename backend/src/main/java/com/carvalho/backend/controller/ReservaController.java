package com.carvalho.backend.controller;

import com.carvalho.backend.dto.EmprestimoResponseDTO;
import com.carvalho.backend.dto.ReservaResponseDTO;
import com.carvalho.backend.service.ReservaService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reservas")
public class ReservaController {
    private final ReservaService reservaService;

    public ReservaController(ReservaService reservaService) {
        this.reservaService = reservaService;
    }

    @PostMapping
    public ResponseEntity<ReservaResponseDTO> reservar(@RequestParam Long livroId, Authentication authentication) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reservaService.reservar(authentication.getName(), livroId));
    }

    @GetMapping
    public ResponseEntity<List<ReservaResponseDTO>> listarAtivas() {
        return ResponseEntity.ok(reservaService.listarAtivas());
    }

    @GetMapping("/minhas")
    public ResponseEntity<List<ReservaResponseDTO>> listarMinhas(Authentication authentication) {
        return ResponseEntity.ok(reservaService.listarMinhas(authentication.getName()));
    }

    @PutMapping("/{id}/retirada")
    public ResponseEntity<EmprestimoResponseDTO> confirmarRetirada(@PathVariable Long id) {
        return ResponseEntity.ok(reservaService.confirmarRetirada(id));
    }
}
