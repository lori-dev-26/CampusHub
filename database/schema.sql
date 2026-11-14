-- =====================================================================
-- CampusHub - schema bazei de date (PostgreSQL)
--
-- DOCUMENTATIE / REFERINTA. In mod normal NU trebuie rulat:
-- aplicatia isi creeaza singura tabelele la pornire
-- (spring.jpa.hibernate.ddl-auto=update).
--
-- Foloseste-l cand vrei sa recreezi baza de la zero, de exemplu pe alt
-- calculator:
--     createdb campushub
--     psql campushub -f database/schema.sql
-- =====================================================================


-- ---------------------------------------------------------------------
-- SALI
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS classrooms (
    id           BIGSERIAL PRIMARY KEY,
    building     VARCHAR(255) NOT NULL,
    room_number  VARCHAR(255) NOT NULL,
    capacity     INTEGER      NOT NULL CHECK (capacity >= 1)
);


-- ---------------------------------------------------------------------
-- PROFESORI
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS teachers (
    id           BIGSERIAL PRIMARY KEY,
    first_name   VARCHAR(255) NOT NULL,
    last_name    VARCHAR(255) NOT NULL,
    email        VARCHAR(255) NOT NULL UNIQUE,
    department   VARCHAR(255) NOT NULL
);


-- ---------------------------------------------------------------------
-- STUDENTI
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS students (
    id              BIGSERIAL PRIMARY KEY,
    first_name      VARCHAR(255) NOT NULL,
    last_name       VARCHAR(255) NOT NULL,
    email           VARCHAR(255) NOT NULL UNIQUE,
    student_number  VARCHAR(255) NOT NULL UNIQUE,
    year_of_study   INTEGER      NOT NULL CHECK (year_of_study BETWEEN 1 AND 4)
);


-- ---------------------------------------------------------------------
-- CURSURI (materii)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS courses (
    id            BIGSERIAL PRIMARY KEY,
    name          VARCHAR(255),
    code          VARCHAR(255) UNIQUE,
    credits       INTEGER,
    teacher_id    BIGINT REFERENCES teachers (id),
    classroom_id  BIGINT REFERENCES classrooms (id)
);


-- ---------------------------------------------------------------------
-- INSCRIERI (student <-> curs)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS student_courses (
    student_id  BIGINT NOT NULL REFERENCES students (id),
    course_id   BIGINT NOT NULL REFERENCES courses (id),
    PRIMARY KEY (student_id, course_id)
);


-- ---------------------------------------------------------------------
-- CONTURI DE UTILIZATOR
-- role: ADMIN | STUDENT | TEACHER
-- Un cont de student/profesor trimite catre randul din students/teachers.
-- Conturile de admin au numele in users.first_name / users.last_name.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id          BIGSERIAL PRIMARY KEY,
    username    VARCHAR(255) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,          -- hash BCrypt, nu parola in clar
    role        VARCHAR(255) NOT NULL CHECK (role IN ('ADMIN', 'STUDENT', 'TEACHER')),
    first_name  VARCHAR(255),
    last_name   VARCHAR(255),
    student_id  BIGINT UNIQUE REFERENCES students (id),
    teacher_id  BIGINT UNIQUE REFERENCES teachers (id)
);


-- ---------------------------------------------------------------------
-- CATALOG - note
-- type: LAB (mai multe) | SESSION (una) | RETAKE (mai multe incercari)
-- Randurile se sterg automat cand se sterge studentul sau cursul.
-- (Constrangerile CHECK si indexurile sunt un plus fata de ce creeaza
--  Hibernate singur; sunt optionale.)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS grade_entries (
    id           BIGSERIAL PRIMARY KEY,
    student_id   BIGINT       NOT NULL REFERENCES students (id) ON DELETE CASCADE,
    course_id    BIGINT       NOT NULL REFERENCES courses (id)  ON DELETE CASCADE,
    type         VARCHAR(16)  NOT NULL CHECK (type IN ('LAB', 'SESSION', 'RETAKE')),
    grade_value  DOUBLE PRECISION NOT NULL CHECK (grade_value BETWEEN 1 AND 10),
    description  VARCHAR(100),
    graded_at    DATE         NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_grade_entry_student ON grade_entries (student_id);
CREATE INDEX IF NOT EXISTS idx_grade_entry_course  ON grade_entries (course_id);


-- ---------------------------------------------------------------------
-- NOTA: tabelul vechi "grades" (o singura nota per student si curs) nu
-- mai este folosit. La prima pornire a aplicatiei, notele din el sunt
-- mutate automat in grade_entries ca note de sesiune.
-- ---------------------------------------------------------------------
