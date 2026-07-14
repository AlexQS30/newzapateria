package com.back.zapateria.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;

@Entity
public class PaymentMethod {
    @Id
    private String id;
    private String name;
    private String iconClass;
    private String instructions;

    public PaymentMethod() {}

    public PaymentMethod(String id, String name, String iconClass, String instructions) {
        this.id = id;
        this.name = name;
        this.iconClass = iconClass;
        this.instructions = instructions;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getIconClass() { return iconClass; }
    public void setIconClass(String iconClass) { this.iconClass = iconClass; }
    public String getInstructions() { return instructions; }
    public void setInstructions(String instructions) { this.instructions = instructions; }
}
