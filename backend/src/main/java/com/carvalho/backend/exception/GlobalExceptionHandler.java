package com.carvalho.backend.exception;
import com.carvalho.backend.dto.ErroResponseDTO;
import com.carvalho.backend.dto.ErroResponseDTO.CampoInvalidoDTO;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.core.AuthenticationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;

import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;

@ControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ErroResponseDTO> handleFalhaAutenticacao(
            AuthenticationException ex, HttpServletRequest request) {

        HttpStatus status = HttpStatus.UNAUTHORIZED;
        ErroResponseDTO erro = new ErroResponseDTO(
                Instant.now(),
                status.value(),
                "Falha na autenticação",
                "Email ou senha inválidos.",
                request.getRequestURI(),
                null
        );
        return ResponseEntity.status(status).body(erro);
    }

    @ExceptionHandler(EntidadeDuplicadaException.class)
    public ResponseEntity<ErroResponseDTO> handleEntidadeDuplicada(
            EntidadeDuplicadaException ex, HttpServletRequest request) {

        HttpStatus status = HttpStatus.CONFLICT;
        ErroResponseDTO erro = new ErroResponseDTO(
                Instant.now(),
                status.value(),
                "Recurso já existente",
                ex.getMessage(),
                request.getRequestURI(),
                null
        );
        return ResponseEntity.status(status).body(erro);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErroResponseDTO> handleValidacaoCampos(
            MethodArgumentNotValidException ex, HttpServletRequest request) {

        HttpStatus status = HttpStatus.BAD_REQUEST;

        List<CampoInvalidoDTO> camposInvalidos = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .map(error -> new CampoInvalidoDTO(error.getField(), error.getDefaultMessage()))
                .collect(Collectors.toList());

        ErroResponseDTO erro = new ErroResponseDTO(
                Instant.now(),
                status.value(),
                "Erro de validação",
                "Um ou mais campos contêm dados inválidos. Verifique os detalhes.",
                request.getRequestURI(),
                camposInvalidos
        );
        return ResponseEntity.status(status).body(erro);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErroResponseDTO> handleGenericException(
            Exception ex, HttpServletRequest request) {

        HttpStatus status = HttpStatus.INTERNAL_SERVER_ERROR;
        ErroResponseDTO erro = new ErroResponseDTO(
                Instant.now(),
                status.value(),
                "Erro interno do servidor",
                "Ocorreu um erro inesperado no sistema. Entre em contato com o administrador.",
                request.getRequestURI(),
                null
        );
        return ResponseEntity.status(status).body(erro);
    }

    @ExceptionHandler(RegraNegocioException.class)
    public ResponseEntity<ErroResponseDTO> handleRegraNegocio(
            RegraNegocioException ex, HttpServletRequest request) {

        HttpStatus status = HttpStatus.BAD_REQUEST;
        ErroResponseDTO erro = new ErroResponseDTO(
                Instant.now(),
                status.value(),
                "Violação de Regra de Negócio",
                ex.getMessage(),
                request.getRequestURI(),
                null
        );
        return ResponseEntity.status(status).body(erro);
    }
}
