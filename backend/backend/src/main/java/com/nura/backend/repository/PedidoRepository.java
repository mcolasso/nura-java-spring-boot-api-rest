package com.nura.backend.repository;

import com.nura.backend.models.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PedidoRepository extends JpaRepository<Pedido, Long> {
    
    List<Pedido> findByClienteIdOrderByCreatedAtDesc(Long clienteId);
    List<Pedido> findAllByOrderByCreatedAtDesc();
}
