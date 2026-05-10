const express = require("express");
const router = express.Router();
const db = require("../config/db");


// ===============================
// SUBMIT TEST (FULL EXAM ENGINE)
// ===============================
router.post("/submit-test", (req, res) => {

    const { student_id, test_id, answers } = req.body;

    const startTime = new Date();

    // 1. Get all questions
    const getQuestions = `
        SELECT * FROM questions WHERE test_id = ?
    `;

    db.query(getQuestions, [test_id], (err, questions) => {

        if (err) {
            return res.status(500).json({
                success: false,
                message: "Error fetching questions"
            });
        }

        let total = questions.length;
        let correct = 0;

        // 2. Calculate score
        questions.forEach(q => {

            const userAnswer = answers[q.question_id];

            if (userAnswer === q.correct_option) {
                correct++;
            }
        });

        let percentage = total > 0 ? ((correct / total) * 100).toFixed(2) : 0;

        const endTime = new Date();

        // 3. Save attempt
        const createAttempt = `
            INSERT INTO attempts 
            (student_id, test_id, start_time, end_time, attempt_date,
             total_questions, correct_answers, score_percentage)
            VALUES (?, ?, ?, ?, CURDATE(), ?, ?, ?)
        `;

        db.query(createAttempt, [
            student_id,
            test_id,
            startTime,
            endTime,
            total,
            correct,
            percentage
        ], (err, result) => {

            if (err) {
                console.log(err);
                return res.status(500).json({
                    success: false,
                    message: "Failed to save attempt"
                });
            }

            const attemptId = result.insertId;

            // 4. Save each response
            questions.forEach(q => {

                const userAnswer = answers[q.question_id];
                const isCorrect = userAnswer === q.correct_option ? 1 : 0;

                const saveResponse = `
                    INSERT INTO responses 
                    (attempt_id, question_id, selected_option, is_correct)
                    VALUES (?, ?, ?, ?)
                `;

                db.query(saveResponse, [
                    attemptId,
                    q.question_id,
                    userAnswer,
                    isCorrect
                ]);
            });

            // 5. Final response
            res.json({
                success: true,
                message: "Test submitted successfully",
                attempt_id: attemptId,
                total_questions: total,
                correct_answers: correct,
                score_percentage: percentage,
                start_time: startTime,
                end_time: endTime
            });

        });

    });

});

module.exports = router;