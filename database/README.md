# Baza de date

CampusHub foloseste **PostgreSQL** (baza `campushub`, `localhost:5432`).
Datele nu sunt in proiect: stau in serverul PostgreSQL de pe calculator.
Tabelele sunt create automat de Hibernate la pornirea backend-ului.

| Fisier | Ce contine |
|--------|------------|
| `schema.sql` | Structura tabelelor, ca referinta sau pentru recreare de la zero |
| `useful-queries.sql` | Interogari de verificare, raportare catalog si curatare |

## Tabele

| Tabel | Descriere |
|-------|-----------|
| `users` | Conturi (ADMIN / STUDENT / TEACHER), legate de student sau profesor |
| `students` | Date studenti |
| `teachers` | Date profesori |
| `courses` | Materii, cu profesor si sala |
| `student_courses` | Inscrierile studentilor la materii |
| `classrooms` | Sali |
| `grade_entries` | Notele din catalog (laborator, sesiune, restanta) |

## Conectare

```bash
/Applications/Postgres.app/Contents/Versions/latest/bin/psql campushub
```

Sau din IntelliJ: panoul **Database** -> **+** -> **Data Source** -> **PostgreSQL**.
