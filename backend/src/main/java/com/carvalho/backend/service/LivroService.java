package com.carvalho.backend.service;

import com.carvalho.backend.dto.LivroRequestDTO;
import com.carvalho.backend.model.Livro;
import com.carvalho.backend.repository.LivroRepository;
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
        novoLivro.setAnoPublicacao(dto.anoPublicacao());
        novoLivro.setQuantidadeExemplares(dto.quantidadeExemplares());

        return livroRepository.save(novoLivro);
    }

    public List<Livro> listarLivros() {
        return livroRepository.findAll();
    }

}
