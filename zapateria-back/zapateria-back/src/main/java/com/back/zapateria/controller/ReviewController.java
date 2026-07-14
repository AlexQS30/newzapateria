package com.back.zapateria.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.back.zapateria.dto.ReviewDTO;
import com.back.zapateria.model.Review;
import com.back.zapateria.model.User;
import com.back.zapateria.repository.ReviewRepository;
import com.back.zapateria.repository.UserRepository;

@RestController
@RequestMapping("/api/reviews")
public class ReviewController {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/public")
    public List<ReviewDTO> getPublicReviews() {
        return reviewRepository.findByApproved(true).stream()
                .map(review -> {
                    String userName = "Anónimo";
                    try {
                        User user = userRepository.findById(Long.parseLong(review.getUserId())).orElse(null);
                        if (user != null) {
                            userName = user.getFirstName() + " " + user.getLastName();
                        }
                    } catch (NumberFormatException e) {
                        // userId is not a number, keep "Anónimo"
                    }
                    return new ReviewDTO(review, userName);
                })
                .collect(Collectors.toList());
    }
    
    // ... rest of the class ...

    @GetMapping
    public List<Review> getAllReviews() {
        return reviewRepository.findAll();
    } 
    
    @PatchMapping("/{id}/approve")
    public ResponseEntity<?> approveReview(@PathVariable Long id) {
        return reviewRepository.findById(id).map(review -> {
            review.setApproved(true);
            reviewRepository.save(review);
            return ResponseEntity.ok().build();
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteReview(@PathVariable Long id) {
        reviewRepository.deleteById(id);
        return ResponseEntity.ok().build();
    }
}
