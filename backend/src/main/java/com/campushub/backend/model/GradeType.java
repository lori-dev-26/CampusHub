package com.campushub.backend.model;

/**
 * Tipul unei note din catalog.
 *
 * LAB     - nota de laborator / seminar (pot exista mai multe pe materie)
 * SESSION - nota din sesiunea de examene (una singura pe materie)
 * RETAKE  - nota de la restanta (mai multe incercari posibile)
 */
public enum GradeType {
    LAB,
    SESSION,
    RETAKE
}
