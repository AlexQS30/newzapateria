package com.back.zapateria.controller;

import com.back.zapateria.model.Category;
import com.back.zapateria.service.CategoryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@CrossOrigin(origins = "*")
@Tag(name = "Categorías", description = "Servicios para administrar categorías de productos")
public class CategoryController {

    @Autowired
    private CategoryService categoryService;

    @GetMapping
    @Operation(summary = "Listar categorías", description = "Retorna todas las categorías registradas")
    public ResponseEntity<List<Category>> list() {
        return ResponseEntity.ok(categoryService.getAll());
    }

    @PostMapping
    @Operation(summary = "Crear categoría", description = "Crea una nueva categoría")
    public ResponseEntity<?> create(@RequestBody Category c) {
        try {
            Category created = categoryService.create(c);
            return ResponseEntity.status(201).body(Map.of(
                    "message", "Categoría creada correctamente",
                    "data", created
            ));
        } catch (ResponseStatusException ex) {
            return ResponseEntity.status(ex.getStatusCode()).body(Map.of("message", ex.getReason()));
        } catch (Exception ex) {
            return ResponseEntity.internalServerError().body(Map.of("message", "Error al crear categoría"));
        }
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualizar categoría", description = "Actualiza una categoría existente")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Category c) {
        try {
            Category updated = categoryService.update(id, c);
            return ResponseEntity.ok(Map.of(
                    "message", "Categoría actualizada correctamente",
                    "data", updated
            ));
        } catch (ResponseStatusException ex) {
            return ResponseEntity.status(ex.getStatusCode()).body(Map.of("message", ex.getReason()));
        } catch (Exception ex) {
            return ResponseEntity.internalServerError().body(Map.of("message", "Error al actualizar categoría"));
        }
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtener categoría", description = "Retorna una categoría por su ID")
    public ResponseEntity<Category> getOne(@PathVariable Long id) {
        return categoryService.getById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Eliminar categoría", description = "Elimina una categoría por su ID")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        try {
            categoryService.delete(id);
            return ResponseEntity.ok(Map.of("message", "Categoría eliminada correctamente"));
        } catch (ResponseStatusException ex) {
            return ResponseEntity.status(ex.getStatusCode()).body(Map.of("message", ex.getReason()));
        } catch (Exception ex) {
            return ResponseEntity.internalServerError().body(Map.of("message", "Error al eliminar categoría"));
        }
    }
}
