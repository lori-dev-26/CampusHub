package com.campushub.backend.config;

import com.campushub.backend.model.Grade;
import com.campushub.backend.model.GradeEntry;
import com.campushub.backend.model.GradeType;
import com.campushub.backend.repository.GradeEntryRepository;
import com.campushub.backend.repository.GradeRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

/**
 * Muta o singura data notele din vechiul tabel "grades"
 * (o nota per student si curs) in noul catalog "grade_entries",
 * ca note de sesiune. Dupa mutare, vechiul tabel este golit.
 */
@Component
public class LegacyGradeMigration implements ApplicationRunner {

    private static final Logger log =
            LoggerFactory.getLogger(LegacyGradeMigration.class);

    private final GradeRepository gradeRepository;
    private final GradeEntryRepository gradeEntryRepository;

    public LegacyGradeMigration(
            GradeRepository gradeRepository,
            GradeEntryRepository gradeEntryRepository) {

        this.gradeRepository = gradeRepository;
        this.gradeEntryRepository = gradeEntryRepository;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {

        List<Grade> legacyGrades = gradeRepository.findAll();

        if (legacyGrades.isEmpty()) {
            return;
        }

        int migrated = 0;

        for (Grade legacy : legacyGrades) {

            if (legacy.getGrade() == null) {
                continue;
            }

            GradeEntry entry = new GradeEntry();

            entry.setStudent(legacy.getStudent());
            entry.setCourse(legacy.getCourse());
            entry.setType(GradeType.SESSION);
            entry.setValue(legacy.getGrade().doubleValue());
            entry.setGradedAt(LocalDate.now());

            gradeEntryRepository.save(entry);

            migrated++;
        }

        gradeRepository.deleteAll(legacyGrades);

        log.info(
                "Catalog: {} note vechi au fost mutate in noul catalog.",
                migrated
        );
    }
}
