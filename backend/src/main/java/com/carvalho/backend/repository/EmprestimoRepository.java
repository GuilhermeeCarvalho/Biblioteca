package com.carvalho.backend.repository;

import com.carvalho.backend.model.Emprestimo;
import com.carvalho.backend.model.Livro;
import com.carvalho.backend.model.StatusEmprestimo;
import com.carvalho.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EmprestimoRepository extends JpaRepository<Emprestimo, Long> {
    boolean existsByUsuarioAndLivroAndStatus(User usuario, Livro livro, StatusEmprestimo status);
    List<Emprestimo> findByStatus(StatusEmprestimo status);
    List<Emprestimo> findByUsuario_EmailAndStatus(String email, StatusEmprestimo status);
}
