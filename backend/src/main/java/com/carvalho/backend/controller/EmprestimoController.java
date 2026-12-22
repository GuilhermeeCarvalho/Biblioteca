package com.carvalho.backend.controller;

import com.carvalho.backend.dto.EmprestimoRequestDTO;
import com.carvalho.backend.dto.EmprestimoResponseDTO;
import com.carvalho.backend.service.EmprestimoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/emprestimos")
public class EmprestimoController {

    private final EmprestimoService emprestimoService;

    public EmprestimoController(EmprestimoService emprestimoService) {
        this.emprestimoService = emprestimoService;
    }

    @PostMapping
    public ResponseEntity<EmprestimoResponseDTO> emprestar(@RequestBody @Valid EmprestimoRequestDTO dados) {
        EmprestimoResponseDTO resposta = emprestimoService.realizarEmprestimo(dados);
        return ResponseEntity.status(HttpStatus.CREATED).body(resposta);
    }

    @PutMapping("/{id}/devolver")
    public ResponseEntity<EmprestimoResponseDTO> devolver(@PathVariable Long id) {
        EmprestimoResponseDTO resposta = emprestimoService.devolverLivro(id);
        return  ResponseEntity.ok(resposta);
    }

    @GetMapping
    public ResponseEntity<List<EmprestimoResponseDTO>> listar() {
        return ResponseEntity.ok(emprestimoService.listarEmprestimos());
    }

    @GetMapping("/meus")
    public ResponseEntity<List<EmprestimoResponseDTO>> listarMeus(Authentication authentication) {
        return ResponseEntity.ok(emprestimoService.listarEmprestimosDoUsuario(authentication.getName()));
    }

    @PutMapping("/{id}/renovar")
    public ResponseEntity<EmprestimoResponseDTO> renovar(@PathVariable Long id, Authentication authentication) {
        return ResponseEntity.ok(emprestimoService.renovarEmprestimo(id, authentication.getName()));
    }
}
