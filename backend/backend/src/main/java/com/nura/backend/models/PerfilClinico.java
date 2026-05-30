package com.nura.backend.models;

import com.nura.backend.models.converters.JsonListConverter;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.util.List;

@Entity
@Table(name = "perfil_clinico")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PerfilClinico {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "cliente_id", nullable = false)
    private Long clienteId;

    @Column(columnDefinition = "DECIMAL(5,2)")
    private Double peso;

    @Column(columnDefinition = "DECIMAL(4,2)")
    private Double altura;

    @Column(length = 50)
    private String restricao;

    @Convert(converter = JsonListConverter.class)
    @Column(columnDefinition = "TEXT")
    private List<String> alergias;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
