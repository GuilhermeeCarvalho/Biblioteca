package com.carvalho.backend.service;

import com.carvalho.backend.dto.EmprestimoResponseDTO;
import com.carvalho.backend.dto.ReservaResponseDTO;
import com.carvalho.backend.exception.RegraNegocioException;
import com.carvalho.backend.model.Livro;
import com.carvalho.backend.model.Reserva;
import com.carvalho.backend.model.StatusEmprestimo;
import com.carvalho.backend.model.StatusReserva;
import com.carvalho.backend.model.User;
import com.carvalho.backend.repository.EmprestimoRepository;
import com.carvalho.backend.repository.LivroRepository;
import com.carvalho.backend.repository.ReservaRepository;
import com.carvalho.backend.repository.UserRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ReservaService {
    private final ReservaRepository reservaRepository;
    private final LivroRepository livroRepository;
    private final UserRepository usuarioRepository;
    private final EmprestimoRepository emprestimoRepository;
    private final EmprestimoService emprestimoService;

    public ReservaService(ReservaRepository reservaRepository, LivroRepository livroRepository,
                          UserRepository usuarioRepository, EmprestimoRepository emprestimoRepository,
                          EmprestimoService emprestimoService) {
        this.reservaRepository = reservaRepository;
        this.livroRepository = livroRepository;
        this.usuarioRepository = usuarioRepository;
        this.emprestimoRepository = emprestimoRepository;
        this.emprestimoService = emprestimoService;
    }

    @Transactional
    public ReservaResponseDTO reservar(String email, Long livroId) {
        expirarReservasVencidas();
        User usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new RegraNegocioException("Usuário autenticado não foi encontrado."));
        Livro livro = livroRepository.findById(livroId)
                .orElseThrow(() -> new RegraNegocioException("Livro não encontrado."));

        if (livro.getQuantidadeExemplares() < 1) {
            throw new RegraNegocioException("Não há exemplares disponíveis para reserva.");
        }
        if (emprestimoRepository.existsByUsuarioAndLivroAndStatus(usuario, livro, StatusEmprestimo.ATIVO)) {
            throw new RegraNegocioException("Você já possui um empréstimo ativo deste livro.");
        }
        if (reservaRepository.existsByUsuario_EmailAndLivro_IdAndStatus(email, livroId, StatusReserva.ATIVA)) {
            throw new RegraNegocioException("Você já possui uma reserva ativa deste livro.");
        }

        LocalDateTime agora = LocalDateTime.now();
        livro.setQuantidadeExemplares(livro.getQuantidadeExemplares() - 1);
        livroRepository.save(livro);
        Reserva reserva = new Reserva(null, usuario, livro, agora, agora.plusHours(24), StatusReserva.ATIVA);
        return toResponse(reservaRepository.save(reserva));
    }

    @Transactional(readOnly = true)
    public List<ReservaResponseDTO> listarAtivas() {
        return reservaRepository.findByStatusOrderByDataReservaAsc(StatusReserva.ATIVA)
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<ReservaResponseDTO> listarMinhas(String email) {
        return reservaRepository.findByUsuario_EmailAndStatusOrderByDataReservaDesc(email, StatusReserva.ATIVA)
                .stream().map(this::toResponse).toList();
    }

    @Transactional
    public EmprestimoResponseDTO confirmarRetirada(Long reservaId) {
        Reserva reserva = reservaRepository.findById(reservaId)
                .orElseThrow(() -> new RegraNegocioException("Reserva não encontrada."));
        if (reserva.getStatus() != StatusReserva.ATIVA) {
            throw new RegraNegocioException("Esta reserva não está mais ativa.");
        }
        if (!LocalDateTime.now().isBefore(reserva.getExpiraEm())) {
            expirar(reserva);
            throw new RegraNegocioException("O prazo desta reserva expirou; o exemplar voltou ao estoque.");
        }

        EmprestimoResponseDTO emprestimo = emprestimoService.realizarEmprestimoReservado(
                reserva.getUsuario(), reserva.getLivro());
        reserva.setStatus(StatusReserva.RETIRADA);
        reservaRepository.save(reserva);
        return emprestimo;
    }

    @Scheduled(fixedDelay = 60_000)
    @Transactional
    public void expirarReservasVencidas() {
        reservaRepository.findByStatusAndExpiraEmLessThanEqual(StatusReserva.ATIVA, LocalDateTime.now())
                .forEach(this::expirar);
    }

    private void expirar(Reserva reserva) {
        if (reserva.getStatus() != StatusReserva.ATIVA) return;
        Livro livro = reserva.getLivro();
        livro.setQuantidadeExemplares(livro.getQuantidadeExemplares() + 1);
        livroRepository.save(livro);
        reserva.setStatus(StatusReserva.EXPIRADA);
        reservaRepository.save(reserva);
    }

    private ReservaResponseDTO toResponse(Reserva reserva) {
        return new ReservaResponseDTO(reserva.getId(), reserva.getLivro().getTitulo(),
                reserva.getUsuario().getNome(), reserva.getDataReserva(), reserva.getExpiraEm(),
                reserva.getStatus().name());
    }
}
