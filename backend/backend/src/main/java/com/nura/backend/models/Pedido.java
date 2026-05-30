package com.nura.backend.models;

import com.nura.backend.models.converters.JsonMapListConverter;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import org.hibernate.annotations.CreationTimestamp;
import java.util.List;
import java.util.Map;

@Entity
@Table(name = "pedidos")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Pedido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "cliente_id", nullable = false)
    private Long clienteId;

    @Column(nullable = false, columnDefinition = "DECIMAL(10,2)")
    private Double total;

    @Column(nullable = false, columnDefinition = "DECIMAL(10,2)")
    @Builder.Default
    private Double subtotal = 0.0;

    @Column(nullable = false, columnDefinition = "DECIMAL(10,2)")
    @Builder.Default
    private Double frete = 0.0;

    @Column(columnDefinition = "TEXT")
    private String endereco;

    @Column(name = "metodo_pagamento", length = 50)
    @Builder.Default
    private String metodoPagamento = "PIX";

    @Column(name = "dados_pagamento", columnDefinition = "TEXT")
    private String dadosPagamento;

    @Convert(converter = JsonMapListConverter.class)
    @Column(nullable = false, columnDefinition = "TEXT")
    private List<Map<String, Object>> itens;

    @Column(length = 50)
    @Builder.Default
    private String status = "Em Preparo";

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
