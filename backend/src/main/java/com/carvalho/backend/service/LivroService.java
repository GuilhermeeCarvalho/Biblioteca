package com.carvalho.backend.service;

import com.carvalho.backend.dto.LivroRequestDTO;
import com.carvalho.backend.model.Livro;
import com.carvalho.backend.repository.LivroRepository;
import com.carvalho.backend.dto.EstoqueRequestDTO;
import com.carvalho.backend.dto.ReduzEstoqueRequestDTO;
import com.carvalho.backend.exception.RegraNegocioException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.carvalho.backend.exception.EntidadeDuplicadaException;
import java.util.List;

@Service
public class LivroService {

    private final LivroRepository livroRepository;

    public LivroService(LivroRepository livroRepository) {
        this.livroRepository = livroRepository;
    }

    @Transactional
    public Livro cadastrarLivro(LivroRequestDTO dto) {
        if (livroRepository.existsByIsbn(dto.isbn())) {
            throw new EntidadeDuplicadaException("Já existe um livro cadastrado com o ISBN " + dto.isbn());
        }

        Livro novoLivro = new Livro();
        novoLivro.setTitulo(dto.titulo());
        novoLivro.setAutor(dto.autor());
        novoLivro.setIsbn(dto.isbn());
        novoLivro.setGenero(dto.genero());
        novoLivro.setAnoPublicacao(dto.anoPublicacao());
        novoLivro.setQuantidadeExemplares(dto.quantidadeExemplares());

        return livroRepository.save(novoLivro);
    }

    public List<Livro> listarLivros() {
        return livroRepository.findAll();
    }

    @Transactional
    public Livro atualizarEstoque(Long id, EstoqueRequestDTO dto) {
        Livro livro = livroRepository.findById(id)
                .orElseThrow(() -> new RegraNegocioException("Livro não encontrado com o ID"));

        Integer novoEstoque = livro.getQuantidadeExemplares()+ dto.quantidade();
        livro.setQuantidadeExemplares(novoEstoque);
        return livroRepository.save(livro);
    }

    @Transactional
    public Livro reduzirEstoque(Long id, ReduzEstoqueRequestDTO dto) {
        Livro livro = livroRepository.findById(id)
                .orElseThrow(() -> new RegraNegocioException("Livro não encontrado com o ID"));

        Integer novoEstoque = livro.getQuantidadeExemplares() - dto.quantidade();
        if (novoEstoque < 0) {
            throw new RegraNegocioException("Não é possível reduzir o estoque abaixo de zero");
        }
        livro.setQuantidadeExemplares(novoEstoque);
        return livroRepository.save(livro);
    }
}
