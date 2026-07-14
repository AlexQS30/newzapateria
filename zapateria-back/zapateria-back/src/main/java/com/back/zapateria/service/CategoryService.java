package com.back.zapateria.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.back.zapateria.model.Category;
import com.back.zapateria.repository.CategoryRepository;

@Service
public class CategoryService {

    @Autowired
    private CategoryRepository categoryRepository;

    public List<Category> getAll() { return categoryRepository.findAll(); }

    public Category create(Category c) {
        validateCategory(c);
        return categoryRepository.save(c);
    }

    public Optional<Category> getById(Long id) { return categoryRepository.findById(id); }
    
    public Optional<Category> getByName(String name) { return categoryRepository.findByNameIgnoreCase(name); }
    
    public Category getOrCreateByName(String name) {
        return categoryRepository.findByNameIgnoreCase(name)
                .orElseGet(() -> categoryRepository.save(new Category(name)));
    }

    public Category update(Long id, Category incoming) {
        validateCategory(incoming);

        Category existing = categoryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Categoría no encontrada"));

        existing.setName(incoming.getName().trim());
        existing.setImage(incoming.getImage());
        return categoryRepository.save(existing);
    }

    public void delete(Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Categoría no encontrada");
        }
        categoryRepository.deleteById(id);
    }

    private void validateCategory(Category category) {
        if (category == null || category.getName() == null || category.getName().trim().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El nombre de la categoría es obligatorio");
        }
    }
}
