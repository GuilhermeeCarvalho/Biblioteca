package com.carvalho.backend.controller;

import com.carvalho.backend.dto.EstoqueRequestDTO;
import com.carvalho.backend.dto.LivroRequestDTO;
import com.carvalho.backend.dto.ReduzEstoqueRequestDTO;
import com.carvalho.backend.model.Livro;
import com.carvalho.backend.service.LivroService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/livros")
public class LivroController {

    private final LivroService livroService;

    public LivroController(LivroService livroService) {
        this.livroService = livroService;
    }

    @PostMapping
    public ResponseEntity<Livro> criar(@RequestBody @Valid LivroRequestDTO dados) {
        Livro livroSalvo = livroService.cadastrarLivro(dados);
        return ResponseEntity.status(HttpStatus.CREATED).body(livroSalvo);
    }

    @GetMapping
    public ResponseEntity<List<Livro>> listar() {
        return ResponseEntity.ok(livroService.listarLivros());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Livro> editar(@PathVariable Long id, @RequestBody @Valid LivroRequestDTO dados) {
        return ResponseEntity.ok(livroService.editarLivro(id, dados));
    }

    @PutMapping("/{id}/estoque")
    public ResponseEntity<Livro> atualizaEstoque(@PathVariable Long id, @RequestBody @Valid EstoqueRequestDTO dto) {
        Livro livroAtualizado = livroService.atualizarEstoque(id, dto);
        return ResponseEntity.ok(livroAtualizado);
    }

    @PutMapping("/{id}/reduz-estoque")
    public ResponseEntity<Livro> reduzEstoque(@PathVariable Long id, @RequestBody @Valid ReduzEstoqueRequestDTO dto) {
        Livro livroAtualizado = livroService.reduzirEstoque(id, dto);
        return ResponseEntity.ok(livroAtualizado);
    }
}
