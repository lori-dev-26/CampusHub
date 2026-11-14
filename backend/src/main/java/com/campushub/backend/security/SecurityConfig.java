package com.campushub.backend.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
public class SecurityConfig {

    private final UserDetailsService userDetailsService;
    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Value("${app.cors.allowed-origins:http://localhost:5173}")
    private List<String> allowedOrigins;

    public SecurityConfig(
            UserDetailsService userDetailsService,
            JwtAuthenticationFilter jwtAuthenticationFilter) {

        this.userDetailsService = userDetailsService;
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
                // =========================
                // CORS
                // =========================
                .cors(cors ->
                        cors.configurationSource(
                                corsConfigurationSource()
                        )
                )

                // =========================
                // CSRF
                // =========================
                .csrf(csrf ->
                        csrf.disable()
                )

                // =========================
                // SESSION
                // =========================
                .sessionManagement(session ->
                        session.sessionCreationPolicy(
                                SessionCreationPolicy.STATELESS
                        )
                )

                // =========================
                // UNAUTHENTICATED -> 401
                // =========================
                // Token lipsa/expirat primeste 401 (nu 403), ca frontend-ul
                // sa poata deconecta utilizatorul automat.
                .exceptionHandling(exceptions ->
                        exceptions.authenticationEntryPoint(
                                new HttpStatusEntryPoint(
                                        HttpStatus.UNAUTHORIZED
                                )
                        )
                )

                // =========================
                // PERMISSIONS
                // =========================
                .authorizeHttpRequests(auth -> auth

                        // =========================
                        // AUTH
                        // =========================

                        // Login si register sunt publice
                        .requestMatchers(
                                "/api/auth/login"
                        ).permitAll()

                        // Datele utilizatorului autentificat
                        .requestMatchers(
                                "/api/auth/me"
                        ).authenticated()

                        // =========================
                        // SWAGGER
                        // =========================

                        .requestMatchers(
                                "/swagger-ui/**",
                                "/swagger-ui.html",
                                "/v3/api-docs/**"
                        ).permitAll()

                        // =========================
                        // ADMIN
                        // =========================

                        // Tot ce este sub /api/admin
                        // poate fi accesat doar de ADMIN
                        .requestMatchers(
                                "/api/admin/**"
                        ).hasRole("ADMIN")

                        // =========================
                        // STUDENTS
                        // =========================

                        // Lista tuturor studentilor
                        // ADMIN ONLY
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/students"
                        ).hasRole("ADMIN")

                        // Student individual
                        // ADMIN sau STUDENT
                        // Controller-ul verifica ownership-ul
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/students/**"
                        ).hasAnyRole(
                                "ADMIN",
                                "STUDENT"
                        )

                        // Creare student
                        // ADMIN ONLY
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/students"
                        ).hasRole("ADMIN")

                        // Update student
                        // ADMIN sau STUDENT
                        // Controller-ul verifica ownership-ul
                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/students/**"
                        ).hasAnyRole(
                                "ADMIN",
                                "STUDENT"
                        )

                        // Stergere student
                        // ADMIN ONLY
                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/students/**"
                        ).hasRole("ADMIN")

                        // Inscriere student la curs
                        // ADMIN sau STUDENT
                        // Controller-ul verifica ownership-ul
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/students/*/courses/*"
                        ).hasAnyRole(
                                "ADMIN",
                                "STUDENT"
                        )

                        // Cursurile unui student
                        // ADMIN, STUDENT sau TEACHER
                        // Controller-ul verifica ownership-ul
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/students/*/courses"
                        ).hasAnyRole(
                                "ADMIN",
                                "STUDENT",
                                "TEACHER"
                        )

                        // Retragere student de la curs
                        // ADMIN sau STUDENT
                        // Controller-ul verifica ownership-ul
                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/students/*/courses/*"
                        ).hasAnyRole(
                                "ADMIN",
                                "STUDENT"
                        )

                        // =========================
                        // TEACHERS
                        // =========================

                        // Toti utilizatorii autentificati
                        // pot vedea profesorii
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/teachers/**"
                        ).authenticated()

                        // Creare profesor
                        // ADMIN ONLY
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/teachers"
                        ).hasRole("ADMIN")

                        // Modificare profesor
                        // ADMIN ONLY
                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/teachers/**"
                        ).hasRole("ADMIN")

                        // Stergere profesor
                        // ADMIN ONLY
                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/teachers/**"
                        ).hasRole("ADMIN")

                        // =========================
                        // COURSES
                        // =========================

                        // Vizualizare cursuri
                        // orice utilizator autentificat
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/courses/**"
                        ).authenticated()

                        // Creare curs
                        // ADMIN ONLY
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/courses"
                        ).hasRole("ADMIN")

                        // Modificare curs
                        // ADMIN ONLY
                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/courses/**"
                        ).hasRole("ADMIN")

                        // Stergere curs
                        // ADMIN ONLY
                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/courses/**"
                        ).hasRole("ADMIN")

                        // =========================
                        // COURSE ASSIGNMENTS
                        // =========================

                        // Asignare profesor la curs
                        // ADMIN ONLY
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/courses/*/teacher/*"
                        ).hasRole("ADMIN")

                        // Asignare sala la curs
                        // ADMIN ONLY
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/courses/*/classroom/*"
                        ).hasRole("ADMIN")

                        // =========================
                        // CLASSROOMS
                        // =========================

                        // Vizualizare sali
                        // orice utilizator autentificat
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/classrooms/**"
                        ).authenticated()

                        // Creare sala
                        // ADMIN ONLY
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/classrooms"
                        ).hasRole("ADMIN")

                        // Modificare sala
                        // ADMIN ONLY
                        .requestMatchers(
                                HttpMethod.PUT,
                                "/api/classrooms/**"
                        ).hasRole("ADMIN")

                        // Stergere sala
                        // ADMIN ONLY
                        .requestMatchers(
                                HttpMethod.DELETE,
                                "/api/classrooms/**"
                        ).hasRole("ADMIN")

                        // =========================
                        // EVERYTHING ELSE
                        // =========================

                        // Orice endpoint nou trebuie
                        // sa fie autentificat implicit
                        .anyRequest().authenticated()
                )

                // =========================
                // USER DETAILS
                // =========================
                .userDetailsService(userDetailsService)

                // =========================
                // JWT FILTER
                // =========================
                .addFilterBefore(
                        jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class
                );

        return http.build();
    }

    // =========================
    // CORS CONFIGURATION
    // =========================

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {

        CorsConfiguration configuration =
                new CorsConfiguration();

        configuration.setAllowedOrigins(allowedOrigins);

        configuration.setAllowedMethods(
                List.of(
                        "GET",
                        "POST",
                        "PUT",
                        "DELETE",
                        "OPTIONS"
                )
        );

        configuration.setAllowedHeaders(
                List.of("*")
        );

        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source =
                new UrlBasedCorsConfigurationSource();

        source.registerCorsConfiguration(
                "/**",
                configuration
        );

        return source;
    }
}
