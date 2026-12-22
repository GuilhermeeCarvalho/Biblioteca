package com.carvalho.backend.service;

import com.carvalho.backend.dto.EmprestimoRequestDTO;
import com.carvalho.backend.dto.EmprestimoResponseDTO;
import com.carvalho.backend.exception.RegraNegocioException;
import com.carvalho.backend.model.Emprestimo;
import com.carvalho.backend.model.Livro;
import com.carvalho.backend.model.StatusEmprestimo;
import com.carvalho.backend.model.User;
import com.carvalho.backend.repository.EmprestimoRepository;
import com.carvalho.backend.repository.LivroRepository;
import com.carvalho.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;

import java.time.LocalDate;

@Service
public class EmprestimoService {

    private final EmprestimoRepository emprestimoRepository;
    private final LivroRepository livroRepository;
    private final UserRepository usuarioRepository;

    public EmprestimoService(EmprestimoRepository emprestimoRepository, LivroRepository livroRepository, UserRepository usuarioRepository) {
        this.emprestimoRepository = emprestimoRepository;
        this.livroRepository = livroRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional
    public EmprestimoResponseDTO realizarEmprestimo(EmprestimoRequestDTO dto) {
        User usuario = usuarioRepository.findById(dto.userId())
                .orElseThrow(() -> new RegraNegocioException("Usuário não encontrado."));

        Livro livro = livroRepository.findById(dto.livroId())
                .orElseThrow(() -> new RegraNegocioException("Livro não encontrado."));

        if (livro.getQuantidadeExemplares() <= 0) {
            throw new RegraNegocioException("Não há exemplares disponíveis para este livro.");
        }

        if (emprestimoRepository.existsByUsuarioAndLivroAndStatus(usuario, livro, StatusEmprestimo.ATIVO)) {
            throw new RegraNegocioException("Usuário já possui um empréstimo ativo deste livro.");
        }

        livro.setQuantidadeExemplares(livro.getQuantidadeExemplares() - 1);
        livroRepository.save(livro);

        Emprestimo emprestimo = new Emprestimo();
        emprestimo.setUsuario(usuario);
        emprestimo.setLivro(livro);
        emprestimo.setDataEmprestimo(LocalDate.now());
        emprestimo.setDataDevolucaoPrevista(LocalDate.now().plusDays(14));
        emprestimo.setStatus(StatusEmprestimo.ATIVO);

        emprestimoRepository.save(emprestimo);

        return new EmprestimoResponseDTO(
                emprestimo.getId(),
                livro.getTitulo(),
                usuario.getNome(),
                emprestimo.getDataEmprestimo(),
                emprestimo.getDataDevolucaoPrevista(),
                emprestimo.getStatus().name()
        );
    }

    @Transactional
    public EmprestimoResponseDTO realizarEmprestimoReservado(User usuario, Livro livro) {
        if (emprestimoRepository.existsByUsuarioAndLivroAndStatus(usuario, livro, StatusEmprestimo.ATIVO)) {
            throw new RegraNegocioException("Usuário já possui um empréstimo ativo deste livro.");
        }
        Emprestimo emprestimo = new Emprestimo();
        emprestimo.setUsuario(usuario);
        emprestimo.setLivro(livro);
        emprestimo.setDataEmprestimo(LocalDate.now());
        emprestimo.setDataDevolucaoPrevista(LocalDate.now().plusDays(14));
        emprestimo.setStatus(StatusEmprestimo.ATIVO);
        emprestimo = emprestimoRepository.save(emprestimo);
        return new EmprestimoResponseDTO(emprestimo.getId(), livro.getTitulo(), usuario.getNome(),
                emprestimo.getDataEmprestimo(), emprestimo.getDataDevolucaoPrevista(), emprestimo.getStatus().name());
    }

    @Transactional
    public EmprestimoResponseDTO devolverLivro(Long idEmprestimo) {
        Emprestimo emprestimo = emprestimoRepository.findById(idEmprestimo)
                .orElseThrow(() -> new RegraNegocioException("Empréstimo não encontrado."));

        if (emprestimo.getStatus() == StatusEmprestimo.DEVOLVIDO) {
            throw new RegraNegocioException("Este empréstimo já consta como devolvido.");
        }

        emprestimo.setStatus(StatusEmprestimo.DEVOLVIDO);
        emprestimo.setDataDevolucao(LocalDate.now());

        Livro livro = emprestimo.getLivro();
        livro.setQuantidadeExemplares(livro.getQuantidadeExemplares() + 1);

        livroRepository.save(livro);
        emprestimo = emprestimoRepository.save(emprestimo);

        return new EmprestimoResponseDTO(
                emprestimo.getId(),
                livro.getTitulo(),
                emprestimo.getUsuario().getNome(),
                emprestimo.getDataEmprestimo(),
                emprestimo.getDataDevolucaoPrevista(),
                emprestimo.getStatus().name()
        );
    }

    public List<EmprestimoResponseDTO> listarEmprestimos() {
       return emprestimoRepository.findByStatus(StatusEmprestimo.ATIVO).stream()
                .map(emprestimo -> new EmprestimoResponseDTO(
                        emprestimo.getId(),
                        emprestimo.getLivro().getTitulo(),
                        emprestimo.getUsuario().getNome(),
                        emprestimo.getDataEmprestimo(),
                        emprestimo.getDataDevolucaoPrevista(),
                        emprestimo.getStatus().name()
                ))
                .collect(Collectors.toList());
    }

    public List<EmprestimoResponseDTO> listarEmprestimosDoUsuario(String email) {
        return emprestimoRepository.findByUsuario_EmailAndStatus(email, StatusEmprestimo.ATIVO).stream()
                .map(emprestimo -> new EmprestimoResponseDTO(
                        emprestimo.getId(),
                        emprestimo.getLivro().getTitulo(),
                        emprestimo.getUsuario().getNome(),
                        emprestimo.getDataEmprestimo(),
                        emprestimo.getDataDevolucaoPrevista(),
                        emprestimo.getStatus().name()
                ))
                .collect(Collectors.toList());
    }

    @Transactional
    public EmprestimoResponseDTO renovarEmprestimo(Long idEmprestimo, String emailUsuario) {
        Emprestimo emprestimo = emprestimoRepository.findById(idEmprestimo)
                .orElseThrow(() -> new RegraNegocioException("Empréstimo não encontrado."));

        if (!emprestimo.getUsuario().getEmail().equalsIgnoreCase(emailUsuario)) {
            throw new RegraNegocioException("Você só pode renovar seus próprios empréstimos.");
        }
        if (emprestimo.getStatus() != StatusEmprestimo.ATIVO) {
            throw new RegraNegocioException("Somente empréstimos ativos podem ser renovados.");
        }
        if (emprestimo.getDataDevolucaoPrevista().isBefore(LocalDate.now())) {
            throw new RegraNegocioException("Empréstimos vencidos não podem ser renovados.");
        }

        emprestimo.setDataDevolucaoPrevista(emprestimo.getDataDevolucaoPrevista().plusDays(14));
        emprestimo = emprestimoRepository.save(emprestimo);

        return new EmprestimoResponseDTO(
                emprestimo.getId(),
                emprestimo.getLivro().getTitulo(),
                emprestimo.getUsuario().getNome(),
                emprestimo.getDataEmprestimo(),
                emprestimo.getDataDevolucaoPrevista(),
                emprestimo.getStatus().name()
        );
    }
}
