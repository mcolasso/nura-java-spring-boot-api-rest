package com.nura.backend.controller;

import com.nura.backend.models.Produto;
import com.nura.backend.repository.ProdutoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/produtos")
public class ProdutoController {

    private final ProdutoRepository produtoRepository;

    public ProdutoController(ProdutoRepository produtoRepository) {
        this.produtoRepository = produtoRepository;
    }

    @GetMapping
    public List<Produto> listar(@RequestParam(value = "busca", required = false) String busca) {
        if (busca != null && !busca.trim().isEmpty()) {
            return produtoRepository.findByNomeContainingIgnoreCaseOrDescricaoContainingIgnoreCaseOrTagContainingIgnoreCase(
                    busca, busca, busca);
        }
        return produtoRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Produto> buscarPorId(@PathVariable Long id) {
        return produtoRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Produto> criar(@RequestBody Produto produto) {
        Produto saved = produtoRepository.save(produto);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> atualizar(@PathVariable Long id, @RequestBody Produto updatedProduto) {
        Optional<Produto> opt = produtoRepository.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Produto não encontrado."));
        }

        Produto produto = opt.get();
        produto.setNome(updatedProduto.getNome());
        produto.setDescricao(updatedProduto.getDescricao());
        produto.setPreco(updatedProduto.getPreco());
        produto.setImg(updatedProduto.getImg());
        produto.setTag(updatedProduto.getTag());
        produto.setAlergias(updatedProduto.getAlergias());
        produto.setRestricoes(updatedProduto.getRestricoes());
        produto.setEstoque(updatedProduto.getEstoque());

        Produto saved = produtoRepository.save(produto);
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletar(@PathVariable Long id) {
        if (!produtoRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Produto não encontrado."));
        }
        try {
            produtoRepository.deleteById(id);
            return ResponseEntity.ok(Map.of("success", true, "message", "Produto excluído com sucesso."));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Erro ao excluir produto. Verifique se ele está associado a algum pedido."));
        }
    }
}
