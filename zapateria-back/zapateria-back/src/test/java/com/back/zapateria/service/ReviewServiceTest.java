package com.back.zapateria.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.when;

import org.junit.jupiter.api.Test;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;
import org.springframework.web.server.ResponseStatusException;

import com.back.zapateria.model.Product;
import com.back.zapateria.model.Review;
import com.back.zapateria.repository.ProductRepository;
import com.back.zapateria.repository.PurchaseRepository;
import com.back.zapateria.repository.ReviewRepository;

class ReviewServiceTest {

    private ReviewService reviewService;

    @Mock
    private ReviewRepository reviewRepository;

    @Mock
    private PurchaseRepository purchaseRepository;

    @Mock
    private ProductRepository productRepository;

    private void setUpMocks() {
        MockitoAnnotations.openMocks(this);
        reviewService = new ReviewService();

        try {
            var reviewField = ReviewService.class.getDeclaredField("reviewRepository");
            reviewField.setAccessible(true);
            reviewField.set(reviewService, reviewRepository);

            var purchaseField = ReviewService.class.getDeclaredField("purchaseRepository");
            purchaseField.setAccessible(true);
            purchaseField.set(reviewService, purchaseRepository);

            var productField = ReviewService.class.getDeclaredField("productRepository");
            productField.setAccessible(true);
            productField.set(reviewService, productRepository);

            org.mockito.Mockito.when(reviewRepository.save(org.mockito.Mockito.any())).thenAnswer(invocation -> invocation.getArgument(0));
        } catch (NoSuchFieldException | IllegalAccessException ignored) {
            throw new IllegalStateException("No se pudo inyectar el mock en ReviewService", ignored);
        }
    }

    @Test
    void createReview_requiresCompletedPurchase() {
        setUpMocks();
        when(purchaseRepository.existsCompletedPurchaseByUserIdAndProductId("u1", "2")).thenReturn(true);
        when(productRepository.findById("2")).thenReturn(java.util.Optional.of(new Product("2", "P", 1.0, "/i", (String) null, true, 1, 0, 5.0)));

        Review review = reviewService.createReview("u1", "2", 5, "Good");
        assertNotNull(review);
        assertEquals(5, review.getRating());
    }

    @Test
    void listByProduct_returnsRepositoryReviews() {
        setUpMocks();
        when(reviewRepository.findByProduct_Id("2")).thenReturn(java.util.List.of(new Review(null, "u1", 4, "Nice")));

        var reviews = reviewService.listByProduct("2");
        assertEquals(1, reviews.size());
        assertEquals(4, reviews.get(0).getRating());
    }

    @Test
    void createReview_throwsWhenUserDidNotPurchase() {
        setUpMocks();
        when(purchaseRepository.existsCompletedPurchaseByUserIdAndProductId("u1", "2")).thenReturn(false);

        ResponseStatusException ex = assertThrows(ResponseStatusException.class,
                () -> reviewService.createReview("u1", "2", 5, "Good"));
        assertTrue(ex.getReason().contains("compra completada"));
    }
}
