package com.carvalho.backend.service;

import com.carvalho.backend.model.User;
import com.carvalho.backend.dto.UserRequestDTO;
import com.carvalho.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.carvalho.backend.exception.EntidadeDuplicadaException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import java.util.List;
import java.util.stream.Collectors;
import com.carvalho.backend.dto.UserResponseDTO;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, BCryptPasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public User cadastrarUsuario(UserRequestDTO dto) {
        if (userRepository.existsByEmail(dto.email())) {
            throw new EntidadeDuplicadaException("Já existe um usuário cadastrado com este email " );
        }

        User novoUsuario = new User();
        novoUsuario.setNome(dto.nome());
        novoUsuario.setEmail(dto.email());
        novoUsuario.setPerfil(dto.perfil());
        novoUsuario.setTelefone(dto.telefone());

        String senhaCriptografada = passwordEncoder.encode(dto.senha());
        novoUsuario.setSenha(senhaCriptografada);

        return userRepository.save(novoUsuario);
    }

    public List<UserResponseDTO> listarUsuarios() {
        return userRepository.findAll().stream().map(UserResponseDTO::new).collect(Collectors.toList());
    }
}
