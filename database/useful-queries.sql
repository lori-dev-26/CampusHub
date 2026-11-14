-- =====================================================================
-- CampusHub - interogari utile (PostgreSQL)
-- Deschide-le in consola SQL din IntelliJ sau in psql si ruleaza-le pe rand.
-- Interogarile SELECT sunt sigure. Cele marcate "ATENTIE" modifica datele.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. PREZENTARE GENERALA
-- ---------------------------------------------------------------------

SELECT 'users'         AS tabel, COUNT(*) FROM users
UNION ALL SELECT 'students',      COUNT(*) FROM students
UNION ALL SELECT 'teachers',      COUNT(*) FROM teachers
UNION ALL SELECT 'courses',       COUNT(*) FROM courses
UNION ALL SELECT 'classrooms',    COUNT(*) FROM classrooms
UNION ALL SELECT 'grade_entries', COUNT(*) FROM grade_entries;


-- Conturile si rolurile lor
SELECT id, username, role, first_name, last_name, student_id, teacher_id
FROM users
ORDER BY role, username;


-- ---------------------------------------------------------------------
-- 2. DATE ORFANE (probleme de coerenta)
-- ---------------------------------------------------------------------

-- Profesori fara cont de utilizator (nu apar in panoul Utilizatori)
SELECT t.id, t.first_name, t.last_name, t.email
FROM teachers t
LEFT JOIN users u ON u.teacher_id = t.id
WHERE u.id IS NULL;

-- Studenti fara cont de utilizator
SELECT s.id, s.first_name, s.last_name, s.student_number
FROM students s
LEFT JOIN users u ON u.student_id = s.id
WHERE u.id IS NULL;

-- Cursuri fara profesor atribuit
SELECT id, name, code FROM courses WHERE teacher_id IS NULL;

-- Cursuri fara niciun student inscris
SELECT c.id, c.name, c.code
FROM courses c
LEFT JOIN student_courses sc ON sc.course_id = c.id
WHERE sc.student_id IS NULL;


-- ---------------------------------------------------------------------
-- 3. CATALOG
-- ---------------------------------------------------------------------

-- Toate notele, citibil
SELECT s.last_name || ' ' || s.first_name AS student,
       c.name                             AS materie,
       g.type,
       g.grade_value                      AS nota,
       g.description,
       g.graded_at                        AS data
FROM grade_entries g
JOIN students s ON s.id = g.student_id
JOIN courses  c ON c.id = g.course_id
ORDER BY student, materie, g.graded_at, g.id;


-- Situatia finala pe materie, cu aceleasi reguli ca aplicatia:
--   nota finala = ultima restanta, iar daca nu exista, nota din sesiune
--   PROMOVAT >= 5 | RESTANT < 5 | IN_CURS = fara nota de examen
WITH exam AS (
    SELECT DISTINCT ON (student_id, course_id)
           student_id, course_id, grade_value
    FROM grade_entries
    WHERE type IN ('SESSION', 'RETAKE')
    ORDER BY student_id, course_id,
             (type = 'RETAKE') DESC, graded_at DESC, id DESC
),
labs AS (
    SELECT student_id, course_id, ROUND(AVG(grade_value)::numeric, 2) AS media_lab
    FROM grade_entries
    WHERE type = 'LAB'
    GROUP BY student_id, course_id
)
SELECT s.last_name || ' ' || s.first_name AS student,
       c.name                             AS materie,
       l.media_lab,
       e.grade_value                      AS nota_finala,
       CASE
           WHEN e.grade_value IS NULL THEN 'IN_CURS'
           WHEN e.grade_value >= 5    THEN 'PROMOVAT'
           ELSE 'RESTANT'
       END                                AS status
FROM student_courses sc
JOIN students s ON s.id = sc.student_id
JOIN courses  c ON c.id = sc.course_id
LEFT JOIN exam e ON e.student_id = sc.student_id AND e.course_id = sc.course_id
LEFT JOIN labs l ON l.student_id = sc.student_id AND l.course_id = sc.course_id
ORDER BY student, materie;


-- Studentii cu restante
SELECT DISTINCT s.last_name || ' ' || s.first_name AS student, c.name AS materie
FROM grade_entries g
JOIN students s ON s.id = g.student_id
JOIN courses  c ON c.id = g.course_id
WHERE g.type = 'SESSION' AND g.grade_value < 5
  AND NOT EXISTS (
      SELECT 1 FROM grade_entries r
      WHERE r.student_id = g.student_id AND r.course_id = g.course_id
        AND r.type = 'RETAKE' AND r.grade_value >= 5
  );


-- ---------------------------------------------------------------------
-- 4. CURATARE (ATENTIE: modifica datele)
-- Inlocuieste ID-ul cu cel real inainte de rulare.
-- Foloseste ROLLBACK in loc de COMMIT daca te razgandesti.
-- ---------------------------------------------------------------------

-- Sterge un profesor care nu are cont (ex. id = 4)
-- BEGIN;
-- UPDATE courses SET teacher_id = NULL WHERE teacher_id = 4;
-- DELETE FROM teachers WHERE id = 4;
-- COMMIT;

-- Sterge toate notele unui student la o materie
-- DELETE FROM grade_entries WHERE student_id = 1 AND course_id = 1;


-- ---------------------------------------------------------------------
-- 5. BACKUP SI RESTAURARE (se ruleaza in terminal, nu in SQL)
-- ---------------------------------------------------------------------
--   pg_dump campushub > ~/campushub-backup.sql
--   psql campushub < ~/campushub-backup.sql
