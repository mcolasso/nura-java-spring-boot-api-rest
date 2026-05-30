package com.nura.backend.repository;

import com.nura.backend.models.Produto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ProdutoRepository extends JpaRepository<Produto, Long> {
    
    List<Produto> findByNomeContainingIgnoreCaseOrDescricaoContainingIgnoreCaseOrTagContainingIgnoreCase(
        String nome, String descricao, String tag
    );
}
