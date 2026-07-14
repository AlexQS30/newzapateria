package com.back.zapateria.controller;

import com.back.zapateria.dto.PaymentMethodDTO;
import com.back.zapateria.repository.PaymentMethodRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "*")
@Tag(name = "Pagos", description = "Servicios para gestionar métodos de pago")
public class PaymentController {

    @Autowired
    private PaymentMethodRepository repository;

    @GetMapping("/methods")
    @Operation(summary = "Listar métodos de pago", description = "Retorna los métodos de pago soportados")
    public ResponseEntity<List<PaymentMethodDTO>> getPaymentMethods() {
        return ResponseEntity.ok(repository.findAll().stream()
            .map(pm -> new PaymentMethodDTO(pm.getId(), pm.getName(), pm.getIconClass(), pm.getInstructions()))
            .collect(Collectors.toList()));
    }
}
