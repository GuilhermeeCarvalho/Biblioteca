package com.carvalho.backend.controller;

import com.carvalho.backend.model.User;
import com.carvalho.backend.dto.UserRequestDTO;
import com.carvalho.backend.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.List;
import com.carvalho.backend.dto.UserResponseDTO;

@RestController
@RequestMapping("/api/user")
public class UserController {
    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping
    public ResponseEntity<User> criar(@RequestBody @Valid UserRequestDTO dados) {
        User usuarioSalvo = userService.cadastrarUsuario(dados);
        return ResponseEntity.status(HttpStatus.CREATED).body(usuarioSalvo);
    }

    @GetMapping
    public ResponseEntity<List<UserResponseDTO>> listarUsuarios() {
        return ResponseEntity.ok(userService.listarUsuarios());
    }
}
