package com.carvalho.backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "tb_livros")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(of = "id")
public class Livro {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String titulo;

    @Column(nullable = false, length = 100)
    private String autor;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 100)
    private GeneroLivro genero;

    @Column(nullable = false, unique = true, length = 13)
    private String isbn;

    @Column(nullable = false)
    private Integer anoPublicacao;

    @Column(nullable = false)
    private Integer quantidadeExemplares;

    @Column(columnDefinition = "TEXT")
    private String sinopse;

    @Column(length = 150)
    private String editora;

    @Column(length = 80)
    private String idioma;

    @Column(columnDefinition = "TEXT")
    private String imagemCapa;

    @Column(columnDefinition = "TEXT")
    private String imagemVerso;
}
