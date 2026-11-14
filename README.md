# CampusHub

CampusHub este o platformă web pentru gestionarea activității academice
(studenți, profesori, cursuri, săli, catalog de note).

## Tehnologii

| Strat    | Tehnologii                                              |
|----------|---------------------------------------------------------|
| Frontend | React 19, Vite, React Router, CSS simplu (`App.css`)    |
| Backend  | Java 21, Spring Boot, Spring Security, JWT, JPA/Hibernate |
| Bază de date | PostgreSQL                                          |

## Roluri

| Rol           | Poate face                                                         |
|---------------|--------------------------------------------------------------------|
| Administrator | Gestionează conturi (creare, editare, ștergere), cursuri, săli, studenți, profesori |
| Profesor      | Vede cursurile proprii și poate nota studenții înscriși           |
| Student       | Vede cursurile, se înscrie/retrage și își vede catalogul          |

## Pornire locală

### 1. Baza de date

```sql
CREATE DATABASE campushub;
```

### 2. Backend (`backend/`)

```bash
cd backend
./mvnw spring-boot:run
```

Configurarea se face prin variabile de mediu (toate au valori implicite pentru dezvoltare):

| Variabilă           | Implicit                                    | Descriere                          |
|---------------------|---------------------------------------------|------------------------------------|
| `DB_URL`            | `jdbc:postgresql://localhost:5432/campushub` | URL-ul bazei de date              |
| `DB_USERNAME`       | `lorandlupea`                               | Utilizator PostgreSQL              |
| `DB_PASSWORD`       | *(gol)*                                     | Parola PostgreSQL                  |
| `JWT_SECRET`        | generata local prin JWT_SECRET                         | **Obligatoriu de configurat local** (minim 32 caractere) |
| `JWT_EXPIRATION_MS` | `86400000` (24 h)                           | Durata de viață a token-ului       |
| `CORS_ORIGINS`      | `http://localhost:5173`                     | Origini permise, separate prin virgulă |
| `SHOW_SQL`          | `false`                                     | Afișează interogările SQL în consolă |

Teste: `./mvnw test`

### 3. Frontend (`frontend/`)

```bash
cd frontend
npm install
npm run dev
```

Adresa API-ului se poate schimba cu `VITE_API_URL` (vezi `frontend/.env.example`).

## Securitate

- Parolele sunt stocate cu hash (BCrypt).
- Autentificare JWT; un token lipsă/expirat primește `401`, iar interfața deconectează automat utilizatorul.
- După 5 încercări de login eșuate, username-ul este blocat 15 minute.
- Un administrator nu își poate șterge propriul cont și nu poate șterge ultimul administrator.

## Structura proiectului

- `backend` — API-ul Spring Boot
- `frontend` — interfața React
- `database` — scripturi și documentație SQL
- `docs` — documentația proiectului
- `design` — schițe și elemente UI

## Configurarea cheii JWT

Backend-ul necesita variabila de mediu JWT_SECRET pentru generarea si verificarea tokenurilor JWT.

Pe macOS sau Linux, genereaza o cheie locala cu:

    export JWT_SECRET="$(openssl rand -base64 64)"

Comanda trebuie executata in acelasi terminal din care pornesti backend-ul.

Pornirea backend-ului:

    cd backend
    ./mvnw spring-boot:run

Pentru fiecare sesiune noua de terminal, genereaza din nou variabila JWT_SECRET.

Nu publica niciodata cheia JWT reala pe GitHub. Fiecare utilizator trebuie sa foloseasca propria cheie.
