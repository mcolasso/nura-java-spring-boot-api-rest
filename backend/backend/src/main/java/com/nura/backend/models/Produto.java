package com.nura.backend.models;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.nura.backend.models.converters.JsonListConverter;
import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Table(name = "produtos")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Produto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nome;

    @Column(columnDefinition = "TEXT")
    private String descricao;

    @Column(nullable = false, columnDefinition = "DECIMAL(10,2)")
    private Double preco;

    @Column(length = 500)
    private String img;

    @Column(length = 100)
    private String tag;

    @Convert(converter = JsonListConverter.class)
    @Column(columnDefinition = "TEXT")
    private List<String> alergias;

    @Convert(converter = JsonListConverter.class)
    @Column(columnDefinition = "TEXT")
    private List<String> restricoes;

    @Column(nullable = false)
    @Builder.Default
    private Integer estoque = 15;

    @JsonProperty("desc")
    public String getDesc() {
        return this.descricao;
    }
}
