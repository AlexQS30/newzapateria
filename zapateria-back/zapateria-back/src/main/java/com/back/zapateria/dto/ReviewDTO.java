package com.back.zapateria.dto;

import com.back.zapateria.model.Review;
import java.time.Instant;

public class ReviewDTO {
    private Long id;
    private String userName;
    private String productName;
    private String productImage;
    private int rating;
    private String comment;
    private Instant createdAt;

    public ReviewDTO(Review review, String userName) {
        this.id = review.getId();
        this.userName = userName;
        this.productName = review.getProduct().getName();
        this.productImage = review.getProduct().getImage();
        this.rating = review.getRating();
        this.comment = review.getComment();
        this.createdAt = review.getCreatedAt();
    }

    // Getters
    public Long getId() { return id; }
    public String getUserName() { return userName; }
    public String getProductName() { return productName; }
    public String getProductImage() { return productImage; }
    public int getRating() { return rating; }
    public String getComment() { return comment; }
    public Instant getCreatedAt() { return createdAt; }
}
