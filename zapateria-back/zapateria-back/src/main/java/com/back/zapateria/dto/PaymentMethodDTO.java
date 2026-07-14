package com.back.zapateria.dto;

public class PaymentMethodDTO {
    private String id;
    private String name;
    private String iconClass;
    private String instructions;

    public PaymentMethodDTO(String id, String name, String iconClass, String instructions) {
        this.id = id;
        this.name = name;
        this.iconClass = iconClass;
        this.instructions = instructions;
    }

    public String getId() { return id; }
    public String getName() { return name; }
    public String getIconClass() { return iconClass; }
    public String getInstructions() { return instructions; }
}
