package com.carvalho.backend.dto;

import com.carvalho.backend.model.GeneroLivro;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record LivroRequestDTO(
        @NotBlank(message = "O título é obrigatório")
        String titulo,

        @NotBlank(message = "O autor é obrigatório")
        String autor,

        @NotNull(message = "Adicione um genero para cadastrar o livro")
        GeneroLivro genero,

        @NotBlank(message = "O ISBN é obrigatório")
        @Size(min = 10, max = 13, message = "O ISBN deve ter entre 10 e 13 caracteres")
        String isbn,

        @NotNull(message = "O ano de publicação é obrigatório")
        Integer anoPublicacao,

        @NotNull(message = "A quantidade de exemplares é obrigatória")
        Integer quantidadeExemplares
) {}
