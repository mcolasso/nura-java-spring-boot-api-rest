package com.nura.backend.repository;

import com.nura.backend.models.PerfilClinico;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface PerfilClinicoRepository extends JpaRepository<PerfilClinico, Long> {
    
    Optional<PerfilClinico> findByClienteId(Long clienteId);
    void deleteByClienteId(Long clienteId);
}
