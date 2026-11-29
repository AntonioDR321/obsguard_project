package com.obsguard.repository;

import com.obsguard.entity.CodigoEstado;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CodigoEstadoRepository extends JpaRepository<CodigoEstado, Integer> {
    Optional<CodigoEstado> findByCodigo(String codigo);
}
