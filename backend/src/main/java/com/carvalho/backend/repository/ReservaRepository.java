package com.carvalho.backend.repository;

import com.carvalho.backend.model.Reserva;
import com.carvalho.backend.model.StatusReserva;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface ReservaRepository extends JpaRepository<Reserva, Long> {
    List<Reserva> findByStatusOrderByDataReservaAsc(StatusReserva status);
    List<Reserva> findByUsuario_EmailAndStatusOrderByDataReservaDesc(String email, StatusReserva status);
    List<Reserva> findByStatusAndExpiraEmLessThanEqual(StatusReserva status, LocalDateTime instante);
    boolean existsByUsuario_EmailAndLivro_IdAndStatus(String email, Long livroId, StatusReserva status);
}
