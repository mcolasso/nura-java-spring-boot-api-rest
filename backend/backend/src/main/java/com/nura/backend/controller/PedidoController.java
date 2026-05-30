package com.nura.backend.controller;

import com.nura.backend.models.Pedido;
import com.nura.backend.models.Produto;
import com.nura.backend.repository.ClienteRepository;
import com.nura.backend.repository.PedidoRepository;
import com.nura.backend.repository.ProdutoRepository;
import com.nura.backend.service.EncryptionService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/pedidos")
public class PedidoController {

    private final PedidoRepository pedidoRepository;
    private final ClienteRepository clienteRepository;
    private final ProdutoRepository produtoRepository;
    private final EncryptionService encryptionService;

    public PedidoController(PedidoRepository pedidoRepository,
                            ClienteRepository clienteRepository,
                            ProdutoRepository produtoRepository,
                            EncryptionService encryptionService) {
        this.pedidoRepository = pedidoRepository;
        this.clienteRepository = clienteRepository;
        this.produtoRepository = produtoRepository;
        this.encryptionService = encryptionService;
    }

    @GetMapping
    public List<Map<String, Object>> listarTodos() {
        List<Pedido> pedidos = pedidoRepository.findAllByOrderByCreatedAtDesc();
        return pedidos.stream().map(p -> {
            Map<String, Object> map = new java.util.HashMap<>();
            map.put("id", p.getId());
            map.put("clienteId", p.getClienteId());
            map.put("total", p.getTotal());
            map.put("subtotal", p.getSubtotal());
            map.put("frete", p.getFrete());
            map.put("endereco", p.getEndereco());
            map.put("metodoPagamento", p.getMetodoPagamento());
            map.put("dadosPagamento", p.getDadosPagamento());
            map.put("itens", p.getItens());
            map.put("status", p.getStatus());
            map.put("createdAt", p.getCreatedAt());

            clienteRepository.findById(p.getClienteId()).ifPresent(c -> {
                map.put("clienteNome", c.getNome());
                map.put("clienteEmail", c.getEmail());
                map.put("clienteTelefone", c.getTelefone());
            });
            return map;
        }).collect(Collectors.toList());
    }

    @GetMapping("/cliente/{clienteId}")
    public List<Pedido> listarPorCliente(@PathVariable Long clienteId) {
        return pedidoRepository.findByClienteIdOrderByCreatedAtDesc(clienteId);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> buscarPorId(@PathVariable Long id) {
        Optional<Pedido> opt = pedidoRepository.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Pedido p = opt.get();
        Map<String, Object> map = new java.util.HashMap<>();
        map.put("id", p.getId());
        map.put("clienteId", p.getClienteId());
        map.put("total", p.getTotal());
        map.put("subtotal", p.getSubtotal());
        map.put("frete", p.getFrete());
        map.put("endereco", p.getEndereco());
        map.put("metodoPagamento", p.getMetodoPagamento());
        map.put("itens", p.getItens());
        map.put("status", p.getStatus());
        map.put("createdAt", p.getCreatedAt());

        if (p.getDadosPagamento() != null && !p.getDadosPagamento().isEmpty()) {
            String decrypted = encryptionService.decrypt(p.getDadosPagamento());
            map.put("dadosPagamento", decrypted);
        } else {
            map.put("dadosPagamento", "");
        }

        return ResponseEntity.ok(map);
    }

    @PostMapping("/finalizar")
    public ResponseEntity<?> finalizar(@RequestBody Pedido pedido) {
        if (pedido.getItens() == null || pedido.getItens().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Seu carrinho está vazio."));
        }

        if (pedido.getDadosPagamento() != null && !pedido.getDadosPagamento().trim().isEmpty()) {
            String encrypted = encryptionService.encrypt(pedido.getDadosPagamento());
            pedido.setDadosPagamento(encrypted);
        }

        pedido.setStatus("Pagamento Pendente");
        Pedido saved = pedidoRepository.save(pedido);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping("/{id}/aprovar")
    @Transactional
    public ResponseEntity<?> aprovarPagamento(@PathVariable Long id) {
        Optional<Pedido> opt = pedidoRepository.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        Pedido p = opt.get();
        p.setStatus("Em Preparo");
        pedidoRepository.save(p);

        // Decrement stock
        List<Map<String, Object>> items = p.getItens();
        if (items != null) {
            for (Map<String, Object> item : items) {
                try {
                    Number prodIdNum = (Number) item.get("id");
                    Number qtdNum = (Number) item.get("qtd");
                    if (prodIdNum != null && qtdNum != null) {
                        Long prodId = prodIdNum.longValue();
                        Integer qtd = qtdNum.intValue();
                        Optional<Produto> optProd = produtoRepository.findById(prodId);
                        if (optProd.isPresent()) {
                            Produto prod = optProd.get();
                            prod.setEstoque(Math.max(0, prod.getEstoque() - qtd));
                            produtoRepository.save(prod);
                        }
                    }
                } catch (Exception e) {
                    // Log and ignore single item error to prevent crashing the order
                    System.err.println("Erro ao decrementar estoque de item do pedido: " + e.getMessage());
                }
            }
        }

        return ResponseEntity.ok(Map.of("success", true, "message", "Pagamento aprovado e estoque atualizado."));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> atualizarStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Optional<Pedido> opt = pedidoRepository.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Pedido p = opt.get();
        p.setStatus(body.get("status"));
        pedidoRepository.save(p);
        return ResponseEntity.ok(p);
    }
}
