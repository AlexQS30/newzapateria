package com.back.zapateria.controller;

import java.security.Principal;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.back.zapateria.model.Review;
import com.back.zapateria.service.ReviewService;

import jakarta.persistence.EntityNotFoundException;

@RestController
@RequestMapping("/api/products")
public class ProductReviewController {

    @Autowired
    private ReviewService reviewService;

    @PostMapping("/{productId}/reviews")
    public ResponseEntity<?> createReview(Principal principal,
                                          @PathVariable String productId,
                                          @RequestParam int rating,
                                          @RequestParam(required = false, defaultValue = "") String comment) {
        if (principal == null) {
            return ResponseEntity.status(401).body(Map.of("message", "Debes iniciar sesión para reseñar"));
        }

        try {
            Review review = reviewService.createReview(principal.getName(), productId, rating, comment);
            return ResponseEntity.status(201).body(Map.of(
                    "message", "Reseña registrada correctamente",
                    "data", review
            ));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        } catch (EntityNotFoundException ex) {
            return ResponseEntity.status(404).body(Map.of("message", ex.getMessage()));
        } catch (org.springframework.web.server.ResponseStatusException ex) {
            return ResponseEntity.status(ex.getStatusCode()).body(Map.of("message", ex.getReason()));
        } catch (Exception ex) {
            return ResponseEntity.internalServerError().body(Map.of("message", "No se pudo registrar la reseña"));
        }
    }
}