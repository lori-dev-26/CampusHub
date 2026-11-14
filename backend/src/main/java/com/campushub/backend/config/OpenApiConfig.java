package com.campushub.backend.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI campusHubOpenAPI() {

        return new OpenAPI()
                .info(new Info()
                        .title("CampusHub API")
                        .description(
                                "REST API pentru managementul studentilor, cursurilor si salilor."
                        )
                        .version("1.0.0")
                        .contact(new Contact()
                                .name("Lupea Lorand Paul")
                                .email("lorandlwork@gmail.com")
                        )
                )

                // JWT SECURITY
                .addSecurityItem(
                        new SecurityRequirement()
                                .addList("bearerAuth")
                )

                .components(
                        new Components()
                                .addSecuritySchemes(
                                        "bearerAuth",
                                        new SecurityScheme()
                                                .type(SecurityScheme.Type.HTTP)
                                                .scheme("bearer")
                                                .bearerFormat("JWT")
                                )
                );
    }
}