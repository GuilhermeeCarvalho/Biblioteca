package com.carvalho.backend.dto;

import com.carvalho.backend.model.PerfilUsuario;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UserRequestDTO (
    @NotBlank(message = "o nome não pode ser nulo ")
    @Size(min = 3, max = 150, message = "O nome deve ter entre 3 e 150 caracteres")
    String nome,

    @NotBlank(message = "o telefone não pode ser nulo ")
    @Size (min = 11, max = 11, message = "o telefone deve ter 11 digitos")
    String telefone,

    @NotBlank(message = "defina um email ")
    @Email(message = "adicione um email válido")
    String email,

    @NotBlank(message = "A senha é obrigatória")
    @Size(min = 8, message = "A senha deve ter no mínimo 6 caracteres")
    String senha,

    @NotNull(message = "O perfil do usuário é obrigatório")
    PerfilUsuario perfil
){}

