package com.nura.backend.controller;

import com.nura.backend.models.Cliente;
import com.nura.backend.repository.ClienteRepository;
import com.nura.backend.repository.PerfilClinicoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/clientes")
public class ClienteController {

    private final ClienteRepository clienteRepository;
    private final PerfilClinicoRepository perfilClinicoRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public ClienteController(ClienteRepository clienteRepository, 
                             PerfilClinicoRepository perfilClinicoRepository, 
                             BCryptPasswordEncoder passwordEncoder) {
        this.clienteRepository = clienteRepository;
        this.perfilClinicoRepository = perfilClinicoRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String senha = credentials.get("senha");

        Optional<Cliente> optCliente = clienteRepository.findByEmail(email);
        if (optCliente.isPresent() && passwordEncoder.matches(senha, optCliente.get().getSenha())) {
            return ResponseEntity.ok(optCliente.get());
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "E-mail ou senha incorretos."));
    }

    @PostMapping("/cadastrar")
    public ResponseEntity<?> cadastrar(@RequestBody Cliente newCliente) {
        if (clienteRepository.findByEmail(newCliente.getEmail()).isPresent()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", "E-mail já cadastrado."));
        }
        newCliente.setSenha(passwordEncoder.encode(newCliente.getSenha()));
        Cliente saved = clienteRepository.save(newCliente);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/atualizar/{id}")
    public ResponseEntity<?> atualizar(@PathVariable Long id, @RequestBody Map<String, String> body) {
        Optional<Cliente> optCliente = clienteRepository.findById(id);
        if (optCliente.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Cliente não encontrado."));
        }

        Cliente cliente = optCliente.get();
        cliente.setNome(body.get("nome"));
        
        String newEmail = body.get("email");
        Optional<Cliente> emailOwner = clienteRepository.findByEmail(newEmail);
        if (emailOwner.isPresent() && !emailOwner.get().getId().equals(id)) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", "E-mail já está em uso por outro usuário."));
        }
        cliente.setEmail(newEmail);
        cliente.setTelefone(body.get("telefone"));

        String newPassword = body.get("senha");
        if (newPassword != null && !newPassword.trim().isEmpty()) {
            cliente.setSenha(passwordEncoder.encode(newPassword));
        }

        Cliente updated = clienteRepository.save(cliente);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<?> deletar(@PathVariable Long id) {
        if (!clienteRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("message", "Cliente não encontrado."));
        }
        perfilClinicoRepository.deleteByClienteId(id);
        clienteRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true, "message", "Conta excluída com sucesso."));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> buscarPorId(@PathVariable Long id) {
        return clienteRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
