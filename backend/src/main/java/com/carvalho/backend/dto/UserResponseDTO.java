package com.carvalho.backend.dto;

import com.carvalho.backend.model.User;

public record UserResponseDTO(Long id, String nome, String email, String telefone, String perfil) {
    public UserResponseDTO(User usuario){
        this(usuario.getId(), usuario.getNome(), usuario.getEmail(), usuario.getTelefone(), usuario.getPerfil().name());
    }
}
