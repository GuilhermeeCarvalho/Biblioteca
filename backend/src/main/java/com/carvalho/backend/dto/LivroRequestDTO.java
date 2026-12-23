package com.carvalho.backend.dto;

import com.carvalho.backend.model.GeneroLivro;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Min;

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
        @Min(value = 0, message = "A quantidade não pode ser negativa")
        Integer quantidadeExemplares,

        @NotBlank(message = "A sinopse é obrigatória")
        String sinopse,

        @NotBlank(message = "A editora é obrigatória")
        @Size(max = 150, message = "A editora deve ter no máximo 150 caracteres")
        String editora,

        @NotBlank(message = "O idioma é obrigatório")
        @Size(max = 80, message = "O idioma deve ter no máximo 80 caracteres")
        String idioma,

        @NotBlank(message = "A imagem da capa é obrigatória")
        String imagemCapa,

        @NotBlank(message = "A imagem do verso é obrigatória")
        String imagemVerso
) {}
