package com.nura.backend.controller;

import com.nura.backend.models.PerfilClinico;
import com.nura.backend.repository.PerfilClinicoRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/perfil-clinico")
public class PerfilClinicoController {

    private final PerfilClinicoRepository perfilClinicoRepository;

    public PerfilClinicoController(PerfilClinicoRepository perfilClinicoRepository) {
        this.perfilClinicoRepository = perfilClinicoRepository;
    }

    @GetMapping("/cliente/{clienteId}")
    public ResponseEntity<PerfilClinico> buscarPorClienteId(@PathVariable Long clienteId) {
        return perfilClinicoRepository.findByClienteId(clienteId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.noContent().build());
    }

    @PostMapping
    public ResponseEntity<?> salvar(@RequestBody PerfilClinico perfil) {
        Optional<PerfilClinico> existingOpt = perfilClinicoRepository.findByClienteId(perfil.getClienteId());
        
        PerfilClinico saved;
        if (existingOpt.isPresent()) {
            PerfilClinico existing = existingOpt.get();
            existing.setPeso(perfil.getPeso());
            existing.setAltura(perfil.getAltura());
            existing.setRestricao(perfil.getRestricao());
            existing.setAlergias(perfil.getAlergias());
            saved = perfilClinicoRepository.save(existing);
        } else {
            saved = perfilClinicoRepository.save(perfil);
        }
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/cliente/{clienteId}")
    @Transactional
    public ResponseEntity<?> excluir(@PathVariable Long clienteId) {
        Optional<PerfilClinico> existingOpt = perfilClinicoRepository.findByClienteId(clienteId);
        if (existingOpt.isPresent()) {
            perfilClinicoRepository.deleteByClienteId(clienteId);
            return ResponseEntity.ok(Map.of("success", true, "message", "Perfil clínico removido com sucesso."));
        }
        return ResponseEntity.notFound().build();
    }
}
