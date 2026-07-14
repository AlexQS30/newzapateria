package com.back.zapateria.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.back.zapateria.model.Product;

public interface ProductRepository extends JpaRepository<Product, String> {
    List<Product> findByNameContainingIgnoreCase(String q);
    List<Product> findByCategory_NameIgnoreCase(String categoryName);
    List<Product> findByCategory_Id(Long categoryId);

    @org.springframework.data.jpa.repository.Query("SELECT DISTINCT p FROM Product p LEFT JOIN p.variants v WHERE (:categoryId IS NULL OR p.category.id = :categoryId) AND (:minPrice IS NULL OR p.price >= :minPrice) AND (:maxPrice IS NULL OR p.price <= :maxPrice) AND (:size IS NULL OR v.size = :size)")
    List<Product> findByFilters(@org.springframework.data.repository.query.Param("categoryId") Long categoryId,
                                @org.springframework.data.repository.query.Param("minPrice") Double minPrice,
                                @org.springframework.data.repository.query.Param("maxPrice") Double maxPrice,
                                @org.springframework.data.repository.query.Param("size") String size);
}
